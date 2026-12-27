// 野生との勝負で、仲間の口調と叫びが どう見えるかを絵に残す(2体の隊)。
//   node scripts/duel-voice-look.mjs <絵の置き場> [m004,m010,m063]
import puppeteer from 'puppeteer';
const out = process.argv[2], party = (process.argv[3] || 'm004,m010').split(',');
const wait = ms => new Promise(r => setTimeout(r, ms));
const SEED = { el: 'water', start: 500, ok: [], miss: [], at: Date.now(), party, land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: Object.fromEntries(party.map(k => [k, 30])), day: 0, full: true, lvl: 500 };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }); const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(seed => {
    if (!localStorage.getItem('duel:quest:v1')) {
        localStorage.setItem('duel:quest:v1', JSON.stringify(seed));
        localStorage.setItem('duel:quest:nameless:v1', '{"done":1}');
        localStorage.setItem('duel:quest:ppos:v1', JSON.stringify({ 500: { x: 6, y: 20 } }));
    }
    localStorage.setItem('duel:quest:mute:v1', '1');
}, SEED);
await p.goto('http://localhost:3043/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 }); await wait(2500);
const keys = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'];
for (let i = 0; i < 160; i++) {
    if (await p.$('[data-hunt=choose]')) break;
    await p.keyboard.press(keys[Math.floor(i / 3) % 4]); await wait(240);
}
await wait(900); await p.screenshot({ path: out + '/voice-1choose.jpg', type: 'jpeg', quality: 70 });
const lines = [];
const lineNow = () => p.$eval('[data-hunt-line]', x => x.textContent).catch(() => '(無し)');
for (let t = 0; t < 3; t++) {
    if (!(await p.$('[data-hunt=choose]'))) break;
    const seats = await p.$$('[data-hunt-seat]:not([disabled])'); await seats[t % seats.length].click(); await wait(700);
    lines.push(await lineNow());
    if (t === 0) await p.screenshot({ path: out + '/voice-2ask.jpg', type: 'jpeg', quality: 70 });
    await p.click(t === 1 ? '[data-sk-choice=wrong]' : '[data-sk-choice=right]'); await wait(380);
    if (t === 0) await p.screenshot({ path: out + '/voice-3shout.jpg', type: 'jpeg', quality: 70 });
    await wait(700); lines.push(await lineNow());
    if (t === 1) await p.screenshot({ path: out + '/voice-4miss.jpg', type: 'jpeg', quality: 70 });
    await wait(2600);
}
console.log(lines.join(' / ')); await b.close();
