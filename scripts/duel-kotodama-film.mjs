// ことだま(英語で物を直す)を 宣伝動画の大きさ(1080x2338・25コマ/秒)で録る。1つの場所 = 1つの mp4。録り方は duel-promo-film と同じ
//   node --import ./scripts/_nookaeri.mjs scripts/duel-kotodama-film.mjs --out <置き場> [--only train,mill] [--base https://www.toniolab.com]
import puppeteer from 'puppeteer';
import { readFileSync } from 'node:fs';
import { execSync, spawn } from 'node:child_process';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('--out', '.'), only = arg('--only', '').split(',').filter(Boolean), BASE = arg('--base', 'https://www.toniolab.com');
const wait = ms => new Promise(r => setTimeout(r, ms));
const SPOTS = JSON.parse(execSync('npx tsx scripts/duel-kotodama-spots.mts', { encoding: 'utf8' }).trim().split('\n').pop());
const WORDS = {}; (function f(o) { if (o && typeof o === 'object') { if (typeof o.id === 'string' && typeof o.word === 'string') WORDS[o.id] = o.word; Object.values(o).forEach(f); } })(JSON.parse(readFileSync('src/data/english/duel-words-toeic.json', 'utf8')));
const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const SEED = { el: 'fire', start: 500, ok: [], miss: [], at: Date.now(), party: ['m001', 'm010', 'm063'], land: 500, badges: [], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { m001: 100, m010: 60, m063: 40 }, day: 0, full: true, lvl: 500 };
const BAG = { day, bait: 5, rod: 1, pick: 1, items: { rope: 1 }, fish: {}, q: {}, nodes: [], door: 0, doors: 0, got: [] };
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio', '--force-device-scale-factor=2.77'] });
let bad = 0;
for (const sp of SPOTS) {
    if (only.length && !only.includes(sp.id)) continue;
    const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 0 });
    await p.evaluateOnNewDocument((seed, bag, sp, d) => {
        if (localStorage.getItem('duel:quest:v1')) return;
        const put = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        put('duel:quest:v1', seed); put('duel:quest:forest:v1', bag); if (sp.area !== 500) put('duel:quest:area:v1', String(sp.area));
        put('duel:quest:ppos:v1', { [sp.area]: sp.from }); put('duel:quest:areas:v1', [500, 501, 502, 503, 504, 505, 506]); put('duel:quest:stars:v1', { [sp.w]: [d - 1] });
        put('duel:quest:nameless:v1', '{"done":1}'); put('duel:quest:bountysaid:v1', String(d)); put('duel:quest:stargreet:v1', String(d)); put('duel:quest:mute:v1', '1');
    }, SEED, BAG, sp, day);
    let ff, f0 = 0, wrote = 0, last = null; const mark = n => console.log(`${sp.id} ${n} v${(wrote / 25).toFixed(2)}`);
    try {
        await p.goto(BASE + '/word-duel/quest', { waitUntil: 'networkidle2', timeout: 180000 }); await p.waitForSelector(`[data-find=kd_${sp.id}]`, { timeout: 20000 }); await wait(2500);
        ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '25', '-i', '-', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '15', '-pix_fmt', 'yuv420p', `${out}/kd-${sp.id}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
        const c = await p.createCDPSession();
        c.on('Page.screencastFrame', f => { c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }); const t = f.metadata.timestamp; if (!f0) f0 = t; const want = Math.floor((t - f0) * 25); while (last && wrote < want) { ff.stdin.write(last); wrote++; } last = Buffer.from(f.data, 'base64'); });
        await c.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 }); await wait(1600);
        mark('walk'); for (let i = 0; i < 3 && !(await p.$('[data-spell-game]')); i++) { await p.keyboard.press(sp.key); await wait(900); }
        await p.waitForSelector('[data-spell-game=ask]', { timeout: 5000 }); mark('ask'); await wait(2600);
        { const hit = await p.evaluate(w => { const x = [...document.querySelectorAll('[data-spell-game] button')].find(e => e.textContent.trim().toLowerCase().startsWith(w)); x?.click(); return !!x; }, WORDS[sp.w].toLowerCase()); if (!hit) throw new Error('答えの札が無い ' + sp.w); }   // 本番では正解の印が出ないので 言葉で選ぶ await p.waitForSelector('[data-smash-hold]', { timeout: 5000 }); mark('cast'); await wait(500);
        const r = await (await p.$('[data-smash-hold]')).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await wait(980); await p.mouse.up(); mark('boom');
        await p.waitForSelector('[data-spell-game=done]', { timeout: 8000 }); mark('done'); await wait(2600);
        await p.click('[data-spell-ok]'); mark('map'); await wait(2600);
        await c.send('Page.stopScreencast').catch(() => { });
        console.log(`ok ${sp.id} ${WORDS[sp.w]}`);
    } catch (e) { bad++; console.log(`NG ${sp.id} ${String(e).slice(0, 160)}`); }
    if (ff) { if (last) ff.stdin.write(last); const closed = new Promise(r => ff.on('close', r)); ff.stdin.end(); await closed; }
    await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
