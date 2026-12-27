// 港町(600)の検査。会話の場面を全部めくり、地図を 3つの進みで開く。音は出さない
//   node scripts/duel-minato-play.mjs [--sizes 390x844,1440x900] [--only talk,map0,map1,map2,flow] [--out dir] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const sizes = arg('--sizes', '390x844').split(',').map(s => s.split('x').map(Number)), only = arg('--only', '').split(',').filter(Boolean), out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), PAR = +arg('--par', '2');
if (out) fs.mkdirSync(out, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
const ST = JSON.parse(fs.readFileSync('src/data/quest-story.json', 'utf8')).scenes, IDS = ['arrive_600', 'v600', 'rival_600', 'rival_600_win', 'rival_600_lose', 'dan_600', 'dan_600_win', 'legend_600', 'gym_600_pre', 'gym_600_win', 'depart_600'];
const seen = ['intro', 'pick', 'first_field', 'field_intro', 'v500', 'first_500', 'kai_500', 'gate_500', 'legend_caught', 'slot_intro', 'depart_500'];
const SAVE = { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m003', 'm012', 'm149'], land: 600, badges: [500], seen: [...seen, 'arrive_600'], beat: ['gym500', 'rival500', 'dan500'], mxp: { m003: 3000, m012: 1500, m149: 1500 }, day: 0, full: true, lvl: 500, caughtAt: Date.now(), qdone: [] };
const b = await puppeteer.launch({ headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const open = async ([w, h], save) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: w, height: h, isMobile: w < 700, hasTouch: w < 700 }); p.errs = [];
    p.on('pageerror', e => p.errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) p.errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument(d => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => ms >= 1000 && ms < 9000 && (ms - 1000) % 60 === 0 && String(f).includes('go.current') ? 0 : st(f, ms, ...a); localStorage.setItem('duel:quest:mute:v1', '1'); localStorage.setItem('duel:quest:skip:v1', '1'); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d)); }, save);
    await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForFunction(() => window.__talk && document.querySelector('[data-walkmap]'), { timeout: 60000 }); return p;
};
const shot = (p, n) => out ? p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 72 }) : 0;
const talk = async (sz, ids, tag) => {
    const p = await open(sz, { ...SAVE, beat: [...SAVE.beat, 'rival600', 'dan600'] });
    for (const id of ids) {
        await p.evaluate(i => window.__talk(i), id); await p.waitForSelector(`[data-talk="${id}"]`, { timeout: 20000 });
        for (let i = 0; i < ST[id].length; i++) {
            const text = ST[id][i][1]; const hit = await p.waitForFunction(t => document.querySelector('[data-film-line]')?.textContent === t, { timeout: 20000 }, text).then(() => true, () => false);
            if (!hit) { ok(false, `${tag} ${id}:${i} 台詞が出ない`); await shot(p, `NG-${tag}-${id}-${i}`); break; }
            const sc = await p.evaluate(() => document.querySelector('[data-minato-scene]')?.dataset.minatoScene); if (sc) await p.waitForFunction(() => { const c = document.querySelector('[data-minato-scene]'); return c?.dataset.minatoUp === c?.dataset.minatoScene; }, { timeout: 9000 }).catch(() => ok(false, `${tag} ${id}:${i} 絵が出ない`));
            const wipe = id === 'dan_600_win' && i === 5; if (wipe) { await wait(1500); await shot(p, `${tag}-${id}-${i}a`); await wait(700); await shot(p, `${tag}-${id}-${i}b`); }
            await wait(out ? 900 : 200); const r = await p.evaluate(() => { const e = document.querySelector('[data-film-line]'), q = e.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth + 1 && q.bottom <= innerHeight; });
            if (!wipe || await p.evaluate(t => document.querySelector('[data-film-line]')?.textContent === t, text)) { ok(r, `${tag} ${id}:${i} ${sc || 'いつもの絵'}`); await shot(p, `${tag}-${id}-${i}`); }
            if (!sc) { const im = await p.waitForFunction(() => { const e = document.querySelector('[data-talk] img'); return e?.complete && e.naturalWidth > 0; }, { timeout: 9000 }).then(() => true, () => false); ok(im, `${tag} ${id}:${i} いつもの絵が出ている`); }
            await p.waitForFunction(() => !document.querySelector('[data-film-line] span')?.textContent, { timeout: 9000 }).catch(() => 0); await wait(80);
            await p.evaluate(d => document.querySelector(`[data-talk="${d}"]`).click(), id);
        }
        await p.waitForFunction(i => !document.querySelector(`[data-talk="${i}"]`), { timeout: 9000 }, id).catch(() => ok(false, `${tag} ${id} が終わらない`));
    }
    ok(!p.errs.length, `${tag} 画面のエラー ${p.errs.length} ${p.errs[0] || ''}`); await p.close();
};
const map = async (sz, st) => {
    const more = st === 2 ? { beat: [...SAVE.beat, 'rival600', 'dan600', 'gym600'], badges: [500, 600], seen: [...SAVE.seen, 'v600'] } : st === 1 ? { beat: [...SAVE.beat, 'rival600', 'dan600'], seen: [...SAVE.seen, 'v600'] } : {}, tag = `map${st}-${sz[0]}`;
    for (const [n, at] of [['down', { x: 12, y: 31 }], ['up', { x: 13, y: 12 }]]) {
        const p = await open(sz, { ...SAVE, ...more, }); await p.evaluate(a => localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 600: a })), at); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('[data-minato]', { timeout: 60000 }); await wait(5000);
        const s = await p.evaluate(() => ({ st: document.querySelector('[data-minato]')?.dataset.minato, talk: document.querySelector('[data-talk]')?.dataset.talk, man: !!document.querySelector('[data-minato-man]'), pair: !!document.querySelector('[data-minato-pair]') }));
        ok(s.st === String(st) && s.man === (st === 0) && s.pair === (st === 2), `${tag} ${n} ${JSON.stringify(s)}`); await shot(p, `${tag}-${n}`);
        const fps = await p.evaluate(() => new Promise(r => { let c = 0; const t = performance.now(), f = () => { c++; performance.now() - t < 1500 ? requestAnimationFrame(f) : r(Math.round(c / 1.5)); }; requestAnimationFrame(f); })); console.log(`    ${tag} ${n} 毎秒 ${fps} コマ`);
        ok(!p.errs.length, `${tag} ${n} 画面のエラー ${p.errs.length} ${p.errs[0] || ''}`); await p.close();
    }
};
/** ジムは 白紙団を止めるまで開かない。トワキの勝ち負けは 港の台詞へ行く */
const flow = async sz => {
    const p = await open(sz, SAVE); await wait(1500); await p.evaluate(() => window.__fight?.('m003', 'rival', 600)); const sk = await p.waitForSelector('[data-skip-en]', { timeout: 20000 }).catch(() => null);
    if (sk) { await wait(4000); await p.click('[data-skip-en]'); }
    const r = await p.waitForFunction(() => document.querySelector('[data-talk^="rival_"]')?.dataset.talk || (document.querySelector('[data-res]')?.click(), false), { timeout: 30000, polling: 400 }).then(h => h.jsonValue(), () => ''); ok(/^rival_600_/.test(r), `flow${sz[0]} トワキ戦のあと → ${r || '台詞が出ない'}`); await shot(p, `flow${sz[0]}`); await p.close();
};
const jobs = sizes.flatMap(s => [['talk', () => talk(s, IDS.slice(0, 3), `t${s[0]}`)], ['talk', () => talk(s, IDS.slice(3, 6), `t${s[0]}`)], ['talk', () => talk(s, IDS.slice(6, 8), `t${s[0]}`)], ['talk', () => talk(s, IDS.slice(8), `t${s[0]}`)], ...[0, 1, 2].map(i => [`map${i}`, () => map(s, i)]), ['flow', () => flow(s)]]).filter(([k]) => !only.length || only.includes(k));
await Promise.all(Array.from({ length: PAR }, async () => { for (let j; (j = jobs.shift());) try { await j[1](); } catch (e) { ok(false, `${j[0]} ${e.message.slice(0, 160)}`); } }));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
