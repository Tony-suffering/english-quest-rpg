import { mapCheck, areasOf, bountySpot } from '../src/app/word-duel/quest/PaintMap';
// 歩いて行けない所が無いか。おたずね者の立つ所(通り道をふさがない1マス)も出す
console.log(areasOf(500), mapCheck());
console.log('おたずね者の立つ所', areasOf(500).filter(a => a !== 500).map(a => `${a}: ${JSON.stringify(bountySpot(a))}`).join(' / '));
