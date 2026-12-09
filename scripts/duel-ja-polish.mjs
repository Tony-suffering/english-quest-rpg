// 遊ぶ人に見える日本語を、言葉の上手いモデルに直させる(2026-12-09 本人「こういう日本語も全部へん。言語がうまいモデル使えないの？」)
// 開発室の席 story-08(言葉の係)の道具。コードの英数字は1文字も変えさせない: 直す前と後で ASCII の並びが同じ行だけを当てる
// 使い方: node scripts/duel-ja-polish.mjs [--apply] [--model gpt-5.5] [--files Quest.tsx,Skirmish.tsx]
// 出力: claudedocs/duel-ja/proposals.json(前・後・理由)。--apply で当てる
import fs from 'fs'; import path from 'path';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const DIR = 'src/app/word-duel/quest';
const files = (arg('--files') || 'Quest.tsx,Skirmish.tsx,Battle.tsx,PaintMap.tsx').split(',');
const JA = /[\u3040-\u30ff\u4e00-\u9fff]/;
const ascii = (t) => t.replace(/[^\x00-\x7F]/g, '');
const items = [];
for (const f of files) {
    const lines = fs.readFileSync(path.join(DIR, f), 'utf8').split('\n');
    lines.forEach((l, i) => { const t = l.trim(); if (!JA.test(l) || /^(\/\/|\/\*|\*|\{\/\*)/.test(t) || t.length > 1400) return;
        // 行末のコメントは見せる文字ではないので外して送る
        const code = l.replace(/\s\/\/ .*$/, ''); if (!JA.test(code)) return; items.push({ f, i, line: code }); });
}
console.log('lines', items.length);
const GUIDE = `あなたはゲームの日本語テキストの監修者。ブラウザのモンスター育成RPG(TOEICの英単語で戦う。相手は大学生・高校生)の画面に出る日本語を、市販のゲームの自然な日本語に直す。
世界: 言の葉島。白紙団がモンスターから言葉を抜く。主人公は白い札にその子の言葉を刻んで仲間にする。相棒・野原・ジム・バッジ・図鑑・ことば帳。
直す基準: 翻訳調・説明調・AIっぽい言い回し・意味が通らない文・ぎこちない読点を直す。短く、ゲームらしく、読んで一発で分かる。敬語にしない(地の文はやわらかい常体、案内は短い指示)。
絶対の決まり: 行の中の英数字・記号・コード({...}、変数、タグ、引用符、カッコ類のASCII)は1文字も変えない。日本語の部分だけ書き換える。直す必要がない行は出さない。コードの中の内部用の文字列(キー名など)と思われるものは触らない。
返す形: JSON {"edits":[{"id":番号,"after":"書き換えた行全体","why":"短い理由"}]}`;
const out = [];
const post = async (body) => { for (let k = 0; k < 4; k++) { try { return await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body }); } catch (e) { console.error('retry', k, e.cause?.code); await new Promise(r => setTimeout(r, 3000 * (k + 1))); } } throw new Error('fetch failed 4 times'); };
const model = arg('--model') || 'gpt-5.5';
for (let s = 0; s < items.length; s += 60) {
    const chunk = items.slice(s, s + 60);
    const r = await post(JSON.stringify({
        model, text: { format: { type: 'json_object' } }, input: GUIDE + '\n\n' + chunk.map((c, j) => `#${s + j}\n${c.line}`).join('\n') }));
    const j = await r.json(); const t = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text;
    if (!t) { console.error(JSON.stringify(j).slice(0, 300)); continue; }
    for (const e of JSON.parse(t).edits || []) { const it = items[e.id]; if (!it || e.after === it.line) continue;
        out.push({ ...it, after: e.after, why: e.why, safe: ascii(e.after) === ascii(it.line) }); }
    console.log('chunk', s, out.length);
}
fs.mkdirSync('claudedocs/duel-ja', { recursive: true });
fs.writeFileSync('claudedocs/duel-ja/proposals.json', JSON.stringify(out, null, 1));
console.log('proposals', out.length, 'safe', out.filter(o => o.safe).length);
if (process.argv.includes('--apply')) {
    const byF = {}; for (const o of out.filter(o => o.safe)) (byF[o.f] ||= []).push(o);
    for (const [f, os] of Object.entries(byF)) { const p = path.join(DIR, f); const lines = fs.readFileSync(p, 'utf8').split('\n');
        for (const o of os) { if (lines[o.i].startsWith(o.line)) lines[o.i] = o.after + lines[o.i].slice(o.line.length); }
        fs.writeFileSync(p, lines.join('\n')); }
    console.log('applied');
}
