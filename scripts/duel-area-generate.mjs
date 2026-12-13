// 旅の「土地の中の場所」の一枚絵を作る(2026-12-13 本人「MAPの充実度がまったくたりない。冒険している感が全くない。すべてがはりぼて」)。
// 5つの土地は、どれも同じ骨組みの絵1枚だけだった(duel-map-generate.mjs が骨組みを森にそろえている)。ここでは骨組みをわざと変え、絵の端の道で場所どうしをつなぐ。
//   node scripts/duel-area-generate.mjs 501 2     渓流を2案(public/duel/map/501-a.webp ・ -b)
// 鍵は .env.local の OPENAI_API_KEY。
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const area = Number(process.argv[2]), n = Number(process.argv[3] || 2);
const BASE = `Top-down fantasy RPG field map, painted pixel-art style exactly like the reference image (same camera angle looking straight down with slight tilt, same brush, same level of detail, same scale of trees, rocks and paths). Portrait 2:3. This is a DIFFERENT place in the same forest (or inside it), so the LAYOUT MUST BE DIFFERENT from the reference: do not copy the house, the pond or the grass patch positions. Walkable ground must be clearly readable and wide enough to walk (paths at least as wide as in the reference). Places where the map continues are sandy paths that run off the edge of the picture. All other edges are blocked by trees, cliffs or rocks. No people, no monsters, no text, no UI, no grid, no border.`;
const AREA = {
    507: `Place: a lively small town at the foot of the forest ("Kotonoha Town"), full of everyday life. Daytime, warm and cheerful. NO forest floor paths; this is a town with cobblestone streets.
- STREET LAYOUT (very important, keep it simple and exact): one wide straight cobblestone main street runs vertically through the exact center of the picture, from the CENTER OF THE BOTTOM EDGE all the way up to the station. One wide straight cobblestone cross street runs horizontally across the exact middle of the picture, from the LEFT EDGE to the RIGHT EDGE. Where they cross there is a round plaza with a stone fountain. Both streets are about one eighth of the picture wide, light beige cobblestone, clearly readable and empty of obstacles.
- Top strip: a railway line runs horizontally along the top with a brick train station building, a platform with a roof and a clock, a signal, and empty rails (no train).
- Upper-left block: a school with a red roof, a bell tower and a fenced school yard with a small playground and a nursery garden with tiny chairs.
- Upper-right block: a stone bank with pillars and, next to it, a town hall with a flag and a notice board.
- Lower-left block: a market square with colourful striped stalls, crates of fruit, a bakery with a chimney, and a small river with a stone bridge and a park bench under a tree at the far lower-left corner.
- Lower-right block: a small ballpark: a baseball diamond with bases, a wooden scoreboard, benches and a small grandstand, with a few bicycles and a parked wooden cart outside.
- At the bottom edge center: a town gate arch with lanterns where the main street leaves the town toward the forest.
- Details of life everywhere: street lamps, flower boxes, laundry lines, a postbox, barrels, signboards with pictures only (no readable letters). No people, no characters, no animals.`,
    501: `Place: a sunlit mountain stream in the forest ("Komorebi Stream").
- A clear shallow river flows diagonally from the top-right corner down to the bottom-left corner, about one sixth of the picture wide, with small rapids and wet stones.
- A tall waterfall drops from a rock cliff in the top-right corner into a round plunge pool where the river starts.
- A sturdy wooden plank bridge crosses the river in the middle of the picture. A sandy path enters from the MIDDLE OF THE LEFT EDGE, runs to the bridge, crosses it, and then splits: one branch goes up and runs off the TOP EDGE at its center, the other goes to a dark cave mouth in a rock wall at the MIDDLE OF THE RIGHT EDGE (a clear black opening with a wooden lantern post beside it).
- Lower-right quarter: a wide open area of flat grey rocks, pebbles and boulders beside the river (rocky ground you can walk on), with an old campfire ring and a fallen log seat.
- Upper-left quarter: a meadow of tall reeds and tall grass by the river bank (dense tall blades, clearly a place where wild monsters hide), with a small wooden signpost at its edge.
- A tiny wooden fishing platform sticks out into the river on the lower-left bank.
- Bright midday light with sunbeams, fresh greens, turquoise water.`,
    502: `Place: the deep old forest around a colossal ancient tree ("Roots of the Great Tree").
- Upper-center: one enormous ancient tree, its trunk as wide as a third of the picture, with huge roots spreading outward like arches, and a dark hollow doorway at the base of the trunk facing down.
- A sandy path enters from the CENTER OF THE BOTTOM EDGE and winds upward between the roots to the hollow doorway. A second narrower path branches to the left and runs off the MIDDLE OF THE LEFT EDGE.
- Lower-left quarter: a small ruined stone shrine with mossy steps, two stone lanterns with soft glow, a cracked stone tablet and a ring of small standing stones.
- Right side, middle: a big patch of very tall dark ferns and tall grass (dense, tall, clearly a place where wild monsters hide).
- Lower-right: a still dark forest pond with glowing blue water lilies and a mossy bank you can walk on.
- Everywhere: glowing blue and teal mushrooms, blue flowers, fireflies, thick moss, giant leaves. Dim, deep-green and blue light under a closed canopy, a few shafts of light, but everything must stay clearly readable (not black).`,
    503: `Place: the inside of a cave behind the waterfall ("Firefly Cave"). Top-down view of a cave interior.
- The whole picture is cave floor surrounded by thick dark rock walls on all four edges. The floor is brown-grey stone with a clearly readable winding walkable route.
- Entrance: an opening with bright daylight spilling in at the CENTER OF THE BOTTOM EDGE, with a wooden lantern post.
- Center-left: a large underground pool glowing teal, with stepping stones and a walkable rocky shore around it.
- Right side: a wide open chamber of rubble, boulders and big glowing crystal clusters (blue and violet), rocky ground you can walk on, with old wooden mine supports and a broken mine cart.
- Upper-left: a patch of tall pale cave moss and glowing cave grass (dense and tall, clearly a place where wild monsters hide).
- Top-center: a wide stone stair leading up to a big sealed ancient stone door carved with rune-like shapes (no readable letters), flanked by two unlit stone braziers.
- Small fireflies everywhere, stalagmites, a few puddles. Dark but with clear glow lighting: every walkable area must be easy to see.`,
    505: `Place: a deep gorge south of the stream where an old bridge fell ("Fallen Bridge Gorge").
- A sandy path enters from the CENTER OF THE TOP EDGE and winds down the picture.
- A deep rocky gorge with a rushing river far below cuts across the picture horizontally a little above the middle. A long rope-and-plank suspension bridge crosses it in the center (clearly walkable, wide planks). Broken stone pillars of the old fallen bridge stand beside it.
- Upper-left: a ruined round stone watchtower on a cliff ledge with a wooden lookout platform and a tattered flag, reachable by a short path.
- Lower-right quarter: wide rocky terraces of flat grey stone with veins of glowing purple crystal ore in the boulders (rocky ground you can walk on).
- Lower-left quarter: a windy slope of tall golden grass (dense tall blades, clearly a place where wild monsters hide).
- The path continues after the bridge down to the lower middle, then runs off the MIDDLE OF THE RIGHT EDGE.
- Late afternoon warm light, long shadows, a few birds far below in the gorge.`,
    506: `Place: a high plateau of flowers under the moon ("Moon-Viewing Flower Field"). Night scene, but bright with moonlight and glowing flowers so everything is clearly readable.
- A sandy path enters from the MIDDLE OF THE LEFT EDGE and leads to the center.
- Center: an ancient stone circle of seven standing stones around one tall carved monolith (rune-like shapes, no readable letters), on a round paved floor.
- Everywhere around: a wide field of softly glowing white and pale-blue moonflowers, with narrow walkable dirt trails between the flower beds.
- Top-center: a small perfectly round pond reflecting a big full moon, with a tiny wooden jetty.
- Right side: a wide patch of tall silver pampas grass swaying (dense and tall, clearly a place where wild monsters hide).
- Bottom edge: a cliff edge with a low wooden fence, looking down on the dark forest canopy far below; one big old tree with a rope swing near the lower-left.
- Fireflies, a few shooting-star streaks reflected in the pond, cool blue and silver light with warm yellow glow from two stone lanterns. No exits other than the left edge.`,
    504: `Place: the inside of the hollow of the colossal ancient tree ("Hollow of the Great Tree"). Top-down view of one big round room inside a living tree.
- The whole picture is a round wooden chamber: the walls on all four edges are thick living bark and roots, dark brown. The floor is smooth old wood rings like a giant tree stump, with soft moss carpets, clearly walkable everywhere in the middle.
- Entrance: a bright doorway of daylight at the CENTER OF THE BOTTOM EDGE with roots framing it.
- Center: a wide open round floor with a faint carved ring pattern (like growth rings), empty, like an arena.
- Top-center: a raised root throne/nest woven of branches and glowing leaves, with a shallow pool of glowing golden sap in front of it.
- Left side: shelves grown out of the wood holding old books, jars and scrolls, a small wooden desk and stool.
- Right side: a patch of tall glowing ferns and flowers growing indoors (dense, tall, clearly a place where wild monsters hide), with a tiny spring of clear water.
- Hanging lanterns of glowing mushrooms, fireflies, shafts of light from holes in the trunk above. Warm gold and green light, cozy but grand. Everything clearly readable.`,
};
if (!AREA[area]) { console.error('この場所の文がまだ無い:', area); process.exit(1); }
const OUT = path.join('public', 'duel', 'map'); fs.mkdirSync(OUT, { recursive: true });
const ref = await sharp('public/study-monster/map.webp').png().toBuffer();
const one = async tag => {
    const fd = new FormData();
    fd.append('model', 'gpt-image-2'); fd.append('prompt', `${BASE}\n${AREA[area]}`); fd.append('size', '1024x1536'); fd.append('quality', 'high'); fd.append('n', '1');
    fd.append('image[]', new Blob([ref], { type: 'image/png' }), 'reference.png');
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd });
    const j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error(tag, r.status, JSON.stringify(j).slice(0, 400)); return; }
    const file = path.join(OUT, `${area}-${tag}.webp`);
    await sharp(Buffer.from(j.data[0].b64_json, 'base64')).resize(1024, 1536, { fit: 'fill' }).webp({ quality: 86 }).toFile(file);
    console.log('saved', file);
};
await Promise.all(['a', 'b', 'c'].slice(0, n).map(one));
