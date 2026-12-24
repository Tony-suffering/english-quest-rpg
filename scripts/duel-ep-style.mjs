// 漫画の絵柄を見くらべる試し(2026-12-24 本人「薄いのと濃いのの中間がほしい」「全部カラー版も。どぎつくならないように」→ 薄い・中間・濃い・カラーの4つ)
//   node scripts/duel-ep-style.mjs mid m3b        → public/duel/ep/1/m3b-n.webp(中間)
//   node scripts/duel-ep-style.mjs col m1 m2 …    → public/duel/ep/1/<name>-c.webp(カラー)
// 下絵は薄い版(-u)。コマ割りと字はそのまま。あれば飛ばす
import fs from 'fs';
import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(l); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const OUT = 'public/duel/ep/1/';
const KEEP = 'Reference picture 1 is a finished, lettered Japanese manga page. Redraw it keeping EXACTLY the same panel layout, camera angles, characters, poses and compositions, and every speech balloon and caption box in the same place with exactly the same Japanese text, character by character, vertical, bold manga typeface, pure black on a pure white balloon. Do not add, drop or change any text. Change only the finish of the drawing, as described next.';
const STYLE = {
    mid: 'FINISH: a black-and-white manga page halfway between a light magazine finish and a heavy inked seinen finish. Confident black ink lines of varied weight: clearly firmer and blacker than a delicate fine-pen page, with thicker outer contours on the figures and thin lines inside; hand-drawn, slightly uneven. Solid black is used with intent in a few places only: the dark kimono, the iron kettle, deep shadow under the roof, the darkest foliage; it must never cover faces or swallow the drawing. Screentone with visible halftone dots gives two or three clear greys for hair, clothes and cast shadows. Backgrounds are fully drawn with real depth and some hatching, but the skies, water and far distance stay open white. Faces stay clean with few lines, no harsh black shadow shapes on the skin. The page has clear punch and contrast when seen small on a phone, yet still has air and white paper. Strictly monochrome: black ink, grey screentone, white paper.',
    col: 'FINISH: a full-colour manga page (like a colour edition of a Japanese manga or a vertical-scroll webcomic drawn by a skilled human artist). Keep the black ink line drawing visible; colour it with soft, restrained colour: muted, slightly desaturated natural tones, gentle cel shading with one soft shadow tone and a little watercolour-like gradient, warm paper-white light. Palette: indigo and navy for the old man\'s clothes, warm wood browns, soft greens for trees, pale blue-grey sky and water, cream paper, with a quiet gold accent only for lantern light, sunlight and glowing sheets of paper. NOT garish: no neon, no heavy saturation, no glossy airbrush, no strong rim light, no dark dramatic painting. Skin is natural and light. Gutters between panels stay pure white, panel borders stay black, balloons stay pure white with black text.',
};
const [mode, ...names] = process.argv.slice(2), sfx = { mid: 'n', col: 'c' }[mode];
if (!sfx) { console.log('mode: mid | col'); process.exit(1); }
const jpg = async f => new Blob([await sharp(f).flatten({ background: '#ffffff' }).jpeg({ quality: 92 }).toBuffer()], { type: 'image/jpeg' });
const q = [...names];
await Promise.all(Array.from({ length: 4 }, async () => {
    while (q.length) {
        const n = q.shift(), out = `${OUT}${n}-${sfx}.webp`;
        if (fs.existsSync(out)) { console.log(n, 'skip'); continue; }
        const fd = new FormData(); fd.append('model', 'gpt-image-2.6-sunburst'); fd.append('quality', 'high'); fd.append('size', '1024x1536'); fd.append('output_format', 'png');
        fd.append('prompt', `${KEEP} ${STYLE[mode]}`); fd.append('image[]', await jpg(`${OUT}${n}-u.webp`), 'ref0.jpg');
        const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), d = await r.json();
        if (!d.data) { console.log(n, 'FAILED', JSON.stringify(d).slice(0, 300)); continue; }
        await sharp(Buffer.from(d.data[0].b64_json, 'base64')).resize({ width: 1024 }).webp({ quality: 90 }).toFile(out); console.log(n, 'ok');
    }
}));
