// 呪文(単語パックの動詞)のテスト。 npx tsx scripts/duel-spell-test.mts
import { apply, canPlay, newGame, aiAction, RULES, type CardSpec, type Game, type SpellKind } from '../src/lib/duel';

let fail = 0;
const ok = (name: string, cond: boolean) => { console.log(cond ? 'ok  ' : 'NG  ', name); if (!cond) fail++; };
const unit = (id: string, cost: number, atk: number, hp: number): CardSpec => ({ id, text: id, element: 'earth', cost, atk, hp, ability: 'NONE', rank: 2, tier: 'C', no: null, gp: 0, word: id, ja: id });
const spell = (id: string, cost: number, k: SpellKind): CardSpec => ({ ...unit(id, cost, 1, 1), element: 'flame', spell: k });
/** 自分の手札と、両方の場を決めた盤面を作る(エナジー10) */
function board(hand: CardSpec[], mine: [number, number][], foe: [number, number, number?][]): Game {
    const filler = Array.from({ length: 20 }, (_, i) => unit(`f${i}`, 1, 1, 1));
    const g = structuredClone(newGame(filler, filler.map(c => ({ ...c, id: 'r' + c.id })), 1));
    const s = g.sides[0], r = g.sides[1];
    s.hand = hand; s.energy = 10; s.energyMax = 10;
    s.field = mine.map(([a, h], i) => ({ uid: 100 + i, card: unit(`m${i}`, 2, a, h), atk: a, hp: h, attacked: false, summonedTurn: 0 }));
    r.field = foe.map(([a, h, c], i) => ({ uid: 200 + i, card: unit(`e${i}`, c ?? 2, a, h), atk: a, hp: h, attacked: false, summonedTurn: 0 }));
    return g;
}
const play = (g: Game, fizzle = false) => apply(g, { type: 'play', idx: 0, fizzle });

{ const g = play(board([spell('bolt', 2, 'BOLT')], [], [[1, 9], [5, 6]]));
  ok('撃つ: いちばん攻撃の高いユニットに コスト+2', g.sides[1].field.find(u => u.uid === 201)!.hp === 2 && g.sides[1].field.find(u => u.uid === 200)!.hp === 9);
  ok('呪文は場に残らない・墓地に行く・エナジーを払う', g.sides[0].field.length === 0 && g.sides[0].grave.some(c => c.id === 'bolt') && g.sides[0].energy === 8); }
{ const g = play(board([spell('bolt', 3, 'BOLT')], [], [])); ok('撃つ: ユニットがいなければリーダーにコスト分', g.sides[1].hp === RULES.hp - 3); }
{ const g = play(board([spell('bolt', 2, 'BOLT')], [], [[3, 4]])); ok('撃つ: 体力を削りきったユニットは倒れる', g.sides[1].field.length === 0); }
{ const g = play(board([spell('sw', 4, 'SWEEP')], [], [[1, 2], [2, 3], [3, 5]])); ok('なぎ払う: 全部に コスト÷2(切り上げ)', g.sides[1].field.length === 2 && g.sides[1].field[0].hp === 1 && g.sides[1].field[1].hp === 3); }
{ const b = board([spell('mend', 3, 'MEND')], [], []); b.sides[0].hp = RULES.hp - 8; const g = play(b); ok('治す: コスト+2 回復', g.sides[0].hp === RULES.hp - 3);
  const b2 = board([spell('mend', 6, 'MEND')], [], []); b2.sides[0].hp = RULES.hp - 2; ok('治す: 最初の体力を越えない', play(b2).sides[0].hp === RULES.hp); }
{ const b = board([spell('dr', 2, 'DRAW')], [], []); const g = play(b); ok('引く: コスト2で2枚', g.sides[0].hand.length === 2 && g.sides[0].deck.length === b.sides[0].deck.length - 2); }
{ const g = play(board([spell('ra', 4, 'RALLY')], [[1, 1], [2, 3]], [])); ok('励ます: 味方全部 +2/+2(コスト4)', g.sides[0].field[0].atk === 3 && g.sides[0].field[0].hp === 3 && g.sides[0].field[1].atk === 4); }
{ const g = play(board([spell('st', 2, 'STALL')], [], [[1, 1], [4, 4]])); ok('止める(軽い): いちばん攻撃の高いユニットが凍る', g.sides[1].field.find(u => u.uid === 201)!.frozenUntil === g.turn + 1 && g.sides[1].field.length === 2); }
{ const g = play(board([spell('st', 5, 'STALL')], [], [[1, 1, 1], [2, 2, 5]])); ok('止める(重い): いちばん重いユニットが手札に戻る', g.sides[1].field.length === 1 && g.sides[1].hand.some(c => c.id === 'e1')); }
{ const b = board([spell('bolt', 2, 'BOLT')], [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1]], [[2, 2]]); ok('場がいっぱいでも呪文は使える', canPlay(b, 0) && play(b) !== b);
  const b2 = board([unit('u', 2, 2, 2)], [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1]], []); ok('場がいっぱいだとユニットは出せない(前のまま)', !canPlay(b2, 0)); }
{ const b = board([spell('bolt', 2, 'BOLT')], [], [[3, 3]]); const g = play(b, true);
  ok('打ち消し: 札とエナジーは使うが、何も起きない', g.sides[1].field[0].hp === 3 && g.sides[0].energy === 8 && g.sides[0].hand.length === 0 && g.sides[0].grave.some(c => c.id === 'bolt')); }
{ // CPU: むだな呪文は取っておく
  const b = board([spell('sw', 2, 'SWEEP'), spell('mend', 2, 'MEND')], [], []); const a = aiAction(b);
  ok('CPU: 相手の場が空なら なぎ払う を使わない / 体力が満タンなら 治す を使わない', a.type !== 'play'); }
console.log(fail ? `${fail} 個だめ` : 'すべて通った');
process.exit(fail ? 1 : 0);
