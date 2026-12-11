/**
 * 台の音と振動。Web Audio API で鳴らす(遅れなく重ねられる)。
 *   - 録音の効果音(public/slot/audio/*.mp3)と、その場で合成する音を重ねる。録音が読めていなくても合成の音は鳴る
 *   - 最初の一音が遅れないよう、最初のタップで unlock() を呼んで AudioContext を起こす
 *   - 音量・消音・振動の設定は localStorage の slot:v1:sound に残す。消音でも演出は全部見える
 *   - 振動は navigator.vibrate(Android)。音と同じ呼び出しの中で出すので、同じ瞬間に来る
 */
/** music = 曲 / sfx = 効果音。どちらも無ければ鳴らす扱い(前からの保存に無い項目) */
export type SoundSettings = { vol: number; mute: boolean; vib: boolean; music?: boolean; sfx?: boolean };
const KEY = 'slot:v1:sound';
const SAMPLES = ['win', 'strike', 'ward', 'select', 'swing', 'heal', 'click', 'hit', 'draw'] as const;
type Sample = typeof SAMPLES[number];
export type Bgm = 'rush' | 'bonus' | null;

type N = { at?: number; dur: number; type?: BiquadFilterType; f0: number; f1?: number; q?: number; gain?: number; attack?: number };
type T = { at?: number; dur: number; wave?: OscillatorType; f0: number; f1?: number; gain?: number; attack?: number; hold?: number };

export class SlotSound {
    private ac: AudioContext | null = null;
    private out: GainNode | null = null;
    private nz: AudioBuffer | null = null;
    private buf: Partial<Record<Sample, AudioBuffer>> = {};
    private spinG: GainNode | null = null;
    private loopTimer = 0;
    private bgmEl: HTMLAudioElement | null = null;
    private bgmName: Bgm = null;
    private fadeTimer = 0;
    set: SoundSettings = { vol: .7, mute: false, vib: true };

    constructor() {
        try { const j = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<SoundSettings> | null; if (j) this.set = { ...this.set, ...j }; } catch { /* 既定のまま */ }
    }
    save(p: Partial<SoundSettings>) {
        this.set = { ...this.set, ...p };
        try { localStorage.setItem(KEY, JSON.stringify(this.set)); } catch { /* 残せなくても鳴る */ }
        if (this.out && this.ac) this.out.gain.setTargetAtTime(this.set.mute || this.set.sfx === false ? 0 : this.set.vol, this.ac.currentTime, .02);
        if (this.bgmEl) this.bgmEl.volume = this.set.mute || this.set.music === false ? 0 : this.set.vol * .55;
    }
    /** 最初のタップで呼ぶ */
    unlock() {
        if (typeof window === 'undefined') return;
        try {
            if (!this.ac) {
                const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
                this.ac = new A({ latencyHint: 'interactive' });
                this.out = this.ac.createGain(); this.out.gain.value = this.set.mute || this.set.sfx === false ? 0 : this.set.vol;
                const comp = this.ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
                this.out.connect(comp); comp.connect(this.ac.destination);
                this.nz = this.ac.createBuffer(1, this.ac.sampleRate, this.ac.sampleRate);
                const d = this.nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
                for (const n of SAMPLES) {
                    fetch(`/slot/audio/${n}.mp3`, { priority: 'low' } as RequestInit).then(r => r.arrayBuffer()).then(b => this.ac?.decodeAudioData(b)).then(b => { if (b) this.buf[n] = b; }).catch(() => { /* 無くても合成の音で鳴る */ });
                }
            }
            if (this.ac.state === 'suspended') void this.ac.resume();
        } catch { /* 音が出せない端末でも台は回る */ }
    }
    private noise(o: N) {
        const a = this.ac; if (!a || !this.nz || !this.out) return; const t = a.currentTime + (o.at || 0);
        const s = a.createBufferSource(); s.buffer = this.nz; s.loop = true;
        const f = a.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(o.f0, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
        const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.gain ?? .3, t + (o.attack ?? .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
        s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + o.dur + .05);
    }
    private tone(o: T) {
        const a = this.ac; if (!a || !this.out) return; const t = a.currentTime + (o.at || 0);
        const s = a.createOscillator(); s.type = o.wave || 'sine'; s.frequency.setValueAtTime(o.f0, t); if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
        const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.gain ?? .2, t + (o.attack ?? .005));
        if (o.hold) g.gain.setValueAtTime(o.gain ?? .2, t + o.hold);
        g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
        let last: AudioNode = s;
        if (o.wave === 'sawtooth' || o.wave === 'square') { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(6000, o.f0 * 5); s.connect(f); last = f; }
        last.connect(g); g.connect(this.out); s.start(t); s.stop(t + o.dur + .05);
    }
    private sample(n: Sample, vol = 1, at = 0, rate = 1) {
        const a = this.ac, b = this.buf[n]; if (!a || !b || !this.out) return;
        const s = a.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
        const g = a.createGain(); g.gain.value = vol; s.connect(g); g.connect(this.out); s.start(a.currentTime + at);
    }
    /** 鈴のような澄んだ音(倍音を2つ重ねる) */
    private bell(f: number, at = 0, dur = .5, gain = .12) { this.tone({ at, dur, f0: f, gain }); this.tone({ at, dur: dur * .6, f0: f * 2.76, gain: gain * .35 }); this.tone({ at, dur: dur * .35, f0: f * 5.4, gain: gain * .12 }); }
    /** 金管のような和音(のこぎり波を少しずらして重ねる) */
    private brass(f: number, at = 0, dur = .3, gain = .1) { for (const d of [1, 1.006, .994]) this.tone({ at, dur, wave: 'sawtooth', f0: f * d, gain: gain / 2, attack: .02, hold: dur * .6 }); }

    vibrate(p: number | number[]) { if (!this.set.vib) return; try { navigator.vibrate?.(p); } catch { /* 振動の無い端末 */ } }

    // ── 1つずつの音。名前は演出の名前 ──
    lever(kind: 'normal' | 'heavy' | 'silent') {
        if (kind === 'silent') return;
        if (kind === 'heavy') { this.tone({ dur: .34, f0: 92, f1: 34, gain: .7 }); this.noise({ dur: .3, type: 'lowpass', f0: 420, f1: 80, gain: .45 }); this.noise({ dur: .02, type: 'highpass', f0: 2600, gain: .3 }); this.vibrate(40); }
        else { this.tone({ dur: .09, f0: 150, f1: 62, gain: .45 }); this.noise({ dur: .05, type: 'lowpass', f0: 1100, gain: .3 }); this.noise({ dur: .014, type: 'highpass', f0: 3200, gain: .22 }); this.vibrate(12); }
    }
    /** リールの回る音(回っているあいだ流す) */
    spin(on: boolean) {
        const a = this.ac; if (!a || !this.nz || !this.out) return;
        if (on && !this.spinG) {
            const s = a.createBufferSource(); s.buffer = this.nz; s.loop = true;
            const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = .8;
            const g = a.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.075, a.currentTime, .05);
            const l = a.createOscillator(); l.frequency.value = 17; const lg = a.createGain(); lg.gain.value = .035; l.connect(lg); lg.connect(g.gain);
            s.connect(f); f.connect(g); g.connect(this.out); s.start(); l.start();
            this.spinG = g; (g as unknown as { _n: AudioScheduledSourceNode[] })._n = [s, l];
        } else if (!on && this.spinG) {
            const g = this.spinG; this.spinG = null; g.gain.setTargetAtTime(0, a.currentTime, .03);
            const ns = (g as unknown as { _n: AudioScheduledSourceNode[] })._n; setTimeout(() => ns.forEach(n => { try { n.stop(); } catch { /* もう止まっている */ } }), 200);
        }
    }
    /** 停止音。i = 0・1・2(左・中・右)。high = 第1停止の音が高い */
    stop(i: number, high = false) {
        this.noise({ dur: .022, type: 'highpass', f0: 2400, gain: .4 });
        this.tone({ dur: .07, f0: 190 - i * 14, f1: 84, gain: .5 });
        this.tone({ dur: .05, wave: 'triangle', f0: [620, 700, 790][i], gain: .07 });
        if (high) { this.bell(1568, 0, .7, .2); this.bell(2349, .05, .6, .12); }
        this.vibrate(high ? [10, 30, 30] : 10);
    }
    /** 小役 */
    small(kind: 'bell' | 'replay' | 'cherry') {
        if (kind === 'bell') [0, .07, .14].forEach((t, k) => this.bell(1568 + k * 196, t, .3, .1));
        else if (kind === 'replay') { this.tone({ dur: .08, wave: 'triangle', f0: 880, gain: .1 }); this.tone({ at: .08, dur: .12, wave: 'triangle', f0: 1175, gain: .1 }); }
        else { this.bell(1319, 0, .25, .1); this.bell(1760, .09, .35, .1); }
    }
    coin(at = 0) { this.tone({ at, dur: .05, f0: 1976, gain: .06 }); this.tone({ at, dur: .04, f0: 2637, gain: .04 }); }
    chance() { this.sample('ward', .7); this.tone({ dur: .5, wave: 'triangle', f0: 440, f1: 660, gain: .1, attack: .1 }); this.bell(1320, .25, .6, .08); this.vibrate([15, 40, 15]); }
    /** 保留の色が変わる・ステージが変わる・ひび */
    hold(tier: number) { if (tier < 2) return; this.tone({ dur: .14, wave: 'triangle', f0: 392 * Math.pow(1.26, tier - 2), gain: .09 }); if (tier >= 4) this.bell(784 * Math.pow(1.26, tier - 4), .08, .5, .1); if (tier >= 4) this.vibrate(20); }
    stage(n: number) { this.noise({ dur: .6, f0: 400, f1: 2400, q: .8, gain: .12, attack: .3 }); [0, 1, 2].forEach(k => this.tone({ at: .15 + k * .12, dur: .7, f0: (n === 2 ? 220 : 294) * [1, 1.5, 2][k], gain: .06, attack: .05 })); }
    crack(level: number) {
        const n = level >= 3 ? 9 : 2 + level;
        for (let k = 0; k < n; k++) this.noise({ at: k * .03 + Math.random() * .02, dur: .05, type: 'highpass', f0: 3500 + Math.random() * 3000, gain: level >= 3 ? .3 : .16 });
        this.tone({ dur: .12, f0: 2400, f1: 1500, gain: .06 });
        if (level >= 3) { this.noise({ at: .05, dur: .9, type: 'highpass', f0: 5000, f1: 1500, gain: .3 }); this.tone({ dur: .5, f0: 120, f1: 40, gain: .5 }); this.vibrate([30, 30, 80]); }
    }
    /** カットイン。tier 1〜6(白・青・緑・赤・金・虹) */
    cutin(tier: number) {
        this.sample('swing', .8);
        this.noise({ dur: .3, f0: 600, f1: 3400, q: .7, gain: .16, attack: .12 });
        const base = [0, 659, 784, 880, 988, 1175, 1319][tier] || 659;
        if (tier <= 3) for (let k = 0; k < tier; k++) this.bell(base * [1, 1.25, 1.5][k], .12 + k * .07, .4, .09);
        else if (tier === 4) { this.brass(220, .1, .5, .16); this.brass(277, .1, .5, .12); this.brass(330, .1, .5, .12); this.tone({ at: .1, dur: .4, f0: 90, f1: 45, gain: .4 }); this.vibrate([20, 30, 40]); }
        else {
            const n = tier === 6 ? 12 : 6, seq = [1, 1.25, 1.5, 2, 2.5, 3, 4, 3, 2.5, 3, 4, 5];
            for (let k = 0; k < n; k++) this.bell(base * seq[k] / 2, .1 + k * .06, .5, .09);
            this.noise({ at: .1, dur: tier === 6 ? 1.2 : .7, type: 'highpass', f0: 6000, gain: .06, attack: .2 });
            this.tone({ at: .1, dur: .5, f0: 110, f1: 55, gain: .4 });
            this.vibrate(tier === 6 ? [30, 30, 30, 30, 120] : [30, 30, 80]);
        }
    }
    /** 擬似連: n 回目 */
    giji(n: number) { [0, .09].forEach(t => { this.tone({ at: t, dur: .08, wave: 'square', f0: 110, gain: .16 }); this.noise({ at: t, dur: .06, type: 'lowpass', f0: 700, gain: .3 }); }); this.tone({ at: .2, dur: .25, wave: 'triangle', f0: 440 * Math.pow(1.335, n), f1: 660 * Math.pow(1.335, n), gain: .12 }); this.vibrate([25, 50, 25]); }
    reach() {
        [0, .11, .22, .33].forEach((t, k) => this.tone({ at: t, dur: .1, wave: 'triangle', f0: k % 2 ? 784 : 988, gain: .13 }));
        this.brass(392, .44, .5, .14); this.brass(494, .44, .5, .1);
        this.vibrate([20, 40, 20]);
    }
    /** リーチ中の脈(鳴らしっぱなしにせず、呼ぶたびに1拍) */
    pulse(hot = 0) { this.tone({ dur: .16, f0: 78 + hot * 8, f1: 52, gain: .32 }); this.tone({ dur: .05, wave: 'triangle', f0: 523 * Math.pow(1.06, hot), gain: .04 }); }
    superIn() { this.tone({ dur: 1.1, wave: 'sawtooth', f0: 70, f1: 300, gain: .14, attack: .6 }); this.noise({ dur: 1.1, f0: 300, f1: 4200, q: .8, gain: .2, attack: .9 }); this.sample('strike', .9, 1.1); this.tone({ at: 1.1, dur: .5, f0: 120, f1: 36, gain: .6 }); }
    clash(k: number) { this.sample('hit', .8, 0, 1 + k * .08); this.noise({ dur: .12, type: 'lowpass', f0: 1800, f1: 300, gain: .3 }); this.tone({ dur: .14, f0: 140, f1: 60, gain: .35 }); this.vibrate(18); }
    yaku() { this.sample('strike', 1); this.noise({ dur: .7, f0: 2800, q: 2.5, gain: .3 }); this.noise({ dur: .5, type: 'highpass', f0: 5000, gain: .14 }); this.tone({ dur: .6, f0: 74, f1: 30, gain: .7 }); this.bell(523, .02, 1.2, .14); this.vibrate([80, 40, 160]); }
    buttonUp() { this.sample('select', .9); this.bell(1047, 0, .3, .1); this.bell(1568, .08, .4, .1); this.vibrate(20); }
    /** 続いた回数ぶん音が上がる(12回で1オクターブ。5回ごとに和音) */
    combo(n: number) { const k = Math.min(12, Math.max(0, n - 1)), f = 660 * Math.pow(2, k / 12); this.bell(f, 0, .35, .09); if (n >= 2) this.bell(f * 1.5, .06, .3, .06); if (n >= 5 && n % 5 === 0) { [1, 1.26, 1.5, 2].forEach((m, i) => this.bell(f * m, .1 + i * .06, .5, .08)); this.vibrate([15, 20, 40]); } }
    buttonTick(k: number) { this.tone({ dur: .05, wave: 'triangle', f0: 600 + k * 70, gain: .1 }); this.vibrate(8); }
    buttonFire() { this.sample('strike', 1); this.tone({ dur: .4, f0: 150, f1: 40, gain: .6 }); this.noise({ dur: .3, type: 'lowpass', f0: 2600, f1: 200, gain: .35 }); this.vibrate(50); }
    /** フリーズ: 音が消えて、低い音が落ちる。beat = 鼓動 */
    freeze() { this.tone({ dur: 1.6, f0: 58, f1: 27, gain: .7, attack: .02 }); this.noise({ dur: 1.2, type: 'lowpass', f0: 260, f1: 60, gain: .4, attack: .01 }); this.vibrate(200); }
    beat() { this.tone({ dur: .16, f0: 66, f1: 40, gain: .65 }); this.tone({ at: .2, dur: .2, f0: 58, f1: 36, gain: .5 }); this.vibrate([40, 160, 60]); }
    /** 告知ランプ */
    lamp() {
        this.tone({ dur: .14, f0: 1319, f1: 1760, gain: .16 });
        this.bell(2637, .12, .9, .16); this.bell(3520, .2, .8, .08);
        this.noise({ at: .12, dur: .5, type: 'highpass', f0: 7000, gain: .05 });
        this.vibrate([40, 30, 90]);
    }
    miss() { this.tone({ dur: .22, wave: 'triangle', f0: 330, f1: 196, gain: .09 }); }
    revive() { this.noise({ dur: .35, f0: 500, f1: 4000, q: .9, gain: .2, attack: .25 }); this.bell(1175, .3, .5, .14); this.bell(1760, .38, .7, .14); this.vibrate([30, 60, 60]); }
    /** 当たりのファンファーレ。big = BIG BONUS / RUSH 直行 */
    win(big: boolean) {
        this.sample('win', 1);
        const seq = big ? [523, 659, 784, 1047, 784, 1047, 1319, 1568] : [523, 659, 784, 1047];
        seq.forEach((f, k) => this.brass(f, k * .1, .16, .16));
        const end = seq.length * .1;
        for (const f of big ? [523, 659, 784, 1047, 1568] : [523, 659, 784, 1047]) this.brass(f, end, big ? 1.3 : .8, .1);
        this.tone({ at: end, dur: .7, f0: 130, f1: 44, gain: .55 });
        this.noise({ at: end, dur: big ? 1.4 : .8, type: 'highpass', f0: 6500, gain: .07, attack: .05 });
        this.vibrate(big ? [60, 40, 60, 40, 60, 40, 240] : [60, 40, 160]);
    }
    czIn() { [392, 523, 659, 784].forEach((f, k) => this.bell(f, k * .08, .5, .1)); this.noise({ dur: .5, f0: 500, f1: 3000, q: .8, gain: .14, attack: .3 }); this.vibrate([20, 30, 50]); }
    czEnd() { this.tone({ dur: .3, wave: 'triangle', f0: 392, gain: .08 }); this.tone({ at: .22, dur: .5, wave: 'triangle', f0: 294, gain: .08 }); }
    rushIn() {
        this.sample('heal', 1);
        this.noise({ dur: .8, f0: 300, f1: 5000, q: .8, gain: .2, attack: .7 }); this.tone({ dur: .8, wave: 'sawtooth', f0: 110, f1: 440, gain: .12, attack: .6 });
        [523, 659, 784, 1047, 1319].forEach(f => this.brass(f, .8, 1.2, .09)); this.tone({ at: .8, dur: .8, f0: 110, f1: 36, gain: .65 }); this.sample('strike', 1, .8);
        this.vibrate([30, 30, 30, 30, 30, 30, 30, 500, 250]);
    }
    /** 上乗せ。amt が大きいほど長く高く */
    add(amt: number) {
        this.sample('ward', .9);
        const n = amt >= 100 ? 7 : amt >= 30 ? 4 : amt >= 10 ? 3 : 2;
        for (let k = 0; k < n; k++) this.bell(784 * Math.pow(1.189, k), k * .06, .35, .11);
        if (amt >= 30) this.tone({ dur: .4, f0: 130, f1: 50, gain: .45 });
        if (amt >= 100) { for (const f of [523, 784, 1047, 1568]) this.brass(f, .42, .9, .1); this.sample('win', .9, .42); }
        this.vibrate(amt >= 100 ? [40, 30, 40, 30, 200] : amt >= 30 ? [30, 30, 90] : 25);
    }
    /** 継続抽選のため(太鼓の連打) */
    roll(dur = .9) { const n = Math.round(dur / .055); for (let k = 0; k < n; k++) { const t = k * .055; this.noise({ at: t, dur: .05, type: 'bandpass', f0: 900, q: 1.5, gain: .1 + .2 * (k / n) }); this.tone({ at: t, dur: .05, f0: 160, f1: 110, gain: .08 + .1 * (k / n) }); } }
    cont() { this.sample('strike', 1); for (const f of [392, 494, 587, 784]) this.brass(f, 0, .7, .12); this.tone({ dur: .5, f0: 120, f1: 40, gain: .6 }); this.vibrate([50, 30, 150]); }
    rushEnd() { [392, 330, 262, 196].forEach((f, k) => this.tone({ at: k * .22, dur: .9, f0: f, gain: .08, attack: .06 })); }
    feverIn() { [659, 831, 988, 1319, 1661].forEach((f, k) => this.bell(f, k * .05, .6, .1)); this.sample('heal', .9); this.tone({ dur: .5, f0: 140, f1: 45, gain: .5 }); this.vibrate([30, 30, 30, 30, 150]); }

    /** BGM。RUSH は専用曲、BONUS は別の曲。null で止める(少しずつ小さくして止める) */
    bgm(name: Bgm, rate = 1) {
        if (typeof window === 'undefined') return;
        if (name === this.bgmName) { if (this.bgmEl) this.bgmEl.playbackRate = rate; return; }
        const old = this.bgmEl; this.bgmName = name; this.bgmEl = null;
        if (old) { let v = old.volume; const t = window.setInterval(() => { v -= .06; if (v <= 0) { old.pause(); window.clearInterval(t); } else old.volume = v; }, 40); }
        if (!name) return;
        const el = new Audio(`/slot/audio/${name}.mp3?v=3`); el.loop = true; el.volume = this.set.mute || this.set.music === false ? 0 : this.set.vol * .55; el.playbackRate = rate;
        el.play().catch(() => { /* 自動再生を止められたら、無音で続ける */ });
        this.bgmEl = el;
    }
    dispose() { this.spin(false); window.clearInterval(this.loopTimer); window.clearInterval(this.fadeTimer); this.bgmEl?.pause(); this.bgmEl = null; this.bgmName = null; void this.ac?.close(); this.ac = null; }
}
