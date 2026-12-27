// 渓流でナギに話しかけて ざおを受けとる所を、PC幅で こま撮りする(白い輪で画面が壊れるという報告の再現用)。音は止めてある。
//   node scripts/duel-nagi-look.mjs 絵の置き場 [--base http://localhost:3043]
import puppeteer from 'puppeteer';
const out = process.argv[2]; const bi = process.argv.indexOf('--base'); const BASE = bi > 0 ? process.argv[bi + 1] : 'http://localhost:3043';
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }); const p = await b.newPage();
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('c: ' + m.text().slice(0, 160)); });
await p.setViewport({ width: 1519, height: 880 });
await p.evaluateOnNewDocument((d) => {
    localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 300, m010: 0 }, day: 0, full: true, lvl: 500 }));
    localStorage.setItem('duel:quest:area:v1', '501'); localStorage.setItem('duel:quest:areas:v1', '[501]'); localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 501: { x: 5, y: 24 } }));
    localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d)); localStorage.setItem('duel:quest:mute:v1', '1');
}, day);
await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3500);
const shot = n => p.screenshot({ path: `${out}/nagi-${n}.jpg`, type: 'jpeg', quality: 60 });
await shot('0map');
await p.keyboard.press('ArrowDown'); await wait(1200); await shot('1talk');
const btn = await p.$('[data-talk-do]');
if (btn) { await btn.click(); for (const [i, ms] of [[2, 120], [3, 400], [4, 900], [5, 1800]]) { await wait(ms - (i > 2 ? [120, 400, 900][i - 3] : 0)); await shot(`${i}after`); } }
// 画面より大きい物・白い物が 残っていないか
const big = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > innerWidth * 1.5 && s.position !== 'static' && s.opacity !== '0' && s.display !== 'none'; }).slice(0, 8).map(e => `${e.tagName}.${String(e.className).slice(0, 30)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)} anim=${getComputedStyle(e).animationName} filter=${getComputedStyle(e).filter.slice(0, 30)} blend=${getComputedStyle(e).mixBlendMode}`));
console.log('話のボタン', !!btn, '/ 誤り', errs.length, errs.slice(0, 3).join(' | ')); console.log('画面より大きい物:\n' + big.join('\n'));
await b.close();
