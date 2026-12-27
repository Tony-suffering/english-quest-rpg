// 第2部の終わりから第3部へ、旅の中で通す: 開く → 話 → 英語に答える → 仲間入りと保存 → 続けて次の話へ → 開き直し
//   node scripts/duel-koe-ingame.mjs [--only garan,hino,kori,walk] [--sizes 390x844] [--out dir] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), only = arg('--only', ''), [W, H] = arg('--sizes', '390x844').split('x').map(Number);
const P34 = Object.fromEntries(JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')).p34.map(x => [x.k, x])), CUT = JSON.parse(fs.readFileSync('public/quest/kori-cut.json', 'utf8'));
const wait = ms => new Promise(r => setTimeout(r, ms)), L = JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')), P1 = Object.fromEntries(L.p1.map(q => [q.ph, q.a])), P2 = Object.fromEntries(L.p2.map(q => [q.k, q.a]));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const KOE = ['m152', 'm153', 'm154', 'm155', 'm156', 'm157', 'm158'], SEEN = ['koe_night', 'rai_night', 'oto_dawn', 'chiku_night', 'garan_night', 'hino_dusk', 'kori_sea'];
const SAVE = n => { const party = ['m003', 'm012', 'm149', ...KOE.slice(0, n)]; return { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party, land: 900, badges: [500, 600, 700, 800, 900], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500', 'v700', 'v900', 'first_500', 'kai_500', 'gate_500', 'arrive_900', 'legend_caught', ...SEEN.slice(0, n)], beat: ['gym900', 'boss900'], mxp: Object.fromEntries(party.map(k => [k, 1500])), day: 0, full: true, lvl: 500, caughtAt: Date.now(), qdone: [] }; };
const run = async (name, n, skip, f) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument((d, s) => { localStorage.setItem('duel:quest:mute:v1', '1'); if (s) localStorage.setItem('duel:quest:skip:v1', '1'); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d)); }, SAVE(n), skip);
    let k = 0; const shot = async t => { if (out) await p.screenshot({ path: `${out}/${name}-${String(k++).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 75 }); };
    const st = a => p.evaluate(a => { const r = document.querySelector(`[data-${a}]`); return r ? r.getAttribute(`data-${a}`) : ''; }, a).catch(() => ''), until = async (a, s, ms = 60000) => { for (let i = 0; i < ms / 100; i++) { if (await st(a) === s) return true; await wait(100); } return false; };
    const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1')));
    /** 話を送り、英語に答えて、to になるまで進む */
    const go = async (a, to) => {
        const t0 = Date.now(); let last = '', still = 0;
        while (Date.now() - t0 < 100000) {
            if (to === 'catch' ? await p.$('[data-catch] .q-cta') : await st(a) === to) return true;
            const s = await p.evaluate((a, P1, P2, P34, CUT) => {
                const q = x => document.querySelector(x), r = q(`[data-${a}]`), over = [...document.querySelectorAll('.ko-root button')].some(x => { const c = x.getBoundingClientRect(); return c.width && (c.right > innerWidth + 1 || c.left < -1); });
                const ph = q('[data-garan-photo]')?.getAttribute('src'), an = a === 'garan' ? P1[ph] : a === 'kori' ? P34[r?.dataset.q]?.qs[CUT[r?.dataset.q]?.q[+r.dataset.qi]?.i]?.a : P2[r?.dataset.q], pick = r?.dataset.ph === 'run' && an !== undefined ? document.querySelectorAll(`[data-${a}-c]`)[an] : null;
                (q('[data-koe-line]') || pick || q(`[data-${a}-title]`) || q(`[data-${a}-look]`) || q(`[data-${a}-hear]`) || q(`[data-${a}-next]`) || q(`[data-${a}-ask="yes"]`) || q(`[data-${a}-name]`))?.click?.();
                return JSON.stringify([r?.getAttribute(`data-${a}`), r?.dataset.ph, r?.dataset.look, q('[data-koe-line]')?.dataset.koeLine, over]);
            }, a, P1, P2, P34, CUT).catch(() => '');
            if (s.endsWith('true]')) ok(false, `${name}: 横にはみ出し ${s}`); still = s === last ? still + 1 : 0; last = s; if (still > 160) { ok(false, `${name}: 止まった ${s}`); await shot('NG'); return false; } await wait(90);
        }
        ok(false, `${name}: 時間切れ ${last}`); await shot('NG'); return false;
    };
    try { await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await f({ p, st, until, save, go, shot, name }); } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('NG'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
/** 1話を頭から仲間入り、引きの終わりまで */
const whole = async (x, a, id, seen, pre, next) => {
    ok(await x.until(a, 'night'), `${x.name}: 開くと始まる`); await x.shot('night'); ok(await x.go(a, 'trial'), `${x.name}: 英語の前`); ok((await x.save()).seen.includes(seen), `${x.name}: 見た印`); await wait(1200); await x.shot('trial');
    ok(await x.go(a, 'catch'), `${x.name}: 仲間入りの画面`); await wait(2600); await x.shot('catch'); const s = await x.save(), u = s.qdone.filter(k => L[pre].some(q => q.k === k)); ok(s.party.includes(id) && s.land === 900, `${x.name}: 仲間に入る ${s.party.slice(3)}`); ok(u.length === (pre === 'p34' ? 3 : 5), `${x.name}: 使った問い ${u}`);
    await x.p.click('[data-catch] .q-cta'); ok(await x.until(a, 'after', 12000), `${x.name}: 引きへ`); ok(await x.go(a, 'end'), `${x.name}: つづく`); await wait(3600); await x.shot('end');
    if (next) { await x.p.click(`[data-${a}-on]`); ok(await x.until(next, 'night', 12000) || await x.until(next, 'title', 100), `${x.name}: そのまま次の話へ`); await wait(1500); await x.shot('next'); ok((await x.save()).party.filter(k => k === id).length === 1, `${x.name}: 二重に入らない`); }
    else { ok(!(await x.p.$(`[data-${a}-on]`)), `${x.name}: 次の話はまだ無い`); await x.p.click(`[data-${a}-close]`); await wait(1800); ok(!(await x.st(a)), `${x.name}: 旅へ戻る`); await x.shot('field'); await x.p.reload({ waitUntil: 'domcontentloaded' }); await wait(9000); ok(!(await x.st(a)), `${x.name}: 開き直しても 繰り返さない`); }
};
const T = {
    garan: () => run('garan', 4, false, x => whole(x, 'garan', 'm156', 'garan_night', 'p1', 'hino')),
    hino: () => run('hino', 5, false, x => whole(x, 'hino', 'm157', 'hino_dusk', 'p2', 'kori')),
    kori: () => run('kori', 6, false, x => whole(x, 'kori', 'm158', 'kori_sea', 'p34', '')),
    chiku: () => run('chiku', 3, true, async x => {   // チクオンジの終わりから、続けて港へ。英語はとばす
        ok(await x.until('chiku', 'night'), 'chiku: 始まる'); const t0 = Date.now();
        while (Date.now() - t0 < 60000 && !(await x.p.$('[data-chiku-on]'))) { await x.p.evaluate(() => { const q = s => document.querySelector(s); (q('[data-koe-line]') || (!q('[data-chiku]') && q('[data-catch] .q-cta')) || q('[data-koe-skip]') || q('[data-chiku-reply]') || q('[data-chiku-title]') || q('[data-chiku-name]') || q('[data-chiku-next]'))?.click(); }).catch(() => 0); await wait(50); }
        ok(!!await x.p.$('[data-chiku-on]'), 'chiku: 続けて行くボタン'); await wait(3800); await x.shot('end'); await x.p.click('[data-chiku-on]').catch(() => 0); ok(await x.until('garan', 'night', 12000), 'chiku: そのままガランドンの夜へ'); await wait(1500); await x.shot('next');
    }),
    walk: () => run('walk', 5, false, async x => {   // いったん離れる → 王城のコルリから始め直す
        ok(await x.until('hino', 'night'), 'walk: 始まる'); await x.go('hino', 'trial'); await wait(1200); await x.p.click('[data-hino-leave]'); await wait(4000); ok(!(await x.st('hino')), 'walk: 離れたら すぐには始まらない'); await x.shot('left');
        const g = await x.p.evaluate(() => { const g = document.querySelector('[data-goto]'); g?.click(); return g?.textContent || ''; }); ok(await x.until('hino', 'trial', 40000), `walk: 歩いて会うと 丘の上から(${g})`); await x.shot('again');
    }),
};
await Promise.all(Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => f()));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
