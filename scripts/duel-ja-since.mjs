#!/usr/bin/env node
// 前に別のAIに通したあとで足された、画面に出る日本語だけを別のAIに通す(開発室 craft-08.1、2026-12-09)。
// 全部を通す道具は scripts/duel-ja-polish.mjs(物語 > 言葉の席)。そのあと足された行が「通していない日本語」として残るので、その差分だけを見る。
// ファイルは書きかえない。案だけを src/data/duel-ja-since.json に出す。当てるのは、そのファイルを持つ担当(Quest.tsx は本体の1本だけが書く)。
//
//   node scripts/duel-ja-since.mjs --since afb521e [--model gpt-5.5]
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SINCE = arg('--since', 'afb521e'), MODEL = arg('--model', 'gpt-5.5');
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const DIR = 'src/app/word-duel/quest/';
const JA = /[぀-ヿ一-鿿]/;
const ascii = t => t.replace(/[^\x00-\x7F]/g, '');
const items = [];
for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.tsx'))) {
    const d = execSync(`git diff -U0 ${SINCE} HEAD -- ${DIR}${f}`, { encoding: 'utf8', maxBuffer: 1e8 });
    for (const l of d.split('\n')) {
        if (!l.startsWith('+') || l.startsWith('+++')) continue;
        const t = l.slice(1).trim();
        if (/^(\/\/|\/\*|\*|\{\/\*)/.test(t)) continue;
        const code = l.slice(1).replace(/\s\/\/ .*$/, '').trim();
        if (JA.test(code) && code.length <= 1400) items.push({ f, line: code });
    }
}
console.log('lines', items.length, Object.entries(items.reduce((a, x) => (a[x.f] = (a[x.f] || 0) + 1, a), {})));
const GUIDE = `あなたはゲームの日本語テキストの監修者。ブラウザのモンスター育成RPG(TOEICの英単語で戦う。相手は大学生・高校生)の画面に出る日本語を、市販のゲームの自然な日本語に直す。
世界: 言の葉島。白紙団がモンスターから言葉を抜く。主人公は白い札にその子の言葉を刻んで仲間にする。相棒・野原・ジム・バッジ・図鑑・ことば帳。
直す基準: 翻訳調・説明調・AIっぽい言い回し・意味が通らない文・ぎこちない読点を直す。短く、ゲームらしく、読んで一発で分かる。敬語にしない(地の文はやわらかい常体、案内は短い指示)。
絶対の決まり: 行の中の英数字・記号・コード({...}、変数、タグ、引用符、カッコ類のASCII)は1文字も変えない。日本語の部分だけ書き換える。直す必要がない行は出さない。コードの中の内部用の文字列(キー名など)と思われるものは触らない。
返す形: JSON {"edits":[{"id":番号,"after":"書き換えた行全体","why":"短い理由"}]}`;
const post = async body => { for (let k = 0; k < 4; k++) { try { const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body }); if (r.ok) return r.json(); console.error('http', r.status); } catch (e) { console.error('retry', k, e.cause?.code); } await new Promise(r => setTimeout(r, 3000 * (k + 1))); } throw new Error('失敗 4回'); };
const out = [];
for (let s = 0; s < items.length; s += 50) {
    const chunk = items.slice(s, s + 50);
    const j = await post(JSON.stringify({ model: MODEL, text: { format: { type: 'json_object' } }, input: GUIDE + '\n\n' + chunk.map((x, i) => `${i}\t[${x.f}] ${x.line}`).join('\n') }));
    const txt = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text || '{}';
    for (const e of JSON.parse(txt).edits || []) {
        const x = chunk[e.id]; if (x && e.after) e.after = e.after.replace(/^\[[^\]]+\]\s*/, ''); if (!x || !e.after || e.after === x.line) continue;   // 送った [ファイル名] を付けて返すことがある
        out.push({ f: x.f, before: x.line, after: e.after, why: e.why, safe: ascii(e.after) === ascii(x.line) });
    }
    console.log('chunk', s, out.length);
}
const file = 'src/data/duel-ja-since.json';   // 開発室 > 単語の検査 が読む。use(当てる/当てない)と note は統括が書き足す
fs.writeFileSync(file, JSON.stringify({ made: new Date().toISOString().slice(0, 10), model: MODEL, since: SINCE, head: execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim(), lines: items.length, edits: out }, null, 1) + '\n');
console.log(file, '案', out.length, 'コードが変わらない案', out.filter(x => x.safe).length);
