// 最初の90秒(/word-duel/first の Rush)を 新しい人として通す。
//   node scripts/duel-rush-play.mjs [--el fire] [--w 390 --h 844] [--skip] [--out dir] [--base http://localhost:3061]
import fs from 'node:fs';
import puppeteer from 'puppeteer';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const el = arg('--el', 'fire'), out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844), skip = process.argv.includes('--skip');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: 'shell', args: ['--mute-audio'] }), p = await b.newPage();
await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700 });
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
await p.evaluateOnNewDocument(() => localStorage.setItem('duel:quest:mute:v1', '1'));
const shot = async n => { if (out) await p.screenshot({ path: `${out}/${W}-${el}-${n}.jpg`, type: 'jpeg', quality: 72 }); };
await p.goto(`${base}/word-duel/first`, { waitUntil: 'networkidle2', timeout: 120000 }); await wait(1400); await shot('00tale'); await wait(1800); await shot('01tale');
await p.click('[data-rush-tale]'); await wait(900); await shot('02pick'); await p.click(`[data-rush-pick=${el}]`); const t0 = Date.now(); let miss = false;
if (skip) { await wait(600); await p.click('[data-rush-skip]'); }
const seen = new Set(); let n = 0, last = '';
while (Date.now() - t0 < 100000) {
    const s = await p.evaluate(() => { const d = x => document.querySelector(x); return { end: !!d('[data-rush-end]'), q: d('[data-rush-q]')?.dataset.rushQ, card: d('[data-rush-card]')?.dataset.rushCard, evo: d('[data-rush-evo]')?.dataset.rushEvo, call: !!d('[data-rush-call]'), blank: !!d('[data-rush-blank]'), hp: d('[data-rush-hp]')?.dataset.rushHp, lv: d('[data-rush-lv]')?.dataset.rushLv, combo: d('[data-rush-combo]')?.dataset.rushCombo, on: !!d('[data-rush-choice]:not([disabled])') }; });
    if (s.end) break;
    for (const k of ['card', 'evo', 'call', 'blank', 'combo']) { const id = s[k] && `${k}${s[k] === true ? '' : s[k]}`; if (id && !seen.has(id)) { seen.add(id); console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${id} Lv${s.lv}`); await wait(k === 'evo' ? 700 : k === 'blank' ? 2600 : 330); if (k !== 'combo' || s[k] === '4') await shot(id); } }
    if (s.call && !skip) { await wait(300); await p.click('[data-rush-call]'); continue; }
    if (s.on && s.q !== last && !skip) { n++; await wait(650); if (n <= 2 || n === 7) await shot(`q${n}`); if (n === 5 && !miss) { miss = true; await p.click('[data-rush-choice=wrong]'); await wait(300); await shot('miss'); } else { last = s.q; await p.click('[data-rush-choice=right]'); if (n === 1 || n === 8) { await wait(320); await shot(`hit${n}`); } } }
    await wait(70);
}
const secs = (Date.now() - t0) / 1000; await wait(2600); await shot('90end');
ok(await p.$('[data-rush-end]'), `終わりまで ${secs.toFixed(0)}秒`); ok(secs < 90, '90秒かからない');
const s = await p.evaluate(() => ({ save: JSON.parse(localStorage.getItem('duel:quest:v1') || 'null'), st: Object.keys(JSON.parse(localStorage.getItem('duel:quest:stars:v1') || '{}')).length, fit: document.querySelector('[data-rush-go]')?.getBoundingClientRect().bottom }));
ok(s.save?.party?.length === 4 && /m00[258]/.test(s.save.party[0]), `隊 ${s.save?.party}`); ok(skip ? s.save.ok.length === 0 : s.save.ok.length === 11 && s.st === 11, `言葉 ${s.save?.ok?.length} 星 ${s.st}`); ok(s.fit <= H, `旅に出るボタンが見える ${s.fit}/${H}`);
for (const id of ['cardm010', 'cardm013', 'cardm016', 'call', 'evo1', 'evo2', 'blank']) if (!skip || id !== 'call') ok(seen.has(id), id);
await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 120000 }), p.click('[data-rush-go]')]); await wait(7000); await shot('91field');
const f = await p.evaluate(() => ({ talk: document.querySelector('[data-talk]')?.dataset.talk, wl: !!document.querySelector('[data-wlv-up]') })); ok(f.talk === 'first_500', `森に着くと ホサクの話 ${f.talk}`);
for (let i = 0; i < 40 && await p.$('[data-talk]'); i++) { await p.evaluate(() => document.querySelector('[data-talk]')?.click()); await wait(120); } await wait(1500); await shot('92field');
ok(!errs.length, `画面のエラー ${errs.length} ${errs[0] || ''}`); console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
