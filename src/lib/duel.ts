/**
 * カード対戦のルール(画面を持たない計算だけ)。第3版(2026-11-27)。
 *
 * 経緯: 第1版(言えた/言えなかったの自己申告)は「しょぼい」で却下。第2版(向き・伏せ札・バースト・エナジーを置く)は
 * 「もう少しルールを簡単に」で却下。この版は、数字2つで殴り合う形まで削った。画面の文字は全部英語、日本語は使わない。
 *
 * ルール(オリジナル):
 * - デッキ20枚。リーダーの体力 20。場はユニット5体まで。手札は8枚まで。
 * - エナジーは毎ターン自動で1つ増えて(最大8)、全部戻る。カードのコストを払って場に出す。
 * - ユニットは ATK と HP を持つ。攻撃すると、お互いの ATK の分だけ相手の HP が減る。0 になったら破壊。
 * - 出したターンは攻撃できない(RUSH は除く)。相手のユニットでもリーダーでも殴れる。
 *   ただし相手の場に WARD がいるあいだは、WARD しか殴れない。
 * - コスト = 種族値の合計の階級(F1 D2 C3 B4 A5 S6)。ATK と HP は「コスト×2+1」を、攻撃と防御の種族値の比で分ける。
 *   金以上の枠は HP +1。能力なしのカードは +1。
 * - 能力はいちばん高い種族値で1つ決まる: HEAL(リーダー +2) / STRIKE(相手の最強ユニットに2ダメージ) / WARD / INSIGHT(1枚引く) / RUSH / なし。
 * - 勝ち: 相手のリーダーの体力を0にする。山が無いのに引くことになった側は負け。
 *
 * 行動は Action の値1つ、盤面は Game の値1つ、乱数は seed 式。通信対戦は Action の列を送り合えば両方で同じ盤面になる。
 */

import { ELEMENTS, calcBstStats, calcBstTotal, getBstTier, type BstTier } from '@/data/english/elements';

export interface PoolCard {
    id: string;
    english: string;
    category: string;
    card_no: number | null;
    points: number;
    mastery: number;
}

export type Ability = 'HEAL' | 'STRIKE' | 'WARD' | 'INSIGHT' | 'NONE' | 'RUSH';
const ABILITY_BY_STAT: Ability[] = ['HEAL', 'STRIKE', 'WARD', 'INSIGHT', 'NONE', 'RUSH'];
export const ABILITY_TEXT: Record<Ability, string> = {
    HEAL: 'When played: restore 2 HP to your leader.',
    STRIKE: 'When played: deal 2 damage to the strongest enemy unit.',
    WARD: 'Enemies must attack this unit first.',
    INSIGHT: 'When played: draw a card.',
    RUSH: 'Can attack on the turn it is played.',
    NONE: '',
};

export const DECK_SIZE = 20;
export const START_HP = 10;   // リーダーの体力(RULES.hp の既定)。前は 20。CPU 同士で 1人 9.8 ターンかかっていた。10 + 最初のエナジー1 で 5.7 ターン、先攻の勝率 50%(scripts/duel-short-sim.mts)
export const START_HAND = 4;
export const HAND_MAX = 8;
export const FIELD_SIZE = 5;
export const ENERGY_MAX = 8;
export const ELEMENT_NAMES: Record<string, string> = { flame: 'FLAME', aqua: 'AQUA', wind: 'WIND', earth: 'EARTH', thunder: 'THUNDER' };
export const RANK_LABELS = ['NORMAL', 'BRONZE', 'SILVER', 'GOLD', 'HOLO', 'LEGEND'];
const RANK_THRESHOLDS = [250, 100, 50, 20, 5];
const COST_BY_TIER: Record<BstTier, number> = { F: 1, D: 2, C: 3, B: 4, A: 5, S: 6 };

export interface CardSpec {
    id: string;
    text: string;
    element: string;
    cost: number;
    atk: number;
    hp: number;
    ability: Ability;
    rank: number;      // 0 = NORMAL … 5 = LEGEND
    tier: BstTier;
    no: number | null;
    gp: number;
    // 単語パックのカード(1枚が1語)だけが持つ。text には英文が入る
    word?: string;      // 覚える語
    ja?: string;        // 語の意味
    lineJa?: string;    // 英文の訳
    evo?: number;       // 進化の段(0〜2)。振り返りで自分で上げる。3段目で殿堂に入る
    after?: string;     // 後日談(殿堂に入った瞬間に、そのカードの主が言うひとこと)
    jaReal?: string;    // 裏版: 日本語の意味(裏版では ja に英語の定義を入れて戦うので、日本語はこちらに取っておく)
    traps?: { word: string; def: string }[];   // 裏版: まぎらわしい語と、その定義(見切りと試練の選択肢になる)
    tone?: string;      // 英文の型(日本語の呼び名)
    style?: string;     // 絵の画風の名前
    band?: number;      // TOEIC の点数帯(500〜900)。章になる
    fx?: Fx;            // 型の対戦(duel-classes.ts)の枠が持つ効果。能力(ability)とは別に1つ
    token?: boolean;    // 効果で呼ばれた駒(山札から来たカードではない)
    slot?: boolean;     // 型の枠に座ったカード(seatDeck)。このデッキの対戦には超越が付く
    spell?: SpellKind;  // 呪文(単語パックの動詞)。出すと場に残らず、その場で効いて消える。強さはコストで決まる(spellText)
}

// ── 型の効果(2026-11-29)──
// 本人「シャドバみたいに速攻とかドラゴンとか、デッキの型ごとに違う。特殊効果や一発逆転の型もあらかじめ用意できるよね」。
// 数値と効果はカードではなく、型の20の枠が持つ(src/lib/duel-classes.ts)。カードはそこに座るだけ。
export type FxKind = 'BLAST' | 'AOE' | 'RALLY' | 'SWARM' | 'RAMP' | 'GROW' | 'DRAIN' | 'LASTWORD' | 'BACKWATER' | 'REVENGE'
    // 2026-11-29 追加(本人「もっとひりひりする戦略性のあるように。つまんない」): 答えないと負ける脅威と、殴り合いの計算を崩す効果
    | 'OMEN' | 'BANE' | 'STEALTH' | 'FREEZE' | 'BOUNCE' | 'SHIELD' | 'TWIN';
export interface Fx { kind: FxKind; n?: number }
export const ENERGY_CAP = 10;          // 竜脈の「エナジーの上限を伸ばす」で届く天井
export const BACKWATER_HP = 10;        // 背水: 自分のリーダーの体力がこれ以下で発動
export const FX_TEXT: Record<FxKind, (n: number) => [string, string]> = {
    BLAST: n => [`出したとき、相手のリーダーに ${n} ダメージ`, `When played: deal ${n} to the rival leader.`],
    AOE: n => [`出したとき、相手のユニット全部に ${n} ダメージ`, `When played: deal ${n} to every rival unit.`],
    RALLY: n => [`出したとき、ほかの味方全部 +${n}/+${n}`, `When played: your other units get +${n}/+${n}.`],
    SWARM: n => [`出したとき、1/1 の援軍を ${n} 体呼ぶ`, `When played: summon ${n} 1/1 ally${n > 1 ? 'ies' : ''}.`],
    RAMP: () => ['出したとき、エナジーの最大が 1 増える(10 まで)', 'When played: +1 max energy (up to 10).'],
    GROW: n => [`自分のターンのはじめに +${n}/+${n}`, `At the start of your turn: +${n}/+${n}.`],
    DRAIN: () => ['攻撃したとき、与えた分だけ自分のリーダーが回復', 'When it attacks: heal your leader by its attack.'],
    LASTWORD: n => [`倒されたとき、相手のリーダーに ${n} ダメージ`, `When destroyed: deal ${n} to the rival leader.`],
    BACKWATER: n => [`出したとき、自分の体力が ${BACKWATER_HP} 以下なら +${n}/+${n}`, `When played with your leader at ${BACKWATER_HP} or less: +${n}/+${n}.`],
    REVENGE: () => [`出したとき、自分の体力が ${BACKWATER_HP} 以下なら、相手のユニットを全部倒す`, `When played with your leader at ${BACKWATER_HP} or less: destroy every rival unit.`],
    OMEN: n => [`予告: 生き残っているあいだ、自分のターンのはじめに相手のリーダーへ ${n} ダメージ`, `Omen: while it lives, deal ${n} to the rival leader at the start of your turn.`],
    BANE: () => ['毒: このユニットがダメージを与えたユニットは倒れる', 'Bane: any unit it damages is destroyed.'],
    STEALTH: () => ['潜伏: 攻撃するまで、相手に狙われない', 'Stealth: cannot be targeted until it attacks.'],
    FREEZE: () => ['出したとき、相手のいちばん攻撃の高いユニットを凍らせる(次のターン攻撃できない)', 'When played: freeze the strongest rival unit (it cannot attack next turn).'],
    BOUNCE: () => ['出したとき、相手のいちばん重いユニットを手札に戻す', 'When played: return the heaviest rival unit to its hand.'],
    SHIELD: () => ['聖盾: 最初に受けるダメージを1回だけ打ち消す', 'Shield: ignore the first damage it takes.'],
    TWIN: () => ['連撃: 1ターンに2回攻撃できる', 'Twin strike: can attack twice each turn.'],
};
export const FX_NAME: Record<FxKind, [string, string]> = {
    BLAST: ['疾風撃', 'BLAST'], AOE: ['竜の息', 'BREATH'], RALLY: ['号令', 'RALLY'], SWARM: ['援軍', 'SUMMON'], RAMP: ['竜脈', 'RAMP'],
    GROW: ['成長', 'GROW'], DRAIN: ['吸命', 'DRAIN'], LASTWORD: ['遺志', 'LAST WORD'], BACKWATER: ['背水', 'LAST STAND'], REVENGE: ['逆転', 'REVERSAL'],
    OMEN: ['予告', 'OMEN'], BANE: ['毒', 'BANE'], STEALTH: ['潜伏', 'STEALTH'], FREEZE: ['凍結', 'FREEZE'], BOUNCE: ['送還', 'BANISH'], SHIELD: ['聖盾', 'SHIELD'], TWIN: ['連撃', 'TWIN'],
};

// ── 呪文(2026-12-01)──
// 本人「モンスターだけでスペルがないよね？ゲーム自体に」。単語パックでは、動詞の札が呪文になる(名詞・形容詞ほかはユニット)。
// 呪文は場に残らない。出したらその場で効いて、墓地へ行く。場がいっぱいでも使える。狙う相手は選ばない(自動で決まる)。
// 効果の強さは、座った枠のコスト c で決まる(数値は札ではなく枠が持つ、という決まりのまま)。
export type SpellKind = 'BOLT' | 'SWEEP' | 'MEND' | 'DRAW' | 'RALLY' | 'STALL';
const SPELL_ROLL: SpellKind[] = ['BOLT', 'BOLT', 'SWEEP', 'MEND', 'DRAW', 'RALLY', 'STALL'];
/** その言葉がどの呪文になるか(id で1つに決まる) */
export function spellOf(id: string): SpellKind { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return SPELL_ROLL[h % SPELL_ROLL.length]; }
export const SPELL_NAME: Record<SpellKind, [string, string]> = { BOLT: ['撃つ', 'BOLT'], SWEEP: ['なぎ払う', 'SWEEP'], MEND: ['治す', 'MEND'], DRAW: ['引く', 'DRAW'], RALLY: ['励ます', 'RALLY'], STALL: ['止める', 'STALL'] };
const spellDraw = (c: number) => c <= 1 ? 1 : c <= 3 ? 2 : 3;
export function spellText(kind: SpellKind, c: number): [string, string] {
    switch (kind) {
        case 'BOLT': return [`相手のいちばん攻撃の高いユニットに ${c + 2} ダメージ。いなければ、リーダーに ${c}`, `Deal ${c + 2} to the strongest rival unit. If there is none, ${c} to the leader.`];
        case 'SWEEP': return [`相手のユニット全部に ${Math.ceil(c / 2)} ダメージ`, `Deal ${Math.ceil(c / 2)} to every rival unit.`];
        case 'MEND': return [`自分のリーダーを ${c + 2} 回復`, `Heal your leader by ${c + 2}.`];
        case 'DRAW': return [`カードを ${spellDraw(c)} 枚引く`, `Draw ${spellDraw(c)} card${spellDraw(c) > 1 ? 's' : ''}.`];
        case 'RALLY': return [`味方のユニット全部 +${Math.ceil(c / 3)}/+${Math.ceil(c / 3)}`, `Your units get +${Math.ceil(c / 3)}/+${Math.ceil(c / 3)}.`];
        default: return c <= 3 ? ['相手のいちばん攻撃の高いユニットを凍らせる(次のターン攻撃できない)', 'Freeze the strongest rival unit (it cannot attack next turn).'] : ['相手のいちばん重いユニットを手札に戻す', 'Return the heaviest rival unit to its hand.'];
    }
}

/** 単語パックの1枚(src/data/english/duel-words-*.json の cards) */
export interface WordCard {
    id: string; word: string; pos: string; ja: string; level: number; ability: string; band?: number; cost?: number;
    tone: string; toneJa: string; style: string; line: string; lineJa: string;
    after?: string; extra?: boolean;   // extra = 990枚の数に入れない隠し札
    def?: string; traps?: { word: string; def: string }[];   // 裏版だけ: 英語の定義と、まぎらわしい語
}
/** simple = 子ども向け(能力と呪文を外す)。bandNames = 段の呼び名(無ければ「TOEIC 500」のように出す) */
export interface WordPack { id: string; title: string; titleJa: string; cards: WordCard[]; simple?: boolean; bandNames?: Record<string, string>; note?: string }

const POS_ELEMENT: Record<string, string> = { verb: 'flame', noun: 'earth', adjective: 'wind', adverb: 'thunder', phrase: 'aqua' };
const TIER_BY_COST: BstTier[] = ['F', 'F', 'D', 'C', 'B', 'A', 'S'];

/** 単語カードを対戦のカードにする。点数帯(band)が章、コスト(cost)は語ごと。品詞が属性。攻撃と体力の割り方は id から決める。
 *  最初の20語は level をコストにも点数帯にも使っていた。64語に増やしたとき、章の中でコストがばらけるように2つに分けた */
export function wordSpec(c: WordCard, i: number): CardSpec {
    const cost = Math.max(1, Math.min(6, c.cost ?? c.level));
    const band = c.band ?? [500, 600, 700, 800, 900][Math.max(0, Math.min(4, c.level - 1))];
    const ability = (ABILITY_BY_STAT as string[]).includes(c.ability) ? c.ability as Ability : 'NONE';
    const budget = cost * 2 + 1 + (ability === 'NONE' ? 1 : 0);
    let h = 0;
    for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const atk = Math.max(1, Math.min(budget - 1, Math.round(budget * (0.4 + (h % 21) / 100))));
    return {
        id: c.id, text: c.line, element: POS_ELEMENT[c.pos] || 'earth', cost, atk, hp: budget - atk, ability,
        rank: Math.max(2, Math.min(5, band / 100 - 3)), tier: TIER_BY_COST[cost], no: i + 1, gp: 0, band,
        word: c.word, ja: c.ja, lineJa: c.lineJa, tone: c.toneJa, style: c.style,
        ...(c.pos === 'verb' ? { spell: spellOf(c.id) } : {}),   // 動詞は呪文
    };
}

export function toSpec(c: PoolCard): CardSpec {
    const stats = calcBstStats(c.id);
    while (stats.length < 6) stats.push(60);
    const ri = RANK_THRESHOLDS.findIndex(t => c.points >= t);
    const rank = ri < 0 ? 0 : 5 - ri;
    const tier = getBstTier(calcBstTotal(c.id)).tier;
    let top = 0;
    stats.forEach((v, i) => { if (v > stats[top]) top = i; });
    const ability = ABILITY_BY_STAT[top];
    const cost = COST_BY_TIER[tier];
    const budget = cost * 2 + 1 + (ability === 'NONE' ? 1 : 0);
    const atk = Math.max(1, Math.min(budget - 1, Math.round(budget * stats[1] / (stats[1] + stats[2]))));
    return {
        id: c.id, text: c.english,
        element: (ELEMENTS as readonly string[]).includes(c.category) ? c.category : ELEMENTS[c.id.charCodeAt(0) % ELEMENTS.length],
        cost, atk, hp: budget - atk + (rank >= 3 ? 1 : 0),
        ability, rank, tier, no: c.card_no, gp: c.points,
    };
}

export function makeRng(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function shuffle<T>(list: T[], rng: () => number): T[] {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/** 山から20枚。軽いカードを多めに(コスト1-2を7、3を6、4を4、5以上を3)、足りない分は強い順で埋める */
export function autoDeck(pool: CardSpec[]): CardSpec[] {
    const byValue = [...pool].sort((a, b) => (b.atk + b.hp + b.rank) - (a.atk + a.hp + a.rank));
    const want: [(c: CardSpec) => boolean, number][] = [
        [c => c.cost <= 2, 7], [c => c.cost === 3, 6], [c => c.cost === 4, 4], [c => c.cost >= 5, 3],
    ];
    const out: CardSpec[] = [];
    for (const [test, n] of want) out.push(...byValue.filter(test).slice(0, n));
    for (const c of byValue) { if (out.length >= DECK_SIZE) break; if (!out.includes(c)) out.push(c); }
    return out.slice(0, DECK_SIZE);
}

// ── 盤面 ──

export interface Unit {
    uid: number;
    card: CardSpec;
    atk: number;
    hp: number;
    attacked: boolean;
    summonedTurn: number;
    evolved?: boolean;      // 読解モード: Part 6 で進化した / 型の対戦: 超越した(+2/+2)
    shield?: boolean;       // 聖盾が残っている
    stealth?: boolean;      // 潜伏中(攻撃するまで狙われない)
    frozenUntil?: number;   // このターン番号まで攻撃できない(凍結)
    omen?: { left: number; n: number };   // 予告: left が 0 になる自分のターンのはじめに、相手のリーダーへ n
    twinUsed?: boolean;     // 連撃の1回目を使った
}

// ── 読解モード(TOEIC Reading。2026-11-28)──
// 本人「Part 5 以降を速く読んでほぼ満点を取るのが目標。シャドバ形式は保守したい」。
// TOEIC の3つの Part を、カードゲームの3つの仕組みに1つずつ乗せる。対戦そのもの(出す・殴る・ターン)は変えない。
//  Part 5 = エナジー: 自分のターンの頭に1問。速く当てるほど、そのターンのエナジーが増える(read5)
//  Part 6 = 進化:     進化するとき長文の空所を1つ解く。当たれば +2/+2、外せば進化の権利だけ減る(evolve)
//  Part 7 = 文書:     相手が文書(メール・広告・通知)を場に置く。カウントが 0 になると自分のリーダーに大ダメージ。
//                     設問に当てるたびに封が1つ外れ、全部当てると文書が砕けて相手のリーダーに跳ね返る(readDoc)
// 問題の中身(本文・選択肢・正解)は画面側が持つ。ルールは「何問あって、どれが残っているか」だけを数える。

export interface DocAmulet {
    uid: number;
    key: string;          // 問題の在りか(画面側の問題集の鍵)
    total: number;        // 設問の数
    left: number[];       // まだ答えていない設問の番号(0 始まり)
    hit: number;          // 当てた数
    count: number;        // 爆発までのカウント。相手のターンの頭に1つ減る
}
export interface Reading {
    docs: DocAmulet[];                     // 相手(1)が置いた文書。自分(0)が読む
    queue: { key: string; total: number }[];   // これから置かれる文書の順番
    evo: [number, number];                 // 進化の残り回数
    evoTurn: [number, number];             // 最後に進化したターン(1ターンに1回まで)
    read5: number;                         // Part 5 を解いたターン(1ターンに1回)
    docTurns: number;                      // 相手のターンの数(文書を置く間隔を数える)
}
export const READ5_GAIN = { fast: 2, ok: 1 } as const;   // 速く当てた / 当てた
export const READ5_FAST_SEC = 12, READ5_LIMIT_SEC = 30;
export const EVO_POINTS: [number, number] = [2, 2];
export const EVO_FROM_TURN: [number, number] = [5, 6];   // 自分の3ターン目 / 相手の3ターン目から
export const EVO_BONUS = 2;
export const DOC_COUNT = 3, DOC_MAX = 2;
export const docDamage = (d: DocAmulet) => 2 + d.left.length * 2;   // 爆発したときの痛さ(読み残しが多いほど痛い)
export const docRecoil = (d: DocAmulet) => d.hit + 1;                // 読み切ったときに相手へ返す分(当てた数+1)

/** 対戦を読解モードにする(newGame のすぐあとに呼ぶ)。queue は置かれる順の文書 */
export function withReading(g: Game, queue: { key: string; total: number }[]): Game {
    return { ...g, reading: { docs: [], queue: [...queue], evo: [...EVO_POINTS], evoTurn: [0, 0], read5: 0, docTurns: 0 } };
}
export function canRead5(g: Game): boolean {
    return !!g.reading && g.winner === null && g.active === 0 && g.reading.read5 !== g.turn;
}
export function canEvolve(g: Game, u: Unit): boolean {
    const r = evoOf(g), p = g.active;
    return !!r && g.winner === null && !u.evolved && r.evo[p] > 0 && g.turn >= EVO_FROM_TURN[p] && r.turn[p] !== g.turn
        && g.sides[p].field.some(x => x.uid === u.uid);
}
// ── 超越(型の対戦。2026-11-29)──
// シャドバの進化と同じ考え: いつ使うかを選ぶ切り札。先攻 2 回・後攻 3 回、自分の3ターン目から、1ターンに1回。+2/+2、出したばかりでもユニットは殴れる。
// 型の枠に座ったカード(slot)のデッキで始めると自動で付く(newGame)。通信対戦でも両方の端末で同じになる。
export const SURGE_POINTS: [number, number] = [2, 3];
export interface Surge { pts: [number, number]; turn: [number, number] }
/** 進化(読解モード)か超越(型の対戦)の残りと、最後に使ったターン。どちらも無ければ null */
function evoOf(g: Game): { evo: [number, number]; turn: [number, number] } | null {
    if (g.reading) return { evo: g.reading.evo, turn: g.reading.evoTurn };
    if (g.surge) return { evo: g.surge.pts, turn: g.surge.turn };
    return null;
}
export const evoLeft = (g: Game, p: 0 | 1) => evoOf(g)?.evo[p] ?? 0;
export interface Side {
    hp: number;
    deck: CardSpec[];
    hand: CardSpec[];
    energy: number;
    energyMax: number;
    field: Unit[];
    grave: CardSpec[];
    cap?: number;          // エナジーの天井(竜脈で ENERGY_CAP まで上がる。無ければ ENERGY_MAX)
    burn?: number;         // 山札が切れてから、引けなかった回数(その回数ぶんの痛手を受ける)
}
export interface Game {
    seed: number;
    turn: number;
    active: 0 | 1;
    sides: [Side, Side];
    winner: 0 | 1 | null;
    log: string[];
    nextUid: number;
    reading?: Reading;
    surge?: Surge;
    kick?: { n: number; turns: number };   // 後攻のおまけのエナジー(newGame が RULES から入れる。練習や説明の盤面には付かない)
}

export type Action =
    | { type: 'play'; idx: number; fizzle?: boolean }   // fizzle = 呪文が打ち消された(札とエナジーは使うが、何も起きない)
    | { type: 'attack'; a: number; t: number | null }   // t = null はリーダーへ
    | { type: 'end' }
    | { type: 'read5'; gain: number }                    // Part 5 の結果(0 / 1 / 2)
    | { type: 'evolve'; uid: number; ok: boolean }       // Part 6 の結果
    | { type: 'readDoc'; doc: number; q: number; ok: boolean };   // Part 7 の1問の結果

const NAMES = ['You', 'Rival'];
const short = (c: CardSpec) => `"${c.text.length > 26 ? c.text.slice(0, 24) + '…' : c.text}"`;

function draw(g: Game, p: 0 | 1, n = 1) {
    const s = g.sides[p];
    for (let i = 0; i < n; i++) {
        if (!s.deck.length) {
            if (!RULES.burn) { if (g.winner === null) { g.winner = (1 - p) as 0 | 1; g.log.push(`${NAMES[p]} ran out of cards.`); } return; }
            // 山札切れ: 負けにはしない。引けなかった回数ぶんの痛手を受ける
            s.burn = (s.burn || 0) + 1; s.hp -= s.burn;
            g.log.push(`${NAMES[p]} has no cards left: ${s.burn} damage.`);
            if (s.hp <= 0 && g.winner === null) { s.hp = 0; g.winner = (1 - p) as 0 | 1; }
            continue;
        }
        const c = s.deck.shift()!;
        if (s.hand.length >= HAND_MAX) s.grave.push(c); else s.hand.push(c);
    }
}

// ── 先攻と後攻の釣り合い(2026-12-01)──
// CPU 同士で測ったら、先に動いた側が勝ちすぎていた(呪文なし 91%、呪文あり 70%)。後攻は手札が1枚多いだけだった。
// いまの値(後攻は最初のターンだけエナジー+2)で、3000戦: 呪文あり 52.0%、呪文なし 59.6%。
// 効き方は scripts/duel-order-sim.mts で測る(先攻の勝率が 50% 前後になる組み合わせを選ぶ)。値を変えたら、必ず回し直す。
export const RULES = {
    secondHand: 1,       // 後攻が最初に多く持つ枚数
    firstNoDraw: false,  // 先攻は、最初のターンに引かない
    secondEnergy: 2,     // 後攻の、最初のターンだけのおまけのエナジー
    secondEnergyTurns: 1, // おまけのエナジーが付くターン数(後攻の最初の何ターンか)
    secondHp: 0,         // 後攻のリーダーの体力のおまけ
    // ── 1試合を短くするつまみ(2026-12-01 本人「サクサクできてテンポがいい感じ、1試合3分以内」)──
    hp: START_HP,        // リーダーの体力
    startEnergy: 1,      // 最初から使えるエナジー。1ターン目に 2 使える(何もできないターンを無くす)
    noSick: false,       // 召喚酔いなし: 出した番から殴れる(リーダーも)。旅(/word-duel/quest)から入った対戦だけ true にする。本人 2026-12-07「召喚酔いなくそうか。ラディカルに早く」
    burn: true,          // 山札が切れても負けにしない。引けなかった回数ぶんの痛手(1, 2, 3…)を受ける。前は、切れた瞬間に負けだった(CPU 同士で 27% がそれで終わっていた)
};

function startTurn(g: Game) {
    const s = g.sides[g.active];
    s.energyMax = Math.min(s.cap ?? ENERGY_MAX, s.energyMax + 1);
    s.energy = s.energyMax;
    if (g.active === 1 && g.kick && g.turn <= g.kick.turns * 2) s.energy += g.kick.n;   // 後攻のおまけ(最大値は増えない。そのターンだけ)
    s.field.forEach(u => { u.attacked = false; u.twinUsed = false; });
    s.field.forEach(u => { if (u.card.fx?.kind === 'GROW') { const n = u.card.fx.n ?? 1; u.atk += n; u.hp += n; } });
    // 予告: 生き残った予告の駒が、相手のリーダーを撃つ
    for (const u of s.field) {
        if (!u.omen) continue;
        // 生きているあいだ、自分のターンのはじめに毎回撃つ(2026-11-29: 1回きりだと弱すぎた。CPU 同士で勝率18%)
        g.sides[1 - g.active].hp -= u.omen.n; g.log.push(`OMEN: ${u.omen.n} to the leader.`);
    }
    bury(g);
    if (g.winner !== null) return;
    if (!(g.turn === 1 && RULES.firstNoDraw)) draw(g, g.active);
    if (g.reading && g.active === 1 && g.winner === null) docsTick(g);
}

/** 読解モード: 相手のターンの頭。置いてある文書のカウントを減らし、0 になったものは爆発。そのあと、間隔が来ていれば次の文書を置く */
function docsTick(g: Game) {
    const r = g.reading!;
    r.docTurns += 1;
    for (const d of r.docs) d.count -= 1;
    const boom = r.docs.filter(d => d.count <= 0);
    for (const d of boom) {
        g.sides[0].hp -= docDamage(d);
        g.log.push(`A document exploded for ${docDamage(d)}.`);
    }
    r.docs = r.docs.filter(d => d.count > 0);
    if (g.sides[0].hp <= 0 && g.winner === null) { g.sides[0].hp = 0; g.winner = 1; return; }
    // 相手の1・3・5…ターン目に1枚ずつ(場には2枚まで)
    if (r.docTurns % 2 === 1 && r.docs.length < DOC_MAX && r.queue.length) {
        const next = r.queue.shift()!;
        r.docs.push({ uid: g.nextUid++, key: next.key, total: next.total, left: Array.from({ length: next.total }, (_, i) => i), hit: 0, count: DOC_COUNT + (next.total >= 5 ? 1 : 0) });
        g.log.push('The rival placed a document.');
    }
}

export function newGame(deckA: CardSpec[], deckB: CardSpec[], seed: number): Game {
    const rng = makeRng(seed);
    const side = (deck: CardSpec[]): Side => ({ hp: RULES.hp, deck: shuffle(deck, rng), hand: [], energy: 0, energyMax: RULES.startEnergy, field: [], grave: [] });
    const g: Game = { seed, turn: 1, active: 0, sides: [side(deckA), side(deckB)], winner: null, log: ['Duel start.'], nextUid: 1 };
    if (deckA.some(c => c.slot)) g.surge = { pts: [...SURGE_POINTS], turn: [0, 0] };
    draw(g, 0, START_HAND);
    draw(g, 1, START_HAND + RULES.secondHand);   // 後攻は多く持って始まる
    g.sides[1].hp += RULES.secondHp;
    // 型の対戦(枠に座ったデッキ)には付けない。あちらは超越の回数(後攻が1回多い)で釣り合わせてあり、おまけを足すと竜脈が強くなりすぎる(全体 55% → 59%)
    if (RULES.secondEnergy && !g.surge) g.kick = { n: RULES.secondEnergy, turns: RULES.secondEnergyTurns };
    startTurn(g);
    return g;
}

export function canPlay(g: Game, idx: number): boolean {
    const s = g.sides[g.active], c = s.hand[idx];
    return g.winner === null && !!c && c.cost <= s.energy && (!!c.spell || s.field.length < FIELD_SIZE);   // 呪文は場がいっぱいでも使える
}
/** 出したターンに進化したユニットは、ユニットだけを殴れる(リーダーは殴れない) */
const freshEvolved = (g: Game, u: Unit) => !RULES.noSick && !!u.evolved && u.summonedTurn >= g.turn && u.card.ability !== 'RUSH';
export function canAttack(g: Game, u: Unit): boolean {
    if (g.winner !== null || u.attacked) return false;
    if (u.frozenUntil !== undefined && g.turn <= u.frozenUntil) return false;
    if (RULES.noSick || u.summonedTurn < g.turn || u.card.ability === 'RUSH') return true;
    return freshEvolved(g, u) && g.sides[1 - g.active].field.length > 0;
}
/** いまの番の側が殴れる相手。WARD がいればそれだけ。attacker を渡すと、出したばかりの進化ユニットはリーダーを外す */
export function targetsFor(g: Game, attacker?: Unit): { units: number[]; leader: boolean } {
    const foe = g.sides[1 - g.active].field.filter(u => !u.stealth);   // 潜伏中は狙えない
    const wards = foe.filter(u => u.card.ability === 'WARD');
    const leaderOk = !(attacker && freshEvolved(g, attacker));
    if (wards.length) return { units: wards.map(u => u.uid), leader: false };
    return { units: foe.map(u => u.uid), leader: leaderOk };
}

function bury(g: Game) {
    for (const p of [0, 1] as const) {
        const s = g.sides[p];
        const dead = s.field.filter(u => u.hp <= 0);
        if (!dead.length) continue;
        dead.forEach(u => {
            if (!u.card.token) s.grave.push(u.card);
            g.log.push(`${short(u.card)} is destroyed.`);
            if (u.card.fx?.kind === 'LASTWORD') { const n = u.card.fx.n ?? 1; g.sides[1 - p].hp -= n; g.log.push(`LAST WORD: ${n} to the leader.`); }
        });
        s.field = s.field.filter(u => u.hp > 0);
    }
    for (const p of [0, 1] as const) {
        if (g.winner === null && g.sides[p].hp <= 0) { g.sides[p].hp = 0; g.winner = (1 - p) as 0 | 1; }
    }
}

/** ダメージを与える。聖盾があれば1回だけ打ち消す。実際に通ったダメージを返す(毒の判定に使う) */
function hurt(u: Unit, n: number): number {
    if (n <= 0) return 0;
    if (u.shield) { u.shield = false; return 0; }
    u.hp -= n;
    return n;
}

/** 型の効果: 出したとき(GROW・DRAIN・LASTWORD は別の場面で動く) */
function playFx(g: Game, p: 0 | 1, me: Unit, fx: Fx) {
    const s = g.sides[p], foe = g.sides[1 - p], n = fx.n ?? 1;
    const low = s.hp <= BACKWATER_HP;
    switch (fx.kind) {
        case 'BLAST': foe.hp -= n; g.log.push(`BLAST: ${n} to the leader.`); break;
        case 'AOE': foe.field.forEach(u => { hurt(u, n); }); g.log.push(`BREATH: ${n} to every unit.`); break;
        case 'FREEZE': {
            const t = foe.field.filter(u => !u.stealth).sort((x, y) => y.atk - x.atk)[0];
            if (t) { t.frozenUntil = g.turn + 1; g.log.push(`FREEZE: ${short(t.card)}.`); }
            break;
        }
        case 'BOUNCE': {
            const t = foe.field.filter(u => !u.stealth).sort((x, y) => (y.card.cost - x.card.cost) || (y.atk + y.hp - x.atk - x.hp))[0];
            if (t) {
                foe.field = foe.field.filter(u => u !== t);
                if (!t.card.token) { if (foe.hand.length < HAND_MAX) foe.hand.push(t.card); else foe.grave.push(t.card); }
                g.log.push(`BANISH: ${short(t.card)} returns to the hand.`);
            }
            break;
        }
        case 'RALLY': s.field.forEach(u => { if (u !== me) { u.atk += n; u.hp += n; } }); break;
        case 'SWARM':
            for (let i = 0; i < n && s.field.length < FIELD_SIZE; i++) {
                const tok: CardSpec = { id: `tok-${g.nextUid}`, text: 'Backup', element: me.card.element, cost: 1, atk: 1, hp: 1, ability: 'NONE', rank: 0, tier: 'F', no: null, gp: 0, token: true };
                s.field.push({ uid: g.nextUid++, card: tok, atk: 1, hp: 1, attacked: false, summonedTurn: g.turn });
            }
            break;
        case 'RAMP': s.cap = ENERGY_CAP; s.energyMax = Math.min(ENERGY_CAP, s.energyMax + 1); break;
        case 'BACKWATER': if (low) { me.atk += n; me.hp += n; g.log.push('LAST STAND!'); } break;
        case 'REVENGE': if (low) { foe.field.forEach(u => { u.hp = 0; }); g.log.push('REVERSAL: every rival unit falls.'); } break;
        default: break;
    }
}

/** 呪文を唱える。狙いは自動 */
function castSpell(g: Game, p: 0 | 1, c: CardSpec) {
    const s = g.sides[p], foe = g.sides[1 - p], k = c.spell!, cost = c.cost;
    const seen = foe.field.filter(u => !u.stealth);
    switch (k) {
        case 'BOLT': {
            const t = [...seen].sort((x, y) => (y.atk - x.atk) || (y.hp - x.hp))[0];
            if (t) { hurt(t, cost + 2); g.log.push(`BOLT hits ${short(t.card)} for ${cost + 2}.`); } else { foe.hp -= cost; g.log.push(`BOLT: ${cost} to the leader.`); }
            break;
        }
        case 'SWEEP': foe.field.forEach(u => { hurt(u, Math.ceil(cost / 2)); }); g.log.push(`SWEEP: ${Math.ceil(cost / 2)} to every unit.`); break;
        case 'MEND': s.hp = Math.max(s.hp, Math.min(RULES.hp, s.hp + cost + 2)); g.log.push(`MEND: +${cost + 2}.`); break;
        case 'DRAW': draw(g, p, spellDraw(cost)); break;
        case 'RALLY': { const n = Math.ceil(cost / 3); s.field.forEach(u => { u.atk += n; u.hp += n; }); break; }
        default:
            if (cost <= 3) { const t = [...seen].sort((x, y) => y.atk - x.atk)[0]; if (t) { t.frozenUntil = g.turn + 1; g.log.push(`STALL: ${short(t.card)} is frozen.`); } }
            else {
                const t = [...seen].sort((x, y) => (y.card.cost - x.card.cost) || (y.atk + y.hp - x.atk - x.hp))[0];
                if (t) { foe.field = foe.field.filter(u => u !== t); if (!t.card.token) { if (foe.hand.length < HAND_MAX) foe.hand.push(t.card); else foe.grave.push(t.card); } g.log.push(`STALL: ${short(t.card)} returns to the hand.`); }
            }
    }
}

/** 行動を1つ当てて、新しい盤面を返す。できない行動なら元の盤面をそのまま返す */
export function apply(g0: Game, a: Action): Game {
    if (g0.winner !== null) return g0;
    const p = g0.active, q = (1 - p) as 0 | 1;

    if (a.type === 'play') {
        if (!canPlay(g0, a.idx)) return g0;
        const g = structuredClone(g0), s = g.sides[p], foe = g.sides[q];
        const [c] = s.hand.splice(a.idx, 1);
        s.energy -= c.cost;
        if (c.spell) {   // 呪文: 場に残らない
            s.grave.push(c);
            g.log.push(`${NAMES[p]} cast ${short(c)}.`);
            if (a.fizzle) g.log.push('The spell fizzled.'); else castSpell(g, p, c);
            bury(g);
            return g;
        }
        const me: Unit = { uid: g.nextUid++, card: c, atk: c.atk, hp: c.hp, attacked: false, summonedTurn: g.turn };
        if (c.fx?.kind === 'SHIELD') me.shield = true;
        if (c.fx?.kind === 'STEALTH') me.stealth = true;
        if (c.fx?.kind === 'OMEN') me.omen = { left: 1, n: c.fx.n ?? 3 };
        s.field.push(me);
        g.log.push(`${NAMES[p]} played ${short(c)}.`);
        if (c.fx) playFx(g, p, me, c.fx);
        if (c.ability === 'HEAL') s.hp = Math.max(s.hp, Math.min(RULES.hp, s.hp + 2));   // 体力が 20 より多いボスを削らない
        if (c.ability === 'INSIGHT') draw(g, p);
        const seen = foe.field.filter(u => !u.stealth);
        if (c.ability === 'STRIKE' && seen.length) {
            const t = seen.reduce((m, u) => u.atk > m.atk ? u : m);
            hurt(t, 2);
            g.log.push(`STRIKE hits ${short(t.card)} for 2.`);
        }
        bury(g);
        return g;
    }

    if (a.type === 'attack') {
        const u0 = g0.sides[p].field.find(u => u.uid === a.a);
        if (!u0 || !canAttack(g0, u0)) return g0;
        const legal = targetsFor(g0, u0);
        if (a.t === null ? !legal.leader : !legal.units.includes(a.t)) return g0;
        const g = structuredClone(g0), me = g.sides[p], foe = g.sides[q];
        const au = me.field.find(u => u.uid === a.a)!;
        au.attacked = true;
        au.stealth = false;   // 攻撃したら潜伏は解ける
        if (au.card.fx?.kind === 'TWIN' && !au.twinUsed) { au.twinUsed = true; au.attacked = false; }   // 連撃: もう1回
        if (a.t === null) {
            foe.hp -= au.atk;
            g.log.push(`${short(au.card)} hits the ${p === 0 ? 'rival' : 'your'} leader for ${au.atk}.`);
        } else {
            const tu = foe.field.find(u => u.uid === a.t)!;
            const toT = hurt(tu, au.atk), toA = hurt(au, tu.atk);
            if (toT > 0 && au.card.fx?.kind === 'BANE') tu.hp = Math.min(tu.hp, 0);
            if (toA > 0 && tu.card.fx?.kind === 'BANE') au.hp = Math.min(au.hp, 0);
            g.log.push(`${short(au.card)} attacks ${short(tu.card)}.`);
        }
        if (au.card.fx?.kind === 'DRAIN') me.hp = Math.max(me.hp, Math.min(RULES.hp, me.hp + au.atk));
        bury(g);
        return g;
    }

    if (a.type === 'read5') {
        if (!canRead5(g0)) return g0;
        const g = structuredClone(g0), s = g.sides[p];
        g.reading!.read5 = g.turn;
        const gain = Math.max(0, Math.min(READ5_GAIN.fast, Math.round(a.gain)));
        s.energy = Math.min(ENERGY_MAX + READ5_GAIN.fast, s.energy + gain);
        g.log.push(gain ? `Part 5: +${gain} energy.` : 'Part 5: no bonus.');
        return g;
    }

    if (a.type === 'evolve') {
        const u0 = g0.sides[p].field.find(u => u.uid === a.uid);
        if (!u0 || !canEvolve(g0, u0)) return g0;
        const g = structuredClone(g0), r = evoOf(g)!;
        r.evo[p] -= 1;
        r.turn[p] = g.turn;
        if (a.ok) {
            const u = g.sides[p].field.find(x => x.uid === a.uid)!;
            u.evolved = true; u.atk += EVO_BONUS; u.hp += EVO_BONUS;
            g.log.push(`${short(u.card)} evolved.`);
        } else g.log.push('The evolution failed.');
        return g;
    }

    if (a.type === 'readDoc') {
        const r0 = g0.reading, d0 = r0?.docs.find(d => d.uid === a.doc);
        if (!r0 || !d0 || p !== 0 || !d0.left.includes(a.q)) return g0;
        const g = structuredClone(g0), r = g.reading!, d = r.docs.find(x => x.uid === a.doc)!;
        // 答えた設問は外れても消える(同じ問題を消去法で当て直せないように)。外すとカウントが1つ進む
        d.left = d.left.filter(x => x !== a.q);
        if (a.ok) d.hit += 1;
        else d.count -= 1;
        if (!a.ok && d.count <= 0) {
            g.sides[0].hp -= docDamage(d);
            r.docs = r.docs.filter(x => x.uid !== d.uid);
            g.log.push(`A document exploded for ${docDamage(d)}.`);
        } else if (!d.left.length) {
            r.docs = r.docs.filter(x => x.uid !== d.uid);
            if (d.hit) { g.sides[1].hp -= docRecoil(d); g.log.push(`Document cleared. ${docRecoil(d)} damage back to the rival.`); }
            else g.log.push('The document crumbled.');
        }
        bury(g);
        return g;
    }

    const g = structuredClone(g0);
    g.active = q;
    g.turn += 1;
    startTurn(g);
    return g;
}

/** 相手(CPU)の次の一手。やることが無ければ { type: 'end' } */
export function aiAction(g: Game): Action {
    const p = g.active, q = (1 - p) as 0 | 1, s = g.sides[p], foe = g.sides[q];

    // 1. 払える中でいちばん重いカードを出す
    let idx = -1;
    // 「逆転」は追い込まれるまで取っておく(元気なうちに出しても何も起きない)
    const targets = foe.field.filter(u => !u.stealth).length;
    const hold = (c: CardSpec) => (c.fx?.kind === 'REVENGE' && s.hp > BACKWATER_HP)
        || ((c.fx?.kind === 'FREEZE' || c.fx?.kind === 'BOUNCE' || c.fx?.kind === 'AOE') && !targets && s.hand.some((x, i) => x !== c && canPlay(g, i)));
    const waste = (c: CardSpec) => !!c.spell && (
        ((c.spell === 'SWEEP' || c.spell === 'STALL') && !targets)
        || (c.spell === 'MEND' && s.hp > RULES.hp - 3)
        || (c.spell === 'RALLY' && s.field.length < 2)
        || (c.spell === 'DRAW' && s.hand.length >= HAND_MAX - 1)
        || (c.spell === 'BOLT' && !targets && s.hand.some((x, i) => x !== c && !x.spell && canPlay(g, i))));
    s.hand.forEach((c, i) => { if (canPlay(g, i) && !hold(c) && !waste(c) && (idx < 0 || c.cost > s.hand[idx].cost)) idx = i; });
    if (idx >= 0) return { type: 'play', idx };

    // 1.5 進化(読解モード)・超越(型の対戦): できるなら、いちばん強いユニットに使う(相手は Part 6 を解かないので、必ず成功)
    if (evoOf(g)) {
        const ev = s.field.filter(u => canEvolve(g, u)).sort((a, b) => (b.atk + b.hp) - (a.atk + a.hp))[0];
        if (ev) return { type: 'evolve', uid: ev.uid, ok: true };
    }

    const attackers = s.field.filter(u => canAttack(g, u)).sort((a, b) => a.atk - b.atk);
    if (!attackers.length) return { type: 'end' };
    const legal = targetsFor(g);

    // 出したばかりの進化ユニットはリーダーを殴れない。リーダーへ行けるのはこの中だけ
    const toFace = attackers.filter(u => targetsFor(g, u).leader);

    // 2. このターンで倒しきれるなら全部リーダーへ
    if (legal.leader && toFace.length && toFace.reduce((n, u) => n + u.atk, 0) >= foe.hp) return { type: 'attack', a: toFace[0].uid, t: null };

    // 3. 得な交換を探す
    for (const u of attackers) {
        let best: { t: number; score: number } | null = null;
        for (const tid of legal.units) {
            const t = foe.field.find(x => x.uid === tid)!;
            const bane = u.card.fx?.kind === 'BANE';
            const threat = t.omen ? 20 + t.omen.n : 0;   // 予告の駒は、放っておくと撃たれる。最優先で倒す
            if (t.shield) { if (u.atk <= 2 || threat) { const sc = 3 - u.card.cost + threat / 2; if (sc > 0 && (!best || sc > best.score)) best = { t: tid, score: sc }; } continue; }
            if (u.atk < t.hp && !bane) continue;
            const survive = t.atk < u.hp && t.card.fx?.kind !== 'BANE';
            const score = threat + (survive ? 10 + t.atk * 2 + t.card.cost : t.card.cost - u.card.cost + (t.atk >= u.atk ? 1 : 0));
            if (score > 0 && (!best || score > best.score)) best = { t: tid, score };
        }
        if (best) return { type: 'attack', a: u.uid, t: best.t };
    }

    // 4. 交換が無ければリーダーへ。WARD に塞がれていたら、いちばん強いのでいちばん減っている WARD を殴る
    if (legal.leader && toFace.length) return { type: 'attack', a: toFace[0].uid, t: null };
    if (!legal.units.length) return { type: 'end' };
    const strongest = attackers[attackers.length - 1];
    const ward = legal.units.map(id => foe.field.find(x => x.uid === id)!).sort((a, b) => a.hp - b.hp)[0];
    // ここに来るのは、WARD に塞がれている / 出したばかりの進化ユニットしか残っていない とき
    if (legal.leader) return { type: 'end' };   // 進化したての駒で損な交換はしない
    return { type: 'attack', a: strongest.uid, t: ward.uid };
}
