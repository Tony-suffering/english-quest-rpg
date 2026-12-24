// 漫画の白黒ページに、ゲームの色の絵を混ぜる試し(2026-12-24 本人「漫画の白黒のよさと、このビジュアルの良さを ミックスできないかな」)
//   node scripts/duel-ep-mix.mjs            → public/duel/ep/1/ に m5-x1 / m3b-x1 / m5-x2 / m6-x1 を作る(あれば飛ばす)
// x1 = 見せ場のコマ1つだけ ゲームの塗りの色。ほかは白黒のまま   x2 = ページ全体は白黒、光と紙だけに色がさす
import fs from 'fs';
import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = /^([A-Z0-9_]+)=(.*)$/.exec(l); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const OUT = 'public/duel/ep/1/', ART = 'public/duel/story/';
const KEEP = 'Reference picture 1 is a finished, lettered black-and-white Japanese manga page. Reproduce it EXACTLY: the same panel layout, the same fine black pen lines and screentone, the same characters and compositions, and every speech balloon and caption box in the same place with exactly the same Japanese text, character by character, vertical, bold, pure black on white. Do not add, drop or change any text. Change ONLY what is described next.';
const PAINT = 'full colour, painted like a high-end fantasy anime key visual: rich warm light, deep atmospheric sky, soft painterly shading, glowing highlights, while keeping the same drawing, pose and composition of that panel and its black panel border. The colours must stay strictly inside that one panel. Every other panel stays pure black-and-white manga with screentone, with no colour tint at all. The contrast between the one colour panel and the monochrome page is the point.';
const JOBS = [
    { out: 'm5-x1', src: 'm5-u', ref: 'o5.webp', p: `Paint ONLY the top-left panel (the old man seen from behind holding a white sheet of paper up to the evening sun, a distant tower on the horizon) in ${PAINT} Use reference picture 2 for the colours and light of that scene: an orange and gold sunset, purple clouds, the sheet glowing with the sun behind it. The balloons that overlap this panel stay white with black text.` },
    { out: 'm3b-x1', src: 'm3b-u', ref: 'o1.webp', p: `Paint ONLY the large top panel (a town square under a huge vortex of paper sheets in the sky) in ${PAINT} Use reference picture 2 for the colours and light of that scene: a blue morning sky, pale gold light pouring down the centre of the vortex, cream-white sheets of paper, warm stone buildings. The balloons that overlap this panel stay white with black text.` },
    { out: 'm5-x2', src: 'm5-u', ref: 'o5.webp', p: 'The whole page stays black-and-white manga. Add colour in ONE place only, in the top-left panel: the evening sun and the white sheet of paper the old man holds up glow in warm gold and orange, and that light spills softly as a gradient onto the sky around the sun, the edge of the old man\'s arm and hair, and the distant tower. Nothing else on the page has any colour. It should look like a monochrome manga page printed with a single spot colour of gold-orange light. Reference picture 2 shows the colour of that light.' },
    { out: 'm6-x1', src: 'm6-u', ref: '../first/key/kv1.webp', p: `Paint ONLY the tall narrow panel on the right edge (a slender tower rising above mountains and mist) in ${PAINT} Use reference picture 2 for the colours: a gold and orange sky at sunset, the tower dark against the light with a bright star of light at its tip, blue-violet mountains and mist.` },
];
const jpg = async f => new Blob([await sharp(f).flatten({ background: '#ffffff' }).jpeg({ quality: 92 }).toBuffer()], { type: 'image/jpeg' });
await Promise.all(JOBS.map(async j => {
    const out = `${OUT}${j.out}.webp`;
    if (fs.existsSync(out)) { console.log(j.out, 'skip'); return; }
    const fd = new FormData(); fd.append('model', 'gpt-image-2.6-sunburst'); fd.append('quality', 'high'); fd.append('size', '1024x1536'); fd.append('output_format', 'png');
    fd.append('prompt', `${KEEP} ${j.p}`); fd.append('image[]', await jpg(`${OUT}${j.src}.webp`), 'ref0.jpg'); fd.append('image[]', await jpg(`${ART}${j.ref}`), 'ref1.jpg');
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), d = await r.json();
    if (!d.data) { console.log(j.out, 'FAILED', JSON.stringify(d).slice(0, 300)); return; }
    await sharp(Buffer.from(d.data[0].b64_json, 'base64')).resize({ width: 1024 }).webp({ quality: 90 }).toFile(out); console.log(j.out, 'ok');
}));
