// 旅の地図の一枚絵を作る。森の絵(public/study-monster/map.webp)を手本に渡し、同じ画風・同じ骨組みで別の土地を描かせる。
//   node scripts/duel-map-generate.mjs 600            港町を3案(public/duel/map/600-a.webp ・ -b ・ -c)
//   node scripts/duel-map-generate.mjs 600 2          2案だけ
// 骨組みを森と同じにする理由: 歩けるマス(PaintMap の ROWS)を土地ごとに手で書くので、道・草むら・水・家の置き場が近いほど書きやすく、迷わない。
// 鍵は .env.local の OPENAI_API_KEY。1枚 high で数十円。作った絵は本人に見せる前に俺が3案から1つ選ぶ(feedback: 3案出して自分で決める)。
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const land = Number(process.argv[2] || 600), n = Number(process.argv[3] || 3);

const BASE = `Top-down fantasy RPG field map, painted pixel-art style exactly like the reference image (same camera angle, same brush, same lighting, same level of detail, same scale of objects). Portrait 2:3.
Keep the SAME LAYOUT as the reference: one winding sandy path from the bottom center up to the top center; a large clearly-defined patch of tall grass on the left-middle (dense, tall blades, obviously a place where wild monsters hide); a single small house in the lower-left with a little fence; water on the right-middle; the top edge is the goal area where the path ends; the edges of the map are blocked by natural obstacles. No people, no monsters, no text, no UI, no grid.`;
const LAND = {
    600: `This land is a seaside harbor town ("Port"). Replace the forest feel with a coastal one:
- Right side: the sea instead of a pond, with a wooden pier, two small moored fishing boats, a few gulls on posts. The sea reaches the right edge.
- Top center (goal): a stone harbor hall / lighthouse with a wide door at the end of the path, flags, crates and rope coils around it.
- Left-middle: tall coastal dune grass (beach grass), dense and tall, clearly walkable grass.
- Lower-left: a fisherman's cottage with blue-grey slate roof, nets drying on a rack, a small fence.
- Path: pale sand and old cobblestones. Edges blocked by rocks, cliffs, stacked crates, palm-like coastal shrubs, and low stone walls.
- Colors: sunny, teal sea, sandy beige, slate blue roofs, warm wood. Bright midday.`,
    // 時計塔の町に住む野生は 霊・毒・雷・闇 が多く、水はいない。地・火(岩場)は少し。だから草むらを広く、岩場を右下に、水は細い水路だけ
    700: `This land is an old clock-tower town at dusk ("Clock Tower"). Replace the forest feel with an old European stone town:
- Top center (goal): a tall stone clock tower with a big glowing clock face and a heavy arched door at the end of the path, iron lamps on both sides.
- Left-middle: an overgrown abandoned garden of very tall wild grass with old broken statues and leaning iron fence posts, dense and tall, clearly walkable grass where wild monsters hide.
- Right-middle: a narrow stone canal with a small arched stone bridge instead of a pond (thin water only).
- Lower-right: a collapsed wall area of rubble, broken stone blocks and scattered bricks, clearly a rocky open area you can walk on.
- Lower-left: a bell-ringer's small cottage with dark red tile roof, a small bell on a post, a little fence.
- Path: worn cobblestones. Edges blocked by tall stone town houses, walls, iron fences and dark trees.
- Colors: dusk, violet and deep blue sky light, warm orange lamp glow, grey stone, dark red roofs. Slightly mysterious but not dark: everything must stay clearly readable.`,
    // 雪の峠に住む野生は 氷が7体と多い(氷=水辺)。地も3体(岩場)。だから右の湖は岸を広く歩けるように、岩場は右下に。草むらは雪をかぶった低木の茂み
    800: `This land is a snowy mountain pass ("Snow Pass"). Replace the forest feel with a bright winter mountain:
- Top center (goal): a sturdy mountain rescue lodge built of logs and stone with a big wooden door at the end of the path, a red rescue flag, snow on the roof, lanterns.
- Left-middle: a large patch of tall frosted grass and snow-covered low shrubs, dense and tall, clearly walkable grass where wild monsters hide.
- Right-middle: a partly frozen mountain lake with cracked ice and dark blue open water, with a wide flat snowy shore all around it that you can walk on, a few ice crystals on the shore.
- Lower-right: a wide area of grey boulders and scattered rocks poking out of the snow, clearly a rocky open area you can walk on.
- Lower-left: a small wooden mountain hut with a snowy roof, stacked firewood, a sled leaning on it, a little fence.
- Path: packed snow with footprints, a few wooden marker poles. Edges blocked by snowy pine trees, steep rock cliffs and deep snowdrifts.
- Colors: bright overcast winter daylight, white and pale blue snow, dark green pines, warm wood. Light and clearly readable, not dark.`,
    // 王城に住む野生は 火3・闇/空/雷/霊/水 各2・地1。草むら・水辺・岩場を全部置く。城の外に白紙団の白い旗(物語 arrive_900)
    900: `This land is the approach to a grand royal castle ("Royal Castle"). Replace the forest feel with a majestic stone castle grounds:
- Top center (goal): the huge castle gatehouse with tall towers, blue and gold banners and a big open portcullis gate at the end of the path, two stone guard statues.
- Left-middle: an overgrown royal garden of very tall wild grass between trimmed hedges and a broken fountain, dense and tall, clearly walkable grass where wild monsters hide.
- Right-middle: the castle moat, a wide band of blue water with a stone embankment and a wide walkable stone quay along it, water lilies, a small stone stair down to the water.
- Lower-right: a wide area of fallen masonry, big cut stone blocks and rocks from a broken outer wall, clearly a rocky open area you can walk on. A few plain white cloth flags on poles stuck in the ground here (an enemy camp sign).
- Lower-left: a small stone guard house with a blue slate roof and a little fence, a weapon rack.
- Path: wide royal road of pale flagstones. Edges blocked by high castle walls, towers, hedges and trees.
- Colors: warm golden late-afternoon light, pale stone, blue roofs and banners, green garden, blue water. Bright and clearly readable.`,
};
if (!LAND[land]) { console.error('この土地の文がまだ無い:', land); process.exit(1); }

const OUT = path.join('public', 'duel', 'map');
fs.mkdirSync(OUT, { recursive: true });
const ref = await sharp('public/study-monster/map.webp').png().toBuffer();

const one = async (tag) => {
    const fd = new FormData();
    fd.append('model', 'gpt-image-2');
    fd.append('prompt', `${BASE}\n${LAND[land]}`);
    fd.append('size', '1024x1536');
    fd.append('quality', 'high');
    fd.append('n', '1');
    fd.append('image[]', new Blob([ref], { type: 'image/png' }), 'reference.png');
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd });
    const j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error(tag, r.status, JSON.stringify(j).slice(0, 400)); return; }
    const file = path.join(OUT, `${land}-${tag}.webp`);
    await sharp(Buffer.from(j.data[0].b64_json, 'base64')).resize(1024, 1536, { fit: 'fill' }).webp({ quality: 86 }).toFile(file);
    console.log('saved', file);
};
await Promise.all(['a', 'b', 'c'].slice(0, n).map(one));
