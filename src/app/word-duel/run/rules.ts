/**
 * 言葉の塔(WORD DUEL のローグライク)の決まり。画面を持たない部分だけ。
 * 本人(2026-12-09)「バラトロのようなローグライクがいいのでは？ いまのままだと、なんで技をやるのかわからん。ショップを作れば毎回違うようになるでしょ？」
 *
 * 1回の挑戦 = 8階 x 3戦(小・大・主)。手札の英単語8枚から最大5枚を出す。品詞・頭文字・文字数がそろうと「役」。
 * 出した札は1枚ずつ意味を当てる。当てた札だけが力になる(英語を知っているほど強い、をそのまま点数にする)。
 * 点数 = 力 x 倍。モンスターの体力(目標点)を、決まった手番のうちに削りきれば勝ち。勝つと店。お守り(常時の効果)を買って組み合わせる。
 * 仕組みの水準で参考にしたもの: 手札から役を作って点を掛け算で伸ばす / 勝つたびの店 / 階ごとに掟を持つ主。絵・名前・言葉は全部この作品のもの。
 */

export type W = { i: string; w: string; j: string; b: number; p: string; l?: string; lj?: string };
export type Card = W & { uid: number };

export type Kind = 'one' | 'pair' | 'two' | 'three' | 'step' | 'head' | 'house' | 'four' | 'five';
export const KIND_ORDER: Kind[] = ['one', 'pair', 'two', 'three', 'step', 'head', 'house', 'four', 'five'];
export const KINDS: Record<Kind, { name: string; c: number; m: number; how: string; up: [number, number] }> = {
    one: { name: 'ひとつ', c: 5, m: 1, how: '役なし。一番長い1枚だけが数える', up: [10, 1] },
    pair: { name: '対', c: 10, m: 2, how: '同じ品詞が2枚', up: [15, 1] },
    two: { name: '二対', c: 20, m: 2, how: '同じ品詞の対が2組', up: [20, 1] },
    three: { name: '三つ', c: 30, m: 3, how: '同じ品詞が3枚', up: [20, 2] },
    step: { name: '階段', c: 30, m: 4, how: '文字数が1つずつ続く5枚(例 5・6・7・8・9文字)', up: [30, 3] },
    head: { name: '頭そろい', c: 35, m: 4, how: '同じ頭文字が3枚', up: [15, 2] },
    house: { name: '組', c: 40, m: 4, how: '同じ品詞3枚 + 別の品詞2枚', up: [25, 2] },
    four: { name: '四つ', c: 60, m: 7, how: '同じ品詞が4枚', up: [30, 3] },
    five: { name: '五つ', c: 100, m: 8, how: '同じ品詞が5枚', up: [35, 3] },
};
export const POS_NAME: Record<string, string> = { 動: '動詞', 名: '名詞', 形: '形容詞', 副: '副詞', 句: '句' };
export const POS_COLOR: Record<string, string> = { 動: '#F87171', 名: '#60A5FA', 形: '#34D399', 副: '#C084FC', 句: '#F6C85F' };

/** 1枚の力: 文字数 + 帯(500=1 … 900=5) */
export const chipsOf = (c: W) => c.w.replace(/[^A-Za-z]/g, '').length + Math.max(1, Math.round((c.b - 400) / 100));
const len = (c: W) => c.w.replace(/[^A-Za-z]/g, '').length;
const ini = (c: W) => c.w.trim()[0]?.toLowerCase() || '';

/** 出した札から役と、数える札を決める */
export function detect(cards: Card[]): { kind: Kind; scored: Card[] } {
    if (!cards.length) return { kind: 'one', scored: [] };
    const by = new Map<string, Card[]>();
    cards.forEach(c => by.set(c.p, [...(by.get(c.p) || []), c]));
    const groups = [...by.values()].sort((a, b) => b.length - a.length);
    const top = groups[0], second = groups[1];
    if (top.length >= 5) return { kind: 'five', scored: top.slice(0, 5) };
    if (top.length >= 4) return { kind: 'four', scored: top.slice(0, 4) };
    if (top.length === 3 && second && second.length === 2) return { kind: 'house', scored: cards };
    const heads = new Map<string, Card[]>();
    cards.forEach(c => heads.set(ini(c), [...(heads.get(ini(c)) || []), c]));
    const hd = [...heads.values()].sort((a, b) => b.length - a.length)[0];
    if (hd && hd.length >= 3) return { kind: 'head', scored: hd };
    if (cards.length === 5) {
        const ls = cards.map(len).sort((a, b) => a - b);
        if (ls.every((v, k) => k === 0 || v === ls[k - 1] + 1)) return { kind: 'step', scored: cards };
    }
    if (top.length === 3) return { kind: 'three', scored: top };
    if (top.length === 2 && second && second.length === 2) return { kind: 'two', scored: [...top, ...second] };
    if (top.length === 2) return { kind: 'pair', scored: top };
    const longest = [...cards].sort((a, b) => len(b) - len(a))[0];
    return { kind: 'one', scored: [longest] };
}
export const kindBase = (k: Kind, lv: number) => ({ c: KINDS[k].c + KINDS[k].up[0] * (lv - 1), m: KINDS[k].m + KINDS[k].up[1] * (lv - 1) });

/** 1手の場の様子(お守りが見る) */
export type Ctx = {
    kind: Kind; played: Card[]; scored: Card[]; ok: Set<string>; fast: Set<string>;
    lastHand: boolean; money: number; streak: number; misses: number;
};
export type Eff = { c?: number; m?: number; x?: number };
export type Owned = { id: string; n: number };
export type CharmDef = {
    id: string; name: string; text: string; price: number; tier: 1 | 2 | 3;
    card?: (c: Card, x: Ctx, n: number) => Eff | null;
    hand?: (x: Ctx, n: number) => Eff | null;
    hs?: number; ds?: number; hands?: number; cap?: number; forgive?: boolean;
    grow?: 'win' | 'discard';
};
const posIs = (p: string[]) => (c: Card): boolean => p.includes(c.p);
export const CHARMS: CharmDef[] = [
    { id: 'noun', name: '名詞の印', text: '当てた名詞の札 1枚ごとに +3倍', price: 5, tier: 1, card: c => (c.p === '名' ? { m: 3 } : null) },
    { id: 'verb', name: '動詞の印', text: '当てた動詞の札 1枚ごとに +3倍', price: 5, tier: 1, card: c => (c.p === '動' ? { m: 3 } : null) },
    { id: 'adj', name: '形容の印', text: '当てた形容詞・副詞の札 1枚ごとに +4倍', price: 5, tier: 1, card: c => (posIs(['形', '副'])(c) ? { m: 4 } : null) },
    { id: 'phr', name: '句の印', text: '当てた句の札 1枚ごとに +40力', price: 5, tier: 1, card: c => (c.p === '句' ? { c: 40 } : null) },
    { id: 'long', name: '長い言葉', text: '当てた 9文字以上の札に +25力', price: 4, tier: 1, card: c => (len(c) >= 9 ? { c: 25 } : null) },
    { id: 'short', name: '短い言葉', text: '当てた 6文字以下の札に +4倍', price: 4, tier: 1, card: c => (len(c) <= 6 ? { m: 4 } : null) },
    { id: 'high', name: '上の帯', text: '当てた 800点帯以上の札 1枚ごとに 倍 x1.5', price: 7, tier: 2, card: c => (c.b >= 800 ? { x: 1.5 } : null) },
    { id: 'fast', name: '早押し', text: '2秒以内に当てた札に +15力', price: 5, tier: 1, card: (c, x) => (x.fast.has(c.i) ? { c: 15 } : null) },
    { id: 'lucky', name: '当たりくじ', text: '札を当てるたび 4回に1回 +10倍', price: 5, tier: 1, card: () => (Math.random() < .25 ? { m: 10 } : null) },
    { id: 'pair', name: '対の灯', text: '同じ品詞2枚以上が入る役なら +8倍', price: 4, tier: 1, hand: x => (['pair', 'two', 'three', 'house', 'four', 'five'].includes(x.kind) ? { m: 8 } : null) },
    { id: 'trio', name: '三つの灯', text: '三つ・組・四つ・五つなら 倍 x2', price: 7, tier: 2, hand: x => (['three', 'house', 'four', 'five'].includes(x.kind) ? { x: 2 } : null) },
    { id: 'bell', name: '頭そろいの鈴', text: '頭そろいなら 倍 x3', price: 7, tier: 2, hand: x => (x.kind === 'head' ? { x: 3 } : null) },
    { id: 'stair', name: '階段の灯', text: '階段なら 倍 x3', price: 7, tier: 2, hand: x => (x.kind === 'step' ? { x: 3 } : null) },
    { id: 'clean', name: '満点の札', text: '出した札を全部当てたら 倍 x2', price: 8, tier: 3, hand: x => (x.played.length >= 3 && x.misses === 0 ? { x: 2 } : null) },
    { id: 'last', name: '最後の一手', text: 'その戦いの最後の手なら 倍 x3', price: 6, tier: 2, hand: x => (x.lastHand ? { x: 3 } : null) },
    { id: 'streak', name: '当て続けの数珠', text: '続けて当てた数(この挑戦の中)だけ +倍', price: 6, tier: 2, hand: x => (x.streak > 0 ? { m: x.streak } : null) },
    { id: 'bank', name: '貯金箱', text: '持ち金 5 ごとに +2倍', price: 5, tier: 1, hand: x => (x.money >= 5 ? { m: Math.floor(x.money / 5) * 2 } : null) },
    { id: 'seed', name: '育つ苗', text: '戦いに勝つたびに +3倍 ずつ増える', price: 6, tier: 2, grow: 'win', hand: (_x, n) => (n > 0 ? { m: n * 3 } : null) },
    { id: 'trash', name: '捨て札の糧', text: '札を捨てるたびに +1倍 ずつ増える', price: 6, tier: 2, grow: 'discard', hand: (_x, n) => (n > 0 ? { m: n } : null) },
    { id: 'spring', name: '力の泉', text: 'いつも +40力', price: 4, tier: 1, hand: () => ({ c: 40 }) },
    { id: 'well', name: '倍の泉', text: 'いつも +6倍', price: 5, tier: 1, hand: () => ({ m: 6 }) },
    { id: 'glove', name: '大きな手', text: '手札が 1枚 増える', price: 6, tier: 2, hs: 1 },
    { id: 'bin', name: '屑かご', text: '捨てられる回数が 1 増える', price: 5, tier: 1, ds: 1 },
    { id: 'extra', name: '予備の一手', text: '戦いの手番が 1 増える', price: 7, tier: 3, hands: 1 },
    { id: 'safe', name: '外し保険', text: '1手に1枚、外した札も当たりとして数える(覚え直しの印は付く)', price: 7, tier: 3, forgive: true },
    { id: 'bag', name: '利子袋', text: '利子の上限が 5 から 10 になる', price: 5, tier: 2, cap: 5 },
];
export const charmOf = (id: string) => CHARMS.find(c => c.id === id)!;

export type BossId = 'noVerb' | 'noNoun' | 'half' | 'small' | 'four' | 'blind' | 'halfM' | 'first';
export const BOSSES: Record<BossId, { name: string; text: string }> = {
    noVerb: { name: '動かぬ主', text: '動詞の札は 力にならない' },
    noNoun: { name: '名を奪う主', text: '名詞の札は 力にならない' },
    half: { name: '急かす主', text: '答える時間が 半分' },
    small: { name: '握りつぶす主', text: '手札が 6枚' },
    four: { name: '狭める主', text: '出せるのは 4枚まで' },
    blind: { name: '霧の主', text: '札の品詞が 見えない' },
    halfM: { name: '咎める主', text: '1枚外すごとに 倍が半分' },
    first: { name: '待たせる主', text: '最初の1手は 数えない' },
};
export const BOSS_IDS = Object.keys(BOSSES) as BossId[];

/** 目標点(階ごと)。小 x1、大 x1.5、主 x2 */
export const FLOOR_BASE = [300, 800, 2000, 5000, 11000, 25000, 50000, 100000];
export const FLOORS = FLOOR_BASE.length;
export const STAGE_NAME = ['小', '大', '主'];
export const targetOf = (floor: number, stage: number) => Math.round(FLOOR_BASE[Math.min(FLOORS - 1, floor)] * [1, 1.5, 2][stage]);
export const prizeOf = (stage: number) => [3, 4, 5][stage];

/** 1手の点を順に計算する。並べて見せるために、増えた順の記録も返す */
export type Step = { who: string; c: number; m: number; at?: string; kind: 'base' | 'card' | 'charm' | 'miss' };
export function scoreHand(x: Ctx, lv: number, owned: Owned[], boss: BossId | null): { c: number; m: number; total: number; steps: Step[] } {
    const base = kindBase(x.kind, lv);
    let c = base.c, m = base.m;
    const steps: Step[] = [{ who: KINDS[x.kind].name, c, m, kind: 'base' }];
    for (const card of x.scored) {
        if (!x.ok.has(card.uid + '')) { if (boss === 'halfM') { m = Math.max(1, m / 2); steps.push({ who: `${card.w} 外し`, c, m, at: card.uid + '', kind: 'miss' }); } continue; }
        const dead = (boss === 'noVerb' && card.p === '動') || (boss === 'noNoun' && card.p === '名');
        if (!dead) { c += chipsOf(card); steps.push({ who: card.w, c, m, at: card.uid + '', kind: 'card' }); }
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
export type Offer = { t: 'charm'; id: string; price: number; sold?: boolean } | { t: 'scroll'; kind: Kind; price: number; sold?: boolean };
export function stock(owned: Owned[], floor: number): Offer[] {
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
    const ks = shuffle(KIND_ORDER.filter(k => k !== 'one')).slice(0, 2);
    ks.forEach(k => out.push({ t: 'scroll', kind: k, price: 3 }));
    return out;
}
