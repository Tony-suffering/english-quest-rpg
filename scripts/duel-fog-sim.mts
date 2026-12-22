// 霧の主の強さを試す: 正解率ちがいの3人が、ひと目で読む数を変えて戦う。npx tsx scripts/duel-fog-sim.mts
import fs from 'node:fs';
import * as F from '../src/app/word-duel/quest/fogRules';
import type { P5 } from '../src/app/word-duel/quest/part5';
const qs = JSON.parse(fs.readFileSync('public/duel/eater/p5.json', 'utf8')).q as P5[];
let nokey = 0, long = 0; const share: Record<string, number[]> = {};
for (const q of qs) { const x = F.cut(q); if (!x.key.size) nokey++; if (x.toks.map((t, i) => (i === x.gap ? '-------' + t.w : t.w)).join(' ') !== q.s.replace(/\s+/g, ' ').trim()) { console.log('文が変わった', q.s); process.exit(1); } (share[q.t] ??= []).push(x.key.size / (x.toks.length - 1)); long = Math.max(long, x.toks.length); }
console.log(`決め手が出ない問題 ${nokey}/${qs.length} ・ いちばん長い文 ${long}語`); for (const t in share) console.log(' ', t, '決め手の割合', (share[t].reduce((a, b) => a + b) / share[t].length).toFixed(2));
const P = [{ n: '470点の人', full: .62, sec: 22 }, { n: '600点の人', full: .76, sec: 16 }, { n: '730点の人', full: .88, sec: 12 }];
for (const p of P) for (const way of ['全部読む', '決め手だけ']) { const row: string[] = [];
    for (const rank of [0, 1, 2]) { let win = 0, turns = 0; const N = 4000;
        for (let g = 0; g < N; g++) { const l = F.LORDS[g % 7], list = F.fogQs(qs, l.t, rank, {}, 14); let hp = F.FOE_HP[rank], h = F.HEARTS, k = 0;
            while (hp > 0 && h > 0) { const x = F.cut(list[k++ % list.length]); let b = F.BREATH; const want = way === '全部読む' ? x.toks.map((_, i) => i) : [...x.key]; const o = F.openAt0(l.twist, x);
                for (const i of [...want].sort((a, c) => Math.abs(a - x.gap) - Math.abs(c - x.gap))) { const r = F.openBy(l.twist, x, o, i); if (r) { b -= r.cost; r.add.forEach(j => o.add(j)); } }
                const sharp = [...o].every(i => x.key.has(i) || F.openAt0(l.twist, x).has(i)); b -= p.sec * (way === '全部読む' ? 1 : .6) / F.drainOf(l.twist, rank); b = Math.max(0, Math.floor(b));
                const acc = (p.full - rank * .06) * (way === '全部読む' || b === 0 ? 1 : .94);
                if (Math.random() < acc) hp -= F.hitOf(b, sharp && b > 0); else { h--; if (Math.random() < acc) hp -= F.SECOND_HIT; } turns++; }
            if (hp <= 0) win++; }
        row.push(`星${rank + 1} 勝ち${Math.round(win / N * 100)}% ${(turns / N).toFixed(1)}問`); }
    console.log(p.n, way, row.join(' / ')); }
