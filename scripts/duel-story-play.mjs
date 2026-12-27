// 物語だけを通す頁(/word-duel/story)と、旅の中の「英語をとばす」の検査
//   node scripts/duel-story-play.mjs [--only list,koe,rai,oto,chiku,garan,hino,skip,fight] [--out dir] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844), only = arg('--only', '');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = async (save, path) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 }); p.errs = []; p.on('pageerror', e => p.errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) p.errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument(d => { localStorage.setItem('duel:quest:mute:v1', '1'); localStorage.setItem('duel:quest:skip:v1', '1'); if (d && !localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d)); }, save);
    await p.goto(base + path, { waitUntil: 'domcontentloaded', timeout: 120000 }); return p;
};
const SAVE = { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m003', 'm012', 'm149'], land: 900, badges: [500, 600, 700, 800, 900], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500', 'v900', 'first_500', 'kai_500', 'gate_500', 'arrive_900', 'legend_caught'], beat: ['gym900', 'boss900'], mxp: { m003: 3000, m012: 1500, m149: 1500 }, day: 0, full: true, lvl: 500, caughtAt: Date.now(), qdone: [] };
/** 画面を押して進める。止まったら だめ */
const walk = async (p, from, to, tag) => {
    const seen = []; let still = 0, last = ''; const t0 = Date.now();
    while (Date.now() - t0 < 280000) {
        const s = await p.evaluate(() => { const r = document.querySelector('[data-koe-root], .ko-root'), k = r && ['koe', 'rai', 'oto', 'chiku', 'garan', 'hino', 'kori'].map(x => r.dataset[x]).find(Boolean); return { s: document.querySelector('[data-story]')?.dataset.story, k, l: document.querySelector('[data-koe-line]')?.dataset.koeLine, t: document.querySelector('[data-talk]')?.dataset.talk, body: document.body.innerText.length }; });
        if (s.s !== seen.at(-1)) { seen.push(s.s); if (out) { await wait(700); await p.screenshot({ path: `${out}/${tag}-${seen.length}.jpg`, type: 'jpeg', quality: 70 }); } }
        if (s.s === to) return seen;
        const now = JSON.stringify(s); still = now === last ? still + 1 : 0; last = now; if (still > 130) { ok(false, `${tag}: 止まった ${now}`); if (out) await p.screenshot({ path: `${out}/NG-${tag}.jpg` }); return seen; }
        await p.evaluate(() => { const q = x => document.querySelector(x); const e = q('[data-talk]') || q('[data-koe-line]') || q('[data-chiku-reply]') || q('[data-oto-call]') || q('[data-garan-ask="yes"]') || q('[data-hino-ask="yes"]') || q('[data-kori-ask="yes"]') || [...document.querySelectorAll('.ko-root button')].find(x => /-(title|name|close|chase|seek|next)$/.test(Object.keys(x.dataset)[0]?.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) || '')) || [...document.querySelectorAll('.ko-root button')].at(-1); e?.click(); });
        await wait(110);
    }
    ok(false, `${tag}: 時間切れ ${seen.at(-1)}`); return seen;
};
const V = ['koe', 'rai', 'oto', 'chiku', 'garan', 'hino', 'kori'];
const T = {
    list: async () => { const p = await page(null, '/word-duel/story'); await p.waitForSelector('[data-chap="500"]'); await p.waitForFunction(() => Object.keys(document.querySelector('[data-chap]') || {}).some(k => k.startsWith('__react')), { timeout: 60000 }); await wait(1500); if (out) await p.screenshot({ path: `${out}/list.jpg`, fullPage: true }); await p.click('[data-chap="500"]'); await wait(300); const s = await walk(p, '500:0', 'koe:0', '1部'); ok(s.at(-1) === 'koe:0', `第1部を通すと 声の国へ続く(場面 ${s.length})`); ok(!await p.evaluate(() => localStorage.getItem('duel:quest:v1')), '旅の記録を作らない'); ok(!p.errs.length, `画面のエラー ${p.errs.length} ${p.errs[0] || ''}`); },
    ...Object.fromEntries(V.map((v, i) => [v, async () => { const p = await page(null, '/word-duel/story'); await p.waitForSelector(`[data-chap="${v}"]`); await p.waitForFunction(() => Object.keys(document.querySelector('[data-chap]') || {}).some(k => k.startsWith('__react')), { timeout: 60000 }); await wait(1200); await p.click(`[data-chap="${v}"]`); await wait(300); const to = i + 1 < V.length ? `${V[i + 1]}:0` : 'list', s = await walk(p, `${v}:0`, to, v); ok(s.at(-1) === to, `${v}: 英語なしで最後まで → ${to}`); ok(!p.errs.length, `${v}: 画面のエラー ${p.errs.length} ${p.errs[0] || ''}`); }])),
    skip: async () => { await Promise.all(V.map(async (v, i) => { const p = await page({ ...SAVE, party: [...SAVE.party, 'm152', 'm153', 'm154'].slice(0, 3 + i), seen: [...SAVE.seen, 'koe_night', 'rai_night', 'oto_dawn', 'chiku_night'] }, '/word-duel/quest?back'); await wait(4000); await p.waitForSelector('[data-goto]', { timeout: 40000 }); await p.evaluate(() => document.querySelector('[data-goto]').click()); await p.waitForSelector('[data-koe-skip]', { timeout: 40000 }); await wait(1200); if (out) await p.screenshot({ path: `${out}/skip-${v}.jpg`, type: 'jpeg', quality: 75 }); await p.click('[data-koe-skip]'); await wait(900); const st = await p.$eval('.ko-root', (e, v) => e.dataset[v], v); ok(st === { koe: 'howl', rai: 'trap', oto: 'call', chiku: 'mem' }[v], `旅の中: ${v} を とばす → ${st}`); ok(!p.errs.length, `旅 ${v}: エラー ${p.errs.length} ${p.errs[0] || ''}`); })); },
    fight: async () => { const p = await page({ ...SAVE, party: ['m003', 'm012', 'm149', 'm152', 'm153', 'm154', 'm155'] }, '/word-duel/quest?back'); await wait(7000); await p.evaluate(() => window.__fight('m150', 'boss', 900)); await p.waitForSelector('[data-skip-en]', { timeout: 15000 }); await wait(4500); if (out) await p.screenshot({ path: `${out}/fight.jpg`, type: 'jpeg', quality: 75 }); await p.click('[data-skip-en]'); await p.waitForSelector('[data-res]', { timeout: 9000 }); const t = await p.$eval('[data-res]', x => x.innerText.slice(0, 60)); ok(/勝利/.test(t), `戦いを とばすと 勝ち ${t.replace(/\n/g, ' ')}`); await wait(800); ok(!await p.$('[data-skip-en]'), '終わったら「とばす」は消える'); ok(!p.errs.length, `戦い: エラー ${p.errs.length} ${p.errs[0] || ''}`); },
};
await Promise.all(Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(async ([k, f]) => { try { await f(); } catch (e) { ok(false, `${k} ${e.message.slice(0, 200)}`); } }));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
