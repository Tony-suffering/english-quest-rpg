/**
 * ガチャの音。全部 Web Audio で合成する(素材ファイルなし、遅れなく重ねられる)
 * 最初のタップで wake() を呼んで AudioContext を起こす。消音中は何も鳴らさない(演出は全部見える)
 * 段が上がるほど音が高く、厚くなる
 */
type Ctx = AudioContext;
let ctx: Ctx | null = null, master: GainNode | null = null, on = true, vol = 0.7;

export function wake() {
    if (typeof window === 'undefined') return;
    if (!ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? vol : 0; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
}
export function setSound(enabled: boolean, volume = vol) {
    on = enabled; vol = volume;
    if (master && ctx) master.gain.setTargetAtTime(on ? vol : 0, ctx.currentTime, 0.02);
}
export const soundOn = () => on;

function tone(f: number, t0: number, dur: number, type: OscillatorType = 'sine', g = 0.25, f2?: number) {
    if (!ctx || !master || !on) return;
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    a.gain.setValueAtTime(0.0001, t0); a.gain.exponentialRampToValueAtTime(g, t0 + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(a); a.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(t0: number, dur: number, g = 0.2, hp = 800) {
    if (!ctx || !master || !on) return;
    const len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; a.gain.value = g;
    s.connect(f); f.connect(a); a.connect(master); s.start(t0);
}
const now = () => (ctx ? ctx.currentTime : 0);
/** 段ごとの主音(白 → 虹で上がる) */
const ROOT = [0, 392, 440, 523.25, 587.33, 698.46, 783.99];

export const sfx = {
    /** 石を入れる(カラン) */
    stone(i = 0) { const t = now() + i * 0.06; tone(2400 + i * 140, t, 0.09, 'triangle', 0.12); tone(3600 + i * 90, t + 0.01, 0.06, 'sine', 0.06); },
    /** 卵が台に落ちる */
    land() { const t = now(); tone(120, t, 0.25, 'sine', 0.5, 50); noise(t, 0.12, 0.12, 300); },
    /** 光る(段の色で) */
    glow(tier: number) { const t = now(), f = ROOT[tier] || 392; tone(f, t, 0.9, 'sine', 0.12); tone(f * 1.5, t + 0.05, 0.8, 'sine', 0.06); },
    /** 揺れ(ゴトッ) */
    shake(strong = false) { const t = now(); tone(strong ? 95 : 140, t, 0.18, 'triangle', strong ? 0.45 : 0.3, 60); noise(t, 0.08, 0.08, 1200); },
    /** 昇格(キュイン → 段の和音) */
    promote(tier: number) {
        const t = now(), f = ROOT[tier] || 523;
        tone(f / 2, t, 0.35, 'sawtooth', 0.08, f * 2);
        [1, 1.25, 1.5, 2].forEach((k, i) => tone(f * k, t + 0.18 + i * 0.05, 0.7, i % 2 ? 'triangle' : 'sine', 0.13));
        noise(t + 0.18, 0.3, 0.1, 4000);
    },
    /** 割れる */
    burst(tier: number) {
        const t = now(), f = ROOT[tier] || 440;
        noise(t, 0.5, 0.3, 600); tone(70, t, 0.5, 'sine', 0.55, 40);
        const chord = tier >= 5 ? [1, 1.25, 1.5, 2, 2.5, 3] : tier >= 3 ? [1, 1.25, 1.5, 2] : [1, 1.5];
        chord.forEach((k, i) => tone(f * k, t + 0.08 + i * 0.04, tier >= 5 ? 1.8 : 0.9, i % 2 ? 'triangle' : 'sine', 0.1));
    },
    /** 虹のファンファーレ */
    fanfare() {
        const t = now(), seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
        seq.forEach((f, i) => { tone(f, t + i * 0.11, i === seq.length - 1 ? 1.6 : 0.3, 'square', 0.07); tone(f / 2, t + i * 0.11, 0.3, 'triangle', 0.1); });
    },
    /** 暗転(音が消えて、低い一撃) */
    freeze() { const t = now(); tone(48, t + 0.9, 1.6, 'sine', 0.7, 30); noise(t + 0.9, 0.8, 0.12, 200); tone(1975, t + 1.6, 1.2, 'sine', 0.05); },
    /** 札をめくる */
    flip(tier: number) { const t = now(); noise(t, 0.07, 0.15, 2500); tone((ROOT[tier] || 440) * 2, t + 0.02, 0.25, 'triangle', 0.08); },
    /** 図鑑に入る(チリン x 3) */
    dex() { const t = now(); [1318.5, 1567.98, 2093].forEach((f, i) => tone(f, t + i * 0.09, 0.5, 'sine', 0.1)); },
    /** 星が増える */
    star() { const t = now(); tone(1760, t, 0.2, 'triangle', 0.1, 2637); tone(2637, t + 0.12, 0.4, 'sine', 0.08); },
    /** ボタン */
    tap() { tone(880, now(), 0.06, 'triangle', 0.08); },
};

/** 振動(Android)。金以上・虹・暗転で使う */
export function buzz(p: number | number[]) {
    try { if (typeof navigator !== 'undefined' && 'vibrate' in navigator && (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive !== false) navigator.vibrate(p); } catch { /* 振動できない端末は何もしない */ }
}
