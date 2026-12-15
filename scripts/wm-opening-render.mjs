// WORD MONSTERS 主題歌の映像を 1コマずつ描いて mp4 にする。絵の中身は comp.js(iwasaki 側 claudedocs/wm-opening)。
//   node scripts/wm-opening-render.mjs --out C:/.../wm-opening.mp4 [--from 0 --to 93.02] [--scale 1.3333] [--stills 1,5,12.5 --dir C:/.../stills]
//   --stills を付けると その秒のコマだけ jpg で書く(歌は付けない)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { spawn } from 'node:child_process'; import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const WORK = arg('--work', 'C:/Users/thaat/Desktop/iwasaki-naisou-website/claudedocs/wm-opening');
const COMP = arg('--comp', 'C:/Users/thaat/Desktop/iwasaki-naisou-website/.claude/worktrees/word-monsters-dev-6c9e6e/claudedocs/wm-opening/comp.js');
const SONG = arg('--song', `${WORK}/song/take5.mp3`), OUT = arg('--out', `${WORK}/wm-opening.mp4`);
const FPS = 24, from = Number(arg('--from', 0)), to = Number(arg('--to', 93.02)), SC = Number(arg('--scale', 1.33334));
const stills = arg('--stills', '').split(',').filter(Boolean).map(Number), SDIR = arg('--dir', `${WORK}/stills`);
const PUB = path.resolve('public');
const dex = JSON.parse(fs.readFileSync('src/data/monster-dex-lite.json', 'utf8'));
const MONS = dex.mons.map(m => ({ no: m.no, id: m.id, type: m.type, name: m.name, rarity: m.rarity, stage: m.stage, stages: m.stages, src: '/pub' + (m.art || `/monster/${m.id}.webp`) }));
// 名のりの23体: 伝説・幻・めずらしい子、足りない分は 属性ごとの 最後の姿
const feat = MONS.filter(m => ['rare', 'legend', 'myth'].includes(m.rarity));
for (const m of MONS) { if (feat.length >= 23) break; if (m.stage === m.stages && m.stages > 1 && !feat.includes(m) && m.rarity !== 'partner' && !feat.some(f => f.type === m.type && f.rarity === 'uncommon')) feat.push(m); }
feat.sort((a, b) => a.no - b.no);
// 原画: picks.json があれば その版、無ければ a
const picks = fs.existsSync(`${WORK}/picks.json`) ? JSON.parse(fs.readFileSync(`${WORK}/picks.json`, 'utf8')) : {};
const ASSETS = {};
for (let i = 1; i <= 14; i++) { const k = `k${String(i).padStart(2, '0')}`; ASSETS[k] = `/work/key/${k}-${picks[k] || 'a'}.png`; }
for (const k of ['cut-fire', 'cut-water', 'cut-grass', 'cut-m003', 'cut-m006', 'cut-m009']) ASSETS[k] = `/pub/duel/first/${k}.webp`;
// 動くカット: <work>/clips/<名前>/f_0001.jpg ...
const CLIPS = {}; if (fs.existsSync(`${WORK}/clips`)) for (const d of fs.readdirSync(`${WORK}/clips`)) { const p = `${WORK}/clips/${d}`; if (fs.statSync(p).isDirectory()) { const n = fs.readdirSync(p).filter(f => /^f_\d+\.jpg$/.test(f)).length; if (n) CLIPS[d] = n; } }
console.log('動くカット', Object.keys(CLIPS).length, Object.entries(CLIPS).map(([k, n]) => `${k}:${n}`).join(' '), '| 名のり', feat.length);

const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.js': 'text/javascript' };
const srv = http.createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/') { s.setHeader('content-type', 'text/html'); return s.end(`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><canvas id="c" width="${Math.round(1920 * SC)}" height="${Math.round(1080 * SC)}"></canvas><script>window.SC=${SC};window.ASSETS=${JSON.stringify(ASSETS)};window.MONS=${JSON.stringify(MONS)};window.CLIPS=${JSON.stringify(CLIPS)};window.CLIPDIR='/work/clips';const ids=${JSON.stringify(feat.map(m => m.id))};window.FEATURE=ids.map(i=>window.MONS.find(m=>m.id===i));</script><script src="/comp.js"></script>`); }
    const f = u === '/comp.js' ? COMP : u.startsWith('/pub/') ? path.join(PUB, u.slice(5)) : u.startsWith('/work/') ? path.join(WORK, u.slice(6)) : '';
    if (!f || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
    s.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(s);
});
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--force-color-profile=srgb'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') console.log('console', m.text().slice(0, 200)); });
await p.goto(`http://localhost:${port}/`); await p.waitForFunction('window.READY === true');
await p.evaluate(async () => { await document.fonts.load('900 100px "Noto Serif JP"', '言葉'); await Promise.all(window.MONS.map(m => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = m.src; }))); });
const frame = async t => Buffer.from((await p.evaluate(async t => { await window.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, t)).split(',')[1], 'base64');

if (stills.length) {
    fs.mkdirSync(SDIR, { recursive: true });
    for (const t of stills) { fs.writeFileSync(`${SDIR}/s_${t.toFixed(2).padStart(6, '0')}.jpg`, await frame(t)); }
    console.log('コマ', stills.length, SDIR);
} else {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-ss', String(from), '-t', String(to - from), '-i', SONG, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n0 = Math.round(from * FPS), n1 = Math.round(to * FPS), t0 = Date.now();
    for (let n = n0; n < n1; n++) { const buf = await frame(n / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if ((n - n0) % 240 === 0) console.log(`${n - n0}/${n1 - n0} コマ ${((Date.now() - t0) / 1000).toFixed(0)}秒`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('書いた', OUT);
}
await b.close(); srv.close();
