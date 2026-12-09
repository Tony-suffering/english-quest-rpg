// 選択肢のかぶりの表: 同じ問題に並ぶと両方が正解に読める2語の組(開発室 絵と音と言葉 > 英語の質「正解と同じ意味に読めるはずれ」)。
// 拾い方 2つの和:
//   1) 機械: 同じ点数帯・同じ品詞で、訳の言葉(読点で区切った1つずつ、2文字以上)が同じか、片方がもう片方を含む
//   2) 別のAI: scripts/duel-words-review.mjs が出した pairs(src/data/duel-words-review-<帯>.json がある帯だけ)
// 外れの候補は1帯に190語以上あるので、かぶりを多めに拾っても問題は作れる。漏らすほうが害が大きい。
// 出力: src/data/duel-word-clash.json { 語のid: [外れに出さない語のid, ...] }
// 使い方: node scripts/duel-word-clash.mjs
import fs from 'fs';
const PACK = JSON.parse(fs.readFileSync('src/data/english/duel-words-toeic.json', 'utf8'));
const cards = PACK.cards.filter(c => !c.extra);
const core = (j) => j.replace(/\(.*?\)|（.*?）/g, '').split(/[、,・;；/]/).map(s => s.trim().replace(/(に関する|的な|する|な|の|に)$/, '')).filter(s => s.length >= 2);
const map = {}; const add = (a, b, from) => { (map[a] ||= new Set()).add(b); (map[b] ||= new Set()).add(a); n[from]++; };
const n = { machine: 0, ai: 0 };
for (let i = 0; i < cards.length; i++) for (let k = i + 1; k < cards.length; k++) {
    const a = cards[i], b = cards[k];
    if (a.band !== b.band || a.pos !== b.pos) continue;
    const A = core(a.ja), B = core(b.ja);
    if (A.some(x => B.some(y => x === y || x.includes(y) || y.includes(x)))) add(a.id, b.id, 'machine');
}
for (const f of fs.readdirSync('src/data').filter(f => /^duel-words-review-\d+\.json$/.test(f))) {
    for (const p of JSON.parse(fs.readFileSync(`src/data/${f}`, 'utf8')).pairs || []) add(p.a, p.b, 'ai');
}
const out = Object.fromEntries(Object.keys(map).sort().map(k => [k, [...map[k]].sort()]));
fs.writeFileSync('src/data/duel-word-clash.json', JSON.stringify(out) + '\n');
console.log('語', Object.keys(out).length, '組(重なり込み)', n);
