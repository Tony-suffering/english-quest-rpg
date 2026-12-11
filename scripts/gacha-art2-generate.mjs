#!/usr/bin/env node
// 名呼びの祭壇(ガチャ 2版め)の絵を作る
//   node scripts/gacha-art2-generate.mjs               無いものだけ作る
//   node scripts/gacha-art2-generate.mjs --redo frame-1 作り直す(カンマ区切り)
// 札の枠は frame-5(金)を先に作り、ほかの5種は frame-5 を元に色と石だけ変える(形をそろえるため)
// 祭壇の背景は土地ごとに1枚(物語の場所: 森の奥の祠 / 名送りの舟着き場 / 鐘の間 / 峠の祠 / 言葉の塔)
// 出力: public/gacha/v2/*.webp と src/components/gacha/v2/frames.json(枠の内側の窓の位置)。生の絵は output/gacha-art2/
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
const OUT = path.join(ROOT, 'public/gacha/v2'), RAW = path.join(ROOT, 'output/gacha-art2');
const META = path.join(ROOT, 'src/components/gacha/v2/frames.json');
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(path.dirname(META), { recursive: true });
for (const k of (arg('--redo') || '').split(',').filter(Boolean)) { fs.rmSync(path.join(OUT, `${k}.webp`), { force: true }); fs.rmSync(path.join(RAW, `${k}.png`), { force: true }); }

const FRAME = 'An ornate empty card frame for a premium fantasy collectible card game, rendered as a polished 3D game asset, front view, perfectly flat, perfectly symmetrical, filling the whole image edge to edge with rounded outer corners. It is ONLY a border: a thick sculpted metal rim that runs around all four edges, about one tenth of the image width thick, with heavier filigree ornaments at the four corners, a small faceted gem set in the middle of the top edge and a small crest in the middle of the bottom edge. The entire interior of the frame is a single large rectangular hole that is completely empty and fully transparent, so artwork can be placed behind it. No inner panels, no divider bar, no text, no letters, no numbers, no watermark. The area outside the rounded outer corners is fully transparent.';
const METAL = {
    'frame-1': 'The metal is weathered dark bronze and carved grey stone, plain and modest, with only small simple corner ornaments. The top gem is a dull pearl-white stone.',
    'frame-2': 'The metal is polished silver with cool blue steel inlays, with clean wave-like engravings. The top gem is a bright sapphire.',
    'frame-3': 'The metal is polished white gold with deep amethyst-violet enamel inlays and crescent-moon-like engravings. The top gem is a bright violet amethyst.',
    'frame-4': 'The metal is dark burnished gold with deep crimson enamel inlays and flame-like engravings, more ornate than a plain frame. The top gem is a glowing ruby.',
    'frame-5': 'The metal is radiant polished gold with rich baroque filigree, tiny diamonds along the rim and elegant curling corner ornaments. The top gem is a glowing golden topaz with a small sunburst behind it.',
    'frame-6': 'The metal is luminous white platinum and iridescent rainbow crystal: the rim shimmers with shifting holographic red, orange, yellow, green, blue and violet reflections, with delicate feathered wing ornaments at the top corners and star-shaped diamonds. The top gem is a brilliant prism diamond with a starburst behind it.',
};
const BG = 'Background art for a premium fantasy mobile game, wide cinematic painting, high detail, painterly, night scene with deep indigo, violet and midnight-blue palette and small warm gold accents. In the exact center of the picture, on the ground, stands a low round stone altar dais (empty, nothing on it), lit by a soft pale beam of light from above. The center column of the picture above the dais is calm, dark and uncluttered so a game object can float there. Faint floating golden dust motes. No characters, no creatures, no text, no letters.';
const PLACE = {
    'bg-500': 'The place is a small mossy shrine deep in an ancient forest: huge old trees and hanging vines frame the left and right, stone lanterns with warm candle light, thick moss and ferns, fireflies, a gap in the canopy showing stars.',
    'bg-600': 'The place is a wooden pier at a harbor town at night: on the left and right, small empty ceremonial wooden boats with paper lanterns float on calm dark water, ropes and mooring posts, distant harbor lights, a huge starry sky and a low moon reflected on the sea.',
    'bg-700': 'The place is the bell chamber at the top of a great clock tower: giant brass gears and stopped clock faces on the left and right walls, a huge bronze bell hanging high in the shadows, tall open arches showing the night sky and the town lights far below.',
    'bg-800': 'The place is a snowy mountain pass at night: snow-covered rocks and frozen pine trees on the left and right, a small stone shrine gate half buried in snow, gently falling snow, a green and violet aurora across the dark starry sky. The scene is dark and moody like deep night, the snow is blue-grey in shadow, not bright.',
    'bg-900': 'The place is the inside of a tall round stone tower library in a royal castle: on the left and right, towering shelves stacked to the unseen ceiling with countless small white paper cards and scrolls, hanging brass lanterns, a narrow window showing the night sky.',
};
const ART = {
    ...Object.fromEntries(Object.keys(PLACE).map(k => [k, { size: '1536x1024', bg: 'opaque', prompt: `${BG} ${PLACE[k]}` }])),
    'frame-5': { size: '1024x1536', bg: 'transparent', prompt: `${FRAME} ${METAL['frame-5']}` },
    // 光のかたまり(加算で重ねる)。黒地に描かせて、明るさをそのまま使う
    flare: { size: '1024x1024', bg: 'opaque', prompt: 'A single brilliant anamorphic lens flare star burst on a pure black background: a blinding white-hot core in the exact center, eight long thin sharp light streaks radiating outward, a soft round halo and a faint thin ring around it. Pure white and very pale gold light only. Perfectly centered and symmetrical. Photographic optical flare, no objects, no text.' },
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
    if (key.startsWith('frame-') && key !== 'frame-5') {
        const fd = new FormData();
        fd.append('model', MODEL);
        fd.append('image', new Blob([fs.readFileSync(path.join(RAW, 'frame-5.png'))], { type: 'image/png' }), 'frame-5.png');
        fd.append('prompt', `Keep this exact card frame: the same outer shape, size, position, rim thickness, and the same completely empty transparent interior and transparent outside. Change only the material, colors, gem and the style of the ornaments. ${METAL[key]} It must stay only a border with a fully transparent hole inside. No text.`);
        fd.append('size', '1024x1536'); fd.append('quality', arg('--quality') || 'high'); fd.append('background', 'transparent'); fd.append('output_format', 'png');
        buf = await call('https://api.openai.com/v1/images/edits', fd, true);
    } else {
        const a = ART[key];
        buf = await call('https://api.openai.com/v1/images/generations', JSON.stringify({ model: MODEL, prompt: a.prompt, size: a.size, quality: arg('--quality') || 'high', background: a.bg, output_format: 'png', n: 1 }));
    }
    fs.writeFileSync(out, buf);
    return out;
}
/** 枠の内側の透明な窓の位置(0〜1)。真ん中から上下左右へ、透明でなくなる所まで歩く */
async function windowOf(file) {
    const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const { width: W, height: H } = info, A = (x, y) => data[(y * W + x) * 4 + 3];
    const cx = W >> 1, cy = H >> 1;
    const walk = (dx, dy) => { let x = cx, y = cy, n = 0; while (x > 0 && x < W - 1 && y > 0 && y < H - 1 && A(x, y) < 40) { x += dx; y += dy; n++; } return n; };
    // 3本ずつ歩いて、いちばん短いもの(飾りが内側に張り出している所を避ける)
    const min3 = (dx, dy) => { let best = 1e9; for (const o of [-.18, 0, .18]) { let x = Math.round(cx + (dy ? o * W : 0)), y = Math.round(cy + (dx ? o * H : 0)), n = 0; while (x > 0 && x < W - 1 && y > 0 && y < H - 1 && A(x, y) < 40) { x += dx; y += dy; n++; } best = Math.min(best, n); } return best; };
    void walk;
    const l = cx - min3(-1, 0), r = cx + min3(1, 0), t = cy - min3(0, -1), b = cy + min3(0, 1);
    return { open: A(cx, cy) < 40, l: +(l / W).toFixed(4), r: +(1 - r / W).toFixed(4), t: +(t / H).toFixed(4), b: +(1 - b / H).toFixed(4) };
}
async function make(key) {
    const src = await raw(key);
    const dst = path.join(OUT, `${key}.webp`);
    if (key.startsWith('bg-')) { await sharp(src).resize(1500, 1000, { fit: 'cover' }).webp({ quality: 80 }).toFile(dst); return; }
    if (key === 'flare') { await sharp(src).resize(640, 640).webp({ quality: 82 }).toFile(dst); return; }
    // 枠: 外側の透明の余白を切って 2:3 にそろえる
    const cut = await sharp(src).trim({ threshold: 10 }).toBuffer();
    await sharp(cut).resize(600, 900, { fit: 'fill' }).webp({ quality: 92, alphaQuality: 100 }).toFile(dst);
    const meta = fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')) : {};
    meta[key] = await windowOf(await sharp(dst).png().toBuffer());
    fs.writeFileSync(META, JSON.stringify(meta, null, 2) + '\n');
}

const all = [...Object.keys(PLACE), 'flare', 'frame-5', 'frame-1', 'frame-2', 'frame-3', 'frame-4', 'frame-6'];
const only = (arg('--only') || '').split(',').filter(Boolean);
const todo = all.filter(k => !fs.existsSync(path.join(OUT, `${k}.webp`)) && (!only.length || only.includes(k)));
console.log(`作る: ${todo.join(' ') || '(無し)'}`);
const first = todo.filter(k => !k.startsWith('frame-') || k === 'frame-5');
const later = todo.filter(k => k.startsWith('frame-') && k !== 'frame-5');
const run = async k => { try { await make(k); console.log('OK ', k); } catch (e) { console.log('NG ', k, e.message); } };
await Promise.all(first.map(run));
if (fs.existsSync(path.join(RAW, 'frame-5.png'))) await Promise.all(later.map(run));
