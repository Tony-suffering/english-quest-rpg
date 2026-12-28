/** 漫画「三時の町」の音。声は1本だけ流れる。効果音は Web Audio で作る(素材なし) */
export const voice: { now: HTMLAudioElement | null; slow: boolean } = { now: null, slow: false };
export const stopSound = () => { if (voice.now) { voice.now.onended = null; voice.now.pause(); voice.now = null; } };

const KEY = 'toeic-manga:se';
export const seOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
export const setSe = (v: boolean) => { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch { /* 残せなくても鳴る */ } };

let ctx: AudioContext | null = null;
function wake() {
    if (!seOn()) return null;
    try { ctx ||= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); } catch { return null; }
    return ctx;
}
function tone(c: AudioContext, f: number, at: number, dur: number, g: number, to = f, type: OscillatorType = 'sine') {
    const t = c.currentTime + at, o = c.createOscillator(), a = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
    a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(a).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(c: AudioContext, at: number, dur: number, g: number, from: number, to: number) {
    const t = c.currentTime + at, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); a.gain.value = g;
    s.connect(f).connect(a).connect(c.destination); s.start(t);
}
const buzz = (p: number | number[]) => { if (seOn()) try { navigator.vibrate?.(p); } catch { /* 震えない端末 */ } };

/** めくる紙・針が進む・ずっこける */
export const se = {
    page() { const c = wake(); if (c) hiss(c, 0, 0.2, 0.16, 2600, 900); },
    ok() { const c = wake(); buzz(14); if (c) { tone(c, 1900, 0, 0.05, 0.09, 1500, 'triangle'); tone(c, 784, 0.07, 0.5, 0.06); tone(c, 1175, 0.14, 0.7, 0.05); } },
    no() { const c = wake(); buzz([28, 40, 28]); if (c) { tone(c, 170, 0, 0.26, 0.26, 52); hiss(c, 0, 0.1, 0.1, 700, 300); } },
};
