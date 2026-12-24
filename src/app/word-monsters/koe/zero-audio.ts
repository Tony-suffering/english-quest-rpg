/**
 * 最初の瓶(KoeZero)の音。入口の頁が じかに読む小さい部品(瓶の画面そのものは 押したあとで読む)。
 * iPhone は「押した その手の中」でしか AudioContext を起こせない。だから 入口のボタンの中で zeroUnlock を呼び、
 * 音のファイルは 入口が見えている間に 先に取っておく。瓶の画面は 出た時には もう鳴らせる。
 * 鳴らすのは 模試10 の Part 2・7番の「問い」だけ(返事 A〜C は 第一夜の1本めで聞く)。切る所は /quest/koe-cut.json の t10-p2-7 と同じ。
 */
const AU = '/toeic/10/p2-7.mp3', FROM = 1.75, LEN = 2.85;
/** 第一夜の1本めに置く問い(最初の瓶と同じ声) */
export const ZERO_K = 't10-p2-7';
/** 鳴っている長さ(ミリ秒)。鳴り終わりの合図が来ない端末でも、この時間で先へ進める */
export const ZERO_MS = Math.round(LEN * 1000);

type Ctor = typeof AudioContext;
let ac: AudioContext | null = null, raw: Promise<ArrayBuffer | null> | null = null, buf: Promise<AudioBuffer | null> | null = null, now: AudioBufferSourceNode | null = null;

/** 回線が詰まっている時に 待つ長さ。これを過ぎたら あきらめる(瓶の画面は 物語へ進む) */
const FETCH_MS = 8000;
/** 入口が見えている間に呼ぶ: 音のファイルを 先に取っておく(取れなくても 止めない。瓶の画面は 物語へ進む)。取れなかった時は 覚えておかず、つぎに呼ばれた時に もう一度 取りに行く */
export function zeroFetch() {
    if (!raw) {
        const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = window.setTimeout(() => ctl?.abort(), FETCH_MS);
        const mine: Promise<ArrayBuffer | null> = fetch(AU, ctl ? { signal: ctl.signal } : undefined).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
            .then(x => { window.clearTimeout(t); if (!x && raw === mine) raw = null; return x; });
        raw = mine;
    }
    return raw;
}
/** 音のファイルを 鳴らせる形にする。約束を返さない古い decodeAudioData(古い iPhone)でも動くように、合図の関数も渡す */
const decode = (a: AudioContext, x: ArrayBuffer) => new Promise<AudioBuffer | null>(done => {
    try { const p = a.decodeAudioData(x, b => done(b), () => done(null)) as Promise<AudioBuffer> | undefined; if (p && typeof p.then === 'function') p.then(b => done(b), () => done(null)); } catch { done(null); }
});
/** 入口のボタンを押した その手の中で呼ぶ。「もう一度鳴らす」を押した時も ここ(止まっていた AudioContext を 起こし直す) */
export function zeroUnlock() {
    try {
        if (!ac) { const C: Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: Ctor }).webkitAudioContext; ac = new C(); }
        void ac.resume();
        const a = ac;
        if (!buf) {
            const mine: Promise<AudioBuffer | null> = zeroFetch().then(x => (x ? decode(a, x.slice(0)) : null)).catch(() => null).then(b => { if (!b && buf === mine) buf = null; return b; });
            buf = mine;
        }
    } catch { /* 鳴らせない端末は 瓶の画面が 物語へ進める */ }
}
/** 問いを1回鳴らす。鳴らせたら true。onEnd は 鳴り終わった時(止めた時は呼ばない) */
export async function zeroPlay(onEnd: () => void): Promise<boolean> {
    const a = ac, b = buf ? await buf : null;
    if (!a || !b || a !== ac) return false;
    try {
        zeroStop(); void a.resume();
        const s = a.createBufferSource(); s.buffer = b; s.connect(a.destination);
        s.onended = () => { if (now === s) { now = null; onEnd(); } };
        now = s; s.start(0, FROM, LEN);
        return true;
    } catch { return false; }
}
export function zeroStop() { const s = now; now = null; if (s) try { s.stop(); } catch { /* もう終わっている */ } }
/** 瓶の画面を出る時に呼ぶ(AudioContext は 数に限りがある。物語の部品は 自分の物を作る) */
export function zeroClose() { zeroStop(); const a = ac; ac = null; buf = null; if (a) void a.close().catch(() => 0); }
