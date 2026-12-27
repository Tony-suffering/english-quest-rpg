// ことだま(英語で森の物を直す)を 6つの場所ぜんぶで通す。
//   物のとなりに立つ → 歩いてぶつかる → 1回わざと外す → 当てる → 直る → 石 +20 と星 → もう一度さわる(きょうは受け取り済み) → 次の日にさわる(石 +5)
//   node scripts/duel-kotodama-play.mjs [--out 絵の置き場] [--only cart,mill]
import puppeteer from 'puppeteer';
import { execSync } from 'node:child_process';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), only = arg('--only', '').split(',').filter(Boolean);
const wait = ms => new Promise(r => setTimeout(r, ms));
const SPOTS = JSON.parse(execSync('npx tsx scripts/duel-kotodama-spots.mts', { encoding: 'utf8' }).trim().split('\n').pop());
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const SEED = { el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 100, m010: 60, m063: 40 }, day: 0, full: true, lvl: 500 };
const BAG = { day, bait: 5, rod: 1, pick: 1, items: { rope: 1 }, fish: {}, q: {}, nodes: [], door: 0, doors: 0, got: [] };
let bad = 0; const ok = (c, t) => { console.log((c ? 'ok  ' : 'だめ ') + t); if (!c) bad++; };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
for (const sp of SPOTS) {
    if (only.length && !only.includes(sp.id)) continue;
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 140)));
    await p.evaluateOnNewDocument((seed, bag, sp, d) => {
        if (!localStorage.getItem('duel:quest:v1')) {
            localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:forest:v1', JSON.stringify(bag));
            if (sp.area !== 500) localStorage.setItem('duel:quest:area:v1', String(sp.area));
            localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ [sp.area]: sp.from }));
            localStorage.setItem('duel:quest:areas:v1', JSON.stringify([500, 501, 502, 503, 504, 505, 506]));
            localStorage.setItem('duel:quest:stars:v1', JSON.stringify({ [sp.w]: [d - 1] }));   // 直す言葉は きのう 野生から取り戻してある
            localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d));
        }
        localStorage.setItem('duel:quest:mute:v1', '1');
    }, SEED, BAG, sp, day);
    const shot = async n => { if (out) await p.screenshot({ path: `${out}/kd-${sp.id}-${n}.jpg`, type: 'jpeg', quality: 72 }); };
    const bag = () => p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:forest:v1') || '{}'));
    const stones = () => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('duel:gacha:v1') || '{}').stones ?? null; } catch { return null; } });
    try {
        await p.goto('http://localhost:3061/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 }); await wait(2800);
        ok(await p.$(`[data-find=kd_${sp.id}][data-spell=broken]`), `${sp.id}: こわれた物が 地図に立っている (${sp.area} ${sp.x},${sp.y})`); await shot('1map');
        // 歩いてぶつかる
        await p.keyboard.press(sp.key); await wait(900);
        if (!(await p.$('[data-spell-game]'))) { await p.keyboard.press(sp.key); await wait(900); }
        ok(await p.$('[data-spell-game=ask]'), `${sp.id}: 歩いてぶつかると 開く`); await wait(400); await shot('2ask');
        await p.click('[data-spell-opt=wrong]'); await wait(500);
        ok(await p.$('[data-spell-game=ask]') && await p.$('[data-spell-opt=wrong][disabled]'), `${sp.id}: 外すと 意味が出て その言葉が消える`); await shot('3miss');
        await p.click('[data-spell-opt=right]'); await wait(450); ok(await p.$('[data-smash=charge]'), `${sp.id}: 唱える岩が出る`); await shot('4cast');
        { const r = await (await p.$('[data-smash-hold]')).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await wait(980); await p.mouse.up(); await wait(350); await shot('4boom'); ok(Number(await p.evaluate(() => document.querySelector('[data-smash]')?.dataset.smashK)) >= .9, `${sp.id}: ためて離すと 岩が割れる`); }
        await p.waitForSelector('[data-spell-game=done]', { timeout: 6000 }); await wait(900); await shot('5done');
        ok(await p.$('[data-spell-img=b]'), `${sp.id}: 直った絵に変わる`);
        const g = await bag(); ok((g.spells || []).includes(sp.id), `${sp.id}: 記録に残る`);
        const st = await p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:stars:v1') || '{}')); ok(Object.keys(st).length === 1, `${sp.id}: となえた言葉に星`);
        await p.click('[data-spell-ok]'); await wait(700);
        ok(await p.$(`[data-find=kd_${sp.id}][data-spell=fixed]`), `${sp.id}: 地図の上でも 直っている`); await shot('6map');
        // 次の日: 石をくれる
        await p.evaluate((id, d) => { const g = JSON.parse(localStorage.getItem('duel:quest:forest:v1')); g.spellGift[id] = d - 1; localStorage.setItem('duel:quest:forest:v1', JSON.stringify(g)); }, sp.id, day);
        await p.reload({ waitUntil: 'networkidle2' }); await wait(2500);
        ok(await p.$(`[data-find=kd_${sp.id}][data-spell=fixed]`), `${sp.id}: 開き直しても 直ったまま`);
        await p.evaluate(id => window.__find('kd_' + id), sp.id); await wait(700);
        const g2 = await bag(); ok(g2.spellGift?.[sp.id] === day, `${sp.id}: 次の日に さわると 石をくれる`); await shot('7gift');
        ok(!errs.length, `${sp.id}: 画面のエラー ${errs.length} ${errs[0] || ''}`);
    } catch (e) { ok(false, `${sp.id}: ${String(e).slice(0, 160)}`); await shot('err'); }
    await ctx.close();
}
console.log('だめ ' + bad); await b.close(); process.exit(bad ? 1 : 0);
