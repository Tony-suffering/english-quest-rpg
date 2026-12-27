// 音が出るかを 手元で見る(聞くのではなく、曲と効果音と声の読みこみが起きたかを数える)。ここだけは 音を止めない設定で開く。
//   node scripts/duel-sound-check.mjs [--base http://localhost:3043]
import puppeteer from 'puppeteer';
const bi = process.argv.indexOf('--base'); const BASE = bi > 0 ? process.argv[bi + 1] : 'http://localhost:3043';
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const hook = p => { const got = []; p.on('request', r => { const u = r.url(); if (/\/duel\/(bgm|sfx|voice)\//.test(u)) got.push(u.replace(/^.*\/duel\//, '').replace(/\?.*$/, '')); }); return got; };
// 1. 最初の1分: 相棒をさわる → 曲・効果音・言葉の声
{
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); const got = hook(p);
    await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await p.goto(`${BASE}/word-duel/first`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(1500);
    say(got.some(u => u.startsWith('sfx/')), `最初の1分: 開いた時点で 効果音を読みこむ (${got.filter(u => u.startsWith('sfx/')).length}本)`);
    for (let i = 0; i < 6 && await p.$('[data-first-tale]'); i++) { await p.click('[data-first-tale]'); await wait(350); }
    await p.click('[data-first-pick=water]'); await wait(3500);
    say(got.some(u => u.startsWith('bgm/')), `最初の1分: さわると 曲が流れる (${got.filter(u => u.startsWith('bgm/')).join(', ')})`);
    say(got.some(u => u.startsWith('voice/')), `最初の1分: 言葉の声を読みこむ (${got.filter(u => u.startsWith('voice/')).join(', ')})`);
    const playing = await p.evaluate(() => performance.getEntriesByType('resource').filter(e => /\/duel\/bgm\//.test(e.name)).length);
    say(playing > 0, `最初の1分: 曲の読みこみ ${playing}本`);
    await ctx.close();
}
// 2. 旅の地図: 矢印キーだけで歩いても 曲が流れる
{
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); const got = hook(p);
    await p.setViewport({ width: 1366, height: 700 });
    const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
    await p.evaluateOnNewDocument((d) => {
        localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 }));
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d));
    }, day);
    await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3000);
    const before = got.filter(u => u.startsWith('bgm/')).length;
    await p.keyboard.press('ArrowUp'); await wait(2500);
    say(got.some(u => u.startsWith('bgm/')), `旅: 矢印キーだけで 曲が流れる (前 ${before}本 → 後 ${got.filter(u => u.startsWith('bgm/')).join(', ')})`);
    say(got.some(u => u.startsWith('sfx/')), `旅: 効果音を読みこむ (${got.filter(u => u.startsWith('sfx/')).length}本)`);
    await ctx.close();
}
console.log('だめ', bad);
await b.close();
