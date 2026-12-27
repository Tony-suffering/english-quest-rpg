// 本番の ことのは町を見る: 森の入口の左下から歩いて町に入れるか、町の絵が出るか、こわれた物が8つ立っているか、ぶつかると ことだまが開いて 正解の目印が出ていないか。
//   node scripts/duel-town-prod.mjs [絵の置き場]
import puppeteer from 'puppeteer';
const out = process.argv[2] || '';
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const SEED = { el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }); const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument((seed, d) => {
    if (!localStorage.getItem('duel:quest:v1')) {
        localStorage.setItem('duel:quest:v1', JSON.stringify(seed));
        localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 500: { x: 1, y: 33 } }));
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d));
    }
    localStorage.setItem('duel:quest:mute:v1', '1');
}, SEED, day);
await p.goto('https://www.toniolab.com/word-duel/quest', { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3000);
await p.keyboard.press('ArrowLeft'); await wait(2500);
const area = await p.evaluate(() => localStorage.getItem('duel:quest:area:v1'));
if (area !== '507') { console.log('まだ 町に入れない 場所', area); await b.close(); process.exit(1); }
await wait(2500);
const n = await p.evaluate(() => document.querySelectorAll('[data-spell=broken]').length);
const art = await p.evaluate(async () => (await fetch('/duel/map/507.webp')).status);
if (out) await p.screenshot({ path: out + '/prod-town.jpg', type: 'jpeg', quality: 72 });
// 通りを左へ歩いて、金庫(15,13)の下から ぶつかる
for (let i = 0; i < 7; i++) { await p.keyboard.press('ArrowLeft'); await wait(330); }
await p.keyboard.press('ArrowUp'); await wait(1200);
const open = await p.evaluate(() => document.querySelector('[data-spell-game]')?.getAttribute('data-spell-game') || '');
const marks = await p.evaluate(() => document.querySelectorAll('[data-spell-opt]').length);
const words = await p.evaluate(() => [...document.querySelectorAll('[data-spell-game] button')].map(x => x.textContent).slice(0, 3).join(' / '));
if (out) await p.screenshot({ path: out + '/prod-town-spell.jpg', type: 'jpeg', quality: 72 });
console.log('ok 本番: 町に入れた / こわれた物', n, '/ 町の絵', art, '/ ことだま', open, '/ 言葉', words, '/ 正解の目印', marks);
await b.close();
