// 最初の1分(/word-duel/first)を 新しい人として通す。相棒を選ぶ → 1回わざと外す → 3回当てる → 勝ち → 旅へ。
//   node scripts/duel-first-play.mjs [--el fire] [--out dir] [--base http://localhost:3043]
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const el = arg('--el', 'fire'), out = arg('--out', ''), base = arg('--base', 'http://localhost:3043');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }); const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
const shot = async n => { if (out) await p.screenshot({ path: `${out}/first-${el}-${n}.jpg`, type: 'jpeg', quality: 70 }); };
const t0 = Date.now();
await p.goto(`${base}/word-duel/first?old`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(1500); await shot('0tale');
ok(await p.$('[data-first-tale]'), 'はじまりの語りが出る');
for (let i = 0; i < 6 && await p.$('[data-first-tale]'); i++) { await p.click('[data-first-tale]'); await wait(350); if (i === 2) await shot('0tale3'); }   // はじまりの語りを 送る
await wait(900); await shot('1pick');
ok(await p.$(`[data-first-pick=${el}]`), '相棒が3体ならぶ');
await p.click(`[data-first-pick=${el}]`); await p.waitForSelector('[data-first-word]', { timeout: 8000 }); await wait(500); await shot('2ask');
const line0 = await p.$eval('[data-first-line]', x => x.textContent); ok(/\S/.test(line0), `相棒がしゃべる: ${line0}`);
// わざと外す
const w0 = await p.$eval('[data-first-word]', x => x.dataset.firstWord);
await p.click('[data-first-choice=wrong]'); await wait(900); await shot('3miss');
ok(await p.$eval('[data-first]', x => x.dataset.first) === 'miss', '外すと 相棒が受ける'); await wait(2200);
const seen = [];
for (let i = 0; i < 3; i++) {
    await p.waitForSelector('[data-first-choice=right]:not([disabled])', { timeout: 8000 }); await wait(350);
    seen.push(await p.$eval('[data-first-word]', x => x.dataset.firstWord));
    await p.click('[data-first-choice=right]'); await wait(520);
    if (i === 0) { ok(await p.$('[data-first-cut]'), '当てると 切り込みが入る'); await shot('4cut'); }
    await wait(900); if (i === 0) await shot('5strike'); await wait(1300);
}
ok(seen.includes(w0), `外した言葉が もう一度出る(${w0})`);
await p.waitForSelector('[data-first-win]', { timeout: 8000 }); await wait(1600); await shot('6win');
const secs = Math.round((Date.now() - t0) / 1000); ok(secs < 60, `開いてから勝ちまで ${secs}秒`);
const st = await p.evaluate(() => ({ stars: Object.keys(JSON.parse(localStorage.getItem('duel:quest:stars:v1') || '{}')).length, save: JSON.parse(localStorage.getItem('duel:quest:v1') || 'null') }));
ok(st.stars === 3, `星のついた言葉 ${st.stars}`); ok(st.save?.party?.length === 2 && st.save.el === el && await p.$('[data-first-join]'), '野生が仲間になって 旅の記録ができる(2体)');
await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle2', timeout: 120000 }), p.click('[data-first-go]')]); await wait(3500); await shot('7field');
ok(/word-duel\/quest/.test(p.url()) && await p.evaluate(() => /はじまりの森/.test(document.body.innerText)), `旅の地図に立つ ${p.url().split('/').slice(3).join('/')}`);
ok(!errs.length, `画面のエラー ${errs.length} ${errs[0] || ''}`);
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
