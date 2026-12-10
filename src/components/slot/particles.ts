/** 当たりのコインと火花。筐体の上に重ねた1枚の Canvas に描く。粒が無いあいだは止まっている。 */
type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; hue: number; coin: boolean; spin: number };
export class Particles {
    private ctx: CanvasRenderingContext2D | null;
    private ps: P[] = [];
    private raf = 0;
    private last = 0;
    private scale = 1;
    constructor(private cv: HTMLCanvasElement) { this.ctx = cv.getContext('2d'); }
    /** 画面の大きさが変わったら呼ぶ。w・h は CSS の px */
    resize(w: number, h: number) { const d = Math.min(1.5, window.devicePixelRatio || 1); this.scale = d; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); }
    /** x・y は 0〜1(筐体の中の位置)。n 個の粒を出す */
    burst(x: number, y: number, n: number, o: { coin?: boolean; hue?: number; power?: number; rainbow?: boolean } = {}) {
        const W = this.cv.width, H = this.cv.height, pw = (o.power ?? 1) * W;
        for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2, v = (.25 + Math.random() * .75) * pw;
            this.ps.push({ x: x * W, y: y * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pw * .5, r: (o.coin ? 5 + Math.random() * 4 : 1.5 + Math.random() * 2.5) * this.scale, life: 0, max: .7 + Math.random() * .8, hue: o.rainbow ? Math.random() * 360 : (o.hue ?? 45) + Math.random() * 16 - 8, coin: !!o.coin, spin: Math.random() * 6 });
        }
        if (this.ps.length > 420) this.ps.splice(0, this.ps.length - 420);
        if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
    }
    private tick = (now: number) => {
        const c = this.ctx; if (!c) return;
        const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
        const W = this.cv.width, H = this.cv.height;
        c.clearRect(0, 0, W, H);
        c.globalCompositeOperation = 'lighter';
        this.ps = this.ps.filter(p => p.life < p.max && p.y < H + 20);
        for (const p of this.ps) {
            p.life += dt; p.vy += H * 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
            const k = 1 - p.life / p.max;
            if (p.coin) {
                const sq = Math.abs(Math.cos(p.spin + p.life * 14));
                c.globalCompositeOperation = 'source-over';
                c.fillStyle = `hsla(${p.hue},95%,${52 + sq * 22}%,${Math.min(1, k * 2)})`;
                c.beginPath(); c.ellipse(p.x, p.y, p.r, Math.max(1, p.r * sq), 0, 0, Math.PI * 2); c.fill();
                c.strokeStyle = `hsla(${p.hue},90%,32%,${Math.min(1, k * 2)})`; c.lineWidth = this.scale; c.stroke();
                c.globalCompositeOperation = 'lighter';
            } else {
                c.fillStyle = `hsla(${p.hue},100%,70%,${k})`;
                c.beginPath(); c.arc(p.x, p.y, p.r * (.5 + k), 0, Math.PI * 2); c.fill();
            }
        }
        c.globalCompositeOperation = 'source-over';
        if (this.ps.length) this.raf = requestAnimationFrame(this.tick); else { this.raf = 0; c.clearRect(0, 0, W, H); }
    };
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.ps = []; this.ctx?.clearRect(0, 0, this.cv.width, this.cv.height); }
}
