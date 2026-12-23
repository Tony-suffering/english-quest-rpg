// 相棒の覚醒の絵。背景1枚(まんなかが空いた祭壇)と 封印の札4枚(透ける背景)   node scripts/duel-awake-art.mjs [bg|seal] → public/duel/awake/
import fs from 'node:fs';
import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const OUT = 'public/duel/awake', only = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const ask = async (o, prompt, ref) => {
    const fd = new FormData(); for (const [k, v] of Object.entries({ quality: 'high', size: '1536x1024', ...o })) fd.append(k, v); fd.append('prompt', prompt);
    if (ref) fd.append('image[]', new Blob([await sharp(ref).jpeg({ quality: 92 }).toBuffer()], { type: 'image/jpeg' }), 'ref.jpg');
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), j = await r.json();
    if (!j.data) throw new Error(JSON.stringify(j).slice(0, 400)); console.log(JSON.stringify(j.usage)); return Buffer.from(j.data[0].b64_json, 'base64');
};
await Promise.all([
    (!only || only === 'bg') && ask({ model: 'gpt-image-2' }, 'Anime feature film background painting in the same hand and richness as the reference. A hidden sanctuary deep under the roots of a colossal ancient tree at night: a round shallow pool of still, softly glowing water in the lower middle, a low round stone dais rising from it at the exact centre, completely EMPTY, lit by one tall shaft of pale gold light falling from a gap far above. Huge dark roots arch around both sides like a cathedral, hundreds of old blank paper charms hanging from thin threads among the roots, a few torn scraps floating in the light. Deep indigo and teal shadows, warm gold in the centre. The centre third must read well by itself when cropped to a tall phone screen. The lower quarter falls into quiet darkness. No characters, no animals, no writing, no letters, no symbols, no border.', 'public/duel/rail/page.webp').then(b => sharp(b).webp({ quality: 86 }).toFile(`${OUT}/bg.webp`)),
    (!only || only === 'seal') && ask({ model: 'gpt-image-2.6-sunburst', background: 'transparent', output_format: 'png' }, 'Game asset sheet on a fully transparent background: exactly FOUR separate long horizontal bands stacked in four rows with wide empty transparent gaps between the rows. Each band spans almost the full width and is a binding made of overlapping aged washi paper strips wound tight like a bandage, with twisted straw-gold cord running along it and two or three blank paper charms hanging from it, faint violet light leaking from the creases, frayed torn ends on both sides. Each band differs in curve, layering and charms. Painted like a prop in a hand-painted anime feature film, crisp edges, strong light and shadow so it reads as thick and heavy. No writing, no letters, no symbols, no creature, no ground shadow.', 'public/duel/rail/page.webp').then(async png => {
        const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), W = info.width, H = info.height;
        const row = Array.from({ length: H }, (_, y) => { let n = 0; for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 60) n++; return n; });
        const cut = [0, 1, 2, 3, 4].map(i => { if (!i) return 0; if (i === 4) return H; const c = Math.round(H * i / 4); let b = c; for (let y = c - 70; y < c + 70; y++) if (row[y] < row[b] || (row[y] === row[b] && Math.abs(y - c) < Math.abs(b - c))) b = y; return b; });
        for (let i = 0; i < 4; i++) { const p = await sharp(png).extract({ left: 0, top: cut[i], width: W, height: cut[i + 1] - cut[i] }).png().toBuffer(); await sharp(p).trim({ threshold: 20 }).resize({ width: 760 }).webp({ quality: 88 }).toFile(`${OUT}/seal-${i}.webp`); }
        console.log('切れ目', cut, cut.map(y => row[Math.min(H - 1, y)]));
    }),
]);
