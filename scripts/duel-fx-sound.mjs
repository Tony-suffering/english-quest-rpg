// WORD DUEL の戦いの音を作る。  node scripts/duel-fx-sound.mjs [名前...]
// 2026-12-11 本人「音もちょーすごくして」。前の音は ブラウザの中で ノイズ1本+発振1本を鳴らすだけで、薄かった。
// ここは1つの音を 何層も重ねて作る: 立ち上がりの芯 / 胴 / 低い押し出し / 録音の素材(public/duel/sfx)の質感 / 余韻(残響)。
// 鐘・硝子・木は 倍音を1本ずつ減衰させて作り(モード合成)、泡・火の粉・葉・破片は 小さな音を何十も散らして作る。
// 出力: public/duel/fx/<名前>.mp3 (44.1kHz ステレオ)。ffmpeg が要る。
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const SR = 44100, OUT = 'public/duel/fx';
let seed = 20261211;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);
const N = s => Math.max(1, Math.ceil(s * SR));
const fn = v => (typeof v === 'function' ? v : () => v);

/* ── 素材 ── */
function noise(sec, color = 'white') {
    const n = N(sec), x = new Float32Array(n);
    if (color === 'white') { for (let i = 0; i < n; i++) x[i] = rnd() * 2 - 1; return x; }
    if (color === 'brown') { let v = 0; for (let i = 0; i < n; i++) { v = (v + (rnd() * 2 - 1) * .02) / 1.02; x[i] = v * 3.5; } return x; }
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;   // pink
    for (let i = 0; i < n; i++) { const w = rnd() * 2 - 1; b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; x[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
    return x;
}
function wave(sec, f, shape = 'sine') {
    const n = N(sec), x = new Float32Array(n), F = fn(f); let ph = 0;
    for (let i = 0; i < n; i++) { ph += F(i / SR) / SR; const p = ph - Math.floor(ph); x[i] = shape === 'sine' ? Math.sin(p * 6.283185) : shape === 'tri' ? 1 - 4 * Math.abs(p - .5) : shape === 'saw' ? 2 * p - 1 : (p < .5 ? 1 : -1); }
    return x;
}
/** 2次のフィルタ。f は数でも、時刻から周波数を返す関数でもよい */
function filt(x, type, f, q = .707) {
    const y = new Float32Array(x.length), F = fn(f), Q = fn(q); let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
        if ((i & 15) === 0) { const w = 2 * Math.PI * Math.min(SR * .45, Math.max(20, F(i / SR))) / SR, al = Math.sin(w) / (2 * Q(i / SR)), c = Math.cos(w), a0 = 1 + al;
            if (type === 'lp') { b0 = (1 - c) / 2 / a0; b1 = (1 - c) / a0; b2 = b0; } else if (type === 'hp') { b0 = (1 + c) / 2 / a0; b1 = -(1 + c) / a0; b2 = b0; } else { b0 = al / a0; b1 = 0; b2 = -al / a0; }
            a1 = -2 * c / a0; a2 = (1 - al) / a0; }
        const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
    }
    return y;
}
const env = (x, e) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * e(i / SR); return y; };
const ex = tau => t => Math.exp(-t / tau);
const ad = (a, tau) => t => (t < a ? t / a : Math.exp(-(t - a) / tau));
const bell = sec => t => { const p = Math.min(1, t / sec); return Math.sin(p * Math.PI) ** 2; };
const swell = (sec, p = 2) => t => Math.min(1, t / sec) ** p;
const drive = (x, g) => { const y = new Float32Array(x.length), k = Math.tanh(g); for (let i = 0; i < x.length; i++) y[i] = Math.tanh(x[i] * g) / k; return y; };
const gain = (x, g) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * g; return y; };
const rev = x => Float32Array.from(x).reverse();
const mix = (...xs) => { const n = Math.max(...xs.map(x => x.length)), y = new Float32Array(n); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; };
const peak = x => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p || 1; };
const nrm = (x, to = 1) => gain(x, to / peak(x));
function resample(x, rate) { const n = Math.floor(x.length / rate), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * rate, k = Math.floor(p), f = p - k; y[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; } return y; }
/** 倍音を1本ずつ減衰させる(鐘・硝子・木・金属)。parts = [比, 大きさ, 減衰の秒] */
function modal(sec, f0, parts, attack = .002) {
    const n = N(sec), y = new Float32Array(n);
    for (const [r, a, d] of parts) { const w = 2 * Math.PI * f0 * r / SR, ph = rnd() * 6.28; for (let i = 0; i < n; i++) { const t = i / SR; y[i] += Math.sin(w * i + ph) * a * Math.exp(-t / d) * Math.min(1, t / attack); } }
    return y;
}
const BELL = [[.5, .5, 1.6], [1, 1, 1.2], [1.19, .7, .9], [1.5, .5, .8], [2, .6, .6], [2.51, .4, .45], [2.66, .3, .4], [3.01, .3, .3], [4.17, .2, .2], [5.43, .12, .14]];
const GLASS = [[1, 1, .09], [2.32, .6, .06], [4.25, .4, .04], [6.63, .25, .03]];
const WOOD = [[1, 1, .07], [1.69, .6, .05], [2.84, .4, .035], [4.3, .2, .02]];
const METAL = [[1, 1, .5], [1.48, .8, .42], [2.09, .7, .36], [2.76, .5, .3], [3.71, .4, .22], [4.9, .3, .16]];
/** 低い押し出し */
const sub = (sec, f0, f1, g = 2) => drive(env(wave(sec, t => f1 + (f0 - f1) * Math.exp(-t / (sec * .28))), ad(.004, sec * .35)), g);
/** 泡1つ(下から上へ鳴る短い音) */
const blip = (f0, f1, sec) => env(wave(sec, t => f0 + (f1 - f0) * (t / sec) ** .6), ad(.003, sec * .4));

class Buf {
    constructor(sec) { this.n = N(sec); this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); }
    add(x, at = 0, g = 1, pan = 0) { const o = Math.floor(at * SR), gl = g * Math.cos((pan + 1) * Math.PI / 4) * 1.414, gr = g * Math.sin((pan + 1) * Math.PI / 4) * 1.414; for (let i = 0; i < x.length && o + i < this.n; i++) { if (o + i < 0) continue; this.L[o + i] += x[i] * gl; this.R[o + i] += x[i] * gr; } return this; }
    /** 小さな音を散らす */
    grains(count, f) { for (let i = 0; i < count; i++) { const g = f(i, i / count); if (g) this.add(g.x, g.at, g.g ?? 1, g.pan ?? rr(-.7, .7)); } return this; }
    /** 残響。time = 消えるまでの秒、wet = 混ぜる量、damp = 高い音の吸われ方 */
    reverb(time = .5, wet = .2, damp = .35, pre = .008) {
        const run = (x, off) => {
            const y = new Float32Array(x.length), combs = [.0297, .0371, .0411, .0437, .0353, .0491].map(d => d * (1 + off)), p = N(pre);
            for (const d of combs) { const m = N(d), buf = new Float32Array(m), g = Math.pow(10, -3 * d / time); let k = 0, lp = 0; for (let i = 0; i < x.length; i++) { const o = buf[k]; lp = o * (1 - damp) + lp * damp; buf[k] = (i >= p ? x[i - p] : 0) + lp * g; k = (k + 1) % m; y[i] += o; } }
            let z = y; for (const d of [.005, .0017, .0031]) { const m = N(d * (1 + off)), buf = new Float32Array(m), w = new Float32Array(z.length); let k = 0; for (let i = 0; i < z.length; i++) { const o = buf[k], v = z[i] + o * .7; buf[k] = v; k = (k + 1) % m; w[i] = o - v * .7; } z = w; }
            return z;
        };
        const l = run(this.L, 0), r = run(this.R, .037);
        for (let i = 0; i < this.n; i++) { this.L[i] += l[i] * wet * .16 + r[i] * wet * .03; this.R[i] += r[i] * wet * .16 + l[i] * wet * .03; }
        return this;
    }
    hp(f = 28) { this.L = filt(this.L, 'hp', f); this.R = filt(this.R, 'hp', f); return this; }
    fin(level = .9, fadeOut = .04) {
        this.hp(); const p = Math.max(peak(this.L), peak(this.R)), k = 1.25 / p, f = N(fadeOut);
        for (let i = 0; i < this.n; i++) { const e = i > this.n - f ? (this.n - i) / f : 1; this.L[i] = Math.tanh(this.L[i] * k) * level * e; this.R[i] = Math.tanh(this.R[i] * k) * level * e; }
        return this;
    }
}

/* ── 録音の素材(元からある効果音)を、質感の層として読む ── */
const smp = {};
for (const n of ['strike', 'hit', 'die', 'swing', 'ward']) {
    try { const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', `public/duel/sfx/${n}.mp3`, '-f', 'f32le', '-ac', '1', '-ar', String(SR), 'pipe:1'], { maxBuffer: 64 << 20 }); smp[n] = nrm(new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.byteLength & ~3)))); }
    catch { smp[n] = new Float32Array(1); }
}
const tex = (n, rate = 1, sec = 9) => { const x = resample(smp[n], rate); return x.subarray(0, Math.min(x.length, N(sec))); };

/* ── 部品 ── */
const click = (f = 4000, tau = .004) => env(filt(noise(.03), 'hp', f), ex(tau));
const crackle = (sec, rate, f0, f1, tau = .25) => { const b = new Float32Array(N(sec)); for (let i = 0, n = Math.floor(sec * rate); i < n; i++) { const t = rr(0, sec), g = Math.exp(-t / tau) * rr(.3, 1), c = env(filt(noise(.012), 'bp', rr(f0, f1), 3), ex(.002)), o = Math.floor(t * SR); for (let k = 0; k < c.length && o + k < b.length; k++) b[o + k] += c[k] * g * 6; } return b; };
function impact(b, p, at = 0) {   // p = 1〜3
    const d = .16 + p * .1;
    b.add(click(3500, .003 + p * .001), at, .9);
    b.add(drive(env(filt(noise(d), 'bp', t => 420 - 240 * Math.min(1, t / d), 1.1), ad(.002, d * .3)), 3), at, .9);
    b.add(sub(.2 + p * .13, 128 - p * 14, 50 - p * 6, 2 + p * .5), at, 1.1);
    b.add(env(tex('strike', 1.02 - p * .11), ad(.001, .12 + p * .05)), at, .55);
    b.add(env(tex('hit', .95 - p * .1), ad(.001, .1 + p * .04)), at + .004, .35, .2);
    if (p >= 2) b.add(env(filt(noise(.35 + p * .1), 'lp', t => 1800 * Math.exp(-t * 7) + 120), ad(.01, .14 + p * .04)), at + .01, .5);
    if (p >= 3) { b.add(sub(.7, 70, 30, 3), at + .03, .8); b.add(crackle(.6, 50, 500, 2500, .2), at + .05, .25); }
}
const riser = (sec, f0, f1) => env(filt(noise(sec, 'pink'), 'bp', t => f0 * Math.pow(f1 / f0, (t / sec) ** 1.6), 2.2), swell(sec, 2.2));
const shimmer = (b, at, sec, n, f0, f1, g = .12) => b.grains(n, () => ({ x: modal(.25, rr(f0, f1), [[1, 1, rr(.05, .16)], [2.4, .3, .04]]), at: at + rr(0, sec), g: g * rr(.4, 1) }));
const arp = (b, at, notes, step, g = .3, parts = BELL, len = .9) => notes.forEach((f, i) => b.add(modal(len, f, parts), at + i * step, g, (i / (notes.length - 1 || 1) - .5) * .6));

/* ── 音の一覧 ── */
const R = {
    'hit-1': () => { const b = new Buf(.5); impact(b, 1); return b.reverb(.25, .18).fin(.82); },
    'hit-2': () => { const b = new Buf(.75); impact(b, 2); return b.reverb(.4, .22).fin(.9); },
    'hit-3': () => { const b = new Buf(1.3); impact(b, 3); return b.reverb(.8, .3).fin(.95); },
    crit: () => { const b = new Buf(1.4); b.add(rev(env(filt(noise(.14), 'hp', 3000), ex(.04))), 0, .3); impact(b, 3, .13); b.add(modal(1, 2100, METAL), .13, .28, -.3); b.add(modal(1, 3150, METAL), .14, .2, .3); b.add(env(filt(noise(.2), 'hp', 6000), ex(.05)), .13, .3); return b.reverb(.9, .32).fin(.95); },
    super: () => { const b = new Buf(1.3); impact(b, 2); b.add(riser(.3, 800, 6000), .06, .35); arp(b, .12, [660, 990, 1320, 1980], .035, .2, BELL, .8); shimmer(b, .15, .4, 26, 3000, 9000, .1); b.add(sub(.4, 90, 40), .12, .5); return b.reverb(.8, .3).fin(.92); },
    weak: () => { const b = new Buf(.4); b.add(env(filt(noise(.1), 'lp', 320), ad(.003, .03)), 0, .9); b.add(env(wave(.12, t => 150 - 500 * t), ex(.04)), 0, .7); b.add(modal(.2, 2600, GLASS), .01, .12); return b.reverb(.2, .1).fin(.55); },
    kill: () => { const b = new Buf(2.8); b.add(rev(env(filt(noise(.3, 'pink'), 'lp', 2400), ex(.1))), 0, .5); b.add(sub(.3, 60, 44, 3), 0, .9); b.add(wave(.26, 2000, 'sine'), 0, .02);
        impact(b, 3, .3); b.add(sub(1.3, 78, 26, 4), .3, 1.2); b.add(env(tex('strike', .6), ad(.001, .3)), .3, .7); b.add(env(tex('die', .7), ad(.002, .4)), .32, .4, -.2);
        b.add(env(filt(noise(1.4, 'pink'), 'lp', t => 3200 * Math.exp(-t * 3) + 90), ad(.01, .5)), .31, .8); b.grains(46, (i, k) => ({ x: modal(.2, rr(1800, 8000), GLASS), at: .36 + k * k * 1.1, g: .16 * (1 - k * .7) })); return b.reverb(1.8, .4, .3).fin(.97, .2); },
    cutin: () => { const b = new Buf(1.25); b.add(riser(.6, 260, 5200), 0, .6); b.add(env(wave(.6, t => 60 + 240 * (t / .6) ** 2, 'saw'), swell(.6, 1.5)), 0, .16); b.add(env(wave(.6, t => 90.5 + 362 * (t / .6) ** 2, 'saw'), swell(.6, 1.5)), 0, .1, .4);
        b.add(env(filt(noise(.6), 'hp', 5000), t => swell(.6, 3)(t) * (.6 + .4 * Math.sin(t * 90))), 0, .2); b.add(modal(.8, 1760, METAL), .6, .3); b.add(modal(.8, 2640, METAL), .6, .2, .4); b.add(sub(.4, 110, 44, 3), .6, .9); b.add(click(5000), .6, .6); b.add(env(tex('swing', .8), ad(.002, .2)), .5, .5); return b.reverb(.7, .3).fin(.9); },
    charge: () => { const b = new Buf(.75); for (const [f, p] of [[180, -.4], [271, .4], [362, 0]]) b.add(env(wave(.55, t => f * Math.pow(4, (t / .55) ** 1.4) * (1 + .012 * Math.sin(t * (30 + t * 90)))), t => swell(.55, 1.6)(t) * (t > .52 ? 0 : 1)), 0, .16, p);
        b.add(env(filt(noise(.55), 'bp', t => 1500 + 6000 * (t / .55) ** 2, 3), swell(.55, 2.4)), 0, .3); shimmer(b, .1, .42, 20, 2500, 8000, .07); return b.reverb(.4, .25).fin(.7); },
    whoosh: () => { const b = new Buf(.42); const x = env(filt(noise(.3, 'pink'), 'bp', t => 500 + 2400 * Math.sin(Math.PI * Math.min(1, t / .28)) ** 1.5, 1.3), bell(.3)); for (let i = 0; i < 6; i++) b.add(x.subarray(Math.floor(i * x.length / 6), Math.floor((i + 1) * x.length / 6)), i * .05, 1.6, -.7 + i * .28); b.add(env(filt(noise(.24), 'hp', 5000), bell(.24)), .03, .2); return b.reverb(.2, .12).fin(.7); },
    'whoosh-l': () => { const b = new Buf(.75); const x = env(filt(noise(.6, 'pink'), 'bp', t => 300 + 2000 * Math.sin(Math.PI * Math.min(1, t / .58)) ** 2, 1.1), bell(.6)); for (let i = 0; i < 10; i++) b.add(x.subarray(Math.floor(i * x.length / 10), Math.floor((i + 1) * x.length / 10)), i * .06, 1.7, -.8 + i * .18); b.add(env(filt(noise(.6, 'brown'), 'lp', 240), bell(.6)), 0, .7); b.add(env(tex('swing', .6), bell(.5)), .1, .35); return b.reverb(.35, .16).fin(.8); },
    slash: () => { const b = new Buf(.4); b.add(env(filt(noise(.13), 'bp', t => 2200 + 7000 * Math.sin(Math.PI * Math.min(1, t / .12)), 1.6), bell(.13)), 0, 1.3, -.2); b.add(env(filt(noise(.1), 'hp', 7000), bell(.1)), .02, .5, .3); b.add(modal(.25, 5200, [[1, 1, .06], [1.31, .6, .05], [1.73, .4, .04]]), .05, .1); b.add(env(wave(.05, t => 340 - 2400 * t), ex(.02)), .01, .4); b.add(env(tex('swing', 1.5), ad(.001, .06)), 0, .5); return b.reverb(.22, .14).fin(.72); },
    stomp: () => { const b = new Buf(.7); b.add(sub(.34, 86, 34, 3), 0, 1.2); b.add(env(filt(noise(.12), 'lp', 260), ad(.002, .04)), 0, 1); b.add(click(1500, .005), 0, .4); b.add(env(filt(noise(.4, 'pink'), 'bp', 900, .8), ad(.03, .12)), .02, .22); b.add(env(tex('hit', .6), ad(.001, .12)), 0, .4); return b.reverb(.35, .2).fin(.85); },
    zap: () => { const b = new Buf(.36); let f = 1200, k = 0; const x = wave(.2, t => { const s = Math.floor(t * 70); if (s !== k) { k = s; f = rr(500, 3400); } return f; }, 'saw'); const n2 = noise(.2); for (let i = 0; i < x.length; i++) x[i] *= .5 + .5 * n2[i]; b.add(env(filt(x, 'bp', 2400, 1.2), ad(.002, .08)), 0, .9); b.add(crackle(.24, 180, 3000, 9000, .09), 0, .5); b.add(click(6000), 0, .5); return b.reverb(.2, .12).fin(.66); },
    pop: () => { const b = new Buf(.2); b.add(blip(380, 1500, .045), 0, 1); b.add(click(3000, .002), 0, .35); b.add(blip(900, 2400, .03), .012, .3, .3); return b.reverb(.15, .12).fin(.6); },
    chime: () => { const b = new Buf(2); b.add(modal(1.8, 880, BELL), 0, .7); b.add(modal(1.6, 1320, BELL), .012, .25, .4); b.add(click(6000, .002), 0, .15); return b.reverb(1.4, .35, .2).fin(.72, .3); },
    rumble: () => { const b = new Buf(1.3); const a = filt(noise(1.2), 'lp', 12); b.add(env(filt(noise(1.2, 'brown'), 'lp', 130), t => bell(1.2)(t) * (.6 + 3 * Math.abs(a[Math.floor(t * SR)] || 0))), 0, 1.6); b.add(env(wave(1.2, t => 42 + 6 * Math.sin(t * 9)), bell(1.2)), 0, .7); b.grains(16, () => ({ x: env(filt(noise(.03), 'lp', rr(500, 1100)), ex(.008)), at: rr(.1, 1), g: rr(.2, .5) })); return b.reverb(.5, .2).fin(.8, .15); },
    splash: () => { const b = new Buf(.95); b.add(env(filt(noise(.5), 'bp', t => 2400 * Math.exp(-t * 5) + 500, .7), ad(.004, .12)), 0, 1); b.add(env(wave(.14, t => 300 - 1500 * t), ex(.05)), 0, .5); b.grains(34, (i, k) => ({ x: blip(rr(500, 1400), rr(1200, 3600), rr(.02, .06)), at: .03 + k * .5 + rr(0, .05), g: .22 * (1 - k * .6) })); b.add(env(filt(noise(.6), 'hp', 4500), ad(.02, .18)), .02, .18); return b.reverb(.45, .22).fin(.78); },
    shatter: () => { const b = new Buf(1); b.add(click(2500, .004), 0, .9); b.add(env(filt(noise(.12), 'hp', 3800), ex(.03)), 0, .6); b.grains(70, (i, k) => ({ x: modal(.3, rr(1800, 9500), GLASS), at: k * k * .45 + rr(0, .02), g: .26 * (1 - k * .75) })); b.add(env(filt(noise(.1), 'lp', 500), ex(.03)), 0, .4); return b.reverb(.55, .28, .2).fin(.8); },
    wind: () => { const b = new Buf(1.3); b.add(env(filt(noise(1.2, 'pink'), 'bp', t => 700 + 900 * Math.sin(t * 5) + 600 * (t / 1.2), 2.4), bell(1.2)), 0, 1.3, -.3); b.add(env(filt(noise(1.2, 'pink'), 'bp', t => 1100 + 700 * Math.sin(t * 3.3 + 1), 3), bell(1.2)), 0, .9, .4); b.add(env(filt(noise(1.2), 'bp', t => 2600 + 500 * Math.sin(t * 7), 14), bell(1.2)), 0, .22); return b.reverb(.5, .2).fin(.7, .2); },
    tick: () => { const b = new Buf(.16); b.add(modal(.1, 2300, WOOD), 0, .9); b.add(click(5000, .002), 0, .5); return b.reverb(.12, .1).fin(.5); },

    'fire-cast': () => { const b = new Buf(1.15); const a = filt(noise(1), 'lp', 28); b.add(env(filt(noise(1, 'brown'), 'lp', t => 300 + 1400 * Math.min(1, t / .25)), t => ad(.09, .4)(t) * (.5 + 4 * Math.abs(a[Math.floor(t * SR)] || 0))), 0, 1.5); b.add(env(filt(noise(.9, 'pink'), 'bp', t => 500 + 1400 * Math.min(1, t / .2), .8), ad(.08, .3)), 0, .9); b.add(crackle(1, 70, 1800, 6000, .4), .05, .4); b.add(sub(.4, 80, 45), .06, .4); return b.reverb(.4, .18).fin(.82, .15); },
    'fire-hit': () => { const b = new Buf(1.3); b.add(sub(.7, 96, 32, 3), 0, 1.2); b.add(drive(env(filt(noise(.8), 'lp', t => 3000 * Math.exp(-t * 6) + 140), ad(.004, .22)), 3), 0, 1); b.add(crackle(1, 90, 1500, 7000, .35), .04, .45); b.add(env(tex('strike', .75), ad(.001, .2)), 0, .5); b.add(env(filt(noise(.9, 'brown'), 'lp', 400), ad(.1, .4)), .05, .7); return b.reverb(.7, .26).fin(.9, .2); },
    'water-cast': () => { const b = new Buf(.9); b.add(env(filt(noise(.7, 'pink'), 'bp', t => 900 + 700 * Math.sin(t * 40) + 900 * t, 1.6), ad(.06, .25)), 0, 1.1); b.grains(30, (i, k) => ({ x: blip(rr(300, 900), rr(900, 2600), rr(.03, .07)), at: k * .6, g: .3 * (1 - k * .5) })); b.add(env(filt(noise(.6), 'hp', 5000), ad(.05, .2)), .02, .12); return b.reverb(.4, .2).fin(.76, .12); },
    'water-hit': () => { const b = new Buf(1.1); b.add(env(wave(.2, t => 320 * Math.exp(-t * 9) + 80), ad(.003, .07)), 0, 1.1); b.add(sub(.35, 90, 42), 0, .7); b.add(env(filt(noise(.6), 'bp', t => 2600 * Math.exp(-t * 4) + 400, .7), ad(.005, .16)), 0, 1); b.grains(40, (i, k) => ({ x: blip(rr(500, 1500), rr(1300, 3800), rr(.02, .05)), at: .04 + k * .7, g: .2 * (1 - k * .7) })); b.add(env(filt(noise(.7), 'hp', 4000), ad(.03, .2)), .02, .2); return b.reverb(.5, .24).fin(.86, .15); },
    'grass-cast': () => { const b = new Buf(.8); b.grains(60, (i, k) => ({ x: env(filt(noise(.05), 'bp', rr(3000, 8500), 2), bell(rr(.015, .045))), at: k * .55 + rr(0, .04), g: .6 * Math.sin(Math.PI * k) })); b.add(env(filt(noise(.5, 'pink'), 'bp', t => 1500 + 3000 * (t / .5), 1.5), bell(.5)), .05, .5); return b.reverb(.3, .16).fin(.66, .1); },
    'grass-hit': () => { const b = new Buf(.8); b.add(click(2500, .003), 0, .9); b.add(modal(.3, 300, WOOD), 0, .9); b.add(modal(.3, 470, WOOD), .004, .5, .3); b.add(env(filt(noise(.12), 'bp', 2200, 1), ex(.03)), 0, .8); b.add(sub(.22, 110, 55), 0, .6); b.grains(30, (i, k) => ({ x: env(filt(noise(.04), 'bp', rr(3500, 8000), 2), bell(rr(.015, .04))), at: .05 + k * .5, g: .4 * (1 - k) })); return b.reverb(.3, .18).fin(.82, .1); },
    'thunder-cast': () => { const b = new Buf(2.1); b.add(click(1200, .008), 0, 1.3); b.add(drive(env(noise(.07), ex(.014)), 3), 0, 1.2); for (let i = 0; i < 7; i++) b.add(env(filt(noise(.06), 'hp', rr(900, 2400)), ex(rr(.008, .02))), rr(.015, .16), rr(.3, .8), rr(-.6, .6));
        const a = filt(noise(1.9), 'lp', 9); b.add(env(filt(noise(1.9, 'brown'), 'lp', t => 420 * Math.exp(-t * 1.5) + 90), t => ad(.04, .7)(t) * (.4 + 5 * Math.abs(a[Math.floor(t * SR)] || 0))), .03, 1.8); b.add(sub(.9, 70, 30, 3), .01, 1); b.add(env(tex('strike', .55), ad(.001, .25)), 0, .5); return b.reverb(1.3, .3, .4).fin(.95, .3); },
    'thunder-hit': () => { const b = new Buf(.9); b.add(R.zap().L.subarray(0, N(.3)), 0, 1.1); b.add(sub(.4, 110, 40, 3), .01, 1); b.add(drive(env(noise(.05), ex(.012)), 3), 0, .8); b.add(crackle(.5, 120, 2500, 9000, .16), .02, .4); return b.reverb(.5, .24).fin(.88, .12); },
    'ice-cast': () => { const b = new Buf(1.05); b.grains(46, (i, k) => ({ x: modal(.3, 1800 * Math.pow(4.5, k) * rr(.94, 1.06), GLASS), at: k * .55, g: .22 * (.4 + k * .6) })); b.add(env(filt(noise(.7), 'hp', t => 3000 + 5000 * (t / .7)), bell(.7)), 0, .22); b.add(env(filt(noise(.6, 'pink'), 'bp', 1500, 6), bell(.6)), .05, .2); b.add(modal(.6, 3520, BELL), .55, .16); return b.reverb(.7, .3, .15).fin(.74, .15); },
    'ice-hit': () => { const b = new Buf(1.1); b.add(sub(.3, 120, 50), 0, .9); b.add(click(3000, .004), 0, 1); b.add(env(filt(noise(.1), 'hp', 3500), ex(.03)), 0, .6); b.grains(80, (i, k) => ({ x: modal(.3, rr(2000, 10000), GLASS), at: k * k * .5 + rr(0, .02), g: .28 * (1 - k * .75) })); b.add(modal(.5, 2640, GLASS.map(p => [p[0], p[1], p[2] * 3])), 0, .3); b.add(env(tex('hit', 1.3), ad(.001, .06)), 0, .4); return b.reverb(.6, .28, .2).fin(.88, .12); },
    'earth-cast': () => { const b = new Buf(1.1); b.add(R.rumble().L.subarray(0, N(1)), 0, 1); b.grains(18, (i, k) => ({ x: env(filt(noise(.04), 'lp', rr(600, 1400)), ex(.01)), at: .1 + k * .8, g: rr(.3, .7) })); return b.reverb(.4, .2).fin(.82, .15); },
    'earth-hit': () => { const b = new Buf(1.3); b.add(sub(.75, 76, 28, 4), 0, 1.4); b.add(drive(env(filt(noise(.3), 'lp', 420), ad(.003, .09)), 3), 0, 1); b.add(click(1800, .006), 0, .6); b.add(env(tex('strike', .62), ad(.001, .22)), 0, .6); b.grains(26, (i, k) => ({ x: env(filt(noise(.05), 'bp', rr(500, 1600), 1.5), ex(rr(.008, .02))), at: .08 + k * .8, g: .5 * (1 - k * .7) })); b.add(env(filt(noise(.9, 'brown'), 'lp', 220), ad(.05, .35)), .03, .9); return b.reverb(.6, .24).fin(.95, .2); },
    'sky-cast': () => { const b = new Buf(.9); b.add(env(filt(noise(.75, 'pink'), 'bp', t => 500 * Math.pow(7, t / .75), 2.2), bell(.75)), 0, 1.3, -.2); b.add(env(filt(noise(.75), 'bp', t => 1500 * Math.pow(3, t / .75), 12), bell(.75)), 0, .25, .3); b.add(env(tex('swing', .9), bell(.5)), .15, .4); return b.reverb(.4, .2).fin(.72, .12); },
    'sky-hit': () => { const b = new Buf(.8); b.add(env(filt(noise(.2, 'pink'), 'bp', t => 1000 + 3600 * (t / .2), 1.2), ad(.004, .06)), 0, 1.2); b.add(sub(.22, 120, 60), 0, .6); b.add(env(filt(noise(.5, 'pink'), 'bp', 1800, 1.5), t => ad(.02, .16)(t) * (.5 + .5 * Math.sin(t * 170))), .03, .5); b.add(env(tex('swing', 1.3), ad(.001, .09)), 0, .6); return b.reverb(.35, .2).fin(.8, .1); },
    'poison-cast': () => { const b = new Buf(1); b.grains(30, (i, k) => ({ x: blip(rr(150, 380), rr(420, 900), rr(.04, .09)), at: k * .75, g: .5 })); b.add(env(filt(noise(.9, 'pink'), 'bp', t => 520 + 260 * Math.sin(t * 26), 7), bell(.9)), 0, .6); b.add(env(filt(noise(.9), 'hp', 5500), swell(.9, 1.5)), 0, .1); return b.reverb(.4, .2).fin(.72, .12); },
    'poison-hit': () => { const b = new Buf(1.1); b.add(drive(env(filt(noise(.2), 'lp', t => 2000 * Math.exp(-t * 14) + 280), ad(.003, .06)), 2.5), 0, 1.1); b.add(env(filt(noise(.3, 'pink'), 'bp', t => 700 - 900 * t, 8), ad(.01, .08)), 0, .7); b.add(sub(.25, 100, 48), 0, .7); b.add(crackle(.9, 110, 4500, 11000, .3), .05, .3); b.grains(16, (i, k) => ({ x: blip(rr(200, 500), rr(500, 1100), rr(.04, .08)), at: .1 + k * .7, g: .3 * (1 - k * .6) })); return b.reverb(.45, .22).fin(.84, .15); },
    'dark-cast': () => { const b = new Buf(1.25); b.add(rev(env(filt(noise(.5, 'pink'), 'lp', 600), ex(.16))), 0, .7); const m = wave(1.1, 82.4), c2 = new Float32Array(N(1.1)); let ph = 0; for (let i = 0; i < c2.length; i++) { const t = i / SR; ph += (55 + 55 * 3.2 * Math.min(1, t / .5) * m[i]) / SR; c2[i] = Math.sin(ph * 6.283); }
        b.add(env(c2, t => swell(.45, 1.5)(t) * Math.exp(-Math.max(0, t - .5) / .25)), 0, .8); b.add(env(wave(1.1, 58, 'saw'), t => swell(.5)(t) * Math.exp(-Math.max(0, t - .5) / .2)), 0, .12, -.5); b.add(env(wave(1.1, 61.6, 'saw'), t => swell(.5)(t) * Math.exp(-Math.max(0, t - .5) / .2)), 0, .12, .5); b.add(env(filt(noise(1), 'bp', t => 3000 + 400 * Math.sin(t * 13), 16), bell(1)), 0, .2); return b.reverb(1, .34, .5).fin(.84, .2); },
    'dark-hit': () => { const b = new Buf(1.4); b.add(rev(env(tex('strike', .7, .14), ex(.05))), 0, .5); b.add(sub(.8, 128, 26, 4), .12, 1.4); b.add(env(tex('strike', .55), ad(.001, .26)), .12, .6); b.add(drive(env(filt(noise(.3), 'lp', 700), ad(.003, .1)), 3), .12, .8); b.add(env(wave(.8, 58, 'saw'), ex(.25)), .12, .1); b.add(env(filt(noise(.8), 'bp', 3200, 14), ex(.25)), .12, .14); return b.reverb(1.2, .36, .5).fin(.94, .25); },
    'spirit-cast': () => { const b = new Buf(1.5); for (const [f, p] of [[440, -.5], [554.4, .5], [659.3, -.2], [987.8, .2], [1318.5, 0]]) b.add(env(wave(1.2, t => f * (1 + .004 * Math.sin(t * 34 + f))), bell(1.2)), 0, .13, p); b.add(env(filt(noise(1.2, 'pink'), 'bp', 1200, 4), bell(1.2)), 0, .16); shimmer(b, .1, .9, 40, 3500, 9500, .08); return b.reverb(1.4, .42, .2).fin(.74, .3); },
    'spirit-hit': () => { const b = new Buf(1.6); b.add(modal(1.4, 1318.5, BELL), 0, .6); b.add(modal(1.2, 1975.5, BELL), .01, .3, .4); b.add(modal(1.2, 659.3, BELL), 0, .3, -.4); b.add(click(5000, .002), 0, .3); b.add(sub(.3, 100, 50), 0, .5); shimmer(b, .03, .6, 36, 4000, 10000, .1); return b.reverb(1.3, .4, .2).fin(.84, .3); },

    summon: () => { const b = new Buf(1.3); b.add(riser(.3, 400, 4000), 0, .4); arp(b, .26, [523.3, 659.3, 784, 1046.5], .05, .3); shimmer(b, .3, .5, 24, 3500, 9000, .08); b.add(sub(.3, 90, 45), .26, .4); return b.reverb(1, .36, .2).fin(.72, .25); },
    vanish: () => { const b = new Buf(1.3); b.grains(40, (i, k) => ({ x: modal(.3, 5200 * Math.pow(.22, k) * rr(.92, 1.08), GLASS.map(p => [p[0], p[1], p[2] * 2])), at: k * .7, g: .22 * (1 - k * .5) })); b.add(env(filt(noise(.8, 'pink'), 'bp', t => 3000 * Math.pow(.15, t / .8), 2), bell(.8)), 0, .4); return b.reverb(1, .36, .25).fin(.68, .25); },
    buff: () => { const b = new Buf(1.2); arp(b, 0, [659.3, 880, 1318.5], .075, .32); b.add(riser(.35, 800, 5000), 0, .2); shimmer(b, .15, .5, 20, 4000, 9000, .07); return b.reverb(.9, .34, .2).fin(.7, .25); },
    debuff: () => { const b = new Buf(1.1); arp(b, 0, [466.2, 329.6], .14, .3, METAL, .8); b.add(env(wave(.7, t => 150 - 80 * t, 'saw'), ad(.02, .25)), 0, .14); b.add(env(filt(noise(.6, 'pink'), 'bp', t => 900 - 800 * t, 5), bell(.6)), 0, .3); return b.reverb(.8, .3, .5).fin(.7, .2); },
    heal: () => { const b = new Buf(1.6); arp(b, 0, [523.3, 659.3, 784, 1046.5, 1318.5], .07, .26); for (const f of [261.6, 392]) b.add(env(wave(1.2, f), bell(1.2)), 0, .1); shimmer(b, .2, .8, 30, 4000, 9500, .06); return b.reverb(1.3, .4, .2).fin(.7, .3); },
    level: () => { const b = new Buf(1.9); const br = (f, sec) => env(mix(wave(sec, f, 'saw'), gain(wave(sec, f * 2.005, 'saw'), .3)), ad(.012, sec * .5)); [[392, 0], [523.3, .11], [659.3, .22], [784, .33]].forEach(([f, t], i) => b.add(filt(br(f, .22), 'lp', 2600), t, .22, -.3 + i * .2)); for (const [f, p] of [[523.3, -.4], [659.3, 0], [784, .4], [1046.5, 0]]) b.add(filt(br(f, 1.1), 'lp', 3000), .46, .17, p); arp(b, .46, [1046.5, 1568], .05, .22); shimmer(b, .5, .7, 34, 4000, 10000, .07); b.add(sub(.4, 100, 50), .46, .5); return b.reverb(1.2, .36, .25).fin(.8, .3); },
    evolve: () => { const b = new Buf(3.4); [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => b.add(modal(.6, f, BELL), i * .19, .2 + i * .02, -.6 + i * .17)); b.add(riser(1.6, 250, 6000), 0, .5); for (const t of [.52, .94, 1.28]) b.add(sub(.3, 90, 46, 3), t, .8); impact(b, 3, 1.64); for (const [f, p] of [[523.3, -.5], [659.3, .5], [784, -.2], [1046.5, .2], [1568, 0]]) b.add(env(wave(1.6, f), ad(.03, .7)), 1.66, .12, p); arp(b, 1.66, [1046.5, 1318.5, 1568, 2093], .06, .24, BELL, 1.4); shimmer(b, 1.7, 1.2, 60, 3500, 10000, .08); return b.reverb(1.6, .4, .2).fin(.92, .4); },
    intro: () => { const b = new Buf(1.4); b.add(rev(env(filt(noise(.4, 'pink'), 'bp', 1200, 1.5), ex(.12))), 0, .6); impact(b, 2, .4); for (const [f, p] of [[146.8, -.4], [155.6, .4], [293.7, 0]]) b.add(filt(env(wave(.7, f, 'saw'), ad(.01, .28)), 'lp', 1800), .4, .2, p); b.add(modal(.9, 1175, METAL), .4, .16); return b.reverb(.9, .32, .4).fin(.88, .25); },
    ok: () => { const b = new Buf(.5); b.add(modal(.3, 880, BELL), 0, .5); b.add(modal(.35, 1318.5, BELL), .07, .5, .3); return b.reverb(.4, .25).fin(.5, .1); },
    click: () => { const b = new Buf(.12); b.add(modal(.06, 1700, WOOD), 0, .8); b.add(click(4500, .0015), 0, .4); return b.fin(.4, .02); },
};

function wav(b) {
    const h = Buffer.alloc(44), d = Buffer.alloc(b.n * 4);
    h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
    for (let i = 0; i < b.n; i++) { d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b.L[i])) * 32767), i * 4); d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b.R[i])) * 32767), i * 4 + 2); }
    return Buffer.concat([h, d]);
}
mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2), tmp = join(tmpdir(), `duel-fx-${process.pid}.wav`);
for (const name of Object.keys(R)) {
    if (only.length && !only.includes(name)) continue;
    const b = R[name](); writeFileSync(tmp, wav(b));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', '112k', join(OUT, `${name}.mp3`)]);
    console.log(name.padEnd(14), (b.n / SR).toFixed(2) + 's');
}
rmSync(tmp, { force: true });
