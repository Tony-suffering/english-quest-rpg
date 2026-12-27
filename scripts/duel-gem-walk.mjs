// 道の ことばの粒 を 手元で見る: 粒が 列で並んでいるか、歩いて拾うと 光がはじけるか、連の数字が出るか。音は止めてある。
//   node scripts/duel-gem-walk.mjs [--out 絵の置き場] [--base http://localhost:3043]
import puppeteer from 'puppeteer';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const BASE = arg('--base') || 'http://localhost:3043', OUT = arg('--out');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
await p.evaluateOnNewDocument((d) => {
    if (localStorage.getItem('duel:quest:v1')) return;
    localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 }));
    localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d)); localStorage.setItem('duel:quest:mute:v1', '1');
    localStorage.setItem('duel:quest:area:v1', '507');
}, day);
try {
    await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3500);
    // 粒の場所(左上の数字)から、となり合って まっすぐ3つ並ぶ組を数える
    const gems = () => p.$$eval('[data-gem]', es => es.map(e => ({ x: Math.round(parseFloat(e.style.left)), y: Math.round(parseFloat(e.style.top)) })));
    const g0 = await gems();
    const runs = (() => { let n = 0; for (const a of g0) for (const [dx, dy] of [[1, 0], [0, 1]]) { const near = (k) => g0.some(c => { const ex = c.x - a.x, ey = c.y - a.y; const step = dx ? ex : ey, off = dx ? ey : ex; return Math.abs(off) <= 4 && step > 0 && Math.abs(step - k * (dx ? ex / Math.round(ex / 30 || 1) : ey / Math.round(ey / 30 || 1))) <= 4 && Math.round(step / 30) >= k && Math.round(step / 60) <= k; }); if (near(1) && near(2)) n++; } return n; })();
    say(g0.length >= 3, `道に粒が出ている (${g0.length})`);
    console.log('   列らしい並び', runs, JSON.stringify(g0).slice(0, 200));
    if (OUT) await p.screenshot({ path: `${OUT}/gem-0.jpg`, type: 'jpeg', quality: 75 });
    // 歩き回る。拾ったら はじける印と 数字が出るかを見る
    let bursts = 0, picks = 0, best = 0, shotDone = false;
    const keys = ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown'];
    for (let i = 0; i < 160; i++) {
        const k = i % 23 < 12 ? keys[Math.floor(i / 4) % keys.length] : keys[Math.floor(Math.random() * keys.length)];
        await p.keyboard.press(k); await wait(170);
        const s = await p.evaluate(() => ({ b: document.querySelectorAll('[data-gem-burst]').length, t: document.querySelector('[data-picked]')?.textContent || '', bits: document.querySelectorAll('[data-gem-burst] span').length }));
        if (s.b) { bursts++; if (OUT && !shotDone) { await p.screenshot({ path: `${OUT}/gem-1burst.jpg`, type: 'jpeg', quality: 75 }); shotDone = true; } }
        if (s.t) { picks++; const m = s.t.match(/(\d+)連/); if (m) best = Math.max(best, Number(m[1])); }
        if (await p.evaluate(() => localStorage.getItem('duel:quest:area:v1')) !== '507') break;
    }
    say(picks > 0, `歩いて粒を拾えた (数字が出た回数 ${picks})`);
    say(bursts > 0, `拾った所で 光がはじけた (見えた回数 ${bursts})`);
    console.log('   いちばん続いた連', best);
    say(errs.length === 0, `画面のエラー ${errs.length} ${errs[0] || ''}`);
} catch (e) { say(false, String(e).slice(0, 200)); }
await b.close(); console.log(bad ? `だめ ${bad}` : 'ぜんぶ通った'); process.exit(bad ? 1 : 0);
