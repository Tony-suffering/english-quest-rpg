// ことだま(英語で森の物を直す)の絵。1つの物につき 直す前(a)と 直した後(b)。b は a を手本に渡して 同じ物に見えるようにする。
//   node scripts/duel-kotodama-art-generate.mjs [--only cart,mill] [--redo]
// 出力: public/duel/forest/kd_<id>_a.webp ・ _b.webp(背景は透明)。鍵は .env.local の OPENAI_API_KEY。
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const ONLY = (arg('--only') || '').split(',').filter(Boolean), REDO = process.argv.includes('--redo'), MODEL = 'gpt-image-2.6-sunburst';
const OUT = 'public/duel/forest';
const OBJ = 'A single map object sprite for a top-down fantasy RPG field, painted pixel-art style like a 16-bit RPG with rich shading and a thin dark outline, seen from a high three-quarter angle (same as buildings on a top-down RPG map), centered, filling about 85% of the square. Fully transparent background, no ground patch, no shadow blob, no text, no letters.';
const SAME = 'Keep exactly the same object, same size, same angle, same position and same art style as the reference image. Only change its state:';
const A = {
    train: ['A small old steam locomotive with one passenger car, stopped and cold: no smoke, dark windows, dull dusty paint, a red stop sign leaning on it.', 'the locomotive is ready to depart: white steam puffing from the chimney, warm lit windows, shiny paint, a green signal flag, wheels gleaming.'],
    school: ['A small school gate with a low brick wall: the iron gate is shut and chained, an empty tiny playground slide behind it, faded bunting, lonely.', 'the gate is wide open with colourful welcome bunting and balloons, a row of tiny school bags and yellow hats hung on the wall, flowers along the path, cheerful.'],
    ball: ['A small empty baseball dugout bench with a wooden scoreboard showing nothing: a single dusty glove and one bat left on the bench, no players, chalk lines faded.', 'the dugout is full of life: nine colourful team caps, gloves and bats lined up, a bucket of balls, pennant flags flying and the scoreboard lit with lamps.'],
    stall: ['A market stall with a striped awning, overloaded with unsold goods: piles of bread, fruit and cheese stacked high, a sad drooping sign, cobwebs on one corner.', 'the stall is nearly sold out and proud: almost empty neat shelves, a full coin box, a ribbon wreath on the awning and a little bell.'],
    vault: ['A heavy round iron bank vault door set in a small stone wall, tightly shut, with a big locked wheel handle, cold grey metal.', 'the vault door is swung open showing neat stacks of gold coins and money bags glowing warmly inside.'],
    bakery: ['A tiny bakery shop front with a dark cold oven and empty shelves, a broken chimney without smoke, one tired apron hanging on a hook by the door, and a blank wooden help-wanted board on a stand.', 'the bakery is busy: glowing oven, shelves full of fresh golden bread, smoke rising from the chimney, three aprons and three baker hats hanging by the door, a wreath on the board.'],
    booth: ['An empty wooden festival registration booth: a bare desk with a blank ledger book and a quill, unlit paper lanterns hanging limp, rolled-up banners on the ground.', 'the booth is ready for the festival: lanterns glowing, banners raised, the ledger full of colourful stamps and ribbons, a stack of numbered wooden tags.'],
    bench: ['A worn station bench with an old conductor uniform cap, a heavy leather bag, a brass whistle and a stopped pocket watch left on it, grey and tired.', 'the same bench turned into a peaceful retirement corner: a rocking chair with a soft blanket, a bouquet of flowers, a golden medal on a ribbon, a teapot and the cap resting on a hook.'],
    cart: ['A broken wooden hand cart: one wheel has fallen off and lies beside it, a cracked axle, the cart tilted, a few logs spilled out, weathered grey wood.', 'the cart is fully repaired and upright: both wheels attached, fresh wooden planks, neatly loaded with logs and a small lantern hanging on it, looks proud and sturdy.'],
    mill: ['A small old wooden water wheel on a stone base, stopped and jammed: the wheel is clogged with moss, branches and dead leaves, dry and grey, a broken paddle.', 'the water wheel is clean and turning: fresh water splashing over bright wooden paddles, sparkling droplets, small flowers at the stone base, lively and wet.'],
    thorn: ['A big tangled mound of dark thorny brambles with sharp purple thorns, wrapped tightly around something hidden inside, gloomy.', 'the thorns are gone: in the same place stands a small mossy stone fox statue surrounded by a ring of blooming white and pink wild roses and green leaves, peaceful and bright.'],
    statue: ['A pile of broken pieces of an ancient stone guardian statue: a head, an arm, a cracked body and rubble scattered on a stone pedestal, dusty and dark.', 'the statue is assembled and whole: a small ancient stone guardian standing on its pedestal, with softly glowing blue runes and a glowing blue crystal in its chest.'],
    bridge: ['A short wooden lookout pier at a cliff edge that ends too early: broken planks at the tip, frayed ropes hanging, an unlit signal brazier.', 'the pier is extended with fresh long planks and new rope railings reaching further out, the brazier at the tip burning with a warm signal fire.'],
    bed: ['A tiny neglected flower bed inside a small ring of stones: dry cracked soil, two wilted grey flowers, weeds.', 'the flower bed is much richer: overflowing with glowing white-blue moonflowers and golden blossoms spilling over the stone ring, fireflies above it.'],
};
const save = async (b64, file) => { await sharp(Buffer.from(b64, 'base64')).trim().resize(384, 384, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 88 }).toFile(file); console.log('saved', file); };
const H = { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` };
const one = async id => {
    const fa = path.join(OUT, `kd_${id}_a.webp`), fb = path.join(OUT, `kd_${id}_b.webp`), [pa, pb] = A[id];
    let raw = null;
    if (REDO || !fs.existsSync(fa)) {
        const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt: `${OBJ} ${pa}`, size: '1024x1024', quality: 'high', background: 'transparent', output_format: 'png', n: 1 }) });
        const j = await r.json(); if (!r.ok || !j.data?.[0]?.b64_json) { console.error('NG', id, 'a', r.status, JSON.stringify(j).slice(0, 300)); return; }
        raw = Buffer.from(j.data[0].b64_json, 'base64'); await save(j.data[0].b64_json, fa);
    }
    if (REDO || !fs.existsSync(fb)) {
        const ref = raw || await sharp(fa).png().toBuffer();
        const fd = new FormData(); fd.append('model', MODEL); fd.append('prompt', `${OBJ} ${SAME} ${pb}`); fd.append('size', '1024x1024'); fd.append('quality', 'high'); fd.append('background', 'transparent'); fd.append('output_format', 'png');
        fd.append('image[]', new Blob([ref], { type: 'image/png' }), 'ref.png');
        const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: H, body: fd });
        const j = await r.json(); if (!r.ok || !j.data?.[0]?.b64_json) { console.error('NG', id, 'b', r.status, JSON.stringify(j).slice(0, 300)); return; }
        await save(j.data[0].b64_json, fb);
    }
};
await Promise.all(Object.keys(A).filter(k => !ONLY.length || ONLY.includes(k)).map(one));
