'use client';
/**
 * 第2部5つめの話「海は、静かですか」(ガランドン)の景色。場面ごとに描きおろした絵(public/duel/garan、作り方は scripts/duel-garan-art.mjs)に、
 * 灯り・雨・波・泡・花びらを その場で重ねて動かす。どの行にも かならず景色がある(字だけの黒い画面にしない)。
 * 胸の扉の寄り(close)は 閉じた絵と開いた絵の2枚から組み、扉を開け閉め(open 0〜1)する。
 */
import { useEffect, useRef } from 'react';

export type Scene = 'back' | 'shut' | 'harbor' | 'room' | 'out' | 'close' | 'girl' | 'nap' | 'seabed' | 'salvage' | 'sink' | 'give' | 'doors' | 'storm' | 'lull' | 'tap' | 'tapback' | 'hand' | 'light' | 'alley' | 'fever' | 'paper1' | 'paper2' | 'clock' | 'gather' | 'king';
/** open = 扉の開き / talk = 胸の声が話している / side = 前に人が立っている(景色の主役を脇へ寄せる) / trial = 上だけに寄せて見せる / burst = 開いた瞬間の光 */
export type View = { open: number; talk?: boolean; side?: boolean; trial?: boolean; burst?: boolean };

const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif';
const TAU = Math.PI * 2;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const ez = (v: number) => { const t = cl(v); return t * t * (3 - 2 * t); };
const R = Array.from({ length: 400 }, (_, i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); });

const IMG: Record<string, HTMLImageElement> = {};
const img = (src: string) => { if (!IMG[src]) { const i = new Image(); i.src = src; IMG[src] = i; } return IMG[src]; };
const isUp = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
export const ARMOR = '/monster/m156.webp', ISARI = '/duel/koe/c03.webp';
/** 場面の絵。同じ絵を使う場面は、動かし方だけを変える */
const FILE: Partial<Record<Scene, string>> = { close: 'shut', tapback: 'tap', paper1: 'desk', paper2: 'desk' };
const pic = (s: Scene) => img(`/duel/garan/${FILE[s] || s}.webp`);
const OPEN: Scene[] = ['harbor', 'room', 'lull', 'out', 'close', 'girl', 'seabed', 'salvage', 'sink', 'give', 'doors', 'storm', 'back', 'tap', 'hand', 'light', 'nap'], AFTER: Scene[] = ['girl', 'fever', 'alley', 'paper1', 'clock', 'gather', 'king'];
/** 先に読んでおく。話の順に */
export const warmScene = (after: boolean) => { img(ARMOR); for (const s of after ? AFTER : OPEN) pic(s); };
export const FIRST = '/duel/garan/harbor.webp';

const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, x: c.getContext('2d')! }; };
// ── 胸の扉 ── 閉じた絵(shut)の扉を左右に切り離し、奥に 開いた絵(girl)をのぞかせる。数は絵の中の場所
const HL = 751, HR = 947, MID = 849, TOP = 286, BOT = 682, LEAF = 98, CY = 490;
const arch = (x: CanvasRenderingContext2D) => { x.beginPath(); x.moveTo(HL, BOT); x.lineTo(HL, 412); x.quadraticCurveTo(HL + 6, 338, MID, TOP); x.quadraticCurveTo(HR - 6, 338, HR, 412); x.lineTo(HR, BOT); x.closePath(); };
let leaves: HTMLCanvasElement[] | null = null;
const cutLeaves = () => leaves ||= [HL, MID].map(l => { const g = sheet(LEAF, BOT - TOP); g.x.translate(-l, -TOP); arch(g.x); g.x.clip(); g.x.drawImage(pic('shut'), 0, 0, 1536, 1024); return g.c; });
/** 前の場面の最後の1枚。次の場面へ とけるように移る */
let ghost: HTMLCanvasElement | null = null;

export default function GaranScene({ sc, v }: { sc: Scene; v: View }) {
    const cv = useRef<HTMLCanvasElement | null>(null), now = useRef(v); now.current = v;
    useEffect(() => {
        const c = cv.current, x = c?.getContext('2d'); if (!c || !x) return;
        let raf = 0, W = 0, H = 0, K = 1, last = performance.now(), t0 = last, up = 0, op = now.current.open, side = now.current.side ? 1 : 0, voice = 0, burst = 0; const before = ghost, im = pic(sc);
        const fit = () => { const d = Math.min(1.5, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; K = Math.max(.75, Math.min(1.9, W / 390, H / 700)); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; fit(); window.addEventListener('resize', fit);

        // ── 絵 ── 画面いっぱいに置く。at(u, v) は 絵の中の場所(0〜1)が 画面のどこに来るか
        let S0 = 1, X0 = 0, Y0 = 0; const at = (u: number, w: number): [number, number] => [X0 + u * 1536 * S0, Y0 + w * 1024 * S0];
        const paint = (z = 1, fx = .5, fy = .3, dx = 0, dy = 0) => {
            S0 = Math.max(W / 1536, H / 1024) * z * 1.012; const w = 1536 * S0, h = 1024 * S0;
            X0 = Math.min(0, Math.max(W - w, W / 2 - (fx + side * .075) * w)) + dx; Y0 = Math.min(0, Math.max(H - h, -(h - H) * fy)) + dy; x.drawImage(im, X0, Y0, w, h);
        };
        /** ゆっくり寄る。s 秒かけて a から b へ */
        const push = (t: number, a: number, b: number, s = 14) => a + (b - a) * (1 - Math.exp(-t / s * 2.2));
        const add = (f: () => void) => { x.save(); x.globalCompositeOperation = 'lighter'; f(); x.restore(); };
        const glow = (px: number, py: number, r: number, col: string, a = 1) => { if (a <= .004 || r <= 0) return; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); };
        /** 絵の中の灯りを、息をするように ゆらす。r は 絵の幅に対する大きさ */
        const lamp = (t: number, u: number, w: number, r: number, a: number, col = '255,180,96', sp = 1) => { const [px, py] = at(u, w), n = .72 + .16 * Math.sin(t * 2.3 * sp + u * 40) + .12 * Math.sin(t * 7.1 * sp + w * 30); add(() => glow(px, py, r * 1536 * S0, col, a * n)); };
        /** 水面。絵のその高さだけを、横に細かくゆらす。下ほど大きい */
        const water = (t: number, w0: number, w1: number, am: number, sp = 1) => { const [, y0] = at(0, w0), [, y1] = at(0, w1), st = 3; x.save(); for (let y = Math.max(0, y0); y < Math.min(H, y1); y += st) { const q = (y - y0) / (y1 - y0), o = (Math.sin(y * .21 / S0 - t * 2.1 * sp) + Math.sin(y * .083 / S0 + t * 1.3 * sp) * .7) * am * K * q; if (Math.abs(o) > .15) x.drawImage(im, 0, (y - Y0) / S0, 1536, st / S0, X0 + o, y, 1536 * S0, st + .6); } x.restore(); };
        /** 絵そのものを光らせる(稲光) */
        const flare = (a: number) => { if (a <= .01) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(im, X0, Y0, 1536 * S0, 1024 * S0); x.restore(); };
        const flash = (t: number) => { const u = (t + .1) % 5.6; return u < .5 ? 0 : u < .6 ? 1 : u < .68 ? .15 : u < .82 ? .8 : u < 1.5 ? (1.5 - u) * .9 : 0; };
        const rain = (t: number, a: number, n = 150, lean = 7) => { for (const k of [0, 1]) { x.strokeStyle = `rgba(200,216,255,${a * (k ? 1 : .5)})`; x.lineWidth = k ? 1.3 : .8; x.beginPath(); for (let i = k * 60; i < (k ? n : 60); i++) { const py = (R[i] * H + t * (k ? 1250 : 800) * (1 + R[i + 50] * .4)) % (H + 40) - 20, px = (R[i + 120] * W * 1.3 - py * lean / 26 + W * 2) % (W * 1.3) - W * .1; x.moveTo(px, py); x.lineTo(px - lean * (k + .6), py + 26 * (k + .6)); } x.stroke(); } };
        /** 波しぶき。絵の中の (u, w) から上がる */
        const spray = (t: number, u: number, w: number, k: number, every = 3.2) => { const a = (t % every) / every * 2.1; if (a > 1.15) return; const [bx, by] = at(u, w); x.fillStyle = '#E4EDFF'; for (let i = 0; i < 90; i++) { const vx = (R[i] - .5) * 250 * K * k, vy = (120 + R[i + 40] * 330) * K * k, e = by - vy * a + 300 * K * a * a; if (e > by + 20) continue; x.globalAlpha = cl(a * 6) * cl(1.15 - a) * .75; const z = (.8 + R[i + 80] * 2.2) * K; x.fillRect(bx + vx * a, e, z, z); } x.globalAlpha = 1; };
        const petals = (t: number, n = 14, y1 = H * .8) => { for (let i = 0; i < n; i++) { const a = (t / (7 + R[i] * 5) + R[i + 30]) % 1, px = W * R[i + 60] + Math.sin(t * .8 + i) * 26 - a * 40, py = a * y1, z = (.8 + R[i + 77]) * K; x.save(); x.globalAlpha = Math.sin(a * 3.14) * .9; x.translate(px, py); x.rotate(t * .9 + i); x.scale(z, z * (.3 + .6 * Math.abs(Math.sin(t * 1.3 + i)))); const g = x.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#6E1B30'); g.addColorStop(1, '#D8596E'); x.fillStyle = g; x.beginPath(); x.moveTo(-5, 0); x.quadraticCurveTo(-1, -5, 5, -1); x.quadraticCurveTo(2, 5, -5, 0); x.fill(); x.restore(); } };
        /** 光の粒 */
        const motes = (t: number, n: number, col: string, a: number, up1 = 1, y1 = H * .8) => add(() => { for (let i = 0; i < n; i++) { const q = (t / (6 + R[i] * 7) + R[i + 90]) % 1, px = W * R[i + 55] + Math.sin(t * .7 + i * 2) * 14, py = y1 * (up1 > 0 ? 1 - q : q); glow(px, py, (2 + R[i + 12] * 5) * K, col, Math.sin(q * 3.14) * a * (.4 + .6 * R[i + 33])); } });
        const bubbles = (t: number, u: number, w: number, n: number, rise: number) => { const [px, py] = at(u, w); x.strokeStyle = 'rgba(214,240,255,.8)'; for (let i = 0; i < n; i++) { const a = (t / (3 + R[i + 9] * 3) + R[i + 70]) % 1; x.globalAlpha = Math.sin(a * 3.14) * .6; x.lineWidth = 1; x.beginPath(); x.arc(px + Math.sin(t * 2 + i * 2) * 7 + (R[i + 20] - .5) * 90 * K * (.4 + a), py - a * rise * H, (1 + R[i + 44] * 3.4) * K, 0, TAU); x.stroke(); } x.globalAlpha = 1; };
        const shafts = (t: number, u: number, a: number, col = '170,235,250') => add(() => { const [cx] = at(u, 0); for (let i = 0; i < 6; i++) { const p = cx + (i - 2.5) * 62 * K + Math.sin(t * .35 + i * 1.7) * 24 * K, g = x.createLinearGradient(0, 0, 0, H * .7); g.addColorStop(0, `rgba(${col},${a * (.5 + .5 * Math.sin(t * .8 + i * 2.1))})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(p, -5); x.lineTo(p + 22 * K, -5); x.lineTo(p + (i - 1.5) * 34 * K + 60 * K, H * .7); x.lineTo(p + (i - 2.5) * 34 * K - 20 * K, H * .7); x.fill(); } });
        const mist = (t: number, w: number, a: number, col = '150,170,205') => { const [, y] = at(0, w); for (let i = 0; i < 7; i++) { const r = (130 + R[i] * 120) * K, px = ((R[i + 5] * (W + r * 2) + t * (7 + i * 2.2)) % (W + r * 2)) - r; x.save(); x.translate(px, y + (R[i + 15] - .5) * 40 * K); x.scale(1, .22); glow(0, 0, r, col, a * (.6 + .4 * Math.sin(t * .4 + i))); x.restore(); } };
        const ring = (px: number, py: number, a: number, r: number, col: string) => { if (a <= 0 || a >= 1) return; x.save(); x.globalCompositeOperation = 'lighter'; const e = 1 - (1 - a) ** 2, g = x.createRadialGradient(px, py, 0, px, py, e * r); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.45, `rgba(${col},${(1 - a) ** 2 * .05})`); g.addColorStop(.8, `rgba(${col},${(1 - a) ** 2 * .26})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, e * r, 0, TAU); x.fill(); x.restore(); };
        /** コン、コン のたびに ふるえる量 */
        const hit = (k: number) => k > 0 && k < .24 ? Math.sin(k * 58) * (1 - k / .24) : 0;
        const rays = (t: number, px: number, py: number, k: number) => { if (!now.current.burst) return; const b = ez(burst / .5) * (.34 + .66 * (1 - ez((burst - 1.4) / 3))) * k, L = Math.max(W, H) * .9; add(() => {
            x.save(); x.translate(px, py); for (let i = 0; i < 26; i++) { const th = i / 26 * TAU + t * .05 + R[i] * .2, wd = .03 + R[i + 9] * .05, g = x.createRadialGradient(0, 0, 60 * K, 0, 0, L * (.5 + R[i + 21] * .5)); g.addColorStop(0, 'rgba(255,214,160,0)'); g.addColorStop(.22, `rgba(255,214,160,${.15 * b})`); g.addColorStop(1, 'rgba(255,170,110,0)'); x.fillStyle = g; for (const q of [1, .55]) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, L, th - wd * q, th + wd * q); x.fill(); } } x.restore();
            glow(px, py, L, '255,226,180', Math.max(0, .85 - burst * .8) * k);
        }); };
        /** 胸の扉。絵はもう置いてある(S0, X0, Y0) */
        const chest = (open: number) => {
            const gi = pic('girl'); if (!isUp(gi)) return; const lv = cutLeaves(), th = cl(open) * 1.5, w = Math.cos(th), near = Math.sin(th), full = ez((open - .8) / .2);
            x.save(); x.translate(X0, Y0); x.scale(S0, S0);
            if (open > .01) {
                // 奥。開ききるまでは、まぶしくて よく見えない
                x.save(); arch(x); x.clip(); x.drawImage(gi, 0, 0, 1536, 1024); const a = 1 - full, g = x.createRadialGradient(MID, 520, 20, MID, 520, 210); g.addColorStop(0, `rgba(255,232,186,${a * .9})`); g.addColorStop(.36, `rgba(255,214,150,${a * .72})`); g.addColorStop(.62, `rgba(214,120,48,${a * .2})`); g.addColorStop(1, `rgba(70,24,14,${a * .5})`); x.fillStyle = g; x.fillRect(HL, TOP, HR - HL, BOT - TOP); x.restore();
                for (const s of [0, 1]) {
                    const hx = s ? HR : HL, dir = s ? -1 : 1, N = 16; // 手前に来る外のふちほど、大きく見える
                    for (let i = 0; i < N; i++) { const u = i / N, a0 = hx + dir * LEAF * w * u, a1 = hx + dir * LEAF * w * (u + 1 / N), z = 1 + near * .13 * u, h = (BOT - TOP) * z; x.drawImage(lv[s], s ? LEAF * (1 - u - 1 / N) : LEAF * u, 0, LEAF / N, BOT - TOP, Math.min(a0, a1) - .3, CY - (CY - TOP) * z, Math.abs(a1 - a0) + .9, h); }
                    const ex = hx + dir * LEAF * w, g2 = x.createLinearGradient(hx, 0, ex, 0); g2.addColorStop(0, `rgba(10,5,14,${near * .5})`); g2.addColorStop(1, 'rgba(10,5,14,0)'); x.save(); arch(x); x.clip(); x.fillStyle = g2; x.fillRect(Math.min(hx, ex), TOP, LEAF * w, BOT - TOP); x.restore();
                    x.fillStyle = `rgba(255,214,140,${.8 * (1 - full)})`; x.fillRect(ex - 1.5, TOP + 34 - near * 20, 3, BOT - TOP - 34 + near * 30);
                }
            }
            if (full > 0) { x.globalAlpha = full; x.drawImage(gi, 0, 0, 1536, 1024); x.globalAlpha = 1; }
            x.restore(); const px = X0 + MID * S0, py = Y0 + 510 * S0; add(() => { glow(px, py, 330 * S0, '255,176,96', .05 + open * .12 * (1 - full * .6) + voice * .2); glow(px, py, 60 * S0 + 500 * S0 * open, '255,196,120', .06); });
        };
        /** 描いた紙(desk.webp の中の四角)の上に、縦の字と印 */
        const PX = 549, PY = 172, PW = 443, PH = 584;
        const words = (txt: string, moz: boolean, p: number) => {
            x.textAlign = 'center'; x.fillStyle = moz ? '#2B1510' : '#1B1D2C'; x.font = `700 48px ${serif}`; const n = [...txt], shown = p * (n.length + 1);
            n.forEach((k, i) => { x.save(); x.globalAlpha = cl(shown - i) * .9; x.translate(k === '、' ? 19 : 0, -PH / 2 + 74 + i * 48 - (k === '、' ? 23 : 0)); if (moz) x.rotate(Math.sin(i * 5) * .08); x.fillText(k, 0, 0); x.restore(); });
            x.globalAlpha = cl(shown - n.length) * .85; x.strokeStyle = x.fillStyle = '#9A2234'; if (moz) { x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(40, PH / 2 - 62); x.quadraticCurveTo(92, PH / 2 - 26, 140, PH / 2 - 86); x.stroke(); } else { x.lineWidth = 4; x.strokeRect(-166, PH / 2 - 108, 58, 58); x.font = `900 40px ${serif}`; x.fillText('天', -137, PH / 2 - 65); } x.globalAlpha = 1;
        };
        const desk = (t: number, two: boolean) => {
            paint(push(t, 1, 1.05), .5, .1); x.save(); x.translate(X0 + (PX + PW / 2) * S0, Y0 + (PY + PH / 2) * S0); x.scale(S0, S0); words('今夜の海は、荒れます', false, two ? 1 : ez((t - .3) / 1.6)); x.restore();
            if (two) { const p = ez((t - .5) / 1.2); x.save(); x.globalAlpha = cl(p * 4); x.translate(X0 + (PX + PW / 2 - 16) * S0 + (1 - p) * W * .8, Y0 + (PY + PH / 2 + 16) * S0 - (1 - p) * 120); x.rotate(-.055 + (1 - p) * .5); x.scale(S0, S0); x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 26; x.shadowOffsetY = 12; x.drawImage(im, PX + 3, PY + 3, PW - 14, PH - 8, -PW / 2 + 3, -PH / 2 + 3, PW - 14, PH - 8); x.shadowColor = 'transparent'; words('今夜の海は、静かです', true, 1); x.restore(); }
            lamp(t, .21, .08, .3, .3);
        };
        const knock = (t: number, back: boolean) => {
            const k1 = t - .7, k2 = t - 1.15, j = (hit(k1) + hit(k2)) * (back ? 5 : 2); paint(push(t, 1.02, 1.08), .535, .1, j, 0); const [px, py] = at(back ? .55 : .53, back ? .3 : .4);
            for (const k of [k1, k2]) ring(px, py, k / 1.2, (back ? 330 : 130) * K, back ? '255,206,130' : '214,226,255'); lamp(t, .541, .335, .1, .16 + (back ? Math.max(0, Math.sin(cl((t - .7) / 2.4) * 3.14)) * .4 : 0)); petals(t, 14); motes(t, 14, '255,214,150', .8);
        };

        // ── 場面 ──
        const S: Record<Scene, (t: number) => void> = {
            harbor: t => { paint(push(t, 1, 1.07, 20), .57, .2); mist(t, .64, .16); lamp(t, .703, .53, .11, .34); lamp(t, .653, .485, .05, .4); lamp(t, .838, .5, .05, .4); mist(t + 40, .8, .13); },
            room: t => {
                const u = t % 4.6, k1 = u - .5, k2 = u - .95, j = hit(k1) + hit(k2); paint(push(t, 1.02, 1.1), .497, .1, j * 3.5, j * 1.2);
                const [px, py] = at(.497, .34), [, fy] = at(0, .575); lamp(t, .293, .19, .15, .34); add(() => { x.save(); x.translate(px, fy); x.scale(1, .3); glow(0, 0, 220 * K, '255,176,96', .3 + Math.abs(j) * .3); x.restore(); });
                for (const k of [k1, k2]) ring(px, py, k / .9, 230 * K, '255,214,150'); x.fillStyle = 'rgba(232,204,164,.75)'; for (let i = 0; i < 26; i++) { const a = (u - .55) / 1.5 - R[i] * .25; if (a > 0 && a < 1) { x.globalAlpha = 1 - a; const z = 1 + R[i + 8] * 1.6; x.fillRect(px + (R[i + 40] - .5) * 230 * K + Math.sin(a * 6 + i) * 4, at(0, .06)[1] + a * a * (fy - at(0, .06)[1]), z, z); } } x.globalAlpha = 1;
            },
            out: t => {
                paint(push(t, 1, 1.09), .515, .1); water(t, .8, .9, 1.4); lamp(t, .533, .32, .07, .2 + voice * .2); petals(t, 12, H * .72);
                x.strokeStyle = 'rgba(200,226,255,.7)'; x.lineWidth = 1.3; x.beginPath(); for (let i = 0; i < 40; i++) { const a = (t / (.8 + R[i] * .9) + R[i + 80]) % 1, [px, y0] = at(.33 + R[i + 10] * .37, .3 + R[i + 33] * .3), y = y0 + a * a * (at(0, .86)[1] - y0); x.moveTo(px, y); x.lineTo(px, y + 6 + a * 8); } x.stroke();
                for (let i = 0; i < 7; i++) { const a = (t / 1.5 + i / 7) % 1, [px, py] = at(.34 + R[i + 3] * .34, .86 + R[i + 13] * .05); x.globalAlpha = (1 - a) * .5; x.strokeStyle = '#C6D8FF'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(px, py, a * 36 * K, a * 7 * K, 0, 0, TAU); x.stroke(); } x.globalAlpha = 1;
            },
            close: t => {
                const tr = !!now.current.trial;
                if (tr) { S0 = Math.max(H * .93 / 1024, W / 2 / 680); X0 = W / 2 - MID * S0; Y0 = H * .215 - CY * S0; x.drawImage(im, X0, Y0, 1536 * S0, 1024 * S0); } else paint(1.12 + Math.sin(t * .5) * .008, .553, .3);
                chest(op); if (tr) { const e = Y0 + 1024 * S0, g = x.createLinearGradient(0, e - 260 * S0, 0, e - 4); g.addColorStop(0, 'rgba(10,7,22,0)'); g.addColorStop(1, '#0A0716'); x.fillStyle = g; x.fillRect(0, e - 260 * S0, W, H); }
                rays(t, X0 + MID * S0, Y0 + CY * S0, .8); petals(t, tr ? 8 : 12, H * (tr ? .36 : .72)); motes(t, 14, '255,217,160', .4 + op * .4, 1, H * (tr ? .4 : .8));
            },
            shut: t => S.close(t), back: t => { paint(push(t, 1.02, 1.12), .5, .2); rays(t, W / 2, H * .34, .7); petals(t, 14); motes(t, 24, '255,217,160', .8); },
            girl: t => { paint(push(t, 1.04, 1.2, 18), .545, .32); lamp(t, .545, .3, .14, .2 + voice * .16); petals(t, 9); motes(t, 16, '255,220,160', .9); },
            nap: t => { paint(push(t, 1.02, 1.12, 18), .615, .3); lamp(t, .62, .436, .09, .3, '255,214,140', .5); petals(t, 9); motes(t, 14, '255,240,200', .6); },
            seabed: t => { const st = Math.sin(t * 3.1); paint(push(t, 1, 1.24, 16), .515, .22, 0, -Math.abs(st) * 5 * K); shafts(t, .5, .16); lamp(t, .534, .34, .08, .24); const [, gy] = at(0, .77), d = 1 - Math.abs(st); for (let i = 0; i < 9; i++) { const [px] = at(.4 + i * .028, 0); x.save(); x.translate(px, gy); x.scale(1, .5); glow(0, 0, (26 + d * 46) * K, '150,190,205', d * .16); x.restore(); } bubbles(t, .52, .15, 12, .25); motes(t, 26, '170,220,240', .5); },
            salvage: t => { const pull = Math.sin(t * 2.2); paint(push(t, 1.1, 1, 12), .487, .1, pull * 1.4, -ez(t / 6) * 5 + pull * 2.4); shafts(t, .52, .2, '190,245,235'); bubbles(t, .47, .42, 20, .4); bubbles(t + 5, .62, .3, 12, .3); motes(t, 20, '180,235,225', .5); },
            sink: t => {
                const f = flash(t), d = ez(t / 9); paint(1.1 + Math.sin(t * .8) * .012, .5 + Math.sin(t * .6) * .008, .1, Math.sin(t * 1.1) * 5 * K, Math.sin(t * .9) * 8 * K - d * 6); water(t, .46, .86, 2.6, 1.3); flare(f * .6); const [lx, ly] = at(.37, .16); add(() => glow(lx, ly, 260 * K, '190,210,255', f * .5));
                // 窓の灯りが、消えていく
                const on = t > 5.2 ? 0 : t > 3.4 ? (Math.sin(t * 34) > 0 ? .9 : .1) : 1; lamp(t, .432, .485, .05, .7 * on); lamp(t, .775, .46, .05, .5, '255,220,160', .4); spray(t, .37, .57, 1); spray(t + 1.7, .61, .58, 1.1, 3.7); rain(t, .34, 190, 11);
            },
            give: t => { const til = Math.sin(t * .9) * 3 * K; paint(push(t, 1.02, 1.16, 18), .54, .2, til, Math.sin(t * .7) * 3 * K); water(t, .72, .9, 2.2); lamp(t, .545, .34, .15, .3); lamp(t, .373, .26, .08, .4, '255,170,90', 1.6); flare(flash(t + 2) * .12); const wl = at(0, .84)[1]; x.fillStyle = 'rgba(190,216,255,.6)'; for (let i = 0; i < 22; i++) { const a = (t / .8 + R[i]) % 1; x.globalAlpha = .6 * (1 - a * .5); x.fillRect(W * R[i + 20], a * wl, 1.3, 9); } x.globalAlpha = 1; motes(t, 10, '255,220,160', .7); },
            doors: t => {
                paint(push(t, 1.42, 1, 7), .5, .15); add(() => { for (let i = 0; i < 46; i++) { const [px, py] = at(.04 + R[i] * .92, .1 + R[i + 50] * .68), a = Math.sin(t * (.5 + R[i + 9]) + i * 2); if (a > .25) glow(px, py, (12 + R[i + 30] * 26) * K, '255,184,96', (a - .25) * .4); } });
                const p = ez(t / 4.2), cx = W / 2, cy = H * .2; x.save(); x.globalAlpha = ez(t / .8); const g = x.createRadialGradient(cx, cy, 10, cx, cy, 190 * K); g.addColorStop(0, 'rgba(6,8,20,.62)'); g.addColorStop(1, 'rgba(6,8,20,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H * .5); x.textAlign = 'center'; x.fillStyle = '#FFE7BC'; x.shadowColor = '#FF9A4A'; x.shadowBlur = 24; x.font = `900 ${Math.min(W * .22, 132)}px ${serif}`; x.fillText(String(Math.max(1, Math.round(p * 3006))), cx, cy + 28 * K); x.shadowBlur = 8; x.font = `700 ${17 * K}px ${serif}`; x.fillText('軒目', cx, cy + 60 * K); x.restore();
            },
            storm: t => { const f = flash(t); paint(1.06 + Math.sin(t * .5) * .008, .525, .15, Math.sin(t * 1.3) * 2 * K, Math.sin(t * .9) * 2 * K); water(t, .61, .67, 1.6, 1.4); lamp(t, .53, .35, .07, .22 + voice * .2); spray(t, .36, .62, 1.3); spray(t + 1.5, .7, .62, 1.5, 3.6); flare(f * .55); const [lx, ly] = at(.18, .45); add(() => glow(lx, ly, 280 * K, '190,210,255', f * .5)); rain(t, .42, 220, 12); },
            lull: t => { paint(push(t, 1.12, 1, 16), .507, .1); water(t, .672, .98, 1.1, .5); const [mx, my] = at(.505, .25); add(() => glow(mx, my, 230 * K, '214,226,255', .1 + Math.sin(t * .6) * .02)); lamp(t, .513, .505, .025, .4); lamp(t, .513, .8, .03, .3); add(() => { for (let i = 0; i < 40; i++) { const [px, py] = at(R[i], R[i + 200] * .6), a = Math.sin(t * (1 + R[i + 9] * 2) + i); if (a > 0) glow(px, py, 3.4 * K, '220,232,255', a * .8); } }); },
            tap: t => knock(t, false), tapback: t => knock(t, true),
            hand: t => { paint(push(t, 1.02, 1.14, 16), .5, .1, 0, t < 1.2 ? 0 : Math.sin(cl((t - 1.2) * 2.2) * 3.14) * 5 * K); const [sx, sy] = at(.44, .53); add(() => glow(sx, sy, 330 * K, '255,206,130', .16 + Math.sin(t * .9) * .03)); petals(t, 20); motes(t, 20, '255,232,192', .9); },
            light: t => {
                paint(push(t, 1.02, 1.12, 18), .49, .1); const [bx, by] = at(.476, .115), b = .5 + .5 * Math.sin(t * .9), [ex, e0] = at(1, .1), e1 = at(1, .34)[1]; add(() => { const g = x.createLinearGradient(bx, 0, ex, 0); g.addColorStop(0, `rgba(255,226,168,${.1 + b * .3})`); g.addColorStop(1, 'rgba(255,226,168,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(bx, by - 2); x.lineTo(ex, e0); x.lineTo(ex, e1); x.lineTo(bx, by + 2); x.fill(); glow(bx, by, 80 * K, '255,232,176', .3 + .4 * b); });
                lamp(t, .43, .595, .06, .5); lamp(t, .525, .475, .05, .5); const [dx, dy] = at(.46, .6), u = t % 4.4; for (const k of [.5, .95]) ring(dx, dy, (u - k) / .9, 90 * K, '255,220,160'); motes(t, 10, '255,220,150', .7);
            },
            alley: t => { paint(push(t, 1.02, 1.14, 18), .5, .15); flare(.5); lamp(t, .567, .02, .1, .5, '255,226,180', 1.7); lamp(t, .645, .51, .09, .5); mist(t, .78, .1); rain(t, .1, 80, 2); },
            fever: t => { const f = flash(t); paint(push(t, 1.02, 1.12, 18), .525, .15); lamp(t, .34, .46, .14, .34, '255,176,90', 1.3); lamp(t, .44, .4, .08, .12, '255,120,80', .6); const [lx, ly] = at(.485, .15); add(() => glow(lx, ly, 230 * K, '170,200,255', f * .6)); flare(f * .22); },
            paper1: t => desk(t, false), paper2: t => desk(t, true),
            clock: t => { paint(push(t, 1, 1.14, 18), .5, .05); const [cx, cy] = at(.5, .17); add(() => glow(cx, cy, 260 * K, '200,214,240', .12)); add(() => { for (let i = 0; i < 40; i++) { const l = i % 2, [px, py] = at(l ? .02 + R[i] * .34 : .64 + R[i] * .34, .42 + R[i + 60] * .46), a = .5 + .5 * Math.sin(t * (.6 + R[i + 9]) + i * 3); glow(px, py, 20 * K, '255,196,96', a * .3); } }); motes(t, 34, '214,222,240', .55, -1); },
            gather: t => { paint(push(t, 1, 1.2, 10), .49, .12, Math.sin(t * 17) * cl(t / 6) * 1.2, Math.cos(t * 19) * cl(t / 6) * 1.2); water(t, .6, .86, 2, 1.2); voices(t); const [cx, cy] = at(.49, .22); add(() => glow(cx, cy, 330 * K, '255,196,90', .1 + cl(t / 6) * .24 + Math.sin(t * 3) * .03)); },
            king: t => { const k = ez(t / 1.6), q = Math.max(0, 1 - Math.abs(t - 1.5) / 1.6); paint(1.3 - k * .27, .5, .06, Math.sin(t * 47) * q * 6, Math.cos(t * 41) * q * 5); water(t, .7, .84, 2.4, 1.4); const [mx, my] = at(.5, .24); for (let i = 0; i < 4; i++) ring(mx, my, ((t - .5) / 2.8 + i / 4) % 1 * (t > .5 ? 1 : 0), Math.max(W, H) * .75, '255,206,110'); flare(.16 * (.5 + .5 * Math.sin(t * 2.6)) + q * .3); motes(t, 34, '255,210,110', 1); add(() => glow(mx, my, Math.max(W, H), '255,226,170', Math.max(0, .9 - t * .8))); },
        };
        /** 集まってくる声。いくつかは ことばのまま */
        const voices = (t: number) => {
            const [cx, cy] = at(.49, .3), W0 = ['おはよう', 'ごめん', 'またね', 'ただいま', '好きだ', '待って', 'おやすみ', 'ありがとう']; x.textAlign = 'center';
            for (let i = 0; i < 40; i++) { const a = (t / (3.6 + R[i] * 2.6) + R[i + 40]) % 1, e = 1 - a * a, th = i * 2.4 + a * 2.6, d = Math.max(W, H) * .6 * e + 12, px = cx + Math.cos(th) * d, py = cy + Math.sin(th) * d * .8, o = Math.sin(a * 3.14); add(() => glow(px, py, 12 * K, '255,206,120', .8 * o)); if (i < 14 && px > 46 && px < W - 46) { x.save(); x.globalAlpha = o; x.fillStyle = '#FFE9BE'; x.shadowColor = '#FF9E30'; x.shadowBlur = 8; x.font = `700 ${(13 + R[i + 5] * 7) * Math.min(1.4, K)}px ${serif}`; x.fillText(W0[i % 8], px, py - 9); x.restore(); } }
        };

        const tick = (n: number) => {
            raf = requestAnimationFrame(tick); const dt = Math.min(.05, (n - last) / 1000), o = now.current; last = n; if (!isUp(im)) t0 = n; const t = Math.max(0, (n - t0) / 1000);
            const d = o.open - op; op += Math.abs(d) < .004 ? d : d * Math.min(1, dt * (d < 0 ? 13 : 2.4)); side += ((o.side ? 1 : 0) - side) * Math.min(1, dt * 3); voice += ((o.talk ? .6 + .4 * Math.sin(n / 90) : 0) - voice) * Math.min(1, dt * 9); burst = o.burst ? burst + dt : 0;
            x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); if (isUp(im)) { S[sc](t); up++; }
            if (before && t < .7) { x.globalAlpha = 1 - t / .7; x.drawImage(before, 0, 0, W, H); x.globalAlpha = 1; }
        };
        raf = requestAnimationFrame(tick);
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); if (up > 2) { const g = sheet(c.width, c.height); g.x.drawImage(c, 0, 0); ghost = g.c; } };
    }, [sc]);
    return <canvas ref={cv} aria-hidden data-garan-scene={sc} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}
