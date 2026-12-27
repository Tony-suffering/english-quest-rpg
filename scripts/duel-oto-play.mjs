// 第2部「音より速い子」(オトヌキ)を通す: 白い線の朝 → 速い声の語を順につかむ(4文) → 名前を呼ぶ → 仲間 → 引き
//   node scripts/duel-oto-play.mjs [--only win,lose,leave] [--out dir] [--w 390 --h 844] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844), only = arg('--only', '');
const wait = ms => new Promise(r => setTimeout(r, ms)), ALL = JSON.parse(fs.readFileSync('public/quest/oto.json', 'utf8'));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const run = async (name, f) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument(d => {
        localStorage.setItem('duel:quest:mute:v1', '1'); /* きょうの受け取り(旅の はじまり)は 済ませた事にする。夜の場面の上に重なると 字が送れない */ localStorage.setItem('duel:okaeri:v1', JSON.stringify({ day: Math.floor((Date.now() + 9 * 3600e3) / 864e5), streak: 1, best: 1, total: 1, snap: { toeic: null, words: 0, dex: 0 } })); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d));
        window.__play = []; const f = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.src.startsWith('blob:')) { const r = { rate: this.playbackRate, pitch: this.preservesPitch, src: this.src }; window.__play.push(r); this.addEventListener('ended', () => { r.done = this.duration; }, { once: true }); } return f.call(this); };
    }, { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m003', 'm012', 'm149', 'm152', 'm153'], land: 700, badges: [500, 600, 700, 800, 900], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500', 'v700', 'v900', 'first_500', 'kai_500', 'gate_500', 'arrive_900', 'arrive_700', 'legend_caught', 'koe_night', 'rai_night'], beat: ['gym900', 'boss900'], mxp: { m003: 3000, m012: 1500, m149: 1500, m152: 1500, m153: 1500 }, day: 0, full: true, lvl: 500, caughtAt: Date.now() });
    await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    let n = 0; const shot = async t => { if (out) await p.screenshot({ path: `${out}/${name}-${String(n++).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 78 }); };
    const at = k => p.$eval('[data-oto]', (x, k) => x.dataset[k], k).catch(() => ''), st = () => at('oto'), until = async (s, ms = 20000, k = 'oto') => { for (let i = 0; i < ms / 100; i++) { if (await at(k) === s) return true; await wait(100); } return false; };
    const over = async t => { const r = await p.evaluate(() => { const e = [...document.querySelectorAll('[data-oto] button, [data-koe-text], [data-oto-panel] p')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }); const pn = document.querySelector('[data-oto-panel]'); return { e: e.length, scroll: pn ? pn.scrollHeight - pn.clientHeight : 0, small: [...document.querySelectorAll('[data-oto] button')].filter(x => x.getBoundingClientRect().height < 44).length }; }); if (r.e || r.small || r.scroll > 2) ok(false, `${name} ${t}: はみ出し ${r.e} 小さいボタン ${r.small} 送り ${r.scroll}`); };
    const read = async s => { await p.waitForSelector('[data-koe-line]', { timeout: 15000 }); for (let i = 0; i < 40 && await st() === s; i++) { const l = await p.$eval('[data-koe-line]', x => x.dataset.koeLine).catch(() => ''); if (l === '') break; await wait(900); if (s === 'night' && (l === '0' || l === '2')) await shot('line'); await p.click('[data-koe-line]').catch(() => 0); await wait(160); await over(`${s}${l}`); await shot(`${s}${l}`); await p.click('[data-koe-line]').catch(() => 0); await wait(240); } };
    /** 1文。right = つかむ / false = 3回まちがえる */
    const voice = async right => {
        await p.waitForSelector('[data-oto-go]', { timeout: 20000 }); await wait(700); await over('待つ'); await shot('wait'); await p.click('[data-oto-go]'); await until('run', 3000, 'ph'); await wait(900); await over('つかむ'); await shot('run');
        const w = await p.$$eval('[data-oto-w]', x => x.map(b => b.dataset.otoW)), slots = await p.$$eval('[data-oto-line] > span', x => x.length), q = ALL.find(x => x.w.length === slots && x.w.every(v => w.filter(a => a === v).length >= x.w.filter(a => a === v).length));
        if (!q) { ok(false, `文が見つからない ${w}`); return; }
        if (right) for (let i = 0; i < q.w.length; i++) { const idx = await p.$$eval('[data-oto-w]', (x, v) => x.findIndex(b => b.dataset.otoW === v && b.dataset.used !== '1'), q.w[i]); await (await p.$$('[data-oto-w]'))[idx].click(); await wait(90); if (i === 2) await shot('mid'); }
        else { const idx = w.findIndex(v => v !== q.w[0]); for (let i = 0; i < 3; i++) { await (await p.$$('[data-oto-w]'))[idx].click(); await wait(480); if (!i) { await over('まちがい'); await shot('ng'); if (await p.$('[data-oto-slow]')) await p.click('[data-oto-slow]'); else ok(false, 'ゆっくりが出ない'); } } }
        ok(await until(right ? 'got' : 'miss', 3000, 'ph'), `${name}: ${right ? 'つかむ' : '逃す'} ${q.t}`); await wait(1000); await over('答え'); await shot('res'); await p.click('[data-oto-next]'); await wait(250);
    };
    try { ok(await until('night', 45000), `${name}: 開くと 朝が始まる`); await f({ p, st, until, read, voice, shot, wait, over }); } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('NG'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
const open = async x => { await x.read('night'); ok(await x.until('title'), '題が出る'); await x.wait(2200); await x.shot('title'); await x.p.click('[data-oto-title]'); await x.until('up'); await x.read('up'); ok(await x.until('trial'), '空へ'); };
const T = {
    win: () => run('win', async x => {
        await open(x); await x.voice(true); await x.voice(true); await x.voice(false); await x.voice(true); await x.voice(true); ok(await x.until('call'), '4文で 並ぶ');
        const pl = await x.p.evaluate(() => window.__play); ok([1, 1.15, 1.3, 1.4, 1.5].every(r => pl.some(y => y.rate === r)) && pl.every(y => y.pitch), `声の速さ ${pl.map(y => y.rate)}`); ok(pl.some(y => y.done > .5), `最後まで鳴った ${pl.filter(y => y.done).map(y => y.done.toFixed(1))}`);
        await x.wait(1500); await x.shot('call1'); await x.p.waitForSelector('[data-oto-call]'); await x.wait(700); await x.shot('call3'); await x.over('呼ぶ'); await x.p.click('[data-oto-call]'); await x.wait(500); await x.shot('call4'); await x.wait(2200); await x.shot('call5'); await x.wait(2200); await x.shot('call6'); for (let i = 0; i < 4; i++) { await x.wait(1050); await x.shot('call7'); }
        ok(await x.until('name', 9000), '名前が出る'); await x.wait(1500); await x.shot('name'); await x.p.click('[data-oto-name]'); await x.until('back'); await x.read('back');
        await x.p.waitForSelector('[data-catch] .q-cta', { timeout: 8000 }); await x.wait(1800); await x.shot('catch'); const s = await x.p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1'))); ok(s.party.includes('m154') && s.land === 900, `仲間に入る ${s.party}`); ok(s.qdone?.length === 5, `使った文 ${s.qdone?.length}`);
        await x.p.click('[data-catch] .q-cta'); ok(await x.until('after'), '引きへ'); await x.read('after'); ok(await x.until('end'), 'つづく'); await x.wait(3300); await x.shot('end'); await x.p.click('[data-oto-seek]'); await x.wait(2500); ok(await x.p.$eval('[data-chiku]', e => e.dataset.chiku).catch(() => '') === 'night', 'このまま チクオンジの夜へ');
        await x.p.reload({ waitUntil: 'domcontentloaded' }); await x.wait(5000); ok(!(await x.st()), '開き直しても 繰り返さない'); await x.shot('again'); }),
    lose: () => run('lose', async x => { await open(x); await x.voice(false); await x.voice(true); await x.voice(false); await x.voice(false); ok(await x.until('lost'), '3文逃すと 見えなくなる'); await x.wait(1800); await x.shot('lost'); await x.over('lost'); await x.p.click('[data-oto-retry]'); await x.wait(1200); ok(await x.p.$eval('[data-oto-ok]', e => e.dataset.otoOk) === '0', '最初から'); await x.voice(true); ok(await x.st() === 'trial', '続けられる'); }),
    leave: () => run('leave', async x => { await open(x); await x.p.waitForSelector('[data-oto-leave]'); await x.p.click('[data-oto-leave]'); await x.wait(4000); ok(!(await x.st()), '離れたら すぐには始まらない'); const g = await x.p.evaluate(() => { const g = document.querySelector('[data-goto]'); g?.click(); return g?.textContent || ''; }); await x.shot('leave'); ok(await x.until('trial', 40000), `歩いて イサリに会うと 空から(${g})`); }),
};
await Promise.all(Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => f()));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
