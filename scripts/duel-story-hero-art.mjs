// 物語の絵の主人公を入れかえる(銀髪の子 → 主人公の後ろ姿)   node scripts/duel-story-hero-art.mjs [o1|whale]
// o1 = 最初の画面(紙が空へ舞い上がる広場) → public/duel/story/o1.webp / whale = 港の見開き(空のくじら) → public/duel/rail/whale.webp
// 前の絵は o1-old.webp / whale-old.webp に残す(すでにあれば上書きしない)。手本はいつも前の絵。主人公は男女どちらでも通るように 後ろ姿だけ
import fs from 'node:fs';
import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const HERO = 'the hero child from the second reference picture, seen strictly FROM BEHIND (back view only, the face is NOT visible at all): messy spiky warm BROWN hair, brass aviator goggles pushed up on top of the head with the strap visible around the back of the head, a long RED scarf blowing sideways in the wind, a TEAL-green coat with gold trim, brown trousers, laced brown boots, and a big brown leather backpack with a rolled blanket on top';
const KEEP = 'Keep the first reference picture almost exactly as it is: the same scene, the same camera angle and composition, the same painted anime feature film style, the same light, mood and colour palette, the same level of fine detail. Vertical 2:3 phone picture. No text, no letters, no UI, no border.';
const T = {
    o1: {
        out: 'public/duel/story/o1.webp', refs: ['public/study-monster/hero-m-big.webp'],
        prompt: `${KEEP} The scene: an old town square at dusk, the townspeople standing in a ring looking up in awe while thousands of blank white paper pages spiral up into a glowing vortex in the sky, blank glowing shop signs on the half-timbered houses, church spires and a fountain in the distance. CHANGE ONLY ONE THING: the small child standing in the centre foreground with their back to us (grey-silver hair, dark blue coat) is replaced by ${HERO}. The hero stands in the same spot, same size, looking up at the spiral of pages, one hand slightly raised holding the same small warm glowing light. There is NO silver-haired or grey-haired child and NO blue-coated child anywhere in the picture. The townspeople stay as they are. The bottom 15 percent of the frame stays calm dark cobblestones fading to deep shadow, with nothing important on it.`,
    },
    whale: {
        out: 'public/duel/rail/whale.webp', refs: ['public/study-monster/hero-m-big.webp', 'public/study-monster/hi-1.webp'],
        prompt: `${KEEP} The scene: a harbour town in bright morning light, a colossal sky whale carrying a pagoda city on its back floating above the sea with waterfalls pouring from it, a stone lighthouse on a rock, sailing boats, red-roofed houses climbing the hill on the right, seen from a wooden pier with rope bollards. CHANGE ONLY THIS: the two small figures standing on the pier with their backs to us (a silver-haired boy in a long dark blue coat and a small red lion cub) are REMOVED and replaced by ${HERO}, standing in the same spot at the same small size, looking up at the whale. Beside the hero on the pier planks stands the small ember chick from the third reference picture: a little round red-orange baby firebird with cream chest feathers and a flame crest tipped with teal, also seen from behind, wings half open in excitement, softly glowing. There is NO silver-haired boy, NO blue coat and NO lion or cat-like creature anywhere in the picture. The lower third of the frame stays calm: empty weathered pier planks in soft shadow and dark blue flowers at the very bottom edge, nothing important there.`,
    },
};
const which = process.argv[2]; if (!T[which]) { console.error('usage: node scripts/duel-story-hero-art.mjs [o1|whale]'); process.exit(1); }
const t = T[which], old = t.out.replace(/\.webp$/, '-old.webp');
if (!fs.existsSync(old)) fs.copyFileSync(t.out, old);
const jpg = async f => new Blob([await sharp(f).flatten({ background: '#ffffff' }).jpeg({ quality: 92 }).toBuffer()], { type: 'image/jpeg' });
const fd = new FormData(); fd.append('model', 'gpt-image-2.6-sunburst'); fd.append('quality', 'high'); fd.append('size', '1024x1536'); fd.append('output_format', 'png'); fd.append('prompt', t.prompt);
fd.append('image[]', await jpg(old), 'scene.jpg');
for (const [i, f] of t.refs.entries()) fd.append('image[]', await jpg(f), `ref${i}.jpg`);
const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), j = await r.json(); if (!j.data) { console.error(JSON.stringify(j).slice(0, 400)); process.exit(1); }
await sharp(Buffer.from(j.data[0].b64_json, 'base64')).resize({ width: 1024 }).webp({ quality: 86 }).toFile(t.out);
console.log(which, JSON.stringify(j.usage));
