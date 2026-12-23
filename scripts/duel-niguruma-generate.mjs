// 森から港町へのつなぎ(2026-12-23 本人「汽車の物語 要る？ 港町とつながってない」→ 汽車をやめて、直した荷車で港へ行く)
//   node scripts/duel-niguruma-generate.mjs j1,j2   → public/duel/story/<名前>.webp。1枚 25〜30円
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const BASE = 'Cinematic key frame of a hand-painted anime film, painterly light, rich but restrained tones, matching the style of the first reference picture. Wide shot, the important subject in the middle third of the frame, the lower quarter calm and dark for subtitles. The people have natural tall proportions with small heads, exactly like the character references. NO text, NO letters, NO logos.';
const S = 'public/duel/story/m2.webp', V = 'public/quest/v500.webp', K = 'public/quest/kai.webp', F = 'public/study-monster/fire-1.webp';
const P = {
    j1: [[S, V, K, F], 'Morning on a high grassy hilltop road where the deep green forest ends and the sea suddenly opens. A big old wooden cart loaded with fresh timber, its wheels newly repaired, rolls over the crest, pulled by a sturdy ox. The bearded woodcutter of the second reference sits on the front bench holding the reins. In the back of the cart, sitting on the timber, the silver-haired boy of the third reference holds a small grey colourless sleeping version of the little lion cub of the fourth reference in his arms and stares ahead at the sea. Far below: a crescent harbour town with red roofs, a calm glittering bay, and one single huge pure-white sailing ship waiting offshore. Wind in the grass, a feeling of a journey beginning.'],
    j2: [[S, V, K], 'Late afternoon at the stone gate of a harbour town. A big wooden cart loaded with timber has stopped dead one step before the gate, its wheels perfectly intact; the bearded woodcutter of the second reference stands beside it with one hand on his head, confused. Beyond the gate, the whole quay is buried under mountains of undelivered crates, barrels, parcels and letters, silent and dusty, fishing boats all tied up and still. The silver-haired boy of the third reference stands on the cart looking over them toward one huge pure-white ship out in the bay. Long shadows, eerie stillness, not a single person working.'],
};
let sum = 0;
await Promise.all((process.argv[2] || 'j1,j2').split(',').map(async n => {
    const [refs, p] = P[n], fd = new FormData();
    fd.append('model', 'gpt-image-2'); fd.append('quality', 'high'); fd.append('size', '1536x1024'); fd.append('output_format', 'png'); fd.append('prompt', `${BASE}\n\n${p}`);
    for (const f of refs) fd.append('image[]', new Blob([await sharp(f).flatten({ background: '#ffffff' }).png().toBuffer()], { type: 'image/png' }), path.basename(f, '.webp') + '.png');
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error('NG', n, r.status, JSON.stringify(j).slice(0, 300)); return; }
    await sharp(Buffer.from(j.data[0].b64_json, 'base64')).webp({ quality: 86 }).toFile(`public/duel/story/${n}.webp`);
    const u = j.usage || {}, d = u.input_tokens_details || {}, usd = ((d.text_tokens || 0) * 5 + (d.image_tokens || 0) * 8 + (u.output_tokens || 0) * 30) / 1e6;
    sum += usd; console.log('drew', n, `$${usd.toFixed(3)}`);
}));
console.log(`合計 $${sum.toFixed(3)}`);
