// 言葉の塔の試走。rules.ts をそのまま使って、正答率のちがう人を N 回ずつ登らせ、何階まで行けるかを数える。
// node scripts/tower-sim.mjs [N]
import { buildSync } from 'esbuild';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'node_modules', '.tower-rules.cjs');
buildSync({ entryPoints: [path.join(root, 'src/app/word-duel/run/rules.ts')], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'silent' });
const R = require(out);
const WORDS = JSON.parse(fs.readFileSync(path.join(root, 'public/quest/words.json'), 'utf8')).words;
const N = +process.argv[2] || 600;
const ADD_BAND = [600, 700, 700, 800, 800, 900, 900, 900];

function subsets(arr, max) { const res = []; const n = arr.length; for (let m = 1; m < 1 << n; m++) { const s = []; for (let i = 0; i < n; i++) if (m & (1 << i)) s.push(arr[i]); if (s.length <= max) res.push(s); } return res; }

function run(acc) {
    let uid = 1;
    const sh = R.shuffle;
    const by = b => sh(WORDS.filter(w => w.b === b));
    const st = { floor: 0, money: 4, owned: [], lv: Object.fromEntries(R.KIND_ORDER.map(k => [k, 1])), deck: [...by(500).slice(0, 26), ...by(600).slice(0, 14)], streak: 0 };
    const bosses = sh(R.BOSS_IDS);
    const kindUse = {};
    for (let f = 0; f < R.FLOORS; f++) {
        st.floor = f;
        for (let stage = 0; stage < 3; stage++) {
            const boss = stage === 2 ? bosses[f % bosses.length] : null;
            const target = R.targetOf(f, stage);
            const hs = 8 + st.owned.reduce((s, o) => s + (R.charmOf(o.id).hs || 0), 0) - (boss === 'small' ? 2 : 0);
            let hands = 4 + st.owned.reduce((s, o) => s + (R.charmOf(o.id).hands || 0), 0);
            let discs = 3 + st.owned.reduce((s, o) => s + (R.charmOf(o.id).ds || 0), 0);
            const maxPlay = boss === 'four' ? 4 : 5;
            let pile = sh(st.deck).map(w => ({ ...w, uid: uid++ }));
            let hand = pile.splice(0, hs);
            let dmg = 0, handNo = 0;
            const forgive = st.owned.some(o => o.id === 'safe');
            while (hands > 0 && dmg < target) {
                // いちばん点の出る組を探す(全部当てたと仮定)
                let best = null, bestV = -1;
                for (const s of subsets(hand, maxPlay)) {
                    const { kind, scored } = R.detect(s);
                    const ok = new Set(scored.map(c => c.uid + ''));
                    const v = R.scoreHand({ kind, played: s, scored, ok, fast: new Set(), lastHand: hands === 1, money: st.money, streak: st.streak, misses: 0, discUsed: 0, firstHand: handNo === 0 }, st.lv[kind], st.owned, boss).total;
                    if (v > bestV) { bestV = v; best = s; }
                }
                const need = (target - dmg) / hands;
                if (bestV < need && discs > 0 && pile.length) {
                    const keep = new Set(R.detect(best).scored.map(c => c.uid));
                    const toss = hand.filter(c => !keep.has(c.uid)).slice(0, 5);
                    if (toss.length) {
                        hand = hand.filter(c => !toss.includes(c)); hand.push(...pile.splice(0, hs - hand.length)); discs--;
                        st.owned.forEach(o => { if (o.id === 'trash') o.n++; });
                        continue;
                    }
                }
                const { kind, scored } = R.detect(best);
                kindUse[kind] = (kindUse[kind] || 0) + 1;
                const ok = new Set(), fast = new Set(); let misses = 0, forgiven = false;
                for (const c of scored) {
                    const p = acc - (c.b - 500) / 100 * .03 - (boss === 'half' ? .08 : 0) - (boss === 'blind' ? .02 : 0);
                    if (Math.random() < p) { ok.add(c.uid + ''); if (Math.random() < .5) fast.add(c.i); st.streak++; }
                    else { misses++; st.streak = 0; if (forgive && !forgiven) { ok.add(c.uid + ''); forgiven = true; } }
                }
                const fin = R.settle(scored, ok);
                let t = fin.scored.some(c => ok.has(c.uid + '')) ? R.scoreHand({ kind: fin.kind, played: best.filter(c => ok.has(c.uid + '') || !scored.includes(c)), scored: fin.scored, ok, fast, lastHand: hands === 1, money: st.money, streak: st.streak, misses, discUsed: 0, firstHand: handNo === 0 }, st.lv[fin.kind], st.owned, boss).total : 0;
                if (boss === 'first' && handNo === 0) t = 0;
                dmg += t; hands--; handNo++;
                hand = hand.filter(c => !best.includes(c)); hand.push(...pile.splice(0, hs - hand.length));
            }
            if (dmg < target) return { floor: f, stage, kindUse };
            // 報酬
            const cap = 5 + st.owned.reduce((a, o) => a + (R.charmOf(o.id).cap || 0), 0);
            st.money += R.prizeOf(stage) + Math.min(cap, Math.floor(st.money / 5)) + hands;
            st.owned.forEach(o => { if (R.charmOf(o.id).grow === 'win') o.n++; });
            if (stage === 2) st.deck.push(...sh(WORDS.filter(w => w.b === ADD_BAND[f] && !st.deck.some(d => d.i === w.i))).slice(0, 5));
            if (stage === 2 && f === R.FLOORS - 1) return { floor: R.FLOORS, stage: 0, kindUse };
            // 店: お守りを優先(倍・x を先に)、余れば一番使う役の巻物
            const shop = R.stock(st.owned, f);
            const score = o => o.t === 'charm' ? (R.charmOf(o.id).tier * 10 + (R.charmOf(o.id).hand ? 3 : 0)) : 1;
            for (const o of [...shop].sort((a, b) => score(b) - score(a))) {
                if (st.money < o.price) continue;
                if (o.t === 'charm') { if (st.owned.length >= 5) continue; st.owned.push({ id: o.id, n: 0 }); st.money -= o.price; }
                else { const fav = Object.entries(kindUse).sort((a, b) => b[1] - a[1])[0]?.[0]; if (o.kind === fav) { st.lv[o.kind]++; st.money -= o.price; } }
            }
        }
    }
    return { floor: R.FLOORS, stage: 0, kindUse };
}

for (const [name, acc] of [['よく知っている(正答92%)', .92], ['ふつう(正答80%)', .8], ['にがて(正答65%)', .65]]) {
    const hist = Array(R.FLOORS + 1).fill(0);
    const kinds = {};
    for (let i = 0; i < N; i++) { const r = run(acc); hist[r.floor]++; Object.entries(r.kindUse).forEach(([k, v]) => kinds[k] = (kinds[k] || 0) + v); }
    const tot = Object.values(kinds).reduce((a, b) => a + b, 0);
    console.log(`${name}: ` + hist.map((h, f) => `${f === R.FLOORS ? '登頂' : (f + 1) + '階'} ${Math.round(h / N * 100)}%`).join(' / '));
    console.log('   出した役: ' + Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${R.KINDS[k].name} ${Math.round(v / tot * 100)}%`).join(' '));
}
