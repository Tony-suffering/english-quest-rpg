/** 種を渡せる乱数(mulberry32。スロットの rng と同じ式)。同じ種なら同じ流れになる */
export function next(seed: number): [number, number] {
    const s = (seed + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}
/** 状態を持つ乱数。save.seed を読み書きする */
export type Rng = { r: () => number; seed: () => number };
export function makeRng(seed: number): Rng {
    let s = seed >>> 0;
    return { r: () => { const [x, n] = next(s); s = n; return x; }, seed: () => s };
}
/** 重み付きの選択 */
export function pick<T>(r: number, items: readonly (readonly [T, number])[]): T {
    let sum = 0; for (const [, w] of items) sum += w;
    let x = r * sum;
    for (const [v, w] of items) { x -= w; if (x < 0) return v; }
    return items[items.length - 1][0];
}
