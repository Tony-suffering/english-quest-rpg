/**
 * たくさん引いて数える。検査(__tests__)と試し引きの台の「10万回」ボタンが使う
 */
import { draw, freshSave, lies, type Mon } from './engine';
import { RARITIES, TIERS, rank, type Rarity, type Tier } from './table';

export type SimStats = {
    pulls: number;
    /** 単発と、10連の1〜9枠目(ふつうの抽選)の珍しさの数 */
    plain: Record<Rarity, number>; plainN: number;
    /** 10連の確定枠の珍しさの数 */
    sure: Record<Rarity, number>; sureN: number;
    /** 最後の光の色 x 珍しさ */
    byFinal: Record<Tier, Record<Rarity, number>>;
    /** 光り始めの色 x 珍しさ */
    byStart: Record<Tier, Record<Rarity, number>>;
    /** 昇格した回数 / 暗転 x 珍しさ */
    promoted: number; freeze: Record<Rarity, number>;
    /** 10連で、いちばんいい子が最後に来た回数 */
    tens: number; bestLast: number;
    lies: string[];
};
const zero = () => Object.fromEntries(RARITIES.map(r => [r, 0])) as Record<Rarity, number>;

/** n 回ぶん引く(半分は単発、半分は10連) */
export function simulate(mons: Mon[], n: number, seed = 1): SimStats {
    const st: SimStats = {
        pulls: 0, plain: zero(), plainN: 0, sure: zero(), sureN: 0,
        byFinal: Object.fromEntries(TIERS.map(t => [t, zero()])) as SimStats['byFinal'],
        byStart: Object.fromEntries(TIERS.map(t => [t, zero()])) as SimStats['byStart'],
        promoted: 0, freeze: zero(), tens: 0, bestLast: 0, lies: [],
    };
    let save = freshSave(seed);
    let turn = 0;
    while (st.pulls < n) {
        const ten = turn++ % 2 === 1 && n - st.pulls >= 10;
        const r = draw(save, mons, ten ? 10 : 1, { free: true });
        if (!r.ok) break;
        save = r.save;
        // 持ち物が増え続けると重いので、ときどき空にする(はじめて/星の検査は数だけで見る)
        if (save.dex.length > 140) save = { ...freshSave(save.seed), pulls: save.pulls };
        const bad = lies(r.pulls, ten);
        if (bad.length && st.lies.length < 20) st.lies.push(...bad.slice(0, 20 - st.lies.length));
        if (ten) {
            st.tens++;
            const last = r.pulls[9];
            if (r.pulls.every(p => rank(p.mon.rarity) * 10 + p.plan.final <= rank(last.mon.rarity) * 10 + last.plan.final)) st.bestLast++;
        }
        for (const p of r.pulls) {
            st.pulls++;
            if (p.sure) { st.sure[p.mon.rarity]++; st.sureN++; } else { st.plain[p.mon.rarity]++; st.plainN++; }
            st.byFinal[p.plan.final][p.mon.rarity]++;
            st.byStart[p.plan.start][p.mon.rarity]++;
            if (p.plan.final > p.plan.start) st.promoted++;
            if (p.plan.freeze) st.freeze[p.mon.rarity]++;
        }
    }
    return st;
}
