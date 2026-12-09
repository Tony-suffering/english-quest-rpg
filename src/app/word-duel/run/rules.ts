/**
 * 言葉の塔(WORD DUEL のローグライク)の決まり。画面を持たない部分だけ。
 * 本人(2026-12-09)「バラトロのようなローグライクがいいのでは？ いまのままだと、なんで技をやるのかわからん。ショップを作れば毎回違うようになるでしょ？」
 *
 * 1回の挑戦 = 8階 x 3戦(小・大・主)。手札の英単語8枚から最大5枚を出す。品詞・頭文字・文字数がそろうと「役」。
 * 出した札は1枚ずつ意味を当てる。当てた札だけが力になる(英語を知っているほど強い、をそのまま点数にする)。
 * 点数 = 力 x 倍。モンスターの体力(目標点)を、決まった手番のうちに削りきれば勝ち。勝つと店。お守り(常時の効果)を買って組み合わせる。
 * 仕組みの水準で参考にしたもの: 手札から役を作って点を掛け算で伸ばす / 勝つたびの店 / 階ごとに掟を持つ主。絵・名前・言葉は全部この作品のもの。
 */

export type StampId = 'gold' | 'red' | 'blue' | 'glass';
/** 札に押す印。山札の札そのものが強くなる(その挑戦の間ずっと) */
export const STAMPS: Record<StampId, { name: string; text: string; color: string }> = {
    gold: { name: '金の印', text: '当てると 金+2', color: '#F6C85F' },
    red: { name: '赤の印', text: '当てると 倍率+6', color: '#F0503C' },
    blue: { name: '青の印', text: '当てると チップ+30', color: '#3BA4F5' },
    glass: { name: '硝子の印', text: '当てると 倍率×2。4回に1回割れて山札から消える', color: '#C7F0FF' },
};
export const STAMP_IDS = Object.keys(STAMPS) as StampId[];
export type W = { i: string; w: string; j: string; b: number; p: string; l?: string; lj?: string; s?: StampId };
export type Card = W & { uid: number };

/** 役。2026-12-09 作り直し: 品詞は「色(スート)」、文字数は「数(ランク)」。品詞が5つしかなく、同じ品詞を積む役が9割を占めていた */
export type Kind = 'one' | 'pair' | 'two' | 'three' | 'step' | 'head' | 'flush' | 'house' | 'four' | 'sflush' | 'five';
export const KIND_ORDER: Kind[] = ['one', 'pair', 'two', 'three', 'head', 'step', 'flush', 'house', 'four', 'sflush', 'five'];
export const KINDS: Record<Kind, { name: string; c: number; m: number; how: string; up: [number, number] }> = {
    one: { name: 'ハイカード', c: 5, m: 1, how: '役なし。一番長い1枚だけで計算', up: [10, 1] },
    pair: { name: 'ワンペア', c: 10, m: 2, how: '同じ文字数が2枚', up: [15, 1] },
    two: { name: 'ツーペア', c: 20, m: 2, how: '同じ文字数のペアが2組', up: [20, 1] },
    three: { name: 'スリーカード', c: 30, m: 3, how: '同じ文字数が3枚', up: [20, 2] },
    head: { name: 'イニシャル', c: 30, m: 3, how: '同じ頭文字が3枚', up: [15, 2] },
    step: { name: 'ストレート', c: 30, m: 4, how: '文字数が1つずつ続く5枚(例 5・6・7・8・9文字)', up: [30, 3] },
    flush: { name: 'フラッシュ', c: 35, m: 4, how: '同じ品詞が5枚', up: [15, 2] },
    house: { name: 'フルハウス', c: 40, m: 4, how: '同じ文字数3枚 + 別の同じ文字数2枚', up: [25, 2] },
    four: { name: 'フォーカード', c: 60, m: 7, how: '同じ文字数が4枚', up: [30, 3] },
    sflush: { name: 'ストレートフラッシュ', c: 100, m: 8, how: '同じ品詞で、文字数が1つずつ続く5枚', up: [40, 4] },
    five: { name: 'ファイブカード', c: 120, m: 12, how: '同じ文字数が5枚', up: [35, 3] },
};
export const POS_NAME: Record<string, string> = { 動: '動詞', 名: '名詞', 形: '形容詞', 副: '副詞', 句: '熟語' };
export const POS_COLOR: Record<string, string> = { 動: '#F87171', 名: '#60A5FA', 形: '#34D399', 副: '#C084FC', 句: '#F6C85F' };

/** 1枚の力: 文字数 + 帯(500=1 … 900=5) */
export const chipsOf = (c: W) => c.w.replace(/[^A-Za-z]/g, '').length + Math.max(1, Math.round((c.b - 400) / 100));
const len = (c: W) => c.w.replace(/[^A-Za-z]/g, '').length;
const ini = (c: W) => c.w.trim()[0]?.toLowerCase() || '';

/** 出した札から役と、数える札を決める。数 = 文字数、色 = 品詞 */
export function detect(cards: Card[]): { kind: Kind; scored: Card[] } {
    if (!cards.length) return { kind: 'one', scored: [] };
    const group = (f: (c: Card) => string) => { const m = new Map<string, Card[]>(); cards.forEach(c => m.set(f(c), [...(m.get(f(c)) || []), c])); return [...m.values()].sort((a, b) => b.length - a.length || len(b[0]) - len(a[0])); };
    const byLen = group(c => String(len(c)));
    const top = byLen[0], second = byLen[1];
    const five = cards.length === 5;
    const flush = five && cards.every(c => c.p === cards[0].p);
    const ls = cards.map(len).sort((a, b) => a - b);
    const step = five && ls.every((v, k) => k === 0 || v === ls[k - 1] + 1);
    if (top.length >= 5) return { kind: 'five', scored: top.slice(0, 5) };
    if (flush && step) return { kind: 'sflush', scored: cards };
    if (top.length >= 4) return { kind: 'four', scored: top.slice(0, 4) };
    if (top.length === 3 && second && second.length >= 2) return { kind: 'house', scored: [...top, ...second.slice(0, 2)] };
    if (flush) return { kind: 'flush', scored: cards };
    if (step) return { kind: 'step', scored: cards };
    const hd = group(ini)[0];
    if (hd && hd.length >= 3) return { kind: 'head', scored: hd };
    if (top.length === 3) return { kind: 'three', scored: top };
    if (top.length === 2 && second && second.length === 2) return { kind: 'two', scored: [...top, ...second] };
    if (top.length === 2) return { kind: 'pair', scored: top };
    const longest = [...cards].sort((a, b) => len(b) - len(a))[0];
    return { kind: 'one', scored: [longest] };
}
/** 意味を当てたあと: 外した札は場から消え、当てた札だけで役を作り直す。外した札は「外し」として後ろに残す(咎める主が見る) */
export function settle(scored: Card[], ok: Set<string>): { kind: Kind; scored: Card[]; lost: Card[] } {
    const hit = scored.filter(c => ok.has(c.uid + ''));
    const lost = scored.filter(c => !ok.has(c.uid + ''));
    if (!hit.length) return { kind: 'one', scored: lost, lost };
    const d = detect(hit);
    return { kind: d.kind, scored: [...d.scored, ...lost], lost };
}
export const kindBase = (k: Kind, lv: number) => ({ c: KINDS[k].c + KINDS[k].up[0] * (lv - 1), m: KINDS[k].m + KINDS[k].up[1] * (lv - 1) });

/** 1手の場の様子(お守りが見る) */
export type Ctx = {
    kind: Kind; played: Card[]; scored: Card[]; ok: Set<string>; fast: Set<string>;
    lastHand: boolean; money: number; streak: number; misses: number; discUsed: number; firstHand: boolean;
};
export type Eff = { c?: number; m?: number; x?: number };
export type Owned = { id: string; n: number };
export type CharmDef = {
    id: string; name: string; text: string; price: number; tier: 1 | 2 | 3;
    card?: (c: Card, x: Ctx, n: number) => Eff | null;
    hand?: (x: Ctx, n: number) => Eff | null;
    hs?: number; ds?: number; hands?: number; cap?: number; forgive?: boolean;
    grow?: 'win' | 'discard' | 'skip' | 'glass';
    mirror?: boolean;
};
const posIs = (p: string[]) => (c: Card): boolean => p.includes(c.p);
export const CHARMS: CharmDef[] = [
    { id: 'noun', name: '名詞の紋章', text: '当てた名詞の札1枚ごとに 倍率+3', price: 5, tier: 1, card: c => (c.p === '名' ? { m: 3 } : null) },
    { id: 'verb', name: '動詞の紋章', text: '当てた動詞の札1枚ごとに 倍率+3', price: 5, tier: 1, card: c => (c.p === '動' ? { m: 3 } : null) },
    { id: 'adj', name: '修飾の紋章', text: '当てた形容詞・副詞の札1枚ごとに 倍率+4', price: 5, tier: 1, card: c => (posIs(['形', '副'])(c) ? { m: 4 } : null) },
    { id: 'phr', name: '熟語の紋章', text: '当てた熟語の札1枚ごとに チップ+40', price: 5, tier: 1, card: c => (c.p === '句' ? { c: 40 } : null) },
    { id: 'long', name: 'ロングワード', text: '当てた9文字以上の札に チップ+25', price: 4, tier: 1, card: c => (len(c) >= 9 ? { c: 25 } : null) },
    { id: 'short', name: 'ショートワード', text: '当てた6文字以下の札に 倍率+4', price: 4, tier: 1, card: c => (len(c) <= 6 ? { m: 4 } : null) },
    { id: 'high', name: '上級者の紋', text: '当てた800点帯以上の札1枚ごとに 倍率×1.5', price: 7, tier: 2, card: c => (c.b >= 800 ? { x: 1.5 } : null) },
    { id: 'fast', name: '電光石火', text: '2秒以内に当てた札に チップ+15', price: 5, tier: 1, card: (c, x) => (x.fast.has(c.i) ? { c: 15 } : null) },
    { id: 'lucky', name: '幸運くじ', text: '札を当てるたび4回に1回 倍率+10', price: 5, tier: 1, card: () => (Math.random() < .25 ? { m: 10 } : null) },
    { id: 'pair', name: 'ペアの灯', text: '同じ文字数2枚以上が入る役なら 倍率+8', price: 4, tier: 1, hand: x => (['pair', 'two', 'three', 'house', 'four', 'five'].includes(x.kind) ? { m: 8 } : null) },
    { id: 'suit', name: '同色の灯', text: 'フラッシュ・ストレートフラッシュなら 倍率×3', price: 7, tier: 2, hand: x => (['flush', 'sflush'].includes(x.kind) ? { x: 3 } : null) },
    { id: 'trio', name: '大役の灯', text: 'スリーカード・フルハウス・フォーカード・ファイブカードなら 倍率×2', price: 7, tier: 2, hand: x => (['three', 'house', 'four', 'five'].includes(x.kind) ? { x: 2 } : null) },
    { id: 'bell', name: 'イニシャルの鈴', text: 'イニシャルなら 倍率×3', price: 7, tier: 2, hand: x => (x.kind === 'head' ? { x: 3 } : null) },
    { id: 'stair', name: 'ストレートの灯', text: 'ストレート・ストレートフラッシュなら 倍率×3', price: 7, tier: 2, hand: x => (['step', 'sflush'].includes(x.kind) ? { x: 3 } : null) },
    { id: 'clean', name: '全問正解', text: '出した札を全部当てたら 倍率×2', price: 8, tier: 3, hand: x => (x.played.length >= 3 && x.misses === 0 ? { x: 2 } : null) },
    { id: 'last', name: 'とどめの一手', text: 'その戦いの最後の手なら 倍率×3', price: 6, tier: 2, hand: x => (x.lastHand ? { x: 3 } : null) },
    { id: 'streak', name: '連続正解の数珠', text: 'この挑戦中の連続正解の数だけ 倍率+', price: 6, tier: 2, hand: x => (x.streak > 0 ? { m: x.streak } : null) },
    { id: 'bank', name: '貯金箱', text: '持ち金5ごとに 倍率+2', price: 5, tier: 1, hand: x => (x.money >= 5 ? { m: Math.floor(x.money / 5) * 2 } : null) },
    { id: 'seed', name: '伸び盛りの苗', text: '戦いに勝つたびに 倍率+3ずつ増える', price: 6, tier: 2, grow: 'win', hand: (_x, n) => (n > 0 ? { m: n * 3 } : null) },
    { id: 'trash', name: '捨て札の糧', text: '札を捨てるたびに 倍率+1ずつ増える', price: 6, tier: 2, grow: 'discard', hand: (_x, n) => (n > 0 ? { m: n } : null) },
    { id: 'spring', name: '活力の泉', text: 'いつも チップ+40', price: 4, tier: 1, hand: () => ({ c: 40 }) },
    { id: 'well', name: '倍率の泉', text: 'いつも 倍率+6', price: 5, tier: 1, hand: () => ({ m: 6 }) },
    { id: 'glove', name: '大きな手', text: '手札が1枚増える', price: 6, tier: 2, hs: 1 },
    { id: 'bin', name: '捨て札箱', text: '捨てられる回数が1増える', price: 5, tier: 1, ds: 1 },
    { id: 'extra', name: '追加の一手', text: '戦いの手番が1増える', price: 7, tier: 3, hands: 1 },
    { id: 'safe', name: '外し保険', text: '1手に1枚まで 外した札も当たりとして数える(覚え直しには入る)', price: 7, tier: 3, forgive: true },
    { id: 'bag', name: '利子袋', text: '利子の上限が5から10になる', price: 5, tier: 2, cap: 5 },
    { id: 'vowel', name: '母音の護符', text: '当てた札の母音(a・i・u・e・o)1つごとに チップ+4', price: 4, tier: 1, card: c => ({ c: (c.w.match(/[aeiou]/gi) || []).length * 4 }) },
    { id: 'eight', name: '八文字の輪', text: '当てた8文字の札に 倍率+8', price: 5, tier: 1, card: c => (len(c) === 8 ? { m: 8 } : null) },
    { id: 'low', name: '基礎の紋', text: '当てた500点帯の札に チップ+20 倍率+2', price: 4, tier: 1, card: c => (c.b === 500 ? { c: 20, m: 2 } : null) },
    { id: 'rich', name: '成金の冠', text: '持ち金が20以上なら 倍率×2', price: 7, tier: 2, hand: x => (x.money >= 20 ? { x: 2 } : null) },
    { id: 'skip', name: '飛び石', text: '戦いを飛ばすたびに 倍率×0.5ずつ増える(×1から)', price: 6, tier: 2, grow: 'skip', hand: (_x, n) => (n > 0 ? { x: 1 + n * .5 } : null) },
    { id: 'one', name: '一点突破', text: '1枚だけ出したら 倍率×5', price: 6, tier: 2, hand: x => (x.played.length === 1 ? { x: 5 } : null) },
    { id: 'full', name: '満員の宝箱', text: '5枚出したら 倍率+15', price: 5, tier: 1, hand: x => (x.played.length >= 5 ? { m: 15 } : null) },
    { id: 'nodisc', name: '無駄なし', text: 'その戦いで1回も捨てていなければ 倍率×2', price: 6, tier: 2, hand: x => (x.discUsed === 0 ? { x: 2 } : null) },
    { id: 'first', name: '先手必勝', text: 'その戦いの最初の手なら チップ+50 倍率+10', price: 5, tier: 1, hand: x => (x.firstHand ? { c: 50, m: 10 } : null) },
    { id: 'eye', name: '印の目利き', text: '当てた札に印があれば 倍率×1.5', price: 7, tier: 2, card: c => (c.s ? { x: 1.5 } : null) },
    { id: 'gild', name: '金箔仕上げ', text: '当てた札が金の印なら さらに 倍率+8', price: 4, tier: 1, card: c => (c.s === 'gold' ? { m: 8 } : null) },
    { id: 'glassx', name: '割れた心', text: '硝子の札が割れるたびに 倍率×0.75ずつ増える(×1から)', price: 6, tier: 2, grow: 'glass', hand: (_x, n) => (n > 0 ? { x: 1 + n * .75 } : null) },
    { id: 'mirror', name: '映し鏡', text: '最初に当てた札をもう1回数える', price: 8, tier: 3, mirror: true },
    { id: 'crown', name: '塔の王冠', text: 'いつも 倍率×1.5', price: 9, tier: 3, hand: () => ({ x: 1.5 }) },
];
export const charmOf = (id: string) => CHARMS.find(c => c.id === id)!;

export type BossId = 'noVerb' | 'noNoun' | 'half' | 'small' | 'four' | 'blind' | 'halfM' | 'first';
export const BOSSES: Record<BossId, { name: string; text: string }> = {
    noVerb: { name: '静止の主', text: '動詞の札はチップにならない' },
    noNoun: { name: '無名の主', text: '名詞の札はチップにならない' },
    half: { name: '急かす主', text: '答える時間が半分になる' },
    small: { name: '握りつぶす主', text: '手札が6枚になる' },
    four: { name: '狭める主', text: '出せるのは4枚までになる' },
    blind: { name: '霧の主', text: '札の品詞が見えない' },
    halfM: { name: '咎める主', text: '1枚外すごとに倍率が半分になる' },
    first: { name: '待たせる主', text: '最初の1手は計算に入らない' },
};
export const BOSS_IDS = Object.keys(BOSSES) as BossId[];

/** 目標点(階ごと)。小 x1、大 x1.5、主 x2 */
export const FLOOR_BASE = [80, 380, 1200, 3000, 6000, 11000, 19000, 32000];   // 12/9 はじめの2階をゆるく(正答65%の人が1階で6割落ちていた)
export const FLOORS = FLOOR_BASE.length;
export const STAGE_NAME = ['先鋒', '中堅', '大将'];
/** 塔の段。登りきるたびに次の段が開く。段ごとに重ねてきびしくなる */
export const ASC = [
    { name: '一の段', text: 'ふつう' },
    { name: '二の段', text: '敵の体力×1.3' },
    { name: '三の段', text: 'さらに 捨てる回数-1' },
    { name: '四の段', text: 'さらに 店の品が金+1' },
    { name: '五の段', text: 'さらに 手番-1' },
    { name: '六の段', text: 'さらに 敵の体力×1.3' },
];
export const ascTarget = (a: number) => (a >= 1 ? 1.3 : 1) * (a >= 5 ? 1.3 : 1);
export const targetOf = (floor: number, stage: number, asc = 0) => Math.round(FLOOR_BASE[Math.min(FLOORS - 1, floor)] * [1, 1.5, 2][stage] * ascTarget(asc));
export const prizeOf = (stage: number) => [3, 4, 5][stage];

/** 小・大の戦いを飛ばすともらえる しおり。報酬の金は無くなる */
export type TagId = 'money' | 'scroll' | 'stamp' | 'charm' | 'sale';
export const TAGS: Record<TagId, { name: string; text: string }> = {
    money: { name: '金運のしおり', text: '金+8' },
    scroll: { name: '修練のしおり', text: 'いちばん使った役が Lv+1' },
    stamp: { name: '印集めのしおり', text: '山札の札2枚に印がつく' },
    charm: { name: 'お守りのしおり', text: 'お守りを1つもらう(空きがあれば)' },
    sale: { name: '値切りのしおり', text: '次の店の商品が全部半額' },
};
export const TAG_IDS = Object.keys(TAGS) as TagId[];

/** 1手の点を順に計算する。並べて見せるために、増えた順の記録も返す */
export type Step = { who: string; c: number; m: number; at?: string; kind: 'base' | 'card' | 'charm' | 'miss' };
export function scoreHand(x: Ctx, lv: number, owned: Owned[], boss: BossId | null): { c: number; m: number; total: number; steps: Step[] } {
    const base = kindBase(x.kind, lv);
    let c = base.c, m = base.m;
    const steps: Step[] = [{ who: KINDS[x.kind].name, c, m, kind: 'base' }];
    const firstOk = x.scored.find(cd => x.ok.has(cd.uid + ''));
    const seq = owned.some(o => charmOf(o.id).mirror) && firstOk ? [firstOk, ...x.scored] : x.scored;
    for (const card of seq) {
        if (!x.ok.has(card.uid + '')) { if (boss === 'halfM') { m = Math.max(1, m / 2); steps.push({ who: `${card.w} 外し`, c, m, at: card.uid + '', kind: 'miss' }); } continue; }
        const dead = (boss === 'noVerb' && card.p === '動') || (boss === 'noNoun' && card.p === '名');
        if (!dead) {
            c += chipsOf(card); steps.push({ who: card.w, c, m, at: card.uid + '', kind: 'card' });
            if (card.s === 'red') { m += 6; steps.push({ who: STAMPS.red.name, c, m, at: card.uid + '', kind: 'card' }); }
            if (card.s === 'blue') { c += 30; steps.push({ who: STAMPS.blue.name, c, m, at: card.uid + '', kind: 'card' }); }
            if (card.s === 'glass') { m *= 2; steps.push({ who: STAMPS.glass.name, c, m, at: card.uid + '', kind: 'card' }); }
        }
        for (const o of owned) {
            const d = charmOf(o.id); const e = d.card?.(card, x, o.n); if (!e) continue;
            if (e.c) c += e.c; if (e.m) m += e.m; if (e.x) m *= e.x;
            steps.push({ who: d.name, c, m, at: o.id, kind: 'charm' });
        }
    }
    for (const o of owned) {
        const d = charmOf(o.id); const e = d.hand?.(x, o.n); if (!e) continue;
        if (e.c) c += e.c; if (e.m) m += e.m; if (e.x) m *= e.x;
        steps.push({ who: d.name, c, m, at: o.id, kind: 'charm' });
    }
    m = Math.round(m * 10) / 10;
    return { c, m, total: Math.round(c * m), steps };
}

export const shuffle = <T,>(a: T[]): T[] => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/** 店の品ぞろえ: お守り2つ + 役の巻物2つ。持っているお守りは出さない。値の高いお守りは浅い階では出にくい */
export type Offer = { t: 'charm'; id: string; price: number; sold?: boolean } | { t: 'scroll'; kind: Kind; price: number; sold?: boolean } | { t: 'stamp'; stamp: StampId; price: number; sold?: boolean };
export function stock(owned: Owned[], floor: number, asc = 0, sale = false): Offer[] {
    const have = new Set(owned.map(o => o.id));
    const pool = CHARMS.filter(c => !have.has(c.id) && (c.tier < 3 || floor >= 1));
    const w = (c: CharmDef) => (c.tier === 1 ? 6 : c.tier === 2 ? 3 : 1);
    const out: Offer[] = [];
    const bag = [...pool];
    for (let k = 0; k < 2 && bag.length; k++) {
        const sum = bag.reduce((s, c) => s + w(c), 0); let r = Math.random() * sum, at = 0;
        for (let i = 0; i < bag.length; i++) { r -= w(bag[i]); if (r <= 0) { at = i; break; } }
        const c = bag.splice(at, 1)[0]; out.push({ t: 'charm', id: c.id, price: c.price });
    }
    const ks = shuffle(KIND_ORDER.filter(k => k !== 'one')).slice(0, 1);
    ks.forEach(k => out.push({ t: 'scroll', kind: k, price: 3 }));
    out.push({ t: 'stamp', stamp: pick(STAMP_IDS), price: 3 });
    const up = asc >= 3 ? 1 : 0;
    return out.map(o => ({ ...o, price: sale ? Math.max(1, Math.ceil((o.price + up) / 2)) : o.price + up }));
}

/* ---------- 塔の出来事(先鋒・中堅に勝ったあと、半分の確率) ---------- */
export type EventId = 'boat' | 'blank' | 'ledger' | 'lost' | 'bell' | 'mirror' | 'tide';
export const EVENTS: Record<EventId, { title: string; text: string; a: string; b: string }> = {
    boat: { title: '名送りの舟', text: '書庫の窓の下に、小さな舟がつないである。札を一枚乗せて流せば、その札は二度と戻らない。舟べりに、古い金貨が置いてある。', a: '札を一枚流す(金 +5)', b: '舟に触らない' },
    blank: { title: '白紙団の取引', text: '白い服の男が、階段に腰かけている。「札を三枚、白く戻させてくれ。礼はする」', a: '渡す(金 +10・山札から3枚消える)', b: '断る' },
    ledger: { title: '書庫番の帳面', text: 'ムクサの字で、誰がどの言葉をどう並べたかが、びっしり書きこまれている。', a: 'いちばん出した役を読む(その役 Lv+1)', b: '知らない役を読む(どれか1つ Lv+2)' },
    lost: { title: '落とし物の札', text: '踊り場に、印の押された札が落ちている。持ち主の名前は、もう消えかけている。', a: '印だけ写す(山札の1枚に印)', b: '届け出る(金 +5)' },
    bell: { title: '十三回目の鐘', text: '鳴るはずのない鐘の綱が、目の前に垂れている。引けば、何かが落ちてくる。', a: '綱を引く(金 5・お守りを1つ)', b: '引かない' },
    mirror: { title: '写し鏡', text: '踊り場の壁に、曇ったまま誰にも拭われていない鏡がかかっている。印の押された札をかざすと、鏡の向こうの白い札にも、同じ印がじわりと浮かび上がった。', a: '印を写す(印のある札の印が、別の札2枚にも付く)', b: '鏡を割る(金 +3)' },
    tide: { title: '潮の時計', text: '書庫のいちばん奥で、砂の代わりに海水がぽたりぽたりと落ちる時計が、静かに時を刻んでいる。金貨を投げ入れると、音もなく潮が満ち始める。', a: '持っている金をすべて沈める(すべての役 Lv+1)', b: '何もせず立ち去る' },
};
export const EVENT_IDS = Object.keys(EVENTS) as EventId[];
