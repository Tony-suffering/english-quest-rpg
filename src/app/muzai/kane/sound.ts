/**
 * 鐘の音と、声の聞き取り。録音した声はこの端末の中だけで使い、どこにも送らない。
 * 送るのは、声の高さ(Hz)と強さ(0〜1)の2つの数だけ。その2つで、その人の1打の音色が決まる。
 */
let ac: AudioContext | null = null;
export const audio = () => { ac ||= new AudioContext(); void ac.resume(); return ac; };
export const unlocked = () => !!ac && ac.state === 'running';
/** 声の高さを、鐘の基音に。高い声は1オクターブ下げて、鐘らしい低さに収める */
export const tone = (hz: number) => { let f = hz > 0 ? hz : 110; while (f > 175) f /= 2; while (f < 82) f *= 2; return f; };

/** 鐘を1打。hz = 撞いた人の声の高さ、vol = 声の強さ。when = 何秒後に鳴らすか */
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
/** 録った声を、鐘の胴に通して鳴らす。言った英語が、そのまま鐘の響きに溶けていく */
export function ringVoice(voice: AudioBuffer, hz: number) {
    try {
        const a = audio(), t = a.currentTime, f = tone(hz), src = a.createBufferSource(); src.buffer = voice;
        const dry = a.createGain(); dry.gain.setValueAtTime(.9, t); dry.gain.linearRampToValueAtTime(.25, t + voice.duration); src.connect(dry).connect(a.destination);
        [1, 2.006, 2.76, 3.33, 5.44, 7.57, 9.2].forEach((r, k) => {
            const bp = a.createBiquadFilter(), g = a.createGain(); bp.type = 'bandpass'; bp.frequency.value = f * r; bp.Q.value = 55; g.gain.value = 9 / (1 + k * .5);
            src.connect(bp).connect(g).connect(a.destination);
        });
        src.start(t);
    } catch { /* なし */ }
}
const pitch = (x: Float32Array, rate: number) => {
    const lo = Math.floor(rate / 420), hi = Math.floor(rate / 70); let best = 0, at = 0, e = 0;
    for (let i = 0; i < x.length; i++) e += x[i] * x[i];
    if (e / x.length < 1e-4) return 0;
    for (let lag = lo; lag <= hi; lag++) { let s = 0; for (let i = 0; i + lag < x.length; i++) s += x[i] * x[i + lag]; s /= e * (1 - lag / x.length); if (s > best) { best = s; at = lag; } }
    return best > .5 && at ? rate / at : 0;
};
export interface Heard { hz: number; vol: number; voice: AudioBuffer | null }
/** マイクで1文ぶん聞く。声が始まって、止まったら終わり。level には今の声の強さ(0〜1)を返し続ける */
export async function listen(level: (v: number) => void, stopRef: { stop?: () => void }): Promise<Heard | null> {
    const a = audio(), stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const src = a.createMediaStreamSource(stream), an = a.createAnalyser(); an.fftSize = 2048; src.connect(an);
    let rec: MediaRecorder | null = null; const parts: Blob[] = [];
    try { rec = new MediaRecorder(stream); rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); }; rec.start(); } catch { rec = null; }
    const x = new Float32Array(an.fftSize), hzs: number[] = []; let peak = 0, voiced = 0, quiet = 0, floor = .012, calib = 0, cut = false; const t0 = performance.now();
    stopRef.stop = () => { cut = true; };
    await new Promise<void>((ok) => {
        const tick = () => {
            an.getFloatTimeDomainData(x); let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; const rms = Math.sqrt(s / x.length), el = performance.now() - t0;
            if (el < 250) { calib = Math.max(calib, rms); floor = Math.max(.012, calib * 2.2); }
            const on = el >= 250 && rms > floor; level(Math.min(1, rms * 9));
            if (on) { voiced++; quiet = 0; peak = Math.max(peak, rms); const p = pitch(x, a.sampleRate); if (p) hzs.push(p); } else if (voiced) quiet++;
            if (cut || el > 9000 || (voiced > 18 && quiet > 40)) ok(); else requestAnimationFrame(tick);
        };
        tick();
    });
    level(0);
    const blob = await new Promise<Blob | null>((ok) => { if (!rec || rec.state === 'inactive') return ok(null); rec.onstop = () => ok(parts.length ? new Blob(parts, { type: rec!.mimeType }) : null); rec.stop(); });
    stream.getTracks().forEach((t) => t.stop()); src.disconnect();
    if (cut || voiced < 12) return null;
    hzs.sort((p, q) => p - q); const hz = hzs.length > 3 ? hzs[Math.floor(hzs.length / 2)] : 0;
    let voice: AudioBuffer | null = null; try { if (blob) voice = await a.decodeAudioData(await blob.arrayBuffer()); } catch { voice = null; }
    return { hz: Math.round(hz * 10) / 10, vol: Math.min(1, Math.round(peak * 5 * 100) / 100), voice };
}
