// 声の国の「別の入口」(/word-monsters/koe)を、はじめて来た人として 最後まで通す。
//   入口 → 前口上 → 夜ごとに[語り → 遊び → 灯台の日誌 → 引き](第六夜の前に 橋。第七夜は 日誌のあとに 七夜の覚え書き)→ 終章 → 最後の頁
// 2026-12-24 第1部を遊んでいない人が ボタン1つで 第2部・第3部を聞ける入口を足した。物語の部品は 旅と同じ物を使うので、
// 「旅の記録に さわらない」「戻る道と 英語を飛ばす道が どこにも出ない」「日誌の数が 答えた数と合う」を、1本の通しで確かめる。
// 同じ日の第3弾で 流れが変わった: 入口のすぐあとの「最初の瓶」は出さない / 第一夜は 負けの画面が無く、3本届くまで 瓶が足される /
//   日誌は「灯台の日誌」(箱は 第一夜が 届いた声の表、第二〜七夜が その夜の決まりの台詞)/ 見積もりの出し方は5つ / 第二夜と第三夜は 第一夜で届かなかった瓶の数だけ 初めから ゆるむ。
// 答えの引き方と待ち方は、夜ごとの検査(duel-koe-play / rai / oto / chiku / garan / hino / kori)から取った。画面を開かずに 字と数だけを照らす検査は duel-koe-solo-check.mjs。
// 使い方: (dev サーバーを起こしてから)
//   node scripts/duel-koe-solo-play.mjs [--base http://localhost:3043] [--w 390 --h 844] [--out <絵の置き場>] [--to n] [--from n] [--miss1 n] [--lose]
//   --out      場面ごとの写真(<out>/<通し番号>-<場面>.jpg)と、おさまりの一覧(<out>/fit.json)
//   --to n     n夜めの日誌まで(1〜7)
//   --from n   保存を作って n夜めから(2〜7。8 = 終章から。1 は 何も作らない = はじめての人)
//   --miss1 n  第一夜で 最初の n本を わざと外してから 3本当てる(0〜30。省くと 0 = 3本とも当てる。--from 2 以上とは 一緒に使えない)。
//              3 以上で 5本を使い切って 瓶が足される。9 以上で 出し直しの瓶に入り、一度めに届かなかった瓶が「聞き直して届いた」へ移る
//   --lose     第二夜で わざと1回負ける(雷3本の 9問とも外す)。引き直したあと、負けが1つ数えられて 切る鎖が減るかを見る(--from 3 以上・--to 1 とは 一緒に使えない)
// 見る事:
//   入口      押す所が1つだけ / 段の名前(data-step)が door / 絵と看板の組が 無線室(data-kind が radio)/ 題の上の小さい字と 看板の字 / 頁の題と 共有の絵(og.jpg)/
//             ボタンの字: はじめての人「聞く」・夜の途中で戻った人「第N夜を聞く」・日誌や引きで離れた人「続きを読む」・終章の途中「終章を読む」・読み終えた人「日誌を開く」/
//             「これまで」の行は 第二夜から終章までの人にだけ出る
//   前口上     入口を押すと すぐ ここ(最初の瓶は 出ない)/ 行が流れる(旅の語りの 頭と終わりの行は出ない)/ 題の札に「第一夜」(「第二部」ではない)/ 段の名前が pre
//   第一夜     1本めの前に 音の案内が 画面の上に出て、最初の答えで消える / 瓶は 決めた並びで出る(Part 2 の 7,28,11,13,10 → 31,8,20,24,29 → 30 → まだ届いていない瓶を 古い順に)/
//             5本を使い切って 3本届いていなければ、負けにならず 瓶が足される(足す間の字)/ 負けの画面と 負けへ進むボタン「つづける」は 1度も出ない / 音は 決めた並びで取りに行く /
//             届いた3本が 日誌の「届いた声」の表に 届いた順で並ぶ(左 = 問いの頭、右 = 正しい返事)/ 最初の瓶の印(保存の zero)は 付かない
//   夜ごと     題の札に「第N夜」/ 遊びの段の名前が nN / 正解で進めると 灯台の日誌(data-koe-log)/ 日誌の数 = この検査が数えた数 = 保存の数 /
//             日誌の形: 見出し「灯台の日誌　第N夜」・薄い字の行は 第二夜と第三夜だけ・第二〜七夜の箱は その夜の決まりの台詞(script.ts の RULE。名札は 第七夜だけ)・その夜の形式の行 /
//             見積もりに数えた問い(保存の heard)= この検査が数えた問い(第三夜と第四夜は数えない。第七夜は 放送ごとに 最初に答えた1問だけ)/
//             見積もりの行(data-koe-est): few(8問未満)・one(Part が1つだけ)・thin・range・floor。第三夜と第四夜は off。第七夜の日誌には 行が無く、ボタンが「七夜の覚え書きへ」/
//             「この数字について」が出た最初の日誌で 紙を 開いて閉じる / 日誌のボタン → 引き → 終わりの画面の押す所は1つ → 次の夜(保存の at が進む)
//   ゆるめ方   第二夜と第三夜の初めの段は、第一夜で「届かなかった」数で決まる(2本以上で1、4本以上で2): 第二夜は 切る鎖が 4 → 3 → 2本、第三夜は 1文で まちがえられる数が 3 → 4 → 5
//   橋        第五夜の引きのあと、第六夜の前に出る(5行。字は script.ts の BRIDGE)
//   終わり     第七夜の日誌のあとに 七夜の覚え書き(夜ごとの 形式・数・決まりの台詞・名札 / 「この先は、読む物語。」/ ボタン「物語の続きへ」)→ 第七夜の引き →
//             終章(題の札に「終章」。おわりの札のボタンは「最後の頁へ」)→ 最後の頁(見出し・数・第1部への道が1つ・保存の at が 9)
//   続きから   日誌で開き直す → 入口のボタンが「続きを読む」→ 同じ日誌 / 次の夜の 遊びの頭で開き直す → 「第N夜を聞く」→ 語りを飛ばして 遊びから(負けに数えない)/
//             終章の 2話めの頭で開き直す → 「終章を読む」→ 読みかけの話から /
//             読み終えて開き直す → 「日誌を開く」→ 七夜の覚え書き(ボタンは「最後の頁へ」)→ 最後の頁 / ?new で 最初から
//   どの場面でも 「英語をとばす」「いったん離れる」と その目印が無い / いまは出さない物(最初の瓶と その行・前の日誌の行・前の入口の行)の目印が無い /
//             旅の記録(duel:quest:v1・duel:quest:rail:v1・duel:koe:tale:v1)と 旅と共用の予想(toeic:items:v1)が作られない /
//             おさまり(scripts/duel-fit-lib.mjs: 切れ・はみ出し・小さい字と押す所)/ 画面のエラー 0
// だめが1つでもあれば 終了コード1。途中で止まった時は、その時の画面を <out>/<通し番号>-NG.jpg に残し、画面の段と 保存の中身を出す。
import fs from 'node:fs';
import vm from 'node:vm';
import puppeteer from 'puppeteer';
import ts from 'typescript';
import { fitLook } from './duel-fit-lib.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), W = +arg('--w', 390), H = +arg('--h', 844), OUT = arg('--out', ''), TO = +arg('--to', 0), FROM = +arg('--from', 0), MISS1 = +arg('--miss1', 0), LOSE = process.argv.includes('--lose');
if (!(Number.isInteger(TO) && TO >= 0 && TO <= 7) || !(Number.isInteger(FROM) && FROM >= 0 && FROM <= 8) || (TO && FROM > TO) || !(Number.isInteger(MISS1) && MISS1 >= 0 && MISS1 <= 30) || (MISS1 && FROM > 1) || (LOSE && (FROM > 2 || TO === 1))) {
    console.log('使い方: node scripts/duel-koe-solo-play.mjs [--base URL] [--w 390 --h 844] [--out dir] [--to 1〜7] [--from 1〜8] [--miss1 0〜30] [--lose]  (--from は --to 以下。--miss1 は 第一夜から通す時だけ。--lose は 第二夜を通す時だけ)');
    process.exit(2);
}
const wait = ms => new Promise(r => setTimeout(r, ms)), T0 = Date.now();
const pack = f => JSON.parse(fs.readFileSync(new URL(`../public/quest/${f}`, import.meta.url), 'utf8'));
const { p1: P1, p2: P2, p34: P34 } = pack('listen.json'), OTO = pack('oto.json'), DISC = pack('disc.json'), CUT = pack('kori-cut.json');
const RAIQ = P34.flatMap(x => x.qs.map((q, i) => ({ ...q, k: `${x.k}#${i}` }))), GROOVE = DISC.flatMap(d => d.g.map((g, i) => ({ ...g, k: `${d.k}#${i}` })));
/**
 * 入口が足した字(src/app/word-monsters/koe/script.ts)を、その場で JS に直して読む(型の字を落とすだけ。動く物を取りこんでいないファイルなので、これで足りる)。
 * 使うのは、物語から引いた長い字だけ: RULE = 夜ごとの決まりの台詞と名札 / HEAD = 第一夜の瓶の 問いの頭 / BRIDGE = 橋の行。画面の字と 一字ずつ 突き合わせる
 */
const { RULE, HEAD, BRIDGE } = (() => {
    const m = { exports: {} }, src = fs.readFileSync(new URL('../src/app/word-monsters/koe/script.ts', import.meta.url), 'utf8');
    vm.compileFunction(ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, ['module', 'exports', 'require'])(m, m.exports, () => ({}));
    return m.exports;
})();
if (!Array.isArray(RULE) || RULE.length !== 7 || RULE.some(r => !r || !r.text || !r.who) || !HEAD || typeof HEAD !== 'object' || !Array.isArray(BRIDGE)) {
    console.log('script.ts の形が変わった(RULE の7本・HEAD・BRIDGE のどれかが読めない)。この検査の読み方を直す'); process.exit(2);
}

/** 夜ごとの部品。key = 目印の頭(data-koe / data-rai …)/ go = 引きの終わりの 先へ進むボタン / hold = 題の札が 出きるまで(ミリ秒。夜ごとの検査と同じ)/ tag = 日誌と 七夜の覚え書きに出る その夜の形式 */
const NIGHTS = [
    { key: 'koe', kana: '第一夜', go: 'down', hold: 3300, tag: 'Part 2 形式' },
    { key: 'rai', kana: '第二夜', go: 'chase', hold: 1900, tag: 'Part 3 形式' },
    { key: 'oto', kana: '第三夜', go: 'seek', hold: 2200, tag: '速さ' },
    { key: 'chiku', kana: '第四夜', go: 'on', hold: 2300, tag: '聞き落とし' },
    { key: 'garan', kana: '第五夜', go: 'on', hold: 2300, tag: 'Part 1 形式' },
    { key: 'hino', kana: '第六夜', go: 'on', hold: 5200, tag: 'Part 2 形式(音のひっかけ)' },
    { key: 'kori', kana: '第七夜', go: 'on', hold: 2600, tag: 'Part 4 形式' },
];
/** 語りの行が流れる場面(押して送る) */
const LINES = new Set(['night', 'meet', 'down', 'up', 'trap', 'mem', 'last', 'far', 'lie', 'open', 'back', 'after']);
/** 見積もりの行を出さない日誌: 第三夜と第四夜は 本番に無い形なので 断りの1行(off)。第七夜は すぐ次の 七夜の覚え書きに出るので、行そのものが無い */
const EST_OFF = [3, 4], EST_NONE = [7];
/** 画面に出るはずの 短い字(入口・ボタン・見出し)。src/app/word-monsters/koe/script.ts を直した時は、ここも直す */
const SAY = {
    doorKind: 'radio', doorSmall: 'TOEIC L&R のリスニングに近い形式で進む物語', doorLine: 'だれか、まだ 聞いていますか。', sofar: 'これまで',
    go: '聞く', goNight: kana => `${kana}を聞く`, goRead: '続きを読む', goTale: '終章を読む', goDone: '日誌を開く',
    hint: '聞こえないときは、音量と消音モードを確かめてください', more: '待って。瓶なら、まだ集められる', jar: 'つぎの瓶へ', howl: '……狼が、息を吸った', giveUp: 'つづける',
    logHead: kana => `灯台の日誌　${kana}`, off: 'この夜は、見積もりに数えません', logGo: '夜の続きへ', logGoSum: '七夜の覚え書きへ',
    sumHead: '七夜の覚え書き', sumTale: 'この先は、読む物語。', sumGo: '物語の続きへ', sumGoLast: '最後の頁へ', taleEnd: '最後の頁へ', lastHead: '灯台の日誌　最後の頁',
};
const SOLO = 'duel:koe:solo:v1', SOLO_TALE = 'duel:koe:solo:tale:v1', SOLO_ROOT = '[data-koe-solo]';
/** この入口から 作ってはいけない記録: 旅の進み・旅の道すじ・旅の中の続きの話・旅と共用の予想 */
const BAN_KEYS = ['duel:quest:v1', 'duel:quest:rail:v1', 'duel:koe:tale:v1', 'toeic:items:v1'];
/** どの画面にも 出てはいけない字と目印(英語を飛ばす道・戻る道) */
const BAN_TEXT = ['英語をとばす', 'いったん離れる'], BAN_MARK = ['[data-koe-skip]', '[data-tale-leave]', ...NIGHTS.map(x => `[data-${x.key}-leave]`)];
/** いまは出さない物の目印: 最初の瓶と、それを拾った人にだけ出していた 日誌と最後の頁の行 / 前の日誌の「本番の形式」の行 / 前の入口の 形式の行 */
const GONE_MARK = ['[data-koe-zero]', '[data-koe-log-bottle]', '[data-koe-last-bottle]', '[data-koe-real]', '.ks-door-form'];
/** 旅の第一夜の語り(Koe.tsx の NIGHT)の 最初と最後の行。第1部の話なので、前口上では流さない */
const OLD_LINES = ['言葉が戻った、その夜。', '言葉は、戻った。消えたのは、声のほうだった。'];
/** 台詞には 折り返しを決める 見えない字が入っている事がある。くらべる前に落とす */
const bare = t => t.replace(/[\u200B\u2060]/g, '');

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
// 第一夜の瓶の音を 取りに行った順(手持ちの5本ずつ。足した瓶は 足した時に取りに行く)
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
/** ゆっくり出てくる物が 見えるまで待つ(見えないうちに押して、写真に写らないのを避ける) */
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
            oops: !!q('[data-koe-oops]'), step: solo ? solo.dataset.step || '' : '', door: !!q('[data-koe-door]'), zero: !!q('[data-koe-zero]'), bridge: !!q('[data-koe-bridge]'),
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
    }, BAN_KEYS, BAN_TEXT, [...BAN_MARK, ...GONE_MARK]).catch(() => null);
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

/**
 * この検査が 画面で見た答えを数える。入口と同じく「その問いへの 最初の答え」だけ。
 * 聞き直しは使わないので、again が増えるのは 第一夜で 一度めに届かなかった瓶が あとで届いた時だけ(koeBottle が ng から 1つ移す)
 */
const tally = NIGHTS.map(() => ({ ok: 0, again: 0, ng: 0 })), counted = new Set();
/**
 * 見積もりに数える問い(保存の heard と 突き合わせる)。入口の決まり: 本番に近い形式の問い(鍵が t10-p1〜p4)を 初めて聞いた時の、最初の答えだけ。
 * 数えない物: 第三夜の文(oto-…)と 第四夜の溝(disc-…)/ 前に もう出た問い / 第四夜のレコードで聞いた放送の問い / 第三夜で 速い声で聞いた音の問い / 第七夜の 同じ放送の2問め
 */
const est = {}, discs = new Set(), fast = new Set();
const mark = (n, k, hit) => {
    const id = `${n}/${k}`; if (counted.has(id)) return;
    const before = k in est || [...counted].some(x => x.slice(x.indexOf('/') + 1) === k);
    counted.add(id); tally[n - 1][hit ? 'ok' : 'ng']++;
    if (n === 3) fast.add(k.split('-')[1]);
    if (n === 4) discs.add(k.split('#')[0]);
    const talk = /^t10-p4-(\d+-\d+)/.exec(k), p2 = /^t10-p2-(\d+)$/.exec(k), cast = n === 7 ? `${k.split('#')[0]}#` : '';
    if (!/^t10-p[1-4]-/.test(k) || before || (talk && discs.has(`disc-${talk[1]}`)) || (p2 && fast.has(p2[1])) || (cast && Object.keys(est).some(h => h.startsWith(cast)))) return;
    est[k] = hit ? 1 : 0;
};
/** 見積もりの行(data-koe-est と data-koe-band)が、この検査が数えた問いと合うか。few = 8問未満 / one = Part が1つだけ / その先は thin・range・floor のどれか(幅の計算は band.ts の仕事。ここは 形だけ見る) */
const estLook = d => {
    const ks = Object.keys(est), n = ks.length, k = ks.filter(x => est[x]).length, parts = new Set(ks.map(x => x.slice(0, 6))).size;
    const [lo, hi, bk, bn] = (d.band || '').split(',').map(Number), kinds = n < 8 ? ['few'] : parts < 2 ? ['one'] : ['thin', 'range', 'floor'];
    const shape = d.est === 'range' ? lo >= 5 && hi > lo && hi <= 495 : d.est === 'floor' ? lo >= 5 && lo <= 495 && hi === 0 : lo === 0 && hi === 0;
    return { good: kinds.includes(d.est) && shape && bk === k && bn === n, want: kinds.join(' か '), n, k };
};
/** 第二夜と第三夜に 入口が渡す「ゆるめる段」(0〜2): 第一夜で 届かなかった瓶が 2本以上で1、4本以上で2。そこへ その夜に負けた回数を足す */
const easeOf = lost => Math.min(2, (tally[0].ng >= 4 ? 2 : tally[0].ng >= 2 ? 1 : 0) + lost);

// ── 入口 ──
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
/** 入口の画面。want = ボタンに出ているはずの字(省くと はじめての人の「聞く」)/ recap = 「これまで」の行が 出ているはずか */
const door = async (tag, { want = SAY.go, recap = false } = {}) => {
    await need('[data-koe-start]', 150000, '入口のボタン');
    // サーバーが描いた形が 先に出る。押して動くのは、部品が つながってから
    if (!await until(() => p.evaluate(() => Object.keys(document.querySelector('[data-koe-start]') || {}).some(k => k.startsWith('__reactProps'))), 90000)) throw new Error('入口のボタンが 押せるようにならない');
    const read = () => p.$eval('[data-koe-start]', x => x.textContent.trim()).catch(() => '');
    // 続きから入る人のボタンと「これまで」の行は、この端末の進みを読んだあとで 替わる
    if (want !== SAY.go) await until(async () => (await read()) === want, 6000); else await wait(500);
    const label = await read(), v = await probe(''), seen = await pressables();
    const d = await p.evaluate(() => { const q = s => document.querySelector(s), t = s => q(s)?.textContent.trim() || ''; return { kind: q('[data-koe-door]')?.dataset.kind || '', small: t('.ks-door-small'), line: t('.ks-door-line'), recap: t('.ks-door-recap') }; });
    ok(v.door && v.step === 'door', `${tag}: 入口が出る(段 ${v.step || '無い'})`);
    ok(seen.length === 1 && seen[0].startsWith('*'), `${tag}: 押す所は1つだけ${seen.length === 1 ? '' : `(見えている押す所: ${seen.join(' / ') || '無い'})`}`);
    ok(label === want, `${tag}: ボタンの字「${label}」${label === want ? '' : `(「${want}」のはず)`}`);
    ok(d.kind === SAY.doorKind && d.small === SAY.doorSmall && d.line === SAY.doorLine, `${tag}: 絵と看板の組 ${d.kind || '無い'} ・ 題の上の小さい字「${d.small}」・ 看板「${d.line}」`);
    ok(recap ? d.recap.startsWith(SAY.sofar) && d.recap.length > SAY.sofar.length + 4 : !d.recap, `${tag}: 「${SAY.sofar}」の行は ${recap ? '出る' : '出ない'}${d.recap ? `(${d.recap.slice(0, 26)})` : ''}`);
    await wait(900);   // 題とボタンが ゆっくり出る
    await look(tag, '[data-koe-door]');
    return label;
};
/** 入口のボタンを押す。押しても 入口が残っていたら もう一度 */
const start = async () => {
    for (let i = 0; i < 4 && await has('[data-koe-door]'); i++) { await tap('[data-koe-start]'); await until(async () => !(await has('[data-koe-door]')), 2500); }
    if (await has('[data-koe-door]')) throw new Error('入口のボタンを押しても 始まらない');
};
/** はじめての人が 入口を押したあと。すぐ 前口上(第一夜の語り)が始まる。前に ここに在った「最初の瓶」は 出ない */
const afterDoor = async () => {
    const v = await until(async () => { const x = await probe('koe'); return x.zero || x.st ? x : null; }, 240000);
    if (!v) throw new Error('入口のボタンのあと、前口上が出ない');
    ok(!v.zero && v.step === 'pre' && v.st === 'night', `入口を押すと すぐ 前口上(段 ${v.step || '無い'} ・ 場面 ${v.st || '無い'})。最初の瓶は 出ない${v.zero ? '(出た)' : ''}`);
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
/** 第一夜の瓶の並び(模試10 の Part 2 の番号。draw.ts の FREE_P2)。この順に 5本ずつ出る */
const FREE = [7, 28, 11, 13, 10, 31, 8, 20, 24, 29, 30].map(x => `t10-p2-${x}`);
/** 手持ち(出た順の鍵)を使い切った時に 足されるはずの瓶: まだ出していない瓶を 並びの順に5本まで。11本とも出したあとは、まだ届いていない瓶を 最後に出たのが古い順に5本まで(draw.ts の koeNext の決まり) */
const koeMore = (have, caught) => { const rest = FREE.filter(k => !have.includes(k)); return (rest.length ? rest : FREE.filter(k => !caught.includes(k)).sort((x, y) => have.lastIndexOf(x) - have.lastIndexOf(y))).slice(0, 5); };
/** ページの中で走る: 瓶を足している間の字(data-koe-wait="more")は すぐ消える事があるので、出た時の字を覚える見張りを、押す前に仕掛ける */
const watchWait = () => {
    window.__koeWait = '';
    const o = new MutationObserver(() => { const e = document.querySelector('[data-koe-wait="more"]'); if (e) window.__koeWait = e.textContent || ''; });
    o.observe(document.body, { childList: true, subtree: true });
    window.__koeWaitOff = () => { o.disconnect(); return window.__koeWait; };
};
/**
 * 第一夜の覚え。hand = 出るはずの瓶(出る順)/ caught = 届いた瓶(届いた順)/ late = 一度めに届かず、まだ届いていない瓶 / no = 答えた本数 / said = 答えた瓶と 当たり外れ /
 * order・plan・label = 決めた並び・当たり外れのつもり・ボタンの字と ちがった回数 / giveUp = 負けへ進む字「つづける」が出た回数
 */
const koe = { hand: [], caught: [], late: new Set(), no: 0, said: [], order: 0, plan: 0, label: 0, giveUp: 0 };
/** 第一夜: 瓶1本。最初の --miss1 本は わざと外す。負けの画面は無く、手持ちを使い切ると 瓶が足される */
const koeBottle = async n => {
    const root = '[data-koe]';
    if (koe.no >= koe.hand.length) {
        const had = koe.hand.length; koe.hand.push(...koeMore(koe.hand, koe.caught));
        if (had) {
            await need('[data-koe-open]', 40000, '足した瓶の栓');
            const told = await p.evaluate(() => (window.__koeWaitOff ? window.__koeWaitOff() : '')).catch(() => ''), jars = await p.$$eval('[data-koe-jars] > *', x => x.length).catch(() => 0);
            ok(jars === koe.hand.length, `第一夜: ${had}本 使い切って 届いたのは ${koe.caught.length}本 → 負けにならず、瓶が足される(瓶の列 ${had} → ${jars}本。${koe.hand.length}本のはず)`);
            ok(told === SAY.more, `第一夜: 瓶を足す間の字「${told || '出なかった'}」`);
        }
    }
    await need('[data-koe-open]', 40000, '瓶の栓');
    const no = ++koe.no, tag = `n${n}-b${no}`, want = P2.find(x => x.k === koe.hand[no - 1]), miss = no <= MISS1;
    if (no === 1) {
        // 1本めの前: 音の案内が 画面の上に浮かぶ(狼の前に立って 1.4秒してから、1秒かけて)。押す所ではない
        await shown('[data-koe-hint]', 6000);
        const h = await p.evaluate(() => { const e = document.querySelector('[data-koe-hint]'); if (!e) return null; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { t: e.textContent.trim(), px: parseFloat(s.fontSize) || 0, on: s.display !== 'none' && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, dead: s.pointerEvents === 'none' }; }).catch(() => null), o = await opaque('[data-koe-hint]');
        ok(!!h && h.t === SAY.hint && h.on && o > .9 && h.px >= 12 && h.dead, `第一夜: 1本めの前に 音の案内が 画面の上に出る「${h ? h.t : '無い'}」${h ? `(${h.px}px ・ 濃さ ${o.toFixed(2)}${h.on ? '' : ' ・ 画面に入っていない'}${h.dead ? '' : ' ・ 押せてしまう'})` : ''}`);
    }
    // 1本めの写真と おさまりは、音の案内も入るように 入口の箱ごと見る
    await wait(500); await look(`${tag}-wait`, no === 1 ? SOLO_ROOT : root); await tap('[data-koe-open]');
    await need('[data-koe-abc="0"]', 10000, '返事 A〜C'); await wait(1600); await look(`${tag}-listen`, no === 1 ? SOLO_ROOT : root);
    await tap(`[data-koe-abc="${want ? (miss ? (want.a + 1) % 3 : want.a) : 0}"]`);
    const res = await until(() => p.$eval('[data-koe-res]', x => ({ r: x.dataset.koeRes, t: x.textContent, go: x.querySelector('[data-koe-next]')?.textContent.trim() || '' })), 8000);
    if (!res) throw new Error('第一夜: 瓶の答えが出ない');
    // 答えのあとは 問いの文が出る。そこから 本当に出ていた問いを引いて、数える
    const real = P2.find(x => res.t.includes(x.p)), hit = res.r === 'ok', k = real ? real.k : `?b${no}`;
    koe.said.push(`${k.replace('t10-p2-', '')}${hit ? 'o' : 'x'}`);
    if (!want || !real || want.k !== real.k) { koe.order++; note(`第一夜: ${no}本めが 決めた並びと ちがう(決めた並びの瓶 ${want ? want.k : '無い'} ・ 出ていた問い ${real ? real.k : '読めない'})`); }
    if (miss === hit) { koe.plan++; note(`第一夜: ${miss ? '外す' : '当てる'}つもりの ${no}本めが ${hit ? '当たった' : '外れた'}(${k})`); }
    // 入口と同じ数え方。届いた瓶は 届いた順に覚える。一度めに届かなかった瓶が あとで届いたら「届かなかった」から「聞き直して届いた」へ 1つ移す(瓶1本は 1つの欄にだけ入る)。
    // その夜の数と 見積もりに入れるのは、その瓶への 最初の答えだけ
    if (hit && koe.caught.length < 3 && !koe.caught.includes(k)) { if (koe.late.delete(k)) { tally[n - 1].again++; tally[n - 1].ng--; } koe.caught.push(k); }
    if (!counted.has(`${n}/${k}`)) { if (!hit) koe.late.add(k); mark(n, k, hit); }
    if (no === 1) ok(!(await has('[data-koe-hint]')), '第一夜: 最初の答えを出すと 音の案内は消える');
    // 3本めが届くまで、ボタンは いつも「つぎの瓶へ」。負けへ進む「つづける」は 出ない
    const done = koe.caught.length >= 3, go = done ? SAY.howl : SAY.jar;
    if (res.go === SAY.giveUp) koe.giveUp++;
    if (res.go !== go) { koe.label++; note(`第一夜: ${no}本めのあとのボタンの字「${res.go}」(「${go}」のはず)`); }
    await wait(1300); await look(`${tag}-${res.r}`, root);
    if (!done && koe.no >= koe.hand.length) await p.evaluate(watchWait);
    await tap('[data-koe-next]'); await wait(250);
};
/** 第二夜の覚え。si = いまの引きで 何本めの雷か(0 から)/ lost = この夜に負けた回数 / wrong = わざと外した問いの数 */
const rai = { si: 0, lost: 0, wrong: 0 };
/** 第二夜: 雷1本(光で 問いを3つ読む → 声を聞いて 3つ答える → 答え合わせ3つ)。--lose の時は、最初の引きの3本を ぜんぶ外す */
const raiThunder = async n => {
    const root = '[data-rai]', lose = LOSE && !rai.lost;
    await need('[data-rai-begin]', 40000, '雷を待つボタン'); await wait(500);
    if (!rai.si) {
        // 1本めの雷の前に、切る鎖の数が出る(もとは4本。ゆるめる段だけ減って、2本まで)
        const e = easeOf(rai.lost), want = `鎖は、あと${Math.max(2, 4 - e)}本。`, tell = await p.$eval('[data-rai-tell]', x => x.textContent.trim()).catch(() => '');
        ok(tell === want, `第${n}夜: ${rai.lost ? '負けて 引き直したあと、' : ''}切る鎖の数「${tell}」(第一夜で 届かなかった瓶 ${tally[0].ng}本${rai.lost ? ` ・ この夜の負け ${rai.lost}回` : ''} → ゆるめる段 ${e} →「${want}」のはず)`);
    }
    await look(`n${n}-wait`, root); await tap('[data-rai-begin]');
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
        await tap(`[data-rai-c="${q ? (lose ? (q.a + 1) % q.c.length : q.a) : 0}"]`); await wait(340);
    }
    await look(`n${n}-picked`, root); await tap('[data-rai-decide]');
    for (let i = 0; i < 3; i++) {
        // 答えの札は 問いごとに 作り直される。見た札に 印を付けて、次の札を待つ
        const r = await until(() => p.evaluate(() => { const e = document.querySelector('[data-rai-res]:not([data-seen])'); if (!e) return ''; e.dataset.seen = '1'; return e.dataset.raiRes || ''; }), 8000);
        if (!r) throw new Error(`第二夜: 答え${i + 1} が出ない`);
        const hit = r === 'ok';
        mark(n, qs[i] ? qs[i].k : `?r${counted.size}`, hit);
        if (lose && !hit) rai.wrong++;
        if (hit === lose) note(`第二夜: ${lose ? '外す' : '当てる'}つもりの問いが ${hit ? '当たった' : '外れた'}(${qs[i] ? qs[i].k : '?'})`);
        await wait(900); await look(`n${n}-rev${i}`, root); await tap('[data-rai-next]'); await wait(220);
    }
    rai.si++;
};
let voices = 0;
/** 第三夜: 文1つ(速い声の語を 聞こえた順に つかむ) */
const otoVoice = async n => {
    const root = '[data-oto]', tag = `n${n}-v${++voices}`;
    await need('[data-oto-go]', 40000, '追いかけるボタン'); await wait(700); await look(`${tag}-wait`, root); await tap('[data-oto-go]');
    if (!await until(async () => (await probe('oto')).ph === 'run', 8000)) throw new Error('第三夜: 声が流れない');
    await wait(900); await look(`${tag}-run`, root);
    if (voices === 1) {
        // 1文で まちがえられる数(点の数。もとは3つ。ゆるめる段だけ増える)。まだ 1語も つかんでいないので、残りも 同じ数
        const e = easeOf(0), m = await p.evaluate(() => { const x = document.querySelector('[data-oto-panel] [aria-label^="あと"]'); return x ? { say: x.getAttribute('aria-label') || '', dots: x.children.length } : null; }).catch(() => null);
        ok(!!m && m.dots === 3 + e && m.say === `あと${3 + e}回まちがえられる`, `第${n}夜: 1文で まちがえられる数 ${m ? `${m.dots}(${m.say})` : '読めない'}(第一夜で 届かなかった瓶 ${tally[0].ng}本 → ゆるめる段 ${e} → ${3 + e} のはず)`);
    }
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

const lostAt = NIGHTS.map(() => 0);
/** 負けた画面。来てよいのは --lose の時の 第二夜の1回だけ。第一夜には 負けの画面が無い(瓶が足される)。正解で進めている夜に来たら、答えの引き方が合っていない */
const lost = async n => {
    const key = NIGHTS[n - 1].key, retry = `[data-${key}-retry]`, all = lostAt.reduce((x, y) => x + y, 0);
    await need(retry, 8000, 'もう一度のボタン'); await wait(1800); await look(`n${n}-lost${all}`, `[data-${key}]`);
    lostAt[n - 1]++;
    if (all >= 4) throw new Error(`第${n}夜: 何度も負ける(答えの引き方が 合っていない)`);
    if (LOSE && n === 2 && !rai.lost) {
        ok(rai.wrong === 9, `わざと負ける: 第二夜で ${rai.wrong}問 外して 負けの画面(雷3本 × 3問 = 9問のはず)`);
        rai.lost++; rai.si = 0;
        await tap(retry);
        // 引き直した所で、入口が 負けを1つ数える(つぎは 切る鎖が減る。その数は つぎの雷の前で見る)
        const s = await until(async () => { const x = await save(); return x && x.loss >= 1 ? x : null; }, 6000), now = await save();
        ok(!!s && s.loss === 1, `わざと負ける: 引き直すと 保存の loss が 1(${now ? now.loss : '無い'})`);
    } else {
        ok(false, n === 1 ? '第一夜に 負けの画面が出た(3本届くまで 瓶が足されるはず)' : `第${n}夜: 正解を選んでいるのに 負けた`);
        if (n === 2) { rai.lost++; rai.si = 0; }
        await tap(retry);
    }
    await until(async () => (await probe(key)).st !== 'lost', 5000); await wait(600);
};

// ── 夜を進める ──
const DID = NIGHTS.map(() => new Set());
/** いまの夜を、決めた所まで進める。goal = 'trial'(遊びの頭)/ 'log'(灯台の日誌が出る)/ 'end'(引きの終わりの画面) */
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
            if (n === 1 && st === 'night') pre.push(...lines.map(bare));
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
/** 日誌が 出きるまで待つ。ボタンは 0.9秒 遅れて出る。数と見積もりの行は 2秒ほどかけて 順に出る。第一夜の「届いた声」の返事は、問題の束を読んでから入る */
const logReady = async n => {
    await need('[data-koe-log-next]', 8000, '日誌のボタン'); await wait(2300);
    if (n === 1) await until(() => p.evaluate(() => { const r = [...document.querySelectorAll('[data-koe-caught-row] dd')]; return r.length > 0 && r.every(e => e.textContent.trim()); }), 4000);
};
/** 日誌の画面を 1回で読む。ページの中で走る */
const logRead = () => {
    const g = document.querySelector('[data-koe-log]'), q = s => g.querySelector(s), t = s => q(s)?.textContent.trim() || '', e = q('[data-koe-est]'), rule = q('[data-koe-rule]');
    return {
        count: q('[data-koe-count]')?.dataset.koeCount || '', est: e ? e.dataset.koeEst || '' : '', band: e ? e.dataset.koeBand || '' : '', estText: e ? e.textContent.trim() : '', about: !!q('[data-koe-about]'),
        head: t('.ks-head'), btn: g.querySelectorAll('button:not([data-koe-about]), a[href]').length, go: t('[data-koe-log-next]'), faint: g.querySelectorAll('.ks-faint p').length, story: g.querySelectorAll('.ks-story').length, tag: t('[data-koe-tag]'),
        caught: q('[data-koe-caught]') ? [...g.querySelectorAll('[data-koe-caught-row]')].map(r => ({ k: r.dataset.koeCaughtRow || '', dt: r.querySelector('dt')?.textContent || '', dd: r.querySelector('dd')?.textContent || '' })) : null,
        rule: rule ? { night: rule.dataset.koeRule || '', text: rule.querySelector('.ks-rule')?.textContent || '', who: rule.querySelector('small')?.textContent || '' } : null,
    };
};
/** 2つの「見積もりに数えた問い」の ちがい(無ければ '') */
const heardDiff = (kept, mine) => {
    const out = [...Object.keys(kept).filter(k => !(k in mine)).map(k => `保存にだけ在る ${k}`), ...Object.keys(mine).filter(k => !(k in kept)).map(k => `保存に無い ${k}`), ...Object.keys(mine).filter(k => k in kept && kept[k] !== mine[k]).map(k => `${k} が 保存では ${kept[k]}、この検査では ${mine[k]}`)];
    return out.length ? ` ・ ちがい: ${out.slice(0, 6).join(' / ')}${out.length > 6 ? ` ほか${out.length - 6}` : ''}` : '';
};
let aboutSeen = false;
/** 灯台の日誌。数は この検査が数えた数・保存の数と 突き合わせる */
const logPage = async n => {
    const N = NIGHTS[n - 1], v = await probe(''), t = tally[n - 1], mine = `${t.ok},${t.again},${t.ng}`;
    ok(v.log === String(n) && v.step === 'log', `第${n}夜: 遊びのあとに 灯台の日誌(data-night ${v.log || '無い'} ・ 段 ${v.step})`);
    await logReady(n);
    const d = await p.evaluate(logRead), s = await save(), k = s && s.nights ? s.nights[n - 1] : null, kept = k ? `${k.ok},${k.again},${k.ng}` : '無い';
    ok(d.count === mine && kept === mine, `第${n}夜: 日誌の数 ${d.count || '無い'} = この検査が数えた数 ${mine} = 保存の数 ${kept}(一度で・聞き直して・届かなかった)`);
    if (n === 1) {
        note(`第一夜: 答えた瓶(Part 2 の番号。o = 届いた ・ x = 届かなかった)${koe.said.join(' ')}`);
        ok(!koe.plan && koe.caught.length === 3, `第一夜: 最初の ${MISS1}本を外して そのあと 3本当てる、の通りに進んだ(答えた瓶 ${koe.no}本 ・ つもりと ちがった瓶 ${koe.plan})`);
        ok(!koe.order, `第一夜: 瓶は 決めた並びで出る(${koe.hand.slice(0, koe.no).map(x => x.replace('t10-p2-', '')).join(',')}${koe.order ? ` ・ ちがった瓶 ${koe.order}本` : ''})`);
        ok(!lostAt[0] && !koe.giveUp && !koe.label, `第一夜: 負けの画面も 負けへ進むボタン「${SAY.giveUp}」も 1度も出ない(負けの画面 ${lostAt[0]}回 ・「${SAY.giveUp}」${koe.giveUp}回 ・ ほかの字のちがい ${koe.label - koe.giveUp}回)`);
        // 音は 手持ちの5本ずつ 取りに行く。足した瓶は 足した時に。出し直しの瓶は もう読んであるので、取りに行かない
        const got = [...new Set(aus)], wantAu = FREE.slice(0, koe.no <= 5 ? 5 : koe.no <= 10 ? 10 : 11).map(x => P2.find(q => q.k === x)?.au || x);
        ok(got.join() === wantAu.join(), `第一夜: 音は 決めた並びで取りに行く(${got.map(x => x.replace(/^.*p2-(\d+)\.mp3$/, '$1')).join(',')})`);
        const rows = d.caught || [], want = koe.caught.map(x => P2.find(q => q.k === x));
        const same = rows.length === 3 && want.length === 3 && rows.every((r, i) => !!want[i] && r.k === want[i].k && !!r.dt && r.dt === HEAD[r.k] && want[i].p.startsWith(r.dt) && r.dd === want[i].c[want[i].a]);
        ok(same && !d.rule, `第一夜: 日誌の箱は「届いた声」。届いた3本が 届いた順に並ぶ(左 = 問いの頭、右 = 正しい返事): ${rows.map(r => `${r.k.replace('t10-p2-', '')} ${r.dt} | ${r.dd}`).join(' / ') || '無い'}`);
        ok(!!s && JSON.stringify(s.caught) === JSON.stringify(koe.caught) && s.zero === 0, `第一夜: 保存の 届いた瓶 ${s ? JSON.stringify(s.caught) : '無い'} ・ 最初の瓶の印は 付かない(zero ${s ? s.zero : '無い'})`);
    } else {
        const r = RULE[n - 1], who = n === 7 ? r.who : '';
        ok(!!d.rule && d.rule.night === String(n) && d.rule.text === r.text && d.rule.who === who && !d.caught, `第${n}夜: 日誌の箱は「覚え書き」。その夜の決まりの台詞「${d.rule ? d.rule.text : '無い'}」${n === 7 ? `と 名札「${d.rule ? d.rule.who : ''}」` : d.rule && d.rule.who ? `(名札「${d.rule.who}」が出ている)` : '(名札は出ない)'}`);
        if (LOSE && n === 2) ok(t.ok === 3 && t.ng === 9, `わざと負ける: 9問 外して負け、引き直して 雷1本(3問)で通る(当たり ${t.ok} ・ 外れ ${t.ng})`);
        else ok(t.ok > 0 && t.ng === 0, `第${n}夜: 束から引いた答えで 全部 一度で通った(当たり ${t.ok} ・ 外れ ${t.ng})`);
    }
    ok(d.head === SAY.logHead(N.kana) && d.btn === 1 && d.go === (n === 7 ? SAY.logGoSum : SAY.logGo), `第${n}夜: 日誌の見出し「${d.head}」、押す所は1つ(${d.btn})「${d.go}」`);
    ok(d.story === 2 && (n === 2 || n === 3 ? d.faint > 0 : d.faint === 0) && d.tag === N.tag, `第${n}夜: 日誌の形 = 薄い字の行 ${d.faint}(第二夜と第三夜だけ)・ その夜に書き足した行 ${d.story} ・ その夜の形式「${d.tag}」`);
    const heard = (s && s.heard) || {}, e = estLook(d);
    ok(!!s && !!s.heard && !heardDiff(heard, est), `第${n}夜: 見積もりに数えた問い(保存の heard)${Object.keys(heard).length}問 = この検査が数えた ${e.n}問(一度で ${e.k})${heardDiff(heard, est)}`);
    if (EST_NONE.includes(n)) ok(!d.est, `第${n}夜: 日誌に 見積もりの行は 無い(すぐ次の 七夜の覚え書きに出る)${d.est ? `(${d.est} が出ている)` : ''}`);
    else if (EST_OFF.includes(n)) ok(d.est === 'off' && d.estText === SAY.off, `第${n}夜: 見積もりの行は off「${d.estText}」`);
    else ok(e.good && d.about === (d.est !== 'few' && d.est !== 'one'), `第${n}夜: 見積もりの行 ${d.est || '無い'}(下,上,一度で,問数 = ${d.band || '無い'})。この検査が数えた ${e.k} / ${e.n}問なら ${e.want} ・「この数字について」は ${d.about ? '出る' : '出ない'}`);
    await look(`log${n}`, '[data-koe-log]');
    // 「この数字について」が出た最初の日誌で、断り書きの紙を 開いて閉じる(紙の文は 低い画面では 中を送って読む作り)
    if (d.about && !aboutSeen) {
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
/** 第六夜の前の橋(語りが5行)。第五夜の引きのあと、または 第六夜から入った時に出る */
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
    // 読んでいる途中で 同じ行を 続けて拾う事があるので、続いた同じ行は 1つに数える
    const got = lines.map(bare).filter((x, i, a) => x !== a[i - 1]), want = BRIDGE.map(l => l.t);
    ok(got.length === 5 && got.join('\n') === want.join('\n'), `橋: ${got.length}行 流れて(script.ts の BRIDGE の ${want.length}行と 同じ字)、第六夜へ。1行め「${(got[0] || '').slice(0, 18)}」`);
};

// ── 続きから ──
/** 続きから(1): 日誌で 開き直す → 入口のボタンが「続きを読む」→ 押すと 同じ日誌(数・箱・見積もりが 変わらない) */
const reopenAtLog = async n => {
    const N = NIGHTS[n - 1], snap = async () => { const d = await p.evaluate(logRead).catch(() => null); return d ? JSON.stringify([d.count, d.caught, d.rule, d.est, d.band]) : ''; }, before = await snap();
    await reopen();
    await door(`reopen-log${n}`, { want: SAY.goRead, recap: n >= 2 }); await start();
    const v = await until(async () => { const x = await probe(N.key); return x.log || x.zero || x.st ? x : null; }, 120000);
    ok(!!v && v.log === String(n) && v.step === 'log', `続きから(第${n}夜の日誌で 開き直す): 同じ日誌から(段 ${v ? v.step : '出ない'})`);
    if (!v || !v.log) throw new Error('開き直したあと 日誌に戻らない');
    await logReady(n);
    const after = await snap();
    ok(!!before && after === before, `続きから: 日誌の数・箱・見積もりが 変わらない${after === before ? '' : `(${before} → ${after})`}`);
};
/** 続きから(2): 遊びの頭で 開き直す → 入口のボタンが「第N夜を聞く」→ 語りを飛ばして 遊びから。開き直しは 負けに数えない */
const reopenAtTrial = async n => {
    const N = NIGHTS[n - 1];
    await reopen();
    await door(`reopen-n${n}`, { want: SAY.goNight(N.kana), recap: true }); await start();
    const v = await until(async () => { const x = await probe(N.key); return x.st ? x : null; }, 240000), s = await save();
    ok(!!v && v.st === 'trial', `続きから(第${n}夜の 遊びの頭で 開き直す): 語りを飛ばして 遊びから(${v ? v.st : '出ない'})`);
    ok(!!s && s.at === n && s.loss === 0, `続きから: 開き直しは 負けに数えない(loss ${s ? s.loss : '無い'})`);
};

// ── 終わり ──
/** 七夜の覚え書き。done = 読み終えた人が 入口から開いた時(ボタンは 最後の頁へ。「この先は、読む物語。」は出ない) */
const sumPage = async done => {
    const v = await until(async () => { const x = await probe(''); return x.sum ? x : null; }, 120000), who = done ? '読み終えた人の 七夜の覚え書き' : '七夜の覚え書き';
    ok(!!v && v.step === 'sum', `${done ? '読み終えた人' : '第七夜の日誌のあと'}: 七夜の覚え書きが出る(段 ${v ? v.step : '出ない'})`);
    if (!v) throw new Error('七夜の覚え書きが出ない');
    await need('[data-koe-sum-next]', 8000, '七夜の覚え書きのボタン'); await wait(700);
    const d = await p.evaluate(() => {
        const g = document.querySelector('[data-koe-sum]'), t = (x, s) => x.querySelector(s)?.textContent.trim() || '', e = g.querySelector('[data-koe-est]');
        return { head: t(g, '.ks-head'), rows: [...g.querySelectorAll('[data-koe-sum-row]')].map(x => ({ n: x.dataset.koeSumRow || '', name: t(x, '.ks-sum-top b'), tag: t(x, '.ks-sum-top span'), memo: t(x, '.ks-sum-memo'), who: t(x, '.ks-sum-who') })), est: e ? e.dataset.koeEst || '' : '', band: e ? e.dataset.koeBand || '' : '', tale: t(g, '[data-koe-sum-tale]'), label: t(g, '[data-koe-sum-next]') };
    });
    const mine = tally.map(t => `${t.ok},${t.ok + t.again + t.ng}`), rows = d.rows.map(r => r.n), e = estLook(d);
    ok(rows.length === 7 && rows.join(' ') === mine.join(' '), `${who}: 夜ごとの「一度で , 全部」 ${rows.join(' ')}(この検査が数えた数 ${mine.join(' ')})`);
    const off = d.rows.map((r, i) => (NIGHTS[i] && RULE[i] && r.name === NIGHTS[i].kana && r.tag === NIGHTS[i].tag && r.memo === RULE[i].text && r.who === RULE[i].who ? '' : NIGHTS[i] ? NIGHTS[i].kana : `${i + 1}行め`)).filter(Boolean);
    ok(d.head === SAY.sumHead && d.rows.length === 7 && !off.length, `${who}: 見出し「${d.head}」、夜ごとに 夜の名前・形式・決まりの台詞・名札${off.length ? `(合わない夜: ${off.join(' ')})` : ''}`);
    ok(e.good, `${who}: 見積もりの行 ${d.est || '無い'}(下,上,一度で,問数 = ${d.band || '無い'})。この検査が数えた ${e.k} / ${e.n}問なら ${e.want}`);
    ok(d.label === (done ? SAY.sumGoLast : SAY.sumGo) && d.tale === (done ? '' : SAY.sumTale), `${who}: ボタン「${d.label}」・${d.tale ? `その上の1行「${d.tale}」` : '「この先は、読む物語。」の行は 出ない'}`);
    // この画面だけ 中を送って読む作り(7行は 低い画面に入りきらない。ボタンは 下に貼りつけてある)
    await look(done ? 'sum-done' : 'sum', '[data-koe-sum]', true);
    await press('[data-koe-sum-next]', async () => !(await probe('')).sum, '七夜の覚え書きのボタン');
};
/** 続きから(3): 終章の途中(2話めの 題の札)で 開き直す → 入口のボタンが「終章を読む」→ 押すと 読みかけの話から(1話めには 戻らない) */
const reopenAtTale = async id => {
    await reopen();
    await door('reopen-tale', { want: SAY.goTale, recap: true }); await start();
    const v = await until(async () => { const x = await probe(''); return x.tale ? x : null; }, 240000), now = v ? v.tale.split(':')[0] : '';
    ok(!!v && v.step === 'tale' && now === id, `続きから(終章の 2話めの頭で 開き直す): 読みかけの話から(開き直す前 ${id} ・ あと ${now || '出ない'})`);
};
/** 終章(KoeTale)。話ごとに: 題の札 → 語り → ひとことを選ぶ → 語り → 名前の札。最後は おわりの札。2話めの頭で 1度だけ 開き直す */
const tale = async () => {
    const root = '[data-tale]', acts = [];
    let since = Date.now(), carded = false, reopened = false;
    for (;;) {
        const v = await probe('');
        if (fatal) throw new Error(fatal);
        if (v.last) break;
        const [id, st] = v.tale ? v.tale.split(':') : ['', ''], moved = async () => (await probe('')).tale !== v.tale;
        if (st === 'card') {
            if (!acts.includes(id)) acts.push(id);
            if (acts.length === 2 && !reopened) { reopened = true; await reopenAtTale(id); since = Date.now(); continue; }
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
            ok(t === SAY.taleEnd, `終章: おわりの札のボタン「${t}」(旅へ戻る字ではなく「${SAY.taleEnd}」)`);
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
    const head = await p.$eval('[data-koe-last] .ks-head', x => x.textContent.trim()).catch(() => '');
    const heard = tally.reduce((a, t) => a + t.ok + t.again, 0), clean = tally.reduce((a, t) => a + t.ok, 0);
    ok(v.step === 'last' && head === SAY.lastHead, `終章のあとに 最後の頁(段 ${v.step} ・ 見出し「${head}」)`);
    ok(count === `${heard},${clean}`, `最後の頁: 聞き取れた声 , 一度で聞き取れた声 ${count || '無い'}(この検査が数えた数 ${heard},${clean})`);
    ok(way.length === 1 && way[0].startsWith('/word-duel/first'), `最後の頁: 押す所は 第1部への道 1つ(${way.join(' ')})`);
    ok(!!s && s.at === 9, `保存: 読み終えた印(at ${s ? s.at : '無い'})`);
    await look('last', '[data-koe-last]');
};
/** 続きから(4): 読み終えた人が 開き直す → 入口のボタンが「日誌を開く」→ 七夜の覚え書き → 最後の頁。そのあと ?new で 最初から */
const reopenDone = async () => {
    const before = await lastCount();
    await reopen();
    const label = await door('reopen-done', { want: SAY.goDone }); await start();
    await sumPage(true);
    const v = await until(async () => { const x = await probe(''); return x.last ? x : null; }, 30000), after = await lastCount();
    ok(!!v && !!before && after === before, `続きから(読み終えた人「${label}」): 七夜の覚え書き → 最後の頁(数 ${after || '無い'})`);
    await reopen(`${BASE}/word-monsters/koe?new`);
    const fresh = await door('new'), left = await p.evaluate((x, y) => [localStorage.getItem(x), localStorage.getItem(y)], SOLO, SOLO_TALE);
    ok(left[0] === null && left[1] === null && fresh === SAY.go, `?new: 進みが消えて、入口が はじめての形に戻る「${fresh}」`);
};

// ── 通す ──
const firstNight = Math.max(1, FROM), lastNight = Math.min(7, TO || 7), second = firstNight + 1 <= lastNight ? firstNight + 1 : 0;
try {
    const t = Date.now();
    await reopen(`${BASE}/word-monsters/koe`);
    const label = await door('door', FROM > 1 ? { want: FROM <= 7 ? SAY.goNight(NIGHTS[FROM - 1].kana) : SAY.goTale, recap: true } : {});
    note(`入口が出るまで ${((Date.now() - t) / 1000).toFixed(1)}秒 ・ ボタン「${label}」`);
    const head = await p.evaluate(() => ({ title: document.title, og: document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '' }));
    ok(head.title.includes('声の国') && /\/duel\/koe\/og\.jpg$/.test(head.og), `入口: 頁の題「${head.title.slice(0, 20)}」と 共有の絵(${head.og.slice(-18) || '無い'})`);
    await start();
    if (FROM <= 1) await afterDoor();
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
    note(`その時の保存 ${JSON.stringify(await save())}`);
}

// ── まとめ ──
await watch('おわり');   // 最後の画面のあとに 書かれた記録も 拾う
const gone = [...banned].filter(x => GONE_MARK.some(m => x === `目印 ${m}`)), paths = [...banned].filter(x => !x.startsWith('記録') && !gone.includes(x)), keys = [...banned].filter(x => x.startsWith('記録'));
ok(!paths.length, `「英語をとばす」「いったん離れる」と その目印が どの場面にも無い(見た場面 ${watched})${paths.length ? ' ' + paths.join(' / ') : ''}`);
ok(!gone.length, `いまは出さない物(最初の瓶と その行・前の日誌の行・前の入口の行)の目印が どの場面にも無い${gone.length ? ' ' + gone.join(' / ') : ''}`);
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
