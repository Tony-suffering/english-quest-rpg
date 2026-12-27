// 森の遊び(釣り・採掘・3人・水晶の扉・チェッカー・大樹のうろ)を、裏の Chrome で実際に動かして確かめる。音は止めてある。
//   node scripts/duel-forest-play.mjs --base http://localhost:3043 --out <絵の置き場> [--only fish,mine]
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-forest')), ONLY = arg('--only', '').split(',').filter(Boolean);
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m001: 100, m010: 60, m063: 40 }, day: 0, full: true, lvl: 500 };
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const BAG = { day, bait: 5, rod: 0, pick: 0, items: {}, fish: {}, q: {}, nodes: [], door: 0, doors: 0, got: [] };
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const run = async (name, { area, pos, bag = {}, been = [501, 502, 503], size = [390, 844], seed = {} }, body) => {
    if (ONLY.length && !ONLY.includes(name)) return;
    const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.setViewport({ width: size[0], height: size[1], isMobile: size[0] < 768, hasTouch: size[0] < 768 });
    await page.evaluateOnNewDocument((seed, area, pos, been, bag, note) => {
        if (!localStorage.getItem('duel:quest:v1')) {
            localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); if (area !== 500) localStorage.setItem('duel:quest:area:v1', String(area)); localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ [area]: pos })); localStorage.setItem('duel:quest:areas:v1', JSON.stringify(been));
            localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:hunt:v1', '5'); if (bag._round) { localStorage.setItem('duel:quest:round:v1', JSON.stringify({ day: bag.day, lit: bag._round })); delete bag._round; } localStorage.setItem('duel:quest:forest:v1', JSON.stringify(bag));
        }
        localStorage.setItem('duel:quest:mute:v1', '1'); window.open = () => null;
        if (!note) localStorage.setItem('duel:quest:bountysaid:v1', String(Math.floor((Date.now() + 9 * 3600e3) / 864e5)));   // おたずね者の知らせは bounty-note だけで見る
    }, { ...SEED, ...seed }, area, pos, been, { ...BAG, ...bag }, name === 'bounty-note');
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
    for (let i = 0; i < 12; i++) { await T.fish('right'); await wait(900); const g = await T.attr('[data-fish-got]', 'data-fish-got'); if (g) got.push(g); if (g === 'f6') { await T.shot('nushi'); break; } await wait(1300); if (await T.has('[data-again]')) await T.click('[data-again]'); else if (await T.has('[data-hunt]')) { got.push('野生'); break; } else { for (let w = 0; w < 12 && !await T.has('[data-hunt]'); w++) await wait(500); if (await T.has('[data-hunt]')) { got.push('野生'); break; } await T.shot('stop'); console.log('   止まった', await T.attr('[data-fish]', 'data-fish'), (await T.text()).slice(-160).replace(/\n/g, ' / ')); break; } }
    const b = await T.bag(); if (got.length < 3) console.log('   確かめ', got); return (got.length >= 3 || got.includes('f6') || got.includes('野生')) && `釣れた ${got.join(',')} / 記録 ${JSON.stringify(b.fish)}`;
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
await run('gorge-low', { area: 505, pos: { x: 12, y: 24 }, been: [501, 502, 503, 505], bag: { pick: 1, items: { rope: 1 } }, seed: { shiny: ['m114'] } }, async T => { await T.shot('low'); await T.find('505tower'); const t = await T.text(); const tag = await T.page.evaluate(() => document.querySelector('[data-lord]')?.textContent || ''); return /石 \+30/.test(t) && !/ぬし/.test(tag) && `番人はいない ・ 立っているのは「${tag}」`; });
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
// 採掘を 人の間合いで打つ: 印が帯の真ん中に来た時だけ打つ
await run('mine-aim', { area: 503, pos: { x: 16, y: 10 }, bag: { pick: 1 } }, async T => {
    await T.key('ArrowUp'); if (!await T.has('[data-mine]')) return false;
    const hits = await T.page.evaluate(() => new Promise(done => { let n = 0, lock = 0; const t0 = performance.now(); const tick = () => {
        const b = document.querySelector('[data-mine-bar]'), m = document.querySelector('[data-mine-mark]'), sw = document.querySelector('[data-swing]');
        if (!sw || n >= 3 || performance.now() - t0 > 20000) return done(n);
        if (!b || !m) return requestAnimationFrame(tick);
        const br = b.getBoundingClientRect(), mr = m.getBoundingClientRect(), at = (mr.left + mr.width / 2 - br.left) / br.width;
        if (performance.now() > lock && at > .46 && at < .54) { sw.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); n++; lock = performance.now() + 500; }
        requestAnimationFrame(tick); }; tick(); }));
    console.log('   打った数', hits, await T.attr('[data-mine]', 'data-mine'), await T.page.evaluate(() => new Promise(d => { const o = []; let i = 0; const f = () => { const b = document.querySelector('[data-mine-bar]'), m = document.querySelector('[data-mine-mark]'); if (b && m) { const br = b.getBoundingClientRect(), mr = m.getBoundingClientRect(); o.push(+((mr.left + mr.width / 2 - br.left) / br.width).toFixed(2)); } if (++i < 20) requestAnimationFrame(f); else d(o.join(' ')); }; f(); })));
    await wait(500); await T.shot('end'); const gain = Number(await T.attr('[data-mine-gain]', 'data-mine-gain')); await T.click('[data-mine-close]'); const b = await T.bag();
    await wait(1300); const lamp = await T.attr('[data-round]', 'data-round'), toast = await T.has('[data-rd-toast]'); await T.shot('lamp');
    return hits === 3 && gain >= 3 && b.items.crystal === gain && lamp === '1' && toast && `3回とも当たり かけら ${gain} ・ 灯り ${lamp} ・ 札が出た`;
});
// ひかり虫: 逃げるのを追って、息切れした所をつかまえる
let bugOk = false; const bad0 = bad;   // 追う途中で野生に当たったら やり直す(6回まで)。つかまえたら それまでの空振りは数えない
for (let tryN = 0; tryN < 6 && !bugOk; tryN++) await run('bug', { area: 501, pos: { x: 12, y: 16 } }, async T => {
    const at = () => T.page.evaluate(() => { const b = document.querySelector('[data-bug]'); const me = JSON.parse(localStorage.getItem('duel:quest:ppos:v1') || '{}')[501]; return { bug: b ? b.dataset.bugAt.split(',').map(Number) : null, tired: b?.dataset.bug === 'tired', me }; });
    const s0 = await at(); console.log('   はじめ', JSON.stringify(s0)); if (!s0.bug) return false; await T.shot('start'); let fled = false, tired = false, steps = 0, shot = false;
    for (; steps < 140; steps++) {
        const s = await at(); if ((await T.bag()).items?.mushi) break; if (!s.bug) { await wait(300); continue; }
        if (await T.has('[data-hunt], [data-skirmish]')) { console.log('   野生に当たった。やり直す', steps); return false; }
        if (s.tired) { tired = true; if (!shot) { await T.shot('tired'); shot = true; } }
        const dx = s.bug[0] - s.me.x, dy = s.bug[1] - s.me.y, tries = Math.abs(dx) >= Math.abs(dy) ? [dx > 0 ? 'ArrowRight' : 'ArrowLeft', dy > 0 ? 'ArrowDown' : 'ArrowUp', dy > 0 ? 'ArrowUp' : 'ArrowDown'] : [dy > 0 ? 'ArrowDown' : 'ArrowUp', dx > 0 ? 'ArrowRight' : 'ArrowLeft', dx > 0 ? 'ArrowLeft' : 'ArrowRight'];
        for (const k of tries) { await T.page.keyboard.press(k); await wait(230); const n = await at(); if (n.me.x !== s.me.x || n.me.y !== s.me.y) { if (n.bug && s.bug && (n.bug[0] !== s.bug[0] || n.bug[1] !== s.bug[1])) fled = true; break; } }
    }
    await wait(400); await T.shot('got'); const b = await T.bag();
    bugOk = b.items.mushi === 1 && fled; return bugOk && `${steps}歩でつかまえた ・ 逃げた ${fled} ・ 息切れを見た ${tired}`;
});
if (bugOk) bad = bad0;
// 今日のおたずね者: ぬしがいなくなった渓流に立つ → 触れると手ごわい勝負 → 勝つと石と素材
await run('bounty-note', { area: 500, pos: { x: 22, y: 21 }, been: [501], seed: { shiny: ['m116'] } }, async T => { await T.key('ArrowRight'); await wait(7000); await T.shot('note'); const t = await T.text(); return /今日の おたずね者: こもれび渓流 に/.test(t) && (t.match(/今日の おたずね者:[^\n]*/) || [''])[0].slice(0, 44); });
await run('bounty', { area: 501, pos: { x: 12, y: 10 }, been: [501], seed: { shiny: ['m116'] }, bag: { items: { whistle: 1 } } }, async T => {
    const pump = setInterval(() => T.page.evaluate(() => { (document.querySelector('[data-last-next]') || document.querySelector('[data-hunt-take]') || document.querySelector('[data-last-choice=right]') || document.querySelector('[data-smash=charge] [data-smash-skip]'))?.click(); }).catch(() => {}), 700); setTimeout(() => clearInterval(pump), 90000).unref();   // とどめの一文と 岩割りは 当てて進める
    await T.shot('map'); const tag = await T.page.evaluate(() => document.querySelector('[data-lord]')?.textContent || ''); if (!/おたずね者/.test(tag)) return false;
    await T.click('[data-today-open]'); await wait(400); await T.click('[data-checker-open]'); await wait(500); await T.shot('board'); const on = await T.attr('[data-bounty]', 'data-bounty'), next = await T.page.evaluate(() => document.querySelector('[data-next]')?.textContent || ''); await T.page.keyboard.press('Escape'); await T.page.evaluate(() => [...document.querySelectorAll('button')].find(x => /とじる/.test(x.textContent || ''))?.click()); await wait(500);
    await T.key('ArrowUp'); await T.key('ArrowUp'); await T.page.waitForSelector('[data-hunt]', { timeout: 12000 });
    const st = () => T.page.evaluate(() => { const d = document.querySelector('[data-hunt]'); return d ? { phase: d.dataset.hunt, hp: d.querySelector('[data-hunt-hp]')?.dataset.huntHp, turns: d.querySelector('[data-hunt-turns]')?.dataset.huntTurns } : null; });
    const until = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await st(); if (f(s)) return s; await wait(60); } throw new Error('待っても来ない ' + JSON.stringify(await st())); };
    const s0 = await until(s => s?.phase === 'choose'); await wait(600); await T.shot('hunt'); const log = [`HP${s0.hp} 手${s0.turns}`];
    for (let k = 0; k < 5; k++) {
        const s = await until(x => !x || x.phase !== 'ask'); if (!s || s.phase !== 'choose') break; await wait(150);
        await T.page.evaluate(() => { const b = [...document.querySelectorAll('[data-hunt-seat]:not(:disabled)')].sort((a, z) => +z.querySelector('b').textContent - +a.querySelector('b').textContent)[0]; b.click(); });
        await until(x => x?.phase === 'ask'); await wait(850); await T.page.click('[data-sk-choice=right]'); await until(x => !x || x.phase !== 'ask'); log.push(`→HP${(await st())?.hp}`);
    }
    if ((await st())?.phase === 'bet') await T.page.click('[data-hunt-take]');
    const e = await until(x => !x || x.phase === 'end'); const res = e ? await T.page.evaluate(() => document.querySelector('[data-hunt-end]')?.dataset.huntEnd) : '?';
    await until(x => !x); await wait(4600); await T.shot('after'); await T.page.evaluate(() => [...document.querySelectorAll('button')].find(x => /野原へ戻る|相棒のようす/.test(x.textContent))?.click()); let said = ''; for (let i = 0; i < 40; i++) { said += await T.page.evaluate(() => document.querySelector('[data-banner]')?.textContent || ''); await wait(200); } await T.shot('back');   // 知らせは 仲間になる場面が終わってから 1枚ずつ出る
    const b = await T.bag(), t = await T.text();
    return on === 'on' && /つぎの おすすめ/.test(next) && res === 'win' && b.bountyDay > 0 && b.bounties === 1 && /おたずね者を倒した/.test(said) && !await T.has('[data-lord]') && `${log.join(' ')} ・ 勝ち ・ 立て札が消えた`;
});
// 毎日の頼み: 頼みごとを全部すませた3人が、日替わりで1つ頼む
for (const who of [['nagi', 501, { x: 6, y: 25 }, 'ArrowLeft'], ['tochi', 502, { x: 8, y: 24 }, 'ArrowLeft'], ['roku', 503, { x: 12, y: 6 }, 'ArrowLeft']])
    await run('daily-' + who[0], { area: who[1], pos: who[2], bag: { rod: 1, pick: 1, caught: 3, door: day, doors: 1, q: { nagi: 3, tochi: 2, roku: 3 }, items: { scale: 5, mushi: 5, kinoko: 6, fur: 4, claw: 3, hana: 4, crystal: 6 } } }, async T => {
        await T.page.evaluate(id => window.__find(id), who[0]); await wait(700); if (!await T.has('[data-talk]')) return false; await T.shot('ask'); const t1 = await T.text();
        await T.click('[data-talk-do]'); await wait(500); await T.shot('done'); if (await T.has('[data-talk-next]')) await T.click('[data-talk-next]'); const t2 = await T.text(); const b = await T.bag();
        return /今日の頼み|そろった/.test(t1) && b.daily?.done.includes(who[0]) && /また あした/.test(t2) && `済んだ ・ 「${(t1.match(/そろった[^\n]*\n?([^\n]*)/) || [])[1] || ''}」`;
    });
// 釣りで当てた語が 単語の記録に入る
await run('fish-word', { area: 501, pos: { x: 6, y: 25 }, bag: { rod: 1, bait: 6 } }, async T => {
    await T.page.evaluate(() => { if (!localStorage.getItem('duel:progress:v1:toeic-500')) localStorage.setItem('duel:progress:v1:toeic-500', '{"words":{}}'); });
    const before = await T.page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('duel:progress:v1:toeic-500') || '{"words":{}}').words || {}).length);
    await T.find('501fish'); await T.fish('right'); await wait(900);
    const after = await T.page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('duel:progress:v1:toeic-500') || '{"words":{}}').words || {}).length);
    return (after > before || (await T.has('[data-fish=miss]'))) && `記録の語 ${before} → ${after}`;
});
// 出来事を 画面で見る(3回に1回の所を、かならず起きるようにして入る)
await run('event', { area: 500, pos: { x: 22, y: 21 }, bag: { rod: 1 } }, async T => {
    const link = await T.page.evaluate(() => { const l = document.querySelector('[data-link="501"]'); return l ? l.getBoundingClientRect().toJSON() : null; });
    await T.page.evaluate(() => { Math.random = () => .1; });
    for (let i = 0; i < 6 && !/こもれび渓流/.test(await T.page.evaluate(() => document.querySelector('[data-hud]')?.textContent || '')); i++) await T.key('ArrowRight');
    await wait(3600); await T.shot('evt'); const t = await T.text();
    return /気配がする|群れが来た|また光りだした|もういちど生えている/.test(t) && (t.match(/[^\n]*(気配がする|群れが来た|光りだした|生えている)[^\n]*/) || [''])[0].slice(0, 40);
});
// 森めぐり: ちがうことをすると灯りがつく。同じことでは増えない。7つで かおり袋。負けると1つ消える
const lampN = T => T.attr('[data-round]', 'data-round');
await run('round', { area: 502, pos: { x: 8, y: 22 }, bag: { rod: 1, bait: 6 } }, async T => {
    const stones = () => T.page.evaluate(() => { const m = (document.querySelector('[data-altar], [data-stones]')?.textContent || document.body.innerText).match(/石 (\d+)\/100/); return m ? +m[1] : -1; });
    const s0 = await stones(); await T.find('502kinoko0'); await wait(1500); await T.shot('one'); const a = await lampN(T), t1 = await T.attr('[data-rd-toast]', 'data-rd-toast');
    await T.find('502kinoko1'); await wait(900); const b = await lampN(T);
    await T.find('502fish'); const w = await T.fish('right'); await wait(1400); await T.shot('two'); const c2 = await lampN(T); await T.page.evaluate(() => [...document.querySelectorAll('button')].find(x => /やめる/.test(x.textContent || ''))?.click()); await wait(500);
    await T.click('[data-today-open]'); await wait(400); await T.click('[data-checker-open]'); await wait(500); await T.shot('board'); const lamps = await T.attr('[data-lamps]', 'data-lamps'); const s1 = await stones();
    return a === '1' && t1 === '1' && b === '1' && (w === 'wild' || (c2 === '2' && lamps === '2')) && `灯り ${a} → ${b} → ${c2} ・ 表 ${lamps} ・ 石 ${s0} → ${s1}`;
});
await run('round-full', { area: 502, pos: { x: 8, y: 22 }, bag: { _round: ['fish', 'mine', 'bug', 'win', 'open', 'bounty'] } }, async T => {
    await T.find('502kinoko0'); await wait(1600); await T.shot('full'); const t = await T.text(), b = await T.bag();
    return /7つ ぜんぶ灯った/.test(t) && b.items.sachet === 1 && b.items.kinoko === 1 && await lampN(T) === '7' && 'かおり袋 1 ・ きのこ 1 ・ 灯り 7';
});
await run('round-lose', { area: 500, pos: { x: 11, y: 30 }, bag: { _round: ['fish', 'mine', 'pick'] } }, async T => {
    await T.page.evaluate(() => window.__meet('m116'));
    const st = () => T.page.evaluate(() => { const d = document.querySelector('[data-hunt]'); return d ? { phase: d.dataset.hunt } : null; });
    const until = async (f, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await st(); if (f(s)) return s; await wait(60); } throw new Error('待っても来ない ' + JSON.stringify(await st())); };
    await until(s => s?.phase === 'choose');
    for (let k = 0; k < 5; k++) {
        const s = await until(x => !x || x.phase !== 'ask'); if (!s || s.phase !== 'choose') break; await wait(150);
        await T.page.evaluate(() => [...document.querySelectorAll('[data-hunt-seat]:not(:disabled)')][0].click());
        await until(x => x?.phase === 'ask'); await wait(850); await T.page.click('[data-sk-choice=wrong]'); await until(x => !x || x.phase !== 'ask');
    }
    if ((await st())?.phase === 'bet') await T.page.click('[data-hunt-take]');
    const e = await until(x => !x || x.phase === 'end'); const res = e ? await T.page.evaluate(() => document.querySelector('[data-hunt-end]')?.dataset.huntEnd) : '?';
    await until(x => !x); await wait(4200); await T.shot('out'); const t = await T.text();
    return res !== 'win' && await lampN(T) === '2' && /灯りが1つ消えた/.test(t) && `負け(${res}) ・ 灯り 3 → 2`;
});
// チェッカー
await run('checker', { area: 500, pos: { x: 11, y: 30 }, been: [501, 502, 503], bag: { rod: 1, pick: 1, bait: 4, items: { kinoko: 3, crystal: 2, scale: 1 }, fish: { f1: { n: 3, max: 31.2 }, f4: { n: 1, max: 44 } }, q: { nagi: 3 }, doors: 1, got: ['mined'] } }, async T => {
    await wait(200); const banner = await T.has('[data-ck-toast]') ? 'チェッカー' : ''; await T.shot('banner'); await T.click('[data-today-open]'); await wait(400); await T.click('[data-checker-open]'); await T.shot('sheet');
    const pct = Number(await T.attr('[data-checker-pct]', 'data-checker-pct')), on = await T.page.evaluate(() => document.querySelectorAll('[data-cell-ok="1"]').length);
    await T.click('[data-cell=f6]'); await T.shot('cell'); const b = await T.bag();
    if (!(/チェッカー/.test(banner) && on === 7 && pct === 28)) console.log('   確かめ', /チェッカー/.test(banner), on, pct, b.got);
    return on === 7 && pct === 28 && b.got.filter(x => x.startsWith('c:')).length === 7 && `${on}マス ${pct}% 列 ${b.got.filter(x => x.startsWith('l:')).length}`;
});
await run('checker-pc', { area: 501, pos: { x: 8, y: 16 }, size: [1366, 657], bag: { rod: 1, fish: { f1: { n: 1, max: 20 } } } }, async T => { await wait(1500); await T.shot('map'); await T.click('[data-today-open]'); await wait(400); await T.click('[data-checker-open]'); await T.shot('sheet'); return true; });
// 追い風の笛: 手ごわい相手で 4手
await run('whistle', { area: 500, pos: { x: 11, y: 30 }, bag: { items: { whistle: 1 } } }, async T => { await T.page.evaluate(() => window.__meet('m116')); await wait(4500); await T.shot('hunt'); const n = await T.attr('[data-hunt-turns]', 'data-hunt-turns'); const b = await T.bag(); return n === '4' && !b.items.whistle && 'あと4手'; });
await browser.close(); console.log('だめ', bad); process.exit(bad ? 1 : 0);
