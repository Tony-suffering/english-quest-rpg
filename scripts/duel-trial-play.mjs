// 試練4つ(バッジ試験・鳴き声・手紙・覚醒)を実際に解く。音は止めてある   node scripts/duel-trial-play.mjs [--out 置き場] [--w 390 --h 844] [--only badge600,letter,...] [--base http://localhost:3061]
import fs from 'node:fs'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, out = arg('--out', ''), W = +arg('--w', 390), H = +arg('--h', 844), only = arg('--only', 'badge500,badge600,badge700,lose600,cry,letter,awake,awakeng').split(','), base = arg('--base', 'http://localhost:3061'); if (out) fs.mkdirSync(out, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (c, t) => { console.log(c ? 'ok ' : 'だめ', t); if (!c) bad++; };
const SAVE = { el: 'water', start: 600, ok: [], miss: [], at: Date.now(), party: ['m006', 'm010', 'm063'], land: 600, badges: [500], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'first_600', 'arrive_600'], mxp: { m006: 900, m010: 120, m063: 80 }, day: 0, full: true, lvl: 500 };
const b = await puppeteer.launch({ headless: true, args: ['--mute-audio'] });
const run = async name => {
    const p = await (await b.createBrowserContext()).newPage(), err = []; p.on('pageerror', e => err.push(String(e.stack || e).slice(0, 420))); p.on('console', m => { if (/試練を始められない/.test(m.text())) err.push(m.text().slice(0, 200)); });
    await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    await p.evaluateOnNewDocument(s => { if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(s)); localStorage.setItem('duel:quest:mute:v1', '1'); }, SAVE);
    await p.goto(`${base}/word-duel/quest`, { waitUntil: 'load', timeout: 90000 }); await p.waitForFunction(() => window.__awake, { timeout: 30000 }); await wait(1500);
    await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから/.test(x.textContent || ''))?.click(); }); await wait(1500);
    const lose = /lose|ng$/.test(name), L = +(name.match(/\d+/)?.[0] || 600), k = name.startsWith('awake') ? 'awake' : name.startsWith('cry') ? 'cry' : name.startsWith('letter') ? 'letter' : 'badge';
    await p.evaluate((k, L) => { if (k === 'badge') window.__exam(L); else if (k === 'awake') window.__awake(L); else if (k === 'cry') window.__cry('m033', L); else window.__letter(L, 'm033'); }, k, L);
    const sel = k === 'awake' ? '[data-awake]' : '[data-trial]'; await p.waitForSelector(sel, { timeout: 15000 }); const t0 = Date.now(); let n = 0, over = 0, last = ''; const shot = async s => { if (out) await p.screenshot({ path: `${out}/${W}-${name}-${String(n++).padStart(2, '0')}-${s}.jpg`, type: 'jpeg', quality: 80 }); };
    await wait(900); await shot('in'); let fin = '';
    while (Date.now() - t0 < 62000) {
        const s = await p.evaluate(k => {
            const e = document.querySelector(k === 'awake' ? '[data-awake]' : '[data-trial]'); if (!e) return { gone: document.querySelector('[data-dx]')?.dataset.dx || (document.body.innerText || '').slice(0, 60) };
            const d = e.dataset, wide = document.documentElement.scrollWidth > innerWidth, side = e.querySelector('.aw-side'), tiles = [...e.querySelectorAll('.aw-tile')].map(x => x.getBoundingClientRect()), hid = tiles.length && Math.max(...tiles.map(r => r.bottom)) > innerHeight + 1;
            return { ph: d.awake || d.trial, i: d.awakeI || d.trialI, end: d.awakeEnd || '', a: +(d.awakeA ?? d.trialA), torn: d.awakeTorn, wide, hid, need: side ? side.scrollHeight - side.clientHeight : 0, burnt: !!e.querySelector('.burnt'), n: tiles.length };
        }, k);
        if (s.gone) { fin = s.gone; break; }
        const key = `${s.ph}${s.i}${s.end}${s.burnt}`; const fresh = key !== last; last = key;
        if (fresh) { await wait(420); if (s.wide) over++; if (s.hid && s.need > 6) console.log('  選択肢が下にはみ出す', name, s.i, s.need); if (!(s.ph === 'fx')) await shot(`${s.ph}${s.i}${s.end}`); else { await wait(450); await shot(`fx${s.i}`); } }
        if (s.ph === 'ask' && !s.end) { const j = lose ? (s.a + (s.burnt ? 2 : 1)) % s.n : s.a; await p.evaluate(j => document.querySelector(`[data-awake-pick="${j}"],[data-trial-pick="${j}"]`)?.click(), j); }
        else if (s.ph === 'ask') await p.evaluate(() => document.querySelector('[data-awake-next]')?.click());
        else if (s.ph === 'why') await p.evaluate(() => document.querySelector('[data-trial-next]')?.click());
        else if (s.ph === 'smash') { const h = await p.$('[data-smash]'); if (h) { await p.mouse.move(W / 2, H * .6); await p.mouse.down(); await wait(950); await shot('smash'); await p.mouse.up(); await wait(1600); } }
        else if (s.ph === 'done') { await wait(900); await shot('done'); await p.evaluate(() => document.querySelector('[data-awake-out]')?.click()); }
        else if (s.ph === 'lost') { fin = 'lost'; break; }
        await wait(120);
    }
    await wait(500); await shot('end');
    ok(lose && k === 'badge' ? fin === 'lost' : !!fin && fin !== 'lost', `${name}: 最後まで ${((Date.now() - t0) / 1000).toFixed(0)}秒 → ${fin.replace(/\s+/g, ' ').slice(0, 40)}`); ok(!over, `${name}: 横にはみ出さない`); ok(!err.length, `${name}: エラー ${err.join(' / ') || 0}`);
    await p.browserContext().close();
};
const q = [...only]; await Promise.all([0].map(async () => { while (q.length) { const n = q.shift(); try { await run(n); } catch (e) { ok(false, `${n}: ${String(e).slice(0, 200)}`); } } }));
await b.close(); console.log('だめ', bad); process.exit(bad ? 1 : 0);
