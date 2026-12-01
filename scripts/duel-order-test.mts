// 後攻のおまけ(RULES)のテスト。 npx tsx scripts/duel-order-test.mts
import { apply, newGame, RULES, type CardSpec } from '../src/lib/duel';
let fail = 0;
const ok = (name: string, cond: boolean) => { console.log(cond ? 'ok  ' : 'NG  ', name); if (!cond) fail++; };
const deck = (p: string, slot = false): CardSpec[] => Array.from({ length: 20 }, (_, i) => ({ id: `${p}${i}`, text: 'x', element: 'earth', cost: 6, atk: 1, hp: 1, ability: 'NONE', rank: 2, tier: 'C', no: null, gp: 0, slot: slot || undefined }));
const end = (g: ReturnType<typeof newGame>) => apply(g, { type: 'end' });
const E0 = 1 + RULES.startEnergy;   // 1ターン目のエナジー(最初から使える分をふくむ)
{
    let g = newGame(deck('a'), deck('b'), 7);
    ok(`先攻の1ターン目: エナジー ${E0} / ${E0}(おまけなし)`, g.sides[0].energy === E0 && g.sides[0].energyMax === E0);
    ok('後攻は手札が1枚多い', g.sides[1].hand.length === g.sides[0].hand.length - 1 + RULES.secondHand);
    g = end(g);
    ok(`後攻の1ターン目: エナジー ${E0 + RULES.secondEnergy} / ${E0}(おまけ +${RULES.secondEnergy}、最大値は増えない)`, g.sides[1].energy === E0 + RULES.secondEnergy && g.sides[1].energyMax === E0);
    g = end(g); g = end(g);
    ok(`後攻の2ターン目: おまけは無い(${E0 + 1} / ${E0 + 1})`, g.sides[1].energy === E0 + 1 && g.sides[1].energyMax === E0 + 1);
}
{
    let g = newGame(deck('a', true), deck('b', true), 7); g = end(g);
    ok('型の対戦には、おまけが付かない', g.sides[1].energy === E0);
}
console.log(fail ? `${fail} 個だめ` : 'すべて通った'); process.exit(fail ? 1 : 0);
