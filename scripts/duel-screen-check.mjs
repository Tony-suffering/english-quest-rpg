// 画面の検査(本番に出す前の関門)。2026-12-09 本人「PC画面だと見切れてる。100人いるんだから誰かしら気づかないと」
// 裏で Chrome を開き、決まった5つの大きさで主な場面を開いて撮る。押せる物・文字が画面の外に出ていないか(__fit)を数える
// 使い方: (dev サーバーを 3027 で起こしてから) node scripts/duel-screen-check.mjs [--base http://localhost:3027] [--out <置き場。既定は一時フォルダ>]
// 出力: <out>/<場面>-<幅>x<高さ>.png と <out>/report.json。はみ出しが1つでもあれば終了コード1
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
// --fever: 確変中(画面のふちが金・上に 確変中 あとN)の重なりを見る
const FEVER = process.argv.includes('--fever');
const BASE = arg('--base', 'http://localhost:3027'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-screens'));
const ONLY = arg('--only', '');   // 例: --only field,book で場面をしぼる
const SIZES = [[360, 640], [390, 844], [1008, 548], [1366, 657], [1920, 950]];
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro'], mxp: { m001: 400, m010: 120, m063: 80 }, day: 0, full: true, lvl: 500 };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
// 場面: 名前と、開き方(ページの中で走らせる)
const SCENES = [
    ['field', async () => {}],
    ['team-sheet', async () => { document.querySelector('[data-dock-btn=team]')?.click(); }],
    ['wild-fight', async () => { window.__fight('m063', 'wild', 500); await new Promise(r => setTimeout(r, 8000)); }],
    ['wild-ask', async () => { window.__fight('m063', 'wild', 500); await new Promise(r => setTimeout(r, 8000)); document.querySelector('[data-bt-move]')?.click(); }],
    ['gym-ask', async () => { window.__fight('m030', 'gym', 500); await new Promise(r => setTimeout(r, 8000)); document.querySelector('[data-bt-move]')?.click(); }],
    ['badge-trial', async () => { window.__exam(500); }],
    ['catch', async () => { window.__catch('m010'); }],
    ['badge-get', async () => { window.__badge(500); await new Promise(r => setTimeout(r, 2500)); }],
    // 単語帳(12/9 本体になった)。開いた所と、2枚めくった所
    ['book', async () => { document.querySelector('[data-book-open]')?.click(); }],
    ['book-flip', async () => { document.querySelector('[data-book-open]')?.click(); await new Promise(r => setTimeout(r, 1500)); for (let i = 0; i < 2; i++) { [...document.querySelectorAll('button')].find(b => /知ってる/.test(b.textContent || ''))?.click(); await new Promise(r => setTimeout(r, 1200)); } }],
];
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const report = [];
const page = await browser.newPage();
for (const [w, h] of SIZES) {
    for (const [name, open] of SCENES.filter(([n]) => !ONLY || ONLY.split(',').includes(n))) {
        await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 768 });
        if (!page.__seeded) { page.__seeded = 1; await page.evaluateOnNewDocument((seed, fever) => { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:mute:v1', '1'); if (fever) localStorage.setItem('duel:pachi:v1', JSON.stringify({ pity: 0, fever: 3, jack: 1, spins: 1 })); window.open = () => null; }, SEED, FEVER); }
        try {
            await page.goto(BASE + '/word-duel/quest', { waitUntil: 'networkidle2', timeout: 90000 });
            await wait(4000);
            // 題の画面なら先へ
            await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから|はじめる/.test(x.textContent || '')); b?.click(); });
            await wait(2500);
            await page.evaluate(open);
            await wait(2200);
            const fit = await page.evaluate(() => window.__fit ? window.__fit() : { out: ['__fit が無い'] });
            // 野原: 下の4つのボタンがスクロールせずに見えるか(__fit は中のスクロールで届く物を数えない。12/9 単語帳の札が増えて 360x640〜390x800 で下が切れていた)
            if (name === 'field') { const low = await page.evaluate(() => { const d = [...document.querySelectorAll('[data-dock-btn]')].map(x => x.getBoundingClientRect().bottom); return d.length ? Math.max(...d) - innerHeight : 0; }); if (low > 1) fit.out.push(`下のボタンが画面の下 ${Math.round(low)}px 外`); }
            await page.screenshot({ path: `${OUT}/${name}-${w}x${h}.png` });
            report.push({ name, size: `${w}x${h}`, out: fit.out });
            console.log(name, `${w}x${h}`, fit.out.length ? fit.out.join(' / ') : 'ok');
        } catch (e) { report.push({ name, size: `${w}x${h}`, out: ['開けなかった: ' + e.message.slice(0, 80)] }); console.log(name, w, 'ERR', e.message.slice(0, 80)); }
    }
}
await browser.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
const bad = report.filter(r => r.out.length);
console.log(`場面 ${report.length} ・ だめ ${bad.length}`);
process.exit(bad.length ? 1 : 0);
