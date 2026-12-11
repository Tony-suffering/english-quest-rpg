/**
 * ガチャの頭脳の検査
 *
 * 実行: npx tsx src/lib/gacha/__tests__/gacha.test.ts
 *
 * 見ているもの
 *   - 10万回引いて、台がうそをつかない(光の色の下限・虹・暗転・10連の確定・いちばんいい子が最後)
 *   - 出やすさが設定表どおり(4σ の内)
 *   - 石が足りないと引けない / 天井の印で好きな子と交換できる / かぶりが星になる
 *   - 同じ種なら同じ結果
 *   - 試し引きの指定(force)でも約束は破れない
 */
import assert from 'node:assert/strict';
import DEX from '../../../data/monster-dex-lite.json';
import {
    CEILING, COST, FREEZE_FLOOR, RARITIES, RARITY_JA, RATE, STAR_MAX, TEN_FLOOR, TIERS, TIER_FLOOR, TIER_JA,
    addStones, draw, earnStones, exchange, freshSave, readGacha, writeGacha, lies, monsFromDex, rank, simulate, type Rarity, type Tier,
} from '../index';

let fails = 0;
const ok = (name: string, cond: boolean, detail = '') => { console.log(`${cond ? 'OK ' : 'NG '} ${name}${detail ? '  ' + detail : ''}`); if (!cond) fails++; };
const pct = (x: number) => (x * 100).toFixed(2) + '%';
const near = (got: number, n: number, p: number) => Math.abs(got - n * p) <= 4 * Math.sqrt(Math.max(1, n * p * (1 - p))) + 1;

const MONS = monsFromDex(DEX as Parameters<typeof monsFromDex>[0]);
ok('図鑑から151体', MONS.length === 151, String(MONS.length));

// ---- 10万回 ----
const N = 100_000;
const t0 = Date.now();
const s = simulate(MONS, N, 7);
console.log(`\n${s.pulls} 回(単発と10連を交互に。10連 ${s.tens} 回) ${Date.now() - t0}ms`);
ok('うそが無い', s.lies.length === 0, s.lies.slice(0, 3).join(' | '));
ok('10連は毎回いちばんいい子が最後', s.bestLast === s.tens, `${s.bestLast}/${s.tens}`);

const total = RARITIES.reduce((a, r) => a + RATE[r], 0);
console.log('\n  珍しさ      設定      ふつうの枠(実測)     10連の確定枠(実測)');
for (const r of RARITIES) {
    const p = RATE[r] / total;
    const sureTotal = RARITIES.filter(x => rank(x) >= rank(TEN_FLOOR)).reduce((a, x) => a + RATE[x], 0);
    const ps = rank(r) >= rank(TEN_FLOOR) ? RATE[r] / sureTotal : 0;
    console.log(`  ${RARITY_JA[r].padEnd(5, '　')} ${pct(p).padStart(7)}   ${pct(s.plain[r] / s.plainN).padStart(7)} (${s.plain[r]})   ${pct(s.sure[r] / s.sureN).padStart(7)} (${s.sure[r]})`);
    ok(`  ${RARITY_JA[r]} の出やすさ(ふつう)`, near(s.plain[r], s.plainN, p));
    ok(`  ${RARITY_JA[r]} の出やすさ(確定枠)`, near(s.sure[r], s.sureN, ps));
}

console.log('\n  最後の光   出た回数   約束(下限)   その色で出た珍しさの内わけ');
for (const t of TIERS) {
    const row = s.byFinal[t], n = RARITIES.reduce((a, r) => a + row[r], 0);
    const below = RARITIES.filter(r => rank(r) < rank(TIER_FLOOR[t])).reduce((a, r) => a + row[r], 0);
    console.log(`  ${TIER_JA[t]}         ${String(n).padStart(6)}   ${RARITY_JA[TIER_FLOOR[t]]}以上    ${RARITIES.filter(r => row[r]).map(r => `${RARITY_JA[r]} ${pct(row[r] / n)}`).join(' / ')}`);
    ok(`  ${TIER_JA[t]} の下限より下が0回`, below === 0, String(below));
}
const rb = s.byFinal[6];
ok('虹は伝説以上だけ', rb.common + rb.uncommon + rb.rare + rb.partner === 0);
const fz = s.freeze;
ok('暗転は伝説以上だけ', RARITIES.filter(r => rank(r) < rank(FREEZE_FLOOR)).every(r => fz[r] === 0), JSON.stringify(fz));
ok('暗転が実際に出ている', fz.legend + fz.myth > 0);
ok('昇格が実際に出ている', s.promoted > N * 0.1, `${s.promoted} 回 (${pct(s.promoted / N)})`);
ok('虹で始まる光は0回', RARITIES.every(r => s.byStart[6][r] === 0));

// ---- 石・天井・星 ----
const mini = MONS;
let sv = freshSave(1, 0);
const no = draw(sv, mini, 1);
ok('石が無いと引けない', !no.ok);
sv = addStones(sv, COST.ten * 11);
const one = draw(sv, mini, 1);
assert(one.ok);
ok('単発で石が減る', one.save.stones === sv.stones - COST.one);
ok('単発で印が1つ', one.save.marks === 1);
let cur = one.save;
for (let i = 0; i < 10; i++) { const r = draw(cur, mini, 10); assert(r.ok); cur = r.save; }
ok('印が天井に届く', cur.marks >= CEILING, String(cur.marks));
const myth = mini.find(m => m.rarity === 'myth')!;
const ex = exchange(cur, mini, myth.id);
ok('天井で好きな子(幻)と交換できる', ex.ok && ex.pull.mon.id === myth.id && ex.save.marks === cur.marks - CEILING);
if (ex.ok) ok('交換の演出もうそをつかない', lies([ex.pull], false).length === 0 && ex.pull.plan.final === 6);
const ex2 = exchange({ ...cur, marks: CEILING - 1 }, mini, myth.id);
ok('印が足りないと交換できない', !ex2.ok);

// かぶりは星。同じ子だけの図鑑で引く
const solo = [MONS[0]];
let ss = freshSave(3);
let starOk = true;
for (let i = 1; i <= 8; i++) { const r = draw(ss, solo, 1, { free: true }); assert(r.ok); ss = r.save; const p = r.pulls[0]; if (p.copies !== i || p.stars !== Math.min(STAR_MAX, i) || p.isNew !== (i === 1) || p.starUp !== (i > 1 && i <= STAR_MAX)) starOk = false; }
ok('かぶりは星になり、星5で止まる', starOk);

// 同じ種なら同じ結果
const a = draw(freshSave(99), MONS, 10, { free: true }), b = draw(freshSave(99), MONS, 10, { free: true });
ok('同じ種なら同じ結果', a.ok && b.ok && a.pulls.map(p => p.mon.id + p.plan.steps.join('')).join() === b.pulls.map(p => p.mon.id + p.plan.steps.join('')).join());

// ---- 試し引きの指定でも約束は破れない ----
let forceOk = true, forceN = 0;
for (const r of RARITIES) for (const fin of TIERS) for (const st of TIERS) for (const fr of [true, false]) for (const ten of [false, true]) {
    const res = draw(freshSave(forceN++), MONS, ten ? 10 : 1, { free: true, force: { rarity: r as Rarity, final: fin as Tier, start: st as Tier, freeze: fr } });
    assert(res.ok);
    if (lies(res.pulls, ten).length) { forceOk = false; console.log('   ', r, fin, st, fr, ten, lies(res.pulls, ten)); }
}
ok(`指定を${forceN}通り試しても約束は破れない`, forceOk);
const blueGold = draw(freshSave(5), MONS, 1, { free: true, force: { rarity: 'partner', final: 5, start: 2 } });
ok('青で始まり金に昇格する指定が効く', blueGold.ok && blueGold.pulls[0].plan.start === 2 && blueGold.pulls[0].plan.final === 5);
const fake = draw(freshSave(5), MONS, 1, { free: true, force: { rarity: 'common', final: 6, freeze: true } });
ok('ノーマルに虹と暗転を指定しても出ない', fake.ok && fake.pulls[0].plan.final === 1 && !fake.pulls[0].plan.freeze);
const kn = draw(freshSave(8), MONS, 1, { free: true, force: { mon: 'm001' }, known: ['m001'] });
ok('旅の仲間にいる子は NEW にしない', kn.ok && !kn.pulls[0].isNew && kn.pulls[0].copies === 1 && lies(kn.pulls, false).length === 0);
// ---- 土地の祭壇: その土地の子が出やすい。珍しさの出やすさは変えない ----
{
    const N = 20000, cnt: Record<string, number> = {}, cnt0: Record<string, number> = {};
    let here = 0, here0 = 0, upOk = true, sv = freshSave(606), sv0 = freshSave(606);
    for (let i = 0; i < N; i++) {
        const r = draw(sv, MONS, 1, { free: true, land: 600 }); assert(r.ok); sv = { ...r.save, marks: 0 };
        const p = r.pulls[0]; cnt[p.mon.rarity] = (cnt[p.mon.rarity] || 0) + 1;
        if (p.mon.land === 600) here++;
        if (!!p.up !== (p.mon.land === 600)) upOk = false;
        const r0 = draw(sv0, MONS, 1, { free: true }); assert(r0.ok); sv0 = { ...r0.save, marks: 0 };
        cnt0[r0.pulls[0].mon.rarity] = (cnt0[r0.pulls[0].mon.rarity] || 0) + 1; if (r0.pulls[0].mon.land === 600) here0++;
        if (r0.pulls[0].up) upOk = false;
    }
    const drift = Math.max(...RARITIES.map(r => Math.abs((cnt[r] || 0) - (cnt0[r] || 0)) / N));
    ok(`港町の祭壇では港町の子が半分以上(${(here / N * 100).toFixed(1)}% / ふだん ${(here0 / N * 100).toFixed(1)}%)`, here / N > .5 && here / N > here0 / N * 2);
    ok(`土地を選んでも珍しさの出やすさは変わらない(ずれ最大 ${(drift * 100).toFixed(2)}%)`, drift < .015);
    ok('その土地の子にだけ up の印が付く', upOk);
}
storeCheck();

console.log(fails ? `\n${fails} 件 NG` : '\n全部 OK');
process.exit(fails ? 1 : 0);

// ---- 端末の記録(旅で当てると石がたまる)。上の process.exit より前に動かすため関数にして先に呼ぶ ----
function storeCheck() {
    const mem: Record<string, string> = {};
    (globalThis as unknown as { localStorage: Pick<Storage, 'getItem' | 'setItem'> }).localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
    ok('記録が無ければ石0から', readGacha().stones === 0);
    earnStones(7); earnStones(5);
    ok('当てた数だけ石がたまる', readGacha().stones === 12);
    const g1 = draw(addStones(readGacha(), 100), MONS, 10); assert(g1.ok); writeGacha(g1.save);
    ok('引いた結果が残る(図鑑・印・石)', readGacha().dex.length === g1.save.dex.length && readGacha().marks === 10 && readGacha().stones === 12);
    earnStones(3);
    ok('引いたあとも石は足せて、図鑑は消えない', readGacha().stones === 15 && readGacha().dex.length === g1.save.dex.length);
}
