// 第2部「捨てられた声」(チクオンジ)を通す: 売られた寝言の夜 → 傷ついたレコード5つ → 最後の問いに答える → 仲間 → 引き
//   node scripts/duel-chiku-play.mjs [--only win,wrong,leave] [--out dir] [--w 390 --h 844] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844), only = arg('--only', '');
const wait = ms => new Promise(r => setTimeout(r, ms)), ALL = JSON.parse(fs.readFileSync('public/quest/disc.json', 'utf8'));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const run = async (name, qdone, f) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument(d => {
        localStorage.setItem('duel:quest:mute:v1', '1'); /* きょうの受け取り(旅の はじまり)は 済ませた事にする。夜の場面の上に重なると 字が送れない */ localStorage.setItem('duel:okaeri:v1', JSON.stringify({ day: Math.floor((Date.now() + 9 * 3600e3) / 864e5), streak: 1, best: 1, total: 1, snap: { toeic: null, words: 0, dex: 0 } })); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d));
        window.__src = []; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (a.length === 3) window.__src.push(a.slice(1).map(v => +v.toFixed(1))); return f.apply(this, a); };
    }, { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m003', 'm012', 'm149', 'm152', 'm153', 'm154'], land: 700, badges: [500, 600, 700, 800, 900], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500', 'v700', 'v900', 'first_500', 'kai_500', 'gate_500', 'arrive_900', 'arrive_700', 'legend_caught', 'koe_night', 'rai_night', 'oto_dawn'], beat: ['gym900', 'boss900'], mxp: { m003: 3000, m012: 1500, m149: 1500, m152: 1500, m153: 1500, m154: 1500 }, day: 0, full: true, lvl: 500, caughtAt: Date.now(), qdone });
    await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    let n = 0; const shot = async t => { if (out) await p.screenshot({ path: `${out}/${name}-${String(n++).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 78 }); };
    const at = k => p.$eval('[data-chiku]', (x, k) => x.dataset[k], k).catch(() => ''), st = () => at('chiku'), until = async (s, ms = 20000, k = 'chiku') => { for (let i = 0; i < ms / 100; i++) { if (await at(k) === s) return true; await wait(100); } return false; };
    const over = async t => { const r = await p.evaluate(() => { const e = [...document.querySelectorAll('[data-chiku] button, [data-koe-text], [data-chiku-panel] p')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1); }); const pn = document.querySelector('[data-chiku-panel]'); return { e: e.length, scroll: pn ? pn.scrollHeight - pn.clientHeight : 0, small: [...document.querySelectorAll('[data-chiku] button')].filter(x => x.getBoundingClientRect().height < 44).length }; }); if (r.e || r.small || r.scroll > 2) ok(false, `${name} ${t}: はみ出し ${r.e} 小さいボタン ${r.small} 送り ${r.scroll}`); };
    const read = async (s, tag = s) => { await p.waitForSelector('[data-koe-line]', { timeout: 15000 }); let prev = ''; for (let i = 0; i < 60 && await st() === s; i++) { const l = await p.$eval('[data-koe-line]', x => x.dataset.koeLine).catch(() => ''); if (l === '') break; const len = await p.$eval('[data-koe-text]', x => x.textContent.length); if (l !== prev) { await wait(len * 36 + 260); await over(`${tag}${l}`); await shot(`${tag}${l}`); prev = l; } await p.click('[data-koe-line]').catch(() => 0); await wait(220); if (s === 'mem' && await p.$eval('[data-koe-line]', x => x.dataset.koeLine).catch(() => '') === '0' && +l > 0) break; } };
    /** 溝1つ。wrong = 先に外す数 */
    const groove = async (i, wrong = 0) => {
        await p.waitForSelector('[data-chiku-drop]', { timeout: 20000 }); await wait(600); await over('待つ'); await shot(`g${i}wait`); await p.click('[data-chiku-drop]'); await until('run', 3000, 'ph'); await wait(1500); await over('聞く'); await shot(`g${i}run`);
        const cs = await p.$$eval('[data-chiku-c]', x => x.map(b => b.dataset.chikuC)), g = ALL.flatMap(d => d.g).find(x => x.c.join() === cs.join()); if (!g) { ok(false, `問題が見つからない ${cs}`); return; }
        for (let k = 0, w = 0; w < wrong; k++) { if (k === g.a) continue; await (await p.$$('[data-chiku-c]'))[k].click(); await wait(350); w++; ok(!!await p.$('[data-chiku-card]') && await at('ph') === 'run', `${name}: 外すと 歌詞カードが開いて続く`); await over('外す'); await shot(`g${i}ng`); if (w === 1) await p.click('[data-chiku-again]'); }
        await (await p.$$('[data-chiku-c]'))[g.a].click(); ok(await until('done', 3000, 'ph'), `${name}: 溝${i + 1} [${g.t[1]}]`); await wait(1300); await over('直る'); await shot(`g${i}done`); await p.click('[data-chiku-next]'); ok(await until('mem', 3000), `${name}: つづきの話${i + 1}`); await read('mem', `mem${i}-`);
    };
    try { ok(await until('night', 45000), `${name}: 開くと 夜が始まる`); await f({ p, st, until, read, groove, shot, wait, over }); } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('NG'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
const open = async x => { await x.read('night'); ok(await x.until('title'), '題が出る'); await x.wait(2300); await x.shot('title'); await x.p.click('[data-chiku-title]'); await x.until('down'); await x.read('down'); ok(await x.until('trial'), 'レコードの前'); };
const T = {
    win: () => run('win', [], async x => {
        await open(x); for (let i = 0; i < 5; i++) await x.groove(i, i === 1 ? 1 : 0);
        const src = await x.p.evaluate(() => window.__src); ok(src.length >= 10, `鳴らした所 ${JSON.stringify(src.slice(0, 4))} ほか計${src.length}`);
        ok(await x.until('last'), '最後の溝へ'); await x.read('last'); ok(await x.until('reply'), '問いが出る'); await x.wait(1200); await x.over('答える'); await x.shot('reply'); await x.p.click('[data-chiku-reply]'); await x.wait(700); await x.shot('said'); ok(await x.until('far', 5000), '海の向こうへ'); await x.read('far');
        ok(await x.until('name', 9000), '名前が出る'); await x.wait(1500); await x.shot('name'); await x.p.click('[data-chiku-name]'); await x.until('back'); await x.read('back');
        await x.p.waitForSelector('[data-catch] .q-cta', { timeout: 8000 }); await x.wait(1800); await x.shot('catch'); const s = await x.p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1'))); ok(s.party.includes('m155') && s.land === 900, `仲間に入る ${s.party}`); ok(s.qdone?.join() === 'disc-83-85', `使った盤 ${s.qdone}`);
        await x.p.click('[data-catch] .q-cta'); ok(await x.until('after'), '引きへ'); await x.read('after'); ok(await x.until('end'), 'つづく'); await x.wait(4000); await x.shot('end'); await x.over('end'); await x.p.click('[data-chiku-close]'); await x.wait(1500); ok(!(await x.st()), '野原へ戻る');
        await x.p.reload({ waitUntil: 'domcontentloaded' }); await x.wait(5000); ok(!(await x.st()), '開き直しても 繰り返さない'); }),
    wrong: () => run('wrong', ['disc-83-85'], async x => { await open(x); await x.groove(0, 3); await x.groove(1, 2); await x.p.waitForSelector('[data-chiku-drop]'); await x.p.click('[data-chiku-drop]'); await x.wait(400); await x.p.click('[data-chiku-open]'); await x.wait(400); ok(!!await x.p.$('[data-chiku-card]'), '自分でも 歌詞カードを開ける'); await x.shot('card'); }),
    leave: () => run('leave', ['disc-83-85', 'disc-71-73'], async x => { await open(x); await x.p.waitForSelector('[data-chiku-leave]'); await x.p.click('[data-chiku-leave]'); await x.wait(4000); ok(!(await x.st()), '離れたら すぐには始まらない'); const g = await x.p.evaluate(() => { const g = document.querySelector('[data-goto]'); g?.click(); return g?.textContent || ''; }); ok(await x.until('trial', 40000), `歩いて コルリに会うと レコードの前から(${g})`); await x.groove(0); }),
};
await Promise.all(Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => f()));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
