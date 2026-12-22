// 王城の先「声の国」の主役級12体の絵(2026-12-22 本人「ポケモンももっとかっこいいの」「こいつ欲しいって」→ 12体・約480円で了承)。
// 決まり: 影だけで誰かわかる形。考えは1体に1つ。色は3つまで。飾りを足さない(いまの151体は飾りが多く形が似ていた)。
//   node scripts/duel-koe-mons-generate.mjs --only k01 [--redo k01]
// 出力 public/duel/koe/<id>.webp(背景は透明)。1枚ごとに かかった金額を出す
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

for (const l of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const ONLY = arg('--only').split(',').filter(Boolean), REDO = arg('--redo').split(',').filter(Boolean), OUT = 'public/duel/koe';
fs.mkdirSync(OUT, { recursive: true });

const STYLE = 'A single original monster for a premium Japanese monster-collecting RPG, the kind of creature a player sees once and desperately wants. Polished anime key-art illustration: bold confident varied line weight, crisp cel shading with strong rim light, dramatic low camera angle, dynamic pose caught mid-action, intense readable eyes. DESIGN RULES: an unmistakable silhouette that is recognizable as a pure black shadow; ONE unforgettable idea; at most three main colors; large simple shapes with detail only at the focal point; no filigree, no ornamental jewelry, no gold trim, no extra floating bits. Full body fully inside the frame, facing right in three-quarter view. Completely original, not resembling any character of any existing game or anime. Fully transparent background, no ground, no cast shadow, no text, no frame.';
const A = {
    k01: 'A lean huge jet-black wolf that never howls. It has swallowed every voice: a perfectly round hollow hole goes through its throat, and inside the hole a single cold white sound-ring glows. Pale white eyes, ragged smoke-like fur edges, head lowered, mouth firmly shut. Colors: black, cold white, a touch of deep blue.',
    k02: 'A slender white wingless dragon running low like a greyhound, gripping a huge BROKEN sword in its jaws, the blade snapped halfway. Its body is covered in healed scars, one eye closed by a scar, the open eye burning red. The sword is nearly as long as its body. Colors: white, steel grey, red.',
    k03: 'A massive muscular thunder tiger straining forward against thick iron chains around its neck and forelegs, one chain just snapping. Its stripes are cracks of blinding yellow lightning in charcoal fur. Roaring, furious, unstoppable. Colors: charcoal, electric yellow, iron.',
    k04: 'The living shadow of a small horned lion cub: a pitch-black cub-shaped silhouette stretched tall and menacing like a shadow at sunset, with long thin legs and an enormous flame-shaped mane made of darkness, two ember-orange eyes and a wide ember-orange grin as its only features. Playful and terrifying. Colors: black and ember orange.',
    k05: 'A blind white fox sitting upright, turning its head sharply, with eyes gently closed and gigantic ears, each ear larger than its whole body, spread like sails, the insides of the ears glowing deep crimson. One small plain iron bell hangs at its throat. Elegant, still, uncanny. Colors: white, crimson, black paw tips.',
    k06: 'A colossal gorilla of cracked dark stone with one gigantic arm, twice the size of the other, planted as a shield. In the crook of its small arm it gently protects one tiny living blue flower. Heavy blocky forms, sad kind glowing blue eyes. Colors: dark basalt, slate, one spot of vivid blue.',
    k07: 'A tall thin owl standing on long legs whose entire face is one big flared black gramophone horn with a single glowing amber eye deep inside the horn. Wings folded like a long tailcoat. Mysterious gentleman thief. Colors: midnight navy, black, amber.',
    k08: 'A supersonic manta ray creature shaped like a stealth jet, razor-sharp triangular body banking hard in a turn, a white shock-cone wrapped around its nose, two small fierce eyes, a long needle tail. Sleek, minimal, incredibly fast. Colors: deep indigo, white, a thin line of neon cyan.',
    k09: 'A tall samurai-like praying mantis standing upright in a drawn-sword stance, its two forearms are long curved blades of white-hot burning metal glowing orange at the edge, body like dark lacquered armor plates, a torn red scarf-like wing trailing behind. Calm, deadly. Colors: black lacquer, molten orange, red.',
    k10: 'A tiny round stubborn penguin warrior general, chest puffed out, holding an absurdly enormous glaive made of clear blue ice, several times its own height, slung over its shoulder. One cowlick feather, a fierce scowl on a very cute face, a single scar over the beak. Colors: navy, white, ice blue.',
    k11: 'A gigantic empty suit of rusted knight armor hunched forward with huge gauntlets, and inside the dark open helmet a tiny round shy white ghost child peeks out, holding the rim with two little hands, its soft glow lighting the inside. Scary at first glance, adorable at second. Colors: rusted dark iron, black, soft pale-green glow.',
    k12: 'The king of voices: a regal enormous beast, half lion half dragon, rearing with its jaws open in a silent roar, its immense mane formed of clean concentric sound-wave rings radiating outward like a halo, body deep black, the rings brilliant gold-white, tail like a long whip. Overwhelming, sacred, the strongest thing in the world. Colors: black, gold-white.',
};

let sum = 0;
const one = async id => {
    const file = path.join(OUT, `${id}.webp`);
    if (fs.existsSync(file) && !REDO.includes(id)) return;
    const r = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'gpt-image-2.6-sunburst', prompt: `${STYLE}\n\nTHE CREATURE: ${A[id]}`, size: '1024x1024', quality: 'high', background: 'transparent', output_format: 'png', n: 1 }),
    });
    const j = await r.json();
    if (!r.ok || !j.data?.[0]?.b64_json) { console.error('NG', id, r.status, JSON.stringify(j).slice(0, 300)); return; }
    await sharp(Buffer.from(j.data[0].b64_json, 'base64')).webp({ quality: 90, alphaQuality: 100 }).toFile(file);
    const u = j.usage || {}, usd = ((u.input_tokens || 0) * 5 + (u.output_tokens || 0) * 30) / 1e6;   // 文 $5・絵 $30(100万トークンあたり、2026-12-22 の料金表)
    sum += usd;
    console.log('saved', id, `$${usd.toFixed(3)}`, JSON.stringify(u));
};
const ids = Object.keys(A).filter(k => !ONLY.length || ONLY.includes(k));
for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map(one));
console.log(`合計 $${sum.toFixed(3)}`);
