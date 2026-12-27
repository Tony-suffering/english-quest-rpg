// 会心と連を 目で見る: 速く当てる → 会心の絵、ゆっくり当てる → ふつう、5連 → 石、外す → 連が切れる。音は止めてある。
//   node scripts/duel-chain-look.mjs --out <絵の置き場> [--base http://localhost:3043]
import fs from 'fs'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', '');
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const SEED = { el: 'fire', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro'], mxp: { m001: 400, m010: 120, m063: 80 }, day: 0, full: true, lvl: 500 };
const b = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
const page = await b.newPage(); await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const errs = []; page.on('pageerror', e => errs.push(e.message.slice(0, 160))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await page.evaluateOnNewDocument(seed => {
    if (!localStorage.getItem('duel:quest:v1')) { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:hunt:v1', '5'); localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:chain:v1', '{"n":3,"best":7}'); }
    localStorage.setItem('duel:quest:mute:v1', '1'); window.open = () => null;
}, SEED);
const shot = async n => { if (OUT) await page.screenshot({ path: `${OUT}/chain-${n}.jpg`, type: 'jpeg', quality: 72 }); };
const st = () => page.evaluate(() => { const d = document.querySelector('[data-hunt]'); return d ? { phase: d.dataset.hunt, hp: +d.querySelector('[data-hunt-hp]')?.dataset.huntHp, chain: +d.querySelector('[data-hunt-chain]')?.dataset.huntChain, flash: d.querySelector('[data-hunt-flash]')?.dataset.huntFlash || '' } : null; });
const until = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await st(); if (f(s)) return s; await wait(50); } throw new Error('待っても来ない ' + JSON.stringify(await st())); };
const pickCard = () => page.evaluate(() => { const c = [...document.querySelectorAll('[data-hunt-seat]:not(:disabled)')].sort((a, z) => +a.querySelector('b').textContent - +z.querySelector('b').textContent)[0]; const n = +c.querySelector('b').textContent; c.click(); return n; });
try {
    await page.goto(BASE + '/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 }); await wait(3000);
    await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(1500);
    await page.evaluate(() => window.__meet('m030'));
    let s = await until(x => x?.phase === 'choose'); await wait(500); await shot('1-choose');
    say(s.chain === 3, `勝負の上に 前からの連が出ている (${s.chain})`);
    // 1手め: 速く当てる
    let hp0 = s.hp, pw = await pickCard(); await until(x => x?.phase === 'ask'); await wait(450); await shot('2-ask');
    say(!!(await page.$('[data-hunt-crit]')), '時間の帯に 会心の区間が出ている');
    await page.click('[data-sk-choice=right]'); await wait(160); await shot('3-crit-a'); let f = (await st()).flash; await wait(330); await shot('3-crit-b'); await wait(450); await shot('3-crit-c');
    s = await until(x => x?.phase !== 'ask');
    say(hp0 - s.hp === Math.round(pw * 1.5) || s.hp === 0, `会心は 威力 1.5倍 (${pw} → ${hp0 - s.hp})`); say(s.chain === 4, `連が 4 になる (${s.chain})`);
    // 2手め: ゆっくり当てる(5連め)
    if (s.phase === 'choose') {
        hp0 = s.hp; pw = await pickCard(); await until(x => x?.phase === 'ask'); await wait(2900); await shot('4-slow-ask');
        await page.click('[data-sk-choice=right]'); await wait(700); await shot('4-slow-hit'); f = (await st())?.flash || '';
        await wait(500); await shot('5-five');
        s = await st(); say(s.chain === 5, `5連 (${s.chain})`); say(f !== '会心', 'ゆっくり当てると 会心にならない');
    }
    // 外して 連を切る: 別の勝負で
    await page.evaluate(() => localStorage.setItem('duel:quest:chain:v1', '{"n":6,"best":7}'));
    await page.reload({ waitUntil: 'networkidle2' }); await wait(3000);
    await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(1500);
    await page.evaluate(() => window.__meet('m030')); await until(x => x?.phase === 'choose'); await wait(400);
    await pickCard(); await until(x => x?.phase === 'ask'); await wait(500); await page.click('[data-sk-choice=wrong]'); await wait(450); await shot('6-break');
    s = await st(); say(s.chain === 0 && /切れた/.test(s.flash), `外すと 連が切れる (${s.chain} / ${s.flash})`);
    // 連の熱: 連が8つある時は 言葉が2つ上の帯から出る
    await page.evaluate(() => localStorage.setItem('duel:quest:chain:v1', '{"n":8,"best":8}'));
    await page.reload({ waitUntil: 'networkidle2' }); await wait(3000);
    await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(1500);
    await page.evaluate(() => window.__meet('m030')); await until(x => x?.phase === 'choose'); await wait(500); await shot('7-hot');
    const hot = await page.evaluate(() => ({ band: document.querySelector('[data-hunt-hot]')?.dataset.huntHot || '', words: [...document.querySelectorAll('[data-hunt-seat] .hu-word')].map(x => x.textContent).join(' / ') }));
    say(hot.band === '800', `連8で 言葉が 800点級に上がる (${hot.band} : ${hot.words})`);
    say(errs.length === 0, `画面のエラー ${errs.length} ${errs.join(' | ')}`);
} catch (e) { say(false, String(e).slice(0, 220)); await shot('err'); }
await b.close(); console.log(bad ? `だめ ${bad}` : 'ぜんぶ通った'); process.exit(bad ? 1 : 0);
