// 野生との駆け引き(quest/Hunt.tsx)を、裏の Chrome で最後まで遊んで確かめる。音は止めてある。
// 使い方: (dev サーバーを起こしてから) node scripts/duel-hunt-play.mjs --base http://localhost:3043 --out <絵の置き場>
// 通す形: 仲間にする / 賭けて勝つ / 賭けて外す / 全部外す / 時間切れ / 逃げる / 2体だけ / もう仲間の子 / 前の3択にもどす
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-hunt')), ONLY = arg('--only', '');
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro'], mxp: { m001: 400, m010: 120, m063: 80 }, day: 0, full: true, lvl: 500 };
const CASES = [
    { name: 'take', size: [390, 844], ans: ['right', 'right', 'right'], bet: 'take', win: true },
    { name: 'gamble-win', size: [360, 640], ans: ['right', 'right', 'right'], bet: 'gamble', betAns: 'right', win: true },
    { name: 'gamble-lose', size: [390, 844], ans: ['right', 'right', 'right'], bet: 'gamble', betAns: 'wrong', win: false },
    { name: 'all-wrong', size: [1366, 657], ans: ['wrong', 'wrong', 'wrong'], win: false },
    { name: 'timeout', size: [390, 844], ans: ['wait', 'wait', 'wait'], win: false },
    { name: 'flee', size: [1008, 548], flee: true, win: false },
    { name: 'two', size: [390, 844], party: ['m001', 'm010'], ans: ['right', 'right', 'right'], bet: 'take', win: true },
    { name: 'had', size: [1920, 950], foe: 'party', ans: ['right', 'right', 'right'], bet: 'take', win: true },
    { name: 'first', size: [390, 844], party: ['m001', 'm010'], plays: 0, ans: ['right', 'right', 'right'], bet: 'take', win: true },
    { name: 'two-bets', size: [390, 844], party: ['m001', 'm010'], ans: ['right', 'right', 'right'], bet: 'gamble', betAns: 'right', win: true },
    { name: 'wrong-low', size: [360, 640], ans: ['wrong', 'right', 'wrong'], win: false, any: true },
    { name: 'last-wrong', size: [390, 844], ans: ['right', 'right', 'right'], last: 'wrong', bet: 'take', any: true },
    { name: 'last-pc', size: [1366, 657], ans: ['right', 'right', 'right'], last: 'wrong', bet: 'take', any: true },
    { name: 'old', size: [390, 844], old: true },
].filter(c => !ONLY || ONLY.split(',').includes(c.name));
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
let bad = 0;
const runCase = async c => {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), [w, h] = c.size, errs = [], log = [];
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
    await page.setViewport({ width: w, height: h, isMobile: w < 768, hasTouch: w < 768 });
    await page.evaluateOnNewDocument((seed, plays, old) => {
        if (!localStorage.getItem('duel:quest:v1')) { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:hunt:v1', String(plays)); localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); if (old) localStorage.setItem('duel:quest:oldwild:v1', '1'); }
        localStorage.setItem('duel:quest:mute:v1', '1'); window.open = () => null;
    }, { ...SEED, party: c.party || SEED.party }, c.plays ?? 5, !!c.old);
    const shot = async n => {
        await page.screenshot({ path: `${OUT}/${c.name}-${n}.png` });
        // 勝負の画面の中で、押せる物と文字が画面の外へ出ていないか
        const out = await page.evaluate(() => [...document.querySelectorAll('[data-hunt] button, [data-hunt] span, [data-hunt-end]')].filter(x => { const r = x.getBoundingClientRect(); return r.width && getComputedStyle(x).visibility !== 'hidden' && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1); }).map(x => (x.textContent || '').slice(0, 20)));
        const clip = await page.evaluate(() => [...document.querySelectorAll('[data-hunt] button')].filter(x => x.scrollWidth > x.clientWidth + 2 || x.scrollHeight > x.clientHeight + 2).map(x => (x.textContent || '').slice(0, 24)));
        if (out.length || clip.length) { log.push(`${n}: 外 ${out.join('/')} 切れ ${clip.join('/')}`); bad++; }
    };
    const st = () => page.evaluate(() => { const d = document.querySelector('[data-hunt]'); return d ? { phase: d.dataset.hunt, hp: d.querySelector('[data-hunt-hp]')?.dataset.huntHp, turns: d.querySelector('[data-hunt-turns]')?.dataset.huntTurns } : null; });
    const until = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await st(); if (f(s)) return s; await wait(60); } throw new Error('待っても来ない ' + JSON.stringify(await st())); };
    // とどめの一文(TOEIC Part 5)が出たら 当てる(c.last が 'wrong' なら外して 解説を読む)
    let lines = 0;
    const lastLine = async () => { if ((await st())?.phase !== 'last') return false; lines++; const w = c.last || 'right'; await wait(500); await shot(`3-last-ask`); await page.click(`[data-last-choice=${w}]`); await wait(1500); await shot(`3-last-${w}`); log.push(`一文 ${w} ${await page.evaluate(() => document.querySelector('[data-score-move]')?.dataset.scoreMove || '')}`); await page.click('[data-last-next]'); await wait(300); return true; };
    const smash = async () => { const b = await page.$('[data-smash=charge] [data-smash-skip]'); if (b) { await b.click(); log.push('とどめ'); await wait(300); } };
    const pump = setInterval(() => { smash().catch(() => {}); }, 700);
    const answer = async a => { if (a !== 'wait') { await wait(350); await page.click(`[data-sk-choice=${a}]`); } };
    try {
        await page.goto(BASE + '/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 });
        await wait(3000);
        await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); });
        await wait(1800);
        const before = await page.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1')));
        await page.evaluate(k => window.__meet(k === 'party' ? JSON.parse(localStorage.getItem('duel:quest:v1')).party[1] : k), c.foe || 'm030');
        if (c.old) { await page.waitForSelector('[data-skirmish]:not([data-hunt])', { timeout: 15000 }); await wait(800); await shot('old'); console.log('old ok'); clearInterval(pump); await ctx.close(); return; }
        await until(s => s?.phase === 'choose'); await wait(600); await shot('1-choose');
        if (c.flee) { await page.click('[data-sk-flee]'); }
        else for (let k = 0; k < 5; k++) {
            await until(x => !x || x.phase !== 'ask'); await lastLine(); const s = await until(x => !x || x.phase !== 'ask'); if (!s || s.phase !== 'choose') break;
            await wait(150);
            // いちばん強い言葉で攻める
            const pw = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-hunt-seat]:not(:disabled)')].sort((a, z) => +z.querySelector('b').textContent - +a.querySelector('b').textContent)[0]; const n = b.querySelector('b').textContent; b.click(); return n; });
            log.push(`HP${s.hp} 残${s.turns} → ${pw}/${c.ans[k]}`);
            await until(x => x?.phase === 'ask'); await wait(500); if (!k) await shot('2-ask');
            const an = c.ans[k] ?? 'right'; await answer(an); if (an !== 'wait') { await wait(700); if (!k) await shot('3-hit'); }
            await until(x => !x || x.phase !== 'ask');
        }
        await lastLine(); await until(x => !x || (x.phase !== 'ask' && x.phase !== 'last'));
        for (let b = 0; b < 2; b++) {
            const s = await st(); if (s?.phase !== 'bet') break;
            await wait(500); await shot(`4-bet${b}`); log.push('賭けの画面');
            if (c.bet === 'take') { await page.click('[data-hunt-take]'); break; }
            await page.click('[data-hunt-gamble]'); await until(x => x?.phase === 'ask'); await wait(400); if (!b) await shot('5-bet-ask');
            await answer(c.betAns); await until(x => !x || x.phase !== 'ask');
        }
        const e = await until(x => !x || x.phase === 'end'); const res = e ? await page.evaluate(() => { const d = document.querySelector('[data-hunt-end]'); return d ? [d.dataset.huntEnd, d.textContent, d.nextElementSibling?.textContent] : null; }) : null;
        if (e) await wait(250), await shot('6-end');
        await until(x => !x); await wait(2500); await shot('7-after');
        const after = await page.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1')));
        const okEnd = res && (c.any || (res[0] === 'win') === c.win); if (!okEnd) bad++;
        log.push(`結び ${JSON.stringify(res)} 仲間 ${before.party.join(",")}→${after.party.join(",")} 石 ${before.stones ?? '?'}→${after.stones ?? '?'}`);
        console.log(okEnd ? 'ok ' : 'NG ', c.name, log.join(' | '));
    } catch (e) { bad++; await page.screenshot({ path: `${OUT}/${c.name}-ERR.png` }); console.log('NG ', c.name, log.join(' | '), e.message.slice(0, 200)); }
    const own = errs.filter(x => !/404|favicon|Failed to load/.test(x)); if (own.length) console.log('   エラー', [...new Set(own)].slice(0, 4).join(' || '));
    clearInterval(pump); await ctx.close();
};
const queue = [...CASES]; await Promise.all([0, 1, 2].map(async () => { while (queue.length) await runCase(queue.shift()); }));
await browser.close(); console.log('だめ', bad); process.exit(bad ? 1 : 0);
