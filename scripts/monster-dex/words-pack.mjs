// 旅の「ことば帳」用に、990語の小さい表を public/quest/words.json に書く(ブラウザは開いたときだけ読む)
// node scripts/monster-dex/words-pack.mjs
import fs from 'node:fs';
const PACK = JSON.parse(fs.readFileSync('src/data/english/duel-words-toeic.json', 'utf8'));
const POS = { noun: '名', verb: '動', adjective: '形', adverb: '副', preposition: '前', conjunction: '接', phrase: '句' };
const rows = PACK.cards.filter(c => !c.extra).map(c => ({ i: c.id, w: c.word, j: c.ja, b: c.band, p: POS[c.pos] || '', l: c.line, lj: c.lineJa }));
fs.writeFileSync('public/quest/words.json', JSON.stringify({ v: 1, words: rows }));
const by = {}; for (const r of rows) by[r.b] = (by[r.b] || 0) + 1;
console.log('words', rows.length, by, Math.round(fs.statSync('public/quest/words.json').size / 1024) + 'KB');
