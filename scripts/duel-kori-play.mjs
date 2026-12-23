// 第3部2話め「四十年おそい放送」(コオリノスケ)を通す: 嵐へ向かう船 → 放送3つ(問い6つ) → だれに聞かせるか → 海が凍る → 引き
//   node scripts/duel-kori-play.mjs [--only night,win,wrong,end,auto,after] [--sizes 390x844,360x640,1440x900] [--out dir] [--par 3] [--base http://localhost:3061]
//   ブラウザは1つだけ立てて、その中で 筋と画面の大きさを並べて走らせる
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), SIZES = arg('--sizes', '390x844').split(',').map(s => s.split('x').map(Number)), par = +arg('--par', 3), only = arg('--only', '');
const wait = ms => new Promise(r => setTimeout(r, ms)), ALL = JSON.parse(fs.readFileSync('public/quest/listen.json', 'utf8')).p34, CUT = JSON.parse(fs.readFileSync('public/quest/kori-cut.json', 'utf8'));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const run = async ([W, H], key, query, f) => {
    const name = `${key}${W}`, c = await b.createBrowserContext(), p = await c.newPage(); await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) errs.push(m.text().slice(0, 200)); }); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
    await p.evaluateOnNewDocument(() => { localStorage.setItem('duel:quest:mute:v1', '1'); });
    await p.goto(`${base}/word-duel/kori${query}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    let n = 0; const shot = async t => { if (out) await p.screenshot({ path: `${out}/${name}-${String(n++).padStart(2, '0')}-${t}.jpg`, type: 'jpeg', quality: 78 }); };
    const at = k => p.$eval('[data-kori]', (x, k) => x.dataset[k], k).catch(() => ''), st = () => at('kori'), until = async (s, ms = 20000, k = 'kori') => { for (let i = 0; i < ms / 100; i++) { if (await at(k) === s) return true; await wait(100); } return false; };
    const page = k => p.$eval('[data-kori-page]', (x, k) => x.dataset[k], k), text = s => p.$eval(s, x => x.textContent);
    const over = async t => {
        const r = await p.evaluate(() => {
            const e = [...document.querySelectorAll('[data-kori] button, [data-koe-text], [data-kori-panel] p')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1); }), pn = document.querySelector('[data-kori-panel]'), cv = document.querySelector('[data-kori-scene]');
            // 景色が描けているか: 上のほうに、1色ではない明るさの幅がある
            let span = 0; if (cv) { const s = document.createElement('canvas'); s.width = s.height = 24; const x = s.getContext('2d'); x.drawImage(cv, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 14).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; lo = Math.min(lo, v); hi = Math.max(hi, v); } span = hi - lo; }
            return { e: e.length, scroll: pn ? pn.scrollHeight - pn.clientHeight : 0, small: [...document.querySelectorAll('[data-kori] button')].filter(x => x.getBoundingClientRect().height < 44).length, cv: !!cv, span: Math.round(span) };
        });
        if (r.e || r.small || r.scroll > 2) ok(false, `${name} ${t}: はみ出し ${r.e} 小さいボタン ${r.small} 送り ${r.scroll}`); if (!r.cv || r.span < 25) ok(false, `${name} ${t}: 景色が出ていない(明るさの幅 ${r.span})`);
    };
    const read = async (s, tag = s, slow = 1) => {
        await p.waitForSelector('[data-koe-line]', { timeout: 15000 }); let prev = ''; const g0 = await at('look');
        for (let i = 0; i < 90 && await st() === s && await at('look') === g0; i++) {
            const l = await p.$eval('[data-koe-line]', x => x.dataset.koeLine).catch(() => ''); if (l === '') break;
            if (l !== prev) { if (await p.$eval('[data-koe-text]', x => !!x.lastElementChild?.textContent).catch(() => false)) await p.click('[data-koe-line]').catch(() => 0); await wait(out ? 900 * slow : 500); if (await st() !== s) break; await over(`${tag}${l}`); await shot(`${tag}${l}`); prev = l; }
            await p.click('[data-koe-line]').catch(() => 0); await wait(120);
        }
    };
    /** 中身は別の筋で見ているので、送るだけ */
    const dash = async s => { const g0 = await at('look'); for (let i = 0; i < 90 && await st() === s && await at('look') === g0; i++) { await p.click('[data-koe-line]').catch(() => 0); await wait(60); } };
    /** 放送1つ(問い2つ)。wrong = それぞれの問いで 先に えらぶ まちがいの数 */
    const talk = async (i, wrong = 0) => {
        await p.waitForSelector('[data-kori-hear]', { timeout: 20000 }); await wait(900); await over('待つ'); await shot(`t${i}wait`); const k = await at('q'), T = ALL.find(x => x.k === k), cut = CUT[k];
        ok(await text('[data-kori-q]') === T.qs[cut.q[0].i].q, `${name}: 流す前に 問いが読める ${k}`); ok(await p.$$eval('[data-kori-c]', x => x.length === 4 && x.every(b => b.disabled)), `${name}: 流すまで 選べない`);
        await p.click('[data-kori-hear]'); ok(await until('run', 3000, 'ph'), `${name}: 放送が流れる`); await wait(2600); const w1 = +await p.$eval('[data-kori-wave]', x => x.dataset.koriWave); ok(w1 > .02, `${name}: 流れた所まで光る ${w1}`);
        for (const n of [0, 1]) {
            const q = T.qs[cut.q[n].i]; ok(await until(String(n), 3000, 'qi') && await text('[data-kori-q]') === q.q, `${name}: 問い${n + 1}`); ok(!(await text('[data-kori-panel]')).includes(cut.q[n].s), `${name}: 答えるまで 放送の文は見せない`); await wait(350); await over(`問い${n + 1}`); await shot(`t${i}q${n}`);
            for (let c = 0, w = 0; w < wrong && c < 4; c++) { if (c === q.a) continue; await (await p.$$('[data-kori-c]'))[c].click(); await wait(450); w++; ok(/言っていない/.test(await text('[data-kori-tell]')) && await at('ph') === 'run', `${name}: 言っていない事は はじかれる`); if (w === 1) await shot(`t${i}q${n}no`); if (w === 2) { await p.click('[data-kori-again]'); await wait(500); ok(!/言っていない/.test(await text('[data-kori-tell]')), `${name}: もう一度 流せる`); } }
            await (await p.$$('[data-kori-c]'))[q.a].click(); if (!n) { await wait(260); await shot(`t${i}hit`); }
        }
        ok(await until('done', 3000, 'ph'), `${name}: 2つとも聞き取れた`);
        for (const n of [0, 1]) { await until(String(n), 3000, 'qi'); const q = T.qs[cut.q[n].i]; await wait(1300); const t = await text('[data-kori-res]'); ok(t.includes(q.c[q.a]) && t.includes(cut.q[n].s) && T.tr.includes(cut.q[n].s), `${name}: 答え${n + 1}と、言っていた文`); await over(`答え${n + 1}`); await shot(`t${i}res${n}`); await p.click('[data-kori-say]'); await wait(200); await p.click('[data-kori-next]'); }
        ok(await until('mem', 3000), `${name}: 続きの話${i + 1}`); await dash('mem');
    };
    try { ok(await until(query.includes('after') ? 'after' : query.includes('skip') ? 'trial' : 'night', 60000), `${name}: 始まる`); await f({ p, st, until, read, dash, talk, shot, wait, over, page }); } catch (e) { ok(false, `${name} ${e.message.slice(0, 200)}`); await shot('NG'); }
    ok(!errs.length, `${name}: 画面のエラー ${errs.length} ${errs[0] || ''}`); await c.close();
};
const open = async x => { await x.read('night', 'night', 2); ok(await x.until('title'), '題が出る'); await x.wait(2600); await x.over('題'); await x.shot('title'); await x.p.click('[data-kori-title]'); await x.until('down'); await x.read('down', 'down', 2); ok(await x.until('trial'), '大将軍の前'); };
/** だれに聞かせるか から、引きの前まで */
const end = async (x, lie) => {
    ok(await x.until('last'), '足の上の声'); await x.read('last'); ok(await x.until('ask'), 'だれに聞かせるか'); await x.wait(1300); await x.over('問い'); await x.shot('ask');
    if (lie) { await x.p.click('[data-kori-ask="no"]'); ok(await x.until('lie'), '女王に返す、ではない'); await x.read('lie'); ok(await x.until('ask'), 'もう一度 選べる'); await x.wait(1300); await x.shot('ask2'); }
    await x.p.click('[data-kori-ask="yes"]'); ok(await x.until('open', 5000), '声をとかす'); await x.read('open'); ok(await x.until('shout'), '戻って！'); await x.wait(1000); await x.over('戻って'); await x.shot('shout'); ok(await x.until('meet', 6000), '間に合う');
    await x.read('meet', 'meet', 1.7); ok(await x.until('name', 9000), '名前が出る'); await x.wait(1700); await x.over('名前'); await x.shot('name'); await x.p.click('[data-kori-name]'); await x.until('back'); await x.read('back'); ok(await x.until('after', 9000), '引きへ');
};
const tail = async x => { await x.read('after', 'after', 2); ok(await x.until('end'), 'つづく'); await x.wait(4000); await x.shot('end'); await x.over('end'); await x.p.click('[data-kori-close]'); await x.wait(600); ok(await x.page('koriPage') === 'done' && !(await x.st()), '旅へ戻る'); };
// 話を切って、それぞれ途中から始める。並べて走らせても 互いに影響しない(記録を持たない頁なので)
const T = {
    night: z => run(z, 'night', '', async x => { await open(x); ok(await x.page('night') === '0', '嵐の夜の話を見た印'); await x.p.waitForSelector('[data-kori-leave]'); await x.p.click('[data-kori-leave]'); await x.wait(600); ok(await x.page('koriPage') === 'done', '離れられる'); }),
    win: z => run(z, 'win', '?skip', async x => { for (let i = 0; i < 3; i++) await x.talk(i, i === 1 ? 1 : 0); ok(await x.until('last'), '足の上の声へ'); const u = (await x.page('used')).split(','); ok(u.length === 3 && new Set(u).size === 3 && u.every(k => CUT[k]), `使った放送 ${u}`); }),
    wrong: z => run(z, 'wrong', '?skip', async x => { await x.talk(0, 3); await x.p.waitForSelector('[data-koe-skip]'); await x.p.click('[data-koe-skip]'); ok(await x.until('mem', 3000), '英語をとばして 続きの話へ'); }),
    end: z => run(z, 'end', '?skip&auto', async x => { for (let i = 0; i < 3; i++) { ok(await x.until('mem', 9000), `自動で 続きの話${i + 1}へ`); await x.dash('mem'); } await end(x, true); }),
    auto: z => run(z, 'auto', '?skip&auto', async x => { for (let i = 0; i < 3; i++) { ok(await x.until('mem', 9000), `自動で 続きの話${i + 1}へ`); await x.read('mem', `mem${i}-`, 2); } ok(await x.until('last'), '足の上の声へ'); }),
    after: z => run(z, 'after', '?after', tail),
};
const jobs = SIZES.flatMap(z => Object.entries(T).filter(([k]) => !only || only.split(',').includes(k)).map(([, f]) => () => f(z)));
await Promise.all(Array.from({ length: par }, async () => { for (let j; (j = jobs.shift());) await j(); }));
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
