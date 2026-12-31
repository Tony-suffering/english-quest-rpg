/**
 * 鐘の音。録音は使わず、その場で鳴らす(低い基音 + うなり + 高い倍音 + 撞木の当たり)。
 */
let ac: AudioContext | null = null;
export const audio = () => { ac ||= new AudioContext(); void ac.resume(); return ac; };
export const unlocked = () => !!ac && ac.state === 'running';
/** 鐘の基音。鐘らしい低さに収める */
export const tone = (hz: number) => { let f = hz > 0 ? hz : 110; while (f > 175) f /= 2; while (f < 82) f *= 2; return f; };

/** 鐘を1打。hz = 基音、vol = 強さ。when = 何秒後に鳴らすか */
export function bell(hz = 0, vol = .6, when = 0) {
    try {
        const a = audio(), t = a.currentTime + when, f = tone(hz), v = .25 + Math.min(1, Math.max(0, vol)) * .75, out = a.createGain(); out.gain.value = v * .4; out.connect(a.destination);
        ([[1, 1, 10], [1.008, .7, 10], [2.006, .55, 7], [2.76, .4, 5], [3.33, .24, 4], [5.44, .12, 2.2], [7.57, .06, 1.2]] as const).forEach(([r, amp, d]) => {
            const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * r;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + .014); g.gain.exponentialRampToValueAtTime(.0001, t + d * (.6 + v * .4));
            o.connect(g).connect(out); o.start(t); o.stop(t + d + .1);
        });
        const buf = a.createBuffer(1, Math.floor(a.sampleRate * .08), a.sampleRate), ch = buf.getChannelData(0); for (let k = 0; k < ch.length; k++) ch[k] = (Math.random() * 2 - 1) * (1 - k / ch.length) ** 2;
        const src = a.createBufferSource(), lp = a.createBiquadFilter(), ng = a.createGain(); src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 900; ng.gain.value = .5; src.connect(lp).connect(ng).connect(out); src.start(t);
    } catch { /* 音の出ない端末 */ }
}
