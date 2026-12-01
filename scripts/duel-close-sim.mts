// 「最後まで競る」ための案を測る。ルール本体は変えず、ここで上からかぶせて CPU 同士で回す。
//   npx tsx scripts/duel-close-sim.mts [回数]
// 案:
//   stand  踏みとどまる: 1試合に1回だけ、倒される一撃を体力1で耐える(両方)
//   band   追い風: 番が来たとき、体力が相手より3以上少なければ、エナジー+1
//   both   両方
// 出す数字: 1人あたりのターン / 先攻の勝率 / 逆転 / 接戦(勝った側の体力が2以下) / どちらかが体力2以下になった試合
import { createRequire } from 'module';
import { RULES, aiAction, apply, makeRng, newGame, shuffle, wordSpec, type CardSpec, type Game } from '../src/lib/duel';

const require = createRequire(import.meta.url);
const PACK = require('../src/data/english/duel-words-toeic.json') as { cards: Parameters<typeof wordSpec>[0][] };
const FRAME: [number, number, number, CardSpec['ability']][] = [[1, 1, 2, 'NONE'], [1, 2, 1, 'NONE'], [1, 1, 1, 'RUSH'], [1, 1, 3, 'WARD'], [2, 2, 3, 'NONE'], [2, 3, 2, 'NONE'], [2, 2, 2, 'RUSH'], [2, 1, 4, 'WARD'], [2, 2, 2, 'HEAL'], [3, 3, 4, 'NONE'], [3, 4, 3, 'NONE'], [3, 3, 3, 'INSIGHT'], [3, 2, 5, 'WARD'], [3, 3, 3, 'STRIKE'], [4, 4, 5, 'NONE'], [4, 4, 4, 'HEAL'], [4, 4, 4, 'STRIKE'], [5, 5, 6, 'NONE'], [5, 5, 5, 'INSIGHT'], [6, 6, 7, 'WARD']];
const pool = PACK.cards.filter(c => !c.extra).map((c, i) => wordSpec(c, i));

type Opt = { stand: boolean; band: number };
function sim(N: number, o: Opt) {
    let w0 = 0, turns = 0, come = 0, close = 0, edge = 0;
    for (let k = 0; k < N; k++) {
        const rng = makeRng(1000 + k), sh = shuffle(pool, rng);
        const deck = (off: number) => { const fr = shuffle(FRAME, rng); return sh.slice(off, off + 20).map((c, i) => ({ ...c, cost: fr[i][0], atk: fr[i][1], hp: fr[i][2], ability: fr[i][3] })); };
        let g: Game = newGame(deck(0), deck(20), 5000 + k), steps = 0;
        const used = [false, false], behind = [false, false]; let low = false;
        while (steps++ < 3000) {
            if (g.winner !== null) {
                const loser = (1 - g.winner) as 0 | 1;
                if (o.stand && !used[loser] && g.sides[loser].hp <= 0) { used[loser] = true; g = structuredClone(g); g.sides[loser].hp = 1; g.winner = null; }   // 踏みとどまる
                else break;
            }
            const act = aiAction(g), nx = apply(g, act);
            const ended = nx === g || act.type === 'end';
            g = nx === g ? apply(g, { type: 'end' }) : nx;
            if (ended && o.band && g.winner === null) { const me = g.sides[g.active], op = g.sides[1 - g.active]; if (me.hp <= op.hp - 3) { g = structuredClone(g); g.sides[g.active].energy += o.band; } }   // 追い風
            if (g.winner === null) { if (g.turn >= 4) { const d = g.sides[0].hp - g.sides[1].hp; if (d <= -3) behind[0] = true; if (d >= 3) behind[1] = true; } if (g.sides[0].hp <= 2 || g.sides[1].hp <= 2) low = true; }
        }
        if (g.winner === 0) w0++; turns += g.turn;
        if (g.winner !== null) { if (behind[g.winner]) come++; if (g.sides[g.winner].hp <= 2) close++; }
        if (low) edge++;
    }
    const pct = (x: number) => (x / N * 100).toFixed(0) + '%';
    return `1人 ${(turns / N / 2).toFixed(1)} ターン | 先攻 ${pct(w0)} | 逆転 ${pct(come)} | 接戦(勝った側も体力2以下) ${pct(close)} | 体力2以下の場面があった ${pct(edge)}`;
}
const N = Number(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 400);
console.log('RULES', JSON.stringify(RULES));
for (const [name, o] of [['いま', { stand: false, band: 0 }], ['踏みとどまる', { stand: true, band: 0 }], ['追い風+1', { stand: false, band: 1 }], ['追い風+2', { stand: false, band: 2 }], ['両方(+1)', { stand: true, band: 1 }]] as [string, Opt][])
    console.log(name, '→', sim(N, o));
