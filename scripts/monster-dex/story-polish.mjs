#!/usr/bin/env node
// 旅の物語の台詞を、別のAI(GPT)に直させる。俺の下書き story-draft.json → src/data/quest-story.json
// 筋・場面のキー・話し手は変えさせない。台詞の日本語と、登場人物の名前だけ直させる。
//   node scripts/monster-dex/story-polish.mjs [--model gpt-6.2-sol]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
for (const l of fs.readFileSync('C:/Users/thaat/Desktop/iwasaki-naisou-website/.env.local', 'utf8').split(/\r?\n/)) {
    const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
}
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : undefined; };
const draft = JSON.parse(fs.readFileSync(path.join(HERE, 'story-draft.json'), 'utf8'));

const brief = `あなたはスマホのモンスター収集RPG(ポケモンの旅 × カードバトル)のシナリオライター。下書きの台詞を、遊ぶ人が続きを読みたくなる台詞に直す。
- 筋・場面のキー・話し手・台詞の数は変えない(1行は1行のまま。足すのも削るのも禁止)。
- 1行は40字以内。スマホの吹き出しで読む。説明くさい行は、その人物が言いそうな短い言い方に。
- 人物ごとに口調をはっきり分ける(ハル=べらんめえ気味の老職人、カイ=明るく負けず嫌い、ツグミ=やわらかいが芯が強い、ガンテツ=豪快、セイラ=静かで短い、ユキマサ=寡黙、レオナ=凛とした騎士、団員=チンピラ、シロ=静かで冷たい理想家)。
- たとえ話・比喩は使わない。起きていることを書く。
- 人物の名前は、既存の有名作品(ポケモン、ガンダム、ドラゴンクエスト、FF、ワンピース、ナルト、その他)の主要人物と同じ・紛らわしいなら直す。直したら台詞の中の呼び名もそろえる。
- 英語学習・試験・単語・TOEIC という語は台詞に出さない(ゲームの世界の言葉で言う。大試験・札・言葉はOK)。
JSON で返す: {"cast": {"<key>": {"name": "..."}}, "scenes": {"<scene>": ["台詞", ...]}, "notes": "名前を変えた理由など"}`;
const input = { cast: Object.fromEntries(Object.entries(draft.cast).map(([k, c]) => [k, { name: c.name, role: c.role }])), scenes: Object.fromEntries(Object.entries(draft.scenes).map(([k, ls]) => [k, ls.map(([who, t]) => `${who}: ${t}`)])) };
const model = arg('--model') || 'gpt-6.2-sol';
const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: brief }, { role: 'user', content: JSON.stringify(input) }] }),
});
const d = await r.json();
if (!d.choices) { console.error(JSON.stringify(d).slice(0, 400)); process.exit(1); }
const got = JSON.parse(d.choices[0].message.content);
// 行数と話し手が下書きと同じか確かめてから書く
const out = { cast: {}, scenes: {} };
for (const [k, c] of Object.entries(draft.cast)) out.cast[k] = { ...c, name: got.cast?.[k]?.name ?? c.name };
let bad = 0;
for (const [k, ls] of Object.entries(draft.scenes)) {
    const g = got.scenes?.[k] || [];
    if (g.length !== ls.length) { bad++; console.log(`NG 行数 ${k} ${ls.length} -> ${g.length}`); out.scenes[k] = ls; continue; }
    out.scenes[k] = ls.map(([who], i) => [who, String(g[i]).replace(/^[a-z0-9]+:\s*/, '')]);
}
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'quest-story.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`モデル ${model} / 場面 ${Object.keys(out.scenes).length} / 行数ちがい ${bad} / usage ${JSON.stringify(d.usage)}`);
console.log('名前:', Object.values(out.cast).map(c => c.name).filter(Boolean).join(' '));
console.log('notes:', got.notes);
