// 行き先の板を 手元で見る: 森の入口で「行き先」を押す → 板が出る → 町へ「行く」→ 町に着く → 板から渓流へ → 渓流に着く。音は止めてある。
//   node scripts/duel-go-board.mjs [--out 絵の置き場] [--base http://localhost:3043]
import puppeteer from 'puppeteer';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const BASE = arg('--base') || 'http://localhost:3043', OUT = arg('--out');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
for (const [name, vp] of [['sp', { width: 390, height: 844, isMobile: true, hasTouch: true }], ['pc', { width: 1366, height: 700 }]]) {
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); await p.setViewport(vp);
    await p.evaluateOnNewDocument((d) => {
        if (localStorage.getItem('duel:quest:v1')) return;
        localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 }));
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d)); localStorage.setItem('duel:quest:mute:v1', '1');
    }, day);
    const shot = async n => { if (OUT) await p.screenshot({ path: `${OUT}/go-${name}-${n}.jpg`, type: 'jpeg', quality: 72 }); };
    try {
        await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3000); await shot('0map');
        say(!!(await p.$('[data-go-open]')), `${name}: 森の入口に「行き先」のボタン`);
        await p.click('[data-go-open]'); await wait(500); await shot('1board');
        const rows = await p.$$eval('[data-go-row]', x => x.length), can = await p.$$eval('[data-go]', x => x.map(e => e.getAttribute('data-go')).join(','));
        say(rows === 8 && can === '501,507', `${name}: 板に 8つの場所、はじめから行けるのは 渓流と町 (${rows} / ${can})`);
        await p.click('[data-go="507"]'); await wait(3600); await shot('2town');
        say(await p.evaluate(() => localStorage.getItem('duel:quest:area:v1')) === '507', `${name}: 町に着いた`);
        await p.click('[data-go-open]'); await wait(500); await p.click('[data-go="501"]'); await wait(3600); await shot('3river');
        say(await p.evaluate(() => localStorage.getItem('duel:quest:area:v1')) === '501', `${name}: 町から 渓流に着いた`);
        await p.click('[data-go-open]'); await wait(500); await p.click('[data-go="500"]'); await wait(3200);
        say(await p.evaluate(() => localStorage.getItem('duel:quest:area:v1')) === null, `${name}: 森の入口に戻れた`);
        await p.keyboard.press('ArrowUp'); await wait(600);
        say(!(await p.$('[data-go-board]')), `${name}: 戻ったあと 歩ける(板が残っていない)`);
    } catch (e) { bad++; console.log('NG ', name, e.message.slice(0, 200)); }
    await ctx.close();
}
console.log('だめ', bad);
await b.close();
