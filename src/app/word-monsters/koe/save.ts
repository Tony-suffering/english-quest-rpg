/**
 * 声の国の別の入口(/word-monsters/koe)の進み。この端末だけに置く。
 * 旅の記録(duel:quest:v1)と、旅の中の続きの話(duel:koe:tale:v1)は 読まないし書かない。鍵を分けてあるので、同じ端末で両方遊んでも混ざらない。
 */
export const SOLO_KEY = 'duel:koe:solo:v1';
/** 終章(KoeTale)の読んだ所を置く鍵。KoeTale と Kori に そのまま渡す */
export const SOLO_TALE_KEY = 'duel:koe:solo:tale:v1';
/** 夜の数。at がこれを越えたら 終章(8)、読み終えた(9) */
export const NIGHTS = 7;
/** 第一夜で 遠吠えに入る瓶の数(日誌の「届いた声」の表も この数) */
export const CAUGHT_MAX = 3;
const USED_MAX = 300, FIRST_MAX = 400, HEARD_MAX = 400;

/** 問いの鍵 → 本番の Part(1〜4)。本番の形式でない問い(oto-… / disc-…)は 0 */
export const partOf = (k: string): number => { const m = /^t10-p([1-4])-/.exec(k); return m ? Number(m[1]) : 0; };

export type Step = 'open' | 'log' | 'after';
/** その夜の数。どれも「その問いへの最初の答え」だけ。ok = 一度で聞き取れた / again = 聞き直して当てた / ng = 外した。第一夜だけ、一度めに外した瓶が あとで届いたら ng から again へ 1つ移す */
export type Tally = { ok: number; again: number; ng: number };
export type Save = {
    v: 1;
    /** 1〜7 = その夜 / 8 = 終章 / 9 = 読み終えた */
    at: number;
    /** open = 語りと遊び / log = 日誌 / after = 引き */
    step: Step;
    /** その夜の語りを見たか(見ていれば、戻った時に 遊びの頭から) */
    seen: boolean;
    /** その夜の負けた回数(2回までは 負けるたびに 1段ゆるめる) */
    loss: number;
    /** 「負けたかもしれない」の印。問題を出し終えた時に付け、勝った時に消す。付いたまま もう一度 引いたら 負けを1つ数える(負けの画面で閉じて 開き直した人も 数えられるように、ここに置く) */
    maybe: boolean;
    /** 出した問題の鍵(つぎに引く時、まだ出していない物を先にする) */
    used: string[];
    /** 最初の答えを数えた問い。「夜の番号/問いの鍵」(同じ問いが 別の夜に出ても、夜ごとの数が合うように 夜を頭に付ける) */
    first: string[];
    nights: Tally[];
    /** 最初の瓶。0 = まだ / 1 = 音を鳴らせずに通った / 2 = 聞いて選んだ(script.ts の ZERO_ON が false の間は 使わない) */
    zero: 0 | 1 | 2;
    /** リスニングの見積もり(band.ts)に数える問い。鍵 = 問いの鍵 / 値 1 = 一度で聞き取れた・0 = 聞き直した か 届かなかった。鍵ごとに 最初の1回だけ入れる */
    heard: Record<string, 0 | 1>;
    /** 第一夜で 狼に届いた瓶の鍵(届いた順。CAUGHT_MAX 本まで)。日誌 第一夜の「届いた声」の表に出す。第一夜を 0 から読み直す時に 空に戻す */
    caught: string[];
    /** 七夜の覚え書きを見たか(第七夜の日誌のあとに 1回 出す。見たら 第七夜の引きへ) */
    sum: boolean;
};

export const fresh = (): Save => ({ v: 1, at: 1, step: 'open', seen: false, loss: 0, maybe: false, used: [], first: [], nights: Array.from({ length: NIGHTS }, () => ({ ok: 0, again: 0, ng: 0 })), zero: 0, heard: {}, caught: [], sum: false });

const int = (x: unknown, lo: number, hi: number, d: number) => { const n = Math.floor(Number(x)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const strs = (x: unknown, max: number) => { const a: unknown[] = Array.isArray(x) ? x : []; return a.filter((s): s is string => typeof s === 'string').slice(-max); };
const obj = (x: unknown) => (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;

/** 欠けた欄や 形のちがう値があっても、読める所だけ使う(検査の道具が作った保存でも、欄が足される前の保存でも 止まらないように) */
export function tidy(x: unknown): Save {
    const o = obj(x), at = int(o.at, 1, NIGHTS + 2, 1), rows: unknown[] = Array.isArray(o.nights) ? o.nights : [];
    const step: Step = o.step === 'log' ? 'log' : o.step === 'after' ? 'after' : 'open';
    return {
        v: 1, at, step: at <= NIGHTS ? step : 'open', seen: o.seen === true, loss: int(o.loss, 0, 99, 0), maybe: o.maybe === true,
        used: strs(o.used, USED_MAX), first: strs(o.first, FIRST_MAX),
        nights: Array.from({ length: NIGHTS }, (_, i) => { const r = obj(rows[i]); return { ok: int(r.ok, 0, 999, 0), again: int(r.again, 0, 999, 0), ng: int(r.ng, 0, 999, 0) }; }),
        zero: int(o.zero, 0, 2, 0) as 0 | 1 | 2,
        heard: Object.fromEntries(Object.entries(obj(o.heard)).filter((e): e is [string, 0 | 1] => e[1] === 0 || e[1] === 1).slice(-HEARD_MAX)),
        caught: [...new Set(strs(o.caught, 99))].slice(0, CAUGHT_MAX),
        sum: o.sum === true,
    };
}

/** この端末の進み。無ければ null(はじめての人)。こわれていて読めない時も null にして、最初から聞けるようにする */
export function readSolo(): Save | null {
    try { const s = localStorage.getItem(SOLO_KEY); return s ? tidy(JSON.parse(s)) : null; } catch { return null; }
}
export function writeSolo(s: Save) {
    try { localStorage.setItem(SOLO_KEY, JSON.stringify(s)); } catch { /* 書けない端末でも 最後まで聞ける(戻った時に 続きからにならないだけ) */ }
}
/** 最初から(?new)。終章の読んだ所も いっしょに消す */
export function clearSolo() {
    try { localStorage.removeItem(SOLO_KEY); localStorage.removeItem(SOLO_TALE_KEY); } catch { /* 消せなくても 開ける */ }
}

/** 終章を 最後の話まで読んだか(len = 話の数)。終章の部品(KoeTale)が 自分の鍵に 読んだ話の数を書いている */
export const taleRead = (len: number) => { try { return Number(localStorage.getItem(SOLO_TALE_KEY)) >= len; } catch { return false; } };

/** 出した問題を足す(同じ鍵は1つ。古い物から落とす) */
export const addUsed = (used: string[], ks: string[]) => [...used, ...ks.filter(k => !used.includes(k))].slice(-USED_MAX);
/** 数えた問いを1つ足す */
export const addFirst = (first: string[], id: string) => [...first, id].slice(-FIRST_MAX);
/** その夜の数に 答えを1つ足す */
export const bump = (t: Tally, kind: keyof Tally): Tally => ({ ok: t.ok + (kind === 'ok' ? 1 : 0), again: t.again + (kind === 'again' ? 1 : 0), ng: t.ng + (kind === 'ng' ? 1 : 0) });
