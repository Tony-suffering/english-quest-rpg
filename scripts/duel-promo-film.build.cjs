// duel-rail-play.mjs(1本道の通し検査)から 録画つきの版(duel-promo-film.mjs)を作る。検査が変わったら これを回し直す
//   node scripts/duel-promo-film.build.cjs && node scripts/duel-promo-film.mjs --base https://www.toniolab.com --film out.mp4 [--el fire] [--line 900] [--until rail_takibi-2] [--dsf 2.77]
// 細かさは --force-device-scale-factor で決まる(setViewport の deviceScaleFactor では 390px 幅のまま)。
// puppeteer の screencast は 録りながら VP9 に圧縮するので この大きさでは追いつかない。CDP の画面の流れ(JPEG)を 25コマ/秒にそろえて ffmpeg(x264 ultrafast)へ流す
const fs = require('fs');
let s = fs.readFileSync('scripts/duel-rail-play.mjs', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a.slice(0, 50)); s = s.replace(a, b); };
rep("import puppeteer from 'puppeteer';", "import puppeteer from 'puppeteer';\nimport { spawn } from 'node:child_process';");
rep("'--ignore-gpu-blocklist'] })", "'--ignore-gpu-blocklist', '--force-device-scale-factor=' + arg('--dsf', '2.77')] })");
rep("await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });",
    `await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700, deviceScaleFactor: 0 });
const FF = spawn(arg('--ffmpeg', 'ffmpeg'), ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '25', '-i', '-', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '15', '-pix_fmt', 'yuv420p', arg('--film', 'film.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
const CDP = await p.createCDPSession(), UNTIL = arg('--until', ''); let f0 = 0, wrote = 0, lastBuf = null;
CDP.on('Page.screencastFrame', f => { CDP.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }); const t = f.metadata.timestamp; if (!f0) f0 = t; const want = Math.floor((t - f0) * 25); while (lastBuf && wrote < want) { FF.stdin.write(lastBuf); wrote++; } lastBuf = Buffer.from(f.data, 'base64'); });
await CDP.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
const fin = async () => { await CDP.send('Page.stopScreencast').catch(() => { }); if (lastBuf) for (let i = 0; i < 25; i++) FF.stdin.write(lastBuf); FF.stdin.end(); await new Promise(r => FF.on('close', r)); console.log(\`録画おわり \${T()}秒 \${wrote}コマ\`); await b.close(); process.exit(0); };`);
rep("if (slow) await wait(1200); await p.click('[data-film-id]')", "if (UNTIL && s.film === UNTIL) await fin(); await wait(+arg('--line', 1500)); await p.click('[data-film-id]')");
rep("last = s.qk; n++; if (s.band) bands.push(+s.band); await wait(500);", "last = s.qk; n++; if (s.band) bands.push(+s.band); console.log(`${T()}s q${n} ${s.hole ? 'hole' : s.race ? 'race' : ''} v${(wrote / 25).toFixed(1)}`); await wait(900);");
rep("console.log(`${T()}s ${id} Lv${s.lv} 言葉${s.words}`);", "console.log(`${T()}s ${id} Lv${s.lv} 言葉${s.words} v${(wrote / 25).toFixed(1)}`);");
rep("await wait(3200); await shot('land'); const E = await look();", "await wait(5200); await shot('land'); await fin(); const E = await look();");
s = s.replace("slow ? 420000 : 280000", "900000");
fs.writeFileSync('scripts/duel-promo-film.mjs', s);
