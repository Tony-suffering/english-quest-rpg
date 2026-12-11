/**
 * はじく場面の別案(玉突き・ボウリング・すべらせて止める)が共通で使う土台。
 * 2026-12-10 本人「ただぶつけるだけじゃつまらない」「モンストのパクリだと言われないように」「確変とかでたまにチョーヒット。偶然性がほしい。100万コンボとか」
 * 「うまくねらわないとすぐ終わるとか、ちゃんと落差をつければゲーム性があって楽しくなる」「演出エフェクトももっと派手に」。
 *
 * 決めごと(調べた結果から)
 * - 正しい意味は、当てる・落とす・止める「物そのもの」。撃つ前後に別の問題を挟まない
 * - 灯は3つ。外すと1つ消える。0で終わり。3回つづけて決めると1つ戻る(うまい人は長く続く)
 * - 1投ごとに予告の色が出る(白 → 青 → 緑 → 赤 → 虹)。決めた瞬間に、その色の確率で確変
 * - 確変に入ると払い出しが始まり、連続の数が掛け算で増える。どこまで伸びるかは毎回ちがう(たまに100万)
 * 絵は canvas 1枚。待ち合わせは場の時計で数える(コマが落ちても順番が狂わない)。
 */
import { tx } from '../MonKit';

export type Q = { id: string; word: string; ja: string; choices: string[] };   // choices[0] が正解
export type Unit = { id: string; name: string; img: string; color: string };
/** hitWords / missWords = 当てた・外したときに出ていた単語(Q.word)。呼ぶ側が、どの札を当てたかを知るため */
export type GameRes = { score: number; correct: number; miss: number; maxChain: number; fever: number; best: number; hitWords?: string[]; missWords?: string[] };
export type GameProps = { qs: Q[]; team: Unit[]; foe: Unit; mons?: Unit[]; bg: string; sfx: (n: string) => void; onDone: (r: GameRes) => void };
export interface Game { step(dt: number): void; draw(): void; down?(x: number, y: number): void; move?(x: number, y: number): void; up?(x: number, y: number): void; cancel?(): void; resize?(): void; onFever?(n: number): void; onFeverEnd?(): void; peek?(): unknown }

export const GOLD = '#F6C85F', WHITE = '255,255,255', GLD = '255,214,110';
export const FONT = '"Arial Black", "Hiragino Sans", "Noto Sans JP", sans-serif';
export const JA = '"Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif';
export const R = (a: number, b: number) => a + Math.random() * (b - a);
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const rgbOf = (hex: string): string => { const h = (hex || '#F6C85F').replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
export const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* 震えない端末 */ } };
export const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const hsl = (h: number, a = 1) => `hsla(${h % 360},95%,62%,${a})`;

type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; grow: number; c: string; g: number; drag: number; kind: 0 | 1 | 2 | 3; w: number; rot: number };
type Txt = { x: number; y: number; vx: number; vy: number; life: number; max: number; s: string; size: number; fill: string; stroke: string; ja: boolean };
type Line = { pts: number[]; life: number; max: number; c: string; w: number; jag: boolean; seed: number };
export type EmitO = { sp?: [number, number]; ang?: [number, number]; life?: [number, number]; size?: [number, number]; kind?: 0 | 1 | 3; g?: number; drag?: number; grow?: number; spread?: number };

/** 予告の色ごとの、確変に入る確率 */
const LAMP_P = [.05, .16, .4, .75, 1];
const LAMP_C = ['226,232,240', '96,165,250', '74,222,128', '248,113,113', '255,255,255'];
const LAMP_JA = ['', 'CHANCE', 'HOT', '激アツ', '虹'], LAMP_EN = ['', 'CHANCE', 'HOT', 'RED HOT', 'RAINBOW'];

export class Stage {
    cv: HTMLCanvasElement; cx: CanvasRenderingContext2D; private cx0: CanvasRenderingContext2D;
    W = 0; H = 0; dpr = 1; ax = 0; ay = 0; w = 0; h = 0; k = 1;
    clock = 0; real = 0; dt = 0; fdt = 0; t = 0; ts = 1; tsT = 1;
    zoom = 1; zoomT = 1; fx = 0; fy = 0; white = 0; dim = 0;
    private stopAt = 0; private trauma = 0; private shx = 0; private shy = 0; private cfx = 0; private cfy = 0;
    private parts: Part[] = []; private txts: Txt[] = []; private lines: Line[] = [];
    private queue: { at: number; f: () => void }[] = []; private raf = 0; private prev = 0; private dprCap = 2; private slow = 0;
    private imgs = new Map<string, HTMLImageElement | null>(); private glows = new Map<string, HTMLCanvasElement>();
    private banner: null | { s: string; sub: string; life: number; max: number; c: string; big: boolean } = null;
    // 進みぐあい
    word = ''; prompt = ''; lives = 3; score = 0; private shown = 0; chain = 0; private chainShown = 0; private chainPunch = 0; maxChain = 0;
    correct = 0; miss = 0; hitWords: string[] = []; missWords: string[] = []; streak = 0; best = 0; feverCount = 0; lamp = 0; over = false;
    fever = { on: false, t: 0, left: 0 };
    game: Game | null = null; private done: (r: GameRes) => void; sfx: (n: string) => void;

    constructor(cv: HTMLCanvasElement, sfx: (n: string) => void, done: (r: GameRes) => void) {
        this.cv = cv; const c = cv.getContext('2d'); if (!c) throw new Error('canvas'); this.cx = this.cx0 = c; this.sfx = sfx; this.done = done;
        this.fit();
    }
    fit = () => {
        this.W = window.innerWidth; this.H = window.innerHeight; this.dpr = Math.min(this.dprCap, window.devicePixelRatio || 1);
        this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
        this.w = Math.min(this.W, 540); this.ay = 108; this.h = Math.max(260, this.H - this.ay - 14); this.ax = (this.W - this.w) / 2;
        this.k = clamp(Math.min(this.w / 390, this.h / 640), .7, 1.35); this.cfx = this.W / 2; this.cfy = this.H / 2;
        this.game?.resize?.();
    };
    start(game: Game) {
        this.game = game; window.addEventListener('resize', this.fit);
        const el = this.cv, p = (e: PointerEvent): [number, number] => [e.clientX - this.ax, e.clientY - this.ay]; let id = -1;
        const down = (e: PointerEvent) => { if (id >= 0 || this.over) return; id = e.pointerId; try { el.setPointerCapture(id); } catch { /* 古い端末 */ } game.down?.(...p(e)); };
        const move = (e: PointerEvent) => { if (e.pointerId === id) game.move?.(...p(e)); };
        const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; game.up?.(...p(e)); };
        const cancel = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; game.cancel?.(); };
        el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', cancel);
        this.prev = performance.now();
        const loop = (t: number) => { this.raf = requestAnimationFrame(loop); this.frame(t); };
        this.raf = requestAnimationFrame(loop);
        this.destroy = () => { cancelAnimationFrame(this.raf); window.removeEventListener('resize', this.fit); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', cancel); this.queue = []; };
    }
    destroy = () => { /* start で差し替える */ };

    // ---- 時間 ----
    later(ms: number, f: () => void) { this.queue.push({ at: this.clock + ms, f }); }
    stop(ms: number) { this.stopAt = Math.max(this.stopAt, this.clock + ms); }
    kick(nx: number, ny: number, amt: number, tr: number) { this.shx += nx * amt * this.k; this.shy += ny * amt * this.k; this.trauma = Math.min(1, this.trauma + tr); }
    slowmo(scale: number, ms: number) { this.tsT = scale; this.ts = Math.min(this.ts, scale + .1); this.later(ms, () => { this.tsT = 1; }); }

    // ---- 絵と粒 ----
    img(src: string): HTMLImageElement | null {
        const got = this.imgs.get(src); if (got !== undefined) return got;
        this.imgs.set(src, null); const i = new Image(); i.onload = () => { this.imgs.set(src, i); }; i.src = src; return null;
    }
    glow(c: string) {
        let s = this.glows.get(c); if (s) return s;
        s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d')!;
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.18, `rgba(${c},.9)`); gr.addColorStop(.5, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); this.glows.set(c, s); return s;
    }
    dot(x: number, y: number, rad: number, c: string, al: number) { if (al <= 0 || rad <= 0) return; this.cx.globalAlpha = Math.min(1, al); this.cx.drawImage(this.glow(c), x - rad, y - rad, rad * 2, rad * 2); }
    emit(x: number, y: number, cnt: number, cs: string[], o: EmitO = {}) {
        for (let i = 0; i < cnt && this.parts.length < 1100; i++) {
            const a = R(o.ang?.[0] ?? 0, o.ang?.[1] ?? Math.PI * 2), sp = R(o.sp?.[0] ?? 60, o.sp?.[1] ?? 260) * this.k, sr = o.spread || 0;
            this.parts.push({ x: x + R(-sr, sr), y: y + R(-sr, sr), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: R(o.life?.[0] ?? .25, o.life?.[1] ?? .6), size: R(o.size?.[0] ?? 4, o.size?.[1] ?? 10) * this.k, grow: o.grow ?? 0, c: cs[i % cs.length], g: o.g ?? 0, drag: o.drag ?? 2.2, kind: o.kind ?? 0, w: 0, rot: R(0, 7) });
        }
    }
    ring(x: number, y: number, c: string, to: number, ms: number, lw: number) { this.parts.push({ x, y, vx: 0, vy: 0, life: 0, max: ms / 1000, size: 6, grow: (to * this.k) / (ms / 1000), c, g: 0, drag: 0, kind: 2, w: lw, rot: 0 }); }
    text(x: number, y: number, s: string, size: number, fill: string, stroke: string, up = 1, ja = false) { this.txts.push({ x: clamp(x, 44, this.w - 44), y: Math.max(20, y), vx: R(-30, 30) * this.k, vy: -R(150, 230) * this.k * up, life: 0, max: .95, s, size: size * this.k, fill, stroke, ja }); }
    beam(pts: number[], c: string, ms: number, lw: number, jag = false) { this.lines.push({ pts, life: 0, max: ms / 1000, c, w: lw * this.k, jag, seed: -1 }); }
    label(s: string, x: number, y: number, size: number, fill: string, stroke: string, align: CanvasTextAlign = 'center', ja = false, lw = .16) {
        const c = this.cx; c.font = `900 ${size}px ${ja ? JA : FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, size * lw); c.strokeStyle = stroke; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
    }
    /** 幅に入る大きさまで縮めて書く(日本語の意味の札) */
    fitLabel(s: string, x: number, y: number, maxW: number, size: number, fill: string, stroke: string) {
        const c = this.cx; let sz = size; c.font = `900 ${sz}px ${JA}`;
        while (sz > 9 && c.measureText(s).width > maxW) { sz -= 1; c.font = `900 ${sz}px ${JA}`; }
        this.label(s, x, y, sz, fill, stroke, 'center', true, .2);
    }
    rrect(x: number, y: number, ww: number, hh: number, rad: number) { const g = this.cx; g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + ww, y, x + ww, y + hh, rad); g.arcTo(x + ww, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + ww, y, rad); g.closePath(); }
    /** 意味の札(暗いガラスに金のふち)。state: 0 ふつう / 1 正解 / 2 はずれ */
    plate(s: string, x: number, y: number, maxW: number, state = 0, sc = 1) {
        const c = this.cx, k = this.k; c.font = `900 ${14 * k}px ${JA}`; const tw = Math.min(maxW, c.measureText(s).width + 22 * k), hh = 28 * k * sc, ww = Math.max(52 * k, tw) * sc;
        c.save(); c.shadowColor = state === 1 ? '#F6C85F' : state === 2 ? '#DC2626' : 'rgba(0,0,0,.6)'; c.shadowBlur = (state ? 18 : 8) * k;
        this.rrect(x - ww / 2, y - hh / 2, ww, hh, hh / 2); c.fillStyle = state === 1 ? 'rgba(120,80,8,.94)' : state === 2 ? 'rgba(90,16,16,.92)' : 'rgba(14,12,22,.9)'; c.fill(); c.restore();
        c.lineWidth = 1.5 * k; c.strokeStyle = state === 2 ? '#FCA5A5' : '#F6C85F'; c.stroke();
        this.fitLabel(s, x, y + 1, ww - 14 * k, 14 * k * sc, state === 2 ? '#FECACA' : '#FFF6C8', 'rgba(0,0,0,.85)');
    }
    /** 丸く切り抜いた絵(玉・石)。ring = 金の枠の絵 */
    ball(src: string, x: number, y: number, r: number, color: string, o: { rot?: number; ring?: boolean; sx?: number; sy?: number; ang?: number; glass?: boolean } = {}) {
        const c = this.cx, im = src ? this.img(src) : null, col = rgbOf(color);
        c.save(); c.translate(x, y); if (o.sx !== undefined) { c.rotate(o.ang || 0); c.scale(o.sx, o.sy ?? 1); c.rotate(-(o.ang || 0)); }
        const gr = c.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, `rgba(${col},.55)`); gr.addColorStop(1, `rgb(${col})`);
        c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = '#17131f'; c.fill(); c.fillStyle = gr; c.fill();
        if (im) { c.save(); c.beginPath(); c.arc(0, 0, r * .94, 0, 7); c.clip(); c.rotate(o.rot || 0); const s = Math.min((r * 2.2) / im.width, (r * 2.2) / im.height); c.drawImage(im, -im.width * s / 2, -im.height * s / 2 + r * .06, im.width * s, im.height * s); c.restore(); }
        if (o.glass) { const hl = c.createRadialGradient(-r * .35, -r * .45, 0, -r * .2, -r * .3, r * .9); hl.addColorStop(0, 'rgba(255,255,255,.75)'); hl.addColorStop(.35, 'rgba(255,255,255,.12)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = hl; c.fill(); }
        const rg = o.ring ? this.img('/duel/flick/ring.webp') : null;
        if (rg) c.drawImage(rg, -r * 1.34, -r * 1.34, r * 2.68, r * 2.68); else { c.lineWidth = Math.max(2, r * .13); c.strokeStyle = `rgb(${col})`; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.lineWidth = Math.max(1, r * .05); c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(0, 0, r * 1.07, 0, 7); c.stroke(); }
        c.restore();
    }
    sprite(src: string, x: number, y: number, size: number, o: { rot?: number; al?: number; add?: boolean; hh?: number } = {}) {
        const im = this.img(src); if (!im) return; const c = this.cx, hh = o.hh ?? size * im.height / im.width;
        c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.globalAlpha = o.al ?? 1; if (o.add) c.globalCompositeOperation = 'lighter'; c.drawImage(im, -size / 2, -hh / 2, size, hh); c.restore();
    }

    // ---- 予告と確変 ----
    /** 次の1投の予告の色を決める */
    rollLamp() { const r = Math.random(), boost = Math.min(.12, this.streak * .02); this.lamp = this.fever.on ? 0 : r < .015 + boost * .2 ? 4 : r < .06 + boost ? 3 : r < .16 + boost * 2 ? 2 : r < .4 + boost * 2 ? 1 : 0; if (this.lamp >= 3) { this.sfx('ward'); buzz([10, 30, 10]); } return this.lamp; }
    lampColor() { return LAMP_C[this.lamp]; }
    /** 決めた。点を足し、連続を進め、予告の色の確率で確変に入る。perfect は確率を上げる */
    success(x: number, y: number, pts: number, title: string, perfect = false) {
        this.correct++; if (this.word) this.hitWords.push(this.word); this.streak++; this.best = Math.max(this.best, this.streak); this.chain += 1; this.chainPunch = 1; this.maxChain = Math.max(this.maxChain, this.chain);
        const gain = pts * (1 + Math.min(4, this.streak - 1) * .5); this.score += Math.round(gain);
        this.text(x, y - 24 * this.k, `+${Math.round(gain)}`, 24, '#FFF6C8', '#7C2D12', 1.1);
        this.banner = { s: title, sub: this.streak >= 2 ? tx(`${this.streak} れんぞく`, `${this.streak} in a row`) : '', life: 0, max: 1.1, c: GOLD, big: false };
        this.white = Math.max(this.white, .3); this.kick(0, -1, 10, .4); this.stop(90);
        this.ring(x, y, GLD, 220, 520, 8); this.ring(x, y, WHITE, 130, 360, 5);
        this.emit(x, y, 40, [GLD, WHITE, '110,231,183'], { sp: [140, 760], life: [.35, .9], size: [2, 5], kind: 1, g: 500 });
        this.sfx('strike'); buzz([20, 20, 50]);
        if (this.streak % 3 === 0 && this.lives < 3) { this.lives++; this.later(500, () => { this.text(this.w / 2, 30 * this.k, tx('灯が もどった', 'Got a life back'), 15, '#86EFAC', '#14532D', .4, true); this.sfx('heal'); }); }
        if (!this.fever.on && Math.random() < Math.min(1, LAMP_P[this.lamp] + (perfect ? .12 : 0))) this.later(520, () => this.startFever());
    }
    /** 外した。灯が1つ消える */
    fail(x: number, y: number, why: string) {
        this.miss++; if (this.word) this.missWords.push(this.word); this.streak = 0; this.chain = 0; this.lives = Math.max(0, this.lives - 1);
        this.banner = { s: why, sub: this.lives > 0 ? tx(`灯 のこり ${this.lives}`, `${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left`) : '', life: 0, max: 1.1, c: '#FCA5A5', big: false };
        this.kick(R(-1, 1), 1, 12, .5); this.emit(x, y, 16, ['248,113,113', '120,113,108'], { sp: [60, 300], life: [.3, .7], size: [6, 16], grow: -10 });
        this.sfx('die'); buzz(70);
        if (this.lives <= 0) this.later(900, () => this.finish());
    }
    /** 確変: 払い出しの数は毎回ちがう。虹の予告なら最大 */
    startFever() {
        if (this.over || this.fever.on) return;
        const n = this.lamp >= 4 ? 34 : Math.random() < .22 ? Math.round(R(28, 34)) : Math.round(R(10, 24));
        this.fever = { on: true, t: 0, left: n }; this.feverCount++; this.chain = Math.max(this.chain, 3);
        this.banner = { s: tx('確変', 'FEVER'), sub: tx('FEVER', 'PAYOUT TIME'), life: 0, max: 1.5, c: '#fff', big: true };
        this.white = 1; this.trauma = 1; this.slowmo(.25, 420); this.sfx('win'); buzz([40, 30, 40, 30, 200]);
        for (let i = 0; i < 6; i++) this.ring(this.w / 2, this.h * .45, [GLD, '248,113,113', '96,165,250', '74,222,128', '232,121,249', WHITE][i], 300 + i * 90, 700 + i * 120, 9 - i);
        this.emit(this.w / 2, this.h * .45, 120, [GLD, '248,113,113', '96,165,250', '74,222,128', '232,121,249', WHITE], { sp: [200, 1200], life: [.6, 1.5], size: [2, 6], kind: 1, drag: 1.1 });
        this.later(700, () => this.game?.onFever?.(n));
    }
    /** 払い出し1つ。連続の数が掛け算で増える */
    pay(x: number, y: number) {
        if (!this.fever.on) return;
        this.chain = Math.min(9_999_999, Math.ceil(this.chain * 1.52 + 5)); this.chainPunch = 1; this.maxChain = Math.max(this.maxChain, this.chain);
        const hue = (this.clock * .4) % 360;
        this.ring(x, y, GLD, 90, 300, 5); this.emit(x, y, 12, [GLD, WHITE], { sp: [100, 520], life: [.25, .6], size: [2, 4.5], kind: 1, g: 400 });
        this.cx.fillStyle = hsl(hue); this.kick(R(-1, 1), R(-1, 1), 4, .1); this.white = Math.max(this.white, .08);
        this.sfx(this.chain > 100000 ? 'strike' : 'hit'); buzz(8);
        if (this.chain >= 1_000_000 && this.maxChain === this.chain && !this.million) { this.million = true; this.banner = { s: '1,000,000', sub: 'COMBO', life: 0, max: 1.8, c: '#fff', big: true }; this.white = 1; this.trauma = 1; this.slowmo(.3, 500); this.sfx('win'); buzz([60, 40, 60, 40, 300]); }
    }
    private million = false;
    endFever() {
        if (!this.fever.on) return; this.fever.on = false; const add = this.chain; this.score += add;
        this.banner = { s: `+${add.toLocaleString()}`, sub: tx('確変 おわり', 'Fever over'), life: 0, max: 1.4, c: GOLD, big: false }; this.sfx('heal');
        this.chain = 0; this.game?.onFeverEnd?.();
    }
    finish() {
        if (this.over) return; this.over = true; if (this.fever.on) { this.fever.on = false; this.score += this.chain; }
        this.dim = .01; this.sfx('turn');
        this.later(2600, () => this.done({ score: this.score, correct: this.correct, miss: this.miss, maxChain: this.maxChain, fever: this.feverCount, best: this.best, hitWords: this.hitWords, missWords: this.missWords }));
    }

    // ---- 1コマ ----
    private frame(t: number) {
        const gap = t - this.prev;
        if (gap > 26 && gap < 200 && !document.hidden) { if (++this.slow >= 45 && this.dprCap > 1 && this.dpr > 1) { this.dprCap -= .5; this.slow = 0; this.fit(); } } else if (gap <= 20) this.slow = Math.max(0, this.slow - 1);
        const real = clamp(gap / 1000, 0, .034); this.prev = t; this.clock += real * 1000; this.real = real;
        if (this.queue.length) { const due = this.queue.filter(q => q.at <= this.clock); if (due.length) { this.queue = this.queue.filter(q => q.at > this.clock); due.forEach(q => q.f()); } }
        this.ts += (this.tsT - this.ts) * Math.min(1, real * 12);
        const frozen = this.clock < this.stopAt; this.dt = frozen ? 0 : real * this.ts; this.fdt = frozen ? real * .06 : real * Math.max(.3, this.ts); this.t += this.dt;
        if (this.fever.on) this.fever.t += real;
        if (this.dt > 0 && !this.over) this.game?.step(this.dt);
        const cx = this.cx, { W, H, dpr, k } = this;
        this.zoom += (this.zoomT - this.zoom) * Math.min(1, real * 9);
        const gx = this.zoomT > 1 ? this.ax + this.fx : W / 2, gy = this.zoomT > 1 ? this.ay + this.fy : H / 2;
        this.cfx += (gx - this.cfx) * Math.min(1, real * 9); this.cfy += (gy - this.cfy) * Math.min(1, real * 9);
        this.trauma = Math.max(0, this.trauma - real * 1.9); this.shx *= Math.exp(-16 * real); this.shy *= Math.exp(-16 * real);
        const tq = this.trauma * this.trauma * 14 * k, ox = this.shx + (Math.random() - .5) * 2 * tq, oy = this.shy + (Math.random() - .5) * 2 * tq;
        cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#07060c'; cx.fillRect(0, 0, W, H);
        const hx = W / (2 * this.zoom), hy = H / (2 * this.zoom);
        cx.translate(W / 2 + ox, H / 2 + oy); cx.scale(this.zoom, this.zoom); cx.translate(-clamp(this.cfx, hx - 4, W - hx + 4), -clamp(this.cfy, hy - 4, H - hy + 4));
        cx.translate(this.ax, this.ay);
        this.game?.draw();
        this.drawFx();
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.overlay(); this.hud();
    }
    /** 下地の絵を画面いっぱいに(場の外も) */
    cover(src: string, dark = .35) {
        const im = this.img(src), cx = this.cx, { W, H, ax, ay } = this;
        if (im) { const s = Math.max((W + 40) / im.width, (H + 40) / im.height); cx.drawImage(im, -ax + (W - im.width * s) / 2, -ay + (H - im.height * s) / 2, im.width * s, im.height * s); }
        if (dark > 0) { cx.fillStyle = `rgba(8,7,18,${dark})`; cx.fillRect(-ax - 20, -ay - 20, W + 40, H + 40); }
    }
    private drawFx() {
        const cx = this.cx, k = this.k, fdt = this.fdt, real = this.real;
        cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round'; cx.lineJoin = 'round';
        this.lines = this.lines.filter(l => (l.life += fdt) < l.max);
        for (const l of this.lines) {
            const t = l.life / l.max, al = t < .15 ? t / .15 : 1 - (t - .15) / .85;
            if (l.jag) { const sd = Math.floor(l.life * 30); if (sd !== l.seed) { l.seed = sd; const x0 = l.pts[0], y0 = l.pts[1], x1 = l.pts[l.pts.length - 2], y1 = l.pts[l.pts.length - 1], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, out = [x0, y0]; for (let i = 1; i < 9; i++) { const q = i / 9, o = (Math.random() - .5) * 46 * k * Math.sin(q * Math.PI); out.push(x0 + dx * q - dy / len * o, y0 + dy * q + dx / len * o); } out.push(x1, y1); l.pts = out; } }
            for (const [kw, a2, col] of [[2.6, .28, l.c], [1.3, .7, l.c], [.5, 1, WHITE]] as [number, number, string][]) { cx.globalAlpha = Math.max(0, al * a2); cx.strokeStyle = `rgb(${col})`; cx.lineWidth = l.w * kw; cx.beginPath(); cx.moveTo(l.pts[0], l.pts[1]); for (let i = 2; i < l.pts.length; i += 2) cx.lineTo(l.pts[i], l.pts[i + 1]); cx.stroke(); }
        }
        for (const p of this.parts) {
            const t = p.life / p.max, al = t < .1 ? t / .1 : 1 - Math.pow((t - .1) / .9, 1.5); if (al <= 0) continue; const sz = Math.max(.5, p.size + p.grow * k * p.life);
            if (p.kind === 0) this.dot(p.x, p.y, sz, p.c, al);
            else if (p.kind === 1) { cx.globalAlpha = al; cx.strokeStyle = `rgb(${p.c})`; cx.lineWidth = sz; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = sz * .4; cx.stroke(); }
            else if (p.kind === 2) { cx.globalAlpha = al; cx.strokeStyle = `rgb(${p.c})`; cx.lineWidth = p.w * k * (1 - t * .8); cx.beginPath(); cx.arc(p.x, p.y, sz, 0, 7); cx.stroke(); }
        }
        cx.globalCompositeOperation = 'source-over';
        for (const p of this.parts) { if (p.kind !== 3) continue; const t = p.life / p.max; cx.globalAlpha = 1 - t * t; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot + p.life * 9); cx.fillStyle = `rgb(${p.c})`; cx.beginPath(); cx.moveTo(-p.size, p.size * .5); cx.lineTo(0, -p.size); cx.lineTo(p.size * .8, p.size * .7); cx.closePath(); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.stroke(); cx.restore(); }
        cx.globalAlpha = 1;
        for (const p of this.parts) { p.life += fdt; if (p.kind === 2) continue; const dk = Math.exp(-p.drag * fdt); p.vx *= dk; p.vy = p.vy * dk + p.g * k * fdt; p.x += p.vx * fdt; p.y += p.vy * fdt; }
        this.parts = this.parts.filter(p => p.life < p.max);
        this.txts = this.txts.filter(t => (t.life += Math.max(fdt, real * .5)) < t.max);
        for (const t of this.txts) { const q = t.life / t.max, sc = q < .14 ? 1.9 - (q / .14) * .9 : 1; t.vy += 520 * k * real * .5; t.x += t.vx * real * .5; t.y += t.vy * real * .5; cx.globalAlpha = q > .7 ? 1 - (q - .7) / .3 : 1; this.label(t.s, t.x, t.y, t.size * sc, t.fill, t.stroke, 'center', t.ja); }
        cx.globalAlpha = 1;
    }
    private overlay() {
        const cx = this.cx, { W, H, k, real } = this; this.white *= Math.exp(-6 * real);
        if (this.fever.on) {
            // 確変のあいだ: 画面のふちが虹色に回り、光の筋が走る
            const hue = this.fever.t * 220; cx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 4; i++) { const g = i < 2 ? cx.createLinearGradient(0, i ? H : 0, 0, i ? H - 90 * k : 90 * k) : cx.createLinearGradient(i === 2 ? 0 : W, 0, i === 2 ? 70 * k : W - 70 * k, 0); g.addColorStop(0, hsl(hue + i * 90, .5)); g.addColorStop(1, hsl(hue + i * 90, 0)); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
            cx.globalAlpha = .12; for (let i = 0; i < 10; i++) { const a = this.fever.t * .8 + i * Math.PI / 5; cx.fillStyle = hsl(hue + i * 36, 1); cx.beginPath(); cx.moveTo(W / 2, H * .5); cx.lineTo(W / 2 + Math.cos(a) * H, H * .5 + Math.sin(a) * H); cx.lineTo(W / 2 + Math.cos(a + .12) * H, H * .5 + Math.sin(a + .12) * H); cx.closePath(); cx.fill(); }
            cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
        }
        if (this.white > .01) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = `rgba(255,250,235,${Math.min(1, this.white)})`; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over'; }
        if (this.over) { this.dim = Math.min(.78, this.dim + real * 1.6); cx.fillStyle = `rgba(4,3,10,${this.dim})`; cx.fillRect(0, 0, W, H); }
    }
    private hud() {
        const cx = this.cx, { W, k, real, w } = this, x0 = (W - w) / 2 + 8, ww = w - 16;
        // 上の札: 英語の言葉と、やること
        cx.save(); cx.shadowColor = 'rgba(0,0,0,.5)'; cx.shadowBlur = 14; this.rrect(x0, 8, ww, 92, 16);
        const g = cx.createLinearGradient(0, 8, 0, 100); g.addColorStop(0, 'rgba(26,21,36,.95)'); g.addColorStop(1, 'rgba(9,8,14,.93)'); cx.fillStyle = g; cx.fill(); cx.restore();
        cx.lineWidth = 1.5; cx.strokeStyle = this.fever.on ? hsl(this.fever.t * 220) : 'rgba(246,200,95,.8)'; cx.stroke();
        let sz = 34; cx.font = `900 ${sz}px ${FONT}`; while (sz > 18 && cx.measureText(this.word).width > ww - 150) { sz -= 2; cx.font = `900 ${sz}px ${FONT}`; }
        this.label(this.word, W / 2, 44, sz, '#fff', 'rgba(0,0,0,.8)', 'center', false, .1);
        this.label(this.prompt, W / 2, 80, 12.5, '#E8D9A8', 'rgba(0,0,0,.8)', 'center', true, .2);
        // 灯
        for (let i = 0; i < 3; i++) { const lx = x0 + 22 + i * 24, ly = 34, on = i < this.lives; if (on) { cx.globalCompositeOperation = 'lighter'; this.dot(lx, ly, 17, '251,146,60', .9); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; } cx.beginPath(); cx.moveTo(lx, ly - 11); cx.quadraticCurveTo(lx + 9, ly, lx, ly + 9); cx.quadraticCurveTo(lx - 9, ly, lx, ly - 11); cx.fillStyle = on ? '#FDBA74' : 'rgba(255,255,255,.13)'; cx.fill(); if (on) { cx.beginPath(); cx.arc(lx, ly + 3, 3.4, 0, 7); cx.fillStyle = '#fff'; cx.fill(); } }
        this.label(tx('灯', 'LIVES'), x0 + 46, 62, 10.5, '#A8A29E', 'rgba(0,0,0,.8)', 'center', true, .2);
        // 点
        this.shown += (this.score - this.shown) * Math.min(1, real * 7); if (Math.abs(this.score - this.shown) < 1) this.shown = this.score;
        this.label(Math.round(this.shown).toLocaleString(), x0 + ww - 14, 34, 19, '#F6C85F', 'rgba(0,0,0,.85)', 'right');
        this.label('SCORE', x0 + ww - 14, 58, 9.5, '#A8A29E', 'rgba(0,0,0,.8)', 'right');
        // 予告
        if (this.lamp > 0 && !this.fever.on && !this.over) { const lx = x0 + ww - 34, ly = 80, c = this.lamp >= 4 ? rgbHue((this.clock * .5) % 360) : LAMP_C[this.lamp]; cx.globalCompositeOperation = 'lighter'; this.dot(lx - 42, ly, 14 + Math.sin(this.clock * .012) * 3, c, 1); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; this.label(tx(LAMP_JA[this.lamp], LAMP_EN[this.lamp]), lx, ly, 11, `rgb(${c})`, 'rgba(0,0,0,.85)', 'center', true, .22); }
        // 連続の数
        this.chainPunch *= Math.exp(-9 * real); this.chainShown += (this.chain - this.chainShown) * Math.min(1, real * 10); if (Math.abs(this.chain - this.chainShown) < 1) this.chainShown = this.chain;
        if (this.chain >= 2 && !this.over) {
            const big = this.fever.on, n = Math.round(this.chainShown).toLocaleString(), base = big ? Math.min(64, 30 + Math.log10(this.chain + 1) * 7) : 30, s2 = base * k * (1 + this.chainPunch * .35);
            const cxx = big ? W / 2 : (W + w) / 2 - 14, cy = this.ay + this.h * (big ? .58 : .42), col = big ? hsl(this.fever.t * 300) : '#fff';
            this.label(n, cxx, cy, s2, col, big ? '#3b0764' : '#7C2D12', big ? 'center' : 'right');
            this.label(big ? 'COMBO' : tx('れんさ', 'CHAIN'), cxx, cy + s2 * .72, (big ? 17 : 11) * k, '#F6C85F', '#1c1917', big ? 'center' : 'right', !big);
        }
        // 帯
        if (this.banner) {
            const bn = this.banner; bn.life += real; const q = bn.life / bn.max;
            if (q >= 1) this.banner = null; else {
                const sc = q < .12 ? 2.6 - (q / .12) * 1.6 : 1 + Math.sin(q * 30) * .012, al = q > .78 ? 1 - (q - .78) / .22 : 1, by = this.ay + this.h * (bn.big ? .3 : .6), fs = (bn.big ? 66 : 32) * k;
                cx.globalAlpha = al * .6; const g2 = cx.createLinearGradient(0, 0, W, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(.5, 'rgba(0,0,0,.92)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g2; cx.fillRect(0, by - fs * .8, W, fs * 1.9);
                cx.globalAlpha = al; this.label(bn.s, W / 2, by, fs * sc, bn.big ? hsl(this.clock * .6) : bn.c, bn.big ? '#fff' : '#1c1917', 'center', /[぀-ヿ一-鿿]/.test(bn.s), bn.big ? .07 : .16);
                if (bn.sub) this.label(bn.sub, W / 2, by + fs * .78, (bn.big ? 18 : 13) * k, '#fff', '#1c1917', 'center', true); cx.globalAlpha = 1;
            }
        }
        // 終わりの札
        if (this.over && this.dim > .4) {
            const cy = this.H * .42;
            this.label(tx('おしまい', 'FINISHED'), W / 2, cy - 92 * k, 16 * k, '#E8D9A8', '#000', 'center', true);
            this.label(Math.round(this.shown).toLocaleString(), W / 2, cy - 44 * k, 54 * k, '#F6C85F', '#7C2D12');
            this.label(tx(`正解 ${this.correct} ・ 最大れんさ ${this.maxChain.toLocaleString()} ・ 確変 ${this.feverCount}回`, `Correct ${this.correct} · Best chain ${this.maxChain.toLocaleString()} · Fever x${this.feverCount}`), W / 2, cy + 14 * k, 13 * k, '#fff', '#000', 'center', true);
        }
    }
    /** 確かめ用: 描かずに早送り */
    fast(n: number) { const tiny = document.createElement('canvas').getContext('2d'); if (tiny) this.cx = tiny; for (let i = 0; i < n; i++) this.frame(this.prev + 16.7); this.cx = this.cx0; }
    bench(n = 30) { const t0 = performance.now(); for (let i = 0; i < n; i++) this.frame(this.prev + 16.7); this.cx0.getImageData(0, 0, 1, 1); return (performance.now() - t0) / n; }
}
const rgbHue = (h: number) => { const f = (n: number) => { const kk = (n + h / 30) % 12; return Math.round(255 * (.62 - .38 * Math.max(-1, Math.min(kk - 3, 9 - kk, 1)))); }; return `${f(0)},${f(8)},${f(4)}`; };

/** 1問を、場に置く形に(意味の並びは毎回まぜる) */
export const deal = (q: Q, n = 3) => { const picks = shuffle([q.choices[0], ...shuffle(q.choices.slice(1)).slice(0, n - 1)]); return { word: q.word, labels: picks, ok: picks.indexOf(q.choices[0]) }; };

/** 確変の払い出し: だんだん速く n 回。終わったら確変を閉じて次へ */
export function payout(st: Stage, n: number, pos: (i: number) => [number, number], each: (i: number, x: number, y: number) => void, done: () => void) {
    let t = 250;
    for (let i = 0; i < n; i++) { t += Math.max(60, 240 - i * 9); st.later(t, () => { if (st.over) return; const [x, y] = pos(i); each(i, x, y); st.pay(x, y); }); }
    st.later(t + 1000, () => { st.endFever(); st.later(1200, () => { if (!st.over) done(); }); });
}
/** 引っぱりの矢(手元の力の目盛り) */
export function gauge(st: Stage, x: number, y: number, p: number, r: number) {
    const c = st.cx; c.lineCap = 'round'; c.lineWidth = 6 * st.k; c.strokeStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.arc(x, y, r, Math.PI * .75, Math.PI * 2.25); c.stroke();
    c.strokeStyle = p > .92 ? '#F87171' : p > .6 ? '#F6C85F' : '#86EFAC'; c.beginPath(); c.arc(x, y, r, Math.PI * .75, Math.PI * (.75 + 1.5 * p)); c.stroke();
}
