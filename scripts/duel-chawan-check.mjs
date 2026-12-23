// 第0話「さめた茶碗」を最後まで読み、全部の行を撮って1枚に並べる。 node scripts/duel-chawan-check.mjs <置き場> [--base http://localhost:3043] [--wide]
import puppeteer from 'puppeteer';
import sharp from 'sharp';
const out = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, wide = process.argv.includes('--wide');
const [W, H] = wide ? [1280, 720] : [390, 844], tw = wide ? 480 : 234, th = Math.round(tw * H / W), wait = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }), p = await b.newPage(), err = []; await p.setViewport({ width: W, height: H });
p.on('pageerror', e => err.push(String(e))); p.on('console', m => m.type() === 'error' && err.push(m.text())); p.on('response', r => r.status() >= 400 && err.push(`${r.status()} ${r.url()}`));
await p.goto(arg('--base', 'http://localhost:3043') + '/word-monsters/chawan', { waitUntil: 'networkidle2', timeout: 60000 });
const shots = [], snap = async () => { shots.push(await sharp(await p.screenshot({ type: 'jpeg', quality: 80 })).resize(tw, th).toBuffer()); };
await wait(500); await snap(); await p.click('[data-chawan-start]'); let last = '', n = 0;
const key = () => p.evaluate(() => { const m = document.querySelector('[data-chawan]'); return `${m.dataset.chawan}:${m.dataset.line}`; });
while (n++ < 700) {
    const k = await key(); if (k.startsWith('end')) { await wait(1500); await snap(); break; }
    if (k !== last) { last = k; await wait(wide ? 500 : 750); await p.mouse.click(W / 2, H / 2); await wait(60); await snap(); }
    if (await key() === k) { await p.mouse.click(W / 2, H / 2); await wait(70); }
}
const cols = wide ? 6 : 12, rows = Math.ceil(shots.length / cols), half = wide ? rows : Math.ceil(rows / 2);
for (let s = 0; s * half < rows; s++) { const part = shots.slice(s * half * cols, (s + 1) * half * cols); await sharp({ create: { width: cols * tw, height: half * th, channels: 3, background: '#333' } }).composite(part.map((input, i) => ({ input, left: (i % cols) * tw, top: Math.floor(i / cols) * th }))).jpeg({ quality: 84 }).toFile(`${out}/chawan-${wide ? 'w' : 'p'}${s}.jpg`); }
console.log('枚数', shots.length, 'エラー', err.length ? err.slice(0, 5) : 'なし', 'はみ出し', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)); await b.close();
