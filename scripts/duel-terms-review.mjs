// 用語の表(src/data/duel-terms.ts)を、言葉の上手い別のモデルに見せて意見をもらう(開発室 導線 > 言葉づかいの統一 の2つ目の課題)。
// 表の下書きは書きかえない。意見は src/data/duel-terms-review.json に足し、/word-duel/admin/words の各行に「別のAIの意見」として並べる。決めるのは本人。
// 使い方: node scripts/duel-terms-review.mjs [--model gpt-5.5]
import fs from 'fs';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const model = arg('--model') || 'gpt-5.5';
const src = fs.readFileSync('src/data/duel-terms.ts', 'utf8');
/** ts を動かさずに、1行ずつ id / what / use / avoid / why / ask を拾う */
const terms = [...src.matchAll(/\{\s*id: '([^']+)', what: '([^']+)',\s*use: \[([^\]]*)\], avoid: \[([^\]]*)\],\s*why: '([^']+)',(?:\s*ask: '([^']+)',)?/g)]
    .map(m => ({ id: m[1], what: m[2], use: [...m[3].matchAll(/'([^']+)'/g)].map(x => x[1]), avoid: [...m[4].matchAll(/'([^']+)'/g)].map(x => x[1]), why: m[5], ask: m[6] || '' }));
if (!terms.length) throw new Error('表を読めなかった');

const GUIDE = `あなたはゲームの日本語テキストの監修者。ブラウザのモンスター育成RPG「WORD DUEL」(TOEICの英単語で戦う。遊ぶのは大学生・高校生・中学生)の用語をそろえる表を見てほしい。
世界: 言の葉島。白紙団がモンスターから言葉を抜く。主人公は白い札にその子の言葉を刻んで仲間にする。相棒・野原・ジム・バッジ・図鑑・ことば帳。地の文はやわらかい常体、ボタンは短い。
各行には「何のことか(what)」「画面で使う案(use)」「使わない言葉(avoid、いま画面に出ている)」「理由(why)」「決めかねている点(ask)」がある。
行ごとに判定して: ok = 案のままでよい / alt = もっと良い言葉がある / keep = いまの言葉(avoid)のほうが良い。
基準: 中学生が説明なしで一発で分かる。市販のゲーム(ポケモン、ドラクエなど)で自然に見る言葉。ボタンに入る短さ。世界観(札・刻む・言葉)と合う。翻訳調・説明調・AIっぽい言い回しは避ける。
ask がある行は、その問いにも1文で答える。
返す形: JSON {"rows":[{"id":"...","verdict":"ok|alt|keep","word":"alt/keep のとき勧める言葉(複数なら ・ で区切る)","why":"理由を1〜2文","answer":"ask への答え(無ければ空)"}]}`;

const body = JSON.stringify({ model, text: { format: { type: 'json_object' } }, input: GUIDE + '\n\n' + JSON.stringify(terms, null, 1) });
let r;
for (let k = 0; k < 4; k++) {
    try { r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body }); break; }
    catch (e) { console.error('retry', k, e.cause?.code); await new Promise(res => setTimeout(res, 3000 * (k + 1))); }
}
const j = await r.json();
const t = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text;
if (!t) { console.error(JSON.stringify(j).slice(0, 400)); process.exit(1); }
const rows = (JSON.parse(t).rows || []).filter(x => terms.some(y => y.id === x.id));
fs.writeFileSync('src/data/duel-terms-review.json', JSON.stringify({ made: new Date().toISOString().slice(0, 10), model, rows }, null, 1) + '\n');
for (const x of rows) console.log(x.id, x.verdict, x.word || '', '|', x.why, x.answer ? '| ' + x.answer : '');
console.log('rows', rows.length, '/', terms.length);
