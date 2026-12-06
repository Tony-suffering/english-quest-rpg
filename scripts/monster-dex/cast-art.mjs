#!/usr/bin/env node
// 旅の登場人物の立ち絵と、土地の背景を描く → public/quest/<id>.webp
// 立ち絵は /study-monster/hero.webp・rival.webp と同じ絵柄(全身、少し頭身の低いアニメ調)。有るファイルは描き直さない。1枚 約0.07ドル。
//   node scripts/monster-dex/cast-art.mjs [--only g500,bg600]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
for (const l of fs.readFileSync('C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
}
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const ONLY = arg('--only')?.split(',');
const RAW = path.join(HERE, 'raw'); const OUT = path.join(ROOT, 'public', 'quest');
fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });

const PERSON = 'Full-body character art for a premium mobile monster-collecting RPG, standing pose facing slightly right, polished Japanese anime game style with clean line art and rich cel shading, slightly chibi proportions (about 4 heads tall) matching a cheerful adventure game. Completely original character that does not resemble any character from any existing game, anime or franchise. No text, no logo, no frame, no ground shadow. The background is one perfectly flat solid pure green (#00FF00) color with no gradient, like a chroma key screen; the character contains no green color.';
const LAND = 'Vertical background art for a premium mobile monster-collecting RPG, portrait orientation, polished Japanese anime game style, bright and inviting, rich detail. The lower half is open walkable ground where creatures can stand, kept free of large objects. No characters, no creatures, no text, no UI.';

const JOBS = [
    { id: 'haru', p: `${PERSON} An old master card-craftsman of an island village, about 70, short white beard, headband, rolled-up sleeves, a canvas apron with many pockets holding blank white cards, kind but stern eyes, holding one glowing blank card.` },
    { id: 'g500', p: `${PERSON} A young woman of about 20, the forest gym leader, daughter of a woodcutter, braided chestnut hair with a leaf clip, sturdy moss-green and brown outfit with leather bracers and a small wooden round shield on her back, gentle but determined smile.` },
    { id: 'g600', p: `${PERSON} A big burly harbor fishing-boat captain of about 45, thick black beard, captain hat, navy coat with rope details, rolled sleeves showing tattoos of waves, laughing loudly, fist raised.` },
    { id: 'g700', p: `${PERSON} A quiet young clockmaker woman of about 25, short silver-lavender bob, round brass goggles on her head, long dark violet coat with gear embroidery, a pocket watch on a chain in her hand, calm half-closed eyes.` },
    { id: 'g800', p: `${PERSON} A taciturn mountain rescue captain of about 35, scar across one eyebrow, short dark hair, heavy white-and-red winter parka with fur hood, ice axe on his back, coil of rope, serious expression.` },
    { id: 'g900', p: `${PERSON} A dignified female knight commander of about 30, long crimson hair tied back, polished silver-and-gold armor with a red cape, a longsword at her hip, confident noble stance.` },
    { id: 'dan', p: `${PERSON} A shady young thug from a villain gang, white hooded uniform with a blank square emblem, white face mask over the mouth, holding a stack of stolen cards, sneering.` },
    { id: 'boss', p: `${PERSON} The cold idealistic leader of a villain gang, a woman of about 35, long straight white hair, pale grey eyes, elegant long white coat with a blank square emblem, holding a single blank white card between two fingers, calm and distant expression.` },
    { id: 'bg600', land: true, p: `${LAND} A lively harbor town at morning: colorful houses, a stone lighthouse, fishing boats, seagulls far away, sparkling sea. Lower half: a wide wooden pier and plaza.` },
    { id: 'bg700', land: true, p: `${LAND} A town with a tall old clock tower at dusk, warm orange sky, cobblestone streets, lanterns, purple shadows. Lower half: a wide cobblestone square.` },
    { id: 'bg800', land: true, p: `${LAND} A snowy mountain pass: tall snowy peaks, pine trees, a wooden rescue hut, light snowfall, blue sky. Lower half: a wide flat snowfield.` },
    { id: 'bg900', land: true, p: `${LAND} A grand royal castle with tall towers and banners on a hill, golden afternoon light. Lower half: a wide stone courtyard with a red carpet path.` },
];

async function cutGreen(buf) {
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const d = Math.sqrt(r ** 2 + (g - 255) ** 2 + b ** 2);
        const a = d < 90 ? 0 : d > 170 ? 255 : Math.round(((d - 90) / 80) * 255);
        data[i + 3] = a;
        if (a < 255 && a > 0) data[i + 1] = Math.min(g, Math.max(r, b));
    }
    return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

let spent = 0;
async function run(j) {
    const raw = path.join(RAW, `cast-${j.id}.png`);
    if (!fs.existsSync(raw)) {
        const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'gpt-image-2', prompt: j.p, size: '1024x1536', quality: 'medium', n: 1 }) });
        const d = await r.json();
        const b64 = d.data?.[0]?.b64_json;
        if (!b64) throw new Error(`${j.id}: ${JSON.stringify(d).slice(0, 300)}`);
        fs.writeFileSync(raw, Buffer.from(b64, 'base64')); spent += 0.07;
    }
    if (j.land) await sharp(raw).resize({ width: 900 }).webp({ quality: 82 }).toFile(path.join(OUT, `${j.id}.webp`));
    else await sharp(await cutGreen(fs.readFileSync(raw))).trim({ threshold: 8 }).resize({ height: 720, fit: 'inside', withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 95 }).toFile(path.join(OUT, `${j.id}.webp`));
    console.log(`${j.id} ok`);
}
const q = JOBS.filter(j => !ONLY || ONLY.includes(j.id));
await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) { const j = q.shift(); try { await run(j); } catch (e) { console.log('NG', e.message); } } }));
console.log(`使った見込み 約${spent.toFixed(2)}ドル`);
