/**
 * 超デラックス スロットの頭脳。見た目から完全に切り離してある(React も DOM も使わない)。
 *
 *   const slot = createSlot({ app: 'word-duel', seed: 1 });
 *   slot.on('result', g => ...);   // 1ゲームの結果(役・払い出し・演出の予定・リールの止まる位置)
 *   slot.on('state', s => ...);    // 状態が変わったとき(NORMAL / CZ / BONUS / RUSH / FEVER / AFTER)
 *   slot.bet({ correct: true });   // コインを入れる = カードを1枚めくった / 言葉を当てた
 *
 * 決まりごと
 *   - 結果が先、演出は後。レバーを叩いた瞬間に役が決まり、それに合わせて演出を選ぶ
 *   - 台はうそをつかない。確定の演出(table.ts の pMiss = 0)は、外れのゲームでは絶対に出ない。__tests__ で10万ゲーム数える
 *   - 予告(カットイン・リーチなど)を抽選するのは、当たりのゲームと純ハズレのゲームだけ。小役のゲームは静かに速く終わる
 *   - 状態は localStorage の slot:v1:<app> に残す(storage を渡さなければ、ブラウザの localStorage)
 */
import { makeRng, pickIndex, type Rng } from './rng';
import { beforeRevive, solveChance, solveCherry, solveLine, solveMiss, solveReachMiss, type Stops } from './strip';
import { TABLE_ENGLISH, type Table } from './table';
import type { BetOpt, Ev, Flag, Game, Kind, Plan, State, Sym, Tier } from './types';

export type SlotStorage = { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void };
export type SlotOptions = { seed?: number; table?: Table; app?: string; storage?: SlotStorage | null };
export type Slot = {
    bet: (o?: BetOpt) => Game;
    on: { (ev: 'result', fn: (g: Game) => void): () => void; (ev: 'state', fn: (s: State) => void): () => void };
    state: () => State;
    table: () => Table;
    setTable: (t: Table) => void;
    reset: (seed?: number) => void;
    seed: () => number;
    /** 試し打ち用: 状態を直接書きかえる(RUSH の途中から見る、天井の直前に飛ぶ、など) */
    patch: (p: Partial<State>) => void;
};

export const emptyPlan = (): Plan => ({ lever: 'normal', freeze: false, pre: false, cutin: 0, button: '', stopHigh: false, reach: false, sup: false, giji: 0, revive: false, yaku: false, hold: 1, stage: 0, crack: 0, lamp: false });
const freshState = (): State => ({
    mode: 'NORMAL', games: 0, since: 0, credit: 0, zencho: null,
    czLeft: 0, bonusLeft: 0, bonusBig: false, bonusGain: 0,
    rushLeft: 0, chain: 0, rushGain: 0, rushGames: 0, feverLeft: 0, afterLeft: 0,
    counts: { bonus: 0, big: 0, cz: 0, rush: 0 },
});
const clone = (s: State): State => ({ ...s, zencho: s.zencho ? { ...s.zencho } : null, counts: { ...s.counts } });

/** その演出の予定に、どの演出が入っているか(table.ts の fxDefs の id) */
export function fxIds(p: Plan): string[] {
    const a: string[] = [];
    if (p.lever === 'heavy') a.push('lever_heavy');
    if (p.lever === 'silent') a.push('lever_silent');
    if (p.pre) a.push('pre');
    if (p.freeze) a.push('freeze');
    if (p.cutin) a.push(`cutin_${p.cutin}`);
    if (p.stopHigh) a.push('stop_high');
    if (p.giji) a.push(`giji_${p.giji}`);
    if (p.reach) a.push('reach');
    if (p.button) a.push(`btn_${p.button}`);
    if (p.sup) a.push('super');
    if (p.yaku) a.push('yaku');
    if (p.revive) a.push('revive');
    return a;
}

export function createSlot(opt: SlotOptions = {}): Slot {
    let table = opt.table ?? TABLE_ENGLISH;
    let seed = (opt.seed ?? Math.floor(Math.random() * 0x7fffffff)) >>> 0;
    const rng: Rng = makeRng(seed);
    const key = `slot:v1:${opt.app ?? 'app'}`;
    const store: SlotStorage | null = opt.storage === undefined
        ? (typeof globalThis !== 'undefined' && (globalThis as { localStorage?: SlotStorage }).localStorage) || null
        : opt.storage;
    let st = freshState();
    const onResult = new Set<(g: Game) => void>(), onState = new Set<(s: State) => void>();

    // 残してあった状態を読む。読めない・形が違うなら、最初から
    try {
        const raw = store?.getItem(key);
        if (raw) {
            const j = JSON.parse(raw) as { st?: State; rng?: number; seed?: number };
            if (j.st && typeof j.st.mode === 'string' && j.st.counts && typeof j.rng === 'number') {
                st = { ...freshState(), ...j.st };
                if (opt.seed === undefined) { rng.set(j.rng); if (typeof j.seed === 'number') seed = j.seed; }
            }
        }
    } catch { /* 壊れていたら最初から */ }
    const save = () => { try { store?.setItem(key, JSON.stringify({ st, rng: rng.get(), seed })); } catch { /* 保存できなくても回る */ } };

    const r = () => rng.next();
    const pickAmt = (list: [number, number][]) => list[pickIndex(r(), list.map(x => x[1]))][0];
    const small = (): Flag => {
        const x = r(), t = table;
        if (x < t.pReplay) return 'replay';
        if (x < t.pReplay + t.pBell) return 'bell';
        if (x < t.pReplay + t.pBell + t.pCherry) return 'cherry';
        return 'miss';
    };
    const rollNormal = (boost: number): Flag => {
        const t = table, x = r();
        let a = t.pBonus * boost * t.bigShare; if (x < a) return 'big';
        a += t.pBonus * boost * (1 - t.bigShare); if (x < a) return 'bonus';
        a += t.pCz * boost; if (x < a) return 'cz';
        a += t.pChance; if (x < a) return 'chance';
        a += t.pCherry; if (x < a) return 'cherry';
        a += t.pBell; if (x < a) return 'bell';
        a += t.pReplay; if (x < a) return 'replay';
        return 'miss';
    };
    const startZencho = (real: boolean, kind: 'bonus' | 'big', ev: Ev[]) => {
        const f = table.fx;
        const len = table.zenchoMin + Math.floor(r() * (table.zenchoMax - table.zenchoMin + 1));
        st.zencho = {
            left: len, real, kind,
            stage: pickIndex(r(), real ? f.stageReal : f.stageFake) as 0 | 1 | 2,
            crackTo: pickIndex(r(), real ? f.crackReal : f.crackFake), crack: 0,
        };
        ev.push({ t: 'zencho_in', real });
    };
    /** 予告の抽選。cls = 純ハズレ / 当たり / RUSH 確定の当たり */
    const stage = (cls: 'miss' | 'hit' | 'prem'): Plan => {
        const p = emptyPlan(), f = table.fx, hit = cls !== 'miss';
        if (table.notice === 'full') { p.lamp = hit; return p; }
        const lv = r();
        if (hit) { if (lv < f.leverSilent) p.lever = 'silent'; else if (lv < f.leverSilent + f.leverHeavy[0]) p.lever = 'heavy'; }
        else if (lv < f.leverHeavy[1]) p.lever = 'heavy';
        if (hit) p.pre = r() < (table.notice === 'mix' ? f.preNotice : table.notice === 'pre' ? 1 : 0);
        if (cls === 'prem') p.freeze = r() < f.freeze;
        p.cutin = pickIndex(r(), hit ? f.cutHit : f.cutMiss) as Tier;
        if (cls === 'prem' && r() < f.cutRainbow) p.cutin = 6;
        p.stopHigh = r() < f.stopHigh[hit ? 0 : 1];
        p.giji = pickIndex(r(), hit ? f.gijiHit : f.gijiMiss) as 0 | 1 | 2 | 3;
        p.reach = hit || r() < f.reachMiss;
        if (p.reach) {
            const b = r(), bt = hit ? f.btnHit : f.btnMiss.map(x => x / f.reachMiss);
            p.button = b < bt[0] ? 'push' : b < bt[0] + bt[1] ? 'hold' : b < bt[0] + bt[1] + bt[2] ? 'mash' : '';
            p.sup = r() < (hit ? f.superHit : f.superMiss / f.reachMiss);
            if (p.sup) p.yaku = r() < (hit ? f.yakuHit / f.superHit : f.yakuMiss / f.superMiss);
        }
        if (hit) p.revive = r() < f.revive;
        p.lamp = hit;
        return p;
    };

    const enterRush = (from: 'cz' | 'bonus' | 'back', ev: Ev[]) => {
        if (from === 'back') st.chain++; else { st.chain = 1; st.rushGain = 0; st.rushGames = 0; st.counts.rush++; }
        st.mode = 'RUSH'; st.rushLeft = table.rushSet; st.since = 0; st.zencho = null; st.afterLeft = 0;
        ev.push({ t: 'rush_in', from });
    };

    function bet(o: BetOpt = {}): Game {
        const correct = o.correct !== false, boost = correct ? table.correctBoost : 1, F = o.force ?? {};
        const ev: Ev[] = [], before = st.mode;
        st.games++;
        let flag: Flag = 'miss', hit = false, prem = false, payout = 0, staged = false;
        let plan = emptyPlan();
        let zen: Game['zencho'] = null;
        let lineSym: Sym | null = null, addAmt = 0;

        if (st.mode === 'NORMAL') {
            st.since++;
            if (st.zencho && !F.flag) {
                // 前兆の中: 小役だけ抽選する。残りが 0 になったゲームで、本前兆なら告知
                const z = st.zencho;
                z.left--; z.crack = Math.min(z.crackTo, z.crack + 1);
                zen = { real: z.real, first: false, stage: z.stage, crackTo: z.crackTo };
                flag = z.left <= 0 && z.real ? z.kind : small();
                if (z.left <= 0) st.zencho = null;
            } else {
                st.zencho = null;
                const ceil = !F.flag && st.since >= table.ceiling;
                if (ceil) ev.push({ t: 'ceiling' });
                flag = F.flag ?? (ceil ? (r() < table.bigShare ? 'big' : 'bonus') : rollNormal(boost));
                if (F.zencho) { startZencho(F.zencho === 'real', flag === 'big' ? 'big' : 'bonus', ev); flag = 'miss'; }
                else if (!F.flag && !ceil) {
                    if ((flag === 'bonus' || flag === 'big') && r() < table.zenchoReal) { startZencho(true, flag, ev); flag = small(); }
                    else if (flag === 'chance') { if (r() < table.czFromChance) flag = 'cz'; else if (r() < table.fakeFromChance) startZencho(false, 'bonus', ev); }
                    else if (flag === 'miss' && r() < table.pFakePlain) startZencho(false, 'bonus', ev);
                }
                const z = st.zencho as State['zencho'];
                if (z) zen = { real: z.real, first: true, stage: z.stage, crackTo: z.crackTo };
            }
            if (flag === 'bonus' || flag === 'big') {
                hit = true; prem = flag === 'big'; staged = true;
                plan = stage(prem ? 'prem' : 'hit');
                st.mode = 'BONUS'; st.bonusBig = prem; st.bonusLeft = prem ? table.bigGames : table.bonusGames; st.bonusGain = 0;
                st.since = 0; st.zencho = null; st.counts.bonus++; if (prem) st.counts.big++;
                ev.push({ t: 'bonus_in', big: prem });
                lineSym = prem ? '7G' : '7R';
            } else if (flag === 'cz') {
                st.mode = 'CZ'; st.czLeft = table.czGames; st.zencho = null; st.counts.cz++;
                ev.push({ t: 'cz_in' });
                lineSym = 'BAR';
            } else if (flag === 'miss') { staged = true; plan = stage('miss'); }
            // 先読み(保留の色・ステージ・ひび)。前兆のゲームだけ色が付く
            if (zen && table.notice !== 'full') {
                const f = table.fx, zs = st.zencho;
                plan.hold = (pickIndex(r(), zen.real ? f.holdReal : f.holdFake) + 1) as Tier;
                plan.stage = zen.stage;
                plan.crack = (zs ? zs.crack : zen.crackTo) as 0 | 1 | 2 | 3;
                if (hit) plan.crack = zen.crackTo as 0 | 1 | 2 | 3;
            }
        } else if (st.mode === 'CZ' || st.mode === 'AFTER') {
            const cz = st.mode === 'CZ';
            st.since++;
            flag = F.flag ?? (r() < (cz ? table.czHit * boost : table.pBack) ? 'rush' : small());
            if (flag === 'rush') {
                hit = true; prem = true; staged = true; plan = stage('prem'); lineSym = 'FACE';
                enterRush(cz ? 'cz' : 'back', ev);
            } else {
                if (flag === 'miss') { staged = true; plan = stage('miss'); }
                if (cz) { st.czLeft--; if (st.czLeft <= 0) { st.mode = 'NORMAL'; ev.push({ t: 'cz_end' }); } }
                else { st.afterLeft--; if (st.afterLeft <= 0) { st.mode = 'NORMAL'; ev.push({ t: 'after_end' }); } }
            }
        } else if (st.mode === 'BONUS') {
            flag = 'bell'; payout = table.bonusPay; lineSym = 'BELL';
            st.bonusGain += payout; st.bonusLeft--;
            if (st.bonusLeft <= 0) {
                const rush = F.rush ?? (st.bonusBig || r() < table.rushFromBonus);
                ev.push({ t: 'bonus_end', rush, gain: st.bonusGain });
                if (rush) enterRush('bonus', ev); else st.mode = 'NORMAL';
            }
        } else if (st.mode === 'RUSH') {
            payout = table.rushPay; st.rushLeft--; st.rushGames++;
            const x = r();
            flag = F.flag ?? (x < table.pFever ? 'fever' : x < table.pFever + table.pAdd ? 'add' : 'bell');
            if (flag === 'fever') { st.mode = 'FEVER'; st.feverLeft = table.feverGames; ev.push({ t: 'fever_in' }); lineSym = 'FACE'; }
            else if (flag === 'add') {
                addAmt = F.amt ?? pickAmt(table.add); st.rushLeft += addAmt; ev.push({ t: 'rush_add', amt: addAmt, fever: false });
                lineSym = addAmt >= 100 ? '7G' : addAmt >= 30 ? '7R' : 'BAR';
                plan.cutin = (addAmt >= 100 ? 6 : addAmt >= 30 ? 4 : 2) as Tier;
            } else { flag = 'bell'; lineSym = 'BELL'; }
            if (st.mode === 'RUSH' && st.rushLeft <= 0) {
                if (F.cont ?? r() < table.rushContinue) { st.rushLeft = table.rushSet; st.chain++; ev.push({ t: 'rush_continue', chain: st.chain }); }
                else { st.mode = 'AFTER'; st.afterLeft = table.afterGames; ev.push({ t: 'rush_end', gain: st.rushGain + payout, chain: st.chain, games: st.rushGames }); }
            }
        } else {
            // FEVER(特化ゾーン): 毎ゲーム上乗せ
            payout = table.rushPay; st.rushGames++; flag = 'add';
            addAmt = F.amt ?? pickAmt(table.feverAdd); st.rushLeft += addAmt; ev.push({ t: 'rush_add', amt: addAmt, fever: true });
            lineSym = addAmt >= 30 ? '7G' : '7R'; plan.cutin = (addAmt >= 30 ? 5 : addAmt >= 10 ? 4 : 3) as Tier;
            st.feverLeft--;
            if (st.feverLeft <= 0) { st.mode = 'RUSH'; ev.push({ t: 'fever_end' }); }
        }

        // 試し打ち用: 演出を決め打ちする。うそにならないよう、形だけ整える
        if (F.plan) {
            plan = { ...plan, ...F.plan };
            if (plan.sup || plan.button || plan.yaku || plan.revive) plan.reach = true;
            if (plan.yaku) plan.sup = true;
            if (hit) { plan.reach = true; plan.lamp = true; } else { plan.revive = false; plan.pre = false; plan.freeze = false; plan.lamp = false; if (plan.lever === 'silent') plan.lever = 'normal'; if (plan.cutin >= 5) plan.cutin = 4; if (plan.giji === 3) plan.giji = 2; }
            if (plan.freeze && !prem) plan.freeze = false;
            if (plan.cutin === 6 && !prem) plan.cutin = 5;
            if (plan.reach && !hit && flag !== 'miss') plan.reach = plan.sup = plan.yaku = false;
            staged = staged || !!F.plan;
        }

        if (before === 'NORMAL' || before === 'CZ' || before === 'AFTER') {
            if (flag === 'bell' || flag === 'cherry' || flag === 'replay' || flag === 'chance') payout = table.pay[flag];
        }
        if (before === 'RUSH' || before === 'FEVER') st.rushGain += payout;
        st.credit += payout;

        // リールの止まる位置
        const steps: Stops[] = [];
        for (let i = 0; i < plan.giji; i++) steps.push(solveMiss(rng));
        if (lineSym && (hit || flag !== 'miss')) {
            const fin = solveLine(rng, lineSym);
            if (plan.revive) steps.push(beforeRevive(rng, fin));
            steps.push(fin);
        } else if (flag === 'cherry') steps.push(solveCherry(rng));
        else if (flag === 'chance') steps.push(solveChance(rng));
        else if (flag === 'bell') steps.push(solveLine(rng, 'BELL'));
        else if (flag === 'replay') steps.push(solveLine(rng, 'REPLAY'));
        else if (plan.reach) {
            lineSym = before === 'CZ' || before === 'AFTER' ? 'FACE' : r() < .85 ? '7R' : '7G';
            steps.push(solveReachMiss(rng, lineSym));
        } else steps.push(solveMiss(rng));
        if (!lineSym && flag === 'bell') lineSym = 'BELL';
        if (!lineSym && flag === 'replay') lineSym = 'REPLAY';

        const kind: Kind = flag === 'miss' ? 'miss' : flag === 'chance' ? 'chance' : flag === 'cz' ? 'cz' : flag === 'bonus' || flag === 'big' ? 'bonus' : flag === 'rush' ? 'rush' : flag === 'add' || flag === 'fever' ? 'rush_add' : 'small';
        const g: Game = { n: st.games, correct, modeBefore: before, mode: st.mode, flag, kind, payout, hit, prem, staged, zencho: zen, steps, lineSym, plan, events: ev, state: clone(st) };
        save();
        onResult.forEach(fn => fn(g));
        if (before !== st.mode) onState.forEach(fn => fn(g.state));
        return g;
    }

    return {
        bet,
        on: ((ev: 'result' | 'state', fn: ((g: Game) => void) | ((s: State) => void)) => {
            const set = (ev === 'result' ? onResult : onState) as Set<typeof fn>;
            set.add(fn); return () => { set.delete(fn); };
        }) as Slot['on'],
        state: () => clone(st),
        table: () => table,
        setTable: t => { table = t; },
        reset: s => { if (s !== undefined) seed = s >>> 0; rng.set(seed); st = freshState(); save(); onState.forEach(fn => fn(clone(st))); },
        seed: () => seed,
        patch: p => { st = { ...st, ...p }; save(); },
    };
}
