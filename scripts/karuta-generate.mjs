// 英語かるたの絵と声を作る。
//   node scripts/karuta-generate.mjs --env <.env.local の場所> [--parallel 4] [--redo ka01,ka02] [--dry] [--no-art] [--no-voice]
//   絵: public/karuta/art/<id>.webp(512、明るい絵本の絵、字なし)
//   声: public/karuta/voice/<id>.mp3(英単語を1回、はっきり)
//   もう有るものは作らない。鍵は --env のファイルか、環境変数 OPENAI_API_KEY
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = name => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; };
const has = name => process.argv.includes(name);
for (const f of [arg('--env'), path.join(ROOT, '.env.local')].filter(Boolean)) {
    if (!fs.existsSync(f)) continue;
    for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
        const m = l.match(/^([A-Z0-9_]+)=(.*)$/);
        if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
    }
}
const PARALLEL = Math.max(1, Math.min(Number(arg('--parallel')) || 4, 8));
const ART = path.join(ROOT, 'public/karuta/art'), VOICE = path.join(ROOT, 'public/karuta/voice');
fs.mkdirSync(ART, { recursive: true }); fs.mkdirSync(VOICE, { recursive: true });
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/english/karuta-words.json'), 'utf8'));
for (const id of (arg('--redo') || '').split(',').filter(Boolean)) {
    fs.rmSync(path.join(ART, `${id}.webp`), { force: true }); fs.rmSync(path.join(VOICE, `${id}.mp3`), { force: true });
}
const pics = [...data.words, ...data.friends];
const artJobs = has('--no-art') ? [] : pics.filter(c => !fs.existsSync(path.join(ART, `${c.id}.webp`)));
const voiceJobs = has('--no-voice') ? [] : data.words.filter(c => !fs.existsSync(path.join(VOICE, `${c.id}.mp3`)));
console.log(`絵 ${artJobs.length} 枚(目安 $${(artJobs.length * 0.035).toFixed(2)})、声 ${voiceJobs.length} 本`);
if (has('--dry')) process.exit(0);
if (!process.env.OPENAI_API_KEY) { console.error('OPENAI_API_KEY が無い'); process.exit(1); }
const H = { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' };

const STYLE = 'Cute illustration for a young children\'s picture book. Flat bright cheerful colors, thick soft dark-brown outlines, simple rounded shapes, gentle shading. A single subject, centered, large, filling most of the square. Plain flat cream-white background with nothing else in it. No text, no letters, no numbers, no border, no frame.';
async function art(c) {
    const r = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST', headers: H,
        body: JSON.stringify({ model: arg('--model') || 'gpt-image-2.6-sunburst', prompt: `${STYLE} Subject: ${c.scene}.`, size: '1024x1024', quality: arg('--quality') || 'low', n: 1 }),
    });
    if (!r.ok) throw new Error(`${c.id} 絵 ${r.status} ${(await r.text()).slice(0, 200)}`);
    const b64 = (await r.json()).data[0].b64_json;
    await sharp(Buffer.from(b64, 'base64')).resize({ width: 512 }).webp({ quality: 82 }).toFile(path.join(ART, `${c.id}.webp`));
}
async function voice(c) {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST', headers: H,
        body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: 'sage', input: c.word, instructions: 'Say only this English word, once, clearly, warmly and a little slowly, like a kind teacher speaking to a small child. No extra words.', response_format: 'mp3' }),
    });
    if (!r.ok) throw new Error(`${c.id} 声 ${r.status} ${(await r.text()).slice(0, 200)}`);
    fs.writeFileSync(path.join(VOICE, `${c.id}.mp3`), Buffer.from(await r.arrayBuffer()));
}
const jobs = [...artJobs.map(c => () => art(c)), ...voiceJobs.map(c => () => voice(c))];
let done = 0; const fails = [];
await Promise.all(Array.from({ length: PARALLEL }, async () => {
    while (jobs.length) {
        const j = jobs.shift();
        try { await j(); } catch (e) { fails.push(String(e.message || e)); }
        done++; if (done % 8 === 0) console.log(`${done} 件`);
    }
}));
console.log(`終わり。失敗 ${fails.length}`); for (const f of fails) console.log('  ' + f);
process.exit(fails.length ? 1 : 0);
