// 第2部「声の国」の開幕を 王城を終えた人として通す: 声が消える夜 → 瓶(正解だけ / 3本外す) → 遠吠え → 仲間 → 引き → 図鑑
//   node scripts/duel-koe-play.mjs [--only win,lose,leave] [--out dir] [--w 390 --h 844] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844), only = arg('--only', '');
const wait = ms => new Promise(r => setTimeout(r, ms)), P2 = JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')).p2;
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const run = async (name, f, patch = {}) => {
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    const aus = []; p.on('request', r => { const m = r.url().match(/\/toeic\/10\/p2-\d+\.mp3/); if (m) aus.push(m[0]); });
    await p.evaluateOnNewDocument(d => { localStorage.setItem('duel:quest:mute:v1', '1'); /* きょうの受け取り(旅の はじまり)は 済ませた事にする。夜の場面の上に重なると 字が送れない */ localStorage.setItem('duel:okaeri:v1', JSON.stringify({ day: Math.floor((Date.now() + 9 * 3600e3) / 864e5), streak: 1, best: 1, total: 1, snap: { toeic: null, words: 0, dex: 0 } })); if (!localStorage.getItem('duel:quest:v1')) localStorage.setItem('duel:quest:v1', JSON.stringify(d)); },
        { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m003', 'm012', 'm149', 'm021'], land: 700, badges: [500, 600, 700, 800, 900], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500', 'v700', 'v900', 'first_500', 'kai_500', 'gate_500', 'arrive_900', 'arrive_700', 'legend_caught'], beat: ['gym900', 'boss900'], mxp: { m003: 3000, m012: 1500, m149: 1500, m021: 900 }, day: 0, full: true, lvl: 500, caughtAt: Date.now(), ...patch });
    await p.goto(`${base}/word-duel/quest?back`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    let n = 0; const shot = async t => { if (out) await p.screenshot({ path: `${out}/${name}-${String(n++).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 78 }); };
    const st = () => p.$eval('[data-koe]', x => x.dataset.koe).catch(() => ''), until = async (s, ms = 20000) => { for (let i = 0; i < ms / 100; i++) { if (await st() === s) return true; await wait(100); } return false; };
    const over = async t => { const r = await p.evaluate(() => { const e = [...document.querySelectorAll('[data-koe] button, [data-koe-text], [data-koe-res] p')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }); const pn = document.querySelector('[data-koe-panel]'); return { e: e.length, scroll: pn ? pn.scrollHeight - pn.clientHeight : 0, small: [...document.querySelectorAll('[data-koe] button')].filter(x => x.getBoundingClientRect().height < 44).length }; }); if (r.e || r.small || r.scroll > 2) ok(false, `${name} ${t}: はみ出し ${r.e} 小さいボタン ${r.small} 送り ${r.scroll}`); };
    /** 会話を最後まで送る */
    const read = async s => { await p.waitForSelector('[data-koe-line]', { timeout: 15000 }); for (let i = 0; i < 60 && await st() === s; i++) { const l = await p.$eval('[data-koe-line]', x => x.dataset.koeLine).catch(() => ''); if (l === '') break; await wait(l === '4' && s === 'night' ? 900 : 700); if (s !== 'night' || l !== '3') { await p.click('[data-koe-line]').catch(() => 0); await wait(160); } await over(`${s}${l}`); await shot(`${s}${l}`); await p.click('[data-koe-line]').catch(() => 0); if (s === 'night' && l === '3') { await wait(700); await shot('cut'); } await wait(260); } };
    const answer = async right => {
        await p.waitForSelector('[data-koe-open]', { timeout: 15000 }); await wait(500); await shot('bottle'); await over('瓶'); await p.click('[data-koe-open]'); await wait(1600); await shot('listen'); await over('聞く');
        const jar = await p.$$eval('[data-koe-jars] svg', x => x.length), i = aus.length - 5 + (answer.i++ % 5), q = P2.find(x => x.au === aus[i]); if (jar !== 5 || !q) ok(false, `瓶の数 ${jar} / 問題 ${aus[i]}`);
        await p.click(`[data-koe-abc="${right ? q.a : (q.a + 1) % 3}"]`); await p.waitForSelector('[data-koe-res]'); await wait(1300); const r = await p.$eval('[data-koe-res]', x => x.dataset.koeRes); ok(r === (right ? 'ok' : 'ng'), `${name}: ${right ? '当てる' : '外す'} → ${r}`); await over('答え'); await shot(r); await p.click('[data-koe-next]'); await wait(200);
    }; answer.i = 0;
    try { ok(await until('night', 45000), `${name}: 野原に戻ると 夜が始まる`); await f({ p, st, until, read, answer, shot, wait, over, aus }); } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('NG'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
const open = async x => { await x.read('night'); ok(await x.until('title'), '題が出る'); await x.wait(3300); await x.shot('title'); await x.p.click('[data-koe-title]'); await x.until('meet'); await x.read('meet'); ok(await x.until('trial'), '狼の前に立つ'); };
const T = {
    win: () => run('win', async x => {
        await open(x); await x.answer(true); await x.answer(true); await x.answer(true); ok(await x.until('howl'), '遠吠えへ');
        await x.wait(1700); await x.shot('cry1'); await x.wait(1900); await x.shot('cry2'); for (let i = 0; i < 4; i++) { await x.wait(1100); await x.shot('howl'); }
        ok(await x.until('name', 9000), '名前が出る'); await x.wait(1600); await x.shot('name'); await x.p.click('[data-koe-name]'); await x.until('back'); await x.read('back');
        await x.p.waitForSelector('[data-catch] .q-cta', { timeout: 8000 }); await x.wait(1800); await x.shot('catch'); const s = await x.p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1'))); ok(s.party.includes('m152') && s.land === 900, `仲間に入る ${s.party}`); ok(s.qdone?.length === 3, `使った瓶 ${s.qdone?.length}`);
        await x.p.click('[data-catch] .q-cta'); ok(await x.until('after'), '引きへ'); await x.read('after'); ok(await x.until('end'), 'つづく'); await x.wait(3500); await x.shot('end'); await x.p.click('[data-koe-down]'); await x.wait(2500); ok(await x.p.$eval('[data-rai]', e => e.dataset.rai).catch(() => '') === 'night', 'このまま ライゴクの夜へ'); await x.shot('field');
        await x.p.reload({ waitUntil: 'networkidle2' }); await x.wait(4000); ok(!(await x.st()), '開き直しても 夜は繰り返さない'); await x.shot('again'); }),
    lose: () => run('lose', async x => { await open(x); await x.answer(false); await x.answer(true); await x.answer(false); await x.answer(false); ok(await x.until('lost'), '3本外すと 闇に消える'); await x.wait(1800); await x.shot('lost'); await x.over('lost'); await x.p.click('[data-koe-retry]'); x.answer.i = 0; await x.wait(1500); await x.answer(true); ok(await x.st() === 'trial', '新しい瓶で続けられる'); }),
    leave: () => run('leave', async x => { await open(x); await x.p.waitForSelector('[data-koe-leave]'); await x.p.click('[data-koe-leave]'); await x.wait(4000); ok(!(await x.st()), '離れたら すぐには始まらない'); const g = await x.p.evaluate(() => { const g = document.querySelector('[data-goto]'); g?.click(); return g?.textContent || ''; }); await x.shot('leave'); ok(await x.until('trial', 40000), `歩いて コルリに会うと 狼の前から(${g})`); await x.shot('again'); }),
};
await Promise.all(Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => f()));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
