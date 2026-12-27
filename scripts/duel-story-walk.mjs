// 物語のつなぎを 新しい人として通す: 森に立つ→ホサク / 1体のあと→トワキ / 3体→門→ジムへ歩く / バッジのあと→幕間 / 結末
//   node scripts/duel-story-walk.mjs [--out dir] [--w 390 --h 844] [--base http://localhost:3061]
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844);
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
const S = ['intro', 'pick', 'first_field', 'field_intro', 'v500'];
const run = async (name, patch, f) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    await p.evaluateOnNewDocument(d => { localStorage.setItem('duel:quest:mute:v1', '1'); localStorage.setItem('duel:okaeri:v1', JSON.stringify({ day: Math.floor((Date.now() + 9 * 3600e3) / 864e5), streak: 1, best: 1, snap: {}, total: 1 })); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d)); },
        { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010'], land: 500, badges: [], seen: S, mxp: { m001: 30, m010: 0 }, day: 0, full: true, lvl: 500, ...patch });
    await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'networkidle2', timeout: 120000 }); await p.waitForFunction(() => window.__talk && window.__badge, { timeout: 45000 });
    const talk = () => p.$eval('[data-talk]', x => x.dataset.talk).catch(() => '');
    /** いまの場面を最後まで送る。1行ごとに文が画面の中に収まっているかも見る */
    const read = async id => {
        await p.waitForSelector(`[data-talk="${id}"]`, { timeout: 15000 }).catch(() => 0); ok(await talk() === id, `${name}: ${id} が出る`);
        for (let i = 0; i < 40 && await talk() === id; i++) {
            if (await p.$('[data-say-pick=ok]')) { if (out) await p.screenshot({ path: `${out}/${name}-${id}-${i}-say.jpg`, type: 'jpeg', quality: 70 }); await p.click('[data-say-pick=ng]'); await wait(200); await p.click('[data-say-pick=ok]'); await wait(700); if (out) await p.screenshot({ path: `${out}/${name}-${id}-${i}-got.jpg`, type: 'jpeg', quality: 70 }); await wait(1500); }
            await p.click('[data-talk]'); await wait(i === 0 ? 900 : 120);
            const r = await p.evaluate(() => { const e = document.querySelector('[data-film-line]'), r = e?.getBoundingClientRect(); const im = document.querySelector('[data-film]'); return { out: r ? r.bottom > innerHeight || r.right > innerWidth + 1 : false, bad: im ? (im.complete && !im.naturalWidth) || (im.getAnimations().every(a => a.playState === 'finished') && +getComputedStyle(im).opacity < .9) : false }; });
            if (r.out || r.bad) ok(false, `${id} ${i}行め 文が切れる/絵が無い ${JSON.stringify(r)}`);
            if (out) { if (await p.$('[data-film=drain],[data-film=back]')) await wait(2600); await p.screenshot({ path: `${out}/${name}-${id}-${i}.jpg`, type: 'jpeg', quality: 70 }); }
            await p.click('[data-talk]').catch(() => 0); await wait(260);
        }
    };
    try { await f(p, read, talk); } catch (e) { ok(false, `${name} ${e.message.slice(0, 160)}`); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
const only = arg('--only', '');
const T = {
    a_start: () => run('a_start', {}, async (p, read, talk) => { await read('first_500'); await wait(900); ok(!(await talk()), '読み終わると地図に立つ'); await p.reload({ waitUntil: 'networkidle2' }); await wait(1500); ok(!(await talk()), '開き直しても 2度は出ない'); }),
    b_kai: () => run('b_kai', { seen: [...S, 'first_500'], caughtAt: Date.now() }, async (p, read) => read('kai_500')),
    c_gate: () => run('c_gate', { seen: [...S, 'first_500', 'kai_500'], party: ['m001', 'm010', 'm063', 'm013'], mxp: { m001: 100, m010: 60, m063: 40, m013: 20 }, beat: ['dan500'], caughtAt: Date.now() }, async (p, read, talk) => {
        const n = await p.evaluate(() => document.querySelector('[data-goto]')?.textContent || ''); console.log('   つぎ:', n);
        await read('gate_500'); let t = ''; for (let i = 0; i < 60 && !t; i++) { await wait(500); t = await talk(); } ok(t === 'gym_500_pre', `そのまま歩いて ジムに着く (${t})`); if (out) await p.screenshot({ path: `${out}/c_gate-end.jpg` }); }),
    c_dan: () => run('c_dan', { seen: [...S, 'first_500', 'kai_500'], party: ['m001', 'm010', 'm063'], mxp: { m001: 100, m010: 60, m063: 40 }, caughtAt: Date.now() }, async (p, read, talk) => {
        await wait(1500); const n = await p.evaluate(() => { const g = document.querySelector('[data-goto]'); g?.click(); return g?.textContent || ''; }); let t = ''; for (let i = 0; i < 60 && !t; i++) { await wait(500); t = await talk(); } ok(t === 'dan_500', `2体めのあとは 白紙団へ案内する「${n}」(${t})`); }),
    d_old: () => run('d_old', { seen: [...S, 'after_judge'], badges: [500, 600], land: 700, beat: ['gym500'] }, async (p, read, talk) => { await wait(2500); ok(!/^(first|kai|gate)_/.test(await talk()), `進んでいる人には 森の話を出さない (${await talk() || 'なし'})`); }),
};
for (const L of [500, 600, 700, 800]) T[`e_maku${L}`] = () => run(`e_maku${L}`, { seen: [...S, 'first_500', 'kai_500', 'gate_500', `arrive_${L}`], land: L, badges: [500, 600, 700, 800].filter(x => x <= L), beat: [`gym${L}`] }, async (p, read) => {
    await wait(1500); await p.evaluate(l => window.__badge(l), L); await wait(3600); for (let i = 0; i < 12 && !(await p.$('[data-talk]')); i++) { const v = p.viewport(); await p.mouse.click(v.width / 2, v.height * .7); await wait(700); } await read(`gym_${L}_win`); await read(`yoru_${L}`); await read(`maku_${L}`); });
// 霧の主が立っていても、よけて目的地に着くか(毎回 主に当たっていた 2026-12-22)
for (const L of [600, 700, 800, 900]) T[`g_fog${L}`] = () => run(`g_fog${L}`, { seen: [...S, 'first_500', 'kai_500', 'gate_500', `arrive_${L}`, `v${L}`], land: L, badges: [500, 600, 700, 800].filter(x => x < L), beat: [`rival${L}`, `dan${L}`, `gym${L}`] }, async (p, read, talk) => {
    await p.evaluate(() => { localStorage.setItem('duel:quest:hunt:v1', '5'); localStorage.setItem('duel:quest:resp:v1', JSON.stringify(Object.fromEntries(Array.from({ length: 34 }, (_, i) => ['tw' + String(i * 9 + 1).padStart(3, '0'), i % 3 ? [1, 0] : [0, 1]])))); }); await p.reload({ waitUntil: 'networkidle2' }); await wait(2500);
    const lord = await p.evaluate(() => !!document.querySelector('[data-lord]')); const n = await p.evaluate(() => { const g = document.querySelector('[data-goto]'); g?.click(); return g?.textContent || ''; });
    let r = ''; for (let i = 0; i < 80 && !r; i++) { await wait(400); r = await p.evaluate(() => document.querySelector('[data-fog]') ? '霧の主' : document.querySelector('[data-trial]') ? '試験' : document.querySelector('[data-talk]')?.dataset.talk || (document.querySelector('[data-hunt]') ? '野生' : '')); if (r === '野生') break; }
    ok(lord, `g_fog${L}: 霧の主が立っている`); ok(r === '試験' || /gym|exam/.test(r), `g_fog${L}: ${n} → ${r || '着かない'}`); if (out) await p.screenshot({ path: `${out}/g_fog${L}.jpg`, type: 'jpeg', quality: 70 }); });
T.f_end = () => run('f_end', { seen: [...S, 'arrive_900'], land: 900, badges: [500, 600, 700, 800, 900], beat: ['gym900'] }, async (p, read) => { await wait(1500); await p.evaluate(() => window.__talk('boss_win', 'talk:finale>view:end')); await read('boss_win'); await read('finale'); await wait(2200); ok(await p.$('[data-end]'), '結末のあとは 旅の終わりの画面'); if (out) await p.screenshot({ path: `${out}/f_end-end.jpg` }); await p.click('[data-end-on]'); await wait(1500); ok(await p.$('.q-field'), '旅を続けられる'); });
const L = Object.entries(T).filter(([k]) => !only || only.split(',').some(o => k.startsWith(o)));
for (let i = 0; i < L.length; i += 3) await Promise.all(L.slice(i, i + 3).map(([, f]) => f()));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
