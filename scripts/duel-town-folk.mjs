// ことのは町の4人を 手元で見る: となりのマスから ぶつかると 話が開くか、ことだまで物を直すと 頼みごとが進むか。音は止めてある。
//   node scripts/duel-town-folk.mjs [--base http://localhost:3043] [--out 絵の置き場]
import puppeteer from 'puppeteer';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const BASE = arg('--base') || 'http://localhost:3043', OUT = arg('--out');
const wait = ms => new Promise(r => setTimeout(r, ms));
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const SEED = { el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party: ['m004', 'm010'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m004: 30, m010: 0 }, day: 0, full: true, lvl: 500 };
// だれに、どのマスから、どの向きで。spell = 先に直してある物、want = そのとき 話に出るはずの言葉
const CASES = [
    { id: 'gen', from: { x: 9, y: 5 }, key: 'ArrowUp', spells: [], want: /出発/ },
    { id: 'gen', from: { x: 9, y: 5 }, key: 'ArrowUp', spells: ['train'], want: /出発|走った/, pay: true },
    { id: 'mio', from: { x: 7, y: 14 }, key: 'ArrowUp', spells: [], want: /門/ },
    { id: 'tatsu', from: { x: 16, y: 24 }, key: 'ArrowUp', spells: ['ball'], want: /試合|9人/, pay: true },
    { id: 'sora', from: { x: 3, y: 23 }, key: 'ArrowDown', spells: [], want: /橋の下/ },
    { id: 'sora', from: { x: 3, y: 23 }, key: 'ArrowDown', spells: ['vault', 'bakery'], q: 2, want: /パン屋/, pay: true },
];
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NG ', t); };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
for (const [n, c] of CASES.entries()) {
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
    await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument((seed, d, c) => {
        localStorage.setItem('duel:quest:v1', JSON.stringify(seed));
        localStorage.setItem('duel:quest:area:v1', '507'); localStorage.setItem('duel:quest:areas:v1', '[507]');
        localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 507: c.from }));
        const bag = JSON.parse(localStorage.getItem('duel:quest:forest:v1') || 'null');
        if (!bag) localStorage.setItem('duel:quest:forest:v1', JSON.stringify({ q: c.q ? { [c.id]: c.q } : {}, spells: c.spells }));
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); localStorage.setItem('duel:quest:bountysaid:v1', String(d)); localStorage.setItem('duel:quest:stargreet:v1', String(d)); localStorage.setItem('duel:quest:mute:v1', '1');
    }, SEED, day, c);
    try {
        await p.goto(`${BASE}/word-duel/quest`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(2500);
        const seen = await p.evaluate(id => !!document.querySelector(`img[src*="/duel/forest/${id}"]`), c.id);
        await p.keyboard.press(c.key); await wait(1300);
        const text = await p.evaluate(() => document.body.innerText);
        if (OUT) await p.screenshot({ path: `${OUT}/folk-${n}-${c.id}.jpg`, type: 'jpeg', quality: 72 });
        say(seen && c.want.test(text), `${c.id} 直した物 [${c.spells}] | 地図に絵 ${seen} | 話 ${c.want.test(text)}`);
        if (c.pay) {
            const has = !!(await p.$('[data-talk-do]'));
            if (has) { await p.click('[data-talk-do]'); await wait(900); }
            const q = await p.evaluate(id => JSON.parse(localStorage.getItem('duel:quest:forest:v1') || '{}').q?.[id] || 0, c.id);
            if (OUT) await p.screenshot({ path: `${OUT}/folk-${n}-${c.id}-done.jpg`, type: 'jpeg', quality: 72 });
            say(has && q > (c.q || 0), `${c.id} 頼みごとが進んだ: ボタン ${has} / 段 ${q}`);
        }
    } catch (e) { bad++; console.log('NG ', c.id, e.message.slice(0, 200)); }
    await ctx.close();
}
console.log('だめ', bad);
await b.close();
