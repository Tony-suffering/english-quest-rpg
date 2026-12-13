/**
 * 野生との駆け引き(Hunt.tsx)の数字だけ。画面から切り離して、scripts/duel-hunt-sim.mts で勝てる割合を試せるようにしてある。
 */
export type Tier = 0 | 1 | 2;            // 0 = 知ってる語 / 1 = この土地の新しい語 / 2 = 1つ上の帯の語
export const TURNS = 3;                  // この手数で倒せないと逃げられる
export const POWER: Record<Tier, number> = { 0: 34, 1: 50, 2: 80 };
export const HP = { first: 70, fresh: 100, had: 60, rare: 120 };   // first = はじめの2回と、隊が3体そろうまで。席が少ないと外した時に後が無いので、負け続けて仲間が増えない形を避ける
/** 何回やったか(Hunt.tsx が数える) */
export const PLAYS_KEY = 'duel:quest:hunt:v1';
export const huntPlays = () => { try { return Number(localStorage.getItem(PLAYS_KEY) || 0); } catch { return 9; } };

/** 賭けの段。当てるたびに石が増え、色違いの抽選が1回ずつ。外すと、仲間にできるはずだった子ごと逃げる */
export const BETS = [{ stones: 5, shiny: .12 }, { stones: 15, shiny: .35 }];

/** 1回の攻めの強さ。edge: 1 有利 / -1 不利 / 0 ふつう */
/** 言葉の星ごとの強さ(wordStars.ts と同じ数字。こちらは画面を読まずに試せるよう 数字だけ持つ) */
export const OWN = [34, 46, 62, 85];
export const damage = (tier: Tier, edge: number, myLv: number, foeLv: number, stars = 0) => {
    const lv = Math.max(.85, Math.min(1.3, 1 + (myLv - foeLv) * .04));
    return Math.round(Math.max(POWER[tier], OWN[Math.max(0, Math.min(3, stars))]) * (edge > 0 ? 1.5 : edge < 0 ? .75 : 1) * lv);
};

/** 使った席に次の言葉を配る段。手元が難しい言葉だけにならないようにする */
export const nextTier = (others: Tier[], r = Math.random()): Tier => {
    if (others.every(t => t === 2)) return r < .5 ? 0 : 1;
    return r < .3 ? 0 : r < .65 ? 1 : 2;
};
/** はじめの手札 */
export const firstTiers = (n: number, rnd: () => number = Math.random): Tier[] => {
    const base: Tier[] = n >= 3 ? [0, 1, 2] : n === 2 ? [rnd() < .5 ? 0 : 1, 2] : [1];
    for (let i = base.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
    return base;
};
