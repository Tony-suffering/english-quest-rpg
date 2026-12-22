/**
 * 霧の主(2026-12-22 本人「もっとおもしろく　開発を続けて　濃く」)の決まりと数字。画面から切り離して scripts/duel-fog-sim.mts で試す。
 *
 * TOEIC の Part 5 は、文を全部読まなくても解ける。どこを見れば足りるかは 問題の型で決まっている。それを戦いの決まりにした。
 *   - 文のところどころに霧がかかる(fogOf)。晴らすたび、時間がたつたび、息が減る。残った息が そのまま攻撃の強さになる
 *   - 息が尽きると霧は全部晴れる(読めば必ず解ける。ただし一撃は弱い)
 *   - 7つの型に主が1体ずつ。主ごとに 霧の決まりがちがう
 */
import type { P5 } from './part5';

export type FogType = '品詞' | '前置詞' | '接続詞' | '代名詞・限定詞' | '動詞形' | '語彙' | '関係詞';
export type Twist = 'near' | 'spread' | 'half' | 'mirror' | 'time' | 'close' | 'hang';
export type Lord = { t: FogType; k: string; twist: Twist; rule: string; look: string; meet: string; hurt: string; eat: string; lose: string; join: string };

export const LORDS: Lord[] = [
    { t: '品詞', k: 'm115', twist: 'near', rule: '空欄の両どなりには 霧がかからない。息は 2倍の速さで減る', look: '両どなりだけ見る。冠詞と名詞の間なら形容詞、動詞の横なら副詞。訳さなくていい', meet: '同じ言葉でも、置き場所で形がかわる。俺はカエルだから くわしい', hurt: '形を 見ぬいたか', eat: 'それは 別の形だ', lose: '訳さずに 当てやがった', join: '形をかえて お前の隊に入る' },
    { t: '前置詞', k: 'm145', twist: 'spread', rule: '霧は 空欄に近い所からしか 晴れない', look: '後ろの名詞を見る。時刻か、場所か、期限か。前の動詞と組になることもある', meet: '北へ、から、まで。風向き1つで 話は逆になる', hurt: '風を 読んだな', eat: '向きが ちがう', lose: '羽根が 止まった。完敗だ', join: '行き先は お前が決めろ' },
    { t: '接続詞', k: 'm122', twist: 'half', rule: '1回で ひとかたまり全部晴れる。そのかわり 息を3つ使う', look: '空欄の後ろに 主語と動詞があるか。あれば接続詞、名詞だけなら前置詞。前後の流れが そのままか逆かも見る', meet: '2つの文を 1本の縄で結ぶ。それが仕事だ。もう40年やってる', hurt: '結び目を ほどいたか', eat: 'その縄じゃ 船が流れる', lose: '……いい結びだ', join: '弟子を取るつもりは なかったんだが' },
    { t: '代名詞・限定詞', k: 'm126', twist: 'mirror', rule: '選択肢が 鏡文字になる', look: '誰の代わりか探す。名詞の前なら所有格、動詞の後ろなら目的格。数が1つか2つ以上かも見る', meet: '私は誰かの代わり。誰の代わりかは、文の中に書いてある', hurt: '映っているのは……私?', eat: 'それは 別の人よ', lose: '鏡のほうが 先に割れるなんて', join: 'あなたの代わりに 戦ってあげる' },
    { t: '動詞形', k: 'm128', twist: 'time', rule: '時を表す言葉は 霧の中でも光る', look: '主語が1つか2つ以上か、する側かされる側か、いつの話か。yesterday や since を先に探す', meet: 'きのうの話か、あしたの話か。砂を見れば すぐ分かる', hurt: '時を 当てたな', eat: '砂が 逆に落ちるぞ', lose: '時間切れは こちらのほうか', join: 'お前の時間を 少し もらうぞ' },
    { t: '語彙', k: 'm127', twist: 'close', rule: '晴らした言葉は 4秒で また霧にかくれる', look: '形では決まらない。so や because の後ろに 理由が書いてある。そこを見る', meet: 'どれも いい響きだろう? でも意味が合うのは 1つだけ', hurt: 'いい耳を している', eat: '響きに だまされたね', lose: 'すばらしい。もう一度 聞かせてくれ', join: 'その耳のそばに いさせてほしい' },
    { t: '関係詞', k: 'm130', twist: 'hang', rule: '空欄の前の2語には 霧がかからない。後ろの霧は 1回で2つずつ晴れる', look: '前が人か物か。後ろに主語がなければ who や which、名詞がすぐ続いて動詞が来れば whose', meet: '名前のあとに 話を1つ ぶらさげる。俺みたいに', hurt: '落ちる、落ちる', eat: 'ぶらさげる物が ちがう', lose: '頭に 血がのぼった', join: 'お前の後ろに ぶらさがってく' },
];
export const lordOfType = (t: string) => LORDS.find(l => l.t === t);

export const BREATH = 12, HEARTS = 3, SECOND_HIT = 10, PEEL = 2;   // PEEL = 霧を1つ晴らす息
/** 星ごとの 主の体力と、息が1つ減るまでの秒 */
export const FOE_HP = [130, 170, 210], DRAIN = [5, 4, 3], ALL_HP = 300;
export const drainOf = (tw: Twist, rank: number) => DRAIN[rank] / (tw === 'near' ? 2 : 1);
/** 当てた時の強さ。sharp = 答えの決め手になる所だけを めくっていた */
export const hitOf = (breath: number, sharp: boolean) => Math.round((10 + breath * 4) * (sharp ? 1.3 : 1));

export type Tok = { w: string; gap?: boolean };
export type Line = { toks: Tok[]; gap: number; key: Set<number>; seg: number[] };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'’-]/g, '');

/** 文を語に分け、決め手になる所(解説が引いている語句)と かたまり(コンマと空所で切る)を出す */
export function cut(q: P5): Line {
    const [l, r] = q.s.split(/-{3,}/), L = l.trim().split(/\s+/).filter(Boolean), R0 = r.trim(), glued = /^\s/.test(r) ? '' : (R0.match(/^[^\s]*/)?.[0] || '');
    const R = (glued ? R0.slice(glued.length).trim() : R0).split(/\s+/).filter(Boolean);
    const toks: Tok[] = [...L.map(w => ({ w })), { w: glued, gap: true }, ...R.map(w => ({ w }))], gap = L.length;
    const words = toks.map((t, i) => (i === gap ? norm(q.c[q.a]).split(/\s+/)[0] : norm(t.w)));
    // 空所に2語入る答え(was sent)は、つないだ1語として見る
    if (/\s/.test(q.c[q.a])) words[gap] = '*';
    const key = new Set<number>();
    for (const m of q.why.replace(/~|-{3,}/g, ' * ').matchAll(/[A-Za-z*][A-Za-z0-9'’.,:* -]*/g)) {
        const run = m[0].split(/\s+/).map(x => (x === '*' ? '*' : norm(x))).filter(Boolean); if (run.length > 6 || run.every(x => x === '*')) continue;
        for (let i = 0; i + run.length <= words.length; i++) {
            if (!run.every((x, j) => x === words[i + j] || (i + j === gap && (x === '*' || words[gap] === '*')))) continue;
            if (run.length === 1 && run[0].length < 4 && Math.abs(i - gap) > 2) continue;   // the や of が あちこちに当たるのを避ける
            // 品詞は すぐ近くだけで決まる。解説が文の骨組みを引いていても、離れた所は決め手にしない
            for (let j = 0; j < run.length; j++) if (i + j !== gap && (q.t !== '品詞' || Math.abs(i + j - gap) <= 3)) key.add(i + j);
        }
    }
    let s = 0; const seg = toks.map((t, i) => { if (i === gap) { s++; const v = s; s++; return v; } const v = s; if (/[,;]$/.test(t.w)) s++; return v; });
    return { toks, gap, key, seg };
}
const TIME = /^(yesterday|today|tomorrow|tonight|now|currently|already|recently|lately|soon|last|next|this|since|ago|by|before|after|until|when|while|every|each|once|usually|often|always|annually|previous|previously|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|morning|afternoon|evening|week|weeks|month|months|year|years|day|days|\d{4})$/;
export const isTime = (w: string) => TIME.test(norm(w));

/**
 * 霧がかかる語。2版め(2026-12-22 本人「よめないじゃん？なにも」): 前は全部の語を隠していて、読み込み中の画面にしか見えず、読む物が無かった。
 * 文は最初から読める。隠れるのは 決め手になる語(近い物から3つまで)と、まぎらわしい語を足した 多くて5語。どれを晴らすかが勝負。
 */
export function fogOf(tw: Twist, x: Line): Set<number> {
    const n = x.toks.length, free = new Set([x.gap]), near = (a: number, b: number) => Math.abs(a - x.gap) - Math.abs(b - x.gap) || a - b;
    if (tw === 'near') { free.add(x.gap - 1); free.add(x.gap + 1); }
    if (tw === 'hang') { free.add(x.gap - 1); free.add(x.gap - 2); }
    const can = x.toks.map((_, i) => i).filter(i => !free.has(i) && norm(x.toks[i].w)), max = Math.min(5, Math.max(2, Math.round((n - 1) * .3)));
    const fog = new Set(can.filter(i => x.key.has(i)).sort(near).slice(0, Math.min(3, max - 1)));
    if (tw === 'time') for (const i of can) if (fog.size < max && isTime(x.toks[i].w)) fog.add(i);
    // まぎらわしい語: 長めの語から、文の中に散らばるように(同じ問題なら いつも同じ所)
    const rest = can.filter(i => !fog.has(i)).sort((a, b) => (norm(x.toks[b].w).length > 3 ? 1 : 0) - (norm(x.toks[a].w).length > 3 ? 1 : 0) || (a * 7 + x.gap) % 11 - (b * 7 + x.gap) % 11);
    for (const i of rest) if (fog.size < max) fog.add(i);
    return fog;
}
/** 戦いの初めに見えている語 */
export function openAt0(tw: Twist, x: Line): Set<number> {
    const fog = fogOf(tw, x); return new Set(x.toks.map((_, i) => i).filter(i => i !== x.gap && !fog.has(i)));
}
/** i を押した時に めくれる語と、使う息。めくれない所なら null */
export function openBy(tw: Twist, x: Line, open: Set<number>, i: number): { add: number[]; cost: number } | null {
    if (i === x.gap || open.has(i) || !x.toks[i]) return null;
    if (tw === 'half') return { add: x.toks.map((_, j) => j).filter(j => x.seg[j] === x.seg[i] && j !== x.gap && !open.has(j)), cost: 3 };
    if (tw === 'spread') { let a = x.gap - 1, b = x.gap + 1; while (open.has(a)) a--; while (open.has(b)) b++; return i === a || i === b ? { add: [i], cost: PEEL } : null; }
    if (tw === 'hang' && i > x.gap) return { add: x.toks.map((_, j) => j).filter(j => j >= i && !open.has(j)).slice(0, 2), cost: PEEL };
    return { add: [i], cost: PEEL };
}

// ── 記録 ──
const KEY = 'duel:quest:fog:v1';
export type FogLog = { star: Record<string, number>; met: Record<string, number>; day: number; all: number };
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
export const loadFog = (): FogLog => { try { return { star: {}, met: {}, day: 0, all: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { star: {}, met: {}, day: 0, all: 0 }; } };
const saveFog = (l: FogLog) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* 書けなくても続く */ } };
export const meetFog = (t: string) => { const l = loadFog(); l.met[t] = (l.met[t] || 0) + 1; saveFog(l); };
/** 勝った。返すのは 新しい星(もう星3つなら 0)。地図の主は その日は消える */
export function winFog(t: string, rank: number): number { const l = loadFog(); l.day = today(); let got = 0; if (t === 'all') { if (!l.all) got = 1; l.all++; } else if (rank + 1 > (l.star[t] || 0)) { l.star[t] = rank + 1; got = rank + 1; } saveFog(l); return got; }
/** きょう 地図に立つ主。弱い型があればその主、無ければ 星の少ない主を日替わりで */
export function fogToday(weak: string): Lord | null {
    const l = loadFog(); if (l.day === today()) return null;
    const rest = LORDS.filter(x => (l.star[x.t] || 0) < 3); if (!rest.length) return null;
    const w = rest.find(x => x.t === weak); if (w) return w;
    const lo = Math.min(...rest.map(x => l.star[x.t] || 0)), a = rest.filter(x => (l.star[x.t] || 0) === lo);
    return a[today() % a.length];
}
/** 出す問題。星が上がるほど 難しい3分の1へ。最近見ていない物から */
export function fogQs(qs: P5[], t: string, rank: number, seen: Record<string, number>, n = 14, rnd: () => number = Math.random): P5[] {
    const a = qs.filter(q => q.t === t).sort((x, y) => x.p[1] - y.p[1]), size = Math.max(12, Math.ceil(a.length / 2)), from = Math.round((a.length - Math.min(size, a.length)) * rank / 2);
    return a.slice(from, from + size).map(q => ({ q, s: (seen[q.k] || 0) + rnd() })).sort((x, y) => x.s - y.s).slice(0, n * 2).map(x => x.q).sort((x, y) => (seen[x.k] || 0) - (seen[y.k] || 0) || rnd() - .5).slice(0, n);
}
/** 目のつけ所: 決め手になる所だけで答えたか */
export function sharpOf(tw: Twist, x: Line, open: Set<number>): boolean {
    const st = openAt0(tw, x), more = [...open].filter(i => !st.has(i));
    if (tw === 'half') return new Set(more.map(i => x.seg[i])).size <= 1;
    return more.length <= 1 || (x.key.size ? more.every(i => x.key.has(i)) : more.length <= 2);
}
