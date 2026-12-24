// 声の国の「別の入口」(/word-monsters/koe)を、はじめて来た人として 最後まで通す。
//   入口 → 最初の瓶 → 前口上 → 夜ごとに[語り → 遊び → 無線日誌 → 引き](第六夜の前に 橋。第七夜は 日誌のあとに 七夜の覚え書き)→ 終章 → 最後の頁
// 2026-12-24 第1部を遊んでいない人が ボタン1つで 第2部・第3部を聞ける入口を足した。物語の部品は 旅と同じ物を使うので、
// 「旅の記録に さわらない」「戻る道と 英語を飛ばす道が どこにも出ない」「日誌の数が 答えた数と合う」を、1本の通しで確かめる。
// 答えの引き方と待ち方は、夜ごとの検査(duel-koe-play / rai / oto / chiku / garan / hino / kori)から取った。
// 使い方: (dev サーバーを起こしてから)
//   node scripts/duel-koe-solo-play.mjs [--base http://localhost:3043] [--w 390 --h 844] [--out <絵の置き場>] [--to n] [--from n] [--lose]
//   --out    場面ごとの写真(<out>/<通し番号>-<場面>.jpg)と、おさまりの一覧(<out>/fit.json)
//   --to n   n夜めの日誌まで(1〜7)
//   --from n 保存を作って n夜めから(2〜7。8 = 終章から。1 は 何も作らない = はじめての人)
//   --lose   第一夜で わざと2回負ける。負けるたびに 要る本数が 3 → 2 → 1 と ゆるむかを見る(--from 2 以上とは 一緒に使えない)
// 見る事:
//   入口      押す所が1つだけ / 段の名前(data-step)が door / 頁の題と 共有の絵(og.jpg)
//   最初の瓶   はじめての人にだけ出る / 声のあとに 3つの選択肢 / 「音が聞こえない」の紙が 開いて閉じる / 選ぶと 物語へ進めて、保存に印が残る
//   前口上     行が流れる(旅の語りの 頭と終わりの行は出ない)/ 題の札に「第一夜」(「第二部」ではない)/ 段の名前が pre
//   夜ごと     題の札に「第N夜」/ 遊びの段の名前が nN / 正解で進めると 無線日誌(data-koe-log)/ 日誌の数 = この検査が数えた数 = 保存の数 /
//             見積もりの行は 第三夜と第四夜には出ない(幅が出た最初の日誌で「この数字について」の紙を 開いて閉じる)/
//             日誌のボタン → 引き → 終わりの画面の押す所は1つ → 次の夜(保存の at が進む)
//   第一夜     1本めは 最初の瓶と同じ問いで、その問いは 見積もりに数えない
//   橋        第五夜の引きのあと、第六夜の前に出る
//   終わり     第七夜の日誌のあとに 七夜の覚え書き(夜ごとの数)→ 第七夜の引き → 終章(題の札に「終章」。おわりの札のボタンは「旅へ もどる」ではない)→ 最後の頁(数・第1部への道が1つ・保存の at が 9)
//   続きから   日誌で開き直す → 入口のボタンが 続きの字 → 同じ日誌 / 次の夜の 遊びの頭で開き直す → 語りを飛ばして 遊びから(負けに数えない)/
//             読み終えて開き直す → 七夜の覚え書き → 最後の頁 / ?new で 最初から
//   どの場面でも 「英語をとばす」「いったん離れる」と その目印が無い / 旅の記録(duel:quest:v1・duel:quest:rail:v1・duel:koe:tale:v1)と
//             旅と共用の予想(toeic:items:v1)が作られない / おさまり(scripts/duel-fit-lib.mjs: 切れ・はみ出し・小さい字と押す所)/ 画面のエラー 0
// だめが1つでもあれば 終了コード1。途中で止まった時は、その時の画面を <out>/<通し番号>-NG.jpg に残す。
import fs from 'node:fs';
import puppeteer from 'puppeteer';
import { fitLook } from './duel-fit-lib.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), W = +arg('--w', 390), H = +arg('--h', 844), OUT = arg('--out', ''), TO = +arg('--to', 0), FROM = +arg('--from', 0), LOSE = process.argv.includes('--lose');
if (!(Number.isInteger(TO) && TO >= 0 && TO <= 7) || !(Number.isInteger(FROM) && FROM >= 0 && FROM <= 8) || (TO && FROM > TO) || (LOSE && FROM > 1)) {
    console.log('使い方: node scripts/duel-koe-solo-play.mjs [--base URL] [--w 390 --h 844] [--out dir] [--to 1〜7] [--from 1〜8] [--lose]  (--from は --to 以下。--lose は 第一夜から通す時だけ)');
    process.exit(2);
}
const wait = ms => new Promise(r => setTimeout(r, ms)), T0 = Date.now();
const pack = f => JSON.parse(fs.readFileSync(new URL(`../public/quest/${f}`, import.meta.url), 'utf8'));
const { p1: P1, p2: P2, p34: P34 } = pack('listen.json'), OTO = pack('oto.json'), DISC = pack('disc.json'), CUT = pack('kori-cut.json');
const RAIQ = P34.flatMap(x => x.qs.map((q, i) => ({ ...q, k: `${x.k}#${i}` }))), GROOVE = DISC.flatMap(d => d.g.map((g, i) => ({ ...g, k: `${d.k}#${i}` })));

/** 夜ごとの部品。key = 目印の頭(data-koe / data-rai …)/ go = 引きの終わりの 先へ進むボタン / hold = 題の札が 出きるまで(ミリ秒。夜ごとの検査と同じ) */
const NIGHTS = [
    { key: 'koe', kana: '第一夜', go: 'down', hold: 3300 },
    { key: 'rai', kana: '第二夜', go: 'chase', hold: 1900 },
    { key: 'oto', kana: '第三夜', go: 'seek', hold: 2200 },
    { key: 'chiku', kana: '第四夜', go: 'on', hold: 2300 },
    { key: 'garan', kana: '第五夜', go: 'on', hold: 2300 },
    { key: 'hino', kana: '第六夜', go: 'on', hold: 5200 },
    { key: 'kori', kana: '第七夜', go: 'on', hold: 2600 },
];
/** 語りの行が流れる場面(押して送る) */
const LINES = new Set(['night', 'meet', 'down', 'up', 'trap', 'mem', 'last', 'far', 'lie', 'open', 'back', 'after']);
/** 見積もりの行が出る夜(本番に近い形式の夜)。第三夜と第四夜は その夜の数だけ */
const SCORED = [1, 2, 5, 6, 7];
const SOLO = 'duel:koe:solo:v1', SOLO_TALE = 'duel:koe:solo:tale:v1', ZERO_K = 't10-p2-7';
/** この入口から 作ってはいけない記録: 旅の進み・旅の道すじ・旅の中の続きの話・旅と共用の予想 */
const BAN_KEYS = ['duel:quest:v1', 'duel:quest:rail:v1', 'duel:koe:tale:v1', 'toeic:items:v1'];
/** どの画面にも 出てはいけない字と目印(英語を飛ばす道・戻る道) */
const BAN_TEXT = ['英語をとばす', 'いったん離れる'], BAN_MARK = ['[data-koe-skip]', '[data-tale-leave]', ...NIGHTS.map(x => `[data-${x.key}-leave]`)];
/** 旅の第一夜の語り(Koe.tsx の NIGHT)の 最初と最後の行。第1部の話なので、前口上では流さない */
const OLD_LINES = ['言葉が戻った、その夜。', '言葉は、戻った。消えたのは、声のほうだった。'];

let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
const note = t => console.log(`   ${t}`);
if (OUT) fs.mkdirSync(OUT, { recursive: true });

const b = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const c = await b.createBrowserContext(), p = await c.newPage(), mob = W < 700 || H < 500;
await p.setViewport({ width: W, height: H, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob });
const errs = [], aus = [];
let moving = false;   // 開き直している間に「取りに行った物が切れた」と出るのは、画面のエラーに数えない
p.on('pageerror', e => { if (!moving) errs.push(String(e).slice(0, 200)); });
p.on('console', m => { if (!moving && m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) errs.push(m.text().slice(0, 200)); });
p.on('response', r => { if (r.status() === 404) errs.push('404 ' + r.url().slice(-70)); });
// 第一夜の瓶は 画面に 問いの鍵を出さない。音を取りに行った順(= 瓶の並び)から 問いを引く(duel-koe-play と同じ)
p.on('request', r => { const m = r.url().match(/\/toeic\/10\/p2-\d+\.mp3/); if (m) aus.push(m[0]); });
// --from: 途中まで聞いた人の保存を 最初の1回だけ置く(開き直しのたびに置くと、進みを巻き戻してしまう)。足りない欄は 入口の側が埋める
if (FROM > 1) await p.evaluateOnNewDocument((key, at) => {
    try { if (sessionStorage.getItem('koe-solo-play')) return; sessionStorage.setItem('koe-solo-play', '1'); localStorage.setItem(key, JSON.stringify({ v: 1, at, step: 'open', seen: false, loss: 0, used: [], first: [], nights: [] })); } catch { /* 記録を持てない窓(about:blank など) */ }
}, SOLO, FROM);

// ── 道具 ──
let fatal = '';
/** f が 本当の値を返すまで待つ。時間切れは null */
const until = async (f, ms = 20000, gap = 120) => {
    const t = Date.now();
    for (;;) {
        if (fatal) throw new Error(fatal);
        let v = null; try { v = await f(); } catch { /* 画面が替わる途中 */ }
        if (v) return v;
        if (Date.now() - t > ms) return null;
        await wait(gap);
    }
};
const has = sel => p.evaluate(s => !!document.querySelector(s), sel).catch(() => false);
const tap = sel => p.click(sel).then(() => true, () => false);
const need = async (sel, ms, what) => { if (!await until(() => has(sel), ms)) throw new Error(`${what} が出ない(${sel})`); };
/** 押して、場面が替わるまで。替わらなければ もう一度(3回まで) */
const press = async (sel, gone, what) => {
    for (let i = 0; i < 3; i++) { await tap(sel); if (await until(gone, 3000)) return; }
    throw new Error(`${what} を押しても 進まない(${sel})`);
};
const opaque = sel => p.evaluate(s => { const el = document.querySelector(s); if (!el) return 0; let o = 1; for (let x = el; x && x !== document.documentElement; x = x.parentElement) o *= +getComputedStyle(x).opacity || 0; return o; }, sel).catch(() => 0);
/** ゆっくり出てくるボタンが 見えるまで待つ(見えないうちに押して、写真に写らないのを避ける) */
const shown = (sel, ms = 10000) => until(async () => (await opaque(sel)) > .9, ms);
const save = () => p.evaluate(k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, SOLO).catch(() => null);
/** 開き直す(url を渡せば そこを開く) */
const reopen = async url => { moving = true; try { if (url) await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 150000 }); else await p.reload({ waitUntil: 'domcontentloaded', timeout: 150000 }); } finally { moving = false; } };

/** いまの画面を 1回で読む。key = 夜の部品の目印の頭('' なら 部品は見ない) */
const probe = async key => {
    const v = await p.evaluate(key => {
        const q = s => document.querySelector(s), solo = q('[data-koe-solo]'), root = key ? q(`[data-${key}]`) : null, d = root ? root.dataset : {};
        const line = q('[data-koe-line]'), text = line ? line.querySelector('[data-koe-text]') : null;
        return {
            oops: !!q('[data-koe-oops]'), step: solo ? solo.dataset.step || '' : '', door: !!q('[data-koe-door]'), zero: q('[data-koe-zero]')?.dataset.ph || '', bridge: !!q('[data-koe-bridge]'),
            log: q('[data-koe-log]')?.dataset.night || '', sum: !!q('[data-koe-sum]'), last: !!q('[data-koe-last]'), tale: q('[data-tale]')?.dataset.tale || '',
            st: root ? d[key] || '' : '', ph: d.ph || '', gi: d.groove ?? d.look ?? '', qi: d.qi ?? '', q: d.q || '',
            // 字が出ている途中か: ふつうの行は「出た字 + 見えない残り」の形。残りが空なら 出きっている
            line: line ? { i: line.dataset.koeLine || '', t: text ? text.textContent : '', typing: !!text && text.children.length === 1 && !!text.lastElementChild.textContent } : null,
        };
    }, key);
    if (v.oops) fatal = '続きを読みこめなかった画面(data-koe-oops)が出た';
    return v;
};

let shots = 0;
const shot = async tag => { if (OUT) await p.screenshot({ path: `${OUT}/${String(shots++).padStart(3, '0')}-${tag}.jpg`, type: 'jpeg', quality: 78 }).catch(() => 0); };
const banned = new Set(); let watched = 0;
/** 出てはいけない物が いまの画面と記録に無いか。見つけたら 場所と一緒に出して 覚えておく(合否は 最後に まとめて出す) */
const watch = async where => {
    const r = await p.evaluate((keys, words, marks) => {
        const t = document.body ? document.body.innerText : '';
        return [...keys.filter(k => { try { return localStorage.getItem(k) !== null; } catch { return false; } }).map(k => `記録 ${k}`), ...words.filter(w => t.includes(w)).map(w => `字「${w}」`), ...marks.filter(m => document.querySelector(m)).map(m => `目印 ${m}`)];
    }, BAN_KEYS, BAN_TEXT, BAN_MARK).catch(() => null);
    if (!r) return;
    watched++;
    for (const x of r) if (!banned.has(x)) { banned.add(x); note(`出てはいけない物: ${x}(${where})`); }
};
const fit = { seen: 0, bad: [], warn: [] };
/** 場面を1つ見る: 出てはいけない物 → おさまり(scripts/duel-fit-lib.mjs)→ 写真。scroll = 中を送って読む作りの場面 */
const look = async (tag, root, scroll = false) => {
    await watch(tag);
    const r = await fitLook(p, { root, scroll }).catch(() => null);
    if (r) { fit.seen++; if (r.bad.length) { fit.bad.push({ at: tag, list: r.bad }); note(`おさまり ${tag}: ${r.bad.slice(0, 5).join(' / ')}`); } if (r.warn.length) fit.warn.push({ at: tag, list: r.warn }); }
    await shot(tag);
};

/** この検査が 画面で見た答えを数える。入口と同じく「その問いへの 最初の答え」だけ(聞き直しは使わないので again は いつも 0) */
const tally = NIGHTS.map(() => ({ ok: 0, again: 0, ng: 0 })), counted = new Set();
const mark = (n, k, hit) => { const id = `${n}/${k}`; if (counted.has(id)) return; counted.add(id); tally[n - 1][hit ? 'ok' : 'ng']++; };

// ── 入口と 最初の瓶 ──
/** いちばん手前に見えている 押す所(別の層の下に隠れた物は数えない)。入口のボタンには * を付ける */
const pressables = () => p.evaluate(() => {
    const vw = innerWidth, vh = innerHeight, out = [];
    for (const el of document.querySelectorAll('button, a[href], [role=button], input, select, textarea')) {
        const s = getComputedStyle(el), r = el.getBoundingClientRect();
        if (s.visibility === 'hidden' || s.display === 'none' || r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
        const e = document.elementFromPoint(Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), Math.min(vh - 1, Math.max(0, r.top + r.height / 2)));
        if (e && (e === el || el.contains(e))) out.push((el.hasAttribute('data-koe-start') ? '*' : '') + (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 16));
    }
    return out;
});
let labelNew = '';
/** 入口の画面。back = 続きから入る人 / want = その人のボタンに 入っているはずの字 */
const door = async (tag, { back = false, want = '' } = {}) => {
    await need('[data-koe-start]', 150000, '入口のボタン');
    // サーバーが描いた形が 先に出る。押して動くのは、部品が つながってから
    if (!await until(() => p.evaluate(() => Object.keys(document.querySelector('[data-koe-start]') || {}).some(k => k.startsWith('__reactProps'))), 90000)) throw new Error('入口のボタンが 押せるようにならない');
    const read = () => p.$eval('[data-koe-start]', x => x.textContent.trim()).catch(() => '');
    // 続きから入る人のボタンは、この端末の進みを読んだあとで 字が替わる
    if (back && (want || labelNew)) await until(async () => { const t = await read(); return want ? t.includes(want) : t !== labelNew; }, 6000); else await wait(500);
    const label = await read(), v = await probe(''), seen = await pressables();
    ok(v.door && v.step === 'door', `${tag}: 入口が出る(段 ${v.step || '無い'})`);
    ok(seen.length === 1 && seen[0].startsWith('*'), `${tag}: 押す所は1つだけ「${label}」${seen.length === 1 ? '' : `(見えている押す所: ${seen.join(' / ') || '無い'})`}`);
    if (back) ok((!want || label.includes(want)) && label !== labelNew, `${tag}: ボタンが 続きの字「${label}」${want ? `(「${want}」が入る)` : ''}`); else labelNew = label;
    await wait(900);   // 題とボタンが ゆっくり出る
    await look(tag, '[data-koe-door]');
    return label;
};
/** 入口のボタンを押す。押しても 入口が残っていたら もう一度 */
const start = async () => {
    for (let i = 0; i < 4 && await has('[data-koe-door]'); i++) { await tap('[data-koe-start]'); await until(async () => !(await has('[data-koe-door]')), 2500); }
    if (await has('[data-koe-door]')) throw new Error('入口のボタンを押しても 始まらない');
};
/** 最初の瓶。はじめての人にだけ、入口のすぐあとに出る: 地の文 → 英語の問いが鳴る → 3つから選ぶ → 画面を押して 物語へ */
const zero = async () => {
    const root = '[data-koe-zero]', v = await until(async () => { const x = await probe(''); return x.zero || x.step === 'pre' ? x : null; }, 240000);
    if (!v) throw new Error('入口のボタンのあと、最初の瓶も 前口上も 出ない');
    ok(!!v.zero && v.step === 'zero', `最初の瓶: はじめての人には 入口のすぐあとに出る(段 ${v.step})`);
    if (!v.zero) return;
    await wait(600); await look('zero-in', root);
    // 鳴らせない端末では 止まらずに 物語へ進む作り。ここでは 鳴って、選ぶ所まで来るのを待つ
    const asked = await until(async () => { const x = await probe(''); return x.zero === 'ask' ? 'ask' : x.zero ? '' : 'gone'; }, 40000);
    ok(asked === 'ask', `最初の瓶: 声のあとに 選ぶ所が出る${asked === 'ask' ? '' : asked === 'gone' ? '(声を鳴らせずに 物語へ進んだ)' : '(出ない)'}`);
    if (asked !== 'ask') return;
    await wait(500);
    const picks = await p.$$eval('[data-koe-zero-pick]', x => x.map(e => e.textContent.trim())), away = () => until(async () => (await probe('')).zero !== 'ask', 2500);
    ok(picks.length === 3, `最初の瓶: 選択肢 ${picks.length}つ(${picks.join(' / ')})`);
    await look('zero-ask', root);
    if (await has('[data-koe-nosound]')) {
        // 「音が聞こえない」の紙: 開いて、おさまりを見て、閉じる
        await tap('[data-koe-nosound]'); await wait(450);
        const open = await has('[data-koe-help]');
        ok(open, '最初の瓶: 「音が聞こえない」を押すと 案内の紙が開く');
        // 紙は 選ぶ言葉の上に かぶる作り。おさまりは 紙の中だけを見る(下の選択肢との重なりは 数えない)
        if (open) { await look('zero-help', '[data-koe-help]'); await p.evaluate(() => document.querySelector('[data-koe-help] button:not([data-koe-zero-again])')?.click()); await wait(350); ok(!(await has('[data-koe-help]')), '最初の瓶: 案内の紙を 閉じられる'); }
    } else ok(false, '最初の瓶: 「音が聞こえない」の入口が無い(data-koe-nosound)');
    // 正しいのは「だれが」(問いは Who's で始まる)。字が替わっていたら 1つめを押す。はずれても 先へ進む作り
    const at = Math.max(0, picks.indexOf('だれが'));
    await tap(`[data-koe-zero-pick="${at}"]`);
    if (!await away()) { await p.evaluate(i => document.querySelector(`[data-koe-zero-pick="${i}"]`)?.click(), at); if (!await away()) throw new Error('最初の瓶: 選択肢を押しても 進まない'); }
    await wait(700); await look('zero-told', root);
    await need('[data-koe-zero-next]', 25000, '物語へ進む所'); await wait(400); await look('zero-out', root);
    await press('[data-koe-zero-next]', async () => !(await probe('')).zero, '物語へ進む所');
    const s = await until(async () => { const x = await save(); return x && x.zero ? x : null; }, 5000);
    ok(!!s && s.zero === 2, `最初の瓶: 聞いて選んだ印が 保存に残る(zero ${s ? s.zero : '無い'})`);
};

// ── 語りの行と 題の札 ──
/** 語りの行を、その場面が続く間 送る。字が出きった所で おさまりと写真、それから次の行へ。戻り値 = 流れた行の字 */
const readLines = async (tag, root, key, alive) => {
    const seen = []; let cur = null, t0 = Date.now(), looked = false;
    for (;;) {
        const v = await probe(key);
        if (fatal) throw new Error(fatal);
        if (!v.line || !alive(v)) return seen;
        if (v.line.i !== cur) { cur = v.line.i; t0 = Date.now(); looked = false; seen.push(v.line.t); await wait(240); continue; }
        if (Date.now() - t0 > 30000) throw new Error(`${tag}: ${cur}行めから 進まない`);
        // 字が出ている途中なら、1回押して 出しきる(声が切れる行は、押すと 切れる所まで進む)
        if (v.line.typing) { await tap('[data-koe-line]'); await wait(140); continue; }
        if (!looked) { looked = true; await look(`${tag}-${cur}`, root); }
        // 出きった行は 押すと次へ。声が消える行と 切れる行は 自分で進むので、押しても 何も起きない
        await tap('[data-koe-line]'); await wait(220);
    }
};
/** 題の札の中で、夜の名前の字が いま どれだけ濃く見えているか(0〜1)と、札の字ぜんぶ。ページの中で走る */
const partSeen = (sel, kana) => {
    const root = document.querySelector(sel); if (!root) return null;
    let o = 0;
    for (const el of [root, ...root.querySelectorAll('*')]) {
        if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.includes(kana))) continue;
        const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight) continue;
        let k = 1; for (let x = el; x && x !== document.documentElement; x = x.parentElement) k *= +getComputedStyle(x).opacity || 0;
        o = Math.max(o, k);
    }
    return { o, text: root.textContent };
};
const pre = [];
const title = async (n, step) => {
    const { key, kana, hold } = NIGHTS[n - 1], sel = `[data-${key}-title]`, root = `[data-${key}]`, t0 = Date.now();
    // 夜の名前は ゆっくり出る。第六夜は 3秒ほどで消えて 話の題に替わるので、出ている間の いちばん濃い時を取る
    let best = 0, text = '';
    while (Date.now() - t0 < 7000 && best < .9) { const r = await p.evaluate(partSeen, sel, kana).catch(() => null); if (r) { best = Math.max(best, r.o); text = r.text; } await wait(120); }
    if (n === 1) ok(pre.length >= 5 && !OLD_LINES.some(x => pre.includes(x)), `前口上: ${pre.length}行 流れる(旅の語りの 頭と終わりの行は出ない)。1行め「${(pre[0] || '').slice(0, 16)}」`);
    ok(best > .6, `第${n}夜: 題の札に「${kana}」(濃さ ${best.toFixed(2)})`);
    if (n === 1) ok(!text.includes('第二部'), '第一夜: 題の札に「第二部」が出ない');
    ok(step === (n === 1 ? 'pre' : `n${n}`), `第${n}夜: 題の札までの 段の名前 ${step}`);
    await look(`n${n}-title-part`, root);
    await wait(Math.max(0, hold - (Date.now() - t0)));
    await look(`n${n}-title`, root);
    await tap(sel); await wait(300);
};

// ── 夜ごとの遊び(1回呼ぶと 問い1つぶん進む) ──
let round = { base: 0, i: 0, len: -1 }, bottles = 0, koeLost = 0, koeMiss = 0, eased = false;
/** 第一夜: 瓶1本 */
const koeBottle = async n => {
    const root = '[data-koe]';
    await need('[data-koe-open]', 40000, '瓶の栓');
    // 5本の音は 引いた順に 取りに行く。取りに行った音の 終わりの5つが、いま並んでいる瓶(負けて引き直すと 5つ増える)
    if (aus.length !== round.len) round = { base: aus.length - 5, i: 0, len: aus.length };
    const no = ++bottles, tag = `n${n}-b${no}`, q = P2.find(x => x.au === aus[round.base + round.i]), miss = LOSE && koeLost < 2;
    await wait(500); await look(`${tag}-wait`, root); await tap('[data-koe-open]');
    await need('[data-koe-abc="0"]', 10000, '返事 A〜C'); await wait(1600); await look(`${tag}-listen`, root);
    await tap(`[data-koe-abc="${q ? (miss ? (q.a + 1) % 3 : q.a) : 0}"]`);
    const res = await until(() => p.$eval('[data-koe-res]', x => ({ r: x.dataset.koeRes, t: x.textContent })), 8000);
    if (!res) throw new Error('第一夜: 瓶の答えが出ない');
    // 答えのあとは 問いの文が出る。そこから 本当に出ていた問いを引いて、数える
    const real = P2.find(x => res.t.includes(x.p)), hit = res.r === 'ok';
    mark(n, real ? real.k : `?b${no}`, hit);
    if (!q || !real || q.k !== real.k) { note(`第一夜: 瓶の並びが 音を取った順と合わない(引いた問い ${q ? q.k : '無い'} ・ 出ていた問い ${real ? real.k : '読めない'})`); const at = real ? aus.lastIndexOf(real.au) : -1; if (at >= 0) round.base = at - round.i; }
    if (no === 1) ok(!!real && real.k === ZERO_K, `第一夜: 1本めは 最初の瓶と同じ問い(${real ? real.k : '読めない'})`);
    if (miss && !hit) koeMiss++; else if (miss !== !hit) note(`第一夜: ${miss ? '外す' : '当てる'}つもりの瓶が ${hit ? '当たった' : '外れた'}(${real ? real.k : '?'})`);
    await wait(1300); await look(`${tag}-${res.r}`, root); await tap('[data-koe-next]'); round.i++; await wait(250);
    if (LOSE && koeLost === 2 && hit && !eased) {
        eased = true;
        const st = await until(async () => { const x = (await probe('koe')).st; return x !== 'trial' ? x : (await has('[data-koe-open]')) ? 'trial' : ''; }, 6000);
        ok(st === 'howl', `わざと負ける: 2回負けたあとは 1本で 遠吠えへ(${st || '進まない'})`);
    }
};
/** 第二夜: 雷1本(光で 問いを3つ読む → 声を聞いて 3つ答える → 答え合わせ3つ) */
const raiThunder = async n => {
    const root = '[data-rai]';
    await need('[data-rai-begin]', 40000, '雷を待つボタン'); await wait(500); await look(`n${n}-wait`, root); await tap('[data-rai-begin]');
    for (let i = 0; i < 3; i++) { await need(`[data-rai-light="${i}"]`, 15000, `光${i + 1}`); await wait(280); await look(`n${n}-light${i}`, root); await tap('[data-rai-read]'); }
    if (!await until(async () => (await probe('rai')).ph === 'hear', 8000)) throw new Error('第二夜: 声が届かない');
    await wait(2400); await look(`n${n}-hear`, root);
    const qs = [];
    for (let i = 0; i < 3; i++) {
        await tap(`[data-rai-tab="${i}"]`); await wait(120);
        const t = await p.$eval('[data-rai-panel]', x => ({ q: x.querySelector('p')?.textContent || '', c: [...x.querySelectorAll('[data-rai-c]')].map(e => e.textContent.slice(1)) }));
        const q = RAIQ.find(x => x.q === t.q && x.c.join() === t.c.join());
        if (!q) note(`第二夜: 問いが 束に見つからない「${t.q.slice(0, 30)}」`);
        qs.push(q || null);
        await tap(`[data-rai-c="${q ? q.a : 0}"]`); await wait(340);
    }
    await look(`n${n}-picked`, root); await tap('[data-rai-decide]');
    for (let i = 0; i < 3; i++) {
        // 答えの札は 問いごとに 作り直される。見た札に 印を付けて、次の札を待つ
        const r = await until(() => p.evaluate(() => { const e = document.querySelector('[data-rai-res]:not([data-seen])'); if (!e) return ''; e.dataset.seen = '1'; return e.dataset.raiRes || ''; }), 8000);
        if (!r) throw new Error(`第二夜: 答え${i + 1} が出ない`);
        mark(n, qs[i] ? qs[i].k : `?r${counted.size}`, r === 'ok');
        if (r !== 'ok') note(`第二夜: 当てるつもりの問いが 外れた(${qs[i] ? qs[i].k : '?'})`);
        await wait(900); await look(`n${n}-rev${i}`, root); await tap('[data-rai-next]'); await wait(220);
    }
};
let voices = 0;
/** 第三夜: 文1つ(速い声の語を 聞こえた順に つかむ) */
const otoVoice = async n => {
    const root = '[data-oto]', tag = `n${n}-v${++voices}`;
    await need('[data-oto-go]', 40000, '追いかけるボタン'); await wait(700); await look(`${tag}-wait`, root); await tap('[data-oto-go]');
    if (!await until(async () => (await probe('oto')).ph === 'run', 8000)) throw new Error('第三夜: 声が流れない');
    await wait(900); await look(`${tag}-run`, root);
    const tiles = await p.$$eval('[data-oto-w]', x => x.map(e => e.dataset.otoW)), slots = await p.$$eval('[data-oto-line] > span', x => x.length), times = (a, v) => a.filter(x => x === v).length;
    // 並んだ語で 組める文を 束からさがす。まぎれこむ語のせいで 2つ以上 組める時は、押して はじかれた方を外す
    let cand = OTO.filter(x => x.w.length === slots && x.w.every(v => times(tiles, v) >= times(x.w, v))), ph = 'run';
    if (!cand.length) throw new Error(`第三夜: 文が 束に見つからない(${tiles.join(' ')})`);
    for (let i = 0; i < slots && ph === 'run';) {
        if (!cand.length) throw new Error('第三夜: 語の順が どの文とも合わない');
        const v = cand[0].w[i], at = await p.$$eval('[data-oto-w]', (x, v) => x.findIndex(e => e.dataset.otoW === v && e.dataset.used !== '1'), v), bs = await p.$$('[data-oto-w]');
        if (at < 0 || !bs[at]) throw new Error(`第三夜: つかむ語が無い(${v})`);
        await bs[at].click().catch(() => 0); await wait(90);
        const now = await p.evaluate(() => ({ ph: document.querySelector('[data-oto]')?.dataset.ph || '', got: document.querySelectorAll('[data-oto-w][data-used="1"]').length }));
        ph = now.ph;
        if (ph !== 'run' || now.got > i) i++; else cand = cand.filter(x => x.w[i] !== v);
    }
    const end = await until(async () => { const x = (await probe('oto')).ph; return x === 'got' || x === 'miss' ? x : ''; }, 6000);
    if (!end) throw new Error('第三夜: 文の終わりが出ない');
    const text = await p.$eval('[data-oto-line]', x => x.textContent.trim()).catch(() => ''), real = OTO.find(x => x.t === text);
    mark(n, real ? real.k : `?v${voices}`, end === 'got');
    if (end !== 'got') note(`第三夜: つかむつもりの文を 逃した(${text})`);
    await wait(1000); await look(`${tag}-${end}`, root); await tap('[data-oto-next]'); await wait(250);
};
/** 選択肢を押して、答えの段(done)になるまで。束から引いた番号を 先に押す。通らなければ 残りを順に押す(その時は 最初の答えを 外れに数える) */
const pick = async (n, key, k, first, count) => {
    const order = [first, ...Array.from({ length: count }, (_, i) => i).filter(i => i !== first)];
    for (let t = 0; t < order.length; t++) {
        const bs = await p.$$(`[data-${key}-c]`); if (!bs[order[t]]) continue;
        await bs[order[t]].click().catch(() => 0);
        const done = !!await until(async () => (await probe(key)).ph === 'done', t ? 2000 : 3000);
        if (!t) { mark(n, k, done); if (!done) note(`第${n}夜: 束から引いた答えが 通らない(${k})`); }
        if (done) return;
        await wait(2200);   // 外したあとは、少しの間 選べない場面がある
    }
    throw new Error(`第${n}夜: どの選択肢でも 進まない(${k})`);
};
/** 第四夜: 溝1つ(歌の 聞こえなかった所を 4つから選ぶ) */
const chikuGroove = async n => {
    const root = '[data-chiku]';
    await need('[data-chiku-drop]', 40000, '針を落とすボタン');
    const gi = (await probe('chiku')).gi, tag = `n${n}-g${gi}`;
    await wait(600); await look(`${tag}-wait`, root); await tap('[data-chiku-drop]');
    if (!await until(async () => (await probe('chiku')).ph === 'run', 8000)) throw new Error('第四夜: レコードが回らない');
    await wait(1500); await look(`${tag}-run`, root);
    const cs = await p.$$eval('[data-chiku-c]', x => x.map(e => e.dataset.chikuC)), g = GROOVE.find(x => x.c.join() === cs.join());
    if (!g) note(`第四夜: 溝が 束に見つからない(${cs.join(' / ').slice(0, 60)})`);
    await pick(n, 'chiku', g ? g.k : `?g${gi}`, g ? g.a : 0, cs.length);
    await wait(1300); await look(`${tag}-done`, root); await tap('[data-chiku-next]'); await wait(250);
};
/** 第五夜: 写真1枚(4つの文から 写真に合う物) */
const garanLook = async n => {
    const root = '[data-garan]';
    await need('[data-garan-look]', 40000, '窓を見るボタン');
    const gi = (await probe('garan')).gi, tag = `n${n}-q${gi}`;
    await wait(900); await look(`${tag}-wait`, root); await tap('[data-garan-look]');
    if (!await until(async () => (await probe('garan')).ph === 'run', 8000)) throw new Error('第五夜: 写真が出ない');
    await wait(1500); await look(`${tag}-run`, root);
    const src = await p.$eval('[data-garan-photo]', x => x.getAttribute('src')).catch(() => ''), q = P1.find(x => x.ph === src);
    if (!q) note(`第五夜: 写真が 束に見つからない(${src})`);
    await pick(n, 'garan', q ? q.k : `?q${gi}`, q ? q.a : 0, 4);
    await wait(1500); await look(`${tag}-done`, root); await tap('[data-garan-next]'); await wait(250);
};
/** 第六夜: 問い1つ(3つの返事から 意味でつながる物) */
const hinoHear = async n => {
    const root = '[data-hino]';
    await need('[data-hino-hear]', 40000, '聞くボタン');
    const gi = (await probe('hino')).gi, tag = `n${n}-q${gi}`;
    await wait(900); await look(`${tag}-wait`, root); await tap('[data-hino-hear]');
    if (!await until(async () => (await probe('hino')).ph === 'run', 8000)) throw new Error('第六夜: 声が流れない');
    const k = (await probe('hino')).q, q = P2.find(x => x.k === k);
    if (!q) note(`第六夜: 問いが 束に見つからない(${k})`);
    // 返事 A の声が鳴りはじめる(A が光る)まで待ってから 選ぶ
    await until(() => has('[data-hino-c][data-now="1"]'), 9000); await look(`${tag}-run`, root);
    await pick(n, 'hino', k || `?q${gi}`, q ? q.a : 0, 3);
    await wait(1500); await look(`${tag}-done`, root); await tap('[data-hino-next]'); await wait(250);
};
/** 第七夜: 放送1つ(先に読める問い2つに、流れている間に答える → 答え合わせ2つ) */
const koriCast = async n => {
    const root = '[data-kori]';
    await need('[data-kori-hear]', 40000, '放送を流すボタン'); await wait(900);
    const v0 = await probe('kori'), k = v0.q, T = P34.find(x => x.k === k), cut = CUT[k], tag = `n${n}-t${v0.gi}`;
    if (!T || !cut) note(`第七夜: 放送が 束に見つからない(${k})`);
    await look(`${tag}-wait`, root); await tap('[data-kori-hear]');
    if (!await until(async () => (await probe('kori')).ph === 'run', 8000)) throw new Error('第七夜: 放送が流れない');
    await wait(2600);
    for (const j of [0, 1]) {
        if (!await until(async () => { const x = await probe('kori'); return x.ph === 'run' && x.qi === String(j); }, 8000)) throw new Error(`第七夜: 問い${j + 1} が出ない`);
        await wait(350); await look(`${tag}-q${j}`, root);
        const q = T && cut && cut.q[j] ? T.qs[cut.q[j].i] : null, first = q ? q.a : 0, order = [first, ...[0, 1, 2, 3].filter(i => i !== first)];
        let hit = false;
        for (let t = 0; t < order.length && !hit; t++) {
            const bs = await p.$$('[data-kori-c]'); if (!bs[order[t]]) continue;
            await bs[order[t]].click().catch(() => 0);
            // 1つめの問いは 当てると 2つめへ、2つめは 当てると 答え合わせへ
            hit = !!await until(async () => { const x = await probe('kori'); return x.ph === 'done' || (j === 0 && x.qi === '1'); }, t ? 2000 : 3000);
            if (!t) { mark(n, q ? `${k}#${cut.q[j].i}` : `?${k}#${j}`, hit); if (!hit) note(`第七夜: 束から引いた答えが 通らない(${k} 問い${j + 1})`); }
            if (!hit) await wait(700);
        }
        if (!hit) throw new Error(`第七夜: 問い${j + 1} が どの選択肢でも進まない`);
    }
    for (const j of [0, 1]) { await need(`[data-kori-res="${j}"]`, 8000, `答え${j + 1}`); await wait(1300); await look(`${tag}-res${j}`, root); await tap('[data-kori-next]'); await wait(250); }
};
const TRIAL = { koe: koeBottle, rai: raiThunder, oto: otoVoice, chiku: chikuGroove, garan: garanLook, hino: hinoHear, kori: koriCast };

let lostAll = 0;
/** 負けた画面。--lose の時だけ来るはず(正解で進めている時に来たら、答えの引き方が合っていない) */
const lost = async n => {
    const key = NIGHTS[n - 1].key, retry = `[data-${key}-retry]`;
    await need(retry, 8000, 'もう一度のボタン'); await wait(1800); await look(`n${n}-lost${lostAll}`, `[data-${key}]`);
    if (++lostAll > 4) throw new Error(`第${n}夜: 何度も負ける(答えの引き方が 合っていない)`);
    if (LOSE && n === 1 && koeLost < 2) {
        ok(koeMiss === 3 + koeLost, `わざと負ける ${koeLost + 1}回め: ${koeMiss}本 外して負けた(${3 + koeLost}本で負けるはず)`);
        koeLost++; koeMiss = 0;
        await tap(retry);
        // もう一度 引いた所で、入口が 負けを1つ数える(つぎは 要る本数が 1つ減る)
        const s = await until(async () => { const x = await save(); return x && x.loss >= koeLost ? x : null; }, 6000), now = await save();
        ok(!!s && s.loss === koeLost, `わざと負ける ${koeLost}回め: 保存の loss が ${koeLost}(${now ? now.loss : '無い'})`);
    } else { ok(false, `第${n}夜: 正解を選んでいるのに 負けた`); await tap(retry); }
    await until(async () => (await probe(key)).st !== 'lost', 5000); await wait(600);
};

// ── 夜を進める ──
const DID = NIGHTS.map(() => new Set());
/** いまの夜を、決めた所まで進める。goal = 'trial'(遊びの頭)/ 'log'(無線日誌が出る)/ 'end'(引きの終わりの画面) */
const walk = async (n, goal) => {
    const key = NIGHTS[n - 1].key, root = `[data-${key}]`, did = DID[n - 1], tries = {};
    const again = k => { tries[k] = (tries[k] || 0) + 1; if (tries[k] > 8) throw new Error(`第${n}夜: ${k} から 進まない`); };
    const left = st => until(async () => (await probe(key)).st !== st, 8000);
    let since = Date.now();
    for (;;) {
        const v = await probe(key), st = v.st;
        if (fatal) throw new Error(fatal);
        if (goal === 'log' ? !!v.log : st === goal) return v;
        if (LINES.has(st) && v.line) {
            const lines = await readLines(`n${n}-${st}${st === 'mem' ? v.gi : ''}`, root, key, x => x.st === st && x.gi === v.gi);
            // 台詞には 折り返しを決める 見えない字が入っている事がある。くらべる前に落とす
            if (n === 1 && st === 'night') pre.push(...lines.map(t => t.replace(/[\u200B\u2060]/g, '')));
        } else if (st === 'title') {
            again(st);
            if (did.has(st)) { await tap(`[data-${key}-title]`); await wait(400); } else { did.add(st); await title(n, v.step); }
        } else if (st === 'trial') {
            if (!did.has(st)) { did.add(st); ok(v.step === `n${n}`, `第${n}夜: 遊びの段の名前 ${v.step}`); }
            await TRIAL[key](n);
        } else if (st === 'lost') {
            await lost(n);
        } else if (st === 'name') {
            again(st); await wait(1500); await look(`n${n}-name`, root); await tap(`[data-${key}-name]`); await left(st);
        } else if (st === 'ask') {
            again(st); await wait(1300); await look(`n${n}-ask`, root); await tap(`[data-${key}-ask="yes"]`); await left(st);
        } else if (st === 'call') {
            again(st); await need('[data-oto-call]', 15000, '名前を呼ぶボタン'); await wait(700); await look(`n${n}-call`, root); await tap('[data-oto-call]'); await until(async () => (await probe(key)).st !== st, 25000);
        } else if (st === 'reply') {
            again(st); await need('[data-chiku-reply]', 10000, '返事のボタン'); await shown('[data-chiku-reply]', 6000); await look(`n${n}-reply`, root); await tap('[data-chiku-reply]'); await left(st);
        } else if (['howl', 'roar', 'shout'].includes(st) && !did.has(st)) {
            did.add(st); await wait(1700); await look(`n${n}-${st}`, root);
        } else {
            // 部品を読んでいる間・絵を待っている間・時間で進む場面(遠吠え など)
            if (Date.now() - since > (st ? 60000 : 240000)) throw new Error(`第${n}夜: 進まない(段 ${v.step || '無い'} ・ 場面 ${st || '無い'})`);
            await wait(150); continue;
        }
        since = Date.now();
    }
};
let aboutSeen = false;
/** 無線日誌。数は この検査が数えた数・保存の数と 突き合わせる */
const logPage = async n => {
    const N = NIGHTS[n - 1], v = await probe(''), t = tally[n - 1], mine = `${t.ok},${t.again},${t.ng}`;
    ok(v.log === String(n) && v.step === 'log', `第${n}夜: 遊びのあとに 無線日誌(data-night ${v.log || '無い'} ・ 段 ${v.step})`);
    // ボタンは 0.9秒 遅れて出る。数と見積もりの行は 2秒ほどかけて 順に出る
    await need('[data-koe-log-next]', 8000, '日誌のボタン'); await wait(2300);
    const d = await p.evaluate(() => { const g = document.querySelector('[data-koe-log]'), e = g.querySelector('[data-koe-est]'); return { count: g.querySelector('[data-koe-count]')?.dataset.koeCount || '', est: e ? e.dataset.koeEst || '' : '', band: e ? e.dataset.koeBand || '' : '', head: g.querySelector('h2')?.textContent || '', btn: g.querySelectorAll('button:not([data-koe-about]), a[href]').length }; });
    const s = await save(), k = s && s.nights ? s.nights[n - 1] : null, kept = k ? `${k.ok},${k.again},${k.ng}` : '無い';
    ok(d.count === mine && kept === mine, `第${n}夜: 日誌の数 ${d.count || '無い'} = この検査が数えた数 ${mine} = 保存の数 ${kept}(一度で・聞き直して・外した)`);
    if (LOSE && n === 1) ok(t.ok === 1 && t.ng === 7, `わざと負ける: 3本・4本と外して、最後は1本で通る(当たり ${t.ok} ・ 外れ ${t.ng})`);
    else ok(t.ok > 0 && t.ng === 0, `第${n}夜: 束から引いた答えで 全部 一度で通った(当たり ${t.ok} ・ 外れ ${t.ng})`);
    ok(d.head.includes(N.kana) && d.btn === 1, `第${n}夜: 日誌の見出しに「${N.kana}」、押す所は1つ(${d.btn})`);
    ok(SCORED.includes(n) ? d.est === 'wait' || d.est === 'on' : !d.est, `第${n}夜: 見積もりの行は ${SCORED.includes(n) ? '出る' : '出ない'}(${d.est || '無い'}${d.band ? ' ' + d.band : ''})・ 見積もりに数えた問い ${s && s.heard ? Object.keys(s.heard).length : '?'}`);
    if (n === 1 && s && s.zero === 2) ok(!!s.heard && !(ZERO_K in s.heard), `第一夜: 最初の瓶と同じ問い(${ZERO_K})は 見積もりに数えない`);
    await look(`log${n}`, '[data-koe-log]');
    // 幅が出た最初の日誌で、断り書きの紙を 開いて閉じる(紙の文は 低い画面では 中を送って読む作り)
    if (d.est === 'on' && !aboutSeen) {
        aboutSeen = true;
        await tap('[data-koe-about]'); await wait(450);
        const open = await has('[data-koe-about-sheet]');
        ok(open, `第${n}夜: 「この数字について」を押すと 断り書きの紙が開く`);
        if (open) { await look('about', '[data-koe-about-sheet]', true); await tap('[data-koe-about-close]'); await wait(350); ok(!(await has('[data-koe-about-sheet]')), '断り書きの紙を 閉じられる'); }
    }
};
/** 引きの終わりの画面。押す所は 先へ進むボタン1つ。押すと 次の夜(第五夜のあとは 橋、第七夜のあとは 終章) */
const endScreen = async n => {
    const { key, go } = NIGHTS[n - 1], sel = `[data-${key}-${go}]`;
    await need(sel, 10000, '引きの終わりのボタン'); await shown(sel, 10000);
    const e = await p.evaluate(key => ({ btn: document.querySelectorAll(`[data-${key}-end] button`).length, close: !!document.querySelector(`[data-${key}-close]`) }), key);
    ok(e.btn === 1 && !e.close, `第${n}夜: 引きの終わりに 押す所は1つ(${e.btn})`);
    await look(`n${n}-end`, `[data-${key}]`);
    await press(sel, async () => !(await has(`[data-${key}-end]`)), '引きの終わりのボタン');
    const s = await until(async () => { const x = await save(); return x && x.at === n + 1 ? x : null; }, 5000);
    ok(!!s && s.step === 'open' && s.loss === 0, `第${n}夜の引きのあと: 保存が 次へ進む(at ${s ? s.at : '進まない'})`);
    if (n === 7) return;
    const next = NIGHTS[n], v = await until(async () => { const x = await probe(next.key); return x.st || x.bridge ? x : null; }, 240000);
    ok(!!v && (n === 5 ? v.bridge : v.st === 'night'), `第${n}夜の引きのあと: ${n === 5 ? '橋' : `${next.kana}の語り`}へ(段 ${v ? v.step : '出ない'})`);
};
/** 第六夜の前の橋(語りが 数行)。第五夜の引きのあと、または 第六夜から入った時に出る */
const bridge = async () => {
    const v = await until(async () => { const x = await probe('hino'); return x.bridge || x.st ? x : null; }, 240000), lines = [], t = Date.now();
    ok(!!v && v.bridge && v.step === 'bridge', `第六夜の前に 橋が出る(段 ${v ? v.step : '出ない'})`);
    if (!v || !v.bridge) return;
    for (;;) {
        const x = await probe('');
        if (!x.bridge) break;
        if (Date.now() - t > 120000) throw new Error('橋: 進まない');
        if (x.line) lines.push(...await readLines('bridge', '[data-koe-bridge]', '', y => y.bridge)); else await wait(150);
    }
    ok(lines.length >= 3, `橋: ${lines.length}行 流れて、第六夜へ`);
};

// ── 続きから ──
/** 続きから(1): 日誌で 開き直す → 入口のボタンが 続きの字 → 押すと 同じ日誌 */
const reopenAtLog = async n => {
    const N = NIGHTS[n - 1], count = () => p.$eval('[data-koe-log] [data-koe-count]', x => x.dataset.koeCount).catch(() => ''), before = await count();
    await reopen();
    await door(`reopen-log${n}`, { back: true, want: N.kana }); await start();
    const v = await until(async () => { const x = await probe(N.key); return x.log || x.zero || x.st ? x : null; }, 120000);
    ok(!!v && v.log === String(n) && v.step === 'log', `続きから(第${n}夜の日誌で 開き直す): 同じ日誌から(段 ${v ? v.step : '出ない'})`);
    if (!v || !v.log) throw new Error('開き直したあと 日誌に戻らない');
    await need('[data-koe-log-next]', 8000, '日誌のボタン');
    const after = await count();
    ok(after === before, `続きから: 日誌の数が 変わらない(${before} → ${after})`);
};
/** 続きから(2): 遊びの頭で 開き直す → 語りを飛ばして 遊びから。開き直しは 負けに数えない */
const reopenAtTrial = async n => {
    const N = NIGHTS[n - 1];
    await reopen();
    await door(`reopen-n${n}`, { back: true, want: N.kana }); await start();
    const v = await until(async () => { const x = await probe(N.key); return x.st ? x : null; }, 240000), s = await save();
    ok(!!v && v.st === 'trial', `続きから(第${n}夜の 遊びの頭で 開き直す): 語りを飛ばして 遊びから(${v ? v.st : '出ない'})`);
    ok(!!s && s.at === n && s.loss === 0, `続きから: 開き直しは 負けに数えない(loss ${s ? s.loss : '無い'})`);
};

// ── 終わり ──
let sumLabel = '';
/** 七夜の覚え書き。done = 読み終えた人が 入口から開いた時(ボタンは 最後の頁へ) */
const sumPage = async done => {
    const v = await until(async () => { const x = await probe(''); return x.sum ? x : null; }, 120000);
    ok(!!v && v.step === 'sum', `${done ? '読み終えた人' : '第七夜の日誌のあと'}: 七夜の覚え書きが出る(段 ${v ? v.step : '出ない'})`);
    if (!v) throw new Error('七夜の覚え書きが出ない');
    await need('[data-koe-sum-next]', 8000, '七夜の覚え書きのボタン'); await wait(700);
    const d = await p.evaluate(() => { const g = document.querySelector('[data-koe-sum]'); return { rows: [...g.querySelectorAll('[data-koe-sum-row]')].map(x => x.dataset.koeSumRow), est: g.querySelector('[data-koe-est]')?.dataset.koeEst || '', label: g.querySelector('[data-koe-sum-next]')?.textContent.trim() || '' }; });
    if (!done) {
        const mine = tally.map(t => `${t.ok},${t.ok + t.again + t.ng}`);
        ok(d.rows.length === 7 && d.rows.join(' ') === mine.join(' '), `七夜の覚え書き: 夜ごとの「一度で , 全部」 ${d.rows.join(' ')}(この検査が数えた数 ${mine.join(' ')})`);
        note(`七夜の覚え書き: 見積もりの行 ${d.est || '無い'} ・ ボタン「${d.label}」`);
        sumLabel = d.label;
    }
    // この画面だけ 中を送って読む作り(7行は 低い画面に入りきらない。ボタンは 下に貼りつけてある)
    await look(done ? 'sum-done' : 'sum', '[data-koe-sum]', true);
    await press('[data-koe-sum-next]', async () => !(await probe('')).sum, '七夜の覚え書きのボタン');
    return d.label;
};
/** 終章(KoeTale)。話ごとに: 題の札 → 語り → ひとことを選ぶ → 語り → 名前の札。最後は おわりの札 */
const tale = async () => {
    const root = '[data-tale]', acts = [];
    let since = Date.now(), carded = false;
    for (;;) {
        const v = await probe('');
        if (fatal) throw new Error(fatal);
        if (v.last) break;
        const [id, st] = v.tale ? v.tale.split(':') : ['', ''], moved = async () => (await probe('')).tale !== v.tale;
        if (st === 'card') {
            if (!acts.includes(id)) acts.push(id);
            await wait(1900);
            if (!carded) { carded = true; const t = await p.$eval('[data-tale-card]', x => x.textContent).catch(() => ''); ok(v.step === 'tale' && t.includes('終章'), `終章: 題の札に「終章」(段 ${v.step})`); }
            await look(`tale-${id}-card`, root); await press('[data-tale-card]', moved, '終章の 題の札');
        } else if ((st === 'a' || st === 'b') && v.line) {
            await readLines(`tale-${id}-${st}`, root, '', x => x.tale === v.tale);
        } else if (st === 'say') {
            await wait(900); await look(`tale-${id}-say`, root); await press('[data-tale-pick="ok"]', moved, '終章の ひとこと');
        } else if (st === 'name') {
            await wait(1500); await look(`tale-${id}-name`, root); await press('[data-tale-name]', moved, '終章の 名前の札');
        } else if (st === 'fin') {
            await need('[data-tale-end]', 8000, 'おわりの札のボタン'); await shown('[data-tale-end]', 8000);
            const t = await p.$eval('[data-tale-end]', x => x.textContent.trim()).catch(() => '');
            ok(!!t && !t.includes('旅へ'), `終章: おわりの札のボタン「${t}」(旅へ戻る字ではない)`);
            await look('tale-fin', root); await press('[data-tale-end]', async () => (await probe('')).last, 'おわりの札のボタン');
        } else {
            // 部品を読んでいる間・絵を待っている間・ひとことが 大きく出ている間
            if (Date.now() - since > (v.tale ? 60000 : 240000)) throw new Error(`終章: 進まない(${v.tale || '部品が出ない'})`);
            await wait(150); continue;
        }
        since = Date.now();
    }
    const kept = await p.evaluate(k => localStorage.getItem(k), SOLO_TALE);
    ok(acts.length > 0 && kept === String(acts.length), `終章: ${acts.length}話 読んだ。読んだ所は この入口の鍵に残る(${SOLO_TALE} = ${kept})`);
};
const lastCount = () => p.$eval('[data-koe-last] [data-koe-count]', x => x.dataset.koeCount).catch(() => '');
/** 最後の頁。数は 七夜の合計。第1部への道が ここに1つだけ(押さない: 押すと 旅の頁へ行く) */
const lastPage = async () => {
    const v = await until(async () => { const x = await probe(''); return x.last ? x : null; }, 30000);
    if (!v) throw new Error('最後の頁が出ない');
    await need('[data-koe-first]', 8000, '第1部への道'); await wait(2400);   // 行と数が 順に出きるまで
    const way = await p.$$eval('[data-koe-last] a[href], [data-koe-last] button', x => x.map(e => e.getAttribute('href') || '(ボタン)')), count = await lastCount(), s = await save();
    const heard = tally.reduce((a, t) => a + t.ok + t.again, 0), clean = tally.reduce((a, t) => a + t.ok, 0);
    ok(v.step === 'last', `終章のあとに 最後の頁(段 ${v.step})`);
    ok(count === `${heard},${clean}`, `最後の頁: 聞き取れた声 , 一度で聞き取れた声 ${count || '無い'}(この検査が数えた数 ${heard},${clean})`);
    ok(way.length === 1 && way[0].startsWith('/word-duel/first'), `最後の頁: 押す所は 第1部への道 1つ(${way.join(' ')})`);
    ok(!!s && s.at === 9, `保存: 読み終えた印(at ${s ? s.at : '無い'})`);
    await look('last', '[data-koe-last]');
};
/** 続きから(3): 読み終えた人が 開き直す → 入口 → 七夜の覚え書き → 最後の頁。そのあと ?new で 最初から */
const reopenDone = async () => {
    const before = await lastCount(), first = labelNew;
    await reopen();
    const label = await door('reopen-done', { back: true, want: '日誌' }); await start();
    const go = await sumPage(true), v = await until(async () => { const x = await probe(''); return x.last ? x : null; }, 30000), after = await lastCount();
    ok(!!v && after === before && go !== sumLabel, `続きから(読み終えた人「${label}」): 七夜の覚え書き「${go}」→ 最後の頁(数 ${after || '無い'})`);
    await reopen(`${BASE}/word-monsters/koe?new`);
    const fresh = await door('new'), left = await p.evaluate((a, b) => [localStorage.getItem(a), localStorage.getItem(b)], SOLO, SOLO_TALE);
    ok(left[0] === null && left[1] === null && (!first || fresh === first), `?new: 進みが消えて、入口が はじめての形に戻る「${fresh}」`);
};

// ── 通す ──
const firstNight = Math.max(1, FROM), lastNight = Math.min(7, TO || 7), second = firstNight + 1 <= lastNight ? firstNight + 1 : 0;
try {
    const t = Date.now();
    await reopen(`${BASE}/word-monsters/koe`);
    const label = await door('door', FROM > 1 ? { back: true, want: FROM <= 7 ? NIGHTS[FROM - 1].kana : '終章' } : {});
    note(`入口が出るまで ${((Date.now() - t) / 1000).toFixed(1)}秒 ・ ボタン「${label}」`);
    const head = await p.evaluate(() => ({ title: document.title, og: document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '' }));
    ok(head.title.includes('声の国') && /\/duel\/koe\/og\.jpg$/.test(head.og), `入口: 頁の題「${head.title.slice(0, 20)}」と 共有の絵(${head.og.slice(-18) || '無い'})`);
    await start();
    if (FROM <= 1) await zero();
    for (let n = firstNight; n <= lastNight; n++) {
        if (n === 6) await bridge();
        if (n === second) { await walk(n, 'trial'); await reopenAtTrial(n); }
        await walk(n, 'log');
        await logPage(n);
        if (n === firstNight) await reopenAtLog(n);
        if (n === TO) break;
        await press('[data-koe-log-next]', async () => !(await probe('')).log, `第${n}夜の 日誌のボタン`);
        if (n === 7) await sumPage(false);   // 七つの夜を聞き終えた所で 覚え書き。そのあとに 第七夜の引き
        await walk(n, 'end');
        await endScreen(n);
    }
    if (!TO) { await tale(); await lastPage(); await reopenDone(); }
} catch (e) {
    ok(false, `止まった: ${String((e && e.message) || e).slice(0, 260)}`);
    await shot('NG');
    note(`その時の画面 ${JSON.stringify(await probe('').catch(() => null))}`);
}

// ── まとめ ──
await watch('おわり');   // 最後の画面のあとに 書かれた記録も 拾う
const paths = [...banned].filter(x => !x.startsWith('記録')), keys = [...banned].filter(x => x.startsWith('記録'));
ok(!paths.length, `「英語をとばす」「いったん離れる」と その目印が どの場面にも無い(見た場面 ${watched})${paths.length ? ' ' + paths.join(' / ') : ''}`);
ok(!keys.some(x => !x.includes('toeic:')), `旅の記録(duel:quest:v1 ・ duel:quest:rail:v1 ・ duel:koe:tale:v1)が 最後まで作られない${keys.length ? ' ' + keys.join(' / ') : ''}`);
ok(!keys.some(x => x.includes('toeic:')), '旅と共用の予想(toeic:items:v1)に 書かない');
ok(!errs.length, `画面のエラー ${errs.length}${errs.length ? ' ' + errs.slice(0, 3).join(' | ') : ''}`);
ok(!fit.bad.length, `おさまり(${W}x${H}): 見た場面 ${fit.seen} ・ だめ ${fit.bad.length} ・ 注意 ${fit.warn.length}`);
// 注意は 種類ごとに まとめて出す(数字だけ ちがう物は 1つに)
const kinds = new Map();
for (const w of fit.warn) for (const x of w.list) { const k = x.replace(/[0-9.]+/g, '#').slice(0, 44); kinds.set(k, (kinds.get(k) || 0) + 1); }
for (const [k, n] of [...kinds].sort((x, y) => y[1] - x[1]).slice(0, 8)) note(`注意 ${n}回: ${k}`);
if (OUT) fs.writeFileSync(`${OUT}/fit.json`, JSON.stringify({ size: `${W}x${H}`, seen: fit.seen, bad: fit.bad, warn: fit.warn }, null, 1));
note(`かかった時間 ${Math.round((Date.now() - T0) / 1000)}秒${OUT ? ` ・ 写真 ${shots}枚` : ''}`);
console.log(`だめ ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
