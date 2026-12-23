// 1本道の荷車の場面(縦の1枚絵を2枚: こわれた荷車 → 金の継ぎ目で直った荷車)   node scripts/duel-rail-cart.mjs [a|b] → public/duel/rail/cart-a.webp / cart-b.webp
// 2026-12-23 本人「この荷車もかっこよく。画像生成していいから」「全員スマホでプレイするんだから 最初からスマホ最適化に」。主役は画面の上半分、下4割は 相棒と問題が乗るので 静かな地面にする
import fs from 'node:fs';
import sharp from 'sharp';
for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const STYLE = 'Vertical 2:3 phone game scene, painted like a hand-painted anime feature film background with rich volumetric light, fine detail and deep colour, same world and palette as the reference picture. Composition for a phone: the cart fills the UPPER HALF of the frame, seen from a low three-quarter front angle so it looks big and heroic; the LOWER 40 percent of the frame is calm open forest road (packed earth, moss, a few fallen leaves) with nothing important on it, gently darker toward the bottom edge. No people, no creatures, no text, no letters, no UI, no border.';
const P = {
    a: `${STYLE} A big old woodcutter's timber cart, broken down on a forest road at dusk under giant mossy trees. One large iron-rimmed wooden wheel has come off and leans against the cart, its spokes cracked; the axle is split; the cart tilts; heavy cut logs have spilled out; the tie ropes hang slack. Cold blue-violet evening shade, a single low shaft of dusty amber light falling across the broken wheel, drifting motes, a hanging unlit lantern on the cart. Melancholy, still, waiting.`,
    b: `${STYLE} The SAME big woodcutter's timber cart as in the second reference picture, same angle and same place on the forest road, but now REPAIRED and standing level and proud: the wheel is back on the axle, and every crack in the wheel, spokes and axle is mended with thin glowing lines of gold like kintsugi; the logs are stacked high and roped tight; the lantern on the cart is lit warm. Early morning: bright golden sunbeams pour through the giant trees from behind the cart, the gold seams sparkle, a few leaves and light motes swirl up around the wheel. Hopeful, ready to roll.`,
};
const which = process.argv[2] || 'a', fd = new FormData(); fd.append('model', 'gpt-image-2.6-sunburst'); fd.append('quality', 'high'); fd.append('size', '1024x1536'); fd.append('output_format', 'png'); fd.append('prompt', P[which]);
fd.append('image[]', new Blob([await sharp('public/duel/arena/505.webp').jpeg({ quality: 92 }).toBuffer()], { type: 'image/jpeg' }), 'forest.jpg');
if (which === 'b') fd.append('image[]', new Blob([await sharp('public/duel/rail/cart-a.webp').jpeg({ quality: 92 }).toBuffer()], { type: 'image/jpeg' }), 'broken.jpg');
const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd }), j = await r.json(); if (!j.data) { console.error(JSON.stringify(j).slice(0, 400)); process.exit(1); }
await sharp(Buffer.from(j.data[0].b64_json, 'base64')).resize({ width: 1024 }).webp({ quality: 86 }).toFile(`public/duel/rail/cart-${which}.webp`);
console.log(which, JSON.stringify(j.usage));
