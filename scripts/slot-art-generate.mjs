#!/usr/bin/env node
// 超デラックス スロットの絵柄(リールの 7・BAR・ベル・チェリー・リプレイ)を作る。
//   node scripts/slot-art-generate.mjs              無いものだけ作る
//   node scripts/slot-art-generate.mjs --redo bell  作り直す
// 出力: public/slot/sym/<key>.webp(256px・透明)。鍵は .env.local の OPENAI_API_KEY(無ければ iwasaki 側の .env.local)。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of [path.join(ROOT, '.env.local'), 'C:/Users/thaat/Desktop/フォルダ/english-quest-rpg/.env.local', 'C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local']) {
    if (!fs.existsSync(f)) continue;
    for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, ''); }
}
const arg = n => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const OUT = path.join(ROOT, 'public/slot/sym'), RAW = path.join(ROOT, 'output/slot-art');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true });
for (const k of (arg('--redo') || '').split(',').filter(Boolean)) { fs.rmSync(path.join(OUT, `${k}.webp`), { force: true }); fs.rmSync(path.join(RAW, `${k}.png`), { force: true }); }

const LOOK = 'One single premium slot machine reel symbol, rendered as a polished 3D game icon: thick bevelled edges, mirror-like specular highlights, rich saturated color, a thin bright rim light, subtle inner glow. Front view, perfectly centered, the object fills about 80% of the square frame with clear empty margin on every side. Isolated on a fully transparent background. No shadow on the ground, no frame, no border box, no extra objects, no watermark.';
const ART = {
    '7r': `A bold, thick, slightly italic numeral 7. Deep ruby-red glossy enamel face with a wide polished gold bevelled rim and a thin white outer outline. A sharp white highlight streak across the top bar. ${LOOK}`,
    '7g': `A bold, thick, slightly italic numeral 7 made of brilliant polished gold, with a darker amber bevel, a thin deep-purple outer outline, and three tiny star-shaped sparkles on its edges. It looks more precious than an ordinary seven. ${LOOK}`,
    bar: `A classic slot BAR symbol: one wide black lacquer plate with rounded corners, a thick chrome-silver bevelled border, and the three capital letters B A R in bold cream-white block type across it. The plate is a wide horizontal rectangle. ${LOOK}`,
    bell: `A classic golden slot bell: round polished gold bell with a small clapper, a bright highlight, and a small red ribbon bow on top. ${LOOK}`,
    cherry: `A classic slot cherry: two glossy deep-red cherries joined by green stems with one green leaf, each cherry with a round white highlight. ${LOOK}`,
    replay: `A slot REPLAY symbol: a glossy sapphire-blue round medallion with a silver bevelled rim, and on its face two thick white curved arrows chasing each other in a circle (a refresh emblem). No letters. ${LOOK}`,
};
async function art(key) {
    const raw = path.join(RAW, `${key}.png`);
    if (!fs.existsSync(raw)) {
        const r = await fetch('https://api.openai.com/v1/images/generations', {
            method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: arg('--model') || 'gpt-image-2.6-sunburst', prompt: ART[key], size: '1024x1024', quality: arg('--quality') || 'high', background: 'transparent', output_format: 'png', n: 1 }),
        });
        const j = await r.json();
        const b64 = j.data?.[0]?.b64_json;
        if (!b64) throw new Error(JSON.stringify(j).slice(0, 300));
        fs.writeFileSync(raw, Buffer.from(b64, 'base64'));
    }
    // 余白を切って、256px の正方形にそろえる(絵柄の大きさがそろうように)
    const cut = await sharp(raw).trim({ threshold: 10 }).toBuffer();
    await sharp(cut).resize(232, 232, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).extend({ top: 12, bottom: 12, left: 12, right: 12, background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(OUT, `${key}.webp`));
}
const jobs = Object.keys(ART).filter(k => !fs.existsSync(path.join(OUT, `${k}.webp`)));
console.log(`作る: ${jobs.join(' ') || '(無し)'}`);
await Promise.all(jobs.map(async k => { try { await art(k); console.log('OK ', k); } catch (e) { console.log('NG ', k, e.message); } }));
