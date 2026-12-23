// 初めて開いた瞬間の画面をコマ送りで撮る(一瞬だけ変な物が映らないか)。
//   node scripts/duel-open-frames.mjs <url> <出力フォルダ> [秒]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const [url, out, secs = '6'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }), p = await b.newPage(); await p.setViewport({ width: 412, height: 924, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => localStorage.setItem('duel:quest:mute:v1', '1'));
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160))); p.on('console', m => m.type() === 'error' && errs.push('log ' + m.text().slice(0, 160)));
const c = await p.createCDPSession(); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: 1.2e6, uploadThroughput: 5e5 });
let n = 0, last = ''; const t0 = Date.now(); c.on('Page.screencastFrame', f => { c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }); if (f.data !== last) { last = f.data; fs.writeFileSync(`${out}/${String(n++).padStart(3, '0')}-${Date.now() - t0}.jpg`, Buffer.from(f.data, 'base64')); } });
await c.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 206, maxHeight: 462, everyNthFrame: 1 });
p.goto(url, { waitUntil: 'load', timeout: 60000 }).catch(() => { }); await new Promise(r => setTimeout(r, +secs * 1000));
console.log(n, 'コマ', p.url(), errs.slice(0, 5)); await b.close();
