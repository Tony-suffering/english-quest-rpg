// 物語のつなぎの場面の絵(2026-12-22 本人「最後の物語はいい感じ。しっかりそこまでユーザーをつれていけるか」)
//   node scripts/duel-maku-generate.mjs m1,m2   → public/duel/story/<名前>.webp。鍵は .env.local の OPENAI_API_KEY
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const BASE = 'Cinematic key frame of a hand-painted anime film, painterly light, rich but restrained tones, matching the style of the first reference picture. Wide shot, the important subject in the middle third of the frame, the lower quarter calm and dark for subtitles. NO text, NO letters, NO logos.';
const H = 'public/quest/haru.webp', B = 'public/quest/boss.webp', K = 'public/study-monster/rival.webp', D = 'public/quest/dan.webp';
const P = {
    m1: [[H], 'Early morning at the edge of a deep green forest. The old man of the second reference (same face, hair and clothes) sits alone on a wooden porch of a small hut beside a low table with an iron kettle. TWO tea cups stand on the table: one steaming in front of him, the other in front of an EMPTY cushion, no steam. He looks at the empty seat, not at us. Soft golden light, quiet.'],
    m2: [[K], 'Sunny forest path. The boy of the second reference (same face, hair and clothes) crouches and laughs, forehead to forehead with his small round fox-like monster partner with bright shining amber eyes, clearly the happiest creature in the world. Leaves and light all around.'],
    m3: [[B], 'Night, an enormous round royal archive inside a tower, empty shelves rising into darkness. In the MIDDLE of the frame the man of the second reference (same bare face, long silver-white hair, white coat; NO hood, NO mask) sits at a desk under one lamp with a huge open book of blank white pages; his hand has stopped in the air holding a single white sheet, his eyes lowered, tired and gentle. Far behind him, small in the shadow, one follower in a white hooded robe. White sheets lie everywhere like snow.'],
    m4: [[B], 'Night, the same round royal archive with empty shelves, seen from behind the desk. In the foreground, one old tea cup, dry and dusty, stands alone beside a huge blank white book, lit by a lamp. Out of focus behind it the man of the second reference (same hair and clothes) stands at a tall window with his back to us, looking at small harbour lights and moving ships far below.'],
    m5: [[H], 'Snowy night. Inside a small warm hut, the old man of the second reference (same face, hair and clothes) stands holding a travelling cloak, a wooden staff leaning by the open door, snow blowing in. On the low table two tea cups, both freshly steaming. Far away through the door, one thin dark stone tower on the horizon. His mouth is slightly open, as if one word will not come out.'],
    m6: [[H, B], 'Bright morning, blue sky, white papers drifting far away like birds. On the wooden porch of the small forest hut, the old man of the second reference and the man of the third reference (same faces, hair and clothes) sit at the low table side by side at last, a little awkward, faint smiles. THREE tea cups stand on the table, all steaming; the third one is nearest to us, in front of an empty cushion waiting for the viewer.'],
};
const OUT = path.join('public', 'duel', 'story');
await Promise.all(process.argv[2].split(',').map(async id => {
    const [refs, text] = P[id], fd = new FormData();
    fd.append('model', 'gpt-image-2'); fd.append('prompt', `${BASE}\n${text}`); fd.append('size', '1536x1024'); fd.append('quality', 'high'); fd.append('n', '1');
    for (const [i, f] of ['public/duel/story/k09.webp', ...refs].entries()) fd.append('image[]', new Blob([await sharp(f).flatten({ background: '#888' }).png().toBuffer()], { type: 'image/png' }), `r${i}.png`);
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error(id, r.status, JSON.stringify(j).slice(0, 300)); process.exitCode = 1; return; }
    await sharp(Buffer.from(j.data[0].b64_json, 'base64')).webp({ quality: 84 }).toFile(path.join(OUT, `${id}.webp`)); console.log('saved', id, JSON.stringify(j.usage || {}));
}));
