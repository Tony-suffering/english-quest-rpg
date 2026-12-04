#!/usr/bin/env node
// 「その人専用のアプリ」の絵と声を作る。中身は src/data/english/mine/<slug>.json(人が書いたもの)。
//
//   node scripts/mine-generate.mjs --slug taisho --env <.env.local の場所> --dry
//   node scripts/mine-generate.mjs --slug taisho --env <.env.local の場所>            有るものは飛ばす
//   オプション: --redo t03,g02,hero   --quality low|medium   --parallel 4
//
// 絵は public/mine/<slug>/art/<id>.webp と hero.webp、声は public/mine/<slug>/voice/<id>.mp3。
// 鍵は OPENAI_API_KEY。お金がかかる(絵 low で1枚 約$0.046 が目安)。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = name => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
const has = name => process.argv.includes(name);
const envFile = arg('--env') || path.join(ROOT, '.env.local');
for (const l of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
}
const SLUG = arg('--slug');
if (!SLUG) { console.error('--slug が要る'); process.exit(1); }
const QUALITY = arg('--quality') || 'low';
const PARALLEL = Math.max(1, Math.min(Number(arg('--parallel')) || 4, 8));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, `src/data/english/mine/${SLUG}.json`), 'utf8'));
const OUT = path.join(ROOT, 'public/mine', SLUG);
const ART = path.join(OUT, 'art'), VOICE = path.join(OUT, 'voice');
fs.mkdirSync(ART, { recursive: true });
fs.mkdirSync(VOICE, { recursive: true });

for (const id of (arg('--redo') || '').split(',').filter(Boolean)) {
    fs.rmSync(path.join(ART, `${id}.webp`), { force: true });
    fs.rmSync(path.join(VOICE, `${id}.mp3`), { force: true });
}

const artJobs = [
    ...data.cards.map(c => ({ id: c.id, scene: c.scene, size: '1024x1536', width: 768 })),
    { id: 'hero', scene: data.hero.scene, size: data.hero.size, width: 1536, wide: true },
].filter(j => !fs.existsSync(path.join(ART, `${j.id}.webp`)));
const voiceJobs = [
    ...data.cards.map(c => ({ id: c.id, input: c.line, voice: data.voice.voice, who: data.voice.who, direction: data.voice.direction })),
    ...data.guests.map(g => ({ id: g.id, input: g.says, voice: g.voice, who: g.who, direction: 'Natural, friendly, the way a real customer talks at a restaurant counter. Normal conversational speed.' })),
].filter(j => !fs.existsSync(path.join(VOICE, `${j.id}.mp3`)));
const price = { low: 0.046, medium: 0.18, high: 0.7 }[QUALITY] || 0.046;
console.log(`${SLUG}: 絵 ${artJobs.length} 枚(目安 $${(artJobs.length * price).toFixed(2)})、声 ${voiceJobs.length} 本。出力先 ${OUT}`);
if (has('--dry')) process.exit(0);
if (!process.env.OPENAI_API_KEY) { console.error('OPENAI_API_KEY が無い'); process.exit(1); }

async function art(j) {
    const layout = j.wide
        ? 'Horizontal. The left third is calmer, with open space.'
        : 'Vertical. The main subject is large and in the upper two thirds; the bottom third is calmer.';
    const prompt = `Illustration. Art style: ${data.style.prompt}. ${layout} Scene: ${j.scene} All people are original, unnamed characters. No text, no letters, no numbers, no signature seals with writing, no speech bubbles, no frame, no watermark.`;
    const r = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: arg('--model') || 'gpt-image-2.6-sunburst', prompt, size: j.size, quality: QUALITY, n: 1 }),
    });
    const body = await r.json();
    const b64 = body.data?.[0]?.b64_json;
    if (!b64) throw new Error(JSON.stringify(body).slice(0, 300));
    await sharp(Buffer.from(b64, 'base64')).resize({ width: j.width, withoutEnlargement: true }).webp({ quality: 86 }).toFile(path.join(ART, `${j.id}.webp`));
}
async function voice(j) {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: j.voice, input: j.input, instructions: `Speaker: ${j.who}. ${j.direction} Every word must be clearly heard by an English learner.`, response_format: 'mp3' }),
    });
    if (!r.ok) throw new Error((await r.text()).slice(0, 300));
    fs.writeFileSync(path.join(VOICE, `${j.id}.mp3`), Buffer.from(await r.arrayBuffer()));
}
async function run(label, list, fn) {
    let ok = 0, ng = 0, i = 0;
    await Promise.all(Array.from({ length: PARALLEL }, async () => {
        while (i < list.length) {
            const j = list[i++];
            try { await fn(j); ok++; console.log(`OK  ${label} ${j.id}`); }
            catch (e) { ng++; console.log(`NG  ${label} ${j.id}: ${e.message}`); }
        }
    }));
    return { ok, ng };
}
const a = await run('絵', artJobs, art);
const v = await run('声', voiceJobs, voice);
console.log(`絵 ${a.ok} 枚(失敗 ${a.ng})、声 ${v.ok} 本(失敗 ${v.ng})。目安 $${(a.ok * price).toFixed(2)}(絵のぶんだけ)`);
