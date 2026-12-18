// node scripts/stuck-words.cjs → public/duel/stuck/words.json
// 「つまずき帳」(/word-monsters/stuck) の引き当て用。とにおラボの TOEIC 1030語 (duel-words-toeic.json、英文は全部自作) から
// [id, 言葉, 意味, 品詞, 帯, 自作の英文, その和訳] だけを抜く。言葉を足したら回し直す
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, '..', p);
const j = JSON.parse(fs.readFileSync(R('src/data/english/duel-words-toeic.json'), 'utf8'));
const w = j.cards.map(c => [c.id, c.word, c.ja, c.pos, c.band, c.line, c.lineJa]);
fs.writeFileSync(R('public/duel/stuck/words.json'), JSON.stringify({ v: 1, w }));
console.log(w.length, 'words', fs.statSync(R('public/duel/stuck/words.json')).size, 'bytes');
