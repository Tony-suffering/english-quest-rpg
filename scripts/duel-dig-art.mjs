// 叫んで掘れの看板の絵(public/duel/dig/wide.webp と og.jpg)の元を、実際の遊びから撮る。
// 使い方: node scripts/duel-dig-art.mjs <絵の置き場>  → w0〜w5.png から選んで wide.webp に、og.png を og.jpg にする
import puppeteer from 'puppeteer';
const out = process.argv[2], URL = 'http://localhost:3043/word-monsters/dig', wait = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ headless: true, args: ['--mute-audio', '--use-gl=angle', '--enable-gpu'] }), p = await b.newPage();
await p.setViewport({ width: 1600, height: 900 }); await p.goto(URL, { waitUntil: 'load', timeout: 120000 }); await p.waitForSelector('[data-dig-start]:not(:disabled)', { timeout: 120000 }); await p.click('[data-dig-start]');
await p.addStyleTag({ content: '.dg-top,.dg-coach,.dg-splash,.dg-near,.dg-boom,nextjs-portal{display:none!important}' }); await wait(1700);
await p.evaluate(() => { const e = window.__dig; e.pals = e.crowd.filter((_, i) => i % 11 === 3).slice(0, 5).map(q => ({ ...q, x: e.x, y: e.y })); e.pals.forEach(q => e.load(q.img)); });
const k = (c, t) => p.evaluate((c, t) => window.dispatchEvent(new KeyboardEvent(t, { code: c })), c, t);
await k('ArrowLeft', 'keydown'); await wait(450); await k('ArrowLeft', 'keyup'); await p.evaluate(() => window.__dig.fill(100)); await k('ArrowRight', 'keydown');
for (let i = 0; i < 6; i++) { await wait(60); await p.screenshot({ path: `${out}/w${i}.png` }); if (i === 1) await k('ArrowDown', 'keydown'); }
await p.goto(URL, { waitUntil: 'load' }); await p.setViewport({ width: 1200, height: 630 });
await p.addStyleTag({ content: '.dg-go,.dg-mic,.dg-rec,.dg-title a,nextjs-portal{display:none!important}.dg-title h1{font-size:170px!important}.dg-title h1 span{display:inline-block!important}.dg-tin{width:1100px!important}.dg-title p{font-size:40px!important}' });
await wait(1800); await p.screenshot({ path: `${out}/og.png` }); await b.close();
