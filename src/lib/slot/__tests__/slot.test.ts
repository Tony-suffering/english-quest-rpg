/**
 * 超デラックス スロットの頭脳の検査
 *
 * 実行: npx tsx src/lib/slot/__tests__/slot.test.ts
 *
 * 見ているもの
 *   - 10万ゲーム回して、当たりの確率が設定表どおり
 *   - 台がうそをつかない: 確定の演出は外れで1回も出ない / 当たっていないのにそろわない / ランプと当たりが合う
 *   - 信頼度が、設定表から計算した値どおり(100万ゲーム)
 *   - 天井を越えてハマらない
 *   - 同じ種なら同じ流れ。保存して読み直しても続きから同じ流れ
 */
import assert from 'node:assert/strict';
import { createSlot, fxDefs, preDefs, preTrust, simulate, trust, TABLE_ENGLISH, TABLE_REAL, type Game, type Table } from '../index';

let fails = 0;
const ok = (name: string, cond: boolean, detail = '') => { console.log(`${cond ? 'OK ' : 'NG '} ${name}${detail ? '  ' + detail : ''}`); if (!cond) fails++; };
const pct = (x: number) => (x * 100).toFixed(2) + '%';
const one = (x: number) => (x > 0 ? '1/' + (1 / x).toFixed(1) : '-');
/** 二項分布で 4σ の内か */
const near = (got: number, n: number, p: number) => Math.abs(got - n * p) <= 4 * Math.sqrt(Math.max(1, n * p * (1 - p))) + 1;

function check(t: Table, correct: boolean) {
    const N = 100_000, s = simulate(t, N, { correct });
    const tag = `[${t.name} / ${correct ? '当てた' : '外した'}]`;
    console.log(`\n${tag} ${N} ゲーム`);
    console.log(`  状態ごとのゲーム数: ${Object.entries(s.modeGames).map(([k, v]) => `${k} ${v}`).join(' / ')}`);
    ok(`${tag} うそが無い`, s.lies.length === 0, s.lies.slice(0, 3).join(' | '));
    // 通常時で、前兆の外・天井の外のゲームだけが BONUS と CZ を抽選する。その数を出して確率を比べる
    const boost = correct ? t.correctBoost : 1;
    const slot = createSlot({ table: t, seed: 7, storage: null });
    let open = 0, bonusDrawn = 0, czDrawn = 0, czGames = 0, czWin = 0;
    for (let i = 0; i < N; i++) {
        const before = slot.state();
        const g = slot.bet({ correct });
        if (before.mode === 'NORMAL' && !before.zencho && before.since + 1 < t.ceiling) {
            open++;
            if (g.events.some(e => e.t === 'bonus_in') || g.events.some(e => e.t === 'zencho_in' && e.real)) bonusDrawn++;
            if (g.flag === 'cz') czDrawn++;
        }
        if (before.mode === 'CZ') { czGames++; if (g.flag === 'rush') czWin++; }
    }
    const pCzAll = t.pCz * boost + t.pChance * t.czFromChance;
    ok(`${tag} BONUS の抽選`, near(bonusDrawn, open, t.pBonus * boost), `設定 ${one(t.pBonus * boost)} / 実測 ${one(bonusDrawn / open)}`);
    ok(`${tag} CZ の抽選(チャンス目経由を含む)`, near(czDrawn, open, pCzAll), `設定 ${one(pCzAll)} / 実測 ${one(czDrawn / open)}`);
    ok(`${tag} CZ 中の当たり`, near(czWin, czGames, t.czHit * boost), `設定 ${one(t.czHit * boost)} / 実測 ${one(czWin / czGames)}`);
    ok(`${tag} BIG の割合`, near(s.big, s.bonus, t.bigShare), `設定 ${pct(t.bigShare)} / 実測 ${pct(s.big / s.bonus)}`);
    const toRush = t.bigShare + (1 - t.bigShare) * t.rushFromBonus;
    ok(`${tag} BONUS から RUSH`, near(s.bonusToRush, s.bonusEnd, toRush), `設定 ${pct(toRush)} / 実測 ${pct(s.bonusToRush / s.bonusEnd)}`);
    const sets = s.rushContinue + s.rushSets;
    ok(`${tag} RUSH の継続`, near(s.rushContinue, sets, t.rushContinue), `設定 ${pct(t.rushContinue)} / 実測 ${pct(s.rushContinue / sets)}`);
    ok(`${tag} 天井を越えない`, s.maxSince <= t.ceiling + t.czGames + t.zenchoMax + 1, `天井 ${t.ceiling} / いちばんハマった ${s.maxSince} / 天井到達 ${s.ceiling} 回`);
    console.log(`  BONUS 合算(通常時の実質) ${one(s.bonus / s.modeGames.NORMAL)} / CZ ${one(s.cz / s.modeGames.NORMAL)} / CZ 成功 ${pct(s.czWin / s.cz)}`);
    console.log(`  RUSH 初当たり ${s.rush} 回(通常時 ${one(s.rush / (s.modeGames.NORMAL + s.modeGames.CZ + s.modeGames.AFTER))}) / 1回の平均 ${(s.rushGames / s.rushSets).toFixed(1)} ゲーム / 最長 ${s.rushLong} / 引き戻し ${pct(s.back / s.afterRuns)}`);
    console.log(`  1日 100 枚なら: RUSH 平均 ${s.days.rushMean.toFixed(2)} 回 / RUSH に入らない日 ${pct(s.days.rush0 / s.days.n)} / 熱い場面 平均 ${s.days.heatMean.toFixed(1)} 回`);
    return s;
}

// 1. 確率とうそ
const a = check(TABLE_ENGLISH, true);
check(TABLE_ENGLISH, false);
check(TABLE_REAL, true);
ok('英語の速さ: 1日 100 枚で RUSH に平均 0.6〜2.2 回入る', a.days.rushMean >= .6 && a.days.rushMean <= 2.2, a.days.rushMean.toFixed(2));

// 2. 告知の切りかえ(先告知・後告知・完全告知)でも、うそが無い
for (const notice of ['pre', 'post', 'full'] as const) {
    const s = simulate({ ...TABLE_ENGLISH, notice }, 100_000, { correct: .7, seed: 99 });
    ok(`告知 ${notice}: うそが無い`, s.lies.length === 0, s.lies.slice(0, 2).join(' | '));
    if (notice === 'full') ok('完全告知: 予告が1つも出ない', Object.keys(s.fx).length === 0 && Object.keys(s.pre).every(k => k === 'hold_1' || k === 'stage_0' || k === 'crack_0'));
    if (notice === 'pre') ok('先告知: 当たりは全部レバーで光る', (s.fx.pre?.shown || 0) === s.normal.hit);
}

// 3. 信頼度(100万ゲーム)。設定表から計算した値と、実測を並べる
{
    const t = TABLE_ENGLISH, N = 1_000_000, s = simulate(t, N, { correct: .7, seed: 3 });
    ok('100万ゲーム: うそが無い', s.lies.length === 0, s.lies.slice(0, 3).join(' | '));
    const all = s.normal.hit + s.normal.miss, ph = (s.normal.hit - s.normal.prem) / all, pp = s.normal.prem / all, pm = s.normal.miss / all;
    const czAll = s.czStage.hit + s.czStage.miss, cp = s.czStage.prem / czAll, cm = s.czStage.miss / czAll;
    console.log(`\n信頼度の表(${t.name}・100万ゲーム・当てる率 70%)`);
    console.log('演出 | 段 | 当たりで出る率 | 外れで出る率 | 通常時の信頼度(計算 / 実測) | RUSH まで | CZ 中の信頼度(計算 / 実測)');
    for (const d of fxDefs(t)) {
        const c = s.fx[d.id] || { shown: 0, hit: 0, prem: 0 }, z = s.fxCz[d.id] || { shown: 0, hit: 0, prem: 0 };
        const want = trust(d, ph, pp, pm), wantCz = trust(d, 0, cp, cm);
        const got = c.shown ? c.hit / c.shown : 0, gotCz = z.shown ? z.hit / z.shown : 0;
        console.log(`${d.label} | ${d.tier} | ${pct(d.pHit || d.pPrem)} | ${pct(d.pMiss)} | ${pct(want.hit)} / ${pct(got)} (${c.shown}回) | ${pct(want.rush)} | ${pct(wantCz.hit)} / ${pct(gotCz)} (${z.shown}回)`);
        if (d.pMiss === 0) ok(`確定: ${d.label} は外れで出ない`, c.shown === c.hit && z.shown === z.hit && c.shown + z.shown > 0, `${c.shown + z.shown} 回 全部当たり`);
        if (d.pHit === 0 && d.pMiss === 0) ok(`RUSH 確定: ${d.label}`, c.shown === c.prem && z.shown === z.prem);
        if (c.shown >= 200) ok(`信頼度: ${d.label}`, near(c.hit, c.shown, want.hit), `計算 ${pct(want.hit)} / 実測 ${pct(got)}`);
    }
    const real = s.zencho.real / (s.zencho.real + s.zencho.fake);
    console.log(`\n先読みの表(前兆のうち本前兆 ${pct(real)})`);
    // 保留の色は前兆のゲームごとに数えるので、本前兆のゲームの割合で比べる
    const holdAll = Object.entries(s.pre).filter(([k]) => k.startsWith('hold_')).reduce((x, [, v]) => ({ shown: x.shown + v.shown, real: x.real + v.real }), { shown: 0, real: 0 });
    for (const d of preDefs(t)) {
        const c = s.pre[d.id] || { shown: 0, real: 0 };
        const prior = d.id.startsWith('hold_') ? holdAll.real / holdAll.shown : real;
        const want = preTrust(d, prior), got = c.shown ? c.real / c.shown : 0;
        console.log(`${d.label} | 本前兆で ${pct(d.pReal)} | ガセで ${pct(d.pFake)} | 信頼度 計算 ${pct(want)} / 実測 ${pct(got)} (${c.shown}回)`);
        if (d.pFake === 0) ok(`確定: ${d.label} はガセで出ない`, c.shown === c.real && c.shown > 0, `${c.shown} 回 全部本前兆`);
        else if (c.shown >= 200) ok(`先読みの信頼度: ${d.label}`, near(c.real, c.shown, want), `計算 ${pct(want)} / 実測 ${pct(got)}`);
    }
    // 段の順(白 < 青 < 緑 < 赤 < 金 = 虹 = 100%)
    const tr = [1, 2, 3, 4, 5, 6].map(i => { const c = s.fx[`cutin_${i}`]; return c ? c.hit / c.shown : 0; });
    ok('カットインは 白 < 青 < 緑 < 赤 < 金 の順に熱い', tr[0] < tr[1] && tr[1] < tr[2] && tr[2] < tr[3] && tr[3] < tr[4] && tr[4] === 1 && tr[5] === 1, tr.map(pct).join(' < '));
}

// 4. 同じ種なら同じ流れ / 保存して読み直しても同じ流れ
{
    const sig = (g: Game) => `${g.flag}:${g.mode}:${g.payout}:${g.steps.map(x => x.join('.')).join('/')}:${JSON.stringify(g.plan)}`;
    const x = createSlot({ seed: 42, storage: null }), y = createSlot({ seed: 42, storage: null });
    let same = true; for (let i = 0; i < 5000; i++) if (sig(x.bet({ correct: i % 3 > 0 })) !== sig(y.bet({ correct: i % 3 > 0 }))) same = false;
    ok('同じ種なら同じ流れ', same);
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); } };
    const p = createSlot({ seed: 42, storage, app: 'test' }), q = createSlot({ seed: 42, storage: null });
    for (let i = 0; i < 777; i++) { p.bet(); q.bet(); }
    ok('保存キーは slot:v1:<アプリ名>', [...mem.keys()].join() === 'slot:v1:test');
    const p2 = createSlot({ storage, app: 'test' });
    let cont = true; for (let i = 0; i < 2000; i++) if (sig(p2.bet()) !== sig(q.bet())) cont = false;
    ok('保存して読み直しても、続きから同じ流れ', cont && p2.state().games === 2777);
    mem.set('slot:v1:test', '{こわれた');
    ok('保存が壊れていても回る', createSlot({ storage, app: 'test' }).bet().n === 1);
}

// 5. 試し打ちの決め打ち(演出を個別に出す)でも、うそにならない
{
    const s = createSlot({ seed: 5, storage: null });
    const g1 = s.bet({ force: { flag: 'miss', plan: { cutin: 6, revive: true, freeze: true, lever: 'silent', giji: 3 } } });
    ok('決め打ち: 外れに確定演出を付けても、確定演出は外される', !g1.hit && g1.plan.cutin < 5 && !g1.plan.revive && !g1.plan.freeze && g1.plan.lever !== 'silent' && g1.plan.giji < 3 && !g1.plan.lamp);
    const g2 = s.bet({ force: { flag: 'big', plan: { freeze: true, cutin: 6, sup: true, yaku: true, revive: true, giji: 3 } } });
    ok('決め打ち: BIG は全部乗る', g2.hit && g2.prem && g2.plan.freeze && g2.plan.cutin === 6 && g2.plan.reach && g2.steps.length === 5 && g2.mode === 'BONUS');
}

console.log(fails ? `\n${fails} 件 NG` : '\n全部 OK');
assert.equal(fails, 0);
