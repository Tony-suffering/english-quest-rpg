// どの大きさの画面でも、主な場面が全部おさまるかを調べる。
// 2026-12-24 テスターの iPhone(412x607)で、戦いの問題と選択肢が画面の下に切れた。X やインスタの中で開くと 高さは 500〜640 しかない。
// 小さいスマホ・X の中・折りたたみ・タブレット・横長の PC・横向きのスマホまで、決まった大きさで 場面を開いて数える。
// 数える中身は scripts/duel-fit-lib.mjs(画面の外・中のスクロール・縦につぶれた字・途中で折れた単語・重なった押す所・ページの横はみ出し)
// 使い方: (dev サーバーを起こしてから)
//   node scripts/duel-fit-all.mjs --base http://localhost:3043 [--out <絵の置き場>] [--only battle-*,hunt-choose] [--sizes 412x607,375x495] [--par 4] [--fresh] [--warn]
//   --fresh = 大きさごとに ページを開き直す(本物に近いが遅い)。既定は 場面を1回開いて 窓の大きさだけ変える
//   --warn  = 「遊べるが小さい・切れて見える」も1行ずつ出す
// 出力: <out>/<場面>-<幅>x<高さ>.jpg と <out>/report.json。だめが1つでもあれば終了コード1
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import puppeteer from 'puppeteer';
import { fitLook } from './duel-fit-lib.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3043'), OUT = arg('--out', path.join(os.tmpdir(), 'duel-fit-all')), ONLY = arg('--only', ''), PAR = +arg('--par', 4), FRESH = process.argv.includes('--fresh'), WARN = process.argv.includes('--warn');
// 小さいスマホ / X の中(高さ 495〜639) / テスターの機種 / iPhone の Safari で見える高さ(390x664) / ふつうのスマホ / 折りたたみ(ほぼ真四角) / 横向き / タブレット / PC
const SIZES = (arg('--sizes', '') || '320x568,360x640,375x495,393x536,412x607,393x639,390x664,375x667,390x844,430x932,540x720,600x600,844x390,720x540,768x1024,1008x548,1280x665,1920x950').split(',').map(s => s.split('x').map(Number));
const mob = (w, h) => w < 700 || h < 500;
const wait = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const SEED = { el: 'fire', start: 600, ok: [], miss: [], at: Date.now(), party: ['m003', 'm010', 'm063'], land: 600, badges: [500], seen: ['first_500', 'kai_500', 'gate_500', 'intro', 'pick', 'first_field', 'field_intro', 'depart_500', 'arrive_600'], mxp: { m003: 1200, m010: 120, m063: 80 }, day: 0, full: true, lvl: 500 };
/** 場面。open はページの中で走る(window.__w = 待つ / window.__u = 条件を待つ)。root = いちばん手前の層。scroll = 中をスクロールして読む作りの場面。hold = 時間切れを止める */
const Q = '/word-duel/quest';
/**
 * 声の国の別の入口(/word-monsters/koe)と、その保存(duel:koe:solo:v1)。at = 1〜7 夜 / 8 終章 / 9 読み終えた。step = その夜の段。
 * heard = 見積もりに数えた問いの数(8 から 幅が出る)/ only2 = その問いが Part 2 形式だけ(第一夜で 瓶を多く使った人。幅のかわりに 断りの行が出る)/
 * all = どの問いも 一度で聞き取れた(「◯ 以上」と 断りが もう1行。日誌が いちばん長くなる出し方)。
 * 第一夜で届いた瓶(caught)は、日誌の「届いた声」の表が いちばん幅を取る3本(問いの頭が いちばん長い Why don't we と、返事が長い2本)
 */
const KOE = '/word-monsters/koe', KOE_GOT = [7, 10, 24].map(n => `t10-p2-${n}`);
const koeSave = (at, step, heard, { only2 = false, all = false } = {}) => ({ 'duel:koe:solo:v1': JSON.stringify({ v: 1, at, step, seen: step !== 'open', loss: 0, maybe: false, used: KOE_GOT, first: [], nights: [[3, 0, 6], [5, 0, 1], [3, 1, 1], [4, 0, 1], [5, 0, 0], [4, 1, 0], [5, 0, 1]].map(([ok, again, ng]) => ({ ok, again, ng })), zero: 0, heard: Object.fromEntries(Array.from({ length: heard }, (_, i) => [`t10-p${only2 ? 2 : 1 + i % 4}-${i}`, all || i % 4 ? 1 : 0])), caught: KOE_GOT, sum: false }) });
/** 日誌を開く(ページの中で走る)。入口のボタンは 部品がつながる前に押すと 効かないので、入口が消えるまで 押し直す。第一夜の「届いた声」の返事は 問題の束を読んでから入るので、入るまで待つ */
const koeLogOpen = async () => { for (let i = 0; i < 4 && document.querySelector('[data-koe-door]'); i++) { document.querySelector('[data-koe-start]')?.click(); await __u(() => !document.querySelector('[data-koe-door]'), 2500); } await __u(() => document.querySelector('[data-koe-log-next]'), 15000); await __u(() => [...document.querySelectorAll('[data-koe-caught-row] dd')].every(e => e.textContent), 5000); await __w(2400); };
const SCENES = [
    { name: 'title', path: Q, raw: true, scroll: true },
    { name: 'okaeri', path: Q, root: '[data-okaeri]', scroll: true, keepOkaeri: true, open: async () => { await __u(() => document.querySelector('[data-okaeri]'), 5000); } },
    { name: 'field', path: Q },
    { name: 'sheet-team', path: Q, root: '[data-sheet]', scroll: true, open: async () => { document.querySelector('[data-dock-btn=team]')?.click(); await __u(() => document.querySelector('[data-sheet]')); } },
    { name: 'sheet-dex', path: Q, root: '[data-sheet]', scroll: true, open: async () => { document.querySelector('[data-dock-btn=dex]')?.click(); await __u(() => document.querySelector('[data-sheet]')); } },
    { name: 'dex-card', path: Q, root: '[data-dex-card]', open: async () => { document.querySelector('[data-dock-btn=dex]')?.click(); await __u(() => document.querySelector('[data-sheet]')); await __w(500); [...document.querySelectorAll('[data-sheet] button')].find(b => /図鑑/.test(b.textContent || ''))?.click(); await __u(() => document.querySelector('[data-dex]'), 4000); await __w(400); document.querySelector('[data-dex]')?.click(); await __u(() => document.querySelector('[data-dex-card]'), 4000); } },
    { name: 'sheet-menu', path: Q, root: '[data-sheet]', scroll: true, open: async () => { document.querySelector('[data-dock-btn=menu]')?.click(); await __u(() => document.querySelector('[data-sheet]')); } },
    { name: 'how', path: Q, root: '[data-how]', scroll: true, open: async () => { document.querySelector('[data-dock-btn=menu]')?.click(); await __u(() => document.querySelector('[data-sheet]')); await __w(400); [...document.querySelectorAll('[data-sheet] button')].find(b => /あそびかた/.test(b.textContent || ''))?.click(); await __u(() => document.querySelector('[data-how]'), 4000); } },
    { name: 'slot', path: Q, mark: '[data-slot-view]', open: async () => { document.querySelector('[data-dock-btn=slot]')?.click(); await __w(2500); } },
    { name: 'book', path: Q, scroll: true, mark: '[data-book]', open: async () => { document.querySelector('[data-dock-btn=slot]')?.click(); await __w(2000); [...document.querySelectorAll('button')].find(b => /一覧/.test(b.textContent || ''))?.click(); await __w(1800); } },
    { name: 'score-sheet', path: Q, root: '[data-score-sheet]', scroll: true, open: async () => { document.querySelector('[data-score-open]')?.click(); await __u(() => document.querySelector('[data-score-sheet]')); } },
    { name: 'fog', path: Q, root: '[data-fog]', hold: true, scroll: true, open: async () => { document.querySelector('[data-score-open]')?.click(); await __u(() => document.querySelector('[data-score-sheet]')); await __w(400); document.querySelector('[data-fog-open]')?.click(); await __u(() => document.querySelector('[data-fog]'), 6000); await __w(1500); } },
    { name: 'today', path: Q, root: '[data-today-sheet]', scroll: true, open: async () => { document.querySelector('[data-today-open]')?.click(); await __u(() => document.querySelector('[data-today-sheet]'), 4000); } },
    { name: 'daily', path: Q, root: '[data-daily]', open: async () => { document.querySelector('[data-today-open]')?.click(); await __u(() => document.querySelector('[data-daily-open]'), 4000); await __w(300); document.querySelector('[data-daily-open]')?.click(); await __u(() => document.querySelector('[data-daily]'), 4000); } },
    { name: 'go-board', path: Q, fresh: true, scroll: true /* 行き先は 板の中を送る一覧 */, mark: '[data-go-board]', ls: { 'duel:quest:v1': JSON.stringify({ ...SEED, land: 500 }) } /* 行き先の板は 場所が2つ以上ある土地(森)でだけ出る */, open: async () => { document.querySelector('[data-go-open]')?.click(); await __w(1200); } },
    { name: 'hunt-choose', path: Q, fresh: true, root: '[data-hunt]', hold: true, open: async () => { __meet('m030'); await __u(() => document.querySelector('[data-hunt]')?.dataset.hunt === 'choose'); } },
    { name: 'hunt-ask', path: Q, fresh: true, mark: '[data-hunt=ask] [data-sk-choice]:not(:disabled)', root: '[data-hunt]', hold: true, open: async () => { __meet('m030'); await __u(() => document.querySelector('[data-hunt]')?.dataset.hunt === 'choose'); await __w(500); document.querySelector('[data-hunt-seat]')?.click(); await __u(() => document.querySelector('[data-sk-choice]')); } },
    { name: 'hunt-miss', path: Q, fresh: true, mark: '[data-hunt=ask] [data-sk-choice]:disabled', root: '[data-hunt]', hold: true, open: async () => { __meet('m030'); await __u(() => document.querySelector('[data-hunt]')?.dataset.hunt === 'choose'); await __w(500); document.querySelector('[data-hunt-seat]')?.click(); await __u(() => document.querySelector('[data-sk-choice]')); await __w(500); __freeze(); document.querySelector('[data-sk-choice=wrong]')?.click(); await __w(700); } },
    { name: 'skirmish-old', path: Q, fresh: true, root: '[data-skirmish]', hold: true, ls: { 'duel:quest:oldwild:v1': '1' }, open: async () => { __meet('m030'); await __u(() => document.querySelector('[data-skirmish] [data-sk-choice]')); } },
    { name: 'skirmish-miss', path: Q, fresh: true, mark: '[data-skirmish] [data-sk-choice]:disabled', root: '[data-skirmish]', hold: true, ls: { 'duel:quest:oldwild:v1': '1' }, open: async () => { __meet('m030'); await __u(() => document.querySelector('[data-skirmish] [data-sk-choice]')); await __w(500); __freeze(); document.querySelector('[data-sk-choice=wrong]')?.click(); await __w(700); } },
    { name: 'battle-menu', path: Q, fresh: true, mark: '[data-battle][data-phase=menu] [data-bt-move]', root: '[data-battle]', hold: true, open: async () => { __fight('m030', 'gym', 600); await __u(() => document.querySelector('[data-battle]')?.dataset.phase === 'menu', 20000); } },
    { name: 'battle-ask', path: Q, fresh: true, mark: '[data-battle][data-phase=ask] [data-bt-choice]:not(:disabled)', root: '[data-battle]', hold: true, hot: true, open: async () => { __fight('m030', 'gym', 600); await __u(() => document.querySelector('[data-battle]')?.dataset.phase === 'menu', 20000); document.querySelector('[data-bt-move]')?.click(); await __u(() => document.querySelector('[data-bt-choice]')); } },
    { name: 'battle-miss', path: Q, fresh: true, mark: '[data-battle] [data-bt-choice]:disabled', root: '[data-battle]', hold: true, hot: true, open: async () => { __fight('m030', 'gym', 600); await __u(() => document.querySelector('[data-battle]')?.dataset.phase === 'menu', 20000); document.querySelector('[data-bt-move]')?.click(); await __u(() => document.querySelector('[data-bt-choice]')); await __w(400); __freeze(); document.querySelector('[data-bt-choice=wrong]')?.click(); await __w(900); } },
    { name: 'battle-team', path: Q, fresh: true, mark: '[data-battle] [data-bt-swap]', root: '[data-battle]', hold: true, open: async () => { __fight('m030', 'gym', 600); await __u(() => document.querySelector('[data-battle]')?.dataset.phase === 'menu', 20000); document.querySelector('[data-bt-team]')?.click(); await __w(500); } },
    { name: 'exam-500', path: Q, fresh: true, root: '[data-trial]', hold: true, open: async () => { __exam(500); await __u(() => document.querySelector('[data-trial]')); } },
    { name: 'exam-600', path: Q, fresh: true, root: '[data-trial]', hold: true, open: async () => { __exam(600); await __u(() => document.querySelector('[data-trial]')); } },
    { name: 'exam-700', path: Q, fresh: true, root: '[data-trial]', hold: true, open: async () => { __exam(700); await __u(() => document.querySelector('[data-trial]')); } },
    { name: 'awake', path: Q, fresh: true, root: '[data-awake]', hold: true, open: async () => { __awake(500); await __u(() => document.querySelector('[data-awake]')); } },
    { name: 'cry', path: Q, fresh: true, root: '[data-trial]', hold: true, open: async () => { __cry('m010', 500); await __u(() => document.querySelector('[data-trial]')); } },
    { name: 'letter', path: Q, fresh: true, root: '[data-trial]', hold: true, scroll: true, open: async () => { __letter(500); await __u(() => document.querySelector('[data-trial]')); } },
    { name: 'catch', path: Q, fresh: true, root: '[data-catch]', open: async () => { __catch('m010'); await __u(() => document.querySelector('[data-catch] .q-cta'), 20000); await __w(1200); } },
    { name: 'evolve', path: Q, mark: '[data-evo]', open: async () => { __evo('m001', 'm002'); await __w(2500); } },
    { name: 'badge-get', path: Q, mark: '[data-badge-get]', open: async () => { __badge(500); await __w(2500); } },
    { name: 'box', path: Q, root: '[data-boxopen]', open: async () => { __box(0); await __w(1800); } },
    { name: 'talk', path: Q, root: '[data-talk]', fresh: true, open: async () => { for (let i = 0; i < 3 && !document.querySelector('[data-talk]'); i++) { __talk('arrive_600'); await __u(() => document.querySelector('[data-talk]'), 2500); } await __w(900); } },
    { name: 'tour', path: Q, root: '[data-tour-guide]', scroll: true, open: async () => { __go('view:tour'); await __u(() => document.querySelector('[data-tour-guide]'), 6000); await __w(1200); } },
    { name: 'tour-altar', path: Q, root: '[data-tour]', scroll: true, open: async () => { __go('view:tour'); await __u(() => document.querySelector('[data-tour-go]'), 6000); await __w(600); document.querySelector('[data-tour-go]')?.click(); await __u(() => !document.querySelector('[data-tour-guide]') && document.querySelector('[data-tour] [data-one]'), 6000); await __w(1500); } },
    { name: 'pick', path: Q, root: '[data-pick]', scroll: true, open: async () => { __go('view:pick'); await __u(() => document.querySelector('[data-pick]'), 6000); await __w(1200); } },
    { name: 'end', path: Q, root: '[data-end]', scroll: true, open: async () => { __go('view:end'); await __u(() => document.querySelector('[data-end]'), 6000); await __w(1200); } },
    { name: 'papers', path: Q, root: '[data-papers]', hold: true, open: async () => { __go('papers:600'); await __u(() => document.querySelector('[data-papers]'), 8000); await __w(2500); } },
    { name: 'gacha', path: '/word-duel/gacha', raw: true, scroll: true },
    { name: 'story', path: '/word-duel/story', raw: true, scroll: true },
    { name: 'feedback', path: '/word-duel/feedback', raw: true, scroll: true },
    { name: 'official', path: '/word-monsters', raw: true, scroll: true, noSave: true },
    { name: 'chawan', path: '/word-monsters/chawan', raw: true, noSave: true },
    { name: 'dig', path: '/word-monsters/dig', raw: true, scroll: true },
    { name: 'eater', path: '/word-monsters/eater', raw: true, scroll: true },
    { name: 'stuck', path: '/word-monsters/stuck', raw: true, scroll: true },
    { name: 'first-tale', path: '/word-duel/first', raw: true, noSave: true },
    { name: 'first-who', path: '/word-duel/first', raw: true, noSave: true, open: async () => { document.querySelector('[data-rush-tale]')?.click(); await __u(() => document.querySelector('[data-rush-who]')); await __w(900); } },
    { name: 'first-pick', path: '/word-duel/first', raw: true, noSave: true, open: async () => { document.querySelector('[data-rush-tale]')?.click(); await __u(() => document.querySelector('[data-rush-who]')); await __w(700); document.querySelector('[data-rush-who-pick=f]')?.click(); await __w(1500); } },
    // 声の国の別の入口(第1部を遊んでいない人が ここから聞く)。旅の記録は入れない(noSave)。入口・灯台の日誌・最後の頁は 幅360 × 高さ495 で 1画面に入る作り。
    // 七夜の覚え書きだけ 中を送る作り(7行が 低い画面に入りきらないので、ボタンを下に貼りつけてある)。入口のボタンは 部品がつながる前に押すと 効かないので、入口が消えるまで 押し直す。
    // 日誌は 箱の形が2つ: 第一夜 = 届いた声の表(koe-log。届いた瓶3本 + Part 2 形式だけの断り)/ 第二〜七夜 = その夜の決まりの台詞(koe-log2。薄い字の行が3つ在る 第二夜に、いちばん長い出し方「◯ 以上」)。
    // 入口のすぐあとに在った「最初の瓶」は、いまは出さない(script.ts の ZERO_ON)ので、場面から外した
    { name: 'koe-door', path: KOE, raw: true, noSave: true, root: '[data-koe-door]', mark: '[data-koe-start]' },
    { name: 'koe-log', path: KOE, raw: true, noSave: true, root: '[data-koe-log]', mark: '[data-koe-log-next]', ls: koeSave(1, 'log', 9, { only2: true }), open: koeLogOpen },
    { name: 'koe-log2', path: KOE, raw: true, noSave: true, root: '[data-koe-log]', mark: '[data-koe-rule]', ls: koeSave(2, 'log', 12, { all: true }), open: koeLogOpen },
    { name: 'koe-sum', path: KOE, raw: true, noSave: true, scroll: true, root: '[data-koe-sum]', mark: '[data-koe-sum-next]', ls: koeSave(7, 'after', 27), open: async () => { for (let i = 0; i < 4 && document.querySelector('[data-koe-door]'); i++) { document.querySelector('[data-koe-start]')?.click(); await __u(() => !document.querySelector('[data-koe-door]'), 2500); } await __u(() => document.querySelector('[data-koe-sum-next]'), 15000); await __w(900); } },
    { name: 'koe-last', path: KOE, raw: true, noSave: true, root: '[data-koe-last]', mark: '[data-koe-first]', ls: koeSave(9, 'open', 27), open: async () => { for (let i = 0; i < 4 && document.querySelector('[data-koe-door]'); i++) { document.querySelector('[data-koe-start]')?.click(); await __u(() => !document.querySelector('[data-koe-door]'), 2500); } await __u(() => document.querySelector('[data-koe-sum-next]'), 15000); await __w(300); document.querySelector('[data-koe-sum-next]')?.click(); await __u(() => document.querySelector('[data-koe-first]'), 15000); await __w(2600); } },
].filter(s => !ONLY || ONLY.split(',').some(o => s.name === o || (o.endsWith('*') && s.name.startsWith(o.slice(0, -1)))));

const browser = await puppeteer.launch({ headless: 'shell', protocolTimeout: 240000, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const report = [];
// 開く途中で失敗した時も、その場面のための窓を必ず閉じる(閉じないと 見えないブラウザが 100個たまって メモリを食い切り、dev サーバーごと落ちた。2026-12-24)
const openScene = async (sc, w, h) => { const ctx = await browser.createBrowserContext(); try { return await openIn(ctx, sc, w, h); } catch (e) { await ctx.close().catch(() => { }); throw e; } };
const openIn = async (ctx, sc, w, h) => {
    const page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: mob(w, h), hasTouch: mob(w, h) });
    await page.evaluateOnNewDocument((seed, ls, noSave) => {
        if (!noSave && !localStorage.getItem('duel:quest:v1')) { localStorage.setItem('duel:quest:v1', JSON.stringify(seed)); localStorage.setItem('duel:quest:hunt:v1', '5'); localStorage.setItem('duel:quest:nameless:v1', '{"done":1}'); }
        localStorage.setItem('duel:quest:mute:v1', '1'); for (const [k, v] of Object.entries(ls || {})) localStorage.setItem(k, v); window.open = () => null;
        window.__w = ms => new Promise(r => setTimeout(r, ms));
        // 外したあとの表示は 2〜7 秒で次へ進む。数える間に場面が変わらないよう、長い待ちを止める(まちがいを押す直前に呼ぶ)
        window.__freeze = () => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms >= 1500 ? 0 : st(f, ms, ...a)); };
        window.__u = async (f, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (f()) return true; } catch { /* まだ */ } await window.__w(80); } return false; };
    }, SEED, sc.ls || null, !!sc.noSave);
    await page.goto(BASE + sc.path, { waitUntil: 'networkidle2', timeout: 120000 });
    await wait(sc.raw ? 2200 : 1200);
    if (!sc.raw) {
        // 題の画面(つづきから / きょうの受け取り)を抜けて、野原が出て 単語が読み込まれるまで待つ(単語がまだだと 戦いが前の対戦ページへ飛ぶ)
        await page.evaluate(async () => {
            const T = /野原へ出る|つづきから|受け取って/, btn = () => [...document.querySelectorAll('button')].find(x => T.test(x.textContent || ''));
            await __u(() => btn() || document.querySelector('[data-dock]'), 15000);
            for (let i = 0; i < 4 && !document.querySelector('[data-dock]'); i++) { btn()?.click(); await __u(() => document.querySelector('[data-dock]'), 4000); }
            await __u(() => performance.getEntriesByType('resource').some(e => /\/quest\/words\.json/.test(e.name) && e.responseEnd > 0), 15000);
            await __w(900);
        });
        // おかえりの画面(きょうの受け取り)は 野原の上にかぶさる。場面を見る前に閉じる
        if (!sc.keepOkaeri) await page.evaluate(async () => { await __u(() => document.querySelector('[data-okaeri-go]'), 2500); for (let i = 0; i < 3 && document.querySelector('[data-okaeri]'); i++) { document.querySelector('[data-okaeri-go]')?.click(); await __u(() => !document.querySelector('[data-okaeri]'), 3000); } await __w(600); });
    }
    if (sc.open) await page.evaluate(sc.open);
    await wait(700);
    // 時間切れで場面が変わらないように(戦いと勝負は 画面を離れている間は時間を数えない)
    if (sc.hold) await page.evaluate(() => { try { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); } catch { /* そのまま */ } });
    // 保留のランプ: いちばん長い字にして 幅が足りるかを見る
    if (sc.hot) await page.evaluate(() => { const h = document.querySelector('[data-hold]'); if (h) { const sp = [...h.querySelectorAll('span')].filter(s => s.textContent && !s.children.length); if (sp[0]) sp[0].textContent = '赤保留 激アツ'; if (sp[1]) sp[1].textContent = '天井まで 24'; } });
    return { ctx, page, errs };
};
const shotAt = async (page, sc, w, h, errs) => {
    await wait(420);
    const on0 = !sc.mark || !!(await page.$(sc.mark));
    const r = await fitLook(page, { root: sc.root || '', scroll: !!sc.scroll });
    if (sc.root && !(await page.$(sc.root))) r.bad.push(`場面が開いていない(${sc.root})`);
    // 見たい状態のまま 数えられたか(時間で先へ進んだ・開けなかった場面を「ok」にしない)
    if (sc.mark && !(on0 && (await page.$(sc.mark)))) r.bad.push(`見たい状態でない(${sc.mark})`);
    if (errs.length) r.bad.push('画面のエラー: ' + errs[0]);
    await page.screenshot({ path: `${OUT}/${sc.name}-${w}x${h}.jpg`, type: 'jpeg', quality: 70 });
    report.push({ name: sc.name, size: `${w}x${h}`, s: r.s ?? 1, bad: r.bad, warn: r.warn });
    console.log(`${r.bad.length ? 'だめ' : r.warn.length ? '注意' : 'ok  '} ${sc.name} ${w}x${h}${(r.s ?? 1) < 1 ? ' (縮み ' + r.s + ')' : ''}${r.bad.length ? ' :: ' + r.bad.slice(0, 6).join(' / ') : ''}${WARN && r.warn.length ? ' ~~ ' + r.warn.slice(0, 5).join(' / ') : ''}`);
};
let refused = 0, dead = false;
const fail = (sc, size, e) => { if (/ERR_CONNECTION_REFUSED/.test(String(e.message))) { if (++refused >= 3 && !dead) { dead = true; console.log('dev サーバーにつながらない。ここで止める'); } } else refused = 0; report.push({ name: sc.name, size, bad: ['開けなかった: ' + String(e.message).slice(0, 90)], warn: [] }); console.log('だめ', sc.name, size, '開けなかった', String(e.message).slice(0, 90)); };
const jobs = [];
for (const sc of SCENES) {
    if (FRESH || sc.fresh) for (const [w, h] of SIZES) jobs.push(async () => { let o; try { o = await openScene(sc, w, h); await shotAt(o.page, sc, w, h, o.errs); } catch (e) { fail(sc, `${w}x${h}`, e); } finally { await o?.ctx.close().catch(() => { }); } });
    else for (const grp of [SIZES.filter(([w, h]) => mob(w, h)), SIZES.filter(([w, h]) => !mob(w, h))]) {
        if (!grp.length) continue;
        // 触る端末と そうでない端末は ページを分ける(切りかえると読み直しになる)。その中では 窓の大きさだけ変える
        jobs.push(async () => { let o; try { o = await openScene(sc, grp[0][0], grp[0][1]); for (const [w, h] of grp) { await o.page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: mob(grp[0][0], grp[0][1]), hasTouch: mob(grp[0][0], grp[0][1]) }); await shotAt(o.page, sc, w, h, o.errs); } } catch (e) { fail(sc, grp.map(g => g.join('x')).join(','), e); } finally { await o?.ctx.close().catch(() => { }); } });
    }
}
let next = 0; await Promise.all(Array.from({ length: PAR }, async () => { while (next < jobs.length && !dead) await jobs[next++](); }));
await browser.close();
report.sort((a, b) => a.name.localeCompare(b.name) || a.size.localeCompare(b.size));
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
const bad = report.filter(r => r.bad.length), warn = report.filter(r => !r.bad.length && r.warn.length);
const by = {}; for (const r of bad) (by[r.name] ||= []).push(r.size);
console.log('\n── まとめ ──'); for (const [n, s] of Object.entries(by)) console.log(`${n}: ${s.join(' ')}`);
console.log(`場面×大きさ ${report.length} ・ だめ ${bad.length} ・ 注意だけ ${warn.length}`);
process.exit(dead ? 2 : bad.length ? 1 : 0);
