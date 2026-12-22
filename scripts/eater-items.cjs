// node scripts/eater-items.cjs → public/duel/eater/p5.json
// 「言葉喰い」(/word-monsters/eater) の問題。SCOREPASS 模試の Part 5 を、1問ずつの難しさ (項目反応理論 a,b,c) と解説つきで書き出す。
// 模試を足したら回し直す。難しさは src/data/english/toeic-irt.ts (scripts/toeic-irt-params.cjs) から読む
const fs = require('fs'), path = require('path');
const R = p => path.join(__dirname, '..', p);
const json = f => { const s = fs.readFileSync(R(f), 'utf8'); return JSON.parse(s.slice(s.indexOf('= {') + 2, s.lastIndexOf('}') + 1)); };
const irt = fs.readFileSync(R('src/data/english/toeic-irt.ts'), 'utf8');
const FORMS = JSON.parse(irt.match(/IRT_FORMS[^=]*=\s*(\{[\s\S]*?\});/)[1]);
// 本物の答えで測り直した b があれば、そちらを使う (scripts/toeic-calibrate.cjs)
const measured = fs.readFileSync(R('src/data/english/toeic-irt-measured.ts'), 'utf8').match(/IRT_MEASURED[^=]*=\s*(\{[\s\S]*?\});/);
for (const [f, m] of Object.entries(measured ? JSON.parse(measured[1]) : {})) if (FORMS[f]) for (const [no, b] of Object.entries(m)) FORMS[f][Number(no) - 101][1] = b;
const L = ['A', 'B', 'C', 'D'];
const out = [];
for (const f of fs.readdirSync(R('src/data/english')).filter(f => /^toeic-test-\d+\.ts$/.test(f)).sort()) {
    if (+f.match(/\d+/)[0] < 11) continue;   // 10 は使わない(2026-12-22 本人「11以降のつかって」)
    const n = f.match(/\d+/)[0], t = json('src/data/english/' + f), id = `toeic-test-${n}`;
    const ex = fs.existsSync(R(`src/data/english/toeic-explain-${n}.ts`)) ? json(`src/data/english/toeic-explain-${n}.ts`) : null;
    const exq = new Map(); for (const s of ex?.sets || []) for (const q of s.questions || []) exq.set(q.no, q);
    const P = FORMS[id]; if (!P) { console.log('no irt', id); continue; }
    for (const q of t.part5) {
        const e = exq.get(q.no), [a, b, c] = P[q.no - 101];
        out.push({
            k: `${n}-${q.no}`, s: q.sentence, c: L.map(l => q.choices.find(x => x.label === l).text), a: L.indexOf(q.answer), t: q.tag, p: [a, b, c],
            jp: e?.questionJp || '', why: e?.correct || q.note, cj: L.map(l => e?.choices?.find(x => x.label === l)?.jp || ''), w: L.map(l => e?.choices?.find(x => x.label === l)?.why || ''),
        });
    }
}
fs.writeFileSync(R('public/duel/eater/p5.json'), JSON.stringify({ v: 1, q: out }));
console.log(out.length, 'items', fs.statSync(R('public/duel/eater/p5.json')).size, 'bytes');
