// 最初の1分(/word-duel/first)の絵。相棒が技を放つ瞬間の横長の切り込み絵を、その子の絵を手本にして作る。
//   node scripts/duel-first-art-generate.mjs [--only fire,water] [--n 2]
// 鍵は .env.local の OPENAI_API_KEY。出力 public/duel/first/cut-<el>-<a|b>.webp
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const only = arg('--only', '').split(',').filter(Boolean), n = Number(arg('--n', 2));
const dex = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
const art = id => { const m = dex.mons.find(x => x.id === id); return path.join('public', (m.art || `/monster/${id}.webp`).replace(/^\//, '')); };
const BASE = `A dramatic anime "special move cut-in" illustration of the exact same creature as in the reference image (same species, same colours, same face, same markings, same cute proportions). Landscape 3:2. Extreme dynamic close-up from a low diagonal angle: the creature fills the frame, eyes blazing with determination, mouth open in a battle cry, body lunging toward the viewer. Thick speed lines radiating from the centre, strong rim light, glowing particles, high contrast, vivid saturated colours, polished mobile-game key-art quality, crisp clean line art with painterly shading. Background is pure energy and motion, no scenery. Absolutely no text, no letters, no numbers, no logos, no borders, no UI.`;
const KIND = {
    fire: { id: 'm001', p: 'Element: fire. A roaring spiral of orange and gold flame bursts from its mouth and claws; embers and heat shimmer everywhere; the palette is red, orange and gold on deep crimson-black.' },
    water: { id: 'm004', p: 'Element: water. A crashing crescent wave and spinning droplets explode around it; light refracts through the water like glass; the palette is azure, cyan and white on deep navy.' },
    grass: { id: 'm007', p: 'Element: grass. A storm of glowing leaves and whipping vines spirals around it with shafts of green light; the palette is emerald, lime and gold on deep forest black-green.' },
};
const F = 'Element: fire. A roaring spiral of orange and gold flame bursts from its mouth and claws; embers and heat shimmer everywhere; the palette is red, orange and gold on deep crimson-black.', Wt = 'Element: water. A crashing crescent wave and spinning droplets explode around it; light refracts through the water like glass; the palette is azure, cyan and white on deep navy.', G = 'Element: grass. A storm of glowing leaves and whipping vines spirals around it with shafts of green light; the palette is emerald, lime and gold on deep forest black-green.';
// 進化した姿(出力は cut-m002-a.webp のように 番号で)
Object.assign(KIND, { m002: { id: 'm002', p: F }, m003: { id: 'm003', p: F }, m005: { id: 'm005', p: Wt }, m006: { id: 'm006', p: Wt }, m008: { id: 'm008', p: G }, m009: { id: 'm009', p: G } });
const OUT = path.join('public', 'duel', 'first'); fs.mkdirSync(OUT, { recursive: true });
const one = async (el, tag) => {
    const k = KIND[el], ref = await sharp(art(k.id)).flatten({ background: '#ffffff' }).png().toBuffer();
    const fd = new FormData();
    fd.append('model', 'gpt-image-2'); fd.append('prompt', `${BASE}\n${k.p}`); fd.append('size', '1536x1024'); fd.append('quality', 'high'); fd.append('n', '1');
    fd.append('image[]', new Blob([ref], { type: 'image/png' }), 'reference.png');
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd });
    const j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error(el, tag, r.status, JSON.stringify(j).slice(0, 300)); return; }
    const file = path.join(OUT, `cut-${el}-${tag}.webp`);
    await sharp(Buffer.from(j.data[0].b64_json, 'base64')).resize(1536, 1024, { fit: 'cover' }).webp({ quality: 84 }).toFile(file);
    console.log('saved', file);
};
await Promise.all(Object.keys(KIND).filter(e => !only.length || only.includes(e)).flatMap(e => ['a', 'b', 'c'].slice(0, n).map(t => one(e, t))));
