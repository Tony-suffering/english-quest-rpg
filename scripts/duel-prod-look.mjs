// 本番を 新しい人の目で見る: 旅を開いた最初の画面、相棒を選んだ直後、そして 森の入口と町(スマホ幅とPC幅)。絵を置き場に書くだけ。音は止めてある。
//   node scripts/duel-prod-look.mjs 絵の置き場 [--base https://www.toniolab.com]
import puppeteer from 'puppeteer';
const out = process.argv[2]; const bi = process.argv.indexOf('--base'); const BASE = bi > 0 ? process.argv[bi + 1] : 'https://www.toniolab.com';
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const SEED = { el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
const errs = [];
// 1. 新しい人
{
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('new: ' + String(e).slice(0, 200)));
    await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(2500);
    console.log('新しい人が着く所', p.url()); await p.screenshot({ path: `${out}/look-1new.jpg`, type: 'jpeg', quality: 72 });
    const pick = await p.$('[data-first-pick=water]'); if (pick) { await pick.click(); await wait(2500); await p.screenshot({ path: `${out}/look-2ask.jpg`, type: 'jpeg', quality: 72 }); }
    await ctx.close();
}
// 2. 森の入口と町
for (const [name, vp, area, pos] of [['3forest-sp', { width: 390, height: 844, isMobile: true, hasTouch: true }, null, { x: 11, y: 30 }], ['4forest-pc', { width: 1366, height: 700 }, null, { x: 11, y: 30 }], ['5forest-top', { width: 390, height: 844, isMobile: true, hasTouch: true }, null, { x: 11, y: 8 }], ['6town-pc', { width: 1366, height: 700 }, 507, { x: 12, y: 14 }]]) {
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + String(e).slice(0, 200)));
    await p.setViewport(vp);
    await p.evaluateOnNewDocument((seed, d, area, pos) => {
        localStorage.setItem('duel:quest:v1', JSON.stringify(seed));
        if (area) { localStorage.setItem('duel:quest:area:v1', String(area)); localStorage.setItem('duel:quest:areas:v1', `[${area}]`); }
        localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ [area || 500]: pos }));
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d)); localStorage.setItem('duel:quest:mute:v1', '1');
    }, SEED, day, area, pos);
    await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(4000);
    await p.screenshot({ path: `${out}/look-${name}.jpg`, type: 'jpeg', quality: 72 });
    await ctx.close();
}
console.log('画面の誤り', errs.length, errs.slice(0, 4).join(' | '));
await b.close();
