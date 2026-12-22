// 聞く問題(Part 2)の音を「問い・A・B・C」に分ける切れ目を測る → public/quest/koe-cut.json(ナカヌガの場面で、読まれている選択肢を光らせる・遠吠えで問いだけ鳴らす)
//   node scripts/duel-koe-cut.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const out = {}; let bad = 0;
for (const x of JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')).p2) {
    const r = spawnSync('ffmpeg', ['-hide_banner', '-i', `public${x.au}`, '-af', 'silencedetect=noise=-38dB:d=0.45', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const s = [...r.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [+m[1], +m[2]]);
    const big = s.slice(1).filter(([a, b]) => b - a >= .79);   // 最初の切れ目は番号のあと。0.8秒の間が 問いと選択肢の境
    if (!s.length || big.length < 3) { bad++; console.log('分けられない', x.k, JSON.stringify(s)); continue; }
    const end = big[3]?.[0] ?? +(r.match(/Duration: 00:00:([\d.]+)/)?.[1] || 0);
    out[x.k] = [[s[0][1], big[0][0]], [big[0][1], big[1][0]], [big[1][1], big[2][0]], [big[2][1], end]].map(p => p.map(v => +v.toFixed(2)));
}
fs.writeFileSync('public/quest/koe-cut.json', JSON.stringify(out));
console.log(Object.keys(out).length, '本 / だめ', bad);
// ライゴクの場面: 会話の前の案内(Questions 32 through 34 ...)を飛ばす場所 → public/quest/rai-cut.json
const rai = {};
for (const x of JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')).p34) {
    const r = spawnSync('ffmpeg', ['-hide_banner', '-i', `public${x.au}`, '-af', 'silencedetect=noise=-38dB:d=0.8', '-t', '9', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, m = r.match(/silence_end: ([\d.]+)/);
    if (!m || +m[1] < 3 || +m[1] > 8) { console.log('案内の終わりが分からない', x.k, m?.[1]); continue; } rai[x.k] = +(+m[1]).toFixed(2);
}
fs.writeFileSync('public/quest/rai-cut.json', JSON.stringify(rai)); console.log(Object.keys(rai).length, '本(会話)');
