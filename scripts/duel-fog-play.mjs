// 霧の主(quest/Fog.tsx)を 裏の Chrome で最後まで遊んで確かめる。音は止めてある。
// 使い方: node scripts/duel-fog-play.mjs --base http://localhost:3061 --out <絵の置き場> [--only map,lose]
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3061'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-fog')), ONLY = arg('--only', ''); fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro'], mxp: { m001: 400, m010: 120, m063: 80 }, day: 0, full: true, lvl: 500 };
const resp = Object.fromEntries(Array.from({ length: 34 }, (_, i) => ['tw' + String(i * 9 + 1).padStart(3, '0'), i % 3 ? [1, 0] : [0, 1]]));
const T = ['品詞', '前置詞', '接続詞', '代名詞・限定詞', '動詞形', '語彙', '関係詞'];
const CASES = [
    { name: 'map', size: [390, 844], map: true },
    ...T.map((t, i) => ({ name: `win${i + 1}`, size: [[390, 844], [360, 640], [1440, 800]][i % 3], t })),
    { name: 'join', size: [390, 844], t: '前置詞', star: 2, join: 'm145' },
    { name: 'lose', size: [360, 640], t: '語彙', ans: 'wrong' },
    { name: 'second', size: [390, 844], t: '品詞', ans: 'second' },
    { name: 'breath', size: [390, 844], t: '品詞', ans: 'wait' },
    { name: 'all', size: [390, 844], t: 'all', star: 1 },
].filter(c => !ONLY || ONLY.split(',').includes(c.name));
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 90000, args: ['--mute-audio'] }); let bad = 0;
const one = async c => {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), [w, h] = c.size, errs = [], log = []; page.on('pageerror', e => errs.push(e.message));
    await page.setViewport({ width: w, height: h, isMobile: w < 768, hasTouch: w < 768 });
    await page.evaluateOnNewDocument((s, r, st) => { if (!localStorage.getItem('duel:quest:v1')) { localStorage.setItem('duel:quest:v1', JSON.stringify(s)); localStorage.setItem('duel:quest:resp:v1', JSON.stringify(r)); localStorage.setItem('duel:quest:hunt:v1', '5'); localStorage.setItem('duel:quest:fog:v1', JSON.stringify({ star: st, met: {}, day: 0, all: 0 })); } localStorage.setItem('duel:quest:mute:v1', '1'); }, SEED, resp, c.star ? Object.fromEntries(T.map(t => [t, c.star])) : {});
    const st = () => page.evaluate(() => { const d = document.querySelector('[data-fog]')?.dataset; return d ? { p: d.fog, hp: +d.fogHp, heart: +d.fogHeart, b: +d.fogBreath } : null; });
    const until = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await st(); if (f(s)) return s; await wait(50); } throw new Error('待っても来ない ' + JSON.stringify(await st())); };
    const shot = async n => { await page.screenshot({ path: `${OUT}/${c.name}-${n}.png` });
        const out = await page.evaluate(() => { const r0 = document.querySelector('.fg-col'); return r0 && r0.scrollHeight > r0.clientHeight + 2 ? `縦 ${r0.scrollHeight}/${r0.clientHeight}` : [...document.querySelectorAll('[data-fog] button, [data-fog-line], [data-fog-say]')].some(e => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; }) ? '横' : ''; }); if (out && n !== '1-intro') { log.push(`${n} はみ出し ${out}`); bad++; } };
    const click = q => page.evaluate(q => { const e = document.querySelector(q); e?.click(); return !!e; }, q);
    try {
        await page.goto(BASE + '/word-duel/quest', { waitUntil: 'load', timeout: 60000 }); await wait(2500);
        await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(1800);
        if (c.map) {
            await page.waitForSelector('[data-lord]', { timeout: 8000 }); await page.screenshot({ path: `${OUT}/map-0.png` });
            const r = await page.$eval('[data-lord]', e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.bottom - 8, e.textContent]; }); log.push(r[2]);
            for (let i = 0; i < 4 && !(await st()); i++) { const p = await page.$eval('[data-lord]', e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.bottom - 8]; }).catch(() => null); if (p) await page.mouse.click(...p); for (let k = 0; k < 40 && !(await st()); k++) await wait(100); }
            await until(s => s?.p === 'intro', 1000);
        } else {
            await click('[data-score-open]'); await page.waitForSelector('[data-fog-open]', { timeout: 8000 }); await click('[data-fog-open]'); await until(s => s?.p === 'board'); await wait(500); if (c.name === 'win1' || c.name === 'win3') await page.screenshot({ path: `${OUT}/${c.name}-0-board.png` });
            if (!await click(`[data-fog-lord="${c.t}"]:not(:disabled)`)) throw new Error('主を選べない');
        }
        await page.waitForSelector('[data-fog-start]:not(:disabled)', { timeout: 10000 }); await wait(900); await shot('1-intro'); await click('[data-fog-start]');
        let k = 0, items = 0;
        for (; k < 30; k++) {
            let s = await until(x => x?.p === 'read' || x?.p === 'end'); if (s.p === 'end') break; await wait(200);
            if (c.ans === 'wait') { await until(x => x.b === 0, 40000); await wait(200); const left = await page.$$eval('[data-fogged]', a => a.length); if (left) { bad++; log.push(`息が尽きたのに 霧が ${left}`); } }
            else { const b0 = s.b; await click('[data-can="1"]'); await wait(150); s = await st(); if (!k && !(s.b < b0)) { bad++; log.push('めくっても 息が減らない'); } }
            if (!k) await shot('2-read');
            const a = c.ans === 'wrong' || (c.ans === 'second' && k < 1) ? 'wrong' : 'right'; await click(`[data-fog-choice=${a}]:not(:disabled)`); await wait(150); s = await st(); items++;
            if (s.p === 'second') { if (!k) { await wait(500); await shot('3-second'); } await click(`[data-fog-choice=${c.ans === 'second' ? 'right' : 'wrong'}]:not(:disabled)`); }
            s = await until(x => x.p === 'after'); await wait(c.name === 'lose' || !k ? 700 : 150); if (!k) await shot('4-after'); log.push(`${s.hp}/${s.heart}`); await click('[data-fog-next]'); await wait(120);
            if (c.ans === 'wait') { await click('[data-fog-flee]'); break; }
        }
        if (c.ans !== 'wait') {
            await until(s => s?.p === 'end'); await wait(900); await shot('5-end'); const e = await page.$eval('[data-fog-end]', x => x.dataset.fogEnd), mv = await page.$eval('[data-score-move]', x => x.dataset.scoreMove).catch(() => ''); log.push(e, mv);
            const f = await page.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:fog:v1'))), n = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('toeic:items:v1') || '{}')).length); if (n !== items) { bad++; log.push(`記録 ${n}/${items}`); }
            if (e !== (c.ans === 'wrong' ? 'lose' : 'win')) { bad++; log.push('結びが ちがう'); }
            if (c.t && c.t !== 'all' && c.ans !== 'wrong' && f.star[c.t] !== (c.star || 0) + 1) { bad++; log.push('星が付かない'); }
            await click('[data-fog-again]'); await wait(1500);
            if (c.join) { await page.screenshot({ path: `${OUT}/join-6.png` }); const p = await page.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1')).party); if (!p.includes(c.join)) { bad++; log.push('仲間にならない'); } else log.push('仲間になった'); }
            if (c.map) { await click('[data-fog-close]'); await wait(1200); if (await page.$('[data-lord]')) { bad++; log.push('勝ったのに 主が立っている'); } }
        }
        console.log('ok ', c.name, log.join(' '));
    } catch (e) { bad++; await page.screenshot({ path: `${OUT}/${c.name}-ERR.png` }); console.log('NG ', c.name, log.join(' '), e.message.slice(0, 200)); }
    if (errs.length) { bad++; console.log('   エラー', c.name, [...new Set(errs)].slice(0, 3).join(' || ')); }
    await ctx.close();
};
const queue = [...CASES]; await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await one(queue.shift()); }));
await browser.close(); console.log('だめ', bad); process.exit(bad ? 1 : 0);
