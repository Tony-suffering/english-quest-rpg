// 森の奥(土地の中の場所)を、裏の Chrome で歩いて確かめる。音は止めてある。
// 使い方: (dev サーバーを起こしてから) node scripts/duel-map-walk.mjs --base http://localhost:3043 --out <絵の置き場>
// 見る物: 場所ごとの絵 / 道に乗ると次の場所に出る / 立て札・扉・箱 / 抜け道は着いたあとにだけ出る
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-map'));
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m001: 100, m010: 60, m063: 40 }, day: 0, full: true };
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
// 1つの確かめ: 場所と立つマスを決めて開き、矢印を1回押す
const run = async (name, { area, pos, key, size = [390, 844], badges = [], been = [], shot = true }, check) => {
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.setViewport({ width: size[0], height: size[1], isMobile: size[0] < 768, hasTouch: size[0] < 768 });
    await page.evaluateOnNewDocument((seed, area, pos, been) => {
        if (!localStorage.getItem('duel:quest:v1')) { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); if (area !== 500) localStorage.setItem('duel:quest:area:v1', String(area)); localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ [area]: pos })); localStorage.setItem('duel:quest:areas:v1', JSON.stringify(been)); }
        localStorage.setItem('duel:quest:mute:v1', '1'); window.open = () => null;
    }, { ...SEED, badges }, area, pos, been);
    try {
        await page.goto(BASE + '/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 }); await wait(2500);
        await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(2200);
        if (shot) await page.screenshot({ path: `${OUT}/${name}-${size[0]}.png` });
        if (key) { await page.keyboard.press(key); await wait(1500); await page.screenshot({ path: `${OUT}/${name}-${size[0]}-after.png` }); }
        const st = await page.evaluate(() => ({ card: document.querySelector('[data-area-card]')?.textContent || '', hud: document.querySelector('[data-hud]')?.textContent || '', links: [...document.querySelectorAll('[data-link]')].map(x => x.dataset.link + ':' + x.textContent), box: !!document.querySelector('[data-box-card], [data-boxcard]'), text: document.body.innerText.slice(0, 1500), area: localStorage.getItem('duel:quest:area:v1'), stones: localStorage.getItem('duel:gacha:v1') || '' }));
        say(check(st), `${name} ${size[0]} | 札「${st.card}」 道 ${st.links.join(' / ')} 場所 ${st.area}`);
        if (errs.length) { bad++; console.log('   エラー', errs.slice(0, 3).join(' || ')); }
        if (key) { await wait(2800); await page.screenshot({ path: `${OUT}/${name}-${size[0]}-there.png` }); }
    } catch (e) { bad++; console.log('NG ', name, e.message.slice(0, 200)); }
    await ctx.close();
};
await run('500-to-501', { area: 500, pos: { x: 22, y: 21 }, key: 'ArrowRight' }, s => /こもれび渓流/.test(s.card) && /はじめての場所/.test(s.card) && s.area === '501');
await run('501-to-500', { area: 501, pos: { x: 1, y: 16 }, key: 'ArrowLeft', been: [501] }, s => /森の入口/.test(s.card) && !s.area);
await run('501-to-502', { area: 501, pos: { x: 12, y: 1 }, key: 'ArrowUp', been: [501] }, s => /大樹の根もと/.test(s.card) && s.area === '502');
await run('501-to-503', { area: 501, pos: { x: 21, y: 15 }, key: 'ArrowRight', been: [501] }, s => /ほたるの洞窟/.test(s.card) && s.area === '503');
await run('502-to-500', { area: 502, pos: { x: 1, y: 13 }, key: 'ArrowLeft', been: [501, 502] }, s => /森の入口/.test(s.card) && !s.area);
await run('503-to-501', { area: 503, pos: { x: 11, y: 33 }, key: 'ArrowDown', been: [501, 503] }, s => /こもれび渓流/.test(s.card) && s.area === '501');
await run('500-secret-off', { area: 500, pos: { x: 2, y: 7 }, been: [501] }, s => !s.links.some(l => l.startsWith('502')));
await run('500-secret-on', { area: 500, pos: { x: 2, y: 7 }, key: 'ArrowLeft', been: [501, 502] }, s => /大樹の根もと/.test(s.card) && s.area === '502');
await run('503-door', { area: 503, pos: { x: 12, y: 5 }, key: 'ArrowUp', been: [501, 503] }, s => /葉の形のくぼみ/.test(s.text));
await run('503-door-badge', { area: 503, pos: { x: 12, y: 5 }, key: 'ArrowUp', badges: [500], been: [501, 503], shot: false }, s => /石 \+50/.test(s.text));
await run('501-sign', { area: 501, pos: { x: 5, y: 15 }, key: 'ArrowUp', been: [501] }, s => /大樹の根もと ・ 東/.test(s.text));
await run('502-box', { area: 502, pos: { x: 12, y: 8 }, key: 'ArrowUp', been: [501, 502] }, s => /ことばの箱|箱/.test(s.text));
await run('pc-500', { area: 500, pos: { x: 20, y: 21 }, size: [1366, 657], been: [501, 502] }, s => s.links.length === 2);
for (const a of [501, 502, 503]) await run(`pc-${a}`, { area: a, pos: a === 501 ? { x: 14, y: 17 } : a === 502 ? { x: 11, y: 20 } : { x: 12, y: 18 }, size: [1366, 657], been: [501, 502, 503] }, s => s.hud.includes(a === 501 ? 'こもれび渓流' : a === 502 ? '大樹の根もと' : 'ほたるの洞窟'));
await browser.close(); console.log('だめ', bad); process.exit(bad ? 1 : 0);
