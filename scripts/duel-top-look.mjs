// 野原の上の帯(quest/TopBar.tsx)と「きょう」の引き出し・実力の表・バッジ試験を 実写で確かめる。音は止めてある。
// 使い方: node scripts/duel-top-look.mjs --base http://localhost:3061 --out <絵の置き場>
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3061'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-top')); fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const dayNo = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const miss = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['tw' + String(i + 60).padStart(3, '0'), [0, 1]]));
const stars = Object.fromEntries(Array.from({ length: 34 }, (_, i) => ['tw' + String(i + 1).padStart(3, '0'), [dayNo - 3]]));
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro'], mxp: { m001: 400, m010: 120, m063: 80 }, day: 0, full: true, lvl: 500 };
const browser = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
let bad = 0;
await Promise.all([['sp', 390, 844], ['small', 360, 640], ['pc', 1440, 800]].map(async ([n, w, h]) => {
    const page = await (await browser.createBrowserContext()).newPage(), errs = [], res = {};
    page.on('pageerror', e => errs.push(e.message));
    await page.setViewport({ width: w, height: h, isMobile: w < 768, hasTouch: w < 768 });
    await page.evaluateOnNewDocument((s, st, ms) => { if (!localStorage.getItem('duel:quest:v1')) { localStorage.setItem('duel:quest:v1', JSON.stringify(s)); localStorage.setItem('duel:quest:stars:v1', JSON.stringify(st)); localStorage.setItem('duel:quest:resp:v1', JSON.stringify(ms)); } localStorage.setItem('duel:quest:mute:v1', '1'); }, SEED, stars, miss);
    const shot = k => page.screenshot({ path: `${OUT}/${n}-${k}.png` }), tap = async q => { await page.waitForSelector(q, { timeout: 8000 }); await page.click(q); await wait(700); };
    try {
        await page.goto(BASE + '/word-duel/quest', { waitUntil: 'load', timeout: 90000 }); await wait(3500);
        await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(2500); await shot('1-field');
        res.top = await page.evaluate(() => { const e = document.querySelector('[data-field-top]'); return { h: Math.round(e.getBoundingClientRect().height), buttons: e.querySelectorAll('button').length, over: document.documentElement.scrollWidth > innerWidth }; });
        await tap('[data-today-open]'); await shot('2-today'); res.near = await page.$$eval('[data-today-sheet] [data-near-item]', a => a.length); await tap('[data-today-close]');
        if (await page.$('[data-go-open]')) { await tap('[data-go-open]'); res.go = !!await page.$('[data-go-board]'); await tap('[data-go-close]'); }
        await tap('[data-score-open]'); await wait(900); await page.evaluate(() => document.querySelector('[data-p5-types]')?.scrollIntoView({ block: 'center' })); await wait(300); await shot('3-score'); res.types = await page.$$eval('[data-p5-type]', a => a.length); await tap('[data-score-close]');
        // 点が出ている人の とどめの一文: 当てると点が動くか
        if (n !== 'small') {
            await page.evaluate(() => { localStorage.setItem('duel:quest:hunt:v1', '5'); window.__meet('m030'); });
            const t = Date.now(); while (Date.now() - t < 40000) {
                if (await page.$('[data-last-choice=right]')) { await wait(500); await page.click('[data-last-choice=right]'); await wait(1800); await shot('4-line'); res.move = await page.$eval('[data-score-move]', e => e.dataset.scoreMove).catch(() => ''); break; }
                const p = await page.$eval('[data-hunt]', e => e.dataset.hunt).catch(() => ''); if (p === 'choose') await page.evaluate(() => [...document.querySelectorAll('[data-hunt-seat]:not(:disabled)')].sort((a, b) => +b.dataset.tier - +a.dataset.tier)[0]?.click()); else if (p === 'ask') await page.evaluate(() => document.querySelector('[data-sk-choice=right]:not(:disabled)')?.click());
                await wait(500);
            }
            if (!res.move) bad++;
        } else {
            // バッジ試験: 模試11〜23 の問題が出て、答えが残るか
            await page.evaluate(() => window.__exam(500)); await page.waitForSelector('[data-trial=ask]', { timeout: 12000 }); await wait(600); await shot('5-exam');
            await page.evaluate(() => { const e = document.querySelector('[data-trial]'); e.querySelector(`[data-trial-pick="${e.dataset.trialA}"]`).click(); }); await page.waitForSelector('[data-trial=why]', { timeout: 9000 }); await shot('6-exam-done');
            res.exam = Object.keys(await page.evaluate(() => JSON.parse(localStorage.getItem('toeic:items:v1') || '{}'))); if (!res.exam.length || res.exam.some(k => +k.split('-')[0] < 11)) bad++;
        }
        if (res.top.buttons > 5 || res.top.over || res.types !== 7) bad++;
    } catch (e) { bad++; res.err = e.message.slice(0, 160); await shot('ERR'); }
    if (errs.length) { bad++; res.errs = [...new Set(errs)].slice(0, 3); }
    console.log(n, JSON.stringify(res));
}));
await browser.close(); console.log('だめ', bad); process.exit(bad ? 1 : 0);
