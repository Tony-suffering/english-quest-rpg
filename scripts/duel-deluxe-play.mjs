// 節目の場面(quest/Deluxe.tsx)を /word-duel/deluxe-lab で1つずつ通す。はみ出し・終わるまでの時間・後始末・画面のエラーを見る。
//   node scripts/duel-deluxe-play.mjs [--only evo,win] [--size 390] [--out dir] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), only = arg('--only', '').split(',').filter(Boolean), size = arg('--size', '');
const SIZES = [[360, 640], [390, 844], [1440, 900]].filter(s => !size || String(s[0]) === size);
// [開く場面, 撮る時刻(ミリ秒), 自分で終わるまでの上限(無ければボタンで終える)]
const RUNS = [
    ['evo&id=m002', [600, 2300, 3700, 5200, 8400]], ['evo&id=m006', [5200, 6000]], ['evo&id=m011', [3700, 5200, 8400]], ['evo&id=m018', [5400, 6200]],
    ['win', [450, 950, 1350, 2400, 3050], 4000], ['win&k=short', [600, 950], 1700], ['win&k=six', [500, 2400], 4000], ['win&k=one', [500, 2400, 3050], 4000],
    ['badge&n=0', [450, 1700, 2700, 3650, 4200, 4500, 6300]], ['badge&n=4', [2800, 6300]],
    ['land&n=1', [500, 1500, 2700], 3700], ['land&n=0', [2700], 3700], ['land&n=4', [2700], 3700],
    ['wlv&n=20', [500, 1300, 3600]], ['wlv&n=400', [500, 1300, 2350, 3600]],
].filter(r => !only.length || only.some(o => r[0].startsWith(o)));
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log(`${c ? 'ok ' : 'だめ'} ${t}`); };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
/** 字が画面の外へ出ていないか(飛んでいる途中・割れて動く半分・後ろの飾りは数えない) */
const spill = p => p.evaluate(() => { const W = innerWidth, H = innerHeight, o = []; for (const e of document.querySelectorAll('[data-dx] .dl-slam, [data-dx] .dl-go, [data-dx] .dl-tease, [data-dx] .dl-say, [data-dx] .dl-line, [data-dx] .dl-sig span, [data-dx] .dl-pop, [data-dx] .dl-move, [data-dx] .dl-count, [data-dx] .dl-cloud b, [data-dx] .dl-lvbox *, [data-dx] .dl-wall b, [data-dx] .dl-tate span')) { if (e.closest('.dl-half')) continue; const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); if (q.width && (q.left < -1 || q.right > W + 1 || q.bottom > H + 1 || q.top < -1)) o.push(`${e.className || e.tagName}「${e.textContent.slice(0, 14)}」${[q.left, q.right, q.top, q.bottom].map(Math.round)}`); } return o; });
for (const [W, H] of SIZES) for (const [s, shots, max] of RUNS) {
    const p = await b.newPage(), errs = []; await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    p.on('pageerror', e => errs.push(String(e).slice(0, 160))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); }); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-60)); });
    await p.evaluateOnNewDocument(() => localStorage.setItem('duel:quest:mute:v1', '1'));
    await p.goto(`${base}/word-duel/deluxe-lab`, { waitUntil: 'networkidle2', timeout: 120000 });
    // 1回めは絵を読ませるためだけに開き、2回めを計る
    const name = `${W}-${s.replace(/&\w+=/g, '-')}`, key = s.split('&')[0], open = () => p.evaluate(u => { history.replaceState(null, '', `?s=${u}`); }, s);
    await open(); await p.reload({ waitUntil: 'networkidle2' }); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector(`[data-dx=${key}]`, { timeout: 60000 });
    const t0 = Date.now(), out0 = []; let last = 0;
    for (const t of shots) { const d = t - (Date.now() - t0); if (d > 0) await wait(d); if (!await p.$(`[data-dx=${key}]`)) { out0.push(`${t}ms に もう終わっている`); break; } if (out) await p.screenshot({ path: `${out}/${name}-${t}.jpg`, type: 'jpeg', quality: 74 }); last = Date.now() - t0; }
    const sp = await spill(p);
    if (max) { await p.waitForSelector('[data-lab]', { timeout: 9000 }).catch(() => { }); const sec = Date.now() - t0; ok(await p.$('[data-lab]') && sec < max + (out ? 900 : 0), `${name} 自分で終わる ${sec}ms`); }
    else { ok(await p.$('[data-dx-go]'), `${name} 終わりのボタンが出る(${last}ms)`); await p.evaluate(() => document.querySelector('[data-dx-go]')?.click()); await wait(200); ok(await p.$('[data-lab]'), `${name} ボタンで終わる`); }
    ok(!sp.length && !out0.length && !errs.length, `${name} はみ出し ${sp.join(' / ') || 'なし'} ${out0.join()} エラー ${errs[0] || 'なし'}`);
    await p.close();
}
await b.close(); console.log(`だめ ${bad}`); process.exit(bad ? 1 : 0);
