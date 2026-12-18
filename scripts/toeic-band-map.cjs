// node scripts/toeic-band-map.cjs  → src/data/english/toeic-bands.ts
// どの画面の言葉でも TOEIC の帯 (500〜900) が引けるように、小さな対応表を作る。
// 元: duel-words-toeic.json (tw001〜, 1030語) と 居酒屋TOEIC の単語 (src/data/izakaya-toeic/toeic-words, level つき)
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, '..', p);
const cards = require(R('src/data/english/duel-words-toeic.json')).cards;
const digits = [];
const byWord = new Map();
for (const c of cards) { const n = +c.id.slice(2); digits[n - 1] = String(c.band / 100); byWord.set(c.word.toLowerCase().trim(), c.band / 100); }
const dir = R('src/data/izakaya-toeic/toeic-words');
for (const f of fs.readdirSync(dir).filter(f => /^days-.*\.ts$/.test(f))) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of s.matchAll(/word:\s*'([^']+)',[\s\S]*?level:\s*(\d)00/g)) { const w = m[1].toLowerCase().trim(); if (!byWord.has(w)) byWord.set(w, +m[2]); }
}
const words = [...byWord].map(([w, b]) => `${w}:${b}`).join('|');
const out = `// 自動生成 (scripts/toeic-band-map.cjs)。手で直さない
/** tw001 から順に、帯の百の位 (5=500 ... 9=900) */
export const TW_BANDS = '${digits.map(d => d || '0').join('')}';
/** 英語の言葉 → 帯の百の位。旅の1030語と 居酒屋TOEIC の言葉 */
export const WORD_BANDS = ${JSON.stringify(words)};
`;
fs.writeFileSync(R('src/data/english/toeic-bands.ts'), out);
console.log('tw', digits.length, 'words', byWord.size, 'bytes', out.length);
