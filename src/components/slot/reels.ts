/**
 * リール(3本)。1枚の Canvas に描く。React には依存しない。
 *
 *   帯: 1リール 21コマ(lib/slot/strip.ts)。先に「止まっているときの帯」と「ぶれた帯」を1本ずつ絵にしておき、毎フレームはそれを貼るだけ(60fps を保つため)
 *   回転: 上から下へ一定の速さ。回りはじめに少しだけ上へ引いてから落ちる
 *   停止: 目標のコマの手前まで同じ速さで回り、最後の 1.2 コマで止まる。少し行き過ぎて戻る
 *   止まった瞬間(行き過ぎる直前)に onLand を呼ぶ。音・光・振動は呼ばれた側が同じフレームで出す
 */
import { REEL_LEN, STRIPS } from '../../lib/slot/strip';
import type { Sym } from '../../lib/slot/types';

export const SYM_SRC: Record<Exclude<Sym, 'FACE'>, string> = { '7R': '/slot/sym/7r.webp', '7G': '/slot/sym/7g.webp', BAR: '/slot/sym/bar.webp', BELL: '/slot/sym/bell.webp', CHERRY: '/slot/sym/cherry.webp', REPLAY: '/slot/sym/replay.webp' };
const SPEED = 26;          // コマ/秒(本物の台に近い速さ)
const SEG = 1.2;           // 止まるときに減速するコマ数
const CRAWL = 3.5, POW = 8; // ゆっくり吸いこまれて止まるとき(リーチの最後)のコマ数と、減速の強さ
const C1 = 1.4, C3 = 2.4;  // 行き過ぎて戻る曲線
const back = (u: number) => 1 + C3 * Math.pow(u - 1, 3) + C1 * Math.pow(u - 1, 2);
const mod = (x: number) => ((x % REEL_LEN) + REEL_LEN) % REEL_LEN;

type Reel = {
    pos: number;            // 中段にあるコマの番号(小数)。回ると減っていく
    vel: number;            // いまの速さ(コマ/秒)
    want: number;           // 目標の速さ
    mode: 'idle' | 'kick' | 'spin' | 'brake' | 'step';
    t0: number; from: number; dist: number; dur: number; landed: boolean; bounce: boolean;
    target: number;
    done: (() => void) | null;
    shake: number;
    seg: number;            // 最後に減速する区間のコマ数
    iv: number;             // いまの見かけの速さ(ぶれの濃さに使う)
};
export type Images = Record<Sym, HTMLImageElement>;
/**
 * リールの絵の差しかえ。絵柄の役(7・BAR・ベル…)はそのままで、絵だけをカードやモンスターにする。
 * 役は、枠の色と、左上の小さな元の絵柄で分かるようにする。渡さなかった絵柄は元の絵のまま(顔はいつも台の顔)
 */
/** label = コマの帯に出す文字(単語・名前)。sub = 上の画面で、そろったときに添える文字(意味など) */
export type SymArt = { src: string; kind: 'card' | 'monster'; label?: string; sub?: string };
export type ReelSkin = Partial<Record<Exclude<Sym, 'FACE'>, SymArt>>;
export type LoadedSkin = Partial<Record<Sym, { im: HTMLImageElement; src: string; kind: 'card' | 'monster'; label?: string; sub?: string }>>;
/** いま中段に止まっている絵(上の画面に大きく出すために渡す) */
export type ShownArt = { sym: Sym; src: string; kind: 'card' | 'monster'; label?: string; sub?: string; color: string };
export const loadSkin = (skin: ReelSkin): Promise<LoadedSkin> => {
    const keys = Object.keys(skin) as Exclude<Sym, 'FACE'>[];
    return Promise.all(keys.map(k => new Promise<HTMLImageElement | null>(res => { const im = new Image(); (im as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high'; im.onload = () => res(im); im.onerror = () => res(null); im.src = skin[k]!.src; }))).then(a => {
        const out: LoadedSkin = {}; keys.forEach((k, i) => { const im = a[i]; if (im) out[k] = { im, src: skin[k]!.src, kind: skin[k]!.kind, label: skin[k]!.label, sub: skin[k]!.sub }; }); return out;
    });
};
/** 役ごとの枠の色(明るい側・暗い側) */
const ROLE: Record<Sym, [string, string]> = { '7R': ['#ff6a5a', '#8f0d0d'], '7G': ['#ffe27a', '#a86a00'], BAR: ['#f1f1f6', '#3a3a48'], BELL: ['#ffd34d', '#b27600'], CHERRY: ['#ff9dba', '#b0123c'], REPLAY: ['#8fd0ff', '#0d4fb0'], FACE: ['#9be8ff', '#0d2a66'] };
type Built = { syms: Record<Sym, HTMLCanvasElement>; sharp: HTMLCanvasElement[]; blur: HTMLCanvasElement[]; skin: LoadedSkin | null };
export const loadImages = (face: string): Promise<Images> => {
    const one = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); (im as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high'; im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
    const keys = Object.keys(SYM_SRC) as Exclude<Sym, 'FACE'>[];
    return Promise.all([...keys.map(k => one(SYM_SRC[k])), one(face)]).then(a => {
        const out = {} as Images; keys.forEach((k, i) => { out[k] = a[i]; }); out.FACE = a[a.length - 1]; return out;
    });
};

export class ReelSet {
    private ctx: CanvasRenderingContext2D | null;
    private reels: Reel[] = [0, 1, 2].map(() => ({ pos: 0, vel: 0, want: 0, mode: 'idle' as const, t0: 0, from: 0, dist: 0, dur: 0, landed: false, bounce: true, target: 0, done: null, shake: 0, seg: SEG, iv: 0 }));
    private sharp: HTMLCanvasElement[] = [];
    private blur: HTMLCanvasElement[] = [];
    private syms: Record<Sym, HTMLCanvasElement>[] = [];   // リールごと(差しかえの途中は、リールによって絵がちがう)
    private skin: LoadedSkin | null = null;
    private next: Built | null = null;   // 次の絵。リールが速く回っているあいだに、1本ずつ入れかえる
    private swapped = [false, false, false];
    private skins: (LoadedSkin | null)[] = [null, null, null];   // リールごとに、いま帯に描いてある絵の名簿
    private raf = 0; private last = 0;
    private rw = 0; private gap = 0; private cell = 0; private dpr = 1;
    private glow: { sym: Sym | null; t: number; rows: number[] } = { sym: null, t: 0, rows: [1, 1, 1] };
    /** 止まった瞬間(リールの番号)。音・光・振動を同じフレームで出すために使う */
    onLand: (i: number) => void = () => { /* 呼ぶ側が入れる */ };
    /** 性能を見るための数: 直近のフレームの間隔(ms) */
    frames: number[] = [];

    constructor(private cv: HTMLCanvasElement, private images: Images) { this.ctx = cv.getContext('2d', { alpha: false }); }

    /** 大きさを決めて、帯を絵にする。w・h は CSS の px(窓 = 3コマ分の高さ) */
    layout(w: number, h: number, start: [number, number, number]) {
        if (w < 12 || h < 12) return;   // 隠れているあいだ(大きさ 0)は絵を作らない
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
        if (this.sharp.length && this.cv.width === cw && this.cv.height === ch) return;   // 大きさが変わっていなければ、帯を作り直さない
        this.dpr = dpr; this.cv.width = cw; this.cv.height = ch;
        this.cell = this.cv.height / 3; this.gap = Math.round(this.cv.width * .018); this.rw = (this.cv.width - this.gap * 2) / 3;
        const built = this.build(); this.syms = [built.syms, built.syms, built.syms]; this.sharp = built.sharp; this.blur = built.blur; this.next = null; this.skins = [built.skin, built.skin, built.skin];
        start.forEach((s, i) => { if (this.reels[i].mode === 'idle') this.reels[i].pos = s; });
        this.draw();
    }

    /** 絵柄と帯を絵にする(いまの大きさ・いまの差しかえで) */
    private build(): Built {
        const S = Math.round(Math.min(this.rw, this.cell * 1.18));
        // 絵柄を1つずつ、決まった大きさの絵にしておく
        const syms = {} as Record<Sym, HTMLCanvasElement>;
        (Object.keys(this.images) as Sym[]).forEach(k => {
            const art = this.skin?.[k];
            if (art && k !== 'FACE') { syms[k] = this.tile(k, art); return; }
            const c = document.createElement('canvas'); c.width = S; c.height = S; const x = c.getContext('2d'); if (!x) return;
            const im = this.images[k];
            if (k === 'FACE') {
                // 顔: 青い玉に金の輪。中に相棒
                const r = S * .46, cx = S / 2, cy = S / 2;
                const g = x.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r); g.addColorStop(0, '#9be8ff'); g.addColorStop(.55, '#2a7bd6'); g.addColorStop(1, '#0d2a66');
                x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
                x.save(); x.beginPath(); x.arc(cx, cy, r * .93, 0, Math.PI * 2); x.clip();
                const k2 = Math.min((r * 1.9) / im.width, (r * 1.9) / im.height); x.drawImage(im, cx - im.width * k2 / 2, cy - im.height * k2 / 2 + r * .04, im.width * k2, im.height * k2); x.restore();
                const ring = x.createLinearGradient(0, cy - r, 0, cy + r); ring.addColorStop(0, '#fff3b0'); ring.addColorStop(.35, '#f0b429'); ring.addColorStop(.6, '#fff0a0'); ring.addColorStop(1, '#a86a00');
                x.strokeStyle = ring; x.lineWidth = S * .06; x.beginPath(); x.arc(cx, cy, r - S * .03, 0, Math.PI * 2); x.stroke();
                x.strokeStyle = 'rgba(60,30,0,.7)'; x.lineWidth = S * .012; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
            } else {
                const m = k === 'BAR' ? .98 : .9, k2 = Math.min((S * m) / im.width, (S * m) / im.height);
                x.drawImage(im, (S - im.width * k2) / 2, (S - im.height * k2) / 2, im.width * k2, im.height * k2);
            }
            syms[k] = c;
        });
        const H = Math.round(this.cell * REEL_LEN);
        const sharp: HTMLCanvasElement[] = [], blur: HTMLCanvasElement[] = [];
        for (let r = 0; r < 3; r++) {
            const c = document.createElement('canvas'); c.width = Math.round(this.rw); c.height = H; const x = c.getContext('2d'); if (!x) continue;
            // 帯の地: 少しだけ黄みのある白。左右のふちは影
            const g = x.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, '#cfc8b8'); g.addColorStop(.07, '#f6f1e6'); g.addColorStop(.5, '#fffdf7'); g.addColorStop(.93, '#f6f1e6'); g.addColorStop(1, '#cfc8b8');
            x.fillStyle = g; x.fillRect(0, 0, c.width, H);
            for (let i = 0; i < REEL_LEN; i++) {
                const s = syms[STRIPS[r][i]]; if (!s) continue;
                x.drawImage(s, (c.width - s.width) / 2, i * this.cell + (this.cell - s.height) / 2);
            }
            sharp.push(c);
            // ぶれた帯: 縦にずらして何度も重ねる
            // ぶれて見えるあいだは細かい絵が要らないので、小さく縮めた帯の上で重ねる(元の大きさで重ねると、古いスマホで1秒以上止まる)
            const bw = Math.max(8, Math.round(c.width / 2)), bh = Math.max(8, Math.round(H / 4));
            const sm = document.createElement('canvas'); sm.width = bw; sm.height = bh; sm.getContext('2d')?.drawImage(c, 0, 0, bw, bh);
            const b = document.createElement('canvas'); b.width = bw; b.height = bh; const y = b.getContext('2d'); if (!y) continue;
            y.fillStyle = '#fbf7ee'; y.fillRect(0, 0, bw, bh);
            const taps = 16, span = this.cell * 1.5 * (bh / H);
            y.globalAlpha = 1 / taps * 1.9;
            for (let t = 0; t < taps; t++) { const off = (t / (taps - 1) - .5) * span; for (const w2 of [-bh, 0, bh]) y.drawImage(sm, 0, off + w2); }
            y.globalAlpha = 1;
            blur.push(b);
        }
        return { syms, sharp, blur, skin: this.skin };
    }
    /**
     * カード・モンスターの1コマ。見やすさを先に取る:
     *   絵の上には何も重ねない(役の印も文字も、下の帯にまとめる)
     *   カードは角の丸い絵 + 役の色の枠。モンスターは白いリールの上にそのまま大きく(元の絵柄と同じ見え方)
     *   下の帯は役の色のベタ。左に元の絵柄、右に単語(名前)を白い太字で
     */
    private tile(k: Sym, art: NonNullable<LoadedSkin[Sym]>): HTMLCanvasElement {
        const w = Math.max(8, Math.round(this.rw * .96)), h = Math.max(8, Math.round(this.cell * .97));
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (!x) return c;
        const [hi, lo] = ROLE[k], im = art.im;
        const ph = h * .3, py = h - ph - h * .02, lw = Math.max(2, h * .05);
        const rr = (x0: number, y0: number, x1: number, y1: number, r: number) => { x.beginPath(); x.moveTo(x0 + r, y0); x.arcTo(x1, y0, x1, y1, r); x.arcTo(x1, y1, x0, y1, r); x.arcTo(x0, y1, x0, y0, r); x.arcTo(x0, y0, x1, y0, r); x.closePath(); };
        if (art.kind === 'card') {
            // 絵: 帯の下に少しもぐらせる。縦は上寄り(主役は上にいることが多い)
            const ax0 = lw * .5, ay0 = h * .03 + lw * .5, ax1 = w - lw * .5, ay1 = py + ph * .55, r = h * .1;
            x.save(); rr(ax0, ay0, ax1, ay1, r); x.clip();
            const aw = ax1 - ax0, ah = ay1 - ay0, k2 = Math.max(aw / im.width, ah / im.height), dw = im.width * k2, dh = im.height * k2;
            x.drawImage(im, ax0 + (aw - dw) / 2, ay0 - (dh - ah) * .2, dw, dh);
            x.restore();
            rr(ax0, ay0, ax1, ay1, r); x.strokeStyle = lo; x.lineWidth = lw; x.stroke();
            rr(ax0, ay0, ax1, ay1, r); x.strokeStyle = hi; x.lineWidth = lw * .5; x.stroke();
        } else {
            // モンスター: 白いリールの上にそのまま。うしろに役の色をうっすら
            const cx = w / 2, cy = art.label ? (py + ph * .4) / 2 + h * .02 : h / 2;
            const g = x.createRadialGradient(cx, cy, 0, cx, cy, w * .46); g.addColorStop(0, hi + 'aa'); g.addColorStop(.6, hi + '44'); g.addColorStop(1, hi + '00');
            x.fillStyle = g; x.fillRect(0, 0, w, h);
            // 文字の帯が無いときは、コマの中に余白を残して収める(上下の段が窓のふちで切れて見えていた。2026-12-11)
            const mh = art.label ? py + ph * .5 : h * .9, k2 = Math.min((w * (art.label ? .94 : .8)) / im.width, (art.label ? mh : h * .82) / im.height), dw = im.width * k2, dh = im.height * k2;
            x.drawImage(im, (w - dw) / 2, mh - dh + h * .01, dw, dh);
        }
        // 下の帯(文字が無ければ帯は出さず、役の印だけを左下に置く)
        const bx0 = w * .015, bx1 = w * .985, r = ph / 2;
        if (art.label) {
        const g = x.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, lo); g.addColorStop(1, '#17111f');
        x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = h * .05; x.shadowOffsetY = h * .015;
        rr(bx0, py, bx1, py + ph, r); x.fillStyle = g; x.fill();
        x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0;
        rr(bx0, py, bx1, py + ph, r); x.strokeStyle = hi; x.lineWidth = Math.max(1.5, h * .028); x.stroke();
        }
        // 左の丸に元の絵柄(何の役か)
        const b = this.images[k], bd = ph * (art.label ? 1.3 : 1.05), bcx = bx0 + bd * .5 + (art.label ? 0 : w * .02), bcy = art.label ? py + ph / 2 : h - bd / 2 - h * .06;
        x.beginPath(); x.arc(bcx, bcy, bd / 2, 0, Math.PI * 2); x.fillStyle = '#fffdf7'; x.fill(); x.strokeStyle = lo; x.lineWidth = Math.max(1.5, h * .03); x.stroke();
        const k3 = Math.min((bd * .8) / b.width, (bd * .8) / b.height); x.drawImage(b, bcx - b.width * k3 / 2, bcy - b.height * k3 / 2, b.width * k3, b.height * k3);
        // 単語(名前)
        if (art.label) {
            const tx0 = bx0 + bd + h * .02, tx1 = bx1 - ph * .3, max = tx1 - tx0;
            let fs = ph * .66; const font = (n: number) => `800 ${n}px "Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP","Meiryo",sans-serif`;
            x.font = font(fs); const tw = x.measureText(art.label).width;
            if (tw > max) { fs = Math.max(ph * .4, fs * max / tw); x.font = font(fs); }
            x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
            x.fillText(art.label, (tx0 + tx1) / 2, py + ph / 2 + fs * .04, max);
        }
        return c;
    }
    /**
     * 絵を差しかえる。'now' = いますぐ(台を出した直後)。'spin' = 次に回したとき、ぶれて見えないあいだに1本ずつ入れかえる。
     * 帯を絵にするのは少し重いので、止まっているときに呼ぶ
     */
    setSkin(skin: LoadedSkin | null, when: 'now' | 'spin' = 'spin') {
        this.skin = skin; if (!this.rw) return;
        const built = this.build();
        if (when === 'now') { this.syms = [built.syms, built.syms, built.syms]; this.sharp = built.sharp; this.blur = built.blur; this.next = null; this.skins = [built.skin, built.skin, built.skin]; this.draw(); }
        else { this.next = built; this.swapped = [false, false, false]; }
    }

    /** リール i の中段に止まる(止まった)絵。差しかえていない絵柄なら null */
    artAt(i: number): ShownArt | null {
        const r = this.reels[i], sym = STRIPS[i][mod(Math.round(r.mode === 'idle' ? r.pos : r.target))], a = this.skins[i]?.[sym];
        return a ? { sym, src: a.src, kind: a.kind, label: a.label, sub: a.sub, color: ROLE[sym][0] } : null;
    }
    /** 回っているリールの数 */
    spinning() { return this.reels.filter(r => r.mode !== 'idle').length; }
    busy(i: number) { return this.reels[i].mode !== 'idle'; }
    private kick() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }

    /** 回しはじめる。slow = ゆっくり(フリーズ明けなど) */
    start(i: number, speed = SPEED) {
        const r = this.reels[i];
        r.mode = 'kick'; r.t0 = performance.now(); r.from = r.pos; r.want = speed; r.vel = 0; r.done = null; this.glow.sym = null;
        this.kick();
    }
    /** 回っているリールの速さを変える(リーチでゆっくりに、など) */
    speed(i: number, v: number) { this.reels[i].want = v; }
    /**
     * target のコマを中段に止める。止まった瞬間に onLand、戻りきったら約束が終わる。
     * crawl = 行き過ぎずに、ゆっくり吸いこまれる(スーパーリーチの最後)。minAhead = 少なくとも何コマ先で止めるか
     */
    stop(i: number, target: number, o: { crawl?: boolean; minAhead?: number } = {}): Promise<void> {
        const r = this.reels[i];
        if (r.mode === 'idle') { r.pos = target; this.draw(); return Promise.resolve(); }
        return new Promise(res => {
            const v = Math.max(3, r.vel || r.want);
            let d = mod(r.pos - target);
            const seg = o.crawl ? CRAWL : SEG, min = o.minAhead ?? seg + .6;
            while (d < min) d += REEL_LEN;
            r.seg = seg;
            r.mode = 'brake'; r.target = target; r.from = r.pos; r.dist = d; r.t0 = performance.now(); r.landed = false; r.bounce = !o.crawl;
            // 手前までは同じ速さ。最後の SEG コマは、入りの速さがつながるように時間を決める
            const cruise = (d - seg) / v, tail = o.crawl ? (POW * seg) / v : ((3 * C3 - 2 * C1) * seg) / v;
            r.dur = cruise * 1000; r.vel = v; r.want = tail * 1000; // want を、最後の区間の長さ(ms)の入れ物に使う
            r.done = res;
            this.kick();
        });
    }
    /** 止まっているリールを delta コマだけ動かす(復活: 1コマすべってそろう) */
    step(i: number, target: number, ms: number): Promise<void> {
        const r = this.reels[i];
        return new Promise(res => {
            let d = mod(r.pos - target); if (d > REEL_LEN / 2) d -= REEL_LEN;
            r.mode = 'step'; r.from = r.pos; r.dist = d; r.target = target; r.t0 = performance.now(); r.dur = ms; r.landed = false; r.done = res;
            this.kick();
        });
    }
    /** ガタッと揺らす(擬似連) */
    jolt(i: number, amount = 1) { this.reels[i].shake = amount; this.kick(); }
    /** 止まった形をそのまま出す */
    set(stops: [number, number, number]) { stops.forEach((s, i) => { const r = this.reels[i]; r.pos = s; r.mode = 'idle'; r.vel = 0; const d = r.done; r.done = null; d?.(); }); this.draw(); }
    /** いますぐ全部止める(次のゲームを急いで始めるとき) */
    finish() { this.reels.forEach(r => { if (r.mode === 'brake' || r.mode === 'step') { r.pos = r.target; r.mode = 'idle'; r.vel = 0; const d = r.done; r.done = null; d?.(); } }); this.draw(); }
    /** そろった絵柄を光らせる。rows = リールごとの段(0 上・1 中・2 下)。null で消す */
    flash(sym: Sym | null, rows: number[] = [1, 1, 1]) { this.glow = { sym, t: performance.now(), rows }; if (sym) this.kick(); else this.draw(); }
    positions(): [number, number, number] { return [mod(Math.round(this.reels[0].pos)), mod(Math.round(this.reels[1].pos)), mod(Math.round(this.reels[2].pos))]; }

    private tick = (now: number) => {
        const dt = Math.min(.05, (now - this.last) / 1000);
        if (this.frames.length < 600) this.frames.push(now - this.last);
        this.last = now;
        let alive = false;
        this.reels.forEach((r, i) => {
            if (r.shake > 0) { r.shake = Math.max(0, r.shake - dt * 5); alive = true; }
            if (r.mode === 'idle') { r.iv = 0; return; }
            alive = true;
            const t = now - r.t0, was = r.pos;
            if (r.mode === 'kick') {
                // 少し上へ引いてから落ちる
                const u = Math.min(1, t / 110);
                r.pos = r.from + Math.sin(u * Math.PI) * .16 + (u >= 1 ? 0 : 0);
                if (u >= 1) { r.mode = 'spin'; r.pos = r.from; r.vel = r.want * .35; }
            } else if (r.mode === 'spin') {
                r.vel += (r.want - r.vel) * Math.min(1, dt * 9);
                r.pos = mod(r.pos - r.vel * dt);
            } else if (r.mode === 'brake') {
                const tail = r.want;
                if (t < r.dur) r.pos = r.from - r.vel * (t / 1000);
                else {
                    const u = Math.min(1, (t - r.dur) / tail), base = r.from - (r.dist - r.seg);
                    const f = r.bounce ? back(u) : 1 - Math.pow(1 - u, POW);
                    r.pos = base - r.seg * f;
                    if (!r.landed && f >= (r.bounce ? .999 : .992)) { r.landed = true; this.onLand(i); }
                    if (u >= 1) { r.pos = r.target; r.mode = 'idle'; r.vel = 0; const d = r.done; r.done = null; d?.(); }
                }
            } else if (r.mode === 'step') {
                const u = Math.min(1, t / r.dur), f = back(u);
                r.pos = r.from - r.dist * f;
                if (!r.landed && f >= .999) { r.landed = true; this.onLand(i); }
                if (u >= 1) { r.pos = r.target; r.mode = 'idle'; const d = r.done; r.done = null; d?.(); }
            }
            if (dt > 0) r.iv = Math.abs(was - r.pos) > REEL_LEN / 2 ? r.iv : Math.abs(was - r.pos) / dt;
            // 次の絵が用意できていたら、ぶれきっているあいだに入れかえる(入れかわる瞬間は見えない)
            const n = this.next;
            if (n && !this.swapped[i] && r.iv >= 20.5) {
                this.sharp[i] = n.sharp[i]; this.blur[i] = n.blur[i]; this.syms[i] = n.syms; this.skins[i] = n.skin; this.swapped[i] = true;
                if (this.swapped.every(Boolean)) this.next = null;
            }
        });
        if (this.glow.sym) alive = true;
        this.draw(now);
        this.raf = alive ? requestAnimationFrame(this.tick) : 0;
    };

    private draw(now = performance.now()) {
        const c = this.ctx; if (!c || !this.sharp.length) return;
        const W = this.cv.width, H = this.cv.height, cell = this.cell, SH = cell * REEL_LEN;
        c.fillStyle = '#14100c'; c.fillRect(0, 0, W, H);
        this.reels.forEach((r, i) => {
            const x = Math.round(i * (this.rw + this.gap));
            const sx = r.shake > 0 ? Math.sin(now / 14) * r.shake * 3 * this.dpr : 0;
            // 窓の上端が、帯のどこに当たるか
            const sy = (((r.pos - 1) * cell) % SH + SH) % SH;
            const b = r.mode === 'idle' ? 0 : Math.min(1, Math.max(0, (r.iv - 7) / 13));
            const put = (img: HTMLCanvasElement) => {
                const h1 = Math.min(H, SH - sy), k = img.height / SH;   // ぶれた帯は縮めてあるので、切り出す場所も同じ比で縮める
                c.drawImage(img, 0, sy * k, img.width, h1 * k, x + sx, 0, this.rw, h1);
                if (h1 < H) c.drawImage(img, 0, 0, img.width, (H - h1) * k, x + sx, h1, this.rw, H - h1);
            };
            if (b < .98) put(this.sharp[i]);
            if (b > .02) { c.globalAlpha = b; put(this.blur[i]); c.globalAlpha = 1; }
        });
        // そろった絵柄を光らせる(止まっているときだけ)
        const g = this.glow;
        if (g.sym && this.spinning() === 0) {
            const t = (now - g.t) / 1000, pulse = .5 + .5 * Math.sin(t * 9);
            this.reels.forEach((r, i) => {
                const row = g.rows[i]; if (row < 0) return;
                const x = i * (this.rw + this.gap), y = row * cell;
                // ほかの段を少し暗くして、そろった段を浮かせる
                c.fillStyle = 'rgba(10,6,2,.42)';
                for (let k = 0; k < 3; k++) if (k !== row) c.fillRect(x, k * cell, this.rw, cell);
                const s = this.syms[i]?.[STRIPS[i][mod(Math.round(r.pos) + row - 1)]];
                if (s) {
                    const k2 = 1 + .09 * pulse, w = s.width * k2, h2 = s.height * k2;
                    c.fillStyle = `rgba(255,${200 + 40 * pulse},${90 + 80 * pulse},${.35 + .3 * pulse})`; c.fillRect(x, y, this.rw, cell);
                    c.drawImage(s, x + (this.rw - w) / 2, y + (cell - h2) / 2, w, h2);
                }
            });
        }
    }
    destroy() { cancelAnimationFrame(this.raf); this.raf = 0; this.reels.forEach(r => { const d = r.done; r.done = null; d?.(); }); }
}
