// 本番で 物語の芯を見る: 新しい人に はじまりの語りが出るか、旅の上に 言葉 n / 990 が出るか、言葉を持たずに汽車にさわると 直せず さがす言葉になるか。
//   node scripts/duel-story-prod.mjs
import puppeteer from 'puppeteer';
const wait = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
{ const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await p.goto('https://www.toniolab.com/word-duel/quest', { waitUntil: 'networkidle2', timeout: 120000 }); await wait(2000);
  const t = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 80)); console.log('新しい人:', p.url().replace(/^.*toniolab.com/, ''), '|', t, '| 語り', !!(await p.$('[data-first-tale]'))); await p.close(); }
{ const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  const d = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
  await p.evaluateOnNewDocument((d) => { if (localStorage.getItem('duel:quest:v1')) return; localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 })); localStorage.setItem('duel:quest:area:v1', '507'); localStorage.setItem('duel:quest:areas:v1', '[507]'); localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 507: { x: 4, y: 5 } })); localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d)); localStorage.setItem('duel:quest:mute:v1', '1'); }, d);
  await p.goto('https://www.toniolab.com/word-duel/quest', { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3500);
  const c = await p.evaluate(() => document.querySelector('[data-words-count]')?.textContent || '');
  await p.keyboard.press('ArrowUp'); await wait(1200);
  const t = await p.evaluate(() => document.body.innerText); console.log('旅: 上の数', c.replace(/\s+/g, ' '), '| 汽車は直せない', /野生が抱えている/.test(t) && !(await p.$('[data-spell-game]')), '| さがす言葉', await p.evaluate(() => localStorage.getItem('duel:quest:seek:v1'))); }
await b.close();
