// 森の遊び(釣り・採掘・3人・水晶の扉・チェッカー・大樹のうろ)を、裏の Chrome で実際に動かして確かめる。音は止めてある。
//   node scripts/duel-forest-play.mjs --base http://localhost:3043 --out <絵の置き場> [--only fish,mine]
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-forest')), ONLY = arg('--only', '').split(',').filter(Boolean);
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m001: 100, m010: 60, m063: 40 }, day: 0, full: true };
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const BAG = { day, bait: 5, rod: 0, pick: 0, items: {}, fish: {}, q: {}, nodes: [], door: 0, doors: 0, got: [] };
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const run = async (name, { area, pos, bag = {}, been = [501, 502, 503], size = [390, 844], seed = {} }, body) => {
    if (ONLY.length && !ONLY.includes(name)) return;
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.setViewport({ width: size[0], height: size[1], isMobile: size[0] < 768, hasTouch: size[0] < 768 });
    await page.evaluateOnNewDocument((seed, area, pos, been, bag) => {
        if (!localStorage.getItem('duel:quest:v1')) {
            localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); if (area !== 500) localStorage.setItem('duel:quest:area:v1', String(area)); localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ [area]: pos })); localStorage.setItem('duel:quest:areas:v1', JSON.stringify(been));
            localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:hunt:v1', '5'); localStorage.setItem('duel:quest:forest:v1', JSON.stringify(bag));
        }
        localStorage.setItem('duel:quest:mute:v1', '1'); window.open = () => null;
    }, { ...SEED, ...seed }, area, pos, been, { ...BAG, ...bag });
    const T = {
        page, shot: n => page.screenshot({ path: `${OUT}/${name}-${n}-${size[0]}.png` }),
        click: async sel => { await page.waitForSelector(sel, { timeout: 8000 }); await page.evaluate(s => document.querySelector(s).click(), sel); await wait(350); },
        has: sel => page.evaluate(s => !!document.querySelector(s), sel),
        attr: (sel, a) => page.evaluate((s, a) => document.querySelector(s)?.getAttribute(a) ?? null, sel, a),
        text: () => page.evaluate(() => document.body.innerText),
        bag: () => page.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:forest:v1') || '{}')),
        find: async id => { await page.evaluate(i => window.__find(i), id); await wait(500); },
        key: async k => { await page.keyboard.press(k); await wait(900); },
        // 1回釣る: how = right / wrong / early / late
        fish: async (how = 'right') => {
            await T.click('[data-cast]');
            if (how === 'early') { await wait(300); await T.click('[data-pull]'); return; }
            await page.waitForSelector('[data-fish=bite], [data-fish=miss]', { timeout: 9000 });
            if (await T.has('[data-fish=miss]')) return 'wild';
            if (how === 'late') { await wait(1600); return; }
            await T.click('[data-pull]');
            for (let i = 0; i < 2; i++) {
                await page.waitForSelector('[data-reel], [data-fish-got]', { timeout: 5000 }); if (await T.has('[data-fish-got]')) break;
                await T.click(`[data-reel-choice=${how}]`); await wait(1200);
                if (how === 'wrong') return;
            }
        },
    };
    try {
        await page.goto(BASE + '/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 }); await wait(2500);
        await page.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(2400);
        const r = await body(T);
        say(!!r && !errs.length, `${name} ${size[0]} | ${typeof r === 'string' ? r : JSON.stringify(r)}`);
        if (errs.length) console.log('   エラー', errs.slice(0, 3).join(' || '));
    } catch (e) { bad++; console.log('NG ', name, e.message.slice(0, 300)); try { await page.screenshot({ path: `${OUT}/${name}-ERR.png` }); } catch { /* 無視 */ } }
    await ctx.close();
};

// 釣り人: 話す → ざおをもらう → 釣る(1匹め) → 頼みごとが進む
await run('nagi', { area: 501, pos: { x: 5, y: 24 } }, async T => {
    await T.shot('map'); await T.key('ArrowDown'); await wait(400);
    if (!await T.has('[data-talk=nagi]')) return false; await T.shot('talk');
    await T.click('[data-talk-do]'); await T.shot('gift'); await T.click('[data-talk-next]'); await T.shot('ask'); await T.click('[data-talk-ok]');
    const b1 = await T.bag(); if (b1.rod !== 1 || b1.bait !== 8) return false;
    await T.find('501fish'); await T.shot('fish-ready');
    await T.click('[data-cast]'); await wait(700); await T.shot('fish-wait'); await T.page.waitForSelector('[data-fish=bite], [data-fish=miss]', { timeout: 9000 }); await T.shot('fish-bite');
    if (await T.has('[data-fish=bite]')) { await T.click('[data-pull]'); await T.shot('fish-reel'); await T.click('[data-reel-choice=right]'); await wait(1300); await T.shot('fish-got'); }
    const b2 = await T.bag(), n = Object.values(b2.fish).reduce((a, x) => a + x.n, 0);
    await T.click('[data-fish-close]'); await T.find('nagi'); await T.shot('talk2');
    const ready = await T.has('[data-talk-do]'); if (ready) { await T.click('[data-talk-do]'); await T.shot('talk3'); }
    const b3 = await T.bag();
    return n === 1 && ready && b3.q.nagi === 2 && `魚 ${Object.keys(b2.fish)} えさ ${b2.bait} 頼み ${b3.q.nagi}`;
});
// 釣り: 早すぎ・遅すぎ・外す・3匹めは鍵・えさ切れ
await run('fish', { area: 501, pos: { x: 6, y: 25 }, bag: { rod: 1, bait: 9, fish: { f1: { n: 2, max: 20 } } } }, async T => {
    await T.find('501fish');
    await T.fish('early'); const a = await T.text(); await T.shot('early'); await T.click('[data-again]');
    await T.fish('late'); const b = await T.text(); await T.click('[data-again]');
    await T.fish('wrong'); await wait(400); const c = await T.text(); await T.shot('wrong'); await T.click('[data-again]');
    let key = null; for (let i = 0; i < 4 && !key; i++) { await T.fish('right'); await wait(900); key = await T.attr('[data-fish-got]', 'data-fish-got'); if (!key) await T.click('[data-again]'); }
    await T.shot('key'); const bg = await T.bag();
    return /早すぎた/.test(a) && /おそい|大きいの/.test(b) && /糸が切れた|大きいの/.test(c) && key === 'key' && bg.items.key === 1 && `えさ ${bg.bait} 鍵 ${bg.items.key}`;
});
// 釣り: えさが無い / ざおが無い
await run('nobait', { area: 502, pos: { x: 14, y: 27 }, bag: { rod: 1, bait: 0 } }, async T => { await T.find('502fish'); await T.shot('nobait'); return /えさが無い/.test(await T.text()); });
await run('norod', { area: 503, pos: { x: 10, y: 14 } }, async T => { await T.key('ArrowLeft'); await T.shot('norod'); const t = await T.text(); await T.find('503ore1'); return /釣りざおがあれば/.test(t) && /つるはしがあれば/.test(await T.text()); });
// 大物: 言葉が2つ
await run('bigfish', { area: 502, pos: { x: 14, y: 27 }, bag: { rod: 2, bait: 12, items: { hook: 1, float: 1 } } }, async T => {
    await T.find('502fish'); let got = [];
    for (let i = 0; i < 12; i++) { await T.fish('right'); await wait(900); const g = await T.attr('[data-fish-got]', 'data-fish-got'); if (g) got.push(g); if (g === 'f6') { await T.shot('nushi'); break; } await wait(1300); if (await T.has('[data-again]')) await T.click('[data-again]'); else if (await T.has('[data-hunt]')) { got.push('野生'); break; } else break; }
    const b = await T.bag(); if (got.length < 3) console.log('   確かめ', got); return got.length >= 3 && `釣れた ${got.join(',')} / 記録 ${JSON.stringify(b.fish)}`;
});
// 採掘
await run('mine', { area: 503, pos: { x: 16, y: 10 }, bag: { pick: 1, items: { lantern: 1 } } }, async T => {
    await T.shot('map'); await T.key('ArrowUp'); if (!await T.has('[data-mine]')) return false; await T.shot('mine');
    for (let i = 0; i < 3; i++) { await T.page.evaluate(() => document.querySelector('[data-swing]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await wait(420); }
    await T.shot('end'); const gain = Number(await T.attr('[data-mine-gain]', 'data-mine-gain')); await T.click('[data-mine-close]');
    const b = await T.bag(), gone = !await T.has('[data-find="503ore1"]');
    return b.nodes.includes('503ore1') && (b.items.crystal || 0) === gain && gone && `かけら ${gain}`;
});
// 学者: つるはし → 水晶3つ → 扉(今日の文を順に灯す。1回まちがえる)
await run('roku', { area: 503, pos: { x: 12, y: 6 }, bag: { items: { crystal: 3 } } }, async T => {
    await T.key('ArrowLeft'); await T.shot('talk'); await T.click('[data-talk-do]'); await T.click('[data-talk-next]'); await T.click('[data-talk-do]'); await T.click('[data-talk-next]'); await T.shot('ask'); await T.click('[data-talk-ok]');
    await T.find('503door'); const door = await T.text(); await T.shot('door');
    const order = await T.page.evaluate(() => window.__runeOrder);
    await T.find(order[1]); const wrong = await T.text();
    await T.find(order[0]); await T.find(order[2]); const reset = await T.text();
    for (const id of order) await T.find(id); await T.shot('lit'); const all = await T.text();
    await T.find('503door'); await wait(600); await T.shot('open'); const open = await T.text();
    await T.find('503door'); const again = await T.text();
    await T.find('roku'); const fin = await T.has('[data-talk-do]'); if (fin) await T.click('[data-talk-do]'); await T.shot('thanks');
    const b = await T.bag();
    return /英語の順に灯せ/.test(door) && /始まらない/.test(wrong) && /順がちがう/.test(reset) && /扉の動く音/.test(all) && /石 \+50/.test(open) && /あしたの朝/.test(again) && fin && b.q.roku === 3 && b.pick === 1 && b.doors === 1 && `文「${(door.match(/「(.+?)」/) || [])[1]}」`;
});
// 薬師: きのこ5本 → 団子を作る → ぬしの証
await run('tochi', { area: 502, pos: { x: 6, y: 24 }, bag: { bait: 2, items: { kinoko: 7, proof: 1, fur: 2, claw: 1 } } }, async T => {
    await T.shot('map'); await T.key('ArrowRight'); await T.shot('talk'); await T.click('[data-talk-do]'); await T.click('[data-talk-next]'); await T.shot('craft');
    await T.click('[data-make=dango]'); const b1 = await T.bag(); await T.click('[data-talk-do]'); await T.shot('whistle'); await T.click('[data-talk-next]');
    const b2 = await T.bag(); return b1.bait === 10 && b1.items.kinoko === 0 && b2.items.whistle === 2 && b2.q.tochi === 2 && `えさ ${b1.bait} 笛 ${b2.items.whistle}`;
});
// きのこが素材になる
await run('kinoko', { area: 502, pos: { x: 8, y: 22 } }, async T => { await wait(4000); for (let i = 0; i < 5; i++) await T.find('502kinoko' + i); await wait(1700); const toast = await T.has('[data-ck-toast]'); await T.shot('toast'); const b = await T.bag(); return b.items.kinoko === 5 && b.got.includes('kinoko5') && toast && 'きのこ 5 ・ チェッカーの札が出た'; });
// 祠の鍵
await run('shrine', { area: 502, pos: { x: 5, y: 22 }, bag: { items: { key: 1 } } }, async T => { await T.find('502shrine'); await wait(500); await T.shot('shrine'); const t = await T.text(); await T.find('502shrine'); return /石 \+80/.test(t) && /苔むした祠/.test(await T.text()); });
// 大樹のうろ: 3人が済むまで根がふさぐ → 済むと入れる → 玉座
await run('roots', { area: 502, pos: { x: 12, y: 8 }, seed: { shiny: ['m118'] } }, async T => { await T.key('ArrowUp'); await T.shot('roots'); return /ふさいでいる/.test(await T.text()) && !await T.has('[data-link="504"]'); });
await run('hollow', { area: 502, pos: { x: 12, y: 8 }, seed: { shiny: ['m118'] }, bag: { q: { nagi: 3, tochi: 2, roku: 3 } } }, async T => {
    await T.shot('before'); await T.key('ArrowUp'); await wait(600); await T.shot('card'); await wait(2800); await T.shot('in');
    const card = await T.attr('[data-hud]', 'data-hud'); const hud = await T.page.evaluate(() => document.querySelector('[data-hud]')?.textContent || '');
    await T.find('504nest'); await wait(500); await T.shot('nest'); const t = await T.text();
    return /大樹のうろ/.test(hud) && /石 \+100/.test(t) && 'うろに入れた';
});
// 落ち橋の谷: はしごが無いと立て札だけ → ロクに作ってもらう → 降りる → 橋の番人
await run('norope', { area: 501, pos: { x: 9, y: 33 } }, async T => { await T.key('ArrowDown'); const t = await T.text(); return /はしごがあれば/.test(t) && !await T.has('[data-link="505"]'); });
await run('rope', { area: 503, pos: { x: 12, y: 6 }, bag: { pick: 1, q: { roku: 3 }, items: { fur: 3, claw: 2 } } }, async T => { await T.key('ArrowLeft'); await T.shot('craft'); await T.click('[data-make=rope]'); const b = await T.bag(); return b.items.rope === 1 && !b.items.fur && 'なわばしご'; });
await run('gorge', { area: 501, pos: { x: 8, y: 34 }, bag: { items: { rope: 1 } } }, async T => {
    await T.shot('before'); await T.key('ArrowDown'); await wait(3200); await T.shot('in'); const hud = await T.page.evaluate(() => document.querySelector('[data-hud]')?.textContent || '');
    return /落ち橋の谷/.test(hud) && '谷に降りた';
});
await run('bridge', { area: 505, pos: { x: 11, y: 16 }, been: [501, 502, 503, 505], bag: { items: { rope: 1 } } }, async T => { await T.shot('bridge'); await T.key('ArrowDown'); await T.key('ArrowDown'); await wait(4200); await T.shot('lord'); return await T.has('[data-hunt]') && /色違いの/.test(await T.text()) && '橋の番人'; });
await run('gorge-low', { area: 505, pos: { x: 12, y: 24 }, been: [501, 502, 503, 505], bag: { pick: 1, items: { rope: 1 } }, seed: { shiny: ['m114'] } }, async T => { await T.shot('low'); await T.find('505tower'); const t = await T.text(); return /石 \+30/.test(t) && !await T.has('[data-lord]'); });
// 月見の花畑: 入る → 石碑 → 花 → 釣り
await run('moon', { area: 505, pos: { x: 22, y: 19 }, been: [501, 502, 503, 505], bag: { rod: 1, bait: 6, items: { rope: 1 } } }, async T => {
    await T.key('ArrowRight'); await wait(3200); await T.shot('in'); const hud = await T.page.evaluate(() => document.querySelector('[data-hud]')?.textContent || '');
    await T.find('506stone'); await wait(500); await T.shot('wish'); const w = await T.text(); await T.find('506stone'); const w2 = await T.text();
    for (let i = 0; i < 5; i++) await T.find('506hana' + i);
    await T.find('506fish'); await T.shot('fish'); await T.fish('right'); await wait(900); await T.shot('got'); const g = await T.attr('[data-fish-got]', 'data-fish-got');
    const b = await T.bag();
    return /月見の花畑/.test(hud) && /をもらった/.test(w) && /1日に1つ/.test(w2) && b.items.hana === 5 && b.wish > 0 && `願い ok / 花 5 / 魚 ${g}`;
});
await run('moon-pc', { area: 506, pos: { x: 8, y: 15 }, been: [501, 502, 503, 505, 506], size: [1366, 657], bag: { items: { rope: 1 } } }, async T => { await T.shot('map'); return true; });
// チェッカー
await run('checker', { area: 500, pos: { x: 11, y: 30 }, been: [501, 502, 503], bag: { rod: 1, pick: 1, bait: 4, items: { kinoko: 3, crystal: 2, scale: 1 }, fish: { f1: { n: 3, max: 31.2 }, f4: { n: 1, max: 44 } }, q: { nagi: 3 }, doors: 1, got: ['mined'] } }, async T => {
    await wait(200); const banner = await T.has('[data-ck-toast]') ? 'チェッカー' : ''; await T.shot('banner'); await T.click('[data-checker-open]'); await T.shot('sheet');
    const pct = Number(await T.attr('[data-checker-pct]', 'data-checker-pct')), on = await T.page.evaluate(() => document.querySelectorAll('[data-cell-ok="1"]').length);
    await T.click('[data-cell=f6]'); await T.shot('cell'); const b = await T.bag();
    if (!(/チェッカー/.test(banner) && on === 7 && pct === 28)) console.log('   確かめ', /チェッカー/.test(banner), on, pct, b.got);
    return on === 7 && pct === 28 && b.got.filter(x => x.startsWith('c:')).length === 7 && `${on}マス ${pct}% 列 ${b.got.filter(x => x.startsWith('l:')).length}`;
});
await run('checker-pc', { area: 501, pos: { x: 8, y: 16 }, size: [1366, 657], bag: { rod: 1, fish: { f1: { n: 1, max: 20 } } } }, async T => { await wait(1500); await T.shot('map'); await T.click('[data-checker-open]'); await T.shot('sheet'); return true; });
// 追い風の笛: 手ごわい相手で 4手
await run('whistle', { area: 500, pos: { x: 11, y: 30 }, bag: { items: { whistle: 1 } } }, async T => { await T.page.evaluate(() => window.__meet('m116')); await wait(4500); await T.shot('hunt'); const n = await T.attr('[data-hunt-turns]', 'data-hunt-turns'); const b = await T.bag(); return n === '4' && !b.items.whistle && 'あと4手'; });
await browser.close(); console.log('だめ', bad); process.exit(bad ? 1 : 0);
