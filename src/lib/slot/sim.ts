/**
 * 台を n ゲーム回して数える。テスト(10万ゲーム)と、試し打ちの台の「信頼度の表」の両方が使う。
 */
import { createSlot, fxIds } from './engine';
import { linesOf } from './strip';
import type { Table } from './table';
import type { Mode } from './types';

export type FxCount = { shown: number; hit: number; prem: number };
export type SimStats = {
    n: number;
    modeGames: Record<Mode, number>;
    flags: Record<string, number>;
    bonus: number; big: number; cz: number; czWin: number;
    rush: number; rushFrom: Record<string, number>; rushGames: number; rushLong: number; rushSets: number; rushContinue: number; back: number; afterRuns: number;
    bonusEnd: number; bonusToRush: number;
    ceiling: number; maxSince: number;
    payout: number;
    /** 予告を抽選した通常時のゲーム: 当たり・RUSH 確定の当たり・純ハズレ の数 */
    normal: { hit: number; prem: number; miss: number };
    czStage: { hit: number; prem: number; miss: number };
    fx: Record<string, FxCount>;
    fxCz: Record<string, FxCount>;
    /** 先読み。zencho = 前兆の本数、hold は前兆のゲームごと、stage と crack は前兆1本ごと */
    zencho: { real: number; fake: number };
    pre: Record<string, { shown: number; real: number }>;
    /** うそ: 当たっていないのにラインがそろった、確定演出が外れで出た、などの数。0 でなければ台がうそをついている */
    lies: string[];
    /** 1日 = dayBets 枚として、RUSH に入った回数の分布 */
    days: { n: number; rushMean: number; rush0: number; heatMean: number };
};

export function simulate(table: Table, n: number, opt: { seed?: number; correct?: boolean | number; dayBets?: number } = {}): SimStats {
    const slot = createSlot({ table, seed: opt.seed ?? 20261210, storage: null });
    const cr = typeof opt.correct === 'number' ? opt.correct : opt.correct === false ? 0 : 1;
    let cs = 12345;
    const coin = () => { cs = (Math.imul(cs, 1103515245) + 12345) >>> 0; return cs / 4294967296; };
    const s: SimStats = {
        n, modeGames: { NORMAL: 0, CZ: 0, BONUS: 0, RUSH: 0, FEVER: 0, AFTER: 0 }, flags: {},
        bonus: 0, big: 0, cz: 0, czWin: 0, rush: 0, rushFrom: {}, rushGames: 0, rushLong: 0, rushSets: 0, rushContinue: 0, back: 0, afterRuns: 0,
        bonusEnd: 0, bonusToRush: 0, ceiling: 0, maxSince: 0, payout: 0,
        normal: { hit: 0, prem: 0, miss: 0 }, czStage: { hit: 0, prem: 0, miss: 0 }, fx: {}, fxCz: {},
        zencho: { real: 0, fake: 0 }, pre: {}, lies: [],
        days: { n: 0, rushMean: 0, rush0: 0, heatMean: 0 },
    };
    const lie = (m: string) => { if (s.lies.length < 20) s.lies.push(m); };
    const pre = (id: string, real: boolean) => { const c = s.pre[id] || (s.pre[id] = { shown: 0, real: 0 }); c.shown++; if (real) c.real++; };
    const dayBets = opt.dayBets ?? 100;
    let dayRush = 0, dayHeat = 0, dayLeft = dayBets, rushDays = 0, heatDays = 0;
    for (let i = 0; i < n; i++) {
        const g = slot.bet({ correct: coin() < cr });
        s.modeGames[g.modeBefore]++; s.flags[g.flag] = (s.flags[g.flag] || 0) + 1; s.payout += g.payout;
        s.maxSince = Math.max(s.maxSince, g.state.since);
        let heat = false;
        for (const e of g.events) {
            if (e.t === 'bonus_in') { s.bonus++; if (e.big) s.big++; heat = true; }
            if (e.t === 'cz_in') { s.cz++; heat = true; }
            if (e.t === 'rush_in') { s.rushFrom[e.from] = (s.rushFrom[e.from] || 0) + 1; if (e.from === 'cz') s.czWin++; if (e.from === 'back') s.back++; else { s.rush++; dayRush++; } }
            if (e.t === 'rush_continue') s.rushContinue++;
            if (e.t === 'rush_end') { s.rushSets++; s.rushGames += e.games; s.rushLong = Math.max(s.rushLong, e.games); s.afterRuns++; }
            if (e.t === 'bonus_end') { s.bonusEnd++; if (e.rush) s.bonusToRush++; }
            if (e.t === 'ceiling') s.ceiling++;
            if (e.t === 'zencho_in') { if (e.real) s.zencho.real++; else s.zencho.fake++; }
        }
        // 予告の数え方
        const group = g.modeBefore === 'NORMAL' ? s.normal : g.modeBefore === 'CZ' ? s.czStage : null;
        const fxs = g.modeBefore === 'NORMAL' ? s.fx : g.modeBefore === 'CZ' ? s.fxCz : null;
        const ids = fxIds(g.plan);
        if (group && fxs && g.staged) {
            if (g.hit) { group.hit++; if (g.prem) group.prem++; } else group.miss++;
            for (const id of ids) { const c = fxs[id] || (fxs[id] = { shown: 0, hit: 0, prem: 0 }); c.shown++; if (g.hit) c.hit++; if (g.prem) c.prem++; }
            if (g.plan.cutin >= 4 || g.plan.sup || g.plan.reach) heat = true;
        } else if (g.modeBefore !== 'RUSH' && g.modeBefore !== 'FEVER' && g.modeBefore !== 'AFTER' && ids.length) lie(`予告を抽選しないゲームで演出が出た: ${g.n} ${ids.join(',')}`);
        // 先読み
        if (g.zencho && table.notice !== 'full') {
            pre(`hold_${g.plan.hold}`, g.zencho.real);
            if (g.zencho.first) { pre(`stage_${g.zencho.stage}`, g.zencho.real); pre(`crack_${g.zencho.crackTo}`, g.zencho.real); }
            if (g.plan.hold >= 4 || g.plan.stage === 2) heat = true;
        } else if (g.plan.hold !== 1 || g.plan.stage !== 0 || g.plan.crack !== 0) lie(`前兆でないのに先読みが出た: ${g.n}`);
        // うそ: 最終の止まり方が、役と合っているか
        const fin = g.steps[g.steps.length - 1], lines = linesOf(fin);
        const lined = lines.find(l => l.line === 1);
        if (lines.some(l => l.line !== 1)) lie(`中段以外のラインがそろった: ${g.n}`);
        if (g.hit && (!lined || lined.sym !== g.lineSym)) lie(`当たりなのにそろっていない: ${g.n}`);
        if (!g.hit && lined && (lined.sym === '7R' || lined.sym === '7G' || lined.sym === 'FACE') && g.modeBefore !== 'RUSH' && g.modeBefore !== 'FEVER') lie(`外れなのに 7 か顔がそろった: ${g.n}`);
        if (g.flag === 'miss' && lined) lie(`純ハズレなのにそろった: ${g.n}`);
        if (g.plan.lamp !== g.hit) lie(`ランプと当たりが合わない: ${g.n}`);
        if (heat) dayHeat++;
        // 1日の枚数に、RUSH と特化ゾーンのゲームは数えない(今日めくった札が流れるだけで、新しい1枚ではない)
        if (g.modeBefore === 'RUSH' || g.modeBefore === 'FEVER') continue;
        if (--dayLeft === 0) { s.days.n++; rushDays += dayRush; heatDays += dayHeat; if (!dayRush) s.days.rush0++; dayRush = 0; dayHeat = 0; dayLeft = dayBets; }
    }
    if (s.days.n) { s.days.rushMean = rushDays / s.days.n; s.days.heatMean = heatDays / s.days.n; }
    return s;
}
