// 第2部「千年の雷」(ライゴク)を通す: 揺れる夜 → 光で問いを読む → 声を聞いて答える → 鎖4本 → 吠える → 仲間 → 引き
//   node scripts/duel-rai-play.mjs [--only win,lose,leave] [--out dir] [--w 390 --h 844] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844), only = arg('--only', '');
const wait = ms => new Promise(r => setTimeout(r, ms)), ALL = JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')).p34.flatMap(x => x.qs.map(q => ({ ...q, k: x.k })));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const run = async (name, f) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument(d => { localStorage.setItem('duel:quest:mute:v1', '1'); /* きょうの受け取り(旅の はじまり)は 済ませた事にする。夜の場面の上に重なると 字が送れない */ localStorage.setItem('duel:okaeri:v1', JSON.stringify({ day: Math.floor((Date.now() + 9 * 3600e3) / 864e5), streak: 1, best: 1, total: 1, snap: { toeic: null, words: 0, dex: 0 } })); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d)); },
        { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m003', 'm012', 'm149', 'm152'], land: 700, badges: [500, 600, 700, 800, 900], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500', 'v700', 'v900', 'first_500', 'kai_500', 'gate_500', 'arrive_900', 'arrive_700', 'legend_caught', 'koe_night'], beat: ['gym900', 'boss900'], mxp: { m003: 3000, m012: 1500, m149: 1500, m152: 1500 }, day: 0, full: true, lvl: 500, caughtAt: Date.now() });
    await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    let n = 0; const shot = async t => { if (out) await p.screenshot({ path: `${out}/${name}-${String(n++).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 78 }); };
    const at = k => p.$eval('[data-rai]', (x, k) => x.dataset[k], k).catch(() => ''), st = () => at('rai'), until = async (s, ms = 20000, k = 'rai') => { for (let i = 0; i < ms / 100; i++) { if (await at(k) === s) return true; await wait(100); } return false; };
    const over = async t => { const r = await p.evaluate(() => { const e = [...document.querySelectorAll('[data-rai] button, [data-koe-text], [data-rai-panel] p')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }); const pn = document.querySelector('[data-rai-panel]'); return { e: e.length, scroll: pn ? pn.scrollHeight - pn.clientHeight : 0, small: [...document.querySelectorAll('[data-rai] button')].filter(x => x.getBoundingClientRect().height < 44).length }; }); if (r.e || r.small || r.scroll > 2) ok(false, `${name} ${t}: はみ出し ${r.e} 小さいボタン ${r.small} 送り ${r.scroll}`); };
    const read = async s => { await p.waitForSelector('[data-koe-line]', { timeout: 15000 }); for (let i = 0; i < 40 && await st() === s; i++) { const l = await p.$eval('[data-koe-line]', x => x.dataset.koeLine).catch(() => ''); if (l === '') break; await wait(600); await p.click('[data-koe-line]').catch(() => 0); await wait(160); await over(`${s}${l}`); await shot(`${s}${l}`); await p.click('[data-koe-line]').catch(() => 0); await wait(240); } };
    /** 1本の雷。right = 3問の当て外し */
    const thunder = async right => {
        await p.waitForSelector('[data-rai-begin]', { timeout: 20000 }); await wait(500); await over('待つ'); await shot('wait'); await p.click('[data-rai-begin]');
        for (let i = 0; i < 3; i++) { await p.waitForSelector(`[data-rai-light="${i}"]`); await wait(280); await shot(`light${i}`); await over(`光${i}`); if (!i) { await wait(2200); await shot('dim'); } await p.click('[data-rai-read]'); }
        ok(await until('hear', 4000, 'ph'), `${name}: 声が届く`); await wait(2400); await shot('hear');
        for (let i = 0; i < 3; i++) { await p.click(`[data-rai-tab="${i}"]`); await wait(80); const t = await p.$eval('[data-rai-panel]', x => ({ q: x.querySelector('p').textContent, c: [...x.querySelectorAll('[data-rai-c]')].map(b => b.textContent.slice(1)) })), q = ALL.find(x => x.q === t.q && x.c.join() === t.c.join()); if (!q) { ok(false, `問いが見つからない ${t.q}`); return; } await over(`聞く${i}`); await p.click(`[data-rai-c="${right[i] ? q.a : (q.a + 1) % 4}"]`); await wait(340); }
        await shot('picked'); await p.click('[data-rai-decide]');
        for (let i = 0; i < 3; i++) { await p.waitForSelector('[data-rai-res]'); await wait(260); await shot(`rev${i}`); await wait(700); const r = await p.$eval('[data-rai-res]', x => x.dataset.raiRes), e = !!await p.$('[data-rai-proof]'); if (r !== (right[i] ? 'ok' : 'ng')) ok(false, `${name}: 答え${i} ${r}`); if (!e) console.log('   証拠の1行なし'); await over(`答え${i}`); await shot(`rev${i}b`); await p.click('[data-rai-next]'); await wait(200); }
        ok(true, `${name}: 雷1本 ${right.map(Number)}`);
    };
    try { ok(await until('night', 45000), `${name}: 開くと 揺れる夜が始まる`); await f({ p, st, until, read, thunder, shot, wait, over }); } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('NG'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
const open = async x => { await x.read('night'); ok(await x.until('title'), '題が出る'); await x.wait(1900); await x.shot('title'); await x.p.click('[data-rai-title]'); await x.until('down'); await x.read('down'); ok(await x.until('trial'), '虎の前に立つ'); };
const T = {
    win: () => run('win', async x => {
        await open(x); await x.thunder([1, 0, 1]); await x.thunder([1, 1, 1]); ok(await x.until('trap'), '鎖4本で 次へ'); await x.read('trap'); ok(await x.until('roar'), '吠える場面へ');
        for (const t of [1500, 1900, 1900, 2350, 350, 900, 1500, 1200, 1500]) { await x.wait(t); await x.shot('roar'); }
        ok(await x.until('name', 9000), '名前が出る'); await x.wait(1500); await x.shot('name'); await x.p.click('[data-rai-name]'); await x.until('back'); await x.read('back');
        await x.p.waitForSelector('[data-catch] .q-cta', { timeout: 8000 }); await x.wait(1800); await x.shot('catch'); const s = await x.p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1'))); ok(s.party.includes('m153') && s.land === 900, `仲間に入る ${s.party}`); ok(s.qdone?.length === 2, `使った会話 ${s.qdone?.length}`);
        await x.p.click('[data-catch] .q-cta'); ok(await x.until('after'), '引きへ'); await x.read('after'); ok(await x.until('end'), 'つづく'); await x.wait(3300); await x.shot('end'); await x.p.click('[data-rai-chase]'); await x.wait(2500); ok(await x.p.$eval('[data-oto]', e => e.dataset.oto).catch(() => '') === 'night', 'このまま オトヌキの朝へ');
        await x.p.reload({ waitUntil: 'domcontentloaded' }); await x.wait(5000); ok(!(await x.st()), '開き直しても 繰り返さない'); await x.shot('again'); }),
    lose: () => run('lose', async x => { await open(x); await x.thunder([0, 0, 1]); await x.thunder([1, 0, 0]); await x.thunder([0, 1, 0]); ok(await x.until('lost'), '3本の雷で足りないと 光が消える'); await x.wait(1800); await x.shot('lost'); await x.over('lost'); await x.p.click('[data-rai-retry]'); await x.wait(1500); await x.shot('retry'); ok(await x.p.$eval('[data-rai-ok]', e => e.dataset.raiOk) === '0', '鎖は4本に戻る'); await x.thunder([1, 1, 1]); ok(await x.st() === 'trial', '続けられる'); }),
    leave: () => run('leave', async x => { await open(x); await x.p.waitForSelector('[data-rai-leave]'); await x.p.click('[data-rai-leave]'); await x.wait(4000); ok(!(await x.st()), '離れたら すぐには始まらない'); const g = await x.p.evaluate(() => { const g = document.querySelector('[data-goto]'); g?.click(); return g?.textContent || ''; }); await x.shot('leave'); ok(await x.until('trial', 40000), `歩いて イサリに会うと 虎の前から(${g})`); }),
};
await Promise.all(Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => f()));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
