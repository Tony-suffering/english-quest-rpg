#!/usr/bin/env node
// はじく場面(quest/Flick.tsx)の場の部品の絵 → public/duel/flick/<名前>.webp
// 本人(2026-12-10)「ほとんど変わってなくね?」: 図形で描いた結晶や玉のままでは、作り直しても同じに見える。部品を絵にする。
// 3案ずつ描いて raw に残し、選んだ番号を --pick で切り抜く。お金がかかる(1枚 約0.07ドル)。
//   node scripts/duel-flick-art.mjs --gen [--only gem,orb]      3案ずつ描く
//   node scripts/duel-flick-art.mjs --pick gem=2,orb=1          選んだ案を public に置く
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

for (const l of fs.readFileSync('C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
}
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const RAW = 'scripts/duel-flick-raw', OUT = 'public/duel/flick';
fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });

const STYLE = 'A single game asset for a premium modern mobile fantasy action RPG. Polished Japanese anime game illustration, hand-painted, rich cel shading with soft gradients, glossy specular highlights, strong inner glow, crisp clean silhouette, highly detailed, centered, filling about 80% of the image. No text, no letters, no watermark, no ground, no cast shadow.';
const BG = { green: 'The background is one perfectly flat solid pure green (#00FF00) color with no gradient, no texture and no shadow, like a chroma key screen. The object contains no green.', magenta: 'The background is one perfectly flat solid pure magenta (#FF00FF) color with no gradient, no texture and no shadow, like a chroma key screen. The object contains no magenta or pink.', black: 'The background is perfectly flat pure black (#000000) with nothing else in it.' };
const ITEMS = {
    gem: { key: 'magenta', size: 220, p: 'A floating bumper crystal: a large brilliant-cut golden topaz gemstone held in an ornate gold filigree setting with four small prongs, radiant warm light bursting from inside, tiny sparkles on its facets. Seen from the front, symmetrical, roughly round overall shape.' },
    shield: { key: 'green', size: 220, p: 'A small floating round magic guard disc: a polished dark steel buckler with a glowing violet rune gem in the center and a sharp gold rim with four blade-like points. Seen from the front, symmetrical, round overall shape.' },
    orb: { key: 'magenta', size: 220, p: 'A power-up orb: a glass sphere full of swirling emerald and gold energy, held by a thin ornate gold ring with tiny wings, bright light at its core. Seen from the front, round.' },
    portal: { key: 'green', size: 260, p: 'A magic warp gate seen from directly above: a round swirling vortex of deep violet and blue starlight spiraling into a dark center, surrounded by a carved stone-and-gold ring with glowing runes. Perfectly round.' },
    ice: { key: 'magenta', size: 220, p: 'A breakable block of ice: a chunky hexagonal pale-blue ice crystal with sharp facets, frosty white edges, a cold inner glow and a few thin cracks. Seen from the front, roughly round overall shape.' },
    weak: { key: 'green', size: 200, p: 'A weak-point marker emblem: a glowing red-orange cracked core jewel at the center of a golden crosshair ring with four inward-pointing arrowheads, fiery light leaking from the cracks. Seen from the front, round, symmetrical.' },
    ring: { key: 'green', size: 300, p: 'An ornate circular character frame: a thick polished gold ring with engraved laurel and small gems at the four compass points. The ring is empty: the large round hole in its center shows the same flat green as the background. Seen from the front, perfectly round, symmetrical.' },
    pin: { key: 'green', size: 300, p: 'A bowling-pin-shaped crystal totem: a tall slender obelisk of white marble and gold with a rounded head, a narrow neck and a wider belly, a small glowing blue rune gem on its belly and gold bands around its neck. Standing upright, seen from the front, symmetrical.' },
    table: { full: [1024, 1536], q: 'high', p: 'Top-down orthographic view, looking straight down, of an ornate fantasy game table that fills the whole image edge to edge in portrait orientation. A flat, empty playing surface of deep emerald-green felt with a very subtle woven texture and a faint golden magic-circle inlay in the center, surrounded on all four sides by a straight rail border of uniform thickness (about 7 percent of the image width) made of carved dark walnut wood with gold filigree corners and small inset gems. No pockets, no holes, no balls, no objects on the felt, no perspective, no text.' },
    lane: { full: [1024, 1536], q: 'high', p: 'Top-down orthographic view, looking straight down, of a long fantasy bowling lane floor that fills the whole image edge to edge in portrait orientation, running from the bottom of the image to the top. Polished pale golden wood planks running lengthwise, glossy reflections, thin inlaid lines of glowing blue runes along the lane, a row of small golden arrow inlays about one third of the way up, and a narrow dark stone gutter with a gold edge along the left and right sides (each about 6 percent of the image width). Completely empty: no ball, no pins, no objects, no perspective, no text.' },
    hall: { full: [1024, 1536], q: 'medium', p: 'Background painting for a mobile fantasy RPG mini-game, portrait orientation: the inside of a grand moonlit crystal cathedral hall seen from the floor looking toward a tall glowing arched gate at the far end in the upper third of the image, rows of pillars and floating lanterns on both sides, deep blue and violet tones with warm gold lights, misty and atmospheric. The lower two thirds of the image is a dark, empty, simple floor area with nothing on it. No characters, no text.' },
    sheet: { full: [1024, 1536], q: 'high', p: 'Top-down orthographic view, looking straight down, of a frozen sacred lake arena that fills the whole image edge to edge in portrait orientation. Smooth pale blue ice with soft skate-like swirls, faint cracks and frost, a thin border of snowy rocks and small glowing blue lanterns along all four edges (about 5 percent of the image width). The ice surface is completely empty: no circles, no targets, no objects, no characters, no perspective, no text.' },
    board: { full: [1024, 1536], q: 'high', p: 'Top-down orthographic view, looking straight down, of a luxurious fantasy duel board for a premium mobile monster-collecting RPG, filling the whole image edge to edge in portrait orientation. The flat playing surface is deep midnight-blue polished stone with a subtle starry sheen and a large, elegant, softly glowing golden magic circle inlaid in the center (thin gold lines, runes, a star). It is surrounded on all four sides by a straight raised rail border of uniform thickness (about 7 percent of the image width) made of dark lacquered wood with rich gold filigree, engraved laurels and small sapphire and ruby gems, with ornate gold corner pieces. Soft warm rim light, painterly Japanese anime game illustration, highly polished, rich and expensive looking. No holes, no pockets, no balls, no characters, no objects on the surface, no perspective, no text.' },
    pocket: { key: 'magenta', size: 240, p: 'A goal socket for a fantasy board game seen from directly above: a thick round ornate golden ring with engraved laurel and four small sapphire gems, and inside the ring a calm, softly glowing well of warm golden-white light with a few tiny rising sparkles, like a sacred light well. Not a vortex, no swirl, no spiral, no black hole. Perfectly round, symmetrical.' },
    circle: { key: 'black', size: 640, p: 'A large intricate glowing magic summoning circle seen from directly above, made only of thin luminous white-gold lines: concentric rings, runes, a twelve-pointed star and small orbiting sigils. Flat line art glowing on black, perfectly round, symmetrical, no object in the middle.' },
};

async function cutKey(buf, k) {
    const KEYS = { green: [0, 255, 0], magenta: [255, 0, 255] };
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const [kr, kg, kb] = KEYS[k];
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], d = Math.sqrt((r - kr) ** 2 + (g - kg) ** 2 + (b - kb) ** 2);
        const a = d < 90 ? 0 : d > 170 ? 255 : Math.round(((d - 90) / 80) * 255);
        data[i + 3] = a;
        if (a < 255 && a > 0) { if (k === 'green') data[i + 1] = Math.min(g, Math.max(r, b)); else { data[i] = Math.min(r, g + 80); data[i + 2] = Math.min(b, g + 80); } }
    }
    return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

if (process.argv.includes('--gen')) {
    const only = arg('--only')?.split(','), jobs = [];
    for (const [name, it] of Object.entries(ITEMS)) { if (only && !only.includes(name)) continue; for (let v = 1; v <= 3; v++) if (!fs.existsSync(`${RAW}/${name}-${v}.png`)) jobs.push({ name, it, v }); }
    console.log(`${jobs.length}枚 描く(見込み 約${(jobs.length * 0.07).toFixed(2)}ドル)`);
    await Promise.all(Array.from({ length: 6 }, async () => {
        while (jobs.length) {
            const j = jobs.shift();
            try {
                const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(j.it.full ? { model: 'gpt-image-2', prompt: j.it.p, size: '1024x1536', quality: j.it.q, n: 1 } : { model: 'gpt-image-2', prompt: `${STYLE} ${j.it.p} ${BG[j.it.key]}`, size: '1024x1024', quality: 'medium', n: 1 }) });
                const d = await r.json(), b64 = d.data?.[0]?.b64_json;
                if (!b64) throw new Error(JSON.stringify(d).slice(0, 300));
                fs.writeFileSync(`${RAW}/${j.name}-${j.v}.png`, Buffer.from(b64, 'base64')); console.log('ok', j.name, j.v);
            } catch (e) { console.log('NG', j.name, j.v, e.message); }
        }
    }));
    // 見比べ用の一覧(暗い地に3案ずつ)
    const names = Object.keys(ITEMS).filter(n => fs.existsSync(`${RAW}/${n}-1.png`) && (!only || only.includes(n))), cell = 256, tiles = [];
    for (let y = 0; y < names.length; y++) for (let v = 1; v <= 3; v++) {
        const f = `${RAW}/${names[y]}-${v}.png`; if (!fs.existsSync(f)) continue; const it = ITEMS[names[y]];
        const buf = it.key === 'black' || it.full ? await sharp(f).png().toBuffer() : await cutKey(await sharp(f).png().toBuffer(), it.key);
        tiles.push({ input: await sharp(buf).resize(cell, cell, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: (v - 1) * cell, top: y * cell });
    }
    await sharp({ create: { width: cell * 3, height: cell * names.length, channels: 4, background: { r: 34, g: 30, b: 48, alpha: 1 } } }).composite(tiles).png().toFile(`${RAW}/sheet.png`);
    console.log('一覧', `${RAW}/sheet.png`, names.join(','));
}
const pick = arg('--pick');
if (pick) for (const kv of pick.split(',')) {
    const [name, v] = kv.split('='), it = ITEMS[name], f = `${RAW}/${name}-${v}.png`;
    if (!it || !fs.existsSync(f)) { console.log('無い', kv); continue; }
    if (it.full) { await sharp(f).resize(it.full[0] * .75, it.full[1] * .75).webp({ quality: 84 }).toFile(`${OUT}/${name}.webp`); console.log('置いた', `${OUT}/${name}.webp`); continue; }
    const buf = it.key === 'black' ? await sharp(f).png().toBuffer() : await sharp(await cutKey(await sharp(f).png().toBuffer(), it.key)).trim({ threshold: 8 }).png().toBuffer();
    await sharp(buf).resize(it.size, it.size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90, alphaQuality: 95 }).toFile(`${OUT}/${name}.webp`);
    console.log('置いた', `${OUT}/${name}.webp`);
}
