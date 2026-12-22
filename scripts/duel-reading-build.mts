// 旅と対戦で出す「読む問題」の束を、新しい模試(SCOREPASS 11〜23)から作る。前の束(模試 01〜08)は public/duel/reading-v1.json に残す。
//   npx tsx scripts/duel-reading-build.mts
import fs from 'node:fs';
import type { ToeicTest, ToeicExplain, Choice } from '../src/data/english/toeic-types';
const L = 'ABCD';
const c = (x: Choice[]) => x.map(y => y.text), a = (x: string) => L.indexOf(x);
const out = { v: Date.now(), p5: [] as unknown[], p6: [] as unknown[], p7: [] as unknown[] };
for (let n = 11; n <= 23; n++) {
    const id = String(n);
    const t = (await import(`../src/data/english/toeic-test-${id}.ts`)).default as ToeicTest;
    let ex: ToeicExplain | null = null; try { ex = (await import(`../src/data/english/toeic-explain-${id}.ts`)).default as ToeicExplain; } catch { /* 解説の無い回 */ }
    const jpOf = (no: number) => { for (const s of ex?.sets || []) { const q = s.questions.find(x => x.no === no); if (q) return { jp: q.questionJp || '', set: s }; } return { jp: '', set: null }; };
    for (const q of t.part5) out.p5.push({ k: `t${id}-${q.no}`, s: q.sentence, c: c(q.choices), a: a(q.answer), tag: q.tag, n: q.note, jp: jpOf(q.no).jp || undefined });
    for (const s of t.part6) out.p6.push({ k: `t${id}-p6-${s.no}`, type: s.passageType, p: s.passage, jp: (jpOf(s.questions[0].no).set?.bodyJp || '').replace(/【\d+】/g, '') || undefined, q: s.questions.map(q => ({ no: q.no, c: c(q.choices), a: a(q.answer), t: q.type, n: q.note })) });
    for (const s of [...t.part7single, ...t.part7multiple]) out.p7.push({ k: `t${id}-p7-${s.kind}-${s.no}`, kind: s.kind, type: s.passageType, intro: s.intro, docs: s.passages.map(p => ({ h: p.heading || undefined, b: p.body, t: p.type || undefined })), q: s.questions.map(q => ({ q: q.question, c: c(q.choices), a: a(q.answer), n: q.note, jp: jpOf(q.no).jp || undefined })) });
}
const bad = [...out.p5, ...out.p6.flatMap((x: any) => x.q), ...out.p7.flatMap((x: any) => x.q)].filter((q: any) => q.a < 0 || q.c.length !== 4);
if (bad.length) { console.error('形のおかしい問題', bad.length, JSON.stringify(bad[0]).slice(0, 200)); process.exit(1); }
if (!fs.existsSync('public/duel/reading-v1.json')) fs.copyFileSync('public/duel/reading.json', 'public/duel/reading-v1.json');
fs.writeFileSync('public/duel/reading.json', JSON.stringify(out));
console.log('p5', out.p5.length, 'p6', out.p6.length, 'p7', out.p7.length, Math.round(fs.statSync('public/duel/reading.json').size / 1024) + 'KB');
