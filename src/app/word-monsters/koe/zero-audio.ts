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

/** 入口が見えている間に呼ぶ: 音のファイルを 先に取っておく(取れなくても 止めない。瓶の画面は 物語へ進む) */
export function zeroFetch() {
    if (!raw) raw = fetch(AU).then(r => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
    return raw;
}
/** 入口のボタンを押した その手の中で呼ぶ。「もう一度鳴らす」を押した時も ここ(止まっていた AudioContext を 起こし直す) */
export function zeroUnlock() {
    try {
        if (!ac) { const C: Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: Ctor }).webkitAudioContext; ac = new C(); }
        void ac.resume();
        const a = ac;
        if (!buf) buf = zeroFetch().then(x => (x ? a.decodeAudioData(x.slice(0)) : null)).catch(() => null);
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
