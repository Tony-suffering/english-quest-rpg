// 散らばった白い紙(白紙団に勝ったあとの 弾く場面)を 指の動きで遊ぶ: 言葉の札を狙う / とばす。白紙団の台詞から入って 野原に戻るまで
//   node scripts/duel-papers-play.mjs [--out dir] [--w 390 --h 844] [--base http://localhost:3061]
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844);
const wait = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
const run = async (name, land, play) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H }); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.evaluateOnNewDocument(l => { localStorage.setItem('duel:quest:mute:v1', '1'); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: l, badges: [500, 600, 700].filter(x => x < l), beat: ['dan500', 'gym500'], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'v500', `arrive_${l}`], mxp: { m001: 100, m010: 60, m063: 40 }, day: 0, full: true, lvl: 500 })); }, land);
    const shot = async n => { if (out) await p.screenshot({ path: `${out}/${name}-${n}.jpg`, type: 'jpeg', quality: 75 }); };
    try {
        await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'networkidle2', timeout: 120000 }); await p.waitForFunction(() => window.__talk && window.__badge, { timeout: 45000 }); await wait(1500);
        await p.evaluate(l => window.__talk(`dan_${l}_win`, `papers:${l}>view:field`), land);
        for (let i = 0; i < 16 && !(await p.$('[data-papers]')); i++) { await p.click('[data-talk]').catch(() => 0); await wait(300); }
        await p.waitForSelector('[data-papers]', { timeout: 8000 }); await wait(1200); await shot('1');
        const st = () => p.evaluate(() => { const f = window.__flick; if (!f) return null; const a = f.state(), q = f.S; return { ...a, ai: q.ai, wordsHit: q.wordsHit, plates: q.plates.filter(x => x.alive).map(x => ({ id: x.id, en: x.en, x: x.x, y: x.y })) }; });
        await p.waitForFunction(() => window.__flick?.S.plates.length === 2, { timeout: 8000 }); const s0 = await st(); ok(s0 && s0.plates.length === 2, `${name}: 言葉の札が ${s0?.plates.length}枚`);
        const star0 = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('duel:quest:stars:v1') || '{}')).length);
        await play({ p, st, shot });
        for (let i = 0; i < 60 && await p.$('[data-papers]'); i++) await wait(500);
        ok(!(await p.$('[data-papers]')) && await p.$('.q-field'), `${name}: 野原に戻る`); await shot('9end');
        const star1 = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('duel:quest:stars:v1') || '{}')).length); ok(name === 'skip' ? star1 === star0 : star1 > star0, `${name}: 当てた言葉に星 (${star0}→${star1})`);
    } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('err'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
await Promise.all([
    run('all', 500, async ({ p, st, shot }) => {
        for (let i = 0; i < 6; i++) {
            const s = await st(); if (!s || s.phase !== 'aim' || s.shots <= 0) break;
            const t = s.plates[0] || { x: s.fx, y: s.fy }, [x, y] = s.u[s.ai];
            const deg = Math.atan2(t.y - y, t.x - x) * 180 / Math.PI;
            if (i === 0) {   // 1投目は 本物の指の動きで
                const c = Math.cos(deg * Math.PI / 180), d = Math.sin(deg * Math.PI / 180), X = W / 2, Y = H * .6;
                await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X - c * 125, Y - d * 125, { steps: 5 }); await wait(150); await shot('2aim'); await p.mouse.up(); await wait(350); await shot('3hit'); ok((await st())?.moving, 'all: 指で引いて はなすと飛ぶ');
            } else await p.evaluate(a => window.__flick.shoot(a, 1), deg);
            for (let k = 0; k < 40; k++) { await wait(200); const q = await st(); if (!q || !q.moving) break; }
            await wait(600);
        }
        await shot('4slot');
    }),
    run('skip', 800, async ({ p }) => { await p.click('[data-flick-skip]'); }),
]);
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
