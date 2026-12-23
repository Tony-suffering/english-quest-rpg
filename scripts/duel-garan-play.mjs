// 第2部「海は、静かですか」(ガランドン)を通す: 戸をたたく鎧 → 窓を5つ → 最後の問い → 扉が開く → 引き
//   node scripts/duel-garan-play.mjs [--only night,win,wrong,end,auto,after] [--sizes 390x844,360x640,1440x900] [--out dir] [--par 4] [--base http://localhost:3061]
//   ブラウザは1つだけ立てて、その中で 筋と画面の大きさを並べて走らせる
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), SIZES = arg('--sizes', '390x844').split(',').map(s => s.split('x').map(Number)), par = +arg('--par', 6), only = arg('--only', '');
const wait = ms => new Promise(r => setTimeout(r, ms)), ALL = JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')).p1;
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const run = async ([W, H], key, query, f) => {
    const name = `${key}${W}`;
    const c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) errs.push(m.text().slice(0, 200)); }); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument(() => {
        localStorage.setItem('duel:quest:mute:v1', '1');
        window.__src = []; const f = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (a.length === 3) window.__src.push(a.slice(1).map(v => +v.toFixed(2))); return f.apply(this, a); };
    });
    await p.goto(`${base}/word-duel/garan${query}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    let n = 0; const shot = async t => { if (out) await p.screenshot({ path: `${out}/${name}-${String(n++).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 78 }); };
    const at = k => p.$eval('[data-garan]', (x, k) => x.dataset[k], k).catch(() => ''), st = () => at('garan'), until = async (s, ms = 20000, k = 'garan') => { for (let i = 0; i < ms / 100; i++) { if (await at(k) === s) return true; await wait(100); } return false; };
    const page = k => p.$eval('[data-garan-page]', (x, k) => x.dataset[k], k);
    const over = async t => {
        const r = await p.evaluate(() => {
            const e = [...document.querySelectorAll('[data-garan] button, [data-koe-text], [data-garan-panel] p, [data-garan-photo]')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1); }), pn = document.querySelector('[data-garan-panel]'), cv = document.querySelector('[data-garan-scene]');
            // 景色が描けているか: 上半分に、暗い1色ではない明るさの幅がある
            let span = 0; if (cv) { const s = document.createElement('canvas'); s.width = s.height = 24; const x = s.getContext('2d'); x.drawImage(cv, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 14).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; lo = Math.min(lo, v); hi = Math.max(hi, v); } span = hi - lo; }
            return { e: e.length, scroll: pn ? pn.scrollHeight - pn.clientHeight : 0, small: [...document.querySelectorAll('[data-garan] button')].filter(x => x.getBoundingClientRect().height < 44).length, cv: !!cv, span: Math.round(span) };
        });
        if (r.e || r.small || r.scroll > 2) ok(false, `${name} ${t}: はみ出し ${r.e} 小さいボタン ${r.small} 送り ${r.scroll}`); if (!r.cv || r.span < 25) ok(false, `${name} ${t}: 景色が出ていない(明るさの幅 ${r.span})`);
    };
    const read = async (s, tag = s, slow = 1) => {
        await p.waitForSelector('[data-koe-line]', { timeout: 15000 }); let prev = ''; const g0 = await at('look');
        for (let i = 0; i < 60 && await st() === s && await at('look') === g0; i++) {
            const l = await p.$eval('[data-koe-line]', x => x.dataset.koeLine).catch(() => ''); if (l === '') break; 
            if (l !== prev) { if (await p.$eval('[data-koe-text]', x => !!x.lastElementChild?.textContent).catch(() => false)) await p.click('[data-koe-line]').catch(() => 0); await wait(out ? 900 * slow : 700); if (await st() !== s) break; await over(`${tag}${l}`); await shot(`${tag}${l}`); prev = l; }
            await p.click('[data-koe-line]').catch(() => 0); await wait(120);
        }
    };
    /** 中身は別の筋で見ているので、送るだけ */
    const dash = async s => { const g0 = await at('look'); for (let i = 0; i < 80 && await st() === s && await at('look') === g0; i++) { await p.click('[data-koe-line]').catch(() => 0); await wait(60); } };
    const cur = async () => { const src = await p.$eval('[data-garan-photo]', x => x.getAttribute('src')); return ALL.find(x => x.ph === src); };
    /** 窓1つ。wrong = 先に うそを言う数 */
    const look = async (i, wrong = 0) => {
        await p.waitForSelector('[data-garan-look]', { timeout: 20000 }); await wait(900); await over('待つ'); await shot(`q${i}wait`); await p.click('[data-garan-look]'); await until('run', 3000, 'ph'); await wait(1500);
        const now = await p.$$eval('[data-garan-c]', x => x.map(b => b.dataset.now).join('')); ok(now === '1000', `${name}: 窓${i + 1} 鳴っている文字が光る ${now}`); await over('聞く'); await shot(`q${i}run`); const q = await cur();
        ok(!(await p.$eval('[data-garan-panel]', x => x.textContent)).includes(q.c[0]), `${name}: 答えるまで 英語は見せない`);
        for (let k = 0, w = 0; w < wrong; k++) { if (k === q.a) continue; await (await p.$$('[data-garan-c]'))[k].click(); await wait(500); w++; const tell = await p.$eval('[data-garan-tell]', x => x.textContent); ok(tell.includes('うそ') && await at('ph') === 'run', `${name}: うそを言うと閉まって、続く`); await over('うそ'); await shot(`q${i}lie`); if (w === 1) { await wait(2000); ok(!(await p.$eval('[data-garan-tell]', x => x.textContent)).includes('うそ'), `${name}: 少しすると また聞いてくれる`); await p.click('[data-garan-again]'); } }
        await (await p.$$('[data-garan-c]'))[q.a].click(); ok(await until('done', 3000, 'ph'), `${name}: 窓${i + 1} ${'ABCD'[q.a]}`); const txt = await p.$eval('[data-garan-panel]', x => x.textContent); ok(q.c.every(x => txt.includes(x)), `${name}: 答えたあとは 4文とも見せる`); await wait(1500); await over('答え'); await shot(`q${i}done`);
        await p.click('[data-garan-next]'); ok(await until('mem', 3000), `${name}: 思い出${i + 1}`); await dash('mem');
    };
    try { ok(await until(query.includes('after') ? 'after' : query.includes('skip') ? 'trial' : 'night', 60000), `${name}: 始まる`); await f({ p, st, until, read, dash, look, shot, wait, over, page }); } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('NG'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
const open = async x => { await x.read('night', 'night', 1.5); ok(await x.until('title'), '題が出る'); await x.wait(2300); await x.shot('title'); await x.p.click('[data-garan-title]'); await x.until('down'); await x.read('down'); ok(await x.until('trial'), '鎧の前'); };
/** 最後の問いから、引きの終わりまで */
const end = async (x, lie) => {
    ok(await x.until('last'), '最後の海へ'); await x.read('last'); ok(await x.until('ask'), '問いが出る'); await x.wait(1300); await x.over('問い'); await x.shot('ask');
    if (lie) { await x.p.click('[data-garan-ask="no"]'); ok(await x.until('lie'), '静かだよ、で扉が閉まる'); await x.read('lie'); ok(await x.until('ask'), 'もう一度 選べる'); await x.wait(1300); await x.shot('ask2'); }
    await x.p.click('[data-garan-ask="yes"]'); await x.wait(700); await x.shot('said'); ok(await x.until('open', 5000), '荒れてる、が届く'); await x.read('open'); ok(await x.until('meet'), '扉が開く'); await x.read('meet', 'meet', 2);
    ok(await x.until('name', 9000), '名前が出る'); await x.wait(1700); await x.shot('name'); await x.p.click('[data-garan-name]'); await x.until('back'); await x.read('back');
    ok(await x.until('after', 9000), '引きへ');
};
const tail = async x => { await x.read('after', 'after', 2); ok(await x.until('end'), 'つづく'); await x.wait(4000); await x.shot('end'); await x.over('end'); await x.p.click('[data-garan-close]'); await x.wait(600); ok(await x.page('garanPage') === 'done' && !(await x.st()), '旅へ戻る');
};
// 話を4つに切って、それぞれ途中から始める。並べて走らせても 互いに影響しない(記録を持たない頁なので)
const T = {
    night: z => run(z, 'night', '', async x => { await open(x); ok(await x.page('night') === '0', '夜を見た印'); await x.p.waitForSelector('[data-garan-leave]'); await x.p.click('[data-garan-leave]'); await x.wait(600); ok(await x.page('garanPage') === 'done', '離れられる'); }),
    win: z => run(z, 'win', '?skip', async x => { for (let i = 0; i < 5; i++) await x.look(i, i === 1 ? 1 : 0); const src = await x.p.evaluate(() => window.__src); ok(src.length >= 10 && src.every(s => s[0] > 5), `鳴らした所 ${JSON.stringify(src.slice(0, 3))} ほか計${src.length}`); ok(await x.until('last'), '最後の海へ'); const u = (await x.page('used')).split(','); ok(u.length === 5 && u.every(k => ALL.some(q => q.k === k)), `使った写真 ${u}`); }),
    wrong: z => run(z, 'wrong', '?skip&last', async x => { await x.look(0, 3); await x.look(1, 2); await x.p.waitForSelector('[data-koe-skip]'); await x.p.click('[data-koe-skip]'); ok(await x.until('mem', 3000), '英語をとばして 続きの話へ'); }),
    end: z => run(z, 'end', '?skip&auto', async x => { for (let i = 0; i < 5; i++) { ok(await x.until('mem', 9000), `自動で 思い出${i + 1}へ`); await x.dash('mem'); } await end(x, true); }),
    auto: z => run(z, 'auto', '?skip&auto', async x => { for (let i = 0; i < 5; i++) { ok(await x.until('mem', 9000), `自動で 思い出${i + 1}へ`); await x.read('mem', `mem${i}-`, 2); } ok(await x.until('last'), '最後の海へ'); }),
    after: z => run(z, 'after', '?after', tail),
};
const jobs = SIZES.flatMap(z => Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => () => f(z)));
await Promise.all(Array.from({ length: par }, async () => { for (let j; (j = jobs.shift());) await j(); }));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
