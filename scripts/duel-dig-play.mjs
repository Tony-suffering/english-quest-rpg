// 叫んで掘れ(/word-monsters/dig)を、裏の Chrome で機械に遊ばせて確かめる。音は止めてある。
// 使い方: (dev サーバーを起こしてから) node scripts/duel-dig-play.mjs --base http://localhost:3043 --out <絵の置き場> [--skill 0.85] [--size 390x844] [--sec 90] [--speed 1]
//   skill = 正しい結晶を選ぶ割合。 think = 結晶を見て迷う秒。実際のキー入力で動かす(中の数字は読むだけ)
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-dig')), SKILL = +arg('--skill', '.85'), THINK = +arg('--think', '.8'), SEC = +arg('--sec', '90'), [W, H] = arg('--size', '390x844').split('x').map(Number), TAG = arg('--tag', 'a');
fs.mkdirSync(OUT, { recursive: true }); const wait = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ headless: true, protocolTimeout: 240000, args: ['--mute-audio', '--use-gl=angle', '--enable-gpu'] }), p = await b.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
await p.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await p.goto(`${BASE}/word-monsters/dig`, { waitUntil: 'networkidle2', timeout: 180000 }); await p.waitForSelector('[data-dig-start]:not(:disabled)'); await wait(700); await p.screenshot({ path: `${OUT}/${TAG}-0-title.png` });
await p.click('[data-dig-start]');
await p.evaluate((SKILL, THINK) => {
    const held = new Set(), key = (c, on) => { if (held.has(c) === on) return; if (on) held.add(c); else held.delete(c); window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })); };
    const go = (x, y) => { key('ArrowLeft', x < -.35); key('ArrowRight', x > .35); key('ArrowUp', y < -.35); key('ArrowDown', y > .35); };
    const log = (window.__log = { fps: [], gaps: [], states: {}, at: [] }); let site = null, aim = null, seen = 0, last = performance.now(), rel = 0, stuck = 0, px = 0, py = 0;
    const f = t => {
        const e = window.__dig; log.fps.push(t - last); last = t; if (!e || e.dead || e.state === 'over') { go(0, 0); return; } log.states[e.state] = (log.states[e.state] || 0) + 1; if (e.state === 'play') log.gaps.push(Math.round(e.y - e.dread));
        if (e.state === 'charge') { if (!e.hold) key('ArrowDown', true); rel = .95 + Math.random() * .3; if (e.chHold > rel) { go(0, 0); } requestAnimationFrame(f); return; }
        const s = e.cur(); if (s && s !== site) { site = s; aim = null; seen = 0; log.at.push([Math.round(t / 1000), Math.round(e.y / 30)]); }
        if (s && e.state === 'play') {
            if (e.y < s.y - 250) { go(Math.sin(t / 700) * .6, 1); }
            else { if (!seen) seen = t; if (t - seen < THINK * 1000) go(0, 0); else { if (!aim || aim.dead) aim = Math.random() < SKILL ? s.gems.find(g => g.ok) : s.gems.filter(g => !g.dead)[Math.floor(Math.random() * s.gems.filter(g => !g.dead).length)]; const dx = aim.x - e.x, dy = aim.y - e.y; if (Math.abs(dx) > 30 && dy < 60 && Math.hypot(dx, dy) > 70 && e.y > aim.y - 60) go(dx / 60, -.6); else go(dx / 50, dy / 50); } }
            stuck = Math.hypot(e.x - px, e.y - py) < .3 ? stuck + 1 : 0; px = e.x; py = e.y; if (stuck > 150) { aim = null; stuck = 0; log.stuck = (log.stuck || 0) + 1; }
        } else go(0, 0);
        requestAnimationFrame(f);
    }; requestAnimationFrame(f);
}, SKILL, THINK);
let shots = { charge: 0, shaft: 0, play: 0, awake: 0, dead: 0 }; const t0 = Date.now(); let done = false;
while (Date.now() - t0 < SEC * 1000) {
    const s = await p.evaluate(() => { const e = window.__dig; return document.querySelector('[data-dig-end]') ? { over: true } : { st: e.awake > 0 && e.state === 'play' ? 'awake' : e.state, y: e.y, t: e.chT, bad: !!document.querySelector('[data-dig-bad]') }; });
    if (s.over) { done = true; break; }
    const k = s.bad && !shots.bad ? 'bad' : s.st; if ((shots[k] || 0) < 3 && (k !== 'play' || s.y > 100 + (shots.play || 0) * 1300) && (k !== 'charge' || s.t > .35)) { shots[k] = (shots[k] || 0) + 1; await p.screenshot({ path: `${OUT}/${TAG}-${k}${shots[k]}.png` }); }
    await wait(70);
}
if (done) { await wait(600); await p.screenshot({ path: `${OUT}/${TAG}-9-end.png` }); }
const r = await p.evaluate(() => { const e = window.__dig, l = window.__log, f = [...l.fps].sort((a, b) => a - b); return { m: Math.floor(e.maxY / 30), got: e.got.length, miss: e.miss.length, perfect: e.perfects, pals: e.pals.length, gems: e.gems, state: e.state, ms: [f[Math.floor(f.length / 2)], f[Math.floor(f.length * .95)]].map(Math.round), gapMin: Math.min(...l.gaps), stuck: l.stuck || 0, states: l.states, sites: l.at.map(x => x.join('s/') + 'm').join(' ') }; });
console.log(TAG, done ? '終わりまで' : '時間切れ', ((Date.now() - t0) / 1000).toFixed(0) + '秒', JSON.stringify(r)); if (errs.length) console.log('エラー', [...new Set(errs)].slice(0, 6).join('\n')); await b.close();
