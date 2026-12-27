// 次の日に来た人への声かけを見る: きのう当てた言葉(星1)が3つある記録で旅を開き、相棒の声かけが出るか、2回めは出ないか。
//   node scripts/duel-greet-look.mjs <絵の置き場>
import puppeteer from 'puppeteer';
const out = process.argv[2];
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const SEED = { el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }); const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument((seed, d) => {
    if (!localStorage.getItem('duel:quest:v1')) {
        localStorage.setItem('duel:quest:v1', JSON.stringify(seed));
        localStorage.setItem('duel:quest:stars:v1', JSON.stringify({ tw001: [d - 1], tw002: [d - 1], tw003: [d - 2, d - 1], tw004: [d] }));
    }
    localStorage.setItem('duel:quest:mute:v1', '1');
}, SEED, day);
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok  ' : 'だめ ') + t); if (!c) bad++; };
const seen = async () => {
    for (let i = 0; i < 30; i++) {
        const t = await p.evaluate(() => document.querySelector('[data-star-greet]')?.innerText.replace(/\n/g, ' ') || '');
        if (t) return t; await wait(150);
    }
    return '';
};
await p.goto('http://localhost:3043/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 });
const t1 = await seen(); ok(/3つ/.test(t1), '声かけが出る: ' + t1);
await wait(700); if (out) await p.screenshot({ path: out + '/greet.jpg', type: 'jpeg', quality: 70 });
await p.reload({ waitUntil: 'networkidle2' }); const t2 = await seen(); ok(!t2, '同じ日の2回めは 出ない');
console.log('だめ ' + bad); await b.close(); process.exit(bad ? 1 : 0);
