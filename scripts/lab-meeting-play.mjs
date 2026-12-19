// 試作 meeting「会議は 言葉で勝て」を 機械で最後まで通す: うまく回して閉会する(勝ち) / 何もしないで山に埋まる(負け) / PC の幅 / 2回めが別の会議になるか。音は止めてある。
//   node scripts/lab-meeting-play.mjs --out <絵の置き場> [--base http://localhost:3043]
import fs from 'fs'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', ''), URL = BASE + '/word-monsters/lab/meeting';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const b = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
const errs = [];
async function open(w, h, mobile, q = '') {
    const page = await b.newPage(); await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
    page.on('pageerror', e => errs.push(e.message.slice(0, 160))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
    await page.goto(URL + q, { waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForSelector('[data-start]:not(:disabled)', { timeout: 120000 }); await wait(400);
    return page;
}
const shot = async (page, n) => { if (OUT) await page.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 78 }); };
const st = page => page.evaluate(() => { const m = window.__meeting.m; return { t: m.t, over: m.over, pile: m.pile, mood: Math.round(m.mood), decided: m.decided, table: m.table.length, hand: m.hand.join(','), roles: m.foes.map(f => f.role).join(','), reveal: m.t < m.reveal, used: [...m.used.keys()] }; });
// 札の右上を押す(開発中だけ左下に出る Next の印に 重ならない所)
const tap = async (page, sel) => { const el = await page.$(sel); if (!el) return false; const r = await el.boundingBox(); if (!r) return false; const x = r.x + r.width * .78, y = r.y + r.height * .3; if (page.viewport().hasTouch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); return true; };
/** うまい人の手で 1手 進める。出した言葉を返す */
async function smartStep(page) {
    const a = await page.evaluate(() => { const { m, smart } = window.__meeting; if (m.over || m.talk > 0) return null; const x = smart(m); return x ? { sel: x.sel, cur: m.sel, slot: x.slot, w: x.slot >= 0 ? m.hand[x.slot] : x.slot === -1 ? 'adjourn' : 'redraw' } : null; });
    if (!a) return null;
    if (a.sel != null && a.sel !== a.cur) await tap(page, `[data-item="${a.sel}"]`);
    await tap(page, a.slot === -2 ? '[data-redraw]' : `[data-slot="${a.slot}"]`);
    return a.w;
}
try {
    // ---- 1. スマホの幅で 勝つまで ----
    let page = await open(390, 844, true, '?seed=4242');
    await shot(page, '1-title');
    say(!!(await page.$('.mt-att-r')), '題の画面に 本日の出席者が出ている');
    await tap(page, '[data-start]'); await wait(3200); await shot(page, '2-first');
    let s = await st(page); say(s.table >= 1, `3秒で 最初の議題が机に出る (${s.table}件)`);
    say(await page.evaluate(() => !!document.querySelector('[data-say=foe] .mt-say-en')?.textContent), '相手の発言に 例文が出ている');
    say(await page.evaluate(() => [...document.querySelectorAll('.mt-card b')].every(x => /^[a-z]+$/.test(x.textContent))), '札は英単語だけ(日本語の説明なし)');
    // 長押し: 例文と訳が出て、札は出ない
    const hand0 = s.hand; const c0 = await page.$('[data-slot="0"]'); const bx = await c0.boundingBox();
    await page.touchscreen.touchStart(bx.x + bx.width / 2, bx.y + bx.height / 2); await wait(650); await shot(page, '3-peek');
    const peek = await page.evaluate(() => ({ w: document.querySelector('[data-peek]')?.dataset.peek, en: document.querySelector('.mt-peek .en')?.textContent, ja: document.querySelector('.mt-peek .ja')?.textContent }));
    await page.touchscreen.touchEnd(); await wait(150);
    s = await st(page); say(!!peek.en && !!peek.ja && s.hand === hand0, `長押しで例文と訳、札は出ない (${peek.w}: ${peek.en})`);
    const words = []; let shots = { ok: false, reveal: false, mid: false, late: false, ally: false };
    for (let i = 0; i < 520; i++) {
        s = await st(page); if (s.over) break;
        const w = await smartStep(page); if (w) words.push(w);
        await wait(w ? 520 : 300);
        if (w && w !== 'redraw' && !shots.ok) { shots.ok = true; await shot(page, '4-my-word'); }
        if (!shots.mid && s.t > 30) { shots.mid = true; await shot(page, '5-mid'); }
        if (!shots.ally && await page.$('[data-ally="1"]')) { shots.ally = true; await shot(page, '5-ally'); }
        if (!shots.late && s.decided >= 12) { shots.late = true; await shot(page, '6-late'); }
    }
    await wait(300); await shot(page, '7-closing');
    s = await st(page); say(s.over === 'win', `うまく回すと閉会できる (${s.over} / ${s.t.toFixed(0)}秒 / 山 ${s.pile} / 空気 ${s.mood} / 決着 ${s.decided})`);
    say(s.t >= 60 && s.t <= 150, `1回の長さ ${s.t.toFixed(0)}秒`);
    console.log('   出した言葉:', words.join(' '));
    await page.waitForSelector('[data-result]', { timeout: 8000 }); await wait(700); await shot(page, '8-win');
    const res = await page.evaluate(() => ({ how: document.querySelector('[data-result]').dataset.result, got: +document.querySelector('[data-got]').dataset.got, score: +document.querySelector('[data-score]').dataset.score, rows: document.querySelectorAll('.mt-min-r').length, save: JSON.parse(localStorage.getItem('lab:meeting:v1') || '{}'), duel: Object.keys(localStorage).filter(k => k.startsWith('duel:')) }));
    say(res.how === 'win' && res.got >= 4 && res.rows === res.got, `結果に 取り戻した言葉 ${res.got} と 意味の一覧`);
    say(res.save.best === res.score && res.save.plays === 1 && res.duel.length === 0, `記録は lab:meeting:v1 だけに書く (${res.score}点)`);
    // 2回め: 別の会議になる(出席者か手もとが変わる)
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForSelector('[data-start]:not(:disabled)', { timeout: 120000 }); const a1 = await st(page);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForSelector('[data-start]:not(:disabled)', { timeout: 120000 }); const a2 = await st(page);
    say(a1.roles + a1.hand !== a2.roles + a2.hand, `2回めは別の会議 (${a1.roles} / ${a2.roles})`);
    await page.close();

    // ---- 2. 外す・何もしない → 負け ----
    page = await open(390, 844, true, '?seed=77');
    await tap(page, '[data-start]'); await wait(4500);
    await tap(page, '[data-slot="-1"]'); await wait(500); await shot(page, '9-miss');
    say(await page.evaluate(() => !!document.querySelector('[data-say=me].miss .mt-say-en')), '条件が足りない adjourn は外れ、例文が発言として出る');
    // clarify: 相手の次の2手が 席の上に出る(検査のために 手もとの1枚めを clarify に差し替える)
    await page.evaluate(() => { const m = window.__meeting.m; m.hand[0] = 'clarify'; m.talk = 0; }); await wait(120); await tap(page, '[data-slot="0"]'); await wait(450); await shot(page, '9b-clarify');
    say(await page.evaluate(() => document.querySelectorAll('.mt-next span').length === 6), 'clarify で 3人の次の2手が見える');
    for (let i = 0; i < 200; i++) { s = await st(page); if (s.over) break; if (s.pile >= 9 && !shots.high) { shots.high = true; await shot(page, '10-pile-high'); } await wait(400); }
    say(s.over === 'pile', `何もしないと 山に埋まって負ける (${s.over} / ${s.t.toFixed(0)}秒)`);
    await page.waitForSelector('[data-result]', { timeout: 8000 }); await wait(700); await shot(page, '11-lose');
    say(await page.evaluate(() => document.querySelector('[data-result]').dataset.result === 'pile'), '負けの議事録が出る');
    await tap(page, '[data-again]'); await wait(500);
    say(!!(await page.$('[data-start]')), '「次の会議へ」で 題へ戻る');
    await page.close();

    // ---- 3. PC の幅 ----
    page = await open(1366, 700, false, '?seed=4242');
    await shot(page, '12-pc-title'); await tap(page, '[data-start]');
    for (let i = 0; i < 30; i++) { await smartStep(page); await wait(600); }
    await shot(page, '13-pc-play');
    const fit = await page.evaluate(() => { const c = document.querySelector('.mt-col').getBoundingClientRect(); return [...document.querySelectorAll('.mt-col > *')].every(e => { const r = e.getBoundingClientRect(); return r.bottom <= c.bottom + 1 && r.top >= c.top - 1; }) && document.querySelector('.mt-table').getBoundingClientRect().height >= 140; });
    say(fit, 'PC(1366x700)で はみ出さない');
    await page.close();
    say(errs.length === 0, `画面のエラー ${errs.length} ${errs.join(' | ')}`);
} catch (e) { say(false, String(e).slice(0, 300)); }
await b.close(); console.log(bad ? `だめ ${bad}` : 'ぜんぶ通った'); process.exit(bad ? 1 : 0);
