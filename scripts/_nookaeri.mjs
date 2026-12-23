// 撮影用: 毎日のおかえり画面を出さない(きょうの分を受け取り済みにする)。 node --import ./scripts/_nookaeri.mjs scripts/duel-forest-play.mjs ...
// 検査は browser.createBrowserContext() の newPage を使う物が多いので、そっちも包む
import puppeteer from 'puppeteer';
const seed = p => p.evaluateOnNewDocument(() => {
    const K = 'duel:okaeri:v1', put = () => { try { const d = Math.floor((Date.now() + 9 * 3600e3) / 864e5); const s = JSON.parse(localStorage.getItem(K) || 'null'); if (!s || s.day < d) localStorage.setItem(K, JSON.stringify({ day: d, streak: 1, best: 1, total: 1, snap: { toeic: null, words: 0, dex: 3 } })); } catch { } };
    put(); const c = Storage.prototype.clear; Storage.prototype.clear = function () { c.call(this); put(); };
});
const wrap = o => { const np = o.newPage.bind(o); o.newPage = async (...x) => { const p = await np(...x); await seed(p); return p; }; return o; };
const launch = puppeteer.launch.bind(puppeteer);
puppeteer.launch = async (...a) => { const b = wrap(await launch(...a)), cc = b.createBrowserContext.bind(b); b.createBrowserContext = async (...x) => wrap(await cc(...x)); return b; };
