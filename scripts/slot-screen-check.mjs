// スロットの試し打ち(/word-duel/admin/slot)を、裏の Chrome(390x780)で開いて、演出を1つずつコマ撮りする。
// 使い方: (dev サーバーを起こしてから) node scripts/slot-screen-check.mjs --base http://localhost:3032 [--only reach,super] [--out <置き場>] [--size mini] [--who tonio] [--reel card|monster]
// 出力: <out>/<演出>.png(コマを横に並べた1枚)と report.json(コンソールのエラー・リールの描画の間隔)。
// 音は止める。GET 以外の通信は止める(本番の D1 に何も送らない)。CPU は 4倍遅くして 60fps を見る。
import fs from 'fs'; import os from 'os'; import path from 'path'; import puppeteer from 'puppeteer'; import sharp from 'sharp';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3032'), OUT = arg('--out', path.join(os.tmpdir(), 'slot-screens')), ONLY = arg('--only', ''), SIZE = arg('--size', 'full'), WHO = arg('--who', 'duel'), REEL = arg('--reel', 'classic');
const wait = ms => new Promise(r => setTimeout(r, ms));
// [名前, 押すボタンの文字(null = 台のまわすボタン), コマを撮る時刻(ms), 先に「外れ」を選ぶか]
const S = [
    ['quiet', null, [120, 420, 760, 1100, 1500, 1900]],
    ['lever-heavy', 'レバー 重い', [60, 200, 600, 1200]],
    ['pre', '先告知(確定)', [80, 400, 1400, 2200, 3200]],
    ['post', '後告知だけ(確定)', [900, 1700, 1900, 2300, 3000]],
    ['freeze', 'フリーズ(RUSH 確定)', [200, 1200, 1900, 2800, 3600, 4200, 5200, 6400, 8000, 9500]],
    ['cut-white', 'カットイン 白', [250, 400, 600, 900, 1300], true],
    ['cut-blue', 'カットイン 青', [400, 600], true],
    ['cut-green', 'カットイン 緑', [400, 600], true],
    ['cut-red', 'カットイン 赤', [300, 450, 700, 1100, 1400], true],
    ['cut-gold', 'カットイン 金(確定)', [300, 450, 700, 1100]],
    ['cut-rainbow', 'カットイン 虹(RUSH 確定)', [300, 450, 700, 1100, 1500]],
    ['stop-high', '第1停止 高い音', [500, 600, 700, 1000], true],
    ['giji2', '擬似連 2回', [900, 1500, 1800, 2400, 3200, 3600, 4200, 5200, 6400], true],
    ['giji3', '擬似連 3回(確定)', [1500, 3300, 5100, 6000, 7200, 8400, 9600]],
    ['reach-miss', 'リーチ', [900, 1300, 1900, 2500, 3100, 3700, 4300], true],
    ['reach-hit', 'リーチ', [900, 1900, 2900, 3500, 3900, 4300, 5000, 5800]],
    ['btn-push', 'ボタン PUSH', [2400, 3000, 4000, 5000, 5400, 6000], true],
    ['btn-hold', 'ボタン 長押し', [2600, 3400], true],
    ['btn-mash', 'ボタン 連打', [2600, 3400], true],
    ['super-miss', 'スーパーリーチ', [1000, 1500, 2200, 2700, 3200, 3700, 4300, 5000, 5800, 6600, 7400], true],
    ['super-hit', 'スーパーリーチ', [1500, 2700, 3700, 4700, 5400, 5900, 6300, 6800, 7500, 8500]],
    ['yaku', '役物が落ちる', [3200, 3500, 3700, 3900, 4300, 5000, 6000, 7000]],
    ['revive', '復活(確定)', [3600, 4300, 5000, 5500, 6000, 6500, 7000, 7800]],
    ['all', '全部のせ(当たり)', [300, 1500, 3000, 5000, 7000, 9000, 11000, 12500, 14000, 15500, 17000]],
    ['zencho-real', '前兆を始める(本物)', [300, 1500]],
    ['hold-red', '保留 赤', [150, 500, 1500]],
    ['hold-rainbow', '保留 虹', [150, 500]],
    ['stage-dusk', 'ステージ 夕', [200, 700, 1300]],
    ['stage-night', 'ステージ 夜', [200, 700, 1300]],
    ['crack2', 'ひび 2', [200, 900]],
    ['crack3', 'ひび 割れる', [100, 300, 900]],
    ['bell', 'ベル', [1300, 1500, 1700]],
    ['cherry', 'チェリー', [1400, 1600]],
    ['chance', 'チャンス目', [1300, 1500, 1800]],
    ['cz-in', 'CZ に入る', [1300, 1600, 2000, 2600, 3200]],
    ['cz-win', 'CZ で当てる(RUSH 突入)', [3000, 5000, 6500, 7000, 7600, 8200, 9000, 10000]],
    ['cz-end', 'CZ を外して終わる', [1500, 2200]],
    ['bonus', 'BONUS', [5500, 7500, 8000, 8300, 8800, 9600, 10500]],
    ['big', 'BIG BONUS', [400, 2600, 3200, 3600, 4200, 5200, 6200]],
    ['bonus-rush', 'BONUS 終わり → RUSH', [1900, 3000, 4400, 5000, 5600, 6200, 7000, 8000, 9000]],
    ['bonus-end', 'BONUS 終わり → 通常', [2600, 3400, 4200, 5000, 6000]],
    ['rush-game', 'RUSH の1ゲーム', [200, 500, 800, 1100]],
    ['add10', '上乗せ +10', [1600, 2200, 2800, 3200, 3600, 4000, 4600]],
    ['add30', '上乗せ +30', [2200, 2800, 3200, 3600, 4000, 4600, 5200]],
    ['add100', '上乗せ +100', [2600, 3200, 3600, 4000, 4400, 4800, 5400, 6000]],
    ['fever', 'FEVER に入る', [1600, 2400, 3200, 3800, 4400, 5000, 5800]],
    ['fever-game', null, [300, 700, 1000, 1500]],
    ['rush-cont', 'RUSH 継続', [2400, 3000, 3500, 4000, 4500, 5000, 5600, 6400]],
    ['rush-end', 'RUSH 終わり', [2500, 3200, 3800, 4400, 5000, 5600, 6400, 7400]],
    ['after-game', null, [300, 1200, 1800]],
    ['back', '引き戻し', [1500, 4500, 6000, 6600, 7400, 8400]],
];
fs.mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errors.push('pageerror: ' + String(e).slice(0, 300)));
await page.setRequestInterception(true);
page.on('request', r => { if (r.method() !== 'GET') { errors.push('止めた通信: ' + r.method() + ' ' + r.url()); r.abort(); } else r.continue(); });
await page.setViewport({ width: 390, height: 780, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument(() => { localStorage.setItem('slot:v1:sound', JSON.stringify({ vol: .7, mute: true, vib: false })); localStorage.removeItem('slot:v1:admin-slot'); });
await page.goto(BASE + '/word-duel/admin/slot', { waitUntil: 'networkidle2', timeout: 120000 });
await wait(2500);
const click = async text => page.evaluate(t => { const all = [...document.querySelectorAll('button')]; const b = all.find(x => (x.textContent || '').trim() === t) || all.find(x => (x.textContent || '').trim().startsWith(t)); if (!b) return false; b.click(); return true; }, text);
if (SIZE === 'mini') await click('小さい台');
if (WHO === 'tonio') await click('英語魂');
if (REEL === 'card') { await click('カード990枚'); await wait(3500); }
if (REEL === 'monster') { await click('モンスター'); await wait(3500); }
await click('台だけ表示');
await wait(1500);
const idle = async () => { for (let i = 0; i < 200; i++) { const busy = await page.evaluate(() => /とめる|PUSH/.test(document.querySelector('.sx-big b')?.textContent || '') || !!window.__slotBusy?.()); if (!busy) return; await wait(150); } };
const cdp = await page.createCDPSession();
// 画面の動きを流しっぱなしで受けて、あとから欲しい時刻のコマを拾う(1枚ずつ撮ると遅くて間に合わない)
let cast = [];
cdp.on('Page.screencastFrame', f => { cast.push({ data: f.data, at: Date.now() }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1 });
const report = { errors, scenes: [], fps: null };
const list = S.filter(([n]) => !ONLY || ONLY.split(',').includes(n));
for (const [name, text, times, miss] of list) {
    await idle(); await wait(300);
    await click(miss ? '外れ' : '当たり');
    await wait(60);
    const t0 = Date.now();
    const ok = text ? await click(text) : await page.evaluate(() => { const b = document.querySelector('.sx-big'); if (!b) return false; b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); return true; });
    cast = [];
    await wait(times[times.length - 1] + 250);
    const got = cast.slice();
    const shots = times.map(t => { let best = got[0]; for (const f of got) if (f.at - t0 <= t) best = f; return best ? { buf: Buffer.from(best.data, 'base64'), at: best.at - t0 } : null; }).filter(Boolean);
    await idle();
    const w = 390, h = 780;
    const comps = await Promise.all(shots.map(async (s, i) => ({ input: await sharp(s.buf).resize(w, h).png().toBuffer(), left: i * (w + 6), top: 0 })));
    await sharp({ create: { width: shots.length * (w + 6), height: h, channels: 3, background: '#444' } }).composite(comps).png().toFile(path.join(OUT, `${name}.png`));
    report.scenes.push({ name, ok, at: shots.map(s => s.at) });
    console.log(ok ? 'OK ' : 'NG ', name, shots.map(s => s.at).join(' '));
}
// 60fps の確かめ: CPU を 4倍遅くして、通常のゲームを 12 回まわし、リールの描画の間隔を集める
if (!ONLY || ONLY.includes('fps')) {
    await idle(); await click('最初からにする'); await wait(400);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const all = [];
    for (let i = 0; i < 12; i++) {
        await idle();
        await page.evaluate(() => { const b = document.querySelector('.sx-big'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
        await wait(700);
    }
    await idle();
    const f = await page.evaluate(() => window.__slotFrames?.() || []);
    const a = f.filter(x => x > 0 && x < 500).slice(5);
    a.sort((x, y) => x - y);
    report.fps = { n: a.length, avgMs: a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), p95: a[Math.floor(a.length * .95)], worst: a[a.length - 1], over20ms: a.filter(x => x > 20).length };
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log('fps', JSON.stringify(report.fps));
}
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log('エラー', errors.length, errors.slice(0, 5).join('\n'));
console.log('置き場', OUT);
await browser.close();
