// 森の遊び(釣り・採掘・奥の3人)の絵を作る(2026-12-13 本人「モンハンみたいに楽しく いろいろできるように」)。
//   node scripts/duel-forest-art-generate.mjs            無いものだけ
//   node scripts/duel-forest-art-generate.mjs --redo nagi,f1
// 出力: public/duel/forest/*.webp(背景は透明)。鍵は .env.local の OPENAI_API_KEY。
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const REDO = arg('--redo').split(',').filter(Boolean), MODEL = arg('--model') || 'gpt-image-2.6-sunburst'   // 背景を透明にできるのはこの型(gpt-image-2 は不可);
const OUT = 'public/duel/forest'; fs.mkdirSync(OUT, { recursive: true });
const PERSON = 'Full-body standing character sprite for a top-down fantasy RPG, in exactly the same painted pixel-art style, proportions (chibi, about 3 heads tall), outline and lighting as the reference character. Facing the viewer, feet visible, standing still. Fully transparent background, no ground, no shadow blob, no text.';
const ICON = 'A single game item icon, painted pixel-art style like a 16-bit fantasy RPG with rich shading and a thin dark outline, centered, filling about 80% of the square, seen from the side. Fully transparent background, no shadow, no text, no frame.';
const A = {
    gen: { ref: 'public/quest/dan.webp', size: '1024x1536', p: `${PERSON} Character: a very old train conductor, white moustache, navy conductor uniform with brass buttons and a peaked cap, a brass whistle on a cord and a pocket watch in his hand, tired gentle eyes, slightly stooped.` },
    mio: { ref: 'public/quest/dan.webp', size: '1024x1536', p: `${PERSON} Character: a young nursery school teacher, short brown bob hair, a soft yellow apron with a little flower patch over a white blouse, holding a picture book against her chest, a tiny yellow child's hat hanging from her apron pocket, warm bright smile.` },
    tatsu: { ref: 'public/quest/dan.webp', size: '1024x1536', p: `${PERSON} Character: a stocky middle-aged baseball manager, sunburnt, a striped old-fashioned baseball uniform and a cap, a wooden bat resting on his shoulder and a clipboard under his arm, loud confident grin.` },
    sora: { ref: 'public/quest/dan.webp', size: '1024x1536', p: `${PERSON} Character: a thin middle-aged man who lives under a bridge, unshaven, a patched long coat over a once-formal waistcoat and a frayed necktie, fingerless gloves, a rolled blanket on his back and a small tin cup, quiet intelligent eyes and a wry small smile. Dignified, not comical.` },
    nagi: { ref: 'public/quest/dan.webp', size: '1024x1536', p: `${PERSON} Character: an old river fisherman, tanned, white stubble, wide straw hat, rolled-up indigo work clothes, a bamboo fishing rod over his shoulder and a wicker creel at his hip, calm half-smile.` },
    tochi: { ref: 'public/quest/dan.webp', size: '1024x1536', p: `${PERSON} Character: a tiny old herbalist grandmother, round glasses, moss-green hooded shawl, a big basket of glowing teal mushrooms on her back, a wooden walking stick, kind sharp eyes.` },
    roku: { ref: 'public/quest/dan.webp', size: '1024x1536', p: `${PERSON} Character: a young cave scholar and miner, messy dark hair, soot on the cheek, brass goggles on the forehead, leather apron over a blue tunic, a pickaxe in one hand and a glowing crystal lantern in the other, excited grin.` },
    f1: { p: `${ICON} A river trout with moss-green back and pale belly with small dark spots.` },
    f2: { p: `${ICON} A tiny slim silver minnow with a blue racing stripe, looks very fast.` },
    f3: { p: `${ICON} A large majestic salmon-like fish with rainbow iridescent scales and a red stripe, powerful jaw.` },
    f4: { p: `${ICON} A koi carp whose white and gold scales softly glow, with a small light on its forehead.` },
    f5: { p: `${ICON} A tiny round killifish with huge moon-yellow eyes and a translucent pale body.` },
    f6: { p: `${ICON} A huge ancient dark-green catfish with long whiskers, moss and a small water lily growing on its back, a king of the pond.` },
    f7: { p: `${ICON} A long eel with a dark body and a row of glowing firefly-green dots along its side.` },
    f8: { p: `${ICON} A small shrimp whose body is clear blue crystal, faceted like a gem.` },
    f9: { p: `${ICON} A pale eyeless cave loach, pinkish white, with long feelers, mysterious.` },
    f10: { p: `${ICON} A tiny translucent minnow filled with sparkling stardust, glittering like the night sky.` },
    f11: { p: `${ICON} A round silver-white fish shaped like a full moon, softly glowing, with a calm face and long trailing fins.` },
    f12: { p: `${ICON} A sleek golden fish shaped like a shooting star, with a long comet tail of light, very rare and fast.` },
    m_mushi: { p: `${ICON} A small cute firefly-like light bug with a glowing yellow-green round body and tiny translucent wings.` },
    wanted: { p: `${ICON} A weathered wanted-poster notice board sign: a parchment with a big red X-shaped claw mark and a wax seal, nailed to a small wooden board, no letters.` },
    m_hana: { p: `${ICON} A small bunch of glowing white-blue moonflowers tied with a ribbon.` },
    rope: { p: `${ICON} A coiled rope ladder with wooden rungs.` },
    sachet: { p: `${ICON} A small cloth scent pouch tied with a blue cord, with a moonflower embroidered on it, faint sparkles.` },
    key: { p: `${ICON} An old rusty iron key with a leaf-shaped bow, covered in a little river moss.` },
    m_kinoko: { p: `${ICON} A small glowing teal mushroom.` },
    m_crystal: { p: `${ICON} A chunk of blue-violet glowing crystal shard.` },
    m_scale: { p: `${ICON} A single shiny turquoise fish scale, large, like a gem.` },
    m_fur: { p: `${ICON} A tuft of soft cream-colored monster fur tied with a string.` },
    m_claw: { p: `${ICON} A curved hard grey monster claw.` },
    m_proof: { p: `${ICON} A golden leaf-shaped medal with a small green gem, a proof of defeating a forest lord.` },
    bait: { p: `${ICON} A small round fishing bait dumpling, glowing faintly teal, on a leaf.` },
    rod: { p: `${ICON} A bamboo fishing rod with a red and white float.` },
    pick: { p: `${ICON} A sturdy iron pickaxe with a wooden handle.` },
    charm: { p: `${ICON} A small forest charm: a wooden whistle carved like a leaf, with a green tassel.` },
};
const one = async id => {
    const file = path.join(OUT, `${id}.webp`);
    if (fs.existsSync(file) && !REDO.includes(id)) return;
    const a = A[id], size = a.size || '1024x1024';
    let r;
    if (a.ref) {
        const fd = new FormData(); fd.append('model', MODEL); fd.append('prompt', a.p); fd.append('size', size); fd.append('quality', 'high'); fd.append('background', 'transparent'); fd.append('output_format', 'png');
        fd.append('image[]', new Blob([await sharp(a.ref).png().toBuffer()], { type: 'image/png' }), 'ref.png');
        r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd });
    } else r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt: a.p, size, quality: 'medium', background: 'transparent', output_format: 'png', n: 1 }) });
    const j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error('NG', id, r.status, JSON.stringify(j).slice(0, 300)); return; }
    // まわりの透明を切り落として、人は高さ 640、物は 256 に
    const t = sharp(Buffer.from(j.data[0].b64_json, 'base64')).trim();
    await (a.ref ? t.resize({ height: 640 }) : t.resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })).webp({ quality: 88 }).toFile(file);
    console.log('saved', file);
};
const ONLY = arg('--only').split(',').filter(Boolean), ids = Object.keys(A).filter(k => !ONLY.length || ONLY.includes(k));
for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(one));
