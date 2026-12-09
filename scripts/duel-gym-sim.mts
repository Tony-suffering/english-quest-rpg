// 森のジム(カシの間)に、ふつうに進んだ人が勝てるかを測る。開発室 検証の課題「ジムの勝率を機械で出す」。
//   npx tsx scripts/duel-gym-sim.mts            いまの数値で、正解率 × 寄り道の回数 の表
//   npx tsx scripts/duel-gym-sim.mts 20000      回数を変える
//   npx tsx scripts/duel-gym-sim.mts try        数値の案(下の PLANS)もいっしょに測る
//
// 写した式(変えたら、ここも変える):
//   Battle.tsx   BEATS / movesOf / mk の体力 / hit の傷 / applyEff / foeAct の選び方と .85・外した時の1.3 / 会心 .12 で1.8倍
//   Quest.tsx    foeTeam のジム(森: 2体 Lv2 + 切り札 Lv4) / GYM_ACE 500 = m021 / LEADS / 最初の仲間 m010
//                lvOf・xpAt / settle の経験(その日の最初の勝ち90、ふだん30、負け10) / shareTeam(隊の2・3番目にも同じ量)
//                skDone と Skirmish(3問で先に2問、2回外すと負け、当てると会心 .14+(n-1)*.08 でその場で勝ち)
//                UNLOCK = 3(相棒を除く森の系統を3つ。最初の m010 で1つ)
// 入れていないもの: 名無しの子(5問で3問)、交代(負けた時だけ次を出す)、時間切れ、問いの難しさの差(hard 0〜2 を同じ正解率で数える)
//                    白紙団の新入り・ライバルの経験(寄り道の回数として別に数える)

type Eff = 'burn' | 'heal' | 'drain' | 'para' | 'freeze' | 'guard' | 'haste' | 'poison' | 'weaken' | 'power';
type Move = { id: string; pow: number; type: string; hard: 0 | 1 | 2; eff?: Eff };
type St = { dot?: { f: number; t: number }; para?: number; frozen?: boolean; guard?: number; up?: { m: number; t: number }; down?: number };
type F = { type: string; lv: number; hp: number; max: number; st: St; mv: Move[] };

const BEATS: Record<string, string[]> = { fire: ['grass', 'ice'], water: ['fire', 'earth'], grass: ['water', 'earth'], thunder: ['water', 'sky'], ice: ['sky', 'grass'], earth: ['thunder', 'poison'], sky: ['grass', 'poison'], poison: ['spirit', 'ice'], dark: ['spirit', 'sky'], spirit: ['dark', 'thunder'] };
const T: Record<string, { eff: Eff; ep: number }> = {
    fire: { eff: 'burn', ep: 30 }, water: { eff: 'heal', ep: 0 }, grass: { eff: 'drain', ep: 45 }, thunder: { eff: 'para', ep: 25 }, ice: { eff: 'freeze', ep: 25 },
    earth: { eff: 'guard', ep: 0 }, sky: { eff: 'haste', ep: 0 }, poison: { eff: 'poison', ep: 20 }, dark: { eff: 'weaken', ep: 25 }, spirit: { eff: 'power', ep: 0 },
};
function movesOf(type: string, lv: number, word: boolean): Move[] {
    const t = T[type];
    const wm: Move[] = word ? [{ id: 'word', type, pow: 110, hard: 0 }] : [];
    const basic: Move = { id: 'basic', type: 'none', pow: 40, hard: 0 };
    const typ: Move = lv >= 12 ? { id: 'type2', type, pow: 80, hard: 1 } : { id: 'type', type, pow: 60, hard: 1 };
    const eff: Move = { id: 'eff', type, pow: t.ep, hard: 1, eff: t.eff };
    const big: Move = { id: 'big', type, pow: 95, hard: 2 };
    if (lv >= 7) return [...wm, typ, eff, big];
    if (lv >= 3) return [...wm, basic, typ, eff];
    return [...wm, basic, typ];
}
const mult = (mt: string, tg: string) => (mt === 'none' ? 1 : BEATS[mt]?.includes(tg) ? 1.6 : BEATS[tg]?.includes(mt) ? .65 : 1);
const lvOf = (xp: number) => 1 + Math.floor(Math.sqrt(xp / 12));

/** 測る数値。いまの値が NOW */
type Knobs = { name: string; waterTeam?: string[]; gymLv: [number, number, number]; hpK: [number, number]; foeScale: number; missPen: number; winXp: number; firstXp: number };
const OLD: Knobs = { name: '前(12/9 朝)', gymLv: [2, 2, 4], hpK: [1.2, 1.5], foeScale: .85, missPen: 1.3, winXp: 30, firstXp: 90 };
const NOW: Knobs = { ...OLD, name: 'いま(案E+水、本番)', gymLv: [2, 2, 3], hpK: [1.0, 1.2], waterTeam: ['dark', 'sky', 'grass'] };
// コンボを入れたぶん森のジムを戻す案(12/9 午後、Luna Occulta の依頼)。fg を付けると いま・F・G だけ測る
const BACK: Knobs[] = [
    { ...NOW, name: '案F 体力 1.1/1.3', hpK: [1.1, 1.3] },
    { ...NOW, name: '案G 体力 1.1/1.4', hpK: [1.1, 1.4] },
];
const PLANS: Knobs[] = [
    { ...OLD, name: '案A 切り札 Lv4→3' , gymLv: [2, 2, 3] },
    { ...OLD, name: '案B 体力 1.2/1.5→1.0/1.2', hpK: [1.0, 1.2] },
    { ...OLD, name: '案C 外した時の重さ 1.3→1.0', missPen: 1.0 },
    { ...OLD, name: '案D 野生の勝ち 30→45', winXp: 45 },
    { ...OLD, name: '案E 切り札3 + 体力1.0/1.2', gymLv: [2, 2, 3], hpK: [1.0, 1.2] },
    // 水を選んだ人だけ、ジムの1・2体目を ヨツリ(闇)・ワタリム(風) に。雷のピリヌクを出さない(poolOf(500) の [1] と [2])
    { ...OLD, name: '案E+水 1・2体目を闇・風に', gymLv: [2, 2, 3], hpK: [1.0, 1.2], waterTeam: ['dark', 'sky', 'grass'] },
    { ...OLD, name: '案E+水 1・2体目を入れ替えるだけ(闇・雷)', gymLv: [2, 2, 3], hpK: [1.0, 1.2], waterTeam: ['dark', 'thunder', 'grass'] },
];

const GYM = ['thunder', 'dark', 'grass'];   // poolOf(500) の先頭2つ(m010 ピリヌク・m013 ヨツリ)+ 切り札 m021 カシグラン
const STARTER: Record<string, string> = { fire: 'fire', water: 'water', grass: 'grass' };
// 森の野生(poolOf(500)、m010 は最初から隊にいる)の属性。出会いは同じ確率と仮定
const WILD = ['dark', 'sky', 'grass', 'poison', 'grass', 'grass', 'water', 'sky', 'earth', 'poison', 'grass', 'sky', 'earth', 'poison', 'water', 'thunder', 'dark'];

const r = Math.random;
function skirmish(p: number, need: 2 | 1): boolean {
    let right = 0, wrong = 0; const n = need === 1 ? 1 : 3, maxMiss = need === 1 ? 1 : 2;
    for (let i = 0; i < n; i++) {
        if (r() < p) { right++; if (need === 2 && r() < .14 + (right - 1) * .08) return true; if (right >= need) return true; }
        else { wrong++; if (wrong >= maxMiss) return false; }
    }
    return false;
}

/** 森に入ってからジムの前まで。extra = 捕まえ終わってから、さらに勝った野生の回数(寄り道) */
function journey(p: number, extra: number, K: Knobs) {
    // 隊: [相棒, m010, 1匹目, 2匹目...] の経験
    const xp = [0, 0]; const types = ['', 'thunder'];
    let caught = 1, first = true, fights = 0;
    const gain = (a: number) => { xp[0] += a; if (xp[1] !== undefined) xp[1] += a; if (xp[2] !== undefined) xp[2] += a; };
    while (caught < 3 && fights < 60) {
        fights++;
        if (skirmish(p, 2)) { gain(first ? K.firstXp : K.winXp); first = false; caught++; if (xp.length < 6) { xp.push(0); types.push(WILD[Math.floor(r() * WILD.length)]); } }
        else gain(10);
    }
    let won = 0;
    while (won < extra) { fights++; if (skirmish(p, 2)) { gain(K.winXp); won++; } else gain(10); }
    return { lv: xp.slice(0, 3).map(lvOf), types: types.slice(0, 3), fights };
}

function mkF(type: string, lv: number, k: number): F { const max = Math.round((20 + lv * 5) * k); return { type, lv, hp: max, max, st: {}, mv: movesOf(type, lv, false) }; }

function hit(a: F, d: F, mv: Move, crit: boolean, scale: number) {
    const m = mult(mv.type, d.type);
    const raw = (mv.pow / 10) * (2 + a.lv * .6) * m * (a.st.up?.m || 1) * (a.st.down ? .7 : 1) * (crit ? 1.8 : 1) * (.9 + r() * .2) * scale * (d.st.guard ? .5 : 1);
    const dmg = Math.max(1, Math.round(raw)); d.hp = Math.max(0, d.hp - dmg); return dmg;
}
function applyEff(a: F, d: F, mv: Move, dealt: number, mine: boolean) {
    const heal = (n: number) => { a.hp = Math.min(a.max, a.hp + Math.round(n)); };
    switch (mv.eff) {
        case 'burn': if (d.hp > 0 && !d.st.dot) d.st.dot = { f: .1, t: 4 }; break;
        case 'poison': if (d.hp > 0 && !d.st.dot) d.st.dot = { f: .125, t: 5 }; break;
        case 'heal': heal(a.max * .4); break;
        case 'drain': heal(dealt / 2); break;
        case 'para': if (d.hp > 0) d.st.para = 3; break;
        case 'freeze': if (d.hp > 0) { if (mine) d.st.frozen = true; else d.st.para = 2; } break;
        case 'guard': a.st.guard = 3; break;
        case 'haste': a.st.up = { m: 1.5, t: 3 }; break;
        case 'power': a.st.up = { m: 1.3, t: 4 }; heal(a.max * .2); break;
        case 'weaken': if (d.hp > 0) d.st.down = 3; break;
    }
}
/** 遊ぶ人の選び方: 当たりの見込み × 威力 × 相性 がいちばん大きい技。体力4割未満で回復の技があれば回復 */
function pick(m: F, f: F): Move {
    const hl = m.mv.find(x => x.eff === 'heal'); if (hl && m.hp < m.max * .4) return hl;
    let best = m.mv[0], bv = -1;
    for (const x of m.mv) { const v = x.pow * mult(x.type, f.type) * (x.eff === 'burn' || x.eff === 'poison' ? 1.3 : 1); if (v > bv) { bv = v; best = x; } }
    return best;
}

// 連続正解のコンボ(Battle.tsx の comboMul と同じ式)。nocombo を付けると入れる前の数字
const COMBO = !process.argv.includes('nocombo');
const comboMul = (n: number) => n <= 1 ? 1 : Math.min(1.6, 1 + (n - 1) * .15);

function gym(p: number, me: { lv: number[]; types: string[] }, K: Knobs): boolean {
    const M = me.types.map((t, i) => mkF(t, me.lv[i], 1));
    const E = (me.types[0] === 'water' && K.waterTeam ? K.waterTeam : GYM).map((t, i) => mkF(t, K.gymLv[i], i === 2 ? K.hpK[1] : K.hpK[0]));
    let mi = 0, fi = 0, combo = 0;
    for (let turn = 0; turn < 200; turn++) {
        const m = M[mi], f = E[fi];
        const mv = pick(m, f);
        const ok = r() < p;
        combo = ok ? combo + 1 : 0;
        if (ok) { let d = 0; if (mv.pow > 0) d = hit(m, f, mv, r() < .12, COMBO ? comboMul(combo) : 1); applyEff(m, f, mv, d, true); }
        // endTurn
        if (f.hp <= 0) { fi++; if (fi >= E.length) return true; continue; }
        if (f.st.frozen) f.st.frozen = false;
        else if (!(f.st.para && r() < .4)) {
            const effMv = f.mv.find(x => x.eff), atk = f.mv.filter(x => x.pow > 0 && !x.eff);
            const useEff = effMv && r() < .28 && !(effMv.eff === 'heal' && f.hp > f.max * .6) && !(effMv.eff === 'guard' && f.st.guard) && !((effMv.eff === 'haste' || effMv.eff === 'power') && f.st.up);
            const fm = useEff && effMv ? effMv : atk[Math.floor(r() * atk.length)] || f.mv[0];
            let d = 0; if (fm.pow > 0) d = hit(f, m, fm, false, K.foeScale * (ok ? 1 : K.missPen));
            applyEff(f, m, fm, d, false);
        }
        if (m.hp > 0) for (const x of [m, f]) {
            if (x.st.dot && x.hp > 0) { x.hp = Math.max(0, x.hp - Math.max(1, Math.ceil(x.max * x.st.dot.f))); x.st.dot.t--; if (x.st.dot.t <= 0) delete x.st.dot; }
            if (x.st.para) { x.st.para--; if (!x.st.para) delete x.st.para; }
            if (x.st.guard) { x.st.guard--; if (!x.st.guard) delete x.st.guard; }
            if (x.st.down) { x.st.down--; if (!x.st.down) delete x.st.down; }
            if (x.st.up) { x.st.up.t--; if (x.st.up.t <= 0) delete x.st.up; }
        }
        if (f.hp <= 0) { fi++; if (fi >= E.length) return true; }
        if (m.hp <= 0) { mi = M.findIndex(x => x.hp > 0); if (mi < 0) return false; }
    }
    return false;
}

const N = Number(process.argv.find(a => /^\d+$/.test(a)) || 8000);
const ACC = [.5, .6, .7, .8, .9];
const EXTRA = [0, 2, 5];
const sets = process.argv.includes('fg') ? [NOW, ...BACK] : process.argv.includes('try') ? [NOW, ...PLANS] : [NOW];
const pct = (x: number) => `${Math.round(x * 100)}%`.padStart(4);
for (const K of sets) {
    console.log(`\n== ${K.name}${COMBO ? ' [コンボあり]' : ' [コンボなし]'}  (切り札 Lv${K.gymLv[2]}・体力 x${K.hpK.join('/')}・外した時 x${K.missPen}・野生の勝ち ${K.winXp})`);
    for (const ex of EXTRA) {
        console.log(`  寄り道 ${ex}勝`);
        for (const st of ['fire', 'water', 'grass']) {
            const row: string[] = []; let lvs = '';
            for (const p of ACC) {
                let w = 0, lv0 = 0, lv1 = 0, lv2 = 0, fights = 0;
                for (let i = 0; i < N; i++) { const j = journey(p, ex, K); j.types[0] = STARTER[st]; lv0 += j.lv[0]; lv1 += j.lv[1]; lv2 += j.lv[2]; fights += j.fights; if (gym(p, j, K)) w++; }
                row.push(pct(w / N));
                if (p === .7) lvs = `(正解7割: Lv ${(lv0 / N).toFixed(1)}/${(lv1 / N).toFixed(1)}/${(lv2 / N).toFixed(1)}、野生 ${(fights / N).toFixed(1)}戦)`;
            }
            console.log(`    ${st.padEnd(5)} ${ACC.map((a, i) => `${Math.round(a * 100)}%→${row[i]}`).join('  ')}  ${lvs}`);
        }
    }
}
