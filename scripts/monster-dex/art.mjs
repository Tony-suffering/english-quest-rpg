#!/usr/bin/env node
// 図鑑(src/data/monster-dex.json)で art が null の子の絵を描く → public/monster/<id>.webp
// 1系統 = 1枚に段を並べて描き(色と形をそろえるため)、切り分ける。1段だけの子は3体ずつ1枚。伝説・幻は1体1枚。
// 元の絵は scripts/monster-dex/raw に残す(リポに入れない)。有るファイルは描き直さない。お金がかかる(1枚 約0.07ドル、伝説は high で約0.2ドル)。
//   node scripts/monster-dex/art.mjs [--dry] [--only j01,j02] [--limit 3]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
for (const l of fs.readFileSync('C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
}
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const DRY = process.argv.includes('--dry');
const ONLY = arg('--only')?.split(',');
const LIMIT = Number(arg('--limit') || 9999);
const RAW = path.join(HERE, 'raw');
const OUT = path.join(ROOT, 'public', 'monster');
fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });

const dex = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'monster-dex.json'), 'utf8'));
const todo = dex.mons.filter(m => !m.art);

const KEYS = { green: [0, 255, 0], magenta: [255, 0, 255] };
const bg = (k) => `The background is one perfectly flat solid pure ${k === 'green' ? 'green (#00FF00)' : 'magenta (#FF00FF)'} color with no gradient, no texture and no shadow, like a chroma key screen. The creatures themselves contain no ${k} color.`;
const keyOf = (ms) => ms.some(m => m.type === 'grass' || /moss|leaf|lily|sapling|twig|green/.test(m.brief)) && !ms.some(m => ['poison', 'dark', 'spirit'].includes(m.type)) ? 'magenta' : 'green';
const STYLE = 'Original creature design for a modern premium mobile monster-collecting RPG. Polished Japanese anime game illustration, clean confident line art, rich cel shading with soft gradients, vivid saturated colors, appealing and expressive, full body, three-quarter view facing right. Every creature must be a completely original design that does not resemble any character from any existing game, anime or franchise (not Pokemon, not Digimon, not Yo-kai Watch, not Dragon Quest). No text, no letters, no watermark, no frame, no ground, no shadow on the floor.';
const POS = ['LEFT', 'MIDDLE', 'RIGHT'];

/** 仕事の束: 系統ごと / 1段の子は3体ずつ / 伝説は1体ずつ */
const jobs = [];
const lines = new Map();
for (const m of todo) {
    if (m.rarity === 'legend' || m.rarity === 'myth') jobs.push({ ms: [m], kind: 'legend' });
    else if (m.stages === 1) continue;
    else { if (!lines.has(m.line)) lines.set(m.line, []); lines.get(m.line).push(m); }
}
for (const ms of lines.values()) jobs.push({ ms, kind: ms.length === 1 ? 'one' : 'line' });
const singles = todo.filter(m => m.stages === 1 && m.rarity !== 'legend' && m.rarity !== 'myth');
for (let i = 0; i < singles.length; i += 3) jobs.push({ ms: singles.slice(i, i + 3), kind: 'group' });
jobs.forEach((j, i) => { j.id = `j${String(i + 1).padStart(2, '0')}`; });

function prompt(j) {
    const t = (m) => dex.types[m.type].ja;
    if (j.kind === 'legend') return `${STYLE} A single legendary creature, centered, imposing and awe-inspiring, highly detailed, filling most of the image: ${j.ms[0].brief}. Its element is ${j.ms[0].type}.`;
    if (j.kind === 'one') return `${STYLE} A single creature, centered: ${j.ms[0].brief}. Element: ${j.ms[0].type}. It is the first, smallest and cutest stage of its evolution line.`;
    if (j.kind === 'line') {
        const n = j.ms.length;
        const parts = j.ms.map((m, k) => `${POS[n === 2 ? k * 2 : k]}: ${k === 0 ? 'the baby form, small and cute' : k === n - 1 ? 'the final form, clearly larger, stronger and more detailed' : 'the adolescent form'}, ${m.brief}.`).join(' ');
        return `${STYLE} One wide image showing the ${n === 2 ? 'TWO' : 'THREE'} evolution stages of the SAME ${j.ms[0].type}-element creature line, arranged left to right with generous empty space between them, each fully inside its own ${n === 2 ? 'half' : 'third'} of the image and not touching or overlapping the others: ${parts} All share the same color palette and signature features so they are clearly one family.`;
    }
    const parts = j.ms.map((m, k) => `${POS[j.ms.length === 2 ? k * 2 : k]}: ${m.brief} (${m.type} element).`).join(' ');
    return `${STYLE} One wide image showing ${j.ms.length} DIFFERENT unrelated creatures arranged left to right with generous empty space between them, each fully inside its own section of the image and not touching the others, each with its own distinct color palette: ${parts}`;
}

async function cutKey(buf, k) {
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const [kr, kg, kb] = KEYS[k];
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const d = Math.sqrt((r - kr) ** 2 + (g - kg) ** 2 + (b - kb) ** 2);
        const a = d < 90 ? 0 : d > 170 ? 255 : Math.round(((d - 90) / 80) * 255);
        data[i + 3] = a;
        if (a < 255 && a > 0) {   // ふちに残る地の色を落とす
            if (k === 'green') data[i + 1] = Math.min(g, Math.max(r, b));
            else { data[i] = Math.min(r, g + 80); data[i + 2] = Math.min(b, g + 80); }
        }
    }
    return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

/** 横に並んだ n 体を、絵のある列のかたまりで切り分ける */
async function split(cut, n, id) {
    const { data, info } = await sharp(cut).raw().toBuffer({ resolveWithObject: true });
    const filled = [], dens = [];
    for (let x = 0; x < info.width; x++) { let c = 0; for (let y = 0; y < info.height; y++) if (data[(y * info.width + x) * 4 + 3] > 40) c++; filled.push(c > 2); dens.push(c); }
    let runs = []; let st = -1;
    for (let x = 0; x <= info.width; x++) { if (filled[x] && st < 0) st = x; if (!filled[x] && st >= 0) { runs.push([st, x]); st = -1; } }
    runs = runs.filter(r => r[1] - r[0] > 6);
    while (runs.length > n) {   // 離れた炎や羽を、いちばん近い隣へつなぐ
        let bi = 0, bg2 = Infinity;
        for (let k = 0; k < runs.length - 1; k++) { const g = runs[k + 1][0] - runs[k][1]; if (g < bg2) { bg2 = g; bi = k; } }
        runs.splice(bi, 2, [runs[bi][0], runs[bi + 1][1]]);
    }
    while (runs.length < n && runs.length > 0) {   // くっついた2体: いちばん幅の広いかたまりを、中ほどのいちばん細い所で切る
        let wi = 0; runs.forEach((r, k) => { if (r[1] - r[0] > runs[wi][1] - runs[wi][0]) wi = k; });
        const [x0, x1] = runs[wi]; let c = -1, best = Infinity;
        for (let x = Math.round(x0 + (x1 - x0) * 0.2); x < x0 + (x1 - x0) * 0.8; x++) if (dens[x] < best) { best = dens[x]; c = x; }
        if (c < 0) break;
        runs.splice(wi, 1, [x0, c], [c, x1]);
    }
    if (runs.length !== n) throw new Error(`${id}: ${n}体に分けられない (${runs.length})`);
    return Promise.all(runs.map(r => sharp(cut).extract({ left: r[0], top: 0, width: r[1] - r[0], height: info.height }).png().toBuffer()));
}

const save = (buf, m) => sharp(buf).trim({ threshold: 8 }).resize({ width: 512, height: 512, fit: 'inside', withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 95 }).toFile(path.join(OUT, `${m.id}.webp`));

let spent = 0, done = 0;
async function run(j) {
    const raw = path.join(RAW, `${j.id}-${j.ms.map(m => m.id).join('-')}.png`);
    const key = keyOf(j.ms);
    if (!fs.existsSync(raw)) {
        const legend = j.kind === 'legend';
        const body = { model: 'gpt-image-2', prompt: `${prompt(j)} ${bg(key)}`, size: legend || j.kind === 'one' ? '1024x1024' : '1536x1024', quality: legend ? 'high' : 'medium', n: 1 };
        const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const d = await r.json();
        const b64 = d.data?.[0]?.b64_json;
        if (!b64) throw new Error(`${j.id}: ${JSON.stringify(d).slice(0, 300)}`);
        fs.writeFileSync(raw, Buffer.from(b64, 'base64'));
        spent += legend ? 0.2 : 0.07;
    }
    const cut = await cutKey(await sharp(raw).png().toBuffer(), key);
    const parts = j.ms.length === 1 ? [cut] : await split(cut, j.ms.length, j.id);
    for (let k = 0; k < parts.length; k++) await save(parts[k], j.ms[k]);
    done++;
    console.log(`${j.id} ${j.kind} ${j.ms.map(m => `${m.id}${m.name}`).join(' ')} ok`);
}

const pick = jobs.filter(j => !ONLY || ONLY.includes(j.id)).slice(0, LIMIT);
if (DRY) {
    for (const j of pick) console.log(j.id, j.kind, j.ms.map(m => `${m.id}${m.name}`).join(' '));
    const legend = pick.filter(j => j.kind === 'legend').length;
    console.log(`${pick.length}枚 / 絵 ${pick.reduce((a, j) => a + j.ms.length, 0)}体 / 見込み 約${(legend * 0.2 + (pick.length - legend) * 0.07).toFixed(2)}ドル`);
    process.exit(0);
}
// 4本ずつ並べて描く
const q = [...pick];
await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) { const j = q.shift(); try { await run(j); } catch (e) { console.log('NG', e.message); } } }));
console.log(`${done}/${pick.length}枚 / 使った見込み 約${spent.toFixed(2)}ドル`);
