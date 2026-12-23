// 言葉で壊す場面(Smash)を 壁ごとに通す。
//   node scripts/duel-smash-play.mjs [--kinds rock,ice,paper,glass] [--size 390|1440] [--out dir] [--base http://localhost:3061] [--quick] [--more] [--nogl]
// 絵は 時計を手で進めて撮る(重い機械でも 壊れて120ミリ秒後の絵が 同じになる)。そのあと 本当の時計で もう1度 押して離す。--quick は絵だけ、--nogl は WebGL が無い端末のふり
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes(k);
const base = arg('--base', 'http://localhost:3061'), out = arg('--out', ''), kinds = arg('--kinds', 'rock,ice,paper,glass').split(','), quick = has('--quick'), more = has('--more');
const sizes = [[390, 844], [1440, 900]].filter(s => !arg('--size', '') || s[0] === +arg('--size', ''));
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
for (const [W, H] of sizes) {
    const p = await b.newPage(), errs = [], mic = [], phone = W < 700; let nm = '';
    await p.setViewport({ width: W, height: H, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
    p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 600)); if (m.text() === 'mic-call') mic.push(1); });
    await p.evaluateOnNewDocument(() => {
        localStorage.setItem('duel:quest:mute:v1', '1');
        if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => { console.log('mic-call'); return Promise.reject(new Error('no')); };
        const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window), pn = performance.now.bind(performance), dn = Date.now.bind(Date), st = window.setTimeout.bind(window); let on = false, t = 0, d = 0, id = 1e6; const q = new Map();
        window.requestAnimationFrame = f => { if (!on) return raf(f); q.set(++id, f); return id; }; window.cancelAnimationFrame = i => { if (!q.delete(i)) caf(i); };
        performance.now = () => (on ? t : pn()); Date.now = () => (on ? d : dn());
        window.setTimeout = (f, ms, ...a) => st(f, on && ms >= 5000 ? 1e8 : ms, ...a);
        window.__clock = v => { on = v; t = pn(); d = dn(); if (!v) { const l = [...q.values()]; q.clear(); l.forEach(f => raf(f)); } };
        window.__tick = ms => { for (let e = ms; e > 0; e -= 16) { const s = Math.min(16, e); t += s; d += s; const l = [...q.values()]; q.clear(); l.forEach(f => f(t)); } };
    });
    if (has('--nogl')) await p.evaluateOnNewDocument(() => { const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : f.call(this, t, ...a); }; });
    await p.goto(`${base}/word-duel/smash-lab`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(500);
    const shot = async n => { if (out) await p.screenshot({ path: `${out}/${W}-${nm}-${n}.jpg`, type: 'jpeg', quality: 82 }); }, tick = ms => p.evaluate(x => window.__tick(x), ms);
    for (const k of kinds) {
        nm = k; const n0 = errs.length; for (let i = 0; i < 20 && !await p.$('[data-smash]'); i++) { await p.evaluate(() => window.__clock(true)); await p.click(`[data-lab="${k}"]`); if (!await p.waitForSelector('[data-smash]', { timeout: 1500, polling: 100 }).catch(() => null)) { await p.evaluate(() => window.__clock(false)); await wait(500); } } await wait(700); // 作り直しの途中は 押しても出ないことがある
        ok(await p.$eval('[data-smash]', e => e.dataset.smashKind) === k.split('-')[0], `${W} ${k} 出る`); ok(!await p.$('[data-smash-mic]'), `${W} ${k} マイクのボタンが無い`);
        await tick(320); await wait(250); await shot('0start');
        await p.mouse.move(W * .3, H * .7); await p.mouse.down(); await tick(460); await wait(60); await shot('1half'); await tick(440); await wait(80); await shot('2full'); await p.mouse.up(); await wait(120);
        let at = 0; const to = async (ms, n) => { await tick(ms - at); at = ms; await wait(70); await shot(n); };
        if (more) { await to(48, '3b048'); } await to(120, '3b120'); if (more) await to(280, '4b280'); await to(450, '5b450'); if (more) await to(750, '6b750'); await to(1150, '7b1150');
        ok(await p.$eval('[data-smash]', e => e.dataset.smash === 'boom' && +e.dataset.smashK === 1), `${W} ${k} 強さ1で壊れる`); await tick(1200); await wait(200);
        const r = await p.evaluate(() => JSON.parse(document.querySelector('[data-lab-done]')?.dataset.labDone || 'null')); ok(r && r.k === 1 && r.just === true && r.dug >= 0, `${W} ${k} onDone ${JSON.stringify(r)}`);
        await p.evaluate(() => window.__clock(false)); ok(errs.length === n0, `${W} ${k} エラーなし ${errs[n0] || ''}`);
        if (quick) continue;
        // 本当の時計: 押して 0.9秒で離す
        await p.click(`[data-lab="${k}"]`); await p.waitForSelector('[data-smash=charge]'); await wait(700);
        await p.evaluate(() => { const T = window.__fr = []; let l = performance.now(); const f = t => { T.push(t - l); l = t; if (window.__fr === T) requestAnimationFrame(f); }; requestAnimationFrame(f); });
        await p.mouse.move(W * .5, H * .7); const t0 = Date.now(); await p.mouse.down(); await wait(930); await p.mouse.up(); const t1 = Date.now();
        const done = await p.waitForSelector('[data-lab-done]', { timeout: 6000 }).then(() => true, () => false), secs = (Date.now() - t1) / 1000;
        const fr = await p.evaluate(() => { const a = window.__fr.slice(2).sort((x, y) => x - y); window.__fr = null; return { n: a.length, mid: a[a.length >> 1], p95: a[Math.floor(a.length * .95)] }; });
        ok(done, `${W} ${k} 本当の時計で終わる 押す${((t1 - t0) / 1000).toFixed(2)}秒 壊れて${secs.toFixed(2)}秒 / 1コマ ${fr.mid?.toFixed(1)}ms 遅い方 ${fr.p95?.toFixed(1)}ms ${await p.evaluate(() => document.querySelector('[data-lab-done]')?.dataset.labDone)}`);
    }
    if (!quick) {
        // キーボード
        await p.click('[data-lab="rock"]'); await p.waitForSelector('[data-smash=charge]'); await wait(400); await p.keyboard.down('Space'); await wait(500); await p.keyboard.up('Space'); ok(await p.waitForSelector('[data-lab-done]', { timeout: 6000 }).catch(() => null), `${W} スペースで溜めて壊れる`);
        // とばす
        await p.click('[data-lab="ice"]'); await p.waitForSelector('[data-smash-skip]'); await wait(300); await p.click('[data-smash-skip]'); ok(await p.waitForSelector('[data-lab-done]', { timeout: 6000 }).catch(() => null), `${W} とばす`);
        // 何もしない: 5秒で勝手に進む
        await p.click('[data-lab="glass"]'); const t = Date.now(); await p.waitForSelector('[data-lab-done]', { timeout: 12000 }).catch(() => null); ok(Date.now() - t > 4900 && Date.now() - t < 9000, `${W} 放っておくと ${((Date.now() - t) / 1000).toFixed(1)}秒で進む`);
        // 続けて同じ壁は出ない
        const seen = []; for (let i = 0; i < 8; i++) { await p.click('[data-lab="any"]'); seen.push(await p.waitForSelector('[data-smash]').then(e => e.evaluate(x => x.dataset.smashKind))); await p.click('[data-smash-skip]'); await p.waitForSelector('[data-lab-done]', { timeout: 6000 }); }
        ok(seen.every((x, i) => !i || x !== seen[i - 1]), `${W} おまかせ ${seen.join(' ')}`);
        // auto
        await p.click('[data-lab-auto]'); await p.click('[data-lab="paper"]'); const a = await p.waitForSelector('[data-lab-done]', { timeout: 8000 }).then(e => e.evaluate(x => x.dataset.labDone), () => null); ok(a, `${W} auto ${a}`); await p.click('[data-lab-auto]');
        // 動きを減らす設定
        await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await p.click('[data-lab="paper"]'); await p.waitForSelector('[data-smash=charge]'); await wait(300); await p.click('[data-smash-skip]'); ok(await p.waitForSelector('[data-lab-done]', { timeout: 6000 }).catch(() => null), `${W} 動きを減らす設定でも終わる`);
    }
    ok(!mic.length, `${W} マイクを呼ばない`); ok(!errs.length, `${W} 画面のエラー ${errs.length} ${errs[0] || ''}`);
    if (sizes.indexOf(sizes.find(s => s[0] === W)) === 0) console.log('   描画', await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); const e = g?.getExtension('WEBGL_debug_renderer_info'); return g ? g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) : 'なし'; }));
    await p.close();
}
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
