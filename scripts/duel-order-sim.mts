// 先攻・後攻の釣り合いを測る。単語パックの札を枠に座らせて、CPU 同士で回す(両方とも同じ強さの枠、同じ CPU)。
//   npx tsx scripts/duel-order-sim.mts          いまの RULES で測る
//   npx tsx scripts/duel-order-sim.mts grid     つまみの組み合わせを総当たりで測る
//   npx tsx scripts/duel-order-sim.mts 2000     回数を変える
import { createRequire } from 'module';
import { RULES, aiAction, apply, makeRng, newGame, shuffle, wordSpec, type CardSpec } from '../src/lib/duel';

const require = createRequire(import.meta.url);
const PACK = require('../src/data/english/duel-words-toeic.json') as { cards: Parameters<typeof wordSpec>[0][] };
// DuelGame.tsx の FRAME と同じ20枠 [コスト, 攻撃, 体力, 能力]
const FRAME: [number, number, number, CardSpec['ability']][] = [[1, 1, 2, 'NONE'], [1, 2, 1, 'NONE'], [1, 1, 1, 'RUSH'], [1, 1, 3, 'WARD'], [2, 2, 3, 'NONE'], [2, 3, 2, 'NONE'], [2, 2, 2, 'RUSH'], [2, 1, 4, 'WARD'], [2, 2, 2, 'HEAL'], [3, 3, 4, 'NONE'], [3, 4, 3, 'NONE'], [3, 3, 3, 'INSIGHT'], [3, 2, 5, 'WARD'], [3, 3, 3, 'STRIKE'], [4, 4, 5, 'NONE'], [4, 4, 4, 'HEAL'], [4, 4, 4, 'STRIKE'], [5, 5, 6, 'NONE'], [5, 5, 5, 'INSIGHT'], [6, 6, 7, 'WARD']];
const pool = PACK.cards.filter(c => !c.extra).map((c, i) => wordSpec(c, i));

function run(N: number, spells = true) {
    let w0 = 0, turns = 0;
    for (let k = 0; k < N; k++) {
        const rng = makeRng(1000 + k), sh = shuffle(pool, rng);
        const deck = (off: number) => { const fr = shuffle(FRAME, rng); return sh.slice(off, off + 20).map((c, i) => ({ ...c, cost: fr[i][0], atk: fr[i][1], hp: fr[i][2], ability: fr[i][3], spell: spells ? c.spell : undefined })); };
        let g = newGame(deck(0), deck(20), 5000 + k), steps = 0;
        while (g.winner === null && steps++ < 3000) { const nx = apply(g, aiAction(g)); g = nx === g ? apply(g, { type: 'end' }) : nx; }
        if (g.winner === 0) w0++; turns += g.turn;
    }
    return { first: w0 / N * 100, turns: turns / N };
}

const args = process.argv.slice(2), N = Number(args.find(a => /^\d+$/.test(a)) || 1000);
if (args.includes('grid')) {
    const rows: { key: string; first: number; turns: number }[] = [];
    for (const secondHand of [1, 2]) for (const firstNoDraw of [false, true]) for (const [secondEnergy, secondEnergyTurns] of [[0, 1], [1, 1], [1, 2], [1, 3], [2, 1]] as [number, number][]) for (const secondHp of [0, 2, 4]) {
        Object.assign(RULES, { secondHand, firstNoDraw, secondEnergy, secondEnergyTurns, secondHp });
        const r = run(N);
        rows.push({ key: `手札+${secondHand} 先攻引かない=${firstNoDraw ? 'はい' : 'いいえ'} エナジー+${secondEnergy}×${secondEnergyTurns}ターン 体力+${secondHp}`, ...r });
    }
    rows.sort((a, b) => Math.abs(a.first - 50) - Math.abs(b.first - 50));
    for (const r of rows.slice(0, 14)) console.log(`${r.first.toFixed(1)}%  ${r.turns.toFixed(1)}ターン  ${r.key}`);
    console.log('…いちばん偏る組み合わせ:'); const w = rows[rows.length - 1]; console.log(`${w.first.toFixed(1)}%  ${w.key}`);
} else {
    const a = run(N, true), b = run(N, false);
    console.log('いまの RULES', JSON.stringify(RULES));
    console.log(`呪文あり: 先攻の勝率 ${a.first.toFixed(1)}%  平均 ${a.turns.toFixed(1)} ターン (${N}戦)`);
    console.log(`呪文なし: 先攻の勝率 ${b.first.toFixed(1)}%  平均 ${b.turns.toFixed(1)} ターン`);
}
