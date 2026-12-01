// 1試合を短くする工夫を測る。RULES のつまみ(体力・最初のエナジー・後攻のおまけ)を変えて、CPU 同士で回す。呪文あり。
//   npx tsx scripts/duel-short-sim.mts          いまの RULES で測る
//   npx tsx scripts/duel-short-sim.mts grid     組み合わせを総当たりで測る
//   npx tsx scripts/duel-short-sim.mts 1000     回数を変える
// 出す数字: 1人あたりのターン数 / 先攻の勝率 / 逆転(5ターン目以降に体力の3割ぶん負けていた側が勝った) /
//           接戦(勝った側の体力が4分の1以下) / 山札切れ(どちらかが山札を引ききった試合)
import { createRequire } from 'module';
import { RULES, aiAction, apply, makeRng, newGame, shuffle, wordSpec, type CardSpec } from '../src/lib/duel';

const require = createRequire(import.meta.url);
const PACK = require('../src/data/english/duel-words-toeic.json') as { cards: Parameters<typeof wordSpec>[0][] };
// DuelGame.tsx の FRAME と同じ20枠 [コスト, 攻撃, 体力, 能力]
const FRAME: [number, number, number, CardSpec['ability']][] = [[1, 1, 2, 'NONE'], [1, 2, 1, 'NONE'], [1, 1, 1, 'RUSH'], [1, 1, 3, 'WARD'], [2, 2, 3, 'NONE'], [2, 3, 2, 'NONE'], [2, 2, 2, 'RUSH'], [2, 1, 4, 'WARD'], [2, 2, 2, 'HEAL'], [3, 3, 4, 'NONE'], [3, 4, 3, 'NONE'], [3, 3, 3, 'INSIGHT'], [3, 2, 5, 'WARD'], [3, 3, 3, 'STRIKE'], [4, 4, 5, 'NONE'], [4, 4, 4, 'HEAL'], [4, 4, 4, 'STRIKE'], [5, 5, 6, 'NONE'], [5, 5, 5, 'INSIGHT'], [6, 6, 7, 'WARD']];
const pool = PACK.cards.filter(c => !c.extra).map((c, i) => wordSpec(c, i));

function sim(N: number) {
    let w0 = 0, turns = 0, come = 0, close = 0, out = 0;
    for (let k = 0; k < N; k++) {
        const rng = makeRng(1000 + k), sh = shuffle(pool, rng);
        const deck = (off: number) => { const fr = shuffle(FRAME, rng); return sh.slice(off, off + 20).map((c, i) => ({ ...c, cost: fr[i][0], atk: fr[i][1], hp: fr[i][2], ability: fr[i][3] })); };
        let g = newGame(deck(0), deck(20), 5000 + k), steps = 0;
        const behind = [false, false];
        while (g.winner === null && steps++ < 3000) {
            const nx = apply(g, aiAction(g)); g = nx === g ? apply(g, { type: 'end' }) : nx;
            if (g.turn >= 5 && g.winner === null) { const d = g.sides[0].hp - g.sides[1].hp; if (d <= -RULES.hp * 0.3) behind[0] = true; if (d >= RULES.hp * 0.3) behind[1] = true; }
        }
        if (g.winner === 0) w0++; turns += g.turn;
        if (g.winner !== null) { if (behind[g.winner]) come++; if (g.sides[g.winner].hp <= RULES.hp * 0.25) close++; }
        if (g.sides.some(s => (s.burn || 0) > 0 || !s.deck.length)) out++;
    }
    return { per: turns / N / 2, first: w0 / N * 100, come: come / N * 100, close: close / N * 100, out: out / N * 100 };
}
const show = (r: ReturnType<typeof sim>) => `1人 ${r.per.toFixed(1)} ターン | 先攻 ${r.first.toFixed(0)}% | 逆転 ${r.come.toFixed(0)}% | 接戦 ${r.close.toFixed(0)}% | 山札切れ ${r.out.toFixed(0)}%`;
const args = process.argv.slice(2), N = Number(args.find(a => /^\d+$/.test(a)) || 500);
if (args.includes('grid')) {
    const keep = { ...RULES };
    const rows: { key: string; r: ReturnType<typeof sim> }[] = [];
    for (const hp of [10, 12, 14]) for (const startEnergy of [1, 2]) for (const [secondEnergy, secondEnergyTurns] of [[2, 1], [1, 2], [2, 2]] as [number, number][]) for (const secondHp of [0, 2]) {
        Object.assign(RULES, keep, { hp, startEnergy, secondEnergy, secondEnergyTurns, secondHp });
        rows.push({ key: `体力${hp} 最初のエナジー+${startEnergy} 後攻おまけ${secondEnergy}×${secondEnergyTurns}ターン 後攻体力+${secondHp}`, r: sim(N) });
    }
    Object.assign(RULES, keep);
    rows.sort((a, b) => Math.abs(a.r.first - 50) - Math.abs(b.r.first - 50));
    for (const x of rows) console.log(x.key, '→', show(x.r));
} else {
    console.log('いまの RULES', JSON.stringify(RULES));
    console.log(show(sim(N)));
}
