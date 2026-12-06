#!/usr/bin/env node
// 旅の「鳴き声」(Part 1・2) と「ジムリーダーの語り」(Part 3・4) に使う、聞く問題の束を作る → public/quest/listen.json
// 元は自作模試10 (src/data/english/toeic-test-10.ts) の音声つきの問題。図表問題のある組は外す(旅の画面に図を出さない)。
//   node scripts/monster-dex/listen-pack.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'src', 'data', 'english', 'toeic-test-10.ts'), 'utf8');
const body = src.slice(src.indexOf('{', src.indexOf('TOEIC_TEST_10')), src.lastIndexOf('export default'));
const T = JSON.parse(body.trim().replace(/;\s*$/, ''));
const L = ['A', 'B', 'C', 'D'];
const has = (p) => p && fs.existsSync(path.join(ROOT, 'public', p));

const p1 = T.part1.filter(q => has(q.audio?.main) && has(q.photo)).map(q => ({ k: `t10-p1-${q.no}`, au: q.audio.main, ph: q.photo, c: q.statements.map(s => s.text), a: L.indexOf(q.answer), n: q.note }));
const p2 = T.part2.filter(q => has(q.audio?.main)).map(q => ({ k: `t10-p2-${q.no}`, au: q.audio.main, p: q.prompt, c: q.responses.map(s => s.text), a: L.indexOf(q.answer), n: q.note }));
const sets = [...(T.part3 || []), ...(T.part4 || [])];
const p34 = sets.filter(s => !s.graphic && !s.questions.some(q => q.graphicQ) && has(s.audio?.main)).map(s => ({
    k: `t10-${s.kind === 'talk' ? 'p4' : 'p3'}-${s.range}`, kind: s.kind, ctx: s.context, au: s.audio.main, qa: has(s.audio?.questions) ? s.audio.questions : undefined, tr: s.transcript,
    qs: s.questions.map(q => ({ q: q.question, c: q.choices.map(c => c.text), a: L.indexOf(q.answer), n: q.note })),
}));
const out = { v: Date.now(), p1, p2, p34 };
for (const q of [...p1, ...p2, ...p34.flatMap(s => s.qs)]) if (q.a < 0) throw new Error('答えが読めない');
fs.mkdirSync(path.join(ROOT, 'public', 'quest'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'public', 'quest', 'listen.json'), JSON.stringify(out));
console.log(`Part 1 ${p1.length} / Part 2 ${p2.length} / Part 3・4 ${p34.length}組 (図表なし) / ${(JSON.stringify(out).length / 1024).toFixed(0)}KB`);
