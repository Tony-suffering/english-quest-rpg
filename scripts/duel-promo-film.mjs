// 最初の頁(/word-duel/first)から港町まで、1本道を新しい人として通す。
//   node scripts/duel-rail-play.mjs [--el fire] [--w 390 --h 844] [--skip] [--slow] [--from 2] [--out dir] [--base url]
//   --slow = 話を押さずに見る(自動の速さ) / --from n = n幕めの頭から(つづきから) / --to n = n幕めが終わったら止める
import fs from 'node:fs';
import puppeteer from 'puppeteer';
import { spawn } from 'node:child_process';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const el = arg('--el', 'fire'), out = arg('--out', ''), base = arg('--base', 'http://localhost:3061'), W = +arg('--w', 390), H = +arg('--h', 844), from = +arg('--from', 0), to = +arg('--to', 9), skip = process.argv.includes('--skip'), slow = process.argv.includes('--slow');
const wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
if (out) fs.mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ headless: true, args: ['--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--force-device-scale-factor=' + arg('--dsf', '2.77')] }), p = await b.newPage();
await p.setViewport({ width: W, height: H, isMobile: W < 700, hasTouch: W < 700, deviceScaleFactor: 0 });
const FF = spawn(arg('--ffmpeg', 'ffmpeg'), ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '25', '-i', '-', '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '15', '-pix_fmt', 'yuv420p', arg('--film', 'film.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
const CDP = await p.createCDPSession(), UNTIL = arg('--until', ''); let f0 = 0, wrote = 0, lastBuf = null;
CDP.on('Page.screencastFrame', f => { CDP.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => { }); const t = f.metadata.timestamp; if (!f0) f0 = t; const want = Math.floor((t - f0) * 25); while (lastBuf && wrote < want) { FF.stdin.write(lastBuf); wrote++; } lastBuf = Buffer.from(f.data, 'base64'); });
await CDP.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
const fin = async () => { await CDP.send('Page.stopScreencast').catch(() => { }); if (lastBuf) for (let i = 0; i < 25; i++) FF.stdin.write(lastBuf); FF.stdin.end(); await new Promise(r => FF.on('close', r)); console.log(`録画おわり ${T()}秒 ${wrote}コマ`); await b.close(); process.exit(0); };
b.process().on('exit', c => console.log('ブラウザが落ちた', c)); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
const team = { fire: ['m002'], water: ['m005'], grass: ['m008'] }[el].concat(['m010', 'm013', 'm016']);
await p.evaluateOnNewDocument(() => { const hide = () => { const st = document.createElement('style'); st.textContent = 'nextjs-portal{display:none!important}'; document.documentElement.appendChild(st); }; if (document.documentElement) hide(); else addEventListener('DOMContentLoaded', hide); });   // 手元の開発サーバーで録る時、左下の印を映さない
await p.evaluateOnNewDocument((from, el, team) => { localStorage.setItem('duel:quest:mute:v1', '1'); if (from && !sessionStorage.getItem('seed')) { sessionStorage.setItem('seed', '1'); localStorage.setItem('duel:quest:rail:v1', JSON.stringify({ step: from, el, team, lv: from > 2 ? 7 : 6, got: ['tw290'], miss: [], skill: 2, seen: ['tw290'] })); } }, from, el, team);
let k = 0; const shot = async n => { if (out) await p.screenshot({ path: `${out}/${W}-${el}-${String(k++).padStart(2, '0')}-${n}.jpg`, type: 'jpeg', quality: 72 }); };
const CH2 = process.argv.includes('--ch2'), YOKO = process.argv.includes('--yoko');
await p.goto(`${base}/word-duel/${YOKO ? 'yoko' : 'first'}${CH2 ? '?ch2' : ''}`, { waitUntil: 'load', timeout: 120000 }); await wait(slow ? 3300 : 1500); await shot('tale');
await p.click('[data-rush-tale]'); await wait(700); if (await p.$('[data-rush-who]')) { await wait(700); await shot('who'); await p.click('[data-rush-who-pick=f]'); await wait(700); } if (!from && !(CH2 && process.argv.includes('--only2'))) { await shot('pick'); await p.click(`[data-rush-pick=${el}]`); }
const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0); if (skip) { await wait(900); await p.click('[data-rush-skip]').catch(() => { }); }
const seen = new Set(), bands = []; let last = '', n = 0, over = '';
const look = () => p.evaluate(() => {
    const d = x => document.querySelector(x), v = x => d(x)?.dataset, W = innerWidth, H = innerHeight;
    const out = [...document.querySelectorAll('.r-choice, [data-rush-btn], [data-rush-call], [data-rush-go], [data-rush-grass], [data-rush-hole], .r-word')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < -2 || r.right > W + 2 || r.bottom > H + 2 || r.top < 0 || e.scrollWidth > e.clientWidth + 2); }).map(e => `${e.className}:${e.textContent.slice(0, 20)}`);
    return { end: !!d('[data-rush-end]'), q: v('[data-rush-q]')?.rushQ, qk: d('[data-rush-q]')?.textContent, on: !!d('.r-choice:not([disabled])'), hole: !!d('[data-rush-hole]'), band: v('[data-rush-band]')?.rushBand, film: v('[data-film-id]') && `${v('[data-film-id]').filmId}-${v('[data-film-id]').filmI}`, btn: d('[data-rush-btn]')?.textContent, grass: !!d('[data-rush-grass]'), call: !!d('[data-rush-call]'), cut: !!d('[data-rush-cut]'), smash: !!d('[data-smash=charge]'), cart: v('[data-cart]')?.cart, badge: !!d('[data-rush-badge]'), tease: !!d('[data-rush-tease]'), race: v('[data-rush-race]')?.rushRace, wup: v('[data-rush-wup]')?.rushWup, evo: v('[data-rush-evo]')?.rushEvo, blank: !!d('[data-rush-blank]'), card: v('[data-rush-card]')?.rushCard, words: v('[data-rush-words]')?.rushWords, lv: v('[data-rush-lv]')?.rushLv, out };
});
while (Date.now() - t0 < (900000)) {
    const s = await look(); if (s.end) break; if (to < 9 && await p.evaluate(() => JSON.parse(localStorage.getItem('duel:quest:rail:v1') || '{}').step) > to) { ok(!over, `はみ出し ${over}`); ok(!errs.length, `画面のエラー ${errs.length} ${errs.slice(0, 3).join(' | ')}`); console.log(`${from}〜${to}幕 ${T()}秒`); await fin(); /* --to で止める時も 動画を書き終えてから出る(書きかけだと再生できない) */ } if (s.out.length && !over) { await wait(500); const z = await look(); if (z.out.length) { over = z.out[0]; await shot('hamidashi'); } }
    for (const key of ['cart', 'badge', 'tease', 'wup', 'evo', 'blank', 'card', 'grass', 'btn']) if (s[key]) { const id = `${key}-${s[key]}`; if (!seen.has(id)) { seen.add(id); console.log(`${T()}s ${id} Lv${s.lv} 言葉${s.words} v${(wrote / 25).toFixed(1)}`); await wait(key === 'tease' ? 1300 : key === 'badge' ? 1500 : 420); await shot(key); } }
    const x2 = await p.evaluate(() => { const q = s => document.querySelector(s); if (q('[data-score-next]')) return 'score:' + q('[data-score]').dataset.score + ' から ' + q('[data-score]').dataset.scoreFrom; const k = q('.ko-root'); if (k) return 'koe:' + k.dataset.koe; if (q('[data-rush-land]') && !q('[data-rush-end]')) return 'land'; return ''; });
    if (x2.startsWith('score')) { console.log(`${T()}s 判定 ${x2}`); await wait(3200); await shot('score'); await p.click('[data-score-next]'); await wait(400); continue; }
    if (x2 === 'land') { await wait(3000); await shot('land1'); await p.click('[data-rush-go]'); await wait(500); continue; }
    if (x2.startsWith('koe')) {
        if (!seen.has(x2)) { seen.add(x2); console.log(`${T()}s ${x2}`); await wait(900); await shot(x2.replace(':', '-')); }
        const did = await p.evaluate(() => { const q = s => document.querySelector(s), pn = q('[data-koe-panel]'), e = q('[data-koe-title]') || q('[data-koe-next]') || (pn && pn.dataset.koeA === undefined && q('[data-koe-skip]')) || q('[data-koe-retry]') || q('[data-koe-open]') || (pn && q(`[data-koe-abc="${pn.dataset.koeA}"]`)) || q('[data-koe-line]') || [...document.querySelectorAll('.ko-root button')].filter(b => !b.dataset.koeSkip && !b.dataset.koeAgain).at(-1); e?.click(); return e ? Object.keys(e.dataset)[0] || 'btn' : ''; });
        if (did === 'koeAbc') { await wait(700); await shot('koe-res'); } await wait(did === 'koeOpen' ? 2500 : 260); continue;
    }
    if (s.film) { if (!seen.has(s.film)) { seen.add(s.film); if (s.film.endsWith('-0')) console.log(`${T()}s 話 ${s.film}`); await wait(700); await shot(s.film); } if (UNTIL && s.film === UNTIL) await fin(); await wait(+arg('--line', 1500)); await p.click('[data-film-id]').catch(() => { }); await wait(90); continue; }
    if (skip) await p.evaluate(() => document.querySelector('[data-rush-skip]')?.click());
    if (s.btn && !skip) { await p.click('[data-rush-btn]').catch(() => { }); await wait(500); continue; }
    if (s.grass && !skip) { await p.click('[data-rush-grass="1"]').catch(() => { }); await wait(500); continue; }
    if (s.call && !skip) { await p.click('[data-rush-call]').catch(() => { }); await wait(300); continue; }
    if (s.cut && !seen.has('cut')) { seen.add('cut'); await wait(1300); await shot('ryu'); continue; }
    if (s.smash && !skip) { const h = await p.$('[data-smash-hold]'), r = h && await h.boundingBox(); if (r) { await wait(350); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await wait(700); await shot('tame'); await wait(350); await p.mouse.up(); await wait(260); await shot('yaburu'); await wait(900); } else await wait(150); continue; }
    if (s.on && s.qk !== last && !skip) {
        last = s.qk; n++; if (s.band) bands.push(+s.band); console.log(`${T()}s q${n} ${s.hole ? 'hole' : s.race ? 'race' : ''} v${(wrote / 25).toFixed(1)}`); await wait(900); if (s.hole || s.race || n < 3) await shot(s.hole ? 'hole' : s.race ? 'race' : 'q');
        if (s.race === '1:0') { await wait(6000); await shot('late'); continue; }
        const pickIt = n === 6 || (s.hole && !seen.has('hm')) ? (s.hole && seen.add('hm'), 'wrong') : 'right';
        // 本番は 答えの印を出していない。単語表から引く
        await p.evaluate(async (want, id) => { const L = window.__L ||= await fetch('/quest/words.json').then(r => r.json()), all = Array.isArray(L) ? L : L.words, x = all.find(w => w.i === id), cs = [...document.querySelectorAll('.r-choice:not([disabled])')]; const e = document.querySelector(`[data-rush-choice=${want}]`) || (() => { const r = cs.find(c => { const t = c.textContent.trim(); return t && x && (t === x.w || x.j.replace(/[（(][^）)]*[）)]/g, '').includes(t) || x && x.j.includes(t)); }) || cs[0]; return want === 'right' ? r : cs.find(c => c !== r); })(); e?.click(); }, pickIt, s.q).catch(() => { }); await wait(160);
        if (s.hole && pickIt === 'wrong') { await wait(1300); last = ''; }   // 外すと同じ問題がもう一度出る。並びまで同じこともある
    }
    await wait(80);
}
await wait(5200); await shot('land'); await fin(); const E = await look(); ok(E.end, `港町まで ${T()}秒 言葉${E.words}`); ok(!over, `はみ出し ${over}`); if (!skip && !from) ok(Math.max(...bands) >= 800, `難しさが上がる ${bands.join(' ')}`);
const s = await p.evaluate(() => ({ save: JSON.parse(localStorage.getItem('duel:quest:v1') || 'null'), bag: JSON.parse(localStorage.getItem('duel:quest:forest:v1') || 'null'), rail: localStorage.getItem('duel:quest:rail:v1'), fit: document.querySelector('[data-rush-go]')?.getBoundingClientRect().bottom }));
if (CH2) { ok(true, `記録 land${s.save?.land} バッジ${s.save?.badges} 隊${s.save?.party} 勝ち${s.save?.beat}`); ok(!errs.length, `画面のエラー ${errs.length} ${errs.slice(0, 3).join(' | ')}`); console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0); }
ok(s.save?.land === 500 && s.save.tut === 1 && s.save.badges[0] === 500 && (from > 3 || s.save.party.length === 5), `記録 land${s.save?.land} 隊${s.save?.party} wb${s.save?.wb} 言葉${s.save?.ok?.length}`); ok(s.bag?.spells?.includes('cart'), '荷車が直っている'); ok(!s.rail, '途中の控えが消えている'); ok(s.fit <= H, `ボタン ${s.fit}/${H}`);
if (E.end) {
    // 森を自分で歩く練習: 1体つかまえる → 先頭を入れかえる → 道しるべから港へ(旅立ちの話は ここで流れる)
    const tut = () => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('duel:quest:v1') || '{}'); return { tut: s.tut, land: s.land, n: (s.party || []).length, now: document.querySelector('[data-next-line]')?.textContent?.replace(/\s+/g, ' ').slice(0, 40), talk: document.querySelector('[data-talk]')?.dataset.talk, film: !!document.querySelector('[data-film-id]') }; });
    await p.click('[data-rush-go]'); await p.waitForFunction(() => /quest/.test(location.pathname) && document.querySelector('[data-dock-btn]'), { timeout: 90000 }).catch(() => { }); await wait(2500);
    if (await p.$('[data-okaeri-go]')) { await shot('okaeri'); await p.click('[data-okaeri-go]'); await wait(900); }
    await shot('forest1'); let f = await tut(); ok(f.tut === 1 && f.land === 500 && /つかまえる/.test(f.now || ''), `森に降りる 段${f.tut} ${f.now}`);
    // 草むらへ歩いて 野生に会う(英語は とばして つかまえる)
    let caught = false, last = '';
    for (let i = 0; i < 90 && !caught; i++) {
        const st = await p.evaluate(() => { const q = s => document.querySelector(s); const pick = ['[data-okaeri-go]', '[data-hunt-take]', '[data-sk-choice=right]', '[data-last-choice=right]', '[data-last-next]', '[data-smash-skip]', '[data-hunt-seat]:not(:disabled)', '[data-paper-later]', '[data-res-next]', '[data-res-go]'].map(q).find(Boolean); if (pick) { pick.click(); return 'ui:' + (pick.getAttributeNames().find(a => a.startsWith('data-')) || ''); } const g = q('[data-goto]'); if (g && !q('[data-hunt], [data-skirmish], [data-enc], [data-talk]')) { g.click(); return 'go'; } return ''; }).catch(() => 'nav');
        await wait(st === 'go' ? 1500 : 700).catch(() => {}); if (!/quest/.test(p.url())) { ok(false, `森の途中で よそへ飛んだ ${p.url()} 直前 ${st} ${last}`); break; } last = st + ':' + await p.evaluate(() => ['[data-hunt]', '[data-skirmish]', '[data-enc]', '[data-talk]', '[data-paper]', '[data-res]', '[data-sheet]'].filter(s => document.querySelector(s)).join(',')).catch(() => '?'); const t = await tut().catch(() => ({})); if (t.tut === 2) caught = true; if (i % 8 === 4) await shot('forest-walk' + i);
    }
    // つかまえた後の画面(仲間入り・進化・紙)を 押して閉じる
    const clear = async () => { for (let i = 0; i < 40; i++) { const r = await p.evaluate(() => { const q = s => document.querySelector(s); const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight; }; if (q('[data-okaeri-go]')) { q('[data-okaeri-go]').click(); return 'o'; } if (q('[data-paper-later]')) { q('[data-paper-later]').click(); return 'p'; } const b = [...document.querySelectorAll('button')].filter(vis).find(x => /相棒のようすが|旅を つづける|つづける|野原へ もどる|もどる$|とじる|受け取る/.test(x.textContent || '') && !/X など/.test(x.textContent || '')); if (b) { b.click(); return b.textContent.slice(0, 12); } return q('[data-dock-btn=team]') && !q('[data-hunt], [data-skirmish], [data-enc], [data-talk], [data-paper], [data-evo-body]') ? 'ok' : ''; }).catch(() => 'nav'); if (r === 'ok') return true; await wait(900); } return false; };
    f = await tut(); ok(caught, `自分で1体つかまえると 次の段へ 段${f.tut} 隊${f.n}`); const cl = await clear(); await wait(800); await shot('forest2'); ok(cl, '仲間入りの画面を閉じて 地図に戻れる');
    if (!caught) { await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('duel:quest:v1')); s.tut = 2; localStorage.setItem('duel:quest:v1', JSON.stringify(s)); }); await p.reload({ waitUntil: 'load' }); await wait(3000); }
    await p.evaluate(() => document.querySelector('[data-dock-btn=team]')?.click()); await wait(900); await shot('forest-team');
    const sw = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-team]')]; const x = b[1]; if (x) { x.click(); return b.length; } return 0; }); await wait(900); f = await tut(); ok(f.tut === 3, `先頭を入れかえると 次の段へ 段${f.tut} 押せる所${sw}`);
    if (f.tut !== 3) await p.evaluate(() => document.querySelector('[data-tut-skip]')?.click());
    await p.evaluate(() => document.querySelector('[data-sheet-close]')?.click()); await wait(600); await shot('forest3');
    for (let i = 0; i < 60; i++) { const t = await tut().catch(() => ({})); if (i === 3) await shot('forest-to-exit'); if (t.film || t.talk === 'depart_500' || t.land === 600) break; if (!/quest/.test(p.url())) { ok(false, `出口の途中で よそへ飛んだ ${p.url()}`); break; } await p.evaluate(() => { const q = s => document.querySelector(s); const u = ['[data-sk-flee]', '[data-hunt-take]'].map(q).find(Boolean); if (u) u.click(); else if (!q('[data-hunt], [data-skirmish], [data-enc]')) q('[data-goto]')?.click(); }).catch(() => {}); await wait(1500); }
    await wait(1200); await shot('forest-exit'); f = await tut(); ok(f.film || f.talk === 'depart_500' || f.land === 600, `道しるべで 旅立ちの話 ${f.talk} film${f.film} land${f.land}`);
}
ok(!errs.length, `画面のエラー ${errs.length} ${errs.slice(0, 3).join(' | ')}`); console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
