// 言葉の星(覚えた言葉が武器になる)を、裏の Chrome で通しで確かめる。音は止めてある。
//   当てて星1 → 別の日あつかいにして星2の言葉が配られる → 当てて極める → 極めた言葉を外して星が落ちる
//   node scripts/duel-stars-play.mjs --base http://localhost:3043 --out <絵の置き場>
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-stars'));
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m001: 100, m010: 60, m063: 40 }, day: 0, full: true, lvl: 500 };
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
const page = await browser.newPage(); const errs = []; setInterval(() => page.evaluate(() => (document.querySelector('[data-last-next]') || document.querySelector('[data-hunt-take]') || document.querySelector('[data-last-choice=right]:not(:disabled)') || document.querySelector('[data-smash=charge] [data-smash-skip]'))?.click()).catch(() => {}), 900).unref(); /* とどめの一文と岩割りは 当てて進める */ page.on('pageerror', e => errs.push(e.message));
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument(seed => {
    if (!localStorage.getItem('duel:quest:v1')) { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:hunt:v1', '5'); }
    localStorage.setItem('duel:quest:mute:v1', '1'); window.open = () => null;
}, SEED);
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const st = () => page.evaluate(() => { const d = document.querySelector('[data-hunt]'); return d ? { phase: d.dataset.hunt } : null; });
const until = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await st(); if (f(s)) return s; await wait(60); } throw new Error('待っても来ない ' + JSON.stringify(await st())); };
const stars = () => page.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:stars:v1') || '{}'));
const seats = () => page.evaluate(() => [...document.querySelectorAll('[data-hunt-seat]')].map(b => ({ k: +b.dataset.huntSeat, id: b.dataset.word, tier: +b.dataset.tier, stars: +b.dataset.stars, pw: +b.querySelector('b').textContent, off: b.disabled, w: b.querySelector('.hu-word')?.textContent })));
// 1回の勝負。pickSeat(席の一覧) で選ぶ席を決め、how で当てるか外すかを決める。最初の1手だけ指定し、あとは当てて終わらせる
const fight = async (name, pickSeat, how) => {
    await page.evaluate(() => window.__meet('m030')); await until(s => s?.phase === 'choose'); await wait(700);
    await page.screenshot({ path: `${OUT}/${name}-1-choose.png` });
    const first = await seats(), mine = pickSeat(first); let used = null;
    for (let k = 0; k < 6; k++) {
        const s = await until(x => !x || x.phase !== 'ask'); if (!s || s.phase !== 'choose') break; await wait(200);
        const now = await seats(), seat = k === 0 && mine ? mine : now.filter(x => !x.off).sort((a, z) => z.pw - a.pw)[0]; if (k === 0) used = seat;
        await page.click(`[data-hunt-seat="${seat.k}"]`); await until(x => x?.phase === 'ask'); await wait(800);
        await page.click(`[data-sk-choice=${k === 0 ? how : 'right'}]`); await wait(900); if (k === 0) await page.screenshot({ path: `${OUT}/${name}-2-hit.png` });
        await until(x => !x || x.phase !== 'ask');
    }
    if ((await st())?.phase === 'bet') await page.click('[data-hunt-take]');
    await until(x => !x || x.phase === 'end'); await wait(500); await page.screenshot({ path: `${OUT}/${name}-3-end.png` });
    const endText = await page.evaluate(() => document.querySelector('[data-hunt-stars]')?.innerText || '');
    await until(x => !x, 20000); await wait(3000);
    await page.evaluate(() => [...document.querySelectorAll('button')].find(x => /野原へ戻る/.test(x.textContent || ''))?.click()); await wait(1500);
    return { first, used, endText: endText.replace(/\n/g, ' / ') };
};
try {
    await page.goto(BASE + '/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 }); await wait(2500);
    await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(2400);
    // 1. 星なしで始めて、当てる → 星1
    const a = await fight('a', s => s.find(x => x.tier === 0) || s[0], 'right'); const s1 = await stars();
    say(a.first.every(x => x.stars === 0) && (s1[a.used.id] || []).length === 1 && /覚えた。あした当てると/.test(a.endText), `当てて星1 | ${a.used.w} 強さ ${a.used.pw} | 記録 ${Object.keys(s1).length}語 | ${a.endText.slice(0, 70)}`);
    // 2. きのう・おとといに当てたことにする → 星2の言葉が配られて強い → 当てて極める
    await page.evaluate(d => { const s = JSON.parse(localStorage.getItem('duel:quest:stars:v1')); for (const k in s) s[k] = [d - 2, d - 1]; localStorage.setItem('duel:quest:stars:v1', JSON.stringify(s)); }, day);
    const b = await fight('b', s => s.find(x => x.stars === 2), 'right'); const s2 = await stars();
    say(!!b.used && b.used.stars === 2 && b.used.pw > a.used.pw && (s2[b.used.id] || []).length === 3 && /極めた/.test(b.endText), `星2が配られて極めた | ${b.used?.w} 強さ ${b.used?.pw}(星なしは ${a.used.pw}) | ${b.endText.slice(0, 60)}`);
    // 3. 極めた言葉(いちばん強い)を外す → 星が落ちる
    await page.evaluate(d => { const s = JSON.parse(localStorage.getItem('duel:quest:stars:v1')); for (const k in s) s[k] = [d - 3, d - 2, d - 1]; localStorage.setItem('duel:quest:stars:v1', JSON.stringify(s)); }, day);
    const c = await fight('c', s => s.find(x => x.stars === 3), 'wrong'); const s3 = await stars();
    say(!!c.used && c.used.stars === 3 && c.used.pw > b.used.pw && (s3[c.used.id] || []).length === 2 && /星が落ちた/.test(c.endText), `極めた言葉を外して星が落ちた | ${c.used?.w} 強さ ${c.used?.pw} | 席 ${c.first.map(x => `${x.w}:星${x.stars}:${x.pw}`).join(' ')} | ${c.endText.slice(0, 50)}`);
} catch (e) { bad++; console.log('NG ', e.message.slice(0, 300)); try { await page.screenshot({ path: `${OUT}/ERR.png` }); } catch { /* 無視 */ } }
if (errs.length) { bad++; console.log('   エラー', errs.slice(0, 3).join(' || ')); }
console.log('だめ', bad); await browser.close(); process.exit(bad ? 1 : 0);
