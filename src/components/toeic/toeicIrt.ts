/**
 * SCOREPASS の換算と、実力 θ の推定 (項目反応理論 3PL)。
 *
 * 本元と同じ流れ:
 *  1. 1問ずつ a(識別力)・b(難しさ)・c(当てずっぽう) を持つ (src/data/english/toeic-irt.ts)
 *  2. その回で「正答数 x」になる実力 θ を探す (その回の全問の正答の見込みの合計 = x)
 *  3. 同じ θ の人が 基準の回で取る正答数に読みかえ、基準の回の換算表で 5〜495 点にする
 *     (IRT の true score equating。難しい回は 同じ正答数でも点が高く出る)
 *  4. 誤差は テスト情報量から出す (1 / √情報量)
 *
 * θ の目盛りは、旅 (WORD MONSTERS) の言葉とも共通。どちらで答えても 同じ θ が育つ。
 */
import { IRT_BASE_TCC, IRT_FORMS as GUESSED } from '@/data/english/toeic-irt';
import { IRT_MEASURED } from '@/data/english/toeic-irt-measured';

/** 問題の a・b・c。b は 本物の答えで測り直した物 (toeic-irt-measured.ts) があればそちら、無ければ特徴からの見積もり */
const IRT_FORMS: Record<string, [number, number, number][]> = Object.fromEntries(Object.entries(GUESSED).map(([f, list]) => {
    const m = IRT_MEASURED[f]; return [f, m ? list.map(([a, b, c], i) => [a, m[String(101 + i)] ?? b, c] as [number, number, number]) : list];
}));

export type Item = [a: number, b: number, c: number];
type Anchor = [raw: number, scaled: number];

/** 基準の回の 正答数 → 点。上ほど1問が重い */
const READING_ANCHORS: Anchor[] = [
    [0, 5], [10, 35], [20, 70], [30, 110], [40, 160], [50, 210],
    [60, 260], [70, 315], [80, 370], [90, 430], [95, 460], [100, 495],
];
const LISTENING_ANCHORS: Anchor[] = [
    [0, 5], [10, 40], [20, 90], [30, 140], [40, 195], [50, 245],
    [60, 295], [70, 345], [80, 395], [90, 445], [95, 475], [100, 495],
];

const round5 = (n: number) => Math.round(n / 5) * 5;
const clampScore = (n: number) => Math.min(495, Math.max(5, n));
function interp(table: Anchor[], x: number): number {
    const r = Math.min(100, Math.max(0, x));
    for (let i = 1; i < table.length; i++) {
        const [x1, y1] = table[i];
        if (r <= x1) { const [x0, y0] = table[i - 1]; return y0 + ((r - x0) / (x1 - x0)) * (y1 - y0); }
    }
    return 495;
}

export const p3 = ([a, b, c]: Item, th: number) => c + (1 - c) / (1 + Math.exp(-1.7 * a * (th - b)));
const tcc = (items: Item[], th: number) => items.reduce((n, it) => n + p3(it, th), 0);
const info = (items: Item[], th: number) => items.reduce((n, it) => {
    const [a, , c] = it, p = p3(it, th);
    return n + (1.7 * a) ** 2 * ((p - c) / (1 - c)) ** 2 * ((1 - p) / p);
}, 0);

/** 基準の回で θ の人が取る正答数 */
function baseTcc(th: number): number {
    const k = (Math.min(4, Math.max(-4, th)) + 4) / 0.1, i = Math.min(79, Math.floor(k)), f = k - i;
    return IRT_BASE_TCC[i] * (1 - f) + IRT_BASE_TCC[i + 1] * f;
}

/** θ → Reading の点 (基準の回の換算) */
export const readingFromTheta = (th: number) => clampScore(interp(READING_ANCHORS, baseTcc(th)));
/** θ → Listening の点。Listening の問題の数字はまだ無いので、受験者全体で Listening が Reading より 45 点ほど高い傾向で置く */
export const listeningFromTheta = (th: number) => clampScore(readingFromTheta(th) + 45 * Math.max(0, 1 - Math.abs(th) / 4));
export const totalFromTheta = (th: number) => readingFromTheta(th) + listeningFromTheta(th);

/** 合計の点 → θ (旅の言葉の帯を θ に置くのに使う) */
export function thetaForTotal(total: number): number {
    let lo = -4, hi = 4;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (totalFromTheta(m) < total) lo = m; else hi = m; }
    return (lo + hi) / 2;
}

export interface Converted { theta: number; mid: number; low: number; high: number; }

/** その回の正答数 → 換算スコア (Reading)。その回の数字が無ければ null */
export function convertReading(formId: string, raw: number): Converted | null {
    const items = IRT_FORMS[formId] as Item[] | undefined;
    if (!items) return null;
    const floor = items.reduce((n, it) => n + it[2], 0);        // 当てずっぽうだけで取れる数
    let th: number;
    if (raw <= floor + 0.5) {
        th = -4 + (raw / (floor + 0.5)) * 1.0;                     // 底の近くは 0 点〜底を まっすぐつなぐ
    } else if (raw >= 100) {
        th = 4;
    } else {
        let lo = -4, hi = 4;
        for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (tcc(items, m) < raw) lo = m; else hi = m; }
        th = (lo + hi) / 2;
    }
    const se = 1 / Math.sqrt(Math.max(0.5, info(items, th)));
    const mid = raw >= 100 ? 495 : round5(readingFromTheta(th));
    return {
        theta: th,
        mid,
        low: round5(readingFromTheta(th - se)),
        high: raw >= 100 ? 495 : Math.max(mid, round5(readingFromTheta(th + se))),
    };
}

/** Listening はまだ1枚の表 (問題ごとの数字が無い) */
export function convertListening(raw: number): Converted {
    const v = interp(LISTENING_ANCHORS, raw);
    return { theta: NaN, mid: clampScore(round5(v)), low: clampScore(round5(v - 25)), high: raw >= 100 ? 495 : clampScore(round5(v + 25)) };
}

// ---------------------------------------------------------------------------
// 答えの1つ1つから θ を出す (EAP: 受験者全体を前提に、答えに合う θ の重心をとる)
// ---------------------------------------------------------------------------

export interface Response { item: Item; ok: boolean; w?: number; }
const GRID = Array.from({ length: 321 }, (_, i) => -4 + i * 0.025);

export interface Estimate { theta: number; sd: number; total: number; totalLow: number; totalHigh: number; reading: number; n: number; }

export function estimate(responses: Response[]): Estimate {
    const logPost = GRID.map((th) => {
        let lp = -th * th / 2;                                       // 受験者全体: 真ん中 0、ばらつき 1
        for (const r of responses) { const p = p3(r.item, th); lp += (r.w ?? 1) * Math.log(r.ok ? p : 1 - p); }
        return lp;
    });
    const mx = Math.max(...logPost), w = logPost.map((l) => Math.exp(l - mx)), s = w.reduce((a, b) => a + b, 0);
    const theta = GRID.reduce((n, th, i) => n + th * w[i], 0) / s;
    const sd = Math.sqrt(GRID.reduce((n, th, i) => n + (th - theta) ** 2 * w[i], 0) / s);
    // 合計点の幅は θ の分布の 16% と 84% の所
    let acc = 0, lo = theta, hi = theta;
    for (let i = 0; i < GRID.length; i++) { acc += w[i] / s; if (acc < 0.16) lo = GRID[i]; if (acc < 0.84) hi = GRID[i]; }
    const r10 = (n: number) => Math.round(n / 5) * 5;
    return { theta, sd, total: r10(totalFromTheta(theta)), totalLow: r10(totalFromTheta(lo)), totalHigh: r10(totalFromTheta(hi)), reading: r10(readingFromTheta(theta)), n: responses.length };
}

/** 旅の言葉 1語 = 1問。帯 B の言葉は、合計 B 点の人が 7 割ほど知っている難しさに置く */
const BAND_THETA: Record<number, number> = {};
export function wordItem(band: number): Item {
    if (BAND_THETA[band] === undefined) BAND_THETA[band] = thetaForTotal(band) - 0.45;
    return [1.2, BAND_THETA[band], 0.25];
}

export const formItems = (formId: string): Item[] | undefined => IRT_FORMS[formId] as Item[] | undefined;

// ---------------------------------------------------------------------------
// 端末の中の記録。とにおラボでは 模試 (/english/scorepass) と 旅 (/word-duel/quest) が同じ記録を読む
// ---------------------------------------------------------------------------

const KEY = 'toeic:responses:v1';
export interface FormResult { form: string; day: number; answers: Record<number, boolean>; }
export function loadFormResults(): FormResult[] {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
/** 採点したら回ごとに1つ残す (同じ回は最新で上書き) */
export function saveFormResult(form: string, answers: Record<number, boolean>) {
    try {
        const day = Math.floor((Date.now() + 9 * 3600e3) / 864e5);
        const rest = loadFormResults().filter((r) => r.form !== form);
        localStorage.setItem(KEY, JSON.stringify([...rest, { form, day, answers }]));
    } catch { /* 書けなくても採点は出る */ }
}
/** 模試の答えを θ の材料にする */
export function formResponses(results: FormResult[] = loadFormResults()): Response[] {
    const out: Response[] = [];
    for (const r of results) {
        const items = formItems(r.form);
        if (!items) continue;
        for (const [no, ok] of Object.entries(r.answers)) { const it = items[Number(no) - 101]; if (it) out.push({ item: it, ok }); }
    }
    return out;
}
