#!/usr/bin/env node
// ガチャ(叡智の祭壇)の絵を作る。台本 claudedocs/slot-deluxe-script.md 10章(iwasaki)
//   node scripts/gacha-art-generate.mjs              無いものだけ作る
//   node scripts/gacha-art-generate.mjs --redo egg-1  作り直す(カンマ区切り)
// 卵は egg-1(白)を先に作り、ほかの5色は egg-1 を元に色だけ変えて作る(形と飾りをそろえるため)
// 出力: public/gacha/*.webp。生の絵は output/gacha-art/。鍵は .env.local の OPENAI_API_KEY(無ければ iwasaki 側)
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
const MODEL = arg('--model') || 'gpt-image-2.6-sunburst';
const OUT = path.join(ROOT, 'public/gacha'), RAW = path.join(ROOT, 'output/gacha-art');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true });
for (const k of (arg('--redo') || '').split(',').filter(Boolean)) { fs.rmSync(path.join(OUT, `${k}.webp`), { force: true }); fs.rmSync(path.join(RAW, `${k}.png`), { force: true }); }

const ISO = 'Isolated on a fully transparent background. No ground shadow, no frame, no text, no letters, no watermark.';
const EGG = 'A single large ornate monster egg for a premium fantasy mobile game, rendered as a polished 3D game asset. Classic egg shape, slightly taller than wide, standing upright, front view, perfectly centered, filling about 85% of the frame height. Around its middle runs a wide band of engraved polished gold filigree with a faceted diamond-shaped gem socket at the front center. Thin delicate gold vine engravings curl up from the band toward the top. Glossy surface with soft specular highlights and a gentle inner glow.';
const COLOR = {
    'egg-1': 'The shell is lustrous pearl white with a faint opal sheen. The gem is clear crystal.',
    'egg-2': 'The shell is deep glossy sapphire blue with lighter blue highlights. The gem is bright blue.',
    'egg-3': 'The shell is deep glossy emerald green with lighter green highlights. The gem is bright green.',
    'egg-4': 'The shell is deep glossy ruby red with lighter red highlights. The gem is bright red.',
    'egg-5': 'The shell is radiant polished gold, brighter and richer than the band, with warm amber highlights. The gem is a glowing golden topaz.',
    'egg-6': 'The shell is iridescent holographic rainbow pearl: shifting red, orange, yellow, green, blue and violet bands that melt into each other, with white sparkles. The gem is a brilliant prism diamond.',
};
const ART = {
    'egg-1': { size: '1024x1536', prompt: `${EGG} ${COLOR['egg-1']} ${ISO}` },
    altar: { size: '1536x1024', prompt: 'A round ceremonial altar pedestal for a premium fantasy mobile game, rendered as a polished 3D game asset, seen from slightly above at a low angle. A short wide drum of dark carved stone with an inlaid polished gold rim and engraved gold runic patterns (abstract shapes, no letters) around its side. Its flat top is a shallow round dish of dark glass with a faint gold glow, ready for an egg to stand on. Centered, filling about 90% of the frame width. ' + ISO },
    sky: { size: '1024x1536', prompt: 'Background art for a premium fantasy mobile game: the inside of an ancient sacred shrine at night, seen from the front. Tall dark stone columns on the left and right edges, an open arch in the back showing a deep indigo night sky full of stars and a soft violet nebula. Faint floating golden dust motes. A beam of soft pale light falls from above onto an empty space in the center of the floor. The center of the picture is calm and empty so a game object can be placed there. Deep indigo, violet and midnight blue palette with small warm gold accents. Painterly, cinematic, high detail, no characters, no text.', bg: 'opaque', ext: 'jpeg' },
    stone: { size: '1024x1024', prompt: 'One single magic crystal gem icon for a premium fantasy mobile game currency, rendered as a polished 3D game icon: a faceted elongated octahedral crystal of clear sky-blue sapphire with a bright inner white glow, sharp specular highlights on its facets, and a thin gold filigree cap at its base. Front view, perfectly centered, filling about 80% of the frame. ' + ISO },
    plate: { size: '1536x1024', prompt: 'An empty ornate horizontal name plate banner for a premium fantasy mobile game, rendered as a polished 3D game asset, front view, perfectly centered, filling about 95% of the frame width. A wide flat dark midnight-indigo enamel panel with pointed ends, framed by an engraved polished gold border with small gold filigree flourishes at both ends and a tiny diamond gem at the top center. The panel is completely empty so a name can be written on it. ' + ISO },
    card: { size: '1024x1536', prompt: 'The back side of a premium fantasy trading card, front view, perfectly flat and centered, filling the whole frame. A dark midnight-indigo lacquer surface with an ornate engraved polished gold border, gold filigree corner ornaments, and a fine diagonal gold lattice pattern. In the exact center sits an empty round gold gem socket with a dark interior (no gem). Glossy surface, soft highlights. No text, no letters, no logo.', bg: 'opaque' },
};

async function call(url, body, isForm) {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, ...(isForm ? {} : { 'Content-Type': 'application/json' }) }, body });
    const j = await r.json();
    const b64 = j.data?.[0]?.b64_json;
    if (!b64) throw new Error(JSON.stringify(j).slice(0, 300));
    return Buffer.from(b64, 'base64');
}
async function raw(key) {
    const out = path.join(RAW, `${key}.png`);
    if (fs.existsSync(out)) return out;
    let buf;
    if (key.startsWith('egg-') && key !== 'egg-1') {
        // egg-1 を元に、形・飾り・向きはそのままで色だけ変える
        const fd = new FormData();
        fd.append('model', MODEL);
        fd.append('image', new Blob([fs.readFileSync(path.join(RAW, 'egg-1.png'))], { type: 'image/png' }), 'egg-1.png');
        fd.append('prompt', `Keep this exact egg: the same shape, size, position, gold band, gem socket, vine engravings, lighting and transparent background. Change only the colors. ${COLOR[key]} Keep the gold band and engravings gold.`);
        fd.append('size', '1024x1536'); fd.append('quality', arg('--quality') || 'high'); fd.append('background', 'transparent'); fd.append('output_format', 'png');
        buf = await call('https://api.openai.com/v1/images/edits', fd, true);
    } else {
        const a = ART[key];
        buf = await call('https://api.openai.com/v1/images/generations', JSON.stringify({ model: MODEL, prompt: a.prompt, size: a.size, quality: arg('--quality') || 'high', background: a.bg || 'transparent', output_format: 'png', n: 1 }));
    }
    fs.writeFileSync(out, buf);
    return out;
}
async function make(key) {
    const src = await raw(key);
    const dst = path.join(OUT, `${key}.webp`);
    if (key === 'sky') { await sharp(src).resize(900, 1350, { fit: 'cover' }).webp({ quality: 78 }).toFile(dst); return; }
    if (key === 'card') { await sharp(src).resize(300, 420, { fit: 'cover' }).webp({ quality: 85 }).toFile(dst); return; }
    // 透明の余白を切って大きさをそろえる
    const cut = await sharp(src).trim({ threshold: 10 }).toBuffer();
    const box = key === 'altar' ? [720, 360] : key === 'plate' ? [720, 240] : key === 'stone' ? [128, 128] : [400, 512];
    await sharp(cut).resize(box[0], box[1], { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90, alphaQuality: 100 }).toFile(dst);
}

const all = ['egg-1', 'altar', 'sky', 'card', 'stone', 'plate', 'egg-2', 'egg-3', 'egg-4', 'egg-5', 'egg-6'];
const todo = all.filter(k => !fs.existsSync(path.join(OUT, `${k}.webp`)));
console.log(`作る: ${todo.join(' ') || '(無し)'}`);
const first = todo.filter(k => !k.startsWith('egg-') || k === 'egg-1');
const later = todo.filter(k => k.startsWith('egg-') && k !== 'egg-1');
const run = async k => { try { await make(k); console.log('OK ', k); } catch (e) { console.log('NG ', k, e.message); } };
await Promise.all(first.map(run));
if (fs.existsSync(path.join(RAW, 'egg-1.png'))) await Promise.all(later.map(run));
