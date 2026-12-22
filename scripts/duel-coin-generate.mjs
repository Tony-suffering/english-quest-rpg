// 地図で拾うコインの絵(2026-12-22 本人「コインもしょぼいし」)。線画をやめて 描いた金貨にする。
//   node scripts/duel-coin-generate.mjs coin,star   → public/duel/coin/<名前>.webp(透明)。鍵は .env.local の OPENAI_API_KEY
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const BASE = 'Single game collectible item, hand-painted anime RPG style, matching the thick clean outlines and soft painted shading of the reference map art and character. Front view, facing the camera with a very slight tilt so a thick bevelled edge is visible along the lower right. Must read clearly when shrunk to 40 pixels: bold simple shapes, strong light-to-dark contrast, dark brown outline. Centered, fills 88 percent of the frame, NO text, NO letters, NO shadow on the ground, NO sparkles around it. Plain solid pure magenta background (#FF00FF).';
const P = {
    coin: 'A chunky, heavy old gold coin. Raised rounded rim with a ring of small beads, polished warm gold with a bright crescent highlight at upper left and deep amber shade at lower right. The middle is a clean, smooth, slightly sunken disc, completely EMPTY (a symbol is added later).',
    star: 'A larger royal gold coin: the raised rim is a laurel wreath of gold leaves, the middle holds one big puffy raised five-pointed star with a tiny emerald gem in its heart. Richer, brighter gold than a normal coin, bright highlights.',
};
const OUT = path.join('public', 'duel', 'coin'); fs.mkdirSync(OUT, { recursive: true });
const ref = await sharp('public/duel/map/501.webp').png().toBuffer();
await Promise.all(process.argv[2].split(',').map(async id => {
    const fd = new FormData(); fd.append('model', 'gpt-image-2'); fd.append('prompt', `${BASE}\n${P[id]}`); fd.append('size', '1024x1024'); fd.append('quality', 'high'); fd.append('n', '1'); fd.append('image[]', new Blob([ref], { type: 'image/png' }), 'style.png');
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error(id, r.status, JSON.stringify(j).slice(0, 300)); process.exitCode = 1; return; }
    const { data: d, info: { width: w, height: h } } = await sharp(Buffer.from(j.data[0].b64_json, 'base64')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < d.length; i += 4) { const m = Math.min(d[i], d[i + 2]) - d[i + 1]; if (m > 24) { const k = Math.min(1, (m - 24) / 150); d[i + 3] = Math.round(255 * (1 - k)); d[i] = Math.min(d[i], d[i + 1] + 40); d[i + 2] = Math.min(d[i + 2], d[i + 1]); } }   // 紫の地を抜き、ふちに残る紫も消す
    await sharp(d, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 10 }).resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 92 }).toFile(path.join(OUT, `${id}.webp`)); console.log('saved', id, JSON.stringify(j.usage || {}));
}));
