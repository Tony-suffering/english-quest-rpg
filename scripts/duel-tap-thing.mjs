// 止まった物を 指で押して開けるか: 森の入口の こわれた荷車 の絵の まんなか・上の A の印・名前の札 を押して、直す画面が出るかを見る。音は止めてある。
//   node scripts/duel-tap-thing.mjs [--out 絵の置き場] [--base http://localhost:3043]
import puppeteer from 'puppeteer';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const BASE = arg('--base') || 'http://localhost:3043', OUT = arg('--out');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
for (const [name, fx, fy] of [['まんなか', .5, .55], ['上の A の印', .5, .12], ['名前の札', .5, .97], ['左のはし', .15, .6], ['右のはし', .85, .6]]) {
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument((d) => {
        if (localStorage.getItem('duel:quest:v1')) return;
        localStorage.setItem('duel:quest:v1', JSON.stringify({ el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m001: 30, m010: 0 }, day: 0, full: true, lvl: 500 }));
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d)); localStorage.setItem('duel:quest:mute:v1', '1');
    }, day);
    try {
        await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(3000);
        let open = false;
        // 人と同じように: 見えている絵を押す → 歩く → まだ開かなければ もう一度押す(3回まで)
        const rect = () => p.$eval('[data-find=kd_cart]', e => { const q = e.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; });
        // まず 荷車が 上の帯と下の帯のあいだに 見える所まで、道を押して近づく
        for (let i = 0; i < 8; i++) { const r = await rect(); if (r.y > 300 && r.y + r.h < 650) break; await p.touchscreen.tap(Math.min(360, Math.max(30, r.x + r.w / 2 + (i % 2 ? 60 : -60))), r.y < 300 ? 330 : 620); await wait(1800); }
        if (await p.$('[data-spell-game]')) { say(true, `${name}: 近づく途中で開いた`); await ctx.close(); continue; }
        for (let i = 0; i < 3 && !open; i++) {
            const r = await rect();
            const x = r.x + r.w * fx, y = r.y + r.h * fy;
            await p.touchscreen.tap(x, y); await wait(2600);
            open = !!(await p.$('[data-spell-game]')) || !!(await p.evaluate(() => localStorage.getItem('duel:quest:seek:v1')));   // 言葉をまだ持っていない時は「さがしている言葉」になる
            if (OUT && i === 0) await p.screenshot({ path: `${OUT}/tap-${fx}-${fy}.jpg`, type: 'jpeg', quality: 70 });
            if (open) say(true, `荷車の ${name} を押して 荷車が反応した (${i + 1}回め)`);
        }
        if (!open && await p.evaluate(() => document.body.innerText.includes('逃げる'))) { console.log(`--  ${name}: 近づく途中で 野生に会った(数えない)`); await ctx.close(); continue; }
        if (!open) say(false, `荷車の ${name} を3回押しても 開かない`);
    } catch (e) { say(false, `${name}: ${String(e).slice(0, 160)}`); }
    await ctx.close();
}
await b.close(); console.log(bad ? `だめ ${bad}` : 'ぜんぶ通った'); process.exit(bad ? 1 : 0);
