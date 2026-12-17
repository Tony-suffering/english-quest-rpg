/**
 * マイクの声の大きさ(叫んで掘れ・ことだま・先生との対戦で使う)。音は この端末の中で大きさを測るだけ。録らない、送らない。
 * 部屋の音の大きさに ゆっくり合わせて、それより はっきり大きい時だけ「声」と数える。大声でなくてよい。
 */
let stream: MediaStream | null = null, actx: AudioContext | null = null, ana: AnalyserNode | null = null, buf: Float32Array<ArrayBuffer> | null = null, floor = .01;
const MIC = 'duel:smash:mic:v1';
export const micWanted = () => { try { return localStorage.getItem(MIC) === '1'; } catch { return false; } };
export const setWanted = (v: boolean) => { try { localStorage.setItem(MIC, v ? '1' : '0'); } catch { /* 書けなくても続く */ } };
export const micLive = () => !!ana && !!stream?.active;
export function micClose() { stream?.getTracks().forEach(t => t.stop()); void actx?.close().catch(() => { /* もう閉じている */ }); stream = null; actx = null; ana = null; buf = null; }
export async function micOpen(): Promise<boolean> {
    if (micLive()) { void actx?.resume(); return true; }
    try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        actx = new AudioContext(); void actx.resume(); ana = actx.createAnalyser(); ana.fftSize = 1024; buf = new Float32Array(new ArrayBuffer(4096)); floor = .01;
        actx.createMediaStreamSource(stream).connect(ana); return true;
    } catch { micClose(); return false; }
}
/** いまの大きさ(0〜)と、声かどうか。dt は前に呼んでからの秒 */
export function micRead(dt: number): { v: number; voice: boolean } {
    if (!ana || !buf) return { v: 0, voice: false };
    ana.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const v = Math.sqrt(s / buf.length);
    floor = v < floor ? floor + (v - floor) * Math.min(1, dt * 12) : floor + (v - floor) * Math.min(1, dt * .25);
    return { v, voice: v > Math.max(.012, floor * 2.4) };
}
