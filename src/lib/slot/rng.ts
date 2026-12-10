/** 種を渡せる乱数(mulberry32)。同じ種なら同じ流れになる。試し打ちで同じ展開を再現するため。 */
export type Rng = { next: () => number; get: () => number; set: (v: number) => void };
export function makeRng(seed: number): Rng {
    let s = seed >>> 0;
    return {
        next: () => {
            s = (s + 0x6D2B79F5) >>> 0;
            let t = s;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        },
        get: () => s,
        set: v => { s = v >>> 0; },
    };
}
/** 重みの並びから1つ選ぶ(重みの合計は1でなくてよい) */
export function pickIndex(r: number, weights: readonly number[]): number {
    let sum = 0; for (const w of weights) sum += w;
    let x = r * sum;
    for (let i = 0; i < weights.length; i++) { x -= weights[i]; if (x < 0) return i; }
    return weights.length - 1;
}
