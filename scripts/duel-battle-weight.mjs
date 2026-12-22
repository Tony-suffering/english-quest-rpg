#!/usr/bin/env node
// 戦いに入るときに読み込む絵・音・3D の重さを測る(開発室 craft-04.3、2026-12-09)。
// 裏の Chrome で旅を開き(キャッシュなし)、野原に着いてから __fight で戦いを始め、その間に届いたファイルを数える。
// 本番の保存の指定(cache-control)も同じファイルで確かめる(Cloudflare の後ろに Vercel があり、指定が無いと毎回確認に行く)。
//
//   (dev サーバーを起こしてから) node scripts/duel-battle-weight.mjs [--base http://localhost:3033] [--prod https://www.toniolab.com]
//   → src/data/duel-battle-weight.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3033'), PROD = arg('--prod', 'https://www.toniolab.com');
const SEED = { el: 'grass', start: 600, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro'], mxp: { m001: 400, m010: 120, m063: 60 } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const kindOf = u => /\.(webp|png|jpe?g|gif|avif|svg)(\?|$)/i.test(u) ? '絵' : /\.(mp3|ogg|wav|m4a)(\?|$)/i.test(u) ? '音' : /\.(glb|gltf)(\?|$)/i.test(u) ? '3D' : /\.(json)(\?|$)/i.test(u) ? 'データ' : /\.(js|css)(\?|$)/i.test(u) || /_next\//.test(u) ? 'コード' : 'ほか';

const CASES = [['野生(草むら)', "window.__meet('m063')", 9000], ['ジム(森)', "window.__fight('m021', 'gym', 500)", 9000]];
const browser = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] });
const out = { made: new Date().toISOString().slice(0, 10), base: BASE, view: '390x844', cases: [] };
for (const [name, call, ms] of CASES) {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.setCacheEnabled(false);
    await page.evaluateOnNewDocument(seed => { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:mute:v1', '1'); }, SEED);
    const cdp = await page.createCDPSession(); await cdp.send('Network.enable');
    let rec = null; const urls = new Map();
    cdp.on('Network.responseReceived', e => { if (rec) urls.set(e.requestId, { url: e.response.url, status: e.response.status }); });
    cdp.on('Network.loadingFinished', e => { if (rec && urls.has(e.requestId)) urls.get(e.requestId).bytes = e.encodedDataLength; });
    await page.goto(BASE + '/word-duel/quest', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await wait(9000);
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /野原へ出る|つづきから|はじめる/.test(x.textContent || '')); b?.click(); });
    await wait(5000);
    rec = Date.now();
    await page.evaluate(call);
    await wait(ms);
    const files = [...urls.values()].filter(x => x.bytes != null).map(x => ({ path: new URL(x.url).pathname, kind: kindOf(x.url), kb: +(x.bytes / 1024).toFixed(1), status: x.status }));
    const sum = {}; for (const f of files) { sum[f.kind] = sum[f.kind] || { n: 0, kb: 0 }; sum[f.kind].n++; sum[f.kind].kb = +(sum[f.kind].kb + f.kb).toFixed(1); }
    out.cases.push({ name, files: files.sort((a, b) => b.kb - a.kb), sum, totalKb: +files.reduce((a, f) => a + f.kb, 0).toFixed(1) });
    console.log(name, '合計', out.cases.at(-1).totalKb, 'KB', JSON.stringify(sum));
    await page.close();
}
await browser.close();
// 本番の保存の指定(絵・音・3D だけ)
const paths = [...new Set(out.cases.flatMap(c => c.files.filter(f => ['絵', '音', '3D'].includes(f.kind)).map(f => f.path)))];
out.prod = [];
for (const p of paths) {
    try {
        const r = await fetch(PROD + p, { method: 'HEAD' });
        out.prod.push({ path: p, status: r.status, cache: r.headers.get('cache-control') || '', cf: r.headers.get('cf-cache-status') || '', vercel: r.headers.get('x-vercel-cache') || '' });
    } catch (e) { out.prod.push({ path: p, error: String(e) }); }
}
const noStore = out.prod.filter(x => !/max-age=[1-9]/.test(x.cache));
console.log('本番の保存の指定が無い/0', noStore.length, '/', out.prod.length, noStore.slice(0, 5).map(x => `${x.path} [${x.cache}]`).join(' '));
fs.writeFileSync(path.join(ROOT, 'src/data/duel-battle-weight.json'), JSON.stringify(out, null, 1) + '\n');
