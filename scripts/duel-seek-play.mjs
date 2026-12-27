// 物語の芯を 手元で通す: 言葉を持たずに 止まった汽車にさわる → 直せない(野生が抱えている) → 森で野生に会う → その言葉が手に出る → 当てて取り戻す → 町に戻ると 汽車を直せる。
// 画面の上の「言葉 n / 990」も見る。音は止めてある。
//   node scripts/duel-seek-play.mjs [--out 絵の置き場] [--base http://localhost:3043]
import puppeteer from 'puppeteer';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const BASE = arg('--base') || 'http://localhost:3043', OUT = arg('--out');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5), WORD = 'tw338';   // depart
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }); const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
await p.evaluateOnNewDocument((d) => {
    if (!localStorage.getItem('duel:quest:v1')) {
        localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010', 'm001'], land: 500, badges: [500], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 900, m010: 900, m001: 900 }, day: 0, full: true, lvl: 500 }));
        localStorage.setItem('duel:quest:area:v1', '507'); localStorage.setItem('duel:quest:areas:v1', '[507]'); localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 507: { x: 4, y: 5 }, 500: { x: 11, y: 30 } }));
        localStorage.setItem('duel:quest:hunt:v1', '5');
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d));
    }
    localStorage.setItem('duel:quest:mute:v1', '1');
}, day);
const shot = async n => { if (OUT) await p.screenshot({ path: `${OUT}/seek-${n}.jpg`, type: 'jpeg', quality: 72 }); };
const st = () => p.evaluate(() => { const h = document.querySelector('[data-hunt]'); return h ? h.getAttribute('data-hunt') : null; });
const until = async (f, ms = 20000) => { const t = Date.now(); for (;;) { const s = await st(); if (f(s)) return s; if (Date.now() - t > ms) throw new Error('待ちきれない: ' + s); await wait(120); } };
try {
    await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3000);
    const count = await p.evaluate(() => document.querySelector('[data-words-count]')?.textContent || '');
    say(!count || /0\s*\/\s*990/.test(count), `言葉の数が出る時は 0 / 990 (${count.replace(/\s+/g, ' ') || 'いまの画面は TOEIC 予想を出す'})`);
    // 1. 言葉を持たずに 汽車にさわる
    await p.keyboard.press('ArrowUp'); await wait(1200); await shot('1need');
    const t1 = await p.evaluate(() => document.body.innerText);
    say(!(await p.$('[data-spell-game]')) && /野生が抱えている/.test(t1), '言葉を持っていないと 直せない。野生が抱えていると言われる');
    say(await p.evaluate(() => localStorage.getItem('duel:quest:seek:v1')) === 'tw338', 'さがしている言葉が 記録される');
    // 2. 森の入口へ行って 野生に会う
    await p.click('[data-go-open]'); await wait(400); await p.click('[data-go="500"]'); await wait(3400);
    await p.evaluate(() => window.__meet('m030')); await until(s => s === 'choose'); await wait(700); await shot('2hand');
    const seat = await p.$(`[data-hunt-seat][data-word="${WORD}"]`);
    say(!!seat && !!(await p.$('[data-hunt-seek]')), '野生との勝負の手に その言葉が出て、印がついている');
    // 3. その言葉で攻めて 当てる。あとは 終わるまで当てつづける
    let first = true;
    for (let k = 0; k < 8; k++) {
        const s = await until(x => !x || x === 'choose' || x === 'bet' || x === 'end' || x === 'last'); if (!s || s === 'end') break;
        if (s === 'last') { await wait(500); await p.click('[data-last-choice=right]'); await wait(1500); await p.evaluate(() => document.querySelector('[data-last-next]')?.click()); await until(x => x !== 'last'); continue; }   // とどめの一文(Part 5)
        if (s === 'bet') { await p.click('[data-hunt-take]'); continue; }
        await wait(200);
        if (first && seat) await p.click(`[data-hunt-seat][data-word="${WORD}"]`); else await p.evaluate(() => document.querySelector('[data-hunt-seat]:not(:disabled)')?.click());
        await until(x => x === 'ask'); await wait(450); if (first) await shot('3ask'); first = false;
        await p.click('[data-sk-choice=right]'); await until(x => !x || x !== 'ask');
    }
    await until(x => !x, 30000); await wait(5600); const back = await p.evaluate(() => document.querySelector('[data-word-back]')?.innerText || ''); await wait(500); await shot('4got');
    const t2 = await p.evaluate(() => document.body.innerText);
    const stars = await p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:stars:v1') || '{}'));
    say(!!stars[WORD], '当てると その言葉を 取り戻している(星1つ)');
    say(await p.evaluate(() => localStorage.getItem('duel:quest:seek:v1')) === null, 'さがしている言葉が 消える');
    say(/言葉が 戻った/.test(back) && /depart/.test(back) && /\/ 990/.test(back) && /となえれば、動く/.test(back), `言葉が戻った瞬間が 画面いっぱいに出る (${back.replace(/\s+/g, ' ').slice(0, 70)})`);
    // 4. 町に戻って 汽車を直す
    // (勝ったあとの 仲間になった画面は 開き直して送る。記録は残っている)
    await p.evaluate(() => { localStorage.setItem('duel:quest:area:v1', '507'); localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 507: { x: 4, y: 5 } })); }); await p.reload({ waitUntil: 'networkidle2' }); await wait(3200);
    await p.keyboard.press('ArrowUp'); await wait(1200); await shot('5open');
    say(!!(await p.$('[data-spell-game]')), '取り戻したあとは 汽車に ことだまを となえられる');
    await p.click('[data-spell-opt=right]'); await wait(450);
    { const r = await (await p.$('[data-smash-hold]')).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await wait(980); await p.mouse.up(); await wait(2600); } await shot('6fixed');
    say(await p.evaluate(() => (JSON.parse(localStorage.getItem('duel:quest:forest:v1') || '{}').spells || []).includes('train')), '汽車が直る');
    // 5. 閉じると 汽車が走りだす場面 → 港町へ
    await p.evaluate(() => document.querySelector('[data-spell-ok]')?.click()); await wait(900); await shot('7depart');
    say(await p.evaluate(() => document.querySelector('[data-talk]')?.getAttribute('data-talk')) === 'depart_500', '汽車を直して閉じると 出発の場面が始まる');
    say(/k01/.test(await p.evaluate(() => document.querySelector('[data-talk]')?.getAttribute('data-talk-art') || '')), '場面に 止まった汽車の絵が出る');
    for (let i = 0; i < 6; i++) { await p.click('[data-talk]'); await wait(120); await p.evaluate(() => document.querySelector('[data-talk]')?.click()); await wait(500); if (i === 2) { say(!!(await p.$('[data-talk] video')), '汽笛の行から 走る汽車の動く絵になる'); await shot('8run'); } }
    await wait(1800); await shot('9port');
    say(await p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:v1')).land) === 600, '場面のあと 港町に着いている');
    say(await p.evaluate(() => document.querySelector('[data-talk]')?.getAttribute('data-talk')) === 'arrive_600', '港町の場面(船が出せない町)が始まる');
    say(errs.length === 0, `画面の誤り ${errs.length} ${errs[0] || ''}`);
} catch (e) { bad++; console.log('NG ', e.message.slice(0, 240)); await shot('err'); }
console.log('だめ', bad);
await b.close();
