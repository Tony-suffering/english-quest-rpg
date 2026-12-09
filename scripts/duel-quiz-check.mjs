#!/usr/bin/env node
// 旅の問題を、点数帯の全部の語について機械で出して確かめる(開発室 craft-09.1、2026-12-09)。
// 外れの選び方は Quest.tsx と同じ規則を写している(戦いの問題 = 同じ帯・別の訳・別の綴り、同じ品詞が3つ以上あれば同じ品詞から / 試験 = 同じ帯・別の訳、同じ品詞が2つ以上あれば)。
// Quest.tsx の規則が変わったら、ここも合わせる。
//
//   node scripts/duel-quiz-check.mjs --band 500 [--n 200]   1語につき n 回くじを引いて数える
//
// 見ること:
//   answer   正解が選択肢に1つだけあるか
//   dup      選択肢に同じ文字が2つ並ぶか(外れ同士が同じ訳・同じ綴り)
//   clash    正解と同じ意味に読める外れ(src/data/duel-word-clash.json)が並ぶか
//   short    外れの候補が足りず、選択肢が減るか
// 結果は src/data/duel-quiz-check-<band>.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; };
const BAND = Number(arg('--band', 500)), N = Number(arg('--n', 200));
const words = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/quest/words.json'), 'utf8')).words;
const CLASH = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/duel-word-clash.json'), 'utf8'));
const sh = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Quest.tsx の mkAsk(戦い)と試験の問題の作り方を写したもの
const battle = (x, hard) => {
    const pool = words.filter(y => y.b === x.b && y.i !== x.i && y.j !== x.j && y.w !== x.w), same = pool.filter(y => y.p === x.p);
    const others = sh(same.length >= 3 ? same : pool).slice(0, hard === 0 ? 2 : 3);
    return hard === 2 ? { rev: true, answer: x.w, others, choices: [x.w, ...others.map(y => y.w)] } : { answer: x.j, others, choices: [x.j, ...others.map(y => y.j)] };
};
const exam = x => {
    const pool = words.filter(y => y.b === x.b && y.i !== x.i && y.j !== x.j), same = pool.filter(y => y.p === x.p);
    const others = sh(same.length >= 2 ? same : pool).slice(0, 2);
    return { answer: x.j, others, choices: [x.j, ...others.map(y => y.j)] };
};

const band = words.filter(w => w.b === BAND);
const kinds = [['戦い 3択(弱い技)', x => battle(x, 0), 3], ['戦い 4択', x => battle(x, 1), 4], ['戦い 英語で答える', x => battle(x, 2), 4], ['試験', exam, 3]];
const out = { made: new Date().toISOString().slice(0, 10), band: BAND, words: band.length, draws: N, kinds: {} };
for (const [name, mk, want] of kinds) {
    const c = { questions: 0, answerBad: 0, dup: 0, clash: 0, short: 0 }, clashBy = {}, dupEx = new Set();
    for (const x of band) for (let t = 0; t < N; t++) {
        const q = mk(x); c.questions++;
        if (q.choices.filter(s => s === q.answer).length !== 1) c.answerBad++;
        if (new Set(q.choices).size !== q.choices.length) { c.dup++; dupEx.add(`${x.w}: ${q.choices.join(' / ')}`); }
        const cl = q.others.filter(y => (CLASH[x.i] || []).includes(y.i));
        if (cl.length) { c.clash++; for (const y of cl) { const k = `${x.w}(${x.j}) と ${y.w}(${y.j})`; clashBy[k] = (clashBy[k] || 0) + 1; } }
        if (q.choices.length < want) c.short++;
    }
    out.kinds[name] = { ...c, clashRate: +(c.clash / c.questions * 100).toFixed(2), dupRate: +(c.dup / c.questions * 100).toFixed(2), topClash: Object.entries(clashBy).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => [k, +(v / N * 100).toFixed(1)]), dupExamples: [...dupEx].slice(0, 10) };
}
// その語が出たとき、かぶりの外れが1つでも混ざる見込み(戦い4択)。高い語ほど先に直す
const risk = band.map(x => {
    const pool = words.filter(y => y.b === x.b && y.i !== x.i && y.j !== x.j && y.w !== x.w), same = pool.filter(y => y.p === x.p), from = same.length >= 3 ? same : pool;
    const bad = from.filter(y => (CLASH[x.i] || []).includes(y.i)).length, m = from.length, k = 3;
    let pNone = 1; for (let i = 0; i < k; i++) pNone *= Math.max(0, (m - bad - i)) / (m - i);
    return { id: x.i, w: x.w, j: x.j, pos: x.p, pool: m, clashInPool: bad, pct: +((1 - pNone) * 100).toFixed(1) };
}).filter(r => r.clashInPool).sort((a, b) => b.pct - a.pct);
out.risk = risk;
fs.writeFileSync(path.join(ROOT, `src/data/duel-quiz-check-${BAND}.json`), JSON.stringify(out, null, 1) + '\n');
for (const [k, v] of Object.entries(out.kinds)) console.log(k, `問題 ${v.questions}`, `正解の異常 ${v.answerBad}`, `同じ選択肢 ${v.dupRate}%`, `かぶり ${v.clashRate}%`, `足りない ${v.short}`);
console.log('かぶりの外れが混ざりうる語', risk.length, '/', band.length, ' 上位', risk.slice(0, 8).map(r => `${r.w} ${r.pct}%`).join(', '));
