// 声の国の別の入口(/word-monsters/koe)の 字と数を、物語の部品・問題の束と 照らし合わせる。
// 画面は開かない。node だけで動く(ブラウザも dev サーバーも使わない)。読むのは このレポの中のファイルだけ。画面を通す検査は duel-koe-solo-play.mjs。
// 2026-12-24 第3弾で、物語の台詞を写して使う所(script.ts の RULE・LOG・DOOR・HEAD)と、瓶の並び(draw.ts の FREE_P2)と、見積もりの出し方(band.ts)が増えた。
// 写した字が 元の行と 一字でも ずれた時・瓶の分け方が くずれた時に、ここで分かるようにする。
// 使い方: node scripts/duel-koe-solo-check.mjs [--seed 数]
//   --seed   でたらめに引く所(5・6)の 乱数の種。だめが出た時に、同じ並びで もう一度 回せる(省くと 回すたびに ちがう並び)
// 見る事(行の頭の番号):
//   1 覚え書き    RULE の7本。text が file の部品の 台詞の行に 一字ちがわず入っている / who が その行の名札(部品の NAME の値)と同じ
//   2 日誌と看板  LOG の faint と 第二夜の a・b が Rai.tsx / Oto.tsx の台詞に入っている / 入口の看板は radio が Chiku.tsx、fleet が Hino.tsx か KoeStory.ts の台詞に入っている
//   3 瓶の分け方  draw.ts の FREE_P2 と Hino.tsx の ECHO が重ならない / 合わせると public/quest/listen.json の Part 2 の全部(25本)
//   4 問いの頭    HEAD の鍵 = FREE_P2 の11本 / HEAD の値 = その瓶の問いの頭(大文字小文字まで。語の途中で切れていない)
//   5 瓶の足し方  koeNext の決まった並び4つ / 当てずっぽうに外し続ける人を 200人 回して、瓶が尽きない
//   6 第三夜の文  FREE_P2 の音から切った文だけで、2000回 引いて いつも6本(4〜5語を3本・6〜7語を1本・6〜9語を2本・同じ音からは1本)
//   7 英語        物語として出す日本語の文が 全部 script-en.ts の EN の鍵に在る / script.ts の どこにも無い鍵が無い / 第2部の英語の表と 同じ鍵は 同じ英語
//   8 字          koe の全ファイルに 絵文字が無い / script.ts に 書かないと決めた言葉が無い
//   9 見積もり    band.ts の one・few・floor / 当たりを1つ増やして 出る数が下がる並びが無い(総当たり)。band.ts を読めない時は 飛ばして、そう書く
// 読み方: 入口の TS(script・script-en・draw・save・band)は その場で JS に直して動かす。物語の部品(.tsx)は 動かさずに、書いてある字だけを読む。
// だめが1つでもあれば 終了コード1。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ts = createRequire(path.join(root, 'package.json'))('typescript');
const KOE = 'src/app/word-monsters/koe', QUEST = 'src/app/word-duel/quest', STORY_EN = 'src/data/koe-story-en.json';
const abs = f => path.resolve(root, f);
// 改行は \n にそろえて読む(Windows の取り出しは CRLF)
const read = f => fs.readFileSync(abs(f), 'utf8').replace(/\r\n/g, '\n');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

let bad = 0; const ok = (c, t) => { console.log(`${c ? 'ok ' : 'だめ'} ${t}`); if (!c) bad++; };
const note = t => console.log(`   ${t}`);
/** 見る事の1つが 途中で止まっても、ほかは最後まで見る */
const section = async (no, f) => { try { await f(); } catch (e) { ok(false, `${no} 途中で止まった: ${String((e && e.message) || e).slice(0, 240)}`); } };

// でたらめに引く所は 種を決めた乱数で回す(draw.ts の中の Math.random も ここを通る)
const SEED = (/^\d+$/.test(arg('--seed', '') || '') ? Number(arg('--seed')) : Date.now()) >>> 0;
{ let s = SEED; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ── TS のファイルを その場で JS に直して動かす、小さな読みこみ係 ──
// 型の字を落とすだけ(型の検査はしない)。@/ は src/。.tsx(物語と画面の部品)と レポの外の物(react など)は 空の物に差しかえる。
// swap = ファイルごとの差しかえ(問題の束を fetch で読む pack.ts を、public/ から じかに読む物にする)
const mods = new Map(), swap = new Map();
const hit = p => [p, `${p}.ts`, `${p}.tsx`, `${p}.json`, path.join(p, 'index.ts')].find(x => fs.existsSync(x) && fs.statSync(x).isFile());
function load(file) {
    const at = hit(abs(file)); if (!at) throw new Error(`ファイルが無い: ${path.relative(root, abs(file)).replace(/\\/g, '/')}`);
    if (swap.has(at)) return swap.get(at);
    if (mods.has(at)) return mods.get(at).exports;
    const m = { exports: {} }; mods.set(at, m);
    try {
        if (at.endsWith('.json')) m.exports = JSON.parse(fs.readFileSync(at, 'utf8'));
        else if (at.endsWith('.ts')) {
            const js = ts.transpileModule(fs.readFileSync(at, 'utf8'), { fileName: at, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
            const req = n => (n.startsWith('@/') ? load(path.join('src', n.slice(2))) : n.startsWith('.') ? load(path.join(path.dirname(at), n)) : {});
            vm.compileFunction(js, ['module', 'exports', 'require'], { filename: at })(m, m.exports, req);
        }
    } catch (e) { mods.delete(at); throw e; }
    return m.exports;
}
const packs = new Map();
/** 問題の束(public/quest/*.json)。draw.ts には、fetch の代わりに これを渡す */
const pack = url => { if (!packs.has(url)) packs.set(url, JSON.parse(fs.readFileSync(abs(`public${url}`), 'utf8'))); return packs.get(url); };

// ── ファイルを 動かさずに、書いてある字として読む ──
/** 式が 決まった値(字・数・並び・表)だけで書いてあれば、その値に直す。ほかの物は undefined */
const lit = n => {
    if (!n) return undefined;
    if (ts.isAsExpression(n) || ts.isParenthesizedExpression(n) || ts.isSatisfiesExpression(n)) return lit(n.expression);
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
    if (ts.isNumericLiteral(n)) return Number(n.text);
    if (n.kind === ts.SyntaxKind.NullKeyword) return null;
    if (n.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (n.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isArrayLiteralExpression(n)) return n.elements.map(lit);
    if (ts.isObjectLiteralExpression(n)) { const o = {}; for (const p of n.properties) if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name))) o[p.name.text] = lit(p.initializer); return o; }
    return undefined;
};
const trees = new Map();
/**
 * vars = いちばん外で決めている定数の式(export していない物も)/ from = 取りこんでいる名前 → 取りこみ元 / strings = 書いてある字ぜんぶ /
 * lines = 台詞の行。{ k: 話す人, t: 文 } の形の物と、声が途切れる行の cut(話す人, 文)。at = 行番号
 */
const tree = file => {
    if (trees.has(file)) return trees.get(file);
    const sf = ts.createSourceFile(file, fs.readFileSync(abs(file), 'utf8'), ts.ScriptTarget.ES2020, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const vars = {}, from = {}, lines = [], strings = new Set();
    for (const st of sf.statements) {
        if (ts.isVariableStatement(st)) { for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) vars[d.name.text] = d.initializer; }
        else if (ts.isImportDeclaration(st) && st.importClause && st.importClause.namedBindings && ts.isNamedImports(st.importClause.namedBindings)) for (const e of st.importClause.namedBindings.elements) from[(e.propertyName || e.name).text] = st.moduleSpecifier.text;
    }
    const prop = (n, name) => { for (const p of n.properties) if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name) return p.initializer; };
    const walk = n => {
        let k, t;
        if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) strings.add(n.text);
        else if (ts.isObjectLiteralExpression(n)) { k = lit(prop(n, 'k')); t = lit(prop(n, 't')); }
        else if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'cut') { k = lit(n.arguments[0]); t = lit(n.arguments[1]); }
        if (typeof k === 'string' && typeof t === 'string') lines.push({ k, t, at: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1 });
        ts.forEachChild(n, walk);
    };
    walk(sf);
    const out = { vars, from, lines, strings }; trees.set(file, out); return out;
};
const parts = new Map();
/**
 * 物語の部品(src/app/word-duel/quest/<file>)。lines = 台詞の行 / name = 名札の表(NAME)/ nameFrom = その NAME が書いてあるファイル。
 * 自分の NAME を持たない部品(Rai・Oto・Chiku)は、台詞を Koe.tsx の Lines で出す。名札も そこの NAME なので、Lines の取りこみ元をたどる
 */
const part = file => {
    if (parts.has(file)) return parts.get(file);
    const t = tree(`${QUEST}/${file}`); let name = lit(t.vars.NAME), nameFrom = file;
    if (!name && t.from.Lines) { const at = hit(path.join(abs(QUEST), t.from.Lines)); if (at) { nameFrom = path.basename(at); name = lit(tree(`${QUEST}/${nameFrom}`).vars.NAME); } }
    const out = { lines: t.lines.map(l => ({ ...l, file })), name: name && typeof name === 'object' && !Array.isArray(name) ? name : {}, nameFrom };
    parts.set(file, out); return out;
};
/** 同じ字が続く いちばん長い所の長さ */
const common = (a, b) => { let best = 0; const row = new Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { let prev = 0; for (let j = 1; j <= b.length; j++) { const keep = row[j]; row[j] = a[i - 1] === b[j - 1] ? prev + 1 : 0; if (row[j] > best) best = row[j]; prev = keep; } } return best; };
/** 見つからなかった時の手がかり: 同じ字が いちばん長く続く行 */
const near = (text, lines) => { let best = null, len = 0; for (const l of lines) { const n = common(text, l.t); if (n > len) { len = n; best = l; } } return best && len >= 4 ? `(いちばん近いのは ${best.file} ${best.at}行め「${best.t}」。同じ字が続くのは ${len}字)` : ''; };

// ── 読む ──
let S, EN, D, SV, LISTEN, OTO;
try {
    swap.set(hit(abs(`${QUEST}/pack`)), { readPack: url => Promise.resolve(pack(url)) });
    S = load(`${KOE}/script.ts`); EN = load(`${KOE}/script-en.ts`).EN; D = load(`${KOE}/draw.ts`); SV = load(`${KOE}/save.ts`);
    LISTEN = pack('/quest/listen.json'); OTO = pack('/quest/oto.json');
    if (!EN || !Array.isArray(S.RULE) || !Array.isArray(S.LOG) || !Array.isArray(D.FREE_P2) || typeof D.koeNext !== 'function') throw new Error('script.ts / script-en.ts / draw.ts の形が変わった(RULE・LOG・EN・FREE_P2・koeNext のどれかが無い)');
} catch (e) { ok(false, `読みこみで止まった: ${String((e && e.message) || e).slice(0, 300)}`); console.log(`だめ ${bad}`); process.exit(1); }
const key = n => `t10-p2-${n}`, nos = ks => ks.map(k => k.replace('t10-p2-', '')).join(','), FREE = D.FREE_P2.map(key);
const night = i => S.NIGHT_NAME[i] || `${i + 1}つめ`, quote = a => a.map(x => `「${x}」`).join(' / ');

// ── 1 覚え書き(RULE): 物語の台詞を 一字ちがわず引いているか ──
await section(1, () => {
    ok(S.RULE.length === 7 && S.NIGHT_NAME.length === 7, `1 覚え書き: RULE は ${S.RULE.length}本(夜は ${S.NIGHT_NAME.length})`);
    S.RULE.forEach((r, i) => {
        const tag = `1 覚え書き ${night(i)}`;
        if (!hit(abs(`${QUEST}/${r.file}`))) return ok(false, `${tag}: 部品 ${r.file} が無い`);
        const p = part(r.file), hits = p.lines.filter(l => l.t.includes(r.text)), names = Object.values(p.name).filter(Boolean), same = hits.filter(l => p.name[l.k] === r.who);
        if (!hits.length) return ok(false, `${tag}: 「${r.text}」が ${r.file} の どの台詞の行にも 一字ちがわずには入っていない${near(r.text, p.lines)}`);
        if (!names.includes(r.who)) return ok(false, `${tag}: who「${r.who}」が ${p.nameFrom} の NAME に無い(在る名札: ${names.join(' / ')})`);
        if (!same.length) return ok(false, `${tag}: 「${r.text}」の行(${r.file} ${hits[0].at}行め)の名札は「${p.name[hits[0].k] ?? hits[0].k}」。who「${r.who}」と ちがう`);
        ok(true, `${tag}: 「${r.text}」= ${r.file} ${same[0].at}行めの台詞${same[0].t === r.text ? '' : 'の一部'} ・ 名札「${r.who}」${p.nameFrom === r.file ? '' : `(NAME は ${p.nameFrom})`}`);
    });
});

// ── 2 日誌の行と 入口の看板: 物語の台詞に入っているか ──
await section(2, () => {
    /** 台詞の行から 外してよい物: かぎかっこ / 頭の「……」。行ぜんぶが その文なら、どれを外した形かを言う(どれでもなければ「一部」) */
    const strip = t => t.replace(/[「」]/g, ''), head = t => t.replace(/^……/, '');
    const HOW = [[t => t, ''], [strip, '(かぎかっこを外した形)'], [head, '(頭の「……」を外した形)'], [t => head(strip(t)), '(かぎかっこと 頭の「……」を外した形)']];
    const say = (tag, text, files) => {
        const lines = files.flatMap(f => part(f).lines), hits = lines.filter(l => l.t.includes(text));
        if (!hits.length) return ok(false, `${tag}「${text}」が ${files.join(' / ')} の どの台詞にも入っていない${near(text, lines)}`);
        // 入っていた行のうち、行ぜんぶが その文の物を先に出す
        for (const [f, how] of HOW) { const h = hits.find(x => f(x.t) === text); if (h) return ok(true, `${tag}「${text}」= ${h.file} ${h.at}行めの台詞${how ? `「${h.t}」${how}` : ''}`); }
        ok(true, `${tag}「${text}」= ${hits[0].file} ${hits[0].at}行めの台詞「${hits[0].t}」の一部`);
    };
    const NIGHT23 = ['Rai.tsx', 'Oto.tsx'], faint = S.LOG.flatMap((p, i) => [...new Set(p.faint || [])].map(t => [i, t]));
    ok(faint.length > 0, `2 日誌: 前から書いてある行(faint)は ${faint.length}種類(${[...new Set(faint.map(x => night(x[0])))].join('・') || '無い'})`);
    for (const [i, t] of faint) say(`2 日誌 ${night(i)} 前から書いてある行`, t, NIGHT23);
    say('2 日誌 第二夜 a', S.LOG[1].a, NIGHT23); say('2 日誌 第二夜 b', S.LOG[1].b, NIGHT23);
    const doors = lit(tree(`${KOE}/script.ts`).vars.DOORS);
    if (!doors || !doors.radio || !doors.fleet) throw new Error('script.ts の DOORS(radio / fleet)が読めない');
    const now = k => (S.DOOR_KIND === k ? '(いまの入口)' : '');
    say(`2 入口の看板 radio${now('radio')}`, doors.radio.line, ['Chiku.tsx']); say(`2 入口の看板 fleet${now('fleet')}`, doors.fleet.line, ['Hino.tsx', 'KoeStory.ts']);
});

// ── 3 瓶の分け方: 第一夜の瓶(FREE_P2)と 第六夜のひっかけ(ECHO)──
await section(3, () => {
    const raw = lit(tree(`${QUEST}/Hino.tsx`).vars.ECHO), ECHO = Array.isArray(raw) ? raw.map(e => (Array.isArray(e) ? e[0] : null)) : [];
    if (!ECHO.length || ECHO.some(k => typeof k !== 'string')) throw new Error('Hino.tsx の ECHO が読めない(書き方が変わった)');
    const p2 = LISTEN.p2.map(x => x.k), both = FREE.filter(k => ECHO.includes(k)), twice = [...FREE, ...ECHO].filter((k, i, a) => a.indexOf(k) !== i && !both.includes(k)), all = new Set([...FREE, ...ECHO]);
    const lost = p2.filter(k => !all.has(k)), extra = [...all].filter(k => !p2.includes(k));
    ok(!both.length && !twice.length, `3 瓶の分け方: FREE_P2 ${FREE.length}本と Hino.tsx の ECHO ${ECHO.length}本が 重ならない${both.length ? `(両方に在る: ${nos(both)})` : ''}${twice.length ? `(同じ並びの中に2度: ${nos(twice)})` : ''}`);
    ok(!lost.length && !extra.length && p2.length === 25, `3 瓶の分け方: 合わせて ${all.size}本 = listen.json の Part 2 の全部(${p2.length}本)${lost.length ? ` ・ どちらにも無い: ${nos(lost)}` : ''}${extra.length ? ` ・ 束に無い: ${nos(extra)}` : ''}`);
});

// ── 4 問いの頭(HEAD)──
await section(4, () => {
    const hk = Object.keys(S.HEAD), lost = FREE.filter(k => !hk.includes(k)), extra = hk.filter(k => !FREE.includes(k));
    ok(!lost.length && !extra.length && FREE.length === 11, `4 問いの頭: HEAD の鍵 ${hk.length}本 = FREE_P2 の ${FREE.length}本${hk.join() === FREE.join() ? '(並びも同じ)' : ''}${lost.length ? ` ・ HEAD に無い: ${nos(lost)}` : ''}${extra.length ? ` ・ FREE_P2 に無い: ${nos(extra)}` : ''}`);
    const by = new Map(LISTEN.p2.map(x => [x.k, x])), off = hk.filter(k => { const q = by.get(k); return !q || !S.HEAD[k] || !q.p.startsWith(S.HEAD[k]); });
    // 頭は合っていても、語の途中で切れていたら かたまりではない(次の字が 英字・数字・アポストロフィ)
    const mid = hk.filter(k => !off.includes(k) && /[A-Za-z0-9']/.test(by.get(k).p.charAt(S.HEAD[k].length))), pair = k => `${k}「${S.HEAD[k]}」と 問い「${by.get(k) ? by.get(k).p : '束に無い'}」`;
    ok(!off.length && !mid.length, `4 問いの頭: HEAD の値 ${hk.length - off.length - mid.length} / ${hk.length}本が その瓶の問いの頭と同じ(大文字小文字まで。語の途中で切れていない)${off.length ? ` ・ ちがう: ${off.map(pair).join(' / ')}` : ''}${mid.length ? ` ・ 語の途中で切れている: ${mid.map(pair).join(' / ')}` : ''}`);
});

// ── 5 瓶の足し方(koeNext)──
await section(5, async () => {
    const h5 = [7, 28, 11, 13, 10].map(key), h10 = [...h5, ...[31, 8, 20, 24, 29].map(key)], h11 = [...h10, key(30)], is = (got, want) => got.join() === want.map(key).join();
    const a = D.koeNext([], [], []), b = D.koeNext(h5, [], []), c = D.koeNext(h10, [], []);
    ok(is(a, [7, 28, 11, 13, 10]), `5 瓶の足し方: 手持ちなし → ${nos(a) || '空'}(7,28,11,13,10 のはず)`);
    ok(is(b, [31, 8, 20, 24, 29]), `5 瓶の足し方: 5本持っている → ${nos(b) || '空'}(31,8,20,24,29 のはず)`);
    ok(is(c, [30]), `5 瓶の足し方: 10本持っている → ${nos(c) || '空'}(30 のはず)`);
    // 11本とも出したあと: 届いていない瓶だけを、最後に出たのが古い順に5本。その5本を足したあとは、残りの4本と いちばん古い1本
    const got2 = [key(28), key(13)], d = D.koeNext(h11, got2, []), e = D.koeNext([...h11, ...d], got2, []);
    ok(is(d, [7, 11, 10, 31, 8]) && is(e, [20, 24, 29, 30, 7]), `5 瓶の足し方: 11本とも持っていて 届いた瓶が2本(28,13)→ ${nos(d) || '空'}(届いていない瓶だけ 古い順に 7,11,10,31,8 のはず)・ その5本を足した次は ${nos(e) || '空'}(20,24,29,30,7 のはず)`);
    /** 11本とも出したあとの並びを、ここでも 自分で並べる(下の でたらめな並びと くらべる) */
    const oldest = (have, caught) => FREE.filter(k => !caught.includes(k)).map(k => [k, have.lastIndexOf(k)]).sort((x, y) => x[1] - y[1]).slice(0, 5).map(x => x[0]);
    // 当てずっぽうに外し続ける人: 部品(Koe.tsx の carry)と同じ順で 瓶を足していく。3本めが届くと 夜が終わるので、届くのは2本まで
    const PEOPLE = 200, MORE = 30, n = { all: 0, empty: 0, again: 0, out: 0, twice: 0, long: 0, order: 0, wrap: 0 };
    for (let p = 0; p < PEOPLE; p++) {
        // 4人に1人は 開き直した人(前に出した瓶の覚えが在る)。最初の20人は 1本も当てない。あとは 3つに1つ まぐれで当たる
        const caught = [], used = p % 4 === 3 ? FREE.filter(() => Math.random() < .5) : [], rate = p < 20 ? 0 : 1 / 3;
        const draws = D.makeDraws({ used: () => used, caught: () => caught, onDraw: () => 0, onFresh: () => { caught.length = 0; } });
        let have = [];
        for (let r = 0; r <= MORE; r++) {
            const ks = D.koeNext(have, caught, used), list = await draws.koe(have.length ? have : undefined);
            n.all++;
            if (!ks.length) { n.empty++; break; }
            if (ks.some(k => caught.includes(k))) n.again++;
            if (ks.some(k => !FREE.includes(k))) n.out++;
            if (new Set(ks).size !== ks.length) n.twice++;
            if (ks.length > 5) n.long++;
            if (FREE.every(k => have.includes(k)) && ks.join() !== oldest(have, caught).join()) n.order++;   // 11本とも出したあとなのに、届いていない瓶の 古い順でない
            if (list.map(x => x.k).join() !== ks.join()) n.wrap++;   // 部品に渡る瓶(束から引いた物)が、決めた並びと ちがう
            for (const k of ks) if (caught.length < 2 && !caught.includes(k) && Math.random() < rate) caught.push(k);
            have = [...have, ...ks];
        }
    }
    ok(!n.empty && !n.again && !n.out && !n.twice && !n.long && !n.order && !n.wrap, `5 瓶の足し方: 当てずっぽうに外し続ける人 ${PEOPLE}人 × 瓶を足す ${MORE}回(引いたのは ${n.all}回)で 瓶が尽きない(空 ${n.empty} ・ 届いた瓶の出し直し ${n.again} ・ FREE_P2 の外の瓶 ${n.out} ・ 同じ瓶が2つ ${n.twice} ・ 6本以上 ${n.long} ・ 古い順でない ${n.order} ・ 部品に渡る瓶との ちがい ${n.wrap})`);
});

// ── 6 第三夜の文(oto.json): 第一夜の瓶と同じ音だけで 6本そろうか ──
await section(6, async () => {
    const no = au => { const m = /p2-(\d+)\.mp3$/.exec(au); return m ? Number(m[1]) : -1; }, free = OTO.filter(x => D.FREE_P2.includes(no(x.au)));
    /** 段ごとの [いちばん短い語数, いちばん長い語数, 本数](draw.ts の oto と同じ)と、6本の 1本ずつの語数 */
    const TIER = [[4, 5, 3], [6, 7, 1], [6, 9, 2]], SHAPE = TIER.flatMap(([lo, hi, n]) => Array.from({ length: n }, () => [lo, hi])), RUNS = 2000;
    const n = { all: 0, short: 0, other: 0, same: 0, shape: 0 };
    const see = list => {
        n.all++;
        if (list.length !== 6) n.short++;
        if (list.some(x => !D.FREE_P2.includes(no(x.au)))) n.other++;   // 足りなくて、ほかの音(第六夜の問いの音)から足した
        if (new Set(list.map(x => x.au)).size !== list.length) n.same++;
        if (list.some((x, i) => !SHAPE[i] || x.w.length < SHAPE[i][0] || x.w.length > SHAPE[i][1])) n.shape++;
    };
    // はじめて引く人
    const first = D.makeDraws({ used: () => [], caught: () => [], onDraw: () => 0, onFresh: () => 0 });
    for (let i = 0; i < RUNS; i++) see((await first.oto()).list);
    // 負けて 引き直す人(出した文を覚えていくので、まだ出していない文が先に来る。10回ごとに 覚えを空に戻す)
    let used = []; const again = D.makeDraws({ used: () => used, caught: () => [], onDraw: () => 0, onFresh: () => 0 });
    for (let i = 0; i < RUNS; i++) { if (i % 10 === 0) used = []; const { list } = await again.oto(); see(list); used = SV.addUsed(used, list.map(x => x.k)); }
    ok(!n.short && !n.other && !n.same && !n.shape, `6 第三夜の文: FREE_P2 の音から切った ${free.length}文(全部で ${OTO.length}文)だけで、はじめて引く ${RUNS}回 + 引き直す ${RUNS}回 とも 6本そろう(6本でない ${n.short} ・ ほかの音から足した ${n.other} ・ 同じ音から2本 ${n.same} ・ 語数の並びが 4〜5×3・6〜7×1・6〜9×2 でない ${n.shape})`);
    // 総当たり: 段の中では、その語数の文を持つ音のうち まだ使っていない物が、並びしだいで どれでも先に来うる。
    // 本物の引き方で出る並びは 全部 この中に入る(広めに たどる)ので、ここで いつも6本なら、本物も いつも6本
    const auds = [...new Set(free.map(x => x.au))], can = TIER.map(([lo, hi]) => auds.map(au => free.some(x => x.au === au && x.w.length >= lo && x.w.length <= hi)));
    if (auds.length > 30) return note('6 第三夜の文: 音が 30本を越えたので、総当たりは飛ばした');
    const want = TIER.map((_, i) => TIER.slice(0, i + 1).reduce((s, t) => s + t[2], 0)), seen = new Set(), dry = new Set(); let worst = Infinity;
    const go = (ti, mask, got) => {
        const id = `${ti}/${mask}`; if (seen.has(id)) return; seen.add(id);
        if (ti === TIER.length) { worst = Math.min(worst, got); return; }
        const next = auds.map((_, i) => i).filter(i => can[ti][i] && !(mask & (1 << i)));
        if (got >= want[ti]) return go(ti + 1, mask, got);
        if (!next.length) { dry.add(ti + 1); return go(ti + 1, mask, got); }
        for (const i of next) go(ti, mask | (1 << i), got + 1);
    };
    go(0, 0, 0);
    ok(worst === 6 && !dry.size, `6 第三夜の文: 総当たりでも、どの並びでも 6本そろう(FREE_P2 の音 ${auds.length}本 = 段ごとに 使える音 ${can.map(c => c.filter(Boolean).length).join('・')}本 ・ たどった分かれ道 ${seen.size} ・ いちばん少ない時 ${worst}本${dry.size ? ` ・ 文が足りなくなる段 ${[...dry].join(',')}` : ''})`);
});

// ── 7 英語(script-en.ts)──
await section(7, () => {
    const story = new Map(), add = (t, at) => { if (typeof t === 'string' && !story.has(t)) story.set(t, at); };
    S.LOG.forEach((p, i) => { (p.faint || []).forEach(t => add(t, `LOG ${night(i)} faint`)); add(p.a, `LOG ${night(i)} a`); add(p.b, `LOG ${night(i)} b`); });
    S.RULE.forEach((r, i) => { add(r.text, `RULE ${night(i)} text`); add(r.who, `RULE ${night(i)} who`); });
    for (const k of ['a', 'b', 'c']) add(S.LAST[k], `LAST.${k}`);
    add(S.LOG_TEXT.zero, 'LOG_TEXT.zero');
    S.ZERO.lines.forEach((t, i) => add(t, `ZERO.lines ${i + 1}`)); S.ZERO.after.forEach((t, i) => add(t, `ZERO.after ${i + 1}`));
    S.BRIDGE.forEach((l, i) => add(l.t, `BRIDGE ${i + 1}行め`));
    // 前口上のうち、この入口が足した行(Koe.tsx の NIGHT から借りる3行は、空の並びを渡すと 落ちる)
    S.preOf([]).forEach((l, i) => add(l.t, `前口上 ${i + 1}行め`));
    const has = t => Object.hasOwn(EN, t) && typeof EN[t] === 'string' && EN[t].trim() !== '', lost = [...story].filter(([t]) => !has(t));
    ok(story.size > 0 && !lost.length, `7 英語: 物語として出す日本語の文 ${story.size}本のうち ${story.size - lost.length}本が EN の鍵に在る${lost.length ? ` ・ 無い: ${lost.map(([t, at]) => `${at}「${t}」`).join(' / ')}` : ''}`);
    // EN の鍵のうち、上の文に無い物。script.ts の どこかに 字として在るかで 分ける
    const src = tree(`${KOE}/script.ts`).strings, text = read(`${KOE}/script.ts`), keys = Object.keys(EN), idle = keys.filter(k => !story.has(k));
    const inScript = k => text.includes(k) || [...src].some(s => s.includes(k)), gone = idle.filter(k => !inScript(k)), kept = idle.filter(inScript);
    ok(!gone.length, `7 英語: EN の鍵 ${keys.length}本のうち、script.ts の どこにも無い文は ${gone.length}本${gone.length ? `: ${quote(gone)}` : ''}`);
    if (kept.length) note(`7 英語: script.ts に字は在るが、英語にして出す文(上の ${story.size}本)には入っていない鍵 ${kept.length}本: ${quote(kept)}`);
    // 前口上と橋を読みこむと、EN は 第2部の英語の表に 上書きで足される(quest/koeEn.tsx の addEn)。同じ鍵で 英語がちがうと、物語の行の英語まで変わる
    if (!hit(abs(STORY_EN))) return note(`7 英語: ${STORY_EN} が無いので、第2部の英語の表との照らし合わせは飛ばした`);
    const J = load(STORY_EN), table = [['台詞', J.lines || {}], ['名札', J.names || {}]], share = table.flatMap(([kind, t]) => keys.filter(k => Object.hasOwn(t, k)).map(k => ({ kind, k, en: t[k] }))), clash = share.filter(x => x.en !== EN[x.k]);
    ok(!clash.length, `7 英語: 第2部の英語の表(koe-story-en.json)と 同じ鍵 ${share.length}本(台詞 ${share.filter(x => x.kind === '台詞').length} ・ 名札 ${share.filter(x => x.kind === '名札').length})は 英語も同じ${clash.length ? ` ・ ちがう: ${clash.map(x => `${x.kind}「${x.k}」 EN "${EN[x.k]}" と 表 "${x.en}"`).join(' / ')}` : ''}`);
});

// ── 8 字: 絵文字と、書かないと決めた言葉 ──
await section(8, () => {
    const list = dir => fs.readdirSync(abs(dir), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? list(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
    const files = list(KOE).sort(), EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{FE0F}\u{20E3}]/gu, found = [];
    for (const f of files) read(f).split('\n').forEach((l, i) => { for (const m of l.matchAll(EMOJI)) found.push(`${path.basename(f)} ${i + 1}行め U+${m[0].codePointAt(0).toString(16).toUpperCase()}`); });
    ok(files.length > 0 && !found.length, `8 字: ${KOE} の ${files.length}ファイルに 絵文字が無い${found.length ? `(見つけた ${found.length}か所: ${found.slice(0, 8).join(' / ')})` : ''}`);
    const BAN = ['公式', '認定', '点が上がる', '本番と同じ', '無料'], hits = [];
    read(`${KOE}/script.ts`).split('\n').forEach((l, i) => { for (const w of BAN) if (l.includes(w)) hits.push(`${i + 1}行め「${w}」`); });
    ok(!hits.length, `8 字: script.ts に ${BAN.map(w => `「${w}」`).join('')}が無い${hits.length ? `(在る: ${hits.join(' / ')})` : ''}`);
});

// ── 9 見積もり(band.ts)。toeicIrt.ts まで読めた時だけ ──
let B = null;
try { B = load(`${KOE}/band.ts`); if (typeof B.bandOf !== 'function') throw new Error('bandOf が無い'); } catch (e) { B = null; note(`9 見積もり: band.ts を読めなかったので、ここは飛ばした(${String((e && e.message) || e).slice(0, 200)})`); }
if (B) await section(9, () => {
    /** c = Part 1〜4 の [数えた問い, そのうち 一度で聞き取れた数] */
    const heard = c => { const h = {}; c.forEach(([n, k], p) => { for (let i = 0; i < n; i++) h[`t10-p${p + 1}-q${i}`] = i < k ? 1 : 0; }); return h; };
    const band = (...c) => B.bandOf(heard(c)), kinds = a => [...new Set(a)].join(' / ');
    const one = Array.from({ length: 9 }, (_, k) => band([0, 0], [8, k]).state);
    ok(one.every(s => s === 'one'), `9 見積もり: 第一夜だけ 8問(Part 2 だけ。当たり 0〜8 のどれでも)→ ${kinds(one)}(one のはず)`);
    const few = Array.from({ length: 4 }, (_, k) => band([0, 0], [3, k]).state);
    ok(few.every(s => s === 'few'), `9 見積もり: 3問(当たり 0〜3 のどれでも)→ ${kinds(few)}(few のはず)`);
    const top = band([0, 0], [3, 3], [6, 6]);
    ok(top.state === 'floor', `9 見積もり: 9問ぜんぶ当たり(Part 2 を3 ・ Part 3 を6)→ ${top.state}${top.state === 'floor' ? `(「${top.low} 以上」)` : ''}(floor のはず)`);
    // 総当たり: Part 2 を 0〜11問 ・ Part 3 を 0〜9問 ・ Part 1 を 0〜5問。どれか1つの Part で 当たりを1つ増やした時、出る数(range は幅の下の端、floor は「◯ 以上」の数)が下がらないか
    const MAX = [5, 11, 9, 0], memo = new Map();
    const shown = c => { const id = c.join(); if (!memo.has(id)) { const b = B.bandOf(heard(c)); memo.set(id, b.state === 'range' || b.state === 'floor' ? b.low : -1); } return memo.get(id); };
    const each = function* (p, c) { if (p === 4) { yield c; return; } for (let n = 0; n <= MAX[p]; n++) for (let k = 0; k <= n; k++) yield* each(p + 1, [...c, [n, k]]); };
    let states = 0, pairs = 0; const down = [], gone = [];
    for (const c of each(0, [])) {
        states++;
        const lo = shown(c);
        for (let p = 0; p < 4; p++) {
            if (c[p][1] >= c[p][0]) continue;
            const up = c.map((x, i) => (i === p ? [x[0], x[1] + 1] : x)), hi = shown(up); pairs++;
            if (lo >= 0 && hi >= 0 && hi < lo) down.push([c, p, lo, hi]);
            if (lo >= 0 && hi < 0) gone.push([c, p, lo, hi]);
        }
    }
    const tell = ([c, p, lo, hi]) => `Part 1〜3 の[問数,当たり] ${c.slice(0, 3).map(x => `[${x}]`).join('')} で Part ${p + 1} の当たりを1つ増やすと ${lo} → ${hi < 0 ? '数が出なくなる' : hi}`;
    ok(!down.length && !gone.length, `9 見積もり: 当たりを1つ増やして 出る数が下がる並びが無い(Part 2 を 0〜11問 ・ Part 3 を 0〜9問 ・ Part 1 を 0〜5問の ${states}通り、くらべた組 ${pairs} ・ 下がる ${down.length} ・ 数が出なくなる ${gone.length})${down.length ? ` 例: ${down.slice(0, 3).map(tell).join(' / ')}` : ''}${gone.length ? ` 例: ${gone.slice(0, 3).map(tell).join(' / ')}` : ''}`);
});

note(`乱数の種 ${SEED}(同じ並びで もう一度 回す時は --seed ${SEED})`);
// 出力が 途中で切れないように、ここでは process.exit を呼ばない(残っている仕事は無いので、このまま終わる)
console.log(`だめ ${bad}`); process.exitCode = bad ? 1 : 0;
