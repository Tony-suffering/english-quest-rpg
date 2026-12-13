// 本番の最初の1分を見る: 初めての人が旅を開くと /word-duel/first に着くか、相棒を選ぶと言葉が出るか、正解の目印が出ていないか。
//   node scripts/duel-first-prod.mjs [絵の置き場]
import puppeteer from 'puppeteer';
const w = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }); const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => localStorage.setItem('duel:quest:mute:v1', '1'));
await p.goto('https://www.toniolab.com/word-duel/quest', { waitUntil: 'networkidle2', timeout: 120000 }); await w(3000);
const at = p.url().split('/').slice(3).join('/');
if (!/first/.test(at)) { console.log('まだ', at); await b.close(); process.exit(1); }
await p.click('[data-first-pick=grass]'); await p.waitForSelector('[data-first-word]', { timeout: 9000 }); await w(600);
const line = await p.$eval('[data-first-line]', x => x.textContent), word = await p.$eval('[data-first-word]', x => x.textContent), n = (await p.$$('.f-choice')).length;
const marks = (await p.$$('[data-first-choice]')).length;
const cut = await p.evaluate(async () => (await fetch('/duel/first/cut-grass.webp')).status);
if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/prod-first.jpg', type: 'jpeg', quality: 70 });
console.log('ok 本番: 旅を開くと', at, '/ 相棒:', line, '/ 言葉:', word, '/ 選ぶ数', n, '/ 正解の目印', marks, '/ 絵', cut); await b.close();
