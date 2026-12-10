/**
 * リールの帯。1リール 21コマ、3本。窓には上段・中段・下段の3コマが見える。
 * 有効ラインは中段の1本だけ(見て0.3秒で分かるように)。ほかの4本(上段・下段・斜め2本)に、当たっていないのに3つそろう形は出さない。
 * 帯の並びは固定なので、目押しで狙える。7 は各リールに赤2・金1。
 */
import type { Rng } from './rng';
import type { Sym } from './types';

export const REEL_LEN = 21;
export const STRIPS: Sym[][] = [
    ['7R', 'BELL', 'REPLAY', 'CHERRY', 'BAR', 'BELL', 'REPLAY', '7G', 'BELL', 'REPLAY', 'FACE', 'BELL', 'REPLAY', 'BAR', 'CHERRY', 'BELL', 'REPLAY', '7R', 'BELL', 'REPLAY', 'BAR'],
    ['7R', 'REPLAY', 'BELL', 'BAR', 'REPLAY', 'BELL', 'CHERRY', '7G', 'REPLAY', 'BELL', 'FACE', 'REPLAY', 'BELL', 'BAR', 'REPLAY', 'BELL', '7R', 'REPLAY', 'BELL', 'CHERRY', 'BAR'],
    ['7R', 'BELL', 'REPLAY', 'BAR', 'BELL', 'REPLAY', 'CHERRY', '7G', 'BELL', 'REPLAY', 'FACE', 'BELL', 'REPLAY', 'BAR', 'BELL', 'REPLAY', '7R', 'BELL', 'CHERRY', 'REPLAY', 'BAR'],
];
const mod = (i: number) => ((i % REEL_LEN) + REEL_LEN) % REEL_LEN;
/** 止まる位置 i のとき、窓に見える [上段, 中段, 下段] */
export const windowOf = (reel: number, i: number): [Sym, Sym, Sym] => [STRIPS[reel][mod(i - 1)], STRIPS[reel][mod(i)], STRIPS[reel][mod(i + 1)]];
export type Stops = [number, number, number];

/** 5本のライン(上段・中段・下段・右下がり・右上がり)のうち、3つそろっているラインの絵柄 */
export function linesOf(s: Stops): { line: number; sym: Sym }[] {
    const w = [windowOf(0, s[0]), windowOf(1, s[1]), windowOf(2, s[2])];
    const rows: [number, number, number][] = [[0, 0, 0], [1, 1, 1], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
    const out: { line: number; sym: Sym }[] = [];
    rows.forEach((r, k) => { const a = w[0][r[0]], b = w[1][r[1]], c = w[2][r[2]]; if (a === b && b === c) out.push({ line: k, sym: a }); });
    return out;
}
const where = (reel: number, sym: Sym) => STRIPS[reel].map((s, i) => (s === sym ? i : -1)).filter(i => i >= 0);
const any = (rng: Rng, a: number[]) => a[Math.floor(rng.next() * a.length)];
const rnd = (rng: Rng) => Math.floor(rng.next() * REEL_LEN);
const HEAVY: Sym[] = ['7R', '7G', 'FACE', 'BAR'];

/** 中段に sym が3つそろう止まり方 */
export function solveLine(rng: Rng, sym: Sym): Stops {
    for (let k = 0; k < 60; k++) {
        const s: Stops = [any(rng, where(0, sym)), any(rng, where(1, sym)), any(rng, where(2, sym))];
        const l = linesOf(s);
        if (l.length === 1 && l[0].line === 1) return s;
    }
    return [where(0, sym)[0], where(1, sym)[0], where(2, sym)[0]];
}
/** 純ハズレの止まり方。どのラインもそろわず、左中段にチェリーが無く、中リール中段に顔が無く、中段がテンパイに見えない */
export function solveMiss(rng: Rng): Stops {
    for (let k = 0; k < 200; k++) {
        const s: Stops = [rnd(rng), rnd(rng), rnd(rng)];
        const a = STRIPS[0][s[0]], b = STRIPS[1][s[1]];
        if (a === 'CHERRY' || b === 'FACE') continue;
        if (a === b && HEAVY.includes(a)) continue;
        if (linesOf(s).length) continue;
        return s;
    }
    return [1, 3, 5];
}
/** リーチ外れ: 左と中の中段に sym、右は sym が上段か下段に1コマずれて止まる */
export function solveReachMiss(rng: Rng, sym: Sym): Stops {
    for (let k = 0; k < 100; k++) {
        const c = any(rng, where(2, sym));
        const s: Stops = [any(rng, where(0, sym)), any(rng, where(1, sym)), mod(c + (rng.next() < .5 ? 1 : -1))];
        if (!linesOf(s).length) return s;
    }
    return [where(0, sym)[0], where(1, sym)[0], mod(where(2, sym)[0] + 1)];
}
/** チェリー: 左の中段にチェリー。あとはそろわない */
export function solveCherry(rng: Rng): Stops {
    for (let k = 0; k < 200; k++) {
        const s: Stops = [any(rng, where(0, 'CHERRY')), rnd(rng), rnd(rng)];
        if (STRIPS[1][s[1]] === 'FACE' || linesOf(s).length) continue;
        return s;
    }
    return [3, 1, 1];
}
/** チャンス目: 中リールの中段に顔が1つだけ止まる */
export function solveChance(rng: Rng): Stops {
    for (let k = 0; k < 200; k++) {
        const s: Stops = [rnd(rng), any(rng, where(1, 'FACE')), rnd(rng)];
        const a = STRIPS[0][s[0]], c = STRIPS[2][s[2]];
        if (a === 'FACE' || a === 'CHERRY' || c === 'FACE' || linesOf(s).length) continue;
        return s;
    }
    return [1, 10, 1];
}
/** 復活の手前: 最終の止まり方から、右だけ1コマずれた形 */
export function beforeRevive(rng: Rng, fin: Stops): Stops {
    const up: Stops = [fin[0], fin[1], mod(fin[2] + 1)], dn: Stops = [fin[0], fin[1], mod(fin[2] - 1)];
    const first = rng.next() < .5 ? up : dn, second = first === up ? dn : up;
    return linesOf(first).length ? second : first;
}
