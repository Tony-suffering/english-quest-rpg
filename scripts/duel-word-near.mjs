#!/usr/bin/env node
// 外れの難しさを3段に分けるための表(開発室 craft-09.4、2026-12-09)。
// いまの外れは、どの技でも「同じ帯・同じ品詞からくじ」。技の強さ(弱い=3択 / 強い=4択 / 大技=英語で答える)で外れの近さを変えるための材料を作る。
//   近い(訳)  : 同じ帯・同じ品詞で、訳に同じ漢字かカタカナ語がある。意味を本当に知らないと外す
//   近い(綴り): 同じ帯で、綴りが似ている(先頭4文字が同じ、または1〜2文字ちがい)。英語で答える問題で効く
//   遠い      : 同じ帯で、品詞がちがう。弱い技用
// どれも「正解と同じ意味に読める組」(duel-word-clash.json)は除く。
//
//   node scripts/duel-word-near.mjs  → src/data/duel-word-near.json  { id: { ja: [ids], spell: [ids] } }
// 使うのは Quest.tsx(本体)。難しさを変えると勝率が動くので、戦いの部門の試算(scripts/duel-gym-sim.mts)とそろえる。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const words = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/quest/words.json'), 'utf8')).words;
const CLASH = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/duel-word-clash.json'), 'utf8'));
const toks = j => new Set([...(j.match(/[一-鿿]/g) || []), ...(j.match(/[゠-ヿ]{2,}/g) || [])]);
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const out = {}, stat = { words: 0, ja3: 0, spell1: 0 };
for (const x of words) {
    const tx = toks(x.j), bad = new Set(CLASH[x.i] || []);
    const same = words.filter(y => y.b === x.b && y.i !== x.i && y.j !== x.j && y.w !== x.w && !bad.has(y.i));
    const ja = same.filter(y => y.p === x.p && [...toks(y.j)].some(t => tx.has(t))).map(y => y.i);
    const w = x.w.toLowerCase();
    const spell = same.filter(y => { const v = y.w.toLowerCase(); return (w.length >= 5 && v.slice(0, 4) === w.slice(0, 4)) || (Math.abs(v.length - w.length) <= 2 && lev(v, w) <= Math.max(1, Math.floor(w.length / 4))); }).map(y => y.i);
    if (ja.length || spell.length) out[x.i] = { ...(ja.length ? { ja } : {}), ...(spell.length ? { spell } : {}) };
    stat.words++; if (ja.length >= 3) stat.ja3++; if (spell.length) stat.spell1++;
}
fs.writeFileSync(path.join(ROOT, 'src/data/duel-word-near.json'), JSON.stringify(out) + '\n');
console.log('語', stat.words, '訳が近い外れを3つ以上持つ語', stat.ja3, '綴りが近い外れを持つ語', stat.spell1);
const by = Object.fromEntries(words.map(w => [w.i, w]));
for (const id of Object.keys(out).filter(k => by[k].b === 500).slice(0, 8)) console.log(by[id].w, by[id].j, '| 訳:', (out[id].ja || []).slice(0, 4).map(i => `${by[i].w}(${by[i].j})`).join(' '), '| 綴り:', (out[id].spell || []).map(i => by[i].w).join(' '));
