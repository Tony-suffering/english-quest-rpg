// 撮影用: 毎日のおかえり画面を出さない(きょうの分を受け取り済みにする)。 node --import ./scripts/_nookaeri.mjs scripts/duel-forest-play.mjs ...
import puppeteer from 'puppeteer';
const launch = puppeteer.launch.bind(puppeteer);
puppeteer.launch = async (...a) => { const b = await launch(...a), np = b.newPage.bind(b); b.newPage = async (...x) => { const p = await np(...x); await p.evaluateOnNewDocument(() => {
    const K = 'duel:okaeri:v1', seed = () => { try { const d = Math.floor((Date.now() + 9 * 3600e3) / 864e5); const s = JSON.parse(localStorage.getItem(K) || 'null'); if (!s || s.day < d) localStorage.setItem(K, JSON.stringify({ day: d, streak: 1, best: 1, total: 1, snap: { toeic: null, words: 0, dex: 3 } })); } catch { } };
    seed(); const c = Storage.prototype.clear; Storage.prototype.clear = function () { c.call(this); seed(); }; const r = Storage.prototype.removeItem; Storage.prototype.removeItem = function (k) { if (k !== K) r.call(this, k); };
    setInterval(() => document.querySelector('[data-okaeri-go]')?.click(), 300);
}); return p; }; return b; };
