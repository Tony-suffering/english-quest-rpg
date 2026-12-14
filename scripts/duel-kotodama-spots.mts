// ことだまの物が どのマスに立ったかを 1行の JSON で出す(duel-kotodama-play.mjs が読む)。from = となりの空いたマス、key = そこから物へ向かう矢印キー。
import { MAP_FINDS, areasOf, mapCheck, gridOf } from '../src/app/word-duel/quest/PaintMap';
import { SPELLS } from '../src/app/word-duel/quest/forest';

const out = SPELLS.map(sp => {
    const f = MAP_FINDS(sp.area).find(x => x.id === `kd_${sp.id}`);
    if (!f) return { id: sp.id, area: sp.area, missing: true };
    // 置き場は「まわり8マスが空いている」所なので、下のマスから上へ歩いてぶつかる
    // 町の物は 通りの上か下に置いてあるので、歩ける側のとなりから ぶつかる
    const G = gridOf(sp.area), ok = (x: number, y: number) => ['.', 'g', 's', 'r'].includes(G[y]?.[x] || '');
    const side = ([[0, 1, 'ArrowUp'], [0, -1, 'ArrowDown'], [1, 0, 'ArrowLeft'], [-1, 0, 'ArrowRight']] as [number, number, string][]).find(([dx, dy]) => ok(f.x + dx, f.y + dy))!;
    return { id: sp.id, w: sp.w, area: sp.area, x: f.x, y: f.y, from: { x: f.x + side[0], y: f.y + side[1] }, key: side[2] };
});
const bad = mapCheck();
if (bad.length) console.error('地図の検査で だめ:', JSON.stringify(bad));
if (areasOf(500).length !== 8) console.error('森の場所の数が 8 ではない');
console.log(JSON.stringify(out));
