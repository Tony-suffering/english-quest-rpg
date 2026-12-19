// 言葉の札で 組む旅(/word-monsters/lab/deck)を 画面の上で 最後まで通す。札は本物のボタンを押して出す。音は止めてある。
//   node scripts/lab-deck-play.mjs --out <絵の置き場> [--base http://localhost:3043] [--runs 20] [--skill 730点くらい] [--pc]
//   --sim 2000 は 画面を使わずに 中身だけで その回数ずつ旅をして 腕前ごと・相棒ごとの勝率の表を出す(言葉を足した後の確かめ)。
//   --runs を付けると 絵は撮らずに その回数だけ旅をして 勝ちを数える。--skill は 言葉をどれだけ読めるか(無ければ 全部読める)。
import fs from 'fs'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', ''), RUNS = +arg('--runs', 0), SIM = +arg('--sim', 0), SKILL = arg('--skill', ''), PC = process.argv.includes('--pc');
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const b = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio'] });
const page = await b.newPage(); await page.setViewport(PC ? { width: 1366, height: 700 } : { width: 390, height: 844, isMobile: true, hasTouch: true });
const errs = []; page.on('pageerror', e => errs.push(e.message.slice(0, 200))); page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push(m.text().slice(0, 300)); });
const tag = PC ? 'pc-' : '';
const shot = async n => { if (OUT && !RUNS) await page.screenshot({ path: `${OUT}/${tag}${n}.jpg`, type: 'jpeg', quality: 78 }); };
const st = () => page.evaluate(() => {
    const d = document.querySelector('[data-deck]'), r = window.__deck?.run();
    return { phase: d?.dataset.deck || '', node: r?.node ?? -1, hp: r?.hp ?? 0, turn: r?.fight?.turn ?? 0, foeHp: r?.fight?.foe.hp ?? 0, en: r?.fight?.en ?? 0, hand: r?.fight?.hand.length ?? 0, log: document.querySelector('[data-log] p')?.textContent || '', turns: r?.turns ?? 0, deck: r?.deck.length ?? 0, kept: r?.kept ?? 0 };
});
const click = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);

/** 旅を1回。shots = 絵を撮るか */
const seen = new Set(); let staged = false, journeys = 0;
async function journey(shots) {
    journeys++; const once = async (k, ms = 350) => { if (!shots || seen.has(k)) return; seen.add(k); await wait(ms); await shot(k); };
    let guard = 0, s = await st(), plays = 0, t0 = Date.now(), peeked = journeys > 1, firstLog = '', gained = '', said = '';
    while (guard++ < 900) {
        s = await st();
        if (s.phase === 'win' || s.phase === 'lose') break;
        if (s.phase === 'vow') {
            await once(`2-vow-${s.node}`);
            // 身軽の誓いが出ていれば立てる。無ければ誓わない
            const v = await page.evaluate(skill => { const k = window.__deck; const want = [...document.querySelectorAll('[data-vow]')].find(e => e.dataset.vow === 'light' && k.run().node > 0 && (!skill || k.knows('damage', skill))); (want || document.querySelector('[data-vow=none]')).click(); return want ? 'light' : 'none'; }, SKILL);
            if (shots) console.log(`   場所${s.node + 1} 誓い: ${v}`);
        } else if (s.phase === 'fight') {
            if (s.turn === 1 && plays === 0) await once('3-turn1', 600);
            if (shots && !peeked && s.turn === 1) {   // 長押しの代わりに 右クリックで 例文を出す
                peeked = true;
                await page.evaluate(() => { const c = document.querySelector('[data-hand] [data-card]:nth-child(5)') || document.querySelector('[data-hand] [data-card]'); c.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
                await wait(300); await shot('4-peek'); say(!!(await page.$('[data-peek]')), '長押し(右クリック)で 例文と訳が出る'); await click('[data-peek]'); await wait(120);
            }
            // ぬしの攻撃を 乗っ取る所を 絵に撮る(この1回だけ 手札に take over を足している)
            if (shots && !staged && s.node === 5 && s.turn >= 2) {
                const id = await page.evaluate(() => { const k = window.__deck, r = k.run(), q = r.fight.foe.q[0]; if (q.w !== 'damage') return 0; k.give('take over'); return r.fight.hand[r.fight.hand.length - 1].id; });
                if (id) { staged = true; await wait(200); await shot('9-boss-before'); await click(`[data-card="${id}"]`); await wait(150); await shot('9-boss-steal-a'); await wait(200); await shot('9-boss-steal-b'); await wait(700); await shot('9-boss-steal-c'); plays++; continue; }
            }
            const m = await page.evaluate(skill => window.__deck.move(skill || undefined), SKILL);
            if (!m || m.t === 'end') {
                await click('[data-end]'); await wait(RUNS ? 5 : 60);
                if (s.turn === 1) await once('6-after-foe', 700);
                if (s.node === 5) await once('9-boss-foe-turn', 500);
            } else {
                const ok = await click(`[data-card="${m.id}"]`); plays++;
                if (!ok) { say(false, `押す札が無い ${JSON.stringify(m)}`); break; }
                if (shots && plays === 1 && journeys === 1) {   // 初めて取り戻した瞬間(紙が破れて 色が出る)
                    await wait(420); gained = await page.evaluate(() => document.querySelector('[data-gain]')?.dataset.gain || ''); said = await page.evaluate(() => document.querySelector('[data-say=me] .en mark')?.textContent || '');
                    await shot('5-first-gain-a'); await wait(380); await shot('5-first-gain-b'); await wait(1500); await shot('5-first-gain-c'); firstLog = (await st()).log;
                }
                await wait(RUNS ? 3 : 40);
                if (s.node === 0 && plays === 3) await once('5-after-3-plays', 2300);
                if (s.node === 3) await once('8-elite', 600);
            }
        } else if (s.phase === 'reward') {
            await once(`7-reward-${s.node}`);
            await page.evaluate(skill => { const k = window.__deck, o = [...document.querySelectorAll('[data-offer]')]; const want = o.find(e => k.knows(e.dataset.word, skill || undefined)); (want || (Math.random() < .5 ? o[0] : document.querySelector('[data-skip]'))).click(); }, SKILL);
        } else if (s.phase === 'relic') { await once(`7-relic-${s.node}`); await page.evaluate(() => { const o = [...document.querySelectorAll('[data-relic]')]; o[Math.floor(Math.random() * o.length)].click(); }); }
        else if (s.phase === 'rest') { await once('7-rest'); await click(s.hp <= 32 ? '[data-rest=heal]' : '[data-rest=up]'); }
        else if (s.phase === 'pick') { await once('7-pick'); await page.evaluate(() => { const c = [...document.querySelectorAll('[data-deck=pick] [data-card]:not(.no)')]; c[c.length - 1].click(); }); }
        else await wait(100);
        await wait(RUNS ? 2 : 25);
    }
    s = await st();
    if (shots) { await wait(1300); await shot(`10-${s.phase}`); await page.evaluate(() => document.querySelector('.dk-page')?.scrollTo(0, 400)); await wait(200); await shot(`11-${s.phase}-book`); }
    return { ...s, plays, ms: Date.now() - t0, firstLog, guard, gained, said, staged };
}

try {
    await page.goto(BASE + '/word-monsters/lab/deck', { waitUntil: 'networkidle2', timeout: 180000 });
    await page.waitForSelector('[data-start]:not([disabled])', { timeout: 60000 }); await wait(600);
    if (SIM) {
        const rows = await page.evaluate(n => { const k = window.__deck, out = []; for (const sk of k.skills) { const a = k.sim(n, sk, 11); const p = [0, 1, 2].map(i => k.sim(Math.round(n / 3), sk, 5003, i)); out.push({ sk, win: a.win / a.n, turns: a.turns, where: a.where, p: p.map(x => x.win / x.n) }); } return out; }, SIM);
        console.log(`中身だけで ${SIM}回ずつ(相棒ごとは ${Math.round(SIM / 3)}回)`);
        for (const r of rows) console.log(`  ${r.sk.padEnd(14, ' ')} 勝率 ${(r.win * 100).toFixed(0)}%  平均 ${r.turns.toFixed(1)}ターン  負けた場所[1,2,-,強敵,-,ぬし] ${r.where.join(' ')}  相棒別 ${r.p.map(x => (x * 100).toFixed(0) + '%').join(' / ')}`);
    } else if (!RUNS) {
        const c0 = await page.evaluate(() => +document.querySelector('[data-count]').dataset.count);
        say(c0 === 2, `初めての人は 取り戻した言葉 ${c0} / 990(最初から持っている damage と protect)`);
        await shot('1-title');
        await click('[data-partner="1"]'); await wait(150); await click('[data-start]'); await wait(500);
        const r = await journey(true);
        // ぬしまで行けなかった時は 絵のために もう何回か旅をする(記録は そのまま積もる)
        for (let i = 0; i < 7 && !staged; i++) { await click('[data-again]'); await wait(400); await journey(true); }
        say(r.phase === 'win' || r.phase === 'lose', `旅が最後まで行った: ${r.phase === 'win' ? 'ぬしを倒した' : `場所${r.node + 1}で負けた`} (${r.turns}ターン、${r.plays}手、山 ${r.deck}枚、守った誓い ${r.kept})`);
        say(/ = /.test(r.firstLog), `札を出すと 意味と結果が出る: ${r.firstLog.slice(0, 70)}`);
        say(!!r.gained, `最初の1枚で 言葉を取り戻した: ${r.gained}`);
        say(!!r.said, `発言の例文で その言葉に色が付く: ${r.said}`);
        say(staged, `ぬしの攻撃を乗っ取る所を撮った(旅 ${journeys}回め)`);
        const words = await page.evaluate(() => +document.querySelector('[data-count]').dataset.count);
        say(words > 2, `終わりの画面に 取り戻した言葉 ${words} / 990`);
        // もう1回 → 前とちがう旅になる
        const a = await page.evaluate(() => JSON.stringify(window.__deck.run().deck.map(c => c.w)));
        await click('[data-again]'); await wait(500);
        const s2 = await st(); say(s2.phase === 'vow', `「もう1回」で すぐ次の旅(${s2.phase})`); await shot('12-again');
        void a;
        // 2回めの旅の最初の手札は 取り戻した言葉に 色が付いている。記録は 自分の鍵だけ
        await click('[data-vow=none]'); await wait(700); await shot('13-second-run-turn1');
        const kn = await page.evaluate(() => document.querySelectorAll('[data-hand] [data-known="1"]').length); say(kn > 0, `2回めの旅の手札に 取り戻した札 ${kn}枚`);
        const keys = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('lab:deck') || k.startsWith('duel:')).join(',')); say(keys === 'lab:deck:v1', `書いた鍵: ${keys}`);
    } else {
        let win = 0; const where = [0, 0, 0, 0, 0, 0, 0], turns = [];
        for (let i = 0; i < RUNS; i++) {
            if (i > 0) { await click('[data-change]'); await wait(80); } await click(`[data-partner="${i % 3}"]`); await wait(40); await click('[data-start]'); await wait(200);
            const r = await journey(false);
            if (r.phase === 'win') { win++; where[6]++; } else where[r.node]++;
            turns.push(r.turns);
            console.log(`  ${String(i + 1).padStart(2)}回め 相棒${i % 3 + 1} ${r.phase === 'win' ? '勝ち' : `負け(場所${r.node + 1})`} ${r.turns}ターン ${r.plays}手 体力${r.hp}`);
        }
        console.log(`腕前「${SKILL || '全部読める'}」 ${RUNS}回で ${win}勝。負けた場所[1,2,-,強敵,-,ぬし] ${where.slice(0, 6).join(' ')}。平均 ${(turns.reduce((x, y) => x + y, 0) / RUNS).toFixed(1)}ターン`);
    }
    say(errs.length === 0, `画面のエラー ${errs.length} ${errs.slice(0, 3).join(' | ')}`);
} catch (e) { say(false, String(e).slice(0, 300)); await shot('err'); }
await b.close(); console.log(bad ? `だめ ${bad}` : 'ぜんぶ通った'); process.exit(bad ? 1 : 0);
