/**
 * 技の音。音の素材ファイルは使わず、その場で合成する(ノイズ + フィルタ + 発振)。
 * 本人(2026-12-08)「攻撃モーションとかビジュアルが圧倒的なだけ人はくる」。絵だけ派手で音が軽いと嘘になるので、溜め・風切り・爆発・落雷を技に合わせて鳴らす。
 * 旅の音を切っている間(duel:quest:mute:v1 = 1)は鳴らさない。
 */
let ac: AudioContext | null = null, nz: AudioBuffer | null = null, out: GainNode | null = null;
let force = false;
/** 演出を見るページ用: 旅の設定に関係なく鳴らす */
export const sndForce = (v: boolean) => { force = v; };
// 本人(2026-12-09)「花火の音みたいなのはよけい。しょぼい」: 合成の音はゲームの中では鳴らさない。演出を見るページで試すときだけ(sndForce)。
// 当たりの音は元からある録音の効果音(/duel/sfx)が鳴っている。ここを本物の音に入れ替えるのは、サウンド部門の課題。
const muted = () => !force;
function ctx(): AudioContext | null {
    if (typeof window === 'undefined' || muted()) return null;
    try {
        if (!ac) {
            const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; ac = new A();
            out = ac.createGain(); out.gain.value = .5;
            const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
            nz = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ac.state === 'suspended') void ac.resume();
        return ac;
    } catch { return null; }
}
type N = { at?: number; dur: number; type?: BiquadFilterType; f0: number; f1?: number; q?: number; gain?: number; attack?: number };
function noise(o: N) {
    const a = ctx(); if (!a || !nz || !out) return; const t = a.currentTime + (o.at || 0);
    const s = a.createBufferSource(); s.buffer = nz; s.loop = true;
    const f = a.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.f0, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.gain ?? .3, t + (o.attack ?? .01)); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + o.dur + .05);
}
type T = { at?: number; dur: number; wave?: OscillatorType; f0: number; f1?: number; gain?: number; attack?: number };
function tone(o: T) {
    const a = ctx(); if (!a || !out) return; const t = a.currentTime + (o.at || 0);
    const s = a.createOscillator(); s.type = o.wave || 'sine'; s.frequency.setValueAtTime(o.f0, t); if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
    const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.gain ?? .3, t + (o.attack ?? .01)); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
    s.connect(g); g.connect(out); s.start(t); s.stop(t + o.dur + .05);
}
const S = (ms: number) => ms / 1000;

/** 溜め(技を出す前) */
export function sndCharge(at = 0) { tone({ at: S(at), dur: .22, f0: 220, f1: 880, gain: .12 }); noise({ at: S(at), dur: .22, type: 'highpass', f0: 2000, f1: 6000, gain: .05 }); }
/** 風切り(飛んでいく・突っこむ) */
export function sndWhoosh(at = 0, dur = .28) { noise({ at: S(at), dur, f0: 500, f1: 2600, q: .8, gain: .22, attack: dur * .4 }); }
/** 爆発(当たった瞬間)。power 1〜3 */
export function sndBoom(at = 0, power = 1) {
    const p = Math.max(1, Math.min(3, power));
    noise({ at: S(at), dur: .3 + p * .14, type: 'lowpass', f0: 1400 + p * 500, f1: 70, gain: .34 + p * .1 });
    tone({ at: S(at), dur: .26 + p * .1, f0: 150, f1: 38, gain: .4 + p * .1 });
    if (p >= 3) noise({ at: S(at) + .06, dur: .9, type: 'lowpass', f0: 500, f1: 60, gain: .3, attack: .05 });
}
/** 属性ごとの色づけ(当たった瞬間に爆発と重ねる) */
export function sndElement(el: string, at = 0) {
    const t = S(at);
    switch (el) {
        case 'fire': noise({ at: t, dur: .7, f0: 900, f1: 300, q: .6, gain: .22, attack: .08 }); noise({ at: t, dur: .5, type: 'highpass', f0: 4000, gain: .06 }); break;
        case 'water': noise({ at: t, dur: .5, f0: 1600, f1: 500, q: 1.2, gain: .3 }); tone({ at: t, dur: .18, f0: 700, f1: 240, gain: .12 }); break;
        case 'grass': for (let i = 0; i < 3; i++) noise({ at: t + i * .06, dur: .1, type: 'highpass', f0: 3500, f1: 7000, gain: .2 }); break;
        case 'thunder': tone({ at: t, dur: .1, wave: 'square', f0: 2200, f1: 180, gain: .2 }); noise({ at: t, dur: .5, type: 'highpass', f0: 2500, f1: 800, gain: .28 }); noise({ at: t + .1, dur: 1, type: 'lowpass', f0: 300, f1: 60, gain: .3, attack: .05 }); break;
        case 'ice': [2400, 3100, 3800, 4600].forEach((f, i) => tone({ at: t + i * .035, dur: .25, wave: 'triangle', f0: f, gain: .09 })); noise({ at: t, dur: .2, type: 'highpass', f0: 6000, gain: .12 }); break;
        case 'earth': tone({ at: t, dur: .6, f0: 90, f1: 32, gain: .5 }); noise({ at: t, dur: .7, type: 'lowpass', f0: 500, f1: 90, gain: .35, attack: .03 }); break;
        case 'sky': noise({ at: t, dur: .45, f0: 1200, f1: 4200, q: 1.4, gain: .26, attack: .1 }); break;
        case 'poison': for (let i = 0; i < 5; i++) tone({ at: t + i * .07, dur: .09, f0: 300 + Math.random() * 400, f1: 900 + Math.random() * 500, gain: .08 }); noise({ at: t, dur: .6, f0: 700, q: 3, gain: .1, attack: .1 }); break;
        case 'dark': tone({ at: t, dur: .6, wave: 'sawtooth', f0: 110, f1: 46, gain: .16 }); for (let i = 0; i < 3; i++) noise({ at: t + i * .06, dur: .12, type: 'highpass', f0: 2500, f1: 6000, gain: .2 }); break;
        case 'spirit': [880, 1320, 1760, 2640].forEach((f, i) => tone({ at: t + i * .04, dur: .7, f0: f, gain: .07, attack: .03 })); break;
        default: noise({ at: t, dur: .12, type: 'lowpass', f0: 900, f1: 200, gain: .3 }); break;
    }
}
/** 大技の帯が走る音 */
export function sndCutin(at = 0) { noise({ at: S(at), dur: .6, f0: 300, f1: 3200, q: .7, gain: .26, attack: .3 }); tone({ at: S(at), dur: .55, wave: 'sawtooth', f0: 70, f1: 280, gain: .1, attack: .3 }); tone({ at: S(at) + .5, dur: .3, f0: 1200, f1: 2400, gain: .08 }); }
/** 出てくる・倒れる・変化の技 */
export function sndSummon(at = 0) { tone({ at: S(at), dur: .3, f0: 300, f1: 1200, gain: .1 }); tone({ at: S(at) + .28, dur: .4, f0: 1568, gain: .08 }); noise({ at: S(at) + .28, dur: .3, type: 'highpass', f0: 5000, gain: .06 }); }
export function sndVanish(at = 0) { tone({ at: S(at), dur: .6, f0: 900, f1: 180, gain: .1 }); noise({ at: S(at), dur: .6, type: 'highpass', f0: 3000, f1: 8000, gain: .07, attack: .1 }); }
export function sndAura(good: boolean, at = 0) { if (good) [660, 880, 1320].forEach((f, i) => tone({ at: S(at) + i * .07, dur: .35, f0: f, gain: .08 })); else { tone({ at: S(at), dur: .4, wave: 'sawtooth', f0: 300, f1: 110, gain: .08 }); noise({ at: S(at), dur: .35, f0: 500, q: 4, gain: .1 }); } }
/** とどめの一撃(止まる瞬間の低い音 → 遅れて砕ける) */
export function sndKill(at = 0) {
    const t = S(at);
    tone({ at: t, dur: .32, f0: 60, f1: 44, gain: .55 }); tone({ at: t, dur: .28, wave: 'square', f0: 1800, f1: 2400, gain: .05 });
    noise({ at: t + .3, dur: 1.1, type: 'lowpass', f0: 2600, f1: 60, gain: .5 }); tone({ at: t + .3, dur: .7, f0: 130, f1: 30, gain: .55 });
    for (let i = 0; i < 6; i++) noise({ at: t + .34 + i * .05, dur: .16, type: 'highpass', f0: 3000 + i * 600, gain: .12 });
}
/** 進化(上がっていく音 → 鼓動 → 開く和音) */
export function sndEvolve() {
    [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone({ at: i * .19, dur: .3, wave: 'triangle', f0: f, gain: .07 + i * .008 }));
    noise({ at: 0, dur: 1.6, f0: 300, f1: 5000, q: 1.2, gain: .12, attack: 1.4 });
    [.52, .94, 1.28].forEach(t => tone({ at: t, dur: .2, f0: 90, f1: 50, gain: .4 }));
    noise({ at: 1.64, dur: 1, type: 'lowpass', f0: 3000, f1: 80, gain: .45 }); tone({ at: 1.64, dur: .6, f0: 140, f1: 40, gain: .5 });
    [523, 659, 784, 1047, 1568].forEach((f, i) => tone({ at: 1.7 + i * .05, dur: 1.6, f0: f, gain: .07, attack: .04 }));
}
