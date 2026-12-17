/**
 * 叫んで掘れ(2026-12-17)の中身。画面(React)を知らない。canvas に描き、起きたことを on() で知らせる。
 *
 * 遊びの芯は1つ: 「英語を叫ぶと、地面が抜ける」
 *   - 地面は ぜんぶ壊せる。押した方へ 相棒が掘り進む(指を置くだけなら 真下)
 *   - 上から「静けさ」が降りてくる。世界から言葉を消した物。追いつかれたら終わり
 *   - 16m ごとに 封印の岩盤。出された意味の英語が入った結晶を 3つの中から砕くと、岩盤を割る叫びが打てる
 *   - 叫び: 押したまま溜めて 輪が重なった所で離す。マイクを入れると、声に出している間 溜まる
 *   - 100m で 500 → 600 → … → 900 の帯。深さが そのまま TOEIC の深さ
 *   - 外した語は 2つ後に もう一度出る
 */
import { farFrom } from '../../word-duel/quest/wordNear';

export type W = { i: string; w: string; j: string; b: number; p: string; l: string; lj: string };
export type Pal = { id: string; img: string; name: string };
export type Site = { y: number; right: W; kind: 'ja' | 'line'; gems: Crystal[]; broken: boolean; no: number; slab: number[]; miss: number };
export type Crystal = { x: number; y: number; w: W; ok: boolean; hp: number; dead: boolean; hit: number; seed: number };
type Obj = { k: 'gem' | 'rock' | 'cage' | 'bomb'; x: number; y: number; r: number; hp: number; hit: number; dead: boolean; seed: number; pal?: Pal };
type Bit = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; l: number; m: number; c: string; k: 0 | 1 | 2; n: number };
type Chunk = { c: HTMLCanvasElement; g: CanvasRenderingContext2D; m: Uint8Array; i: number };
export type Ev =
    | { k: 'target'; site: Site; text: string; sub: string } | { k: 'right'; w: W; combo: number } | { k: 'wrong'; w: W; right: W }
    | { k: 'boom'; pow: number; perfect: boolean } | { k: 'layer'; n: number } | { k: 'awake'; on: boolean } | { k: 'pal'; pal: Pal }
    | { k: 'end'; m: number } | { k: 'snd'; n: string; vol?: number; rate?: number } | { k: 'say'; id: string } | { k: 'best' };

export const WW = 480, M = 30, GATE = 16 * M, LAYER_GATES = 6, LAYER_M = GATE * LAYER_GATES / M;
const CH = 360, CELL = 8, NX = WW / CELL, NY = CH / CELL, RES = 1.5, PR = 21;
export const LAYERS = [
    { name: 'はじまりの土', band: 500, a: '#A06A3C', b: '#5A361C', hi: '#E2B277', back: '#2A180D', deco: '#C99A62', glow: '#9BE36B' },
    { name: '沈んだ港', band: 600, a: '#3E8390', b: '#1D4350', hi: '#9BE4DF', back: '#0B2029', deco: '#D9F3EA', glow: '#5CE1E6' },
    { name: '時計塔の根', band: 700, a: '#86705A', b: '#3B3038', hi: '#EABF6C', back: '#1C161D', deco: '#E0A844', glow: '#FFB84D' },
    { name: '凍った峠', band: 800, a: '#86A9D2', b: '#3F5F8C', hi: '#F2FAFF', back: '#13223A', deco: '#DDF0FF', glow: '#A5D8FF' },
    { name: '王の墓', band: 900, a: '#7C2F4E', b: '#33122A', hi: '#FFD980', back: '#170813', deco: '#F6C85F', glow: '#FF7AA8' },
    { name: '言葉の生まれる所', band: 0, a: '#4B3A86', b: '#1C1440', hi: '#CDB4FF', back: '#0B0719', deco: '#A98BFF', glow: '#C9A7FF' },
];
export const layerAt = (y: number) => Math.max(0, Math.min(LAYERS.length - 1, Math.floor(y / (GATE * LAYER_GATES))));
/** 静けさの速さ(1秒に進む長さ)。深いほど速い */
const DREAD = [62, 88, 116, 144, 168, 190];
const rnd = Math.random, TAU = Math.PI * 2;
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t: number) => t * t * (3 - 2 * t), q = (a: number, b: number, t: number) => a + (b - a) * t; return q(q(hash(i, j), hash(i + 1, j), f(u)), q(hash(i, j + 1), hash(i + 1, j + 1), f(u)), f(v)); };

export class Dig {
    g: CanvasRenderingContext2D; vw = 0; vh = 0; sc = 1; dpr = 1;
    chunks = new Map<number, Chunk>(); sites: Site[] = []; objs: Obj[] = []; bits: Bit[] = []; texts: { x: number; y: number; t: string; c: string; l: number; s: number }[] = []; rings: { x: number; y: number; r: number; max: number; l: number; c: string }[] = [];
    x = WW / 2; y = -560; vx = 0; vy = 120; face = 1; tilt = 0; squash = 0; punch = 0;
    hold = false; dx = 0; dy = 0;
    dread = -900; dreadStop = 3; cam = -560; shake = 0; stop = 0; slow = 1; t = 0;
    state: 'fall' | 'play' | 'charge' | 'shaft' | 'dead' | 'over' = 'fall';
    charge = 0; chT = 0; chHeld = false; chHold = 0; chSite: Site | null = null; voiceK: (() => number) | null = null; voiceDone = false;
    shaft: { y: number; to: number; r: number; next: number } | null = null;
    gauge = 0; awake = 0; combo = 0; gems = 0; maxY = 0; layer = -1; pals: (Pal & { x: number; y: number })[] = []; trail: { x: number; y: number }[] = [];
    got: W[] = []; miss: W[] = []; redo: { w: W; at: number }[] = []; perfects = 0;
    genTo = 0; digCd = 0; hitCd = 0; best = 0; bested = false; flash = 0; flashC = '#fff'; still = false; dead = false;
    img = new Map<string, HTMLImageElement>(); backs: HTMLCanvasElement[] = []; used = new Set<string>();

    constructor(public cv: HTMLCanvasElement, public me: Pal, public words: W[], public crowd: Pal[], opt: { best: number; miss: string[]; known: Set<string> }, public on: (e: Ev) => void) {
        this.g = cv.getContext('2d')!; this.best = opt.best * M; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        this.known = opt.known; this.old = opt.miss.map(id => words.find(w => w.i === id)).filter(Boolean) as W[];
        this.load(me.img); this.load('/study-monster/battle.webp'); this.resize(); this.ahead();
    }
    known: Set<string>; old: W[];
    load(src: string) { if (!this.img.has(src)) { const i = new Image(); i.src = src; this.img.set(src, i); } return this.img.get(src)!; }
    ready(src: string) { const i = this.load(src); return i.complete && i.naturalWidth > 0 ? i : null; }
    resize() {
        const r = this.cv.getBoundingClientRect(); this.dpr = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.max(1, r.width * this.dpr); this.cv.height = Math.max(1, r.height * this.dpr);
        this.sc = Math.max(.5, Math.min(r.width / WW, r.height / 620)); this.vw = r.width / this.sc; this.vh = r.height / this.sc;
    }

    // ── 世界を作る
    pick(no: number): W {
        const due = this.redo.findIndex(r => r.at <= no); if (due >= 0) return this.redo.splice(due, 1)[0].w;
        const b = LAYERS[Math.min(5, Math.floor(no / LAYER_GATES))].band, pool = this.words.filter(w => (!b || w.b === b) && !this.used.has(w.i)), from = pool.length ? pool : this.words;
        const old = this.old.filter(w => from.includes(w)), fresh = from.filter(w => !this.known.has(w.i));
        return (old.length && rnd() < .4 ? mix(old)[0] : fresh.length && rnd() < .7 ? mix(fresh)[0] : mix(from)[0]);
    }
    makeSite(no: number): Site {
        const y = GATE * (no + 1), right = this.pick(no); this.used.add(right.i);
        const pool = this.words.filter(w => Math.abs(w.b - right.b) <= 100 && w.w !== right.w), same = pool.filter(w => w.p === right.p);
        const far = farFrom(right, mix(same.length > 20 ? same : pool), 2) as W[];
        const door = (no + 1) % LAYER_GATES === 0, xs = [88, 240, 392];
        const gems = mix([right, ...far]).map((w, k) => ({ x: xs[k] + (rnd() - .5) * 18, y: y - 84 + [0, -52, 0][k] + (rnd() - .5) * 18, w, ok: w === right, hp: 3, dead: false, hit: 0, seed: rnd() * 99 }));
        return { y, right, kind: door ? 'line' : 'ja', gems, broken: false, no, slab: Array.from({ length: 25 }, () => (rnd() - .5) * 13), miss: 0 };
    }
    cur() { return this.sites.find(s => !s.broken); }
    tell() { const s = this.cur(); if (!s) return; const re = new RegExp(`\\b${s.right.w.replace(/[^a-zA-Z -]/g, '')}\\b`, 'i'), line = s.kind === 'line' && re.test(s.right.l); this.on({ k: 'target', site: s, text: line ? s.right.l.replace(re, '_____') : s.right.j, sub: line ? s.right.lj : '' }); }
    /** 先の地面・結晶・埋まっている物を足す */
    ahead() {
        while (this.genTo < this.y + this.vh + 900) {
            const no = this.genTo / GATE, top = this.genTo, s = this.makeSite(no); this.sites.push(s); this.genTo += GATE;
            if (no === 0) this.tell();
            const free = (x: number, y: number, r: number) => !this.objs.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 8);
            const put = (k: Obj['k'], r: number, hp: number, pal?: Pal) => { for (let t = 0; t < 12; t++) { const x = 34 + rnd() * (WW - 68), y = top + 70 + rnd() * (GATE - 290); if (free(x, y, r)) { this.objs.push({ k, x, y, r, hp, hit: 0, dead: false, seed: rnd() * 99, pal }); return; } } };
            const n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) put('rock', 24 + rnd() * 13, 2);
            if (no > 0 && rnd() < .55) put('bomb', 22, 1);
            if (no % 2 === 1 || rnd() < .15) { const p = this.crowd[Math.floor(rnd() * this.crowd.length)]; if (p) { this.load(p.img); put('cage', 30, 2, p); } }
            // 石は ひとかたまりの列で埋める。列に沿って掘ると 続けて取れる
            for (let v = 0; v < 2; v++) { let gx = 60 + rnd() * (WW - 120), gy = top + 60 + rnd() * 90, a = Math.PI / 2 + (rnd() - .5) * 1.4; for (let i = 0; i < 6 + no % 3; i++) { if (gy < top + GATE - 190) this.objs.push({ k: 'gem', x: gx, y: gy, r: 11, hp: 1, hit: 0, dead: false, seed: rnd() * 99 }); a += (rnd() - .5) * .7; gx = Math.max(28, Math.min(WW - 28, gx + Math.cos(a) * 29)); gy += Math.max(9, Math.sin(a) * 29); } }
        }
        const a = Math.max(0, Math.floor((this.cam - this.vh) / CH)), b = Math.floor((this.cam + this.vh * 1.3) / CH);
        for (let i = a; i <= b; i++) if (!this.chunks.has(i)) this.chunks.set(i, this.makeChunk(i));
        for (const k of this.chunks.keys()) if (k < a) this.chunks.delete(k);
        this.sites = this.sites.filter(s => s.y > this.cam - this.vh * 1.5); this.objs = this.objs.filter(o => !o.dead && o.y > this.cam - this.vh);
    }
    makeChunk(i: number): Chunk {
        const c = document.createElement('canvas'); c.width = WW * RES; c.height = CH * RES; const g = c.getContext('2d')!; g.scale(RES, RES); g.translate(0, -i * CH);
        const y0 = i * CH, m = new Uint8Array(NX * NY).fill(1);
        for (let y = y0 - 24; y < y0 + CH + 24; y += 24) { const L = LAYERS[layerAt(y)], k = Math.max(0, Math.min(1, noise(3, y / 170))); g.fillStyle = L.a; g.fillRect(0, y, WW, 25); g.globalAlpha = .25 + k * .5; g.fillStyle = L.b; g.fillRect(0, y, WW, 25); g.globalAlpha = 1; }
        // 地層のうねり
        for (let y = Math.floor(y0 / 46) * 46 - 46; y < y0 + CH + 60; y += 46) { const L = LAYERS[layerAt(y)], h = hash(1, y); g.strokeStyle = h < .5 ? L.b : L.hi; g.globalAlpha = h < .5 ? .5 : .17; g.lineWidth = 6 + h * 20; g.beginPath(); for (let x = -20; x <= WW + 20; x += 24) g.lineTo(x, y + (noise(x / 90, y / 60) - .5) * 60); g.stroke(); }
        g.globalAlpha = 1;
        for (let n = 0; n < 210; n++) { const x = hash(n, i) * WW, y = y0 + hash(n + 500, i) * CH, L = LAYERS[layerAt(y)], r = 2 + hash(n, i + 9) ** 3 * 15; g.save(); g.translate(x, y); g.rotate(hash(n, 3) * 6); g.fillStyle = L.b; g.globalAlpha = .5; g.beginPath(); g.ellipse(1.5, 2.5, r, r * .7, 0, 0, TAU); g.fill(); g.fillStyle = hash(n, 7) < .5 ? L.a : L.hi; g.globalAlpha = hash(n, 8) * .5 + .12; g.beginPath(); g.ellipse(0, 0, r, r * .68, 0, 0, TAU); g.fill(); g.restore(); }
        for (let n = 0; n < 6; n++) this.deco(g, 30 + hash(n + 40, i) * (WW - 60), y0 + 20 + hash(n + 90, i) * (CH - 40), layerAt(y0 + CH / 2), hash(n, i + 77));
        const ch: Chunk = { c, g, m, i };
        if (i === 0) { const gr = g.createLinearGradient(0, 0, 0, 26); gr.addColorStop(0, '#8FD15A'); gr.addColorStop(1, 'rgba(90,140,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, WW, 26); }
        // 洞窟
        for (let y = y0 + CELL; y < y0 + CH; y += 22) for (let x = 12; x < WW; x += 22) if (y > 160 && noise(x / 74 + 9, y / 58) > .735) this.cut(ch, x, y, 19 + hash(x, y) * 9);
        return ch;
    }
    deco(g: CanvasRenderingContext2D, x: number, y: number, l: number, r: number) {
        const L = LAYERS[l]; g.save(); g.translate(x, y); g.rotate(r * 6); g.globalAlpha = .55; g.strokeStyle = L.deco; g.fillStyle = L.deco; g.lineWidth = 3; const s = 10 + r * 15; g.beginPath();
        if (l === 0) { for (let k = -2; k <= 2; k++) { g.moveTo(-s, k * 5); g.quadraticCurveTo(0, k * 5 + 7, s, k * 4); } g.globalAlpha = .28; g.stroke(); }
        else if (l === 1) { for (let a = 0; a < 11; a += .3) g.lineTo(Math.cos(a) * a * s / 9, Math.sin(a) * a * s / 9); g.stroke(); }
        else if (l === 2) { g.arc(0, 0, s * .7, 0, TAU); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; g.moveTo(Math.cos(a) * s * .7, Math.sin(a) * s * .7); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); } g.lineWidth = 5; g.stroke(); }
        else if (l === 3) { for (let k = 0; k < 6; k++) { g.moveTo(0, 0); g.lineTo(Math.cos(k / 6 * TAU) * s, Math.sin(k / 6 * TAU) * s); } g.stroke(); }
        else if (l === 4) { g.moveTo(-s, s * .5); g.lineTo(-s, -s * .4); g.lineTo(-s * .4, 0); g.lineTo(0, -s * .7); g.lineTo(s * .4, 0); g.lineTo(s, -s * .4); g.lineTo(s, s * .5); g.closePath(); g.fill(); }
        else { g.font = `italic 900 ${s * 2}px Georgia, serif`; g.globalAlpha = .4; g.fillText('aeghmsty'[Math.floor(r * 8)], 0, 0); }
        g.restore();
    }
    /** かたまりの中で丸く(ぎざぎざに)くり抜く。ふちは明るい線と暗い影を残す */
    cut(ch: Chunk, x: number, y: number, r: number): number {
        const g = ch.g, n = 11, j = Array.from({ length: n }, () => .88 + rnd() * .24), L = LAYERS[layerAt(y)];
        const path = (q: number) => { g.beginPath(); for (let k = 0; k < n; k++) g.lineTo(x + Math.cos(k / n * TAU) * q * j[k], y + Math.sin(k / n * TAU) * q * j[k]); g.closePath(); };
        g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .42; g.fillStyle = '#0A0503'; path(r + 9); g.fill(); g.globalAlpha = .5; g.fillStyle = L.hi; path(r + 3.2); g.fill(); g.globalAlpha = 1;
        g.globalCompositeOperation = 'destination-out'; path(r); g.fill(); g.globalCompositeOperation = 'source-over';
        let hit = 0; const y0 = ch.i * CH;
        for (let cy = Math.max(0, Math.floor((y - r - y0) / CELL)); cy <= Math.min(NY - 1, Math.floor((y + r - y0) / CELL)); cy++) for (let cx = Math.max(0, Math.floor((x - r) / CELL)); cx <= Math.min(NX - 1, Math.floor((x + r) / CELL)); cx++) {
            const k = cy * NX + cx; if (ch.m[k] && Math.hypot((cx + .5) * CELL - x, y0 + (cy + .5) * CELL - y) < r) { ch.m[k] = 0; hit++; }
        }
        return hit;
    }
    carve(x: number, y: number, r: number): number { let n = 0; for (let i = Math.floor((y - r - 10) / CH); i <= Math.floor((y + r + 10) / CH); i++) { if (i < 0) continue; let c = this.chunks.get(i); if (!c) { if (i < (this.cam - this.vh) / CH) continue; c = this.makeChunk(i); this.chunks.set(i, c); } n += this.cut(c, x, y, r); } return n; }
    solid(x: number, y: number) { if (x < 2 || x > WW - 2) return true; if (y < 0) return false; const i = Math.floor(y / CH), c = this.chunks.get(i); if (!c) return false; return !!c.m[Math.floor((y - i * CH) / CELL) * NX + Math.floor(x / CELL)]; }
    wall(x: number, y: number, r = PR * .82) { for (let k = 0; k < 8; k++) if (this.solid(x + Math.cos(k / 8 * TAU) * r, y + Math.sin(k / 8 * TAU) * r)) return true; return false; }

    // ── 手ごたえ
    debris(x: number, y: number, n: number, pow: number, c?: string[]) {
        const L = LAYERS[layerAt(y)], cs = c || [L.a, L.b, L.hi, L.a]; if (this.bits.length > 420) n = Math.ceil(n / 4);
        for (let i = 0; i < n; i++) { const a = rnd() * TAU, f = pow * (.25 + rnd()), l = .5 + rnd() * .8; this.bits.push({ x: x + Math.cos(a) * 12, y: y + Math.sin(a) * 12, vx: Math.cos(a) * f, vy: Math.sin(a) * f - pow * .5, r: rnd() * 6, vr: (rnd() - .5) * 18, s: 2 + rnd() ** 2 * (6 + pow / 50), l, m: l, c: cs[Math.floor(rnd() * cs.length)], k: rnd() < .7 ? 0 : 1, n: 3 + Math.floor(rnd() * 3) }); }
    }
    spark(x: number, y: number, n: number, pow: number, c: string) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, f = pow * (.3 + rnd() * .9), l = .25 + rnd() * .45; this.bits.push({ x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, r: a, vr: 0, s: 2 + rnd() * 3, l, m: l, c, k: 2, n: 0 }); } }
    text(x: number, y: number, t: string, c = '#FFF6C8', s = 26) { this.texts.push({ x, y, t, c, l: 1, s }); }
    ring(x: number, y: number, max: number, c: string) { this.rings.push({ x, y, r: 8, max, l: 1, c }); }
    kick(s: number, stop: number, buzz = 0) { this.shake = Math.max(this.shake, s); this.stop = Math.max(this.stop, this.still ? 0 : stop); if (buzz) try { navigator.vibrate?.(buzz); } catch { /* 震えない端末 */ } }
    snd(n: string, vol = 1, rate = 1) { this.on({ k: 'snd', n, vol, rate }); }
    fill(n: number) { if (this.awake > 0) return; this.gauge = Math.min(100, this.gauge + n); if (this.gauge >= 100 && this.state === 'play') { this.awake = 7.5; this.kick(16, .16, 90); this.flash = .9; this.flashC = '#FFE28A'; this.ring(this.x, this.y, 330, '#FFE28A'); this.spark(this.x, this.y, 50, 560, '#FFE9A0'); this.snd('evolve'); this.snd('super', .8); this.carve(this.x, this.y, 74); this.on({ k: 'awake', on: true }); } }

    press(v: boolean) { const was = this.hold; this.hold = v; if (this.state === 'charge') { if (v) { this.chHeld = true; this.chHold = 0; } else if (was && this.chHeld && this.chHold > .06) this.fire(); } }

    hitObj(o: Obj) {
        o.hp -= this.awake > 0 ? 9 : 1; o.hit = 1; this.punch = 1;
        if (o.hp > 0) { this.snd('stomp', .6, 1.1); this.kick(5, .035, 8); this.debris(o.x, o.y, 8, 190); return; }
        o.dead = true;
        if (o.k === 'rock') { this.snd('hit-2', .9, .9 + rnd() * .2); this.kick(9, .05, 18); this.debris(o.x, o.y, 26, 330, ['#8C8791', '#5A5563', '#BDB8C4', '#403C49']); this.carve(o.x, o.y, o.r + 6); this.fill(4); for (let i = 0; i < 3; i++) this.objs.push({ k: 'gem', x: o.x + (rnd() - .5) * 30, y: o.y + (rnd() - .5) * 30, r: 11, hp: 1, hit: 0, dead: false, seed: rnd() * 99 }); }
        else if (o.k === 'bomb') this.blast(o.x, o.y, 118);
        else if (o.k === 'cage' && o.pal) { this.snd('shatter'); this.snd('summon', .8); this.kick(10, .09, 30); this.debris(o.x, o.y, 26, 360, ['#D9F2FF', '#8CC8F0', '#fff']); this.ring(o.x, o.y, 120, '#BFE8FF'); this.carve(o.x, o.y, 44); if (this.pals.length < 6) this.pals.push({ ...o.pal, x: o.x, y: o.y }); this.text(o.x, o.y - 40, `${o.pal.name} が ついてくる`, '#D9F2FF', 18); this.fill(14); this.on({ k: 'pal', pal: o.pal }); }
    }
    blast(x: number, y: number, r: number) {
        this.snd('hit-3'); this.snd('fire-hit', .7); this.kick(19, .09, 60); this.flash = .5; this.flashC = '#FFB066'; this.ring(x, y, r * 1.7, '#FFB066'); this.carve(x, y, r); this.debris(x, y, 54, 560); this.spark(x, y, 34, 620, '#FFB84D');
        const dx = this.x - x, dy = this.y - y, d = Math.hypot(dx, dy) || 1; if (d < r * 1.4) { this.vx += dx / d * 380; this.vy += dy / d * 380; }
        for (const o of this.objs) if (!o.dead && o.k !== 'gem' && Math.hypot(o.x - x, o.y - y) < r + o.r) { if (o.k === 'bomb') { o.dead = true; window.setTimeout(() => { if (!this.dead) this.blast(o.x, o.y, 118); }, 130); } else { o.hp = 1; this.hitObj(o); } }
    }
    hitGem(s: Site, c: Crystal) {
        c.hp--; c.hit = 1; this.punch = 1;
        if (c.hp > 0) { this.snd('chime', .5, .75 + (3 - c.hp) * .12); this.kick(6, .04, 10); this.debris(c.x, c.y, 8, 220, ['#fff', LAYERS[layerAt(s.y)].glow]); return; }
        c.dead = true; const L = LAYERS[layerAt(s.y - 10)];
        if (c.ok) {
            this.combo++; this.got.push(s.right); this.fill(24 + this.combo * 2); this.dreadStop = 1.2; this.dread -= 60;
            this.snd('shatter'); this.snd('chime', .9, Math.min(1.8, 1 + this.combo * .08)); this.kick(14, .13, 50); this.flash = .75; this.flashC = L.glow; this.ring(c.x, c.y, 240, '#fff'); this.debris(c.x, c.y, 42, 480, ['#fff', L.glow, '#FFF6C8']); this.carve(c.x, c.y, 62);
            this.state = 'charge'; this.charge = 0; this.chT = 0; this.chSite = s; this.chHeld = this.hold; this.chHold = 0; this.voiceDone = false; this.on({ k: 'right', w: s.right, combo: this.combo }); this.on({ k: 'say', id: s.right.i });
        } else {
            this.combo = 0; s.miss++; if (!this.miss.includes(s.right)) this.miss.push(s.right); if (s.miss === 1) this.redo.push({ w: s.right, at: Math.max(s.no + 3, this.genTo / GATE) });
            this.snd('dark-hit'); this.snd('weak', .8); this.kick(17, .12, 90); this.flash = .6; this.flashC = '#3B1060'; this.debris(c.x, c.y, 34, 430, ['#1B1026', '#4B2A6B', '#8A5BC0']); this.carve(c.x, c.y, 52); this.ring(c.x, c.y, 180, '#8A5BC0');
            const dx = this.x - c.x, dy = this.y - c.y, d = Math.hypot(dx, dy) || 1; this.vx = dx / d * 420; this.vy = dy / d * 420 - 120; this.dreadStop = 0; this.dread += Math.max(70, (this.y - this.dread) * .3);
            this.on({ k: 'wrong', w: c.w, right: s.right });
        }
    }
    fire() {
        if (this.state !== 'charge' || !this.chSite) return; const s = this.chSite, perfect = this.charge >= .999 && (this.voiceK ? true : this.chHold < 1.2), pow = Math.max(.25, this.charge) * (perfect ? 1.18 : 1);
        if (perfect) this.perfects++;
        s.broken = true; this.chSite = null; this.state = 'shaft'; this.shaft = { y: this.y, to: s.y + 70 + pow * 180 + Math.min(8, this.combo) * 8, r: 46 + pow * 62, next: 0 };
        this.kick(16 + pow * 24, .09 + pow * .12, 70 + pow * 110); this.flash = .5 + pow * .5; this.flashC = '#FFF6C8'; this.snd(pow > .8 ? 'kill' : 'hit-3'); this.snd('rumble', .9); this.ring(this.x, this.y, 260 + pow * 260, '#FFF6C8'); this.spark(this.x, this.y, 20 + pow * 50, 800, '#FFE9A0');
        for (let k = 0; k < 24; k++) this.debris(k * 20 + 10, s.y, 4, 300 + pow * 420, ['#17121F', '#3A2F4C', '#6D5C8C']);
        for (const c of s.gems) if (!c.dead) { c.dead = true; this.debris(c.x, c.y, 18, 400, ['#fff', LAYERS[layerAt(s.y - 10)].glow]); }
        this.on({ k: 'boom', pow, perfect }); this.tell();
    }

    // ── 1コマ
    step(real: number) {
        this.t += real; const decay = Math.pow(.001, real);
        this.shake *= Math.pow(.004, real); if (this.shake < .2) this.shake = 0; this.flash = Math.max(0, this.flash - real * 2.6);
        if (this.stop > 0) { this.stop -= real; return; }
        const want = this.state === 'charge' ? .08 : this.state === 'dead' ? .25 : 1; this.slow += (want - this.slow) * (1 - decay); const dt = Math.min(.033, real) * this.slow;
        this.punch *= Math.pow(.002, dt); this.squash *= Math.pow(.004, dt); this.digCd -= dt; this.hitCd -= dt;
        if (this.state === 'fall') { this.vy += 900 * dt; this.y += this.vy * dt; if (this.y > 14) { this.state = 'play'; this.carve(this.x, 30, 78); this.debris(this.x, 10, 60, 560); this.ring(this.x, 10, 240, '#FFF6C8'); this.kick(24, .12, 90); this.snd('hit-3'); this.snd('rumble', .7); this.vy = 150; this.squash = 1; this.dread = this.y - 640; } }
        else if (this.state === 'play') this.play(dt);
        else if (this.state === 'charge') {
            this.chT += real; const auto = this.voiceK ? 3.6 : 1.7;
            if (this.voiceK) this.charge = Math.max(this.charge, Math.min(1, this.voiceK())); else if (this.chHeld && this.hold) { this.chHold += real; this.charge = Math.min(1, this.chHold / .8); }
            if (this.voiceDone || (this.chT > auto && !(this.chHeld && this.hold && !this.voiceK)) || (!this.voiceK && this.chHold > 1.45)) { if (!this.voiceDone && !this.voiceK && this.charge >= 1) this.charge = .8; this.fire(); }
            this.shake = Math.max(this.shake, this.charge * 7);
        } else if (this.state === 'shaft' && this.shaft) {
            const h = this.shaft; this.vx *= .9; this.y += 1150 * dt; this.x += (Math.max(50, Math.min(WW - 50, this.x)) - this.x) * .2;
            while (h.y < this.y + 60 && h.y < h.to) { h.y += 34; this.carve(this.x + (rnd() - .5) * 22, h.y, h.r * (.85 + rnd() * .3)); this.debris(this.x + (rnd() - .5) * h.r, h.y, 8, 420); this.shake = Math.max(this.shake, 11); h.next++; if (h.next % 3 === 0) this.snd('stomp', .8, .7 + rnd() * .3); for (const o of this.objs) if (!o.dead && Math.hypot(o.x - this.x, o.y - h.y) < h.r + o.r) { if (o.k === 'gem') this.take(o); else { o.hp = 1; this.hitObj(o); } } }
            if (this.y >= h.to) { this.state = 'play'; this.shaft = null; this.vy = 260; this.squash = 1; this.kick(10, .04); this.snd('stomp'); if (this.gauge >= 100) this.fill(0); }
        } else if (this.state === 'dead') { this.chT += real; if (this.chT > 1.7) { this.state = 'over'; this.on({ k: 'end', m: Math.floor(this.maxY / M) }); } }
        // 静けさ
        if (this.state === 'play' && this.awake <= 0) { if (this.dreadStop > 0) this.dreadStop -= dt; else this.dread += (DREAD[layerAt(this.y)] + Math.max(0, this.y / M - 576) * .04) * dt; }
        if (this.state === 'play' || this.state === 'shaft') { this.dread = Math.max(this.dread, this.y - 640); if (this.dread > this.y - 12 && this.state === 'play') { this.state = 'dead'; this.chT = 0; this.kick(12, .25, 200); this.snd('debuff'); this.snd('vanish', .9, .7); } }
        // 深さ・層・自己最高
        this.maxY = Math.max(this.maxY, this.y); const l = layerAt(this.y); if (this.y > 0 && l !== this.layer) { this.layer = l; this.on({ k: 'layer', n: l }); }
        if (!this.bested && this.best > 10 * M && this.maxY > this.best) { this.bested = true; this.on({ k: 'best' }); this.snd('level'); this.spark(this.x, this.y, 40, 500, '#FFE28A'); }
        // ついてくる仲間
        const tl = this.trail; if (!tl.length || Math.hypot(tl[0].x - this.x, tl[0].y - this.y) > 9) { tl.unshift({ x: this.x, y: this.y }); if (tl.length > 60) tl.pop(); }
        this.pals.forEach((p, i) => { const q = tl[Math.min(tl.length - 1, (i + 1) * 5)]; if (q) { p.x += (q.x - p.x) * Math.min(1, dt * 11); p.y += (q.y - p.y) * Math.min(1, dt * 11); } });
        for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i]; b.l -= dt; if (b.l <= 0) { this.bits.splice(i, 1); continue; } if (b.k < 2) b.vy += 900 * dt; else { b.vx *= .96; b.vy *= .96; } const ny = b.y + b.vy * dt; if (b.k === 0 && b.vy > 0 && this.solid(b.x, ny)) { b.vy *= -.35; b.vx *= .6; } else b.y = ny; b.x += b.vx * dt; b.r += b.vr * dt; }
        for (const a of this.texts) { a.l -= real * .75; a.y -= real * 34; } this.texts = this.texts.filter(a => a.l > 0);
        for (const r of this.rings) { r.l -= real * 2.4; r.r += (r.max - r.r) * Math.min(1, real * 9); } this.rings = this.rings.filter(r => r.l > 0);
        for (const o of this.objs) o.hit *= .86; for (const s of this.sites) for (const c of s.gems) c.hit *= .86;
        const ct = this.y + this.vh * .13; this.cam += (ct - this.cam) * Math.min(1, real * (this.state === 'shaft' ? 13 : 7)); this.ahead();
    }
    take(o: Obj) { o.dead = true; this.gems++; this.fill(2.2); this.snd('pop', .55, 1 + (this.gems % 12) * .07); this.spark(o.x, o.y, 5, 190, '#FFE28A'); }
    play(dt: number) {
        const aw = this.awake > 0, sp = (aw ? 390 : 268) + this.pals.length * 5; if (aw) { this.awake -= dt; this.gauge = Math.max(0, this.awake / 7.5 * 100); if (this.awake <= 0) { this.gauge = 0; this.on({ k: 'awake', on: false }); } }
        let dx = 0, dy = 0; if (this.hold) { const d = Math.hypot(this.dx, this.dy); if (d > .25) { dx = this.dx / d; dy = this.dy / d; } else dy = 1; }
        if (this.hold) { const k = Math.min(1, dt * 11); this.vx += (dx * sp - this.vx) * k; this.vy += (dy * sp - this.vy) * k; if (Math.abs(dx) > .2) this.face = dx > 0 ? 1 : -1; this.tilt += (dy * .5 * this.face - this.tilt) * k; }
        else { this.vx *= Math.pow(.02, dt); this.vy = Math.min(620, this.vy + 1000 * dt); this.tilt *= Math.pow(.01, dt); }
        // 掘る: 進む先に土があれば 0.1秒ごとに なぐる
        const rr = (aw ? 66 : 35) + this.pals.length * 1.6, fx = this.x + dx * 24, fy = this.y + dy * 24;
        if (this.hold && this.digCd <= 0 && this.wall(fx, fy, PR)) {
            this.digCd = aw ? .07 : .1; const n = this.carve(this.x + dx * (aw ? 34 : 22), this.y + dy * (aw ? 34 : 22), rr);
            if (n) { this.punch = 1; this.debris(fx + dx * 14, fy + dy * 14, aw ? 14 : 7, aw ? 380 : 240); this.shake = Math.max(this.shake, aw ? 5.5 : 2.6); this.snd(aw ? 'hit-2' : rnd() < .6 ? 'hit-1' : 'stomp', aw ? .6 : .42, .8 + rnd() * .5); this.vx *= .72; this.vy *= .72; if (aw) this.spark(fx, fy, 3, 300, '#FFE28A'); }
        }
        const step = (ax: number, ay: number) => { if (!this.wall(this.x + ax, this.y + ay)) { this.x += ax; this.y += ay; return true; } return false; };
        if (!step(this.vx * dt, 0)) this.vx *= .3; if (!step(0, this.vy * dt)) { if (this.vy > 330) { this.squash = 1; this.snd('stomp', .4); this.debris(this.x, this.y + 18, 8, 160); } this.vy *= .1; }
        this.x = Math.max(PR, Math.min(WW - PR, this.x)); this.y = Math.max(-30, this.y);
        // 物にぶつかる
        for (const o of this.objs) { if (o.dead) continue; const ox = this.x - o.x, oy = this.y - o.y, d = Math.hypot(ox, oy) || 1; if (o.k === 'gem') { if (d < (aw ? 90 : 58)) { o.x += ox / d * 420 * dt; o.y += oy / d * 420 * dt; } if (d < 32) this.take(o); continue; } const min = o.r + PR; if (d < min) { this.x = o.x + ox / d * min; this.y = o.y + oy / d * min; if (this.hitCd <= 0 && this.hold) { this.hitCd = .12; this.hitObj(o); this.vx = ox / d * 130; this.vy = oy / d * 130; } } }
        const s = this.cur(); if (!s) return;
        for (const c of s.gems) { if (c.dead) continue; const hw = this.gemW(c) / 2, qx = Math.max(c.x - hw, Math.min(c.x + hw, this.x)), qy = Math.max(c.y - 24, Math.min(c.y + 24, this.y)), ox = this.x - qx, oy = this.y - qy, d = Math.hypot(ox, oy) || .01; if (d < PR) { this.x = qx + ox / d * PR; this.y = qy + oy / d * PR; if (this.hitCd <= 0 && this.hold) { this.hitCd = .17; this.vx = ox / d * 170; this.vy = oy / d * 170; this.hitGem(s, c); if (c.dead) return; } } }
        if (this.y > s.y - 18 - PR) { this.y = s.y - 18 - PR; if (this.vy > 60 && this.hitCd <= 0 && this.hold) { this.hitCd = .25; this.snd('weak', .35, .7); this.spark(this.x, s.y - 18, 5, 200, '#B79BFF'); } this.vy = Math.min(0, this.vy); }
        this.x = Math.max(PR, Math.min(WW - PR, this.x));
    }
    gemW(c: Crystal) { return Math.max(84, Math.min(146, c.w.w.length * 10.5 + 34)); }

    // ── 描く
    back(l: number) {
        if (!this.backs[l]) { const c = document.createElement('canvas'); c.width = c.height = 480; const g = c.getContext('2d')!, L = LAYERS[l]; g.fillStyle = L.back; g.fillRect(0, 0, 480, 480); for (let n = 0; n < 90; n++) { const x = rnd() * 480, y = rnd() * 480, r = 12 + rnd() * 46; g.globalAlpha = .1 + rnd() * .12; g.fillStyle = rnd() < .5 ? '#000' : L.b; for (const ox of [-480, 0, 480]) for (const oy of [-480, 0, 480]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .6, n, 0, TAU); g.fill(); } } this.backs[l] = c; }
        return this.backs[l];
    }
    draw() {
        const g = this.g, { vw, vh } = this, k = this.sc * this.dpr, top = this.cam - vh / 2, left = WW / 2 - vw / 2, L = LAYERS[Math.max(0, layerAt(this.y))];
        g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.fillStyle = L.back; g.fillRect(0, 0, vw, vh);
        const sh = this.still ? 0 : this.shake; g.translate(-left + (rnd() - .5) * sh, -top + (rnd() - .5) * sh);
        const bk = this.back(layerAt(this.y)), off = top * .45; for (let y = Math.floor((top - off) / 480) * 480 + off; y < top + vh + 20; y += 480) for (let x = Math.floor(left / 480) * 480; x < left + vw; x += 480) g.drawImage(bk, x, y, 481, 481);
        if (top < 0) { const s = this.ready('/study-monster/battle.webp'); g.fillStyle = '#8CC7E8'; g.fillRect(left - 20, top - 20, vw + 40, -top + 20); if (s) { const w = Math.max(vw + 40, 900), h = w * s.naturalHeight / s.naturalWidth; g.drawImage(s, WW / 2 - w / 2, -h * .86, w, h); g.fillStyle = L.back; g.fillRect(left - 20, 0, vw + 40, h * .2); } }
        for (const c of this.chunks.values()) { const y = c.i * CH; if (y < top + vh + 30 && y + CH > top - 30) g.drawImage(c.c, 0, y, WW, CH + .6); }
        // 横のはみ出し(広い画面): 掘れない岩。同じ地層を裏返して続け、暗くする
        if (vw > WW) {
            const y = Math.max(0, top - 20), side = -left + 30; g.fillStyle = L.b; g.fillRect(left - 30, y, side, vh + 60); g.fillRect(WW, y, side, vh + 60);
            for (const c of this.chunks.values()) { const cy = c.i * CH; if (cy > top + vh + 30 || cy + CH < top - 30) continue; for (let n = 1; (n - 1) * WW < side; n++) for (const d of [-1, 1]) { g.save(); g.translate(d < 0 ? -(n - 1) * WW : WW * (n + n % 2), cy); if (n % 2) g.scale(-1, 1); g.drawImage(c.c, n % 2 ? 0 : d < 0 ? -WW : -0, 0, WW, CH + .6); g.restore(); } }
            g.globalAlpha = .62; g.fillStyle = '#050308'; g.fillRect(left - 30, y, side, vh + 60); g.fillRect(WW, y, side, vh + 60); g.globalAlpha = .4; g.fillStyle = L.hi; g.fillRect(-4, y, 4, vh + 60); g.fillRect(WW, y, 4, vh + 60); g.globalAlpha = 1;
        }
        if (this.best > 10 * M && Math.abs(this.best - this.cam) < vh) { g.strokeStyle = '#FFE28A'; g.setLineDash([12, 9]); g.lineWidth = 3; g.beginPath(); g.moveTo(0, this.best); g.lineTo(WW, this.best); g.stroke(); g.setLineDash([]); g.fillStyle = '#FFE28A'; g.font = '900 15px sans-serif'; g.textAlign = 'left'; g.fillText(`自己最高 ${Math.floor(this.best / M)}m`, 10, this.best - 9); }
        for (const o of this.objs) if (!o.dead && Math.abs(o.y - this.cam) < vh * .6) this.obj(g, o);
        for (const s of this.sites) if (!s.broken && s.y > top - 60 && s.y < top + vh + 40) this.slabDraw(g, s);
        // 仲間と相棒
        [...this.pals].reverse().forEach(p => this.mon(g, p.img, p.x, p.y, 42, this.face, 0, 0, 1));
        // 暗さ: 深いほど 相棒のまわりだけ明るい
        const dark = Math.min(.82, .34 + this.y / M / 620), R = this.awake > 0 ? 470 : 350, q = g.createRadialGradient(this.x, this.y, 50, this.x, this.y, R); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(3,2,8,${this.y < 0 ? 0 : dark})`); g.fillStyle = q; g.fillRect(left - 40, Math.max(0, top - 40), vw + 80, vh + 80);
        for (const s of this.sites) if (!s.broken && s.y > top - 60 && s.y - 190 < top + vh) for (const c of s.gems) if (!c.dead) this.gem(g, s, c);
        this.dreadDraw(g, left, top);
        this.meDraw(g);
        for (const b of this.bits) { g.globalAlpha = Math.min(1, b.l / b.m * 1.8); g.fillStyle = b.c; if (b.k === 2) { g.strokeStyle = b.c; g.lineWidth = b.s * .8; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .035, b.y - b.vy * .035); g.stroke(); continue; } g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.beginPath(); for (let i = 0; i < b.n; i++) g.lineTo(Math.cos(i / b.n * TAU) * b.s, Math.sin(i / b.n * TAU) * b.s * .8); g.closePath(); g.fill(); g.restore(); }
        for (const r of this.rings) { g.globalAlpha = r.l * .85; g.strokeStyle = r.c; g.lineWidth = 3 + r.l * 13; g.beginPath(); g.arc(r.x, r.y, r.r, 0, TAU); g.stroke(); }
        g.globalAlpha = 1; g.textAlign = 'center'; for (const a of this.texts) { g.globalAlpha = Math.min(1, a.l * 2); g.font = `900 ${a.s}px sans-serif`; g.lineWidth = 5; g.strokeStyle = '#1A1206'; g.lineJoin = 'round'; const x = Math.max(110, Math.min(WW - 110, a.x)); g.strokeText(a.t, x, a.y); g.fillStyle = a.c; g.fillText(a.t, x, a.y); }
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
        if (this.flash > 0 && !this.still) { g.globalAlpha = Math.min(.75, this.flash * .7); g.fillStyle = this.flashC; g.fillRect(0, 0, this.cv.width, this.cv.height); g.globalAlpha = 1; }
        if (this.state === 'dead' || this.state === 'over') { g.globalAlpha = Math.min(.86, this.chT * .6); g.fillStyle = '#07030D'; g.fillRect(0, 0, this.cv.width, this.cv.height); g.globalAlpha = 1; }
    }
    mon(g: CanvasRenderingContext2D, src: string, x: number, y: number, s: number, face: number, rot: number, sq: number, al: number) {
        const i = this.ready(src); g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.scale(-face * (1 + sq * .3), 1 - sq * .28);
        if (i) { const h = s * i.naturalHeight / i.naturalWidth; g.drawImage(i, -s / 2, -h / 2, s, h); } else { g.fillStyle = '#F6C85F'; g.beginPath(); g.arc(0, 0, s * .4, 0, TAU); g.fill(); } g.restore();
    }
    meDraw(g: CanvasRenderingContext2D) {
        const aw = this.awake > 0, s = aw ? 112 : 70, ch = this.state === 'charge';
        if (aw) { const r = 92 + Math.sin(this.t * 22) * 9, q = g.createRadialGradient(this.x, this.y, 8, this.x, this.y, r); q.addColorStop(0, 'rgba(255,240,170,.95)'); q.addColorStop(.45, 'rgba(255,190,60,.5)'); q.addColorStop(1, 'rgba(255,160,20,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(this.x - r, this.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
        if (this.state === 'shaft') for (let k = 1; k < 6; k++) this.mon(g, this.me.img, this.x, this.y - k * 24, s, this.face, 0, 0, .34 - k * .05);
        if (ch) {
            const k = this.charge, r = 130 - k * 74; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 7; g.beginPath(); g.arc(this.x, this.y, 56, 0, TAU); g.stroke(); g.strokeStyle = k >= 1 ? '#FFF6C8' : '#F6C85F'; g.lineWidth = k >= 1 ? 12 : 6; g.beginPath(); g.arc(this.x, this.y, r, 0, TAU); g.stroke();
            const q = g.createRadialGradient(this.x, this.y, 4, this.x, this.y, 60 + k * 70); q.addColorStop(0, `rgba(255,246,200,${.3 + k * .6})`); q.addColorStop(1, 'rgba(255,180,40,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(this.x - 140, this.y - 140, 280, 280); g.globalCompositeOperation = 'source-over';
        }
        const j = ch ? this.charge * 5 : 0, d = Math.hypot(this.vx, this.vy) || 1, px = this.punch * 13; this.mon(g, this.me.img, this.x + (this.hold ? this.vx / d * px : 0) + (rnd() - .5) * j, this.y + (this.hold ? this.vy / d * px : 0) + (rnd() - .5) * j, s * (1 + (ch ? this.charge * .3 : 0)), this.face, this.tilt, this.squash - this.punch * .25, 1);
    }
    obj(g: CanvasRenderingContext2D, o: Obj) {
        g.save(); g.translate(o.x + (o.hit > .1 ? (rnd() - .5) * 8 * o.hit : 0), o.y);
        if (o.k === 'gem') { const b = Math.sin(this.t * 5 + o.seed) * 2; g.rotate(.2 + Math.sin(this.t * 2 + o.seed) * .2); g.fillStyle = '#B87910'; g.beginPath(); g.moveTo(0, -12); g.lineTo(9, 0); g.lineTo(0, 12); g.lineTo(-9, 0); g.fill(); g.fillStyle = '#FFD968'; g.beginPath(); g.moveTo(0, -10 - b * .3); g.lineTo(7, 0); g.lineTo(0, 10); g.lineTo(-7, 0); g.fill(); g.fillStyle = '#FFF8DC'; g.beginPath(); g.moveTo(0, -9); g.lineTo(2, -1); g.lineTo(-6, 0); g.fill(); g.restore(); return; }
        if (o.k === 'cage') { g.fillStyle = 'rgba(140,205,245,.4)'; g.strokeStyle = '#E4F6FF'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i / 6 * TAU + .5) * o.r * 1.12, Math.sin(i / 6 * TAU + .5) * o.r * 1.12); g.closePath(); g.fill(); if (o.pal) this.mon(g, o.pal.img, 0, 0, 44, 1, Math.sin(this.t * 2 + o.seed) * .1, 0, .9); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.globalAlpha = .7; g.beginPath(); g.moveTo(-14, -20); g.lineTo(-22, -4); g.stroke(); g.restore(); return; }
        if (o.k === 'bomb') { const p = .5 + Math.sin(this.t * 7 + o.seed) * .5; g.fillStyle = '#31151A'; g.beginPath(); g.arc(0, 0, o.r, 0, TAU); g.fill(); g.strokeStyle = `rgba(255,${100 + p * 90},50,1)`; g.lineWidth = 3.5; g.stroke(); g.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + o.seed; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); g.lineTo(Math.cos(a + .4) * 19, Math.sin(a + .4) * 19); } g.stroke(); g.restore(); return; }
        const n = 9; g.beginPath(); for (let i = 0; i < n; i++) { const r = o.r * (.88 + hash(i, o.seed) * .24); g.lineTo(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r); } g.closePath(); const q = g.createLinearGradient(-o.r, -o.r, o.r, o.r); q.addColorStop(0, '#C9C4D0'); q.addColorStop(.5, '#77717F'); q.addColorStop(1, '#3B3743'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.stroke(); if (o.hp < 2) { g.strokeStyle = '#17141C'; g.beginPath(); g.moveTo(-o.r * .7, -4); g.lineTo(-3, 3); g.lineTo(5, -8); g.lineTo(o.r * .7, 6); g.moveTo(-3, 3); g.lineTo(2, o.r * .7); g.stroke(); } g.restore();
    }
    slabDraw(g: CanvasRenderingContext2D, s: Site) {
        const path = () => { g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(i * 20, s.y - 18 + s.slab[i] * .45); for (let i = 24; i >= 0; i--) g.lineTo(i * 20, s.y + 26 + s.slab[(i * 7) % 25]); g.closePath(); };
        path(); const q = g.createLinearGradient(0, s.y - 20, 0, s.y + 36); q.addColorStop(0, '#5B4A78'); q.addColorStop(.25, '#2A2138'); q.addColorStop(1, '#0E0A16'); g.fillStyle = q; g.fill(); g.strokeStyle = s.kind === 'line' ? '#F6C85F' : '#9B7FE0'; g.lineWidth = 2.5; g.stroke();
        g.save(); g.globalAlpha = .4 + Math.sin(this.t * 3) * .2; g.fillStyle = s.kind === 'line' ? '#F6C85F' : '#B79BFF'; g.font = 'italic 900 15px Georgia, serif'; g.textAlign = 'center'; for (let i = 0; i < 8; i++) g.fillText('?', 30 + i * 60, s.y + 10); g.restore();
    }
    gem(g: CanvasRenderingContext2D, s: Site, c: Crystal) {
        const L = LAYERS[layerAt(s.y - 10)], w = this.gemW(c), h = 50, dim = this.cur() !== s, x = c.x + (c.hit > .1 ? (rnd() - .5) * 11 * c.hit : 0), y = c.y + Math.sin(this.t * 2 + c.seed) * 2.5;
        g.save(); g.translate(x, y); g.globalAlpha = dim ? .5 : 1; const q0 = g.createRadialGradient(0, 0, 10, 0, 0, w * .85); q0.addColorStop(0, L.glow + '77'); q0.addColorStop(1, L.glow + '00'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q0; g.fillRect(-w, -w, w * 2, w * 2); g.globalCompositeOperation = 'source-over';
        for (const [sx, ss] of [[-w * .36, .8], [w * .34, .7], [-w * .1, 1]] as const) { g.fillStyle = L.glow; g.strokeStyle = '#12202A'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - 13, -h / 2 + 6); g.lineTo(sx - 3, -h / 2 - 17 * ss); g.lineTo(sx + 13, -h / 2 + 6); g.closePath(); g.fill(); g.stroke(); }
        g.beginPath(); g.moveTo(-w / 2 + 12, -h / 2); g.lineTo(w / 2 - 12, -h / 2); g.lineTo(w / 2, -h / 6); g.lineTo(w / 2 - 8, h / 2); g.lineTo(-w / 2 + 8, h / 2); g.lineTo(-w / 2, -h / 6); g.closePath(); const q = g.createLinearGradient(0, -h / 2, 0, h / 2); q.addColorStop(0, '#FFFFFF'); q.addColorStop(.5, '#E7F8FF'); q.addColorStop(1, L.glow); g.fillStyle = q; g.fill(); g.strokeStyle = '#12202A'; g.lineWidth = 3.5; g.stroke();
        if (c.hp < 3) { g.strokeStyle = 'rgba(20,40,60,.65)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-w * .4, -h * .3); g.lineTo(-w * .15, 0); g.lineTo(-w * .22, h * .4); if (c.hp < 2) { g.moveTo(w * .42, -h * .4); g.lineTo(w * .12, -h * .05); g.lineTo(w * .28, h * .42); g.moveTo(-w * .15, 0); g.lineTo(w * .12, -h * .05); } g.stroke(); }
        let fs = 21; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; while (g.measureText(c.w.w).width > w - 14 && fs > 10) { fs--; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeText(c.w.w, 0, 2); g.fillStyle = '#0E1A26'; g.fillText(c.w.w, 0, 2); g.restore();
    }
    dreadDraw(g: CanvasRenderingContext2D, left: number, top: number) {
        if (this.state === 'fall' || this.dread < top - 70) return; const y = this.dread, q = g.createLinearGradient(0, y - 150, 0, y + 46); q.addColorStop(0, '#05010B'); q.addColorStop(.7, 'rgba(20,4,40,.97)'); q.addColorStop(1, 'rgba(60,20,100,0)'); g.fillStyle = q;
        g.beginPath(); g.moveTo(left - 40, Math.min(top - 40, y - 60)); g.lineTo(left + this.vw + 40, Math.min(top - 40, y - 60)); for (let x = left + this.vw + 40; x >= left - 40; x -= 16) g.lineTo(x, y + Math.sin(x / 34 + this.t * 2.4) * 13 + noise(x / 24, this.t * 1.7) * 38); g.closePath(); g.fill();
        g.strokeStyle = '#8B5CF6'; g.globalAlpha = .75; g.lineWidth = 3; g.beginPath(); for (let x = left - 40; x <= left + this.vw + 40; x += 16) g.lineTo(x, y + Math.sin(x / 34 + this.t * 2.4) * 13 + noise(x / 24, this.t * 1.7) * 38); g.stroke(); g.globalAlpha = 1;
        for (let i = 0; i < 4; i++) { const x = WW * (.14 + i * .24) + Math.sin(this.t + i * 2) * 22, ey = y - 24 + Math.sin(this.t * 1.7 + i) * 7; g.fillStyle = '#E9DDFF'; g.beginPath(); g.ellipse(x - 9, ey, 4.5, 7, .2, 0, TAU); g.ellipse(x + 9, ey, 4.5, 7, -.2, 0, TAU); g.fill(); }
    }
}
