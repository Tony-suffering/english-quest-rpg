// 大物狩り(試作)を 最初から最後まで1狩り通す。スマホの縦で1回 狩りきり、PCの幅で 何もせず力尽きる所まで見る。音は止めてある。
//   node scripts/lab-hunt-play.mjs --out <絵の置き場> [--base http://localhost:3043] [--boss nada]
import fs from 'fs'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', ''), BOSS = arg('--boss', 'nada');
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const b = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
const errs = [];
async function open(w, h, mobile) {
    const page = await b.newPage(); await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
    page.on('pageerror', e => errs.push(e.message.slice(0, 200))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
    await page.evaluateOnNewDocument(() => { localStorage.setItem('duel:quest:mute:v1', '1'); });
    await page.goto(BASE + '/word-monsters/lab/hunt', { waitUntil: 'networkidle2', timeout: 180000 });
    await page.waitForSelector('[data-quest]:not([disabled])', { timeout: 60000 });
    return page;
}
const state = page => page.evaluate(() => {
    const g = window.__hunt; if (!g) return null;
    return { phase: g.phase, t: g.t, hp: g.hp, hpMax: g.hpMax, me: g.me, side: g.side, rage: g.rage, lock: g.lock, nextAt: g.nextAt, armor: g.armor > g.t, block: g.block.until > g.t, half: g.half.until > g.t,
        tele: g.tele ? { k: g.tele.act.k, side: g.tele.side, left: g.tele.t0 + g.tele.dur - g.t } : null, rush: g.rush ? g.rush.mult : 0, target: g.target, weak: g.weak.until > g.t ? g.weak.part : '',
        parts: g.parts.map(p => ({ k: p.k, left: p.left, gauge: p.gauge, broken: p.broken })), hand: g.hand.map(c => ({ w: c.w.w, role: c.d.role, n: c.d.n, swing: c.d.swing, cd: c.cd })),
        hits: g.hits, dodged: g.dodged, breaks: g.breaks, cuts: g.cuts, whiffs: g.whiffs, learned: [...g.learned.values()].filter(x => x.ok > 0).length };
});
const tap = async (page, sel, hold = 40) => { const r = await page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }, sel); if (!r) return false; await page.mouse.move(r.x, r.y); await page.mouse.down(); await wait(hold); await page.mouse.up(); return true; };

// 1) スマホの縦で 狩りきる
try {
    const page = await open(390, 844, true);
    const shot = async n => { if (OUT) await page.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 74 }); };
    await wait(600); await shot('01-board');
    say((await page.$$('[data-quest]')).length === 4, '相手が4体 並ぶ');
    await page.click(`[data-quest=${BOSS}]`); await wait(900); await shot('02-start');
    let s = await state(page);
    say(s && s.phase === 'fight' && s.hand.length === 6, `狩りが始まり 札が6枚 (${s?.hand.map(c => c.w).join(' / ')})`);
    const jp = await page.evaluate(() => [...document.querySelectorAll('[data-card]')].some(e => /[ぁ-んァ-ヶ一-龠]/.test(e.textContent || '')));
    say(!jp, '札に日本語が書かれていない');
    // 長押しで例文
    await tap(page, '[data-card="0"]', 750); const cuts0 = (await state(page)).cuts;
    await page.mouse.move(60, 780); await page.mouse.down(); await wait(650); await shot('03-peek'); say((await page.$('[data-peek]')) !== null, '長押しで 例文が開く'); await page.mouse.up();
    say(cuts0 === 0, '長押しでは 札を切らない');
    // 構えが無い時に 受けの札を切る → 外れの1行
    const idle = s.hand.findIndex(c => ['delay', 'cancel', 'strip'].includes(c.role));
    if (idle >= 0) { await tap(page, `[data-card="${idle}"]`); await wait(260); await shot('04-miss-line'); say((await page.$('[data-log=miss]')) !== null, '合わない時に切ると 外れの1行が出る'); }
    const seen = {}; let took = false, think = 0, react = -1, lastShot = 0, rageShot = false, n = 0;
    const once = async (k, name, delay = 0) => { if (seen[k]) return; seen[k] = 1; if (delay) await wait(delay); await shot(name); };
    const T0 = Date.now();
    while (Date.now() - T0 < 260000) {
        s = await state(page); if (!s || s.phase !== 'fight') break;
        const ready = r => s.hand.findIndex(c => c.role === r && c.cd <= 0), can = s.t >= s.lock;
        if (s.rush) { await once('rush', '08-rush', 500); const i = s.hand.findIndex(c => c.cd <= 0); if (i >= 0 && can) { await tap(page, `[data-card="${i}"]`, 20); await wait(260); } else await wait(60); continue; }
        if (s.rage && !rageShot) { rageShot = true; await wait(500); await shot('09-rage'); continue; }
        if (s.tele) {
            await once('tele-' + s.tele.k, '05-tele-' + s.tele.k, 350);
            if (!took && s.tele.k === 'hit') { await wait(s.tele.left + 180); await shot('06-hurt'); took = true; continue; }   // 1回は わざと食らう
            if (react < 0) react = s.t + 550;
            if (s.t < react || !can) { await wait(40); continue; }
            const k = s.tele.k;
            if ((k === 'sweep' && s.side !== s.tele.side) || s.block || (s.half && k !== 'big')) { await wait(60); continue; }
            const order = k === 'sweep' ? ['move', 'half', 'block', 'delay', 'cancel', 'freeze'] : k === 'hit' ? ['half', 'block', 'cancel', 'freeze', 'delay'] : k === 'big' ? ['disrupt', 'block', 'cancel', 'freeze', 'half', 'delay'] : ['disrupt', 'cancel'];
            for (const r of order) { const i = ready(r); if (i >= 0) { await tap(page, `[data-card="${i}"]`); await wait(200); await once('answer-' + r, '07-answer-' + r); break; } }
            react = s.t + 500; continue;
        }
        react = -1;
        // 壊れた部位を狙っていたら 次へ。もろい部位が分かったら そこを狙う
        const tp = s.parts.find(p => p.k === s.target), want = s.weak && !s.parts.find(p => p.k === s.weak).broken ? s.weak : tp.broken ? (s.parts.find(p => !p.broken) || tp).k : s.target;
        if (want !== s.target) { await page.click(`[data-part=${want}]`); await wait(80); continue; }
        if (Date.now() < think || !can) { await wait(50); continue; }
        think = Date.now() + 900;
        const near = s.nextAt - s.t < 900;
        for (const r of ['finish', 'strip', 'weak', 'power', 'crack', 'break', 'haste', 'see', 'heal']) {
            const i = ready(r); if (i < 0) continue; const c = s.hand[i];
            if (r === 'finish' && s.hp > s.hpMax * c.n) continue; if (r === 'strip' && !s.armor) continue; if (r === 'heal' && (s.me > 6 || near)) continue;
            if (r === 'break' && (tp.broken || tp.left > tp.gauge * .5)) continue; if (r === 'crack' && tp.broken) continue; if (near && c.swing > 500) continue;
            await tap(page, `[data-card="${i}"]`); await wait(220); await once('use-' + r, '07-use-' + r); break;
        }
        if (Date.now() - lastShot > 25000) { lastShot = Date.now(); await shot(`10-mid-${++n}`); }
    }
    s = await state(page);
    say(s.phase === 'won', `狩りきった (${s.phase} / ${Math.round(s.t / 1000)}秒 / 食らった ${s.hits} / しのいだ ${s.dodged} / 壊した ${s.breaks} / 切った ${s.cuts} 外れ ${s.whiffs})`);
    say(s.t >= 60000 && s.t <= 200000, `1狩りが 60〜200秒 (${Math.round(s.t / 1000)}秒)`);
    say(s.rage, '途中で怒った'); say(s.breaks >= 1, `部位を壊した (${s.breaks})`); say(took && s.hits >= 1, '食らった記録が残る');
    await wait(700); await shot('11-kill');
    await page.waitForSelector('[data-end]', { timeout: 8000 }); await wait(500); await shot('12-end');
    const end = await page.evaluate(() => ({ phase: document.querySelector('[data-end]').dataset.end, text: document.querySelector('[data-end]').textContent, rec: localStorage.getItem('lab:hunt:v1'), duel: Object.keys(localStorage).filter(k => k.startsWith('duel:') && k !== 'duel:quest:mute:v1') }));
    say(/取り戻した言葉/.test(end.text) && /素材/.test(end.text) && /かかった時間/.test(end.text), '終わりに 取り戻した言葉・素材・時間が出る');
    say(!!end.rec && JSON.parse(end.rec).plays === 1, `記録が lab:hunt:v1 に残る (${end.rec?.slice(0, 120)})`); say(end.duel.length === 0, '旅の鍵には書いていない');
    await page.evaluate(() => document.querySelector('.hl-scroll').scrollTo(0, 9999)); await wait(200); await shot('13-end-bottom');
    await page.click('[data-go=again]'); await wait(900); s = await state(page);
    say(s.phase === 'fight' && s.t < 3000, `もう1回で すぐ次の狩り (${s.hand.map(c => c.w).join(' / ')})`); await shot('14-again');
    await page.close();
} catch (e) { say(false, String(e).slice(0, 300)); }

// 2) PCの幅で: 何もしないと力尽きる
try {
    const page = await open(1366, 700, false);
    const shot = async n => { if (OUT) await page.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 74 }); };
    await shot('20-pc-board'); await page.click('[data-quest=hyou]'); await wait(1500);
    await page.keyboard.press('1'); await wait(300); let s = await state(page); say(s.cuts === 1, 'PC: 数字の鍵で札を切れる'); await shot('21-pc-fight');
    const T0 = Date.now(); let got = false;
    while (Date.now() - T0 < 90000) { s = await state(page); if (!s || s.phase !== 'fight') break; if (s.tele && !got) { got = true; await wait(400); await shot('22-pc-tele'); } await wait(150); }
    say(s.phase === 'lost', `何もしないと 力尽きる (${s.phase} / ${Math.round(s.t / 1000)}秒)`);
    await page.waitForSelector('[data-end]', { timeout: 8000 }); await wait(400); await shot('23-pc-end');
    await page.close();
} catch (e) { say(false, String(e).slice(0, 300)); }
say(errs.length === 0, `画面のエラー ${errs.length} ${errs.slice(0, 4).join(' | ')}`);
await b.close(); console.log(bad ? `だめ ${bad}` : 'ぜんぶ通った'); process.exit(bad ? 1 : 0);
