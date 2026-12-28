// 紫音の決まった台詞と手帳の声を録る。無い物だけ録る: OPENAI_API_KEY=... node scripts/sion-voice.mjs
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const jobs = [...Object.entries(read('src/app/sion/lines.json')), ...read('src/app/sion/leaves.json').map((l) => [`leaf-${l.at}`, l.text.join('\n\n')])].filter(([k]) => !fs.existsSync(`public/sion/v/${k}.mp3`));
const HOW = '26歳の日本人女性。書庫の番人。静かで、やさしく、少し照れ屋。近い距離で、落ち着いた標準語で、ゆっくり話す。明るく作らない。行の間は、少し黙る。英語の文は、はじめて口にするように、そっと。';
let chars = 0;
const one = async ([k, t]) => {
    const r = await fetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ model: 'gpt-4o-mini-tts', voice: 'marin', input: t, instructions: HOW, response_format: 'mp3' }) });
    if (!r.ok) return console.log('ng', k, r.status, (await r.text()).slice(0, 120));
    fs.writeFileSync(`public/sion/v/${k}.mp3`, Buffer.from(await r.arrayBuffer())); chars += t.length;
};
const run = async () => { for (let j; (j = jobs.shift());) await one(j); };
await Promise.all(Array.from({ length: 6 }, run));
console.log('chars', chars);
