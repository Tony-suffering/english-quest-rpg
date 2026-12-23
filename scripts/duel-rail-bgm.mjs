// はじめてから港町まで の場面ごとの曲(2026-12-23 本人「音もどんどん追加するんだよ？BGMとかも」)。Google の Lyria で作る。1曲 $0.10
//   node scripts/duel-rail-bgm.mjs r-open,r-dragon   → public/duel/bgm/<名前>.mp3(64kbps、既存の曲と同じ大きさにそろえる)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
const KEY = ['.env.local', 'C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local'].map(f => fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^GEMINI_API_KEY=(.*)$/m)?.[1]).find(Boolean).trim().replace(/^["']|["']$/g, '');
const BASE = 'Instrumental only, no vocals, no lyrics. Video game soundtrack for a hand-painted anime fantasy adventure, real orchestral instruments, clear memorable melody, made to loop smoothly (no long fade-in or fade-out). About 75 seconds. ';
const P = {
    'r-open': 'Mysterious and beautiful opening theme: celesta and harp over soft strings, a sense that something precious has vanished from the world, then a hopeful rising melody on solo flute and strings. 84 BPM, D minor to F major.',
    'r-dragon': 'Colossal dragon boss battle: pounding taiko and low brass, frantic string ostinato, wordless-choir-like synth pad without singing, heroic counter melody on French horns. 160 BPM, C minor. Starts at full intensity immediately.',
    'r-race': 'Playful friendly rivalry, two kids racing each other: bouncy pizzicato strings, cheeky clarinet, hand claps, snare rolls, bright trumpet hits. 150 BPM, G major. Starts immediately.',
    'r-steal': 'Heartbreaking quiet night: solo felt piano and a lonely cello, very sparse, a simple lullaby melody whose last note keeps going missing. 60 BPM, A minor.',
    'r-sea': 'A journey begins: wide open sky, a cart rolling over a hill and suddenly the sea. Acoustic guitar, fiddle, tin whistle, warm strings and light percussion building to a soaring full orchestra melody. 112 BPM, D major.',
};
await Promise.all((process.argv[2] || Object.keys(P).join(',')).split(',').map(async n => {
    try {
        const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/lyria-4:generateContent', { method: 'POST', headers: { 'x-goog-api-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: BASE + P[n] }] }] }) }), j = await r.json();
        const a = j.candidates?.[0]?.content?.parts?.find(x => x.inlineData); if (!a) { console.error('NG', n, r.status, JSON.stringify(j).slice(0, 300)); return; }
        const t = path.join(os.tmpdir(), `${n}.src.mp3`); fs.writeFileSync(t, Buffer.from(a.inlineData.data, 'base64'));
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', t, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '80k', `public/duel/bgm/${n}.mp3`]);
        const m = spawnSync('ffmpeg', ['-i', `public/duel/bgm/${n}.mp3`, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
        console.log('made', n, m.match(/Duration: ([\d:.]+)/)?.[1], (m.match(/I:\s+(-?[\d.]+ LUFS)/g) || []).pop(), (fs.statSync(`public/duel/bgm/${n}.mp3`).size / 1024 | 0) + 'KB');
    } catch (e) { console.error('NG', n, String(e.cause || e).slice(0, 200)); }
}));
