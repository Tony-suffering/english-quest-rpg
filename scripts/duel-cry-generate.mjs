// モンスター151体の鳴き声を作る(2026-12-09 本人「キャラごとに鳴き声とかないの？」)
// 1) 名前・属性・進化段階から、GPT に鳴き声の音(カタカナ)と声の出し方を決めさせる → src/data/monster-cries.json
// 2) その音を TTS(gpt-4o-mini-tts)に、生き物の鳴き声として読ませる → public/duel/cry/<id>.mp3
// 使い方: node scripts/duel-cry-generate.mjs [--only m001,m002] [--parallel 4]
// 鍵は .env.local の OPENAI_API_KEY。お金がかかる(TTS 151本 + 文の生成1回)
import fs from 'fs'; import path from 'path';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const D = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
const OUT = 'public/duel/cry', PLAN = 'src/data/monster-cries.json';
fs.mkdirSync(OUT, { recursive: true });
const only = arg('--only')?.split(',');
const mons = D.mons.filter(m => !only || only.includes(m.id));
let plan = fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : {};
const need = mons.filter(m => !plan[m.id]);
for (let i = 0; i < need.length; i += 40) {
    const batch = need.slice(i, i + 40).map(m => ({ id: m.id, name: m.name, type: D.types[m.type].ja, stage: `${m.stage}/${m.stages}`, rarity: m.rarity }));
    const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body: JSON.stringify({
        model: 'gpt-5.5', text: { format: { type: 'json_object' } },
        input: `モンスター育成RPGの鳴き声を決める。各モンスターに、短い鳴き声(カタカナ2〜6字、名前の響きを少し入れる、同じ進化系統は似た音で段階が上がるほど低く太く)と、声優への指示(英語、20語以内: 高さ・質感・長さ・感情)を付ける。JSON {"cries":{"<id>":{"cry":"...","voice":"..."}}} で返す。\n${JSON.stringify(batch)}` }) });
    const j = await r.json(); const t = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text;
    if (!t) { console.error(JSON.stringify(j).slice(0, 400)); process.exit(1); }
    Object.assign(plan, JSON.parse(t).cries); fs.writeFileSync(PLAN, JSON.stringify(plan, null, 1));
    console.log('plan', Object.keys(plan).length);
}
const P = Number(arg('--parallel') || 4); const todo = mons.filter(m => plan[m.id] && !fs.existsSync(path.join(OUT, m.id + '.mp3')));
let n = 0;
await Promise.all(Array.from({ length: P }, async () => { while (todo.length) { const m = todo.shift(); const c = plan[m.id];
    const r = await fetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body: JSON.stringify({
        model: 'gpt-4o-mini-tts', voice: m.stage >= 3 ? 'onyx' : m.stage === 2 ? 'ballad' : 'coral', input: c.cry + '!',
        instructions: `You are a small fantasy creature, not a human. Make an animal-like cry, not speech. ${c.voice} Very short, under one second, expressive.`, response_format: 'mp3' }) });
    if (!r.ok) { console.error(m.id, r.status, (await r.text()).slice(0, 200)); continue; }
    fs.writeFileSync(path.join(OUT, m.id + '.mp3'), Buffer.from(await r.arrayBuffer())); n++; } }));
console.log('mp3', n);
