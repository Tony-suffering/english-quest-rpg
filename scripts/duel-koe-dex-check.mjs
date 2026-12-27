import puppeteer from 'file:///C:/Users/thaat/Desktop/フォルダ/english-quest-rpg/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const wait = ms => new Promise(r => setTimeout(r, ms)), out = process.argv[2];
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }), p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const errs = [], nf = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) nf.push(r.url()); });
await p.evaluateOnNewDocument(d => { localStorage.setItem('duel:quest:mute:v1', '1'); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d)); }, { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m155', 'm003', 'm012', 'm149'], land: 900, badges: [500, 600, 700, 800, 900], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v900', 'arrive_900', 'koe_night', 'first_500', 'kai_500', 'gate_500'], beat: ['gym900', 'boss900'], mxp: { m155: 1452, m003: 3000 }, day: 0, full: true, lvl: 500 });
await p.goto('http://localhost:3061/word-duel/quest?back', { waitUntil: 'networkidle2', timeout: 120000 }); await p.waitForFunction(() => window.__fight, { timeout: 45000 }); await wait(2500);
await p.screenshot({ path: `${out}/d0.jpg` }); console.log('koe', await p.$('[data-koe]') ? 'だめ 夜が出た' : 'ok 出ない');
p.on('framenavigated', f => console.log('移動', f.url())); await p.evaluate(() => { window.__fight('m150', 'boss', 900); return 1; }).catch(e => console.log('NG', e.message)); await wait(4500); await p.screenshot({ path: `${out}/d1.jpg` }); console.log('戦い', await p.evaluate(() => document.body.innerText.includes('チクオンジ')), await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 260)));
await p.reload({ waitUntil: 'networkidle2' }); await wait(2500);
await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => /城の子/.test(b.textContent)); x?.click(); }); await wait(900);
await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => /図鑑/.test(b.textContent)); x?.click(); }); await wait(1200);
await p.screenshot({ path: `${out}/d2.jpg` }); const c = await p.$('[data-dex=m155]'); console.log('図鑑', !!c, await p.$eval('[data-dex-top]', x => x.textContent).catch(() => '')); if (c) { await c.click(); await wait(700); await p.screenshot({ path: `${out}/d3.jpg` }); }
console.log('エラー', errs, '404', nf); await b.close();
