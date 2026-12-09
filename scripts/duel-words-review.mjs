// 点数帯1つぶんの単語を、言葉の上手い別のモデルに見せて調べる(開発室 絵と音と言葉 > 日本語の質・英語の質)。
// 調べること:
//   1) 訳: まちがい・TOEIC でよく出る意味が抜けている・かたい/古い
//   2) 例文: 英語として不自然・その語の使い方がおかしい・訳と例文がずれている
//   3) 選択肢のかぶり: 同じ点数帯で、意味が同じに読める2語(問題で両方が正解に見える)
// 元のデータ(src/data/english/duel-words-toeic.json)は書きかえない。結果は src/data/duel-words-review-<帯>.json。直すかどうかは統括が1件ずつ見て決める。
// 使い方: node scripts/duel-words-review.mjs --band 500 [--model gpt-5.5]
import fs from 'fs';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const K = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].replace(/["\r]/g, '');
const model = arg('--model') || 'gpt-5.5';
const band = Number(arg('--band') || 500);
const PACK = JSON.parse(fs.readFileSync('src/data/english/duel-words-toeic.json', 'utf8'));
const cards = PACK.cards.filter(c => !c.extra && c.band === band).map(c => ({ id: c.id, word: c.word, pos: c.pos, ja: c.ja, line: c.line, lineJa: c.lineJa }));

const post = async (input) => {
    for (let k = 0; k < 4; k++) {
        try {
            const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + K }, body: JSON.stringify({ model, text: { format: { type: 'json_object' } }, input }) });
            const j = await r.json(); const t = j.output?.flatMap(o => o.content || []).find(c => c.type === 'output_text')?.text;
            if (t) return JSON.parse(t);
            console.error(JSON.stringify(j).slice(0, 300));
        } catch (e) { console.error('retry', k, e.cause?.code || e.message); }
        await new Promise(res => setTimeout(res, 3000 * (k + 1)));
    }
    throw new Error('4回失敗');
};

const ROW = `あなたは TOEIC 教材の編集者で、英語と日本語の両方に強い。単語ゲーム(TOEIC ${band}点の単語。遊ぶのは大学生・高校生・中学生)の単語カードを調べる。
各カードは word(英単語)・pos(品詞)・ja(問題の答えに出る日本語の意味)・line(笑える英語の例文)・lineJa(例文の訳)。
問題があるカードだけを返す。問題が無いカードは出さない。好みの言い換えは出さない(まちがい・不自然・ずれだけ)。
kind:
- ja_wrong: ja が誤り、または品詞と合わない
- ja_missing: TOEIC でいちばんよく出る意味が ja に無い
- ja_stiff: ja が古い・かたすぎて中学生に通じない
- line_unnatural: 例文がネイティブに不自然、または word の使い方がおかしい
- lineja_mismatch: lineJa が line の意味とずれている
返す形: JSON {"rows":[{"id":"...","kind":"...","now":"いまの文字","fix":"直した文字(ja か line か lineJa の該当部分を丸ごと)","why":"短い理由"}]}`;

const CLASH = `あなたは TOEIC 教材の編集者。単語ゲームの4択問題は、同じ点数帯の語の中から外れの選択肢を選ぶ。「意味は？」では英単語を見て日本語を選び、「英語では？」では日本語を見て英単語を選ぶ。
下の一覧(TOEIC ${band}点の語、同じ品詞ごと)の中から、同じ問題に並ぶと両方が正解に読めてしまう2語の組を全部挙げて。
基準: 学習者が ja を読んで、どちらの英単語か決められない組(例: 延期する と 先延ばしにする)。意味が近いだけで ja で区別がつく組は出さない。
返す形: JSON {"pairs":[{"a":"id","b":"id","why":"短い理由","fix":"どちらかの ja をどう書けば区別がつくか(無ければ空)"}]}`;

const out = { made: new Date().toISOString().slice(0, 10), model, band, n: cards.length, rows: [], pairs: [] };
for (let s = 0; s < cards.length; s += 40) {
    const res = await post(ROW + '\n\n' + JSON.stringify(cards.slice(s, s + 40)));
    for (const r of res.rows || []) if (cards.some(c => c.id === r.id)) out.rows.push(r);
    console.log('cards', s, out.rows.length);
}
const byPos = {}; for (const c of cards) (byPos[c.pos] ||= []).push({ id: c.id, word: c.word, ja: c.ja });
const res = await post(CLASH + '\n\n' + JSON.stringify(byPos));
out.pairs = (res.pairs || []).filter(p => cards.some(c => c.id === p.a) && cards.some(c => c.id === p.b));
fs.writeFileSync(`src/data/duel-words-review-${band}.json`, JSON.stringify(out, null, 1) + '\n');
const k = {}; for (const r of out.rows) k[r.kind] = (k[r.kind] || 0) + 1;
console.log('rows', out.rows.length, k, 'pairs', out.pairs.length);
