/**
 * 用語の表(src/data/duel-terms.ts)の言葉が、旅のどこに何回出ているかを数える。
 * 数える所: 旅の画面(src/app/word-duel/quest の .tsx)と、旅の文のデータ(quest-story.json・monster-charm.json)。
 * .tsx はコメント(// と /* *\/)を除いてから数える。変数名などの画面に出ない文字列も数に入る(だいたいの数)。
 * 出力: src/data/duel-terms-count.json { 言葉: { ファイル名: 回数 } }
 * 使い方: node scripts/duel-terms-count.mjs
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const termsSrc = readFileSync(join(ROOT, 'src/data/duel-terms.ts'), 'utf8');
/** use: [...] と avoid: [...] の中の文字列を全部拾う(ts を動かさずに読む) */
const words = new Set();
for (const m of termsSrc.matchAll(/(?:use|avoid): \[([^\]]*)\]/g)) for (const w of m[1].matchAll(/'([^']+)'/g)) words.add(w[1].replace('○○', ''));

const QUEST = 'src/app/word-duel/quest';
const files = [
    ...readdirSync(join(ROOT, QUEST)).filter(f => f.endsWith('.tsx')).map(f => `${QUEST}/${f}`),
    'src/data/quest-story.json', 'src/data/monster-charm.json',
];
const strip = (s, f) => (f.endsWith('.tsx') ? s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1') : s);
const text = Object.fromEntries(files.map(f => [f.split('/').pop(), strip(readFileSync(join(ROOT, f), 'utf8'), f)]));

const out = { made: new Date().toISOString().slice(0, 10), files: Object.keys(text), counts: {} };
for (const w of words) {
    if (!w) continue;
    const per = {};
    for (const [f, s] of Object.entries(text)) { const n = s.split(w).length - 1; if (n) per[f] = n; }
    out.counts[w] = per;
}
writeFileSync(join(ROOT, 'src/data/duel-terms-count.json'), JSON.stringify(out, null, 1) + '\n');
for (const [w, per] of Object.entries(out.counts)) console.log(w, Object.values(per).reduce((a, b) => a + b, 0), JSON.stringify(per));
