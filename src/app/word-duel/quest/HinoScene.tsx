'use client';
/**
 * 第3部1話め「百回ぶんの返事」(ヒノカゲ)の景色。描きおろした絵(public/duel/hino、作り方は scripts/duel-hino-art.mjs)を、
 * 場面ごとに決めた道すじでカメラを動かし、火の粉・草・波・雪・星・波紋を その場で重ねる。
 * 丘(hill)だけは 同じ絵の3つの時刻を重ねていて、英語の返事が分かるたびに 止まっていた夕日が沈んでいく。前に立つ影の獅子も、その場で燃えている。
 */
import { useEffect, useRef } from 'react';

export type Scene = 'sun' | 'king' | 'shadows' | 'noshadow' | 'hill' | 'stand' | 'wall' | 'ear' | 'bread' | 'snow' | 'flame' | 'feet' | 'road' | 'call' | 'turn' | 'two' | 'hundred' | 'hug' | 'roar' | 'night' | 'back' | 'camp' | 'radio' | 'queen' | 'fleet' | 'pier' | 'title';
/** sun = 夕日の沈み(0〜5) / mock = まねをしている(影がぶれて増える) / answer = いま返事が分かった / side = 前に人が立っている / trial = 上だけに寄せて見せる / away = 影の獅子を出さない */
export type View = { sun: number; mock?: boolean; answer?: boolean; side?: boolean; trial?: boolean; /** 解説を出している(景色を上へ寄せる) */ lift?: boolean; /** この行で 見せたい横の場所(0〜1)。無ければ 場面のカメラのまま */ look?: number };

const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', TAU = Math.PI * 2;
const cl = (v: number) => Math.max(0, Math.min(1, v)), ez = (v: number) => { const t = cl(v); return t * t * (3 - 2 * t); };
const R = Array.from({ length: 512 }, (_, i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); });

const IMG: Record<string, HTMLImageElement> = {};
const img = (src: string) => { if (!IMG[src]) { const i = new Image(); i.src = src; IMG[src] = i; } return IMG[src]; };
const isUp = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
export const KAGE = '/monster/m157.webp', FIRST = '/duel/hino/sun.webp';
const FILE: Partial<Record<Scene, string>> = { title: 'sun', call: 'road', hundred: 'two' };
const at0 = (n: string) => img(`/duel/hino/${n}.webp`), pic = (s: Scene) => at0(FILE[s] || s);
const OPEN: Scene[] = ['sun', 'king', 'shadows', 'noshadow', 'stand', 'hill', 'wall', 'ear', 'bread', 'snow', 'flame', 'feet', 'road', 'turn', 'two', 'hug', 'roar', 'night', 'back', 'camp'], AFTER: Scene[] = ['radio', 'queen', 'fleet', 'pier'];
/** 話の順に、先に読んでおく */
export const warmScene = (after: boolean) => { img(KAGE); for (const s of after ? AFTER : OPEN) pic(s); if (!after) { at0('hill2'); at0('hill3'); } };

/** カメラの道すじ。[はじめの寄り, おわりの寄り, はじめの横, おわりの横, はじめの縦, おわりの縦, 秒] 横と縦は 絵の中の場所(0〜1) */
const CAM: Record<Scene, [number, number, number, number, number, number, number]> = {
    sun: [1.24, 1, .5, .5, .1, .4, 9], title: [1, 1.1, .5, .5, .3, .3, 16], king: [1.55, 1.02, .5, .5, .2, .1, 5], shadows: [1.02, 1.2, .5, .5, .6, .4, 14], noshadow: [1.12, 1.16, .63, .5, .2, .8, 7],
    hill: [1, 1.04, .5, .5, .4, .4, 20], stand: [1.3, 1.02, .5, .5, .1, .3, 6], wall: [1.16, 1.04, .42, .6, .8, .1, 9], ear: [1.02, 1.2, .6, .56, .3, .2, 14], bread: [1.1, 1.04, .45, .73, .6, .4, 7],
    snow: [1, 1.18, .5, .5, .4, .5, 14], flame: [1.4, 1, .55, .62, .95, .1, 5], feet: [1.1, 1.12, .45, .63, .05, .4, 8], road: [1.16, 1, .5, .5, .4, .2, 14], call: [1, 1.2, .5, .5, .2, .4, 12],
    turn: [1.02, 1.22, .62, .63, .2, .25, 12], two: [1.02, 1.12, .62, .62, .3, .3, 14], hundred: [1.12, 1, .62, .6, .3, .2, 6], hug: [1.02, 1.16, .55, .56, .3, .3, 14], roar: [1.35, 1, .42, .48, 1, .2, 5], night: [1.2, 1, .5, .5, .9, .1, 12],
    back: [1.02, 1.12, .5, .5, .3, .3, 14], camp: [1.02, 1.12, .5, .5, .4, .4, 16], radio: [1.02, 1.16, .5, .5, .2, .2, 14], queen: [1.02, 1.16, .5, .5, .2, .2, 14], fleet: [1.1, 1, .5, .5, .9, .1, 12], pier: [1.02, 1.14, .5, .5, .2, .2, 14],
};
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return { c, x: c.getContext('2d')! }; };
/** 光る字は重いので、1回だけ描いて使い回す */
const inked: Record<string, HTMLCanvasElement> = {};
const ink = (txt: string, z: number) => inked[txt + z] ||= (() => { const g = sheet(txt.length * z * 1.1 + 40, z * 2 + 20); g.x.font = `900 ${z}px ${serif}`; g.x.textAlign = 'center'; g.x.textBaseline = 'middle'; g.x.fillStyle = '#FFEBCB'; g.x.shadowColor = '#FF6A24'; g.x.shadowBlur = 14; for (let i = 0; i < 2; i++) g.x.fillText(txt, g.c.width / 2, g.c.height / 2); return g.c; })();
let ghost: HTMLCanvasElement | null = null;

export default function HinoScene({ sc, v }: { sc: Scene; v: View }) {
    const cv = useRef<HTMLCanvasElement | null>(null), now = useRef(v); now.current = v;
    useEffect(() => {
        const c = cv.current, x = c?.getContext('2d'); if (!c || !x) return;
        let raf = 0, W = 0, H = 0, K = 1, last = performance.now(), t0 = last, up = 0, side = now.current.side ? 1 : 0, sun = now.current.sun, mock = 0, joy = 0, lift = now.current.lift ? 1 : 0, aim = now.current.look ?? -1, aimed = aim < 0 ? 0 : 1; const before = ghost, im = pic(sc);
        const fit = () => { const d = Math.min(1.5, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; K = Math.max(.75, Math.min(1.9, W / 390, H / 700)); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; fit(); window.addEventListener('resize', fit);
        let S0 = 1, X0 = 0, Y0 = 0; const at = (u: number, w: number): [number, number] => [X0 + u * 1536 * S0, Y0 + w * 1024 * S0];
        const paint = (t: number, dx = 0, dy = 0, zz = 0) => {
            const [a, b, fa, fb, ya, yb, s] = CAM[sc], p = 1 - Math.exp(-t / s * 2.6), z = a + (b - a) * p + zz, m = 1.012; S0 = Math.max(W / 1536, H / 1024) * z * m; const w = 1536 * S0, h = 1024 * S0;
            X0 = Math.min(0, Math.max(W - w, W / 2 - ((fa + (fb - fa) * p) * (1 - aimed) + aim * aimed + side * .07) * w)) + dx; Y0 = -(h - H) * (ya + (yb - ya) * p) + dy; if (dx || dy) { X0 = Math.min(0, Math.max(W - w, X0)); Y0 = Math.min(0, Math.max(H - h, Y0)); } x.drawImage(im, X0, Y0, w, h);
        };
        const add = (f: () => void) => { x.save(); x.globalCompositeOperation = 'lighter'; f(); x.restore(); };
        const glow = (px: number, py: number, r: number, col: string, a = 1) => { if (a <= .004 || r <= 0) return; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${col},${Math.min(1, a)})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); };
        const lamp = (t: number, u: number, w: number, r: number, a: number, col = '255,170,90', sp = 1) => { const [px, py] = at(u, w), n = .72 + .16 * Math.sin(t * 2.3 * sp + u * 40) + .12 * Math.sin(t * 7.1 * sp + w * 30); add(() => glow(px, py, r * 1536 * S0, col, a * n)); };
        /** 絵の その高さの帯だけを 横にゆらす(水・かげろう) */
        const sway = (t: number, w0: number, w1: number, am: number, sp = 1, both = false) => { const [, y0] = at(0, w0), [, y1] = at(0, w1), st = 3; for (let y = Math.max(0, y0); y < Math.min(H, y1); y += st) { const q = (y - y0) / (y1 - y0), o = (Math.sin(y * .21 / S0 - t * 2.1 * sp) + Math.sin(y * .083 / S0 + t * 1.3 * sp) * .7) * am * K * (both ? Math.sin(q * 3.14) : q); if (Math.abs(o) > .15) x.drawImage(im, 0, (y - Y0) / S0, 1536, st / S0, X0 + o, y, 1536 * S0, st + .6); } };
        const flare = (a: number) => { if (a <= .01) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(im, X0, Y0, 1536 * S0, 1024 * S0); x.restore(); };
        const flash = (t: number, e = 5.6) => { const u = (t + .1) % e; return u < .5 ? 0 : u < .6 ? 1 : u < .68 ? .15 : u < .82 ? .8 : u < 1.5 ? (1.5 - u) * .9 : 0; };
        /** 火の粉。下から上へ、風に流れる */
        const sparks = (t: number, n: number, a = 1, wind = 40, y1 = H * .92, col = '#FFA24E') => add(() => { x.fillStyle = col; for (let i = 0; i < n; i++) { const q = (t / (3.4 + R[i] * 5) + R[i + 90]) % 1, z = (.7 + R[i + 12] * 2.1) * K, px = W * R[i + 55] + Math.sin(t * 1.4 + i * 2) * 16 + q * wind * K, py = y1 * (1 - q); x.globalAlpha = Math.sin(q * 3.14) * a * (.35 + .65 * R[i + 33]) * (.6 + .4 * Math.sin(t * 9 + i)); x.fillRect(px, py, z, z); if (z > 2.2 * K) glow(px, py, z * 4.5, '255,120,40', x.globalAlpha * .5); } x.globalAlpha = 1; });
        /** 手前の草。風になびく黒い影 */
        const grass = (t: number, h: number, rim: string, y = H) => { for (let i = 0; i < 74; i++) { const px = (i / 73) * (W + 40) - 20 + (R[i] - .5) * 16, edge = Math.abs(px / W - .5) * 2, hh = h * K * (.3 + edge * edge * .9) * (.5 + R[i + 60]), b = (Math.sin(t * 1.5 + px * .012) + Math.sin(t * 2.7 + i) * .3) * hh * .2 + hh * .14; x.strokeStyle = i % 5 ? '#08050E' : rim; x.lineWidth = (i % 5 ? 2.6 : 1.1) * K; x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + b * .2, y - hh * .6, px + b, y - hh); x.stroke(); } };
        const snow = (t: number, n: number, a: number, wind = 420) => { x.fillStyle = '#F2F6FF'; for (let i = 0; i < n; i++) { const d = .4 + R[i + 60] * 1.2, py = (R[i] * H + t * 210 * d) % (H + 20) - 10, px = ((R[i + 120] * W * 1.4 - t * wind * d) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, z = d * 1.7 * K; x.globalAlpha = a * (.35 + .65 * R[i + 200]); x.fillRect(px, py, z * 2.6, z * .9); } x.globalAlpha = 1; };
        /** 音の輪。塗りつぶすと重いので、太さのちがう線を重ねて ぼかす */
        const ring = (px: number, py: number, a: number, r: number, col: string, k = 1) => { if (a <= 0 || a >= 1) return; const e = 1 - (1 - a) ** 2, w = e * r * .2 + 6; add(() => { for (const q of [1, .72, .48, .28, .12]) { x.strokeStyle = `rgba(${col},${(1 - a) ** 1.6 * .075 * k})`; x.lineWidth = w * q; x.beginPath(); x.arc(px, py, Math.max(1, e * r * .88), 0, TAU); x.stroke(); } }); };
        const stars = (t: number, w1: number, n = 60) => add(() => { for (let i = 0; i < n; i++) { const [px, py] = at(R[i], R[i + 200] * w1), a = Math.sin(t * (1 + R[i + 9] * 2) + i); if (a > 0) glow(px, py, 3.6 * K, '226,232,255', a * .85); } });
        const rays = (t: number, px: number, py: number, k: number) => add(() => { const L = Math.max(W, H); x.translate(px, py); for (let i = 0; i < 18; i++) { const th = i / 18 * TAU + t * .03 + R[i] * .2, wd = .03 + R[i + 9] * .05, g = x.createRadialGradient(0, 0, 30 * K, 0, 0, L * (.45 + R[i + 21] * .5)); g.addColorStop(0, `rgba(255,190,110,${.16 * k})`); g.addColorStop(1, 'rgba(255,110,50,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, L, th - wd, th + wd); x.fill(); } });
        /** 影の獅子。足もとを (px, py) に置く。上ほど大きく 炎がゆれる。まねをしている間は ぶれて増える */
        const lion = (t: number, px: number, py: number, h: number, dark: number) => {
            const li = img(KAGE); if (!isUp(li)) return; const iw = li.naturalWidth, ih = li.naturalHeight, w = h * iw / ih, N = 48, br = 1 + Math.sin(t * 1.7) * .012 + joy * .05;
            // 足もとから手前へ のびる影
            x.save(); x.translate(px + w * .02, py + h * .02); x.scale(1, .34); const g = x.createRadialGradient(0, 0, w * .1, 0, 0, w * .62); g.addColorStop(0, `rgba(6,3,10,${.8 * (1 - dark * .6)})`); g.addColorStop(1, 'rgba(6,3,10,0)'); x.fillStyle = g; x.fillRect(-w, -w, w * 2, w * 2); x.restore();
            add(() => glow(px, py - h * .5, h * .85, '255,96,30', .1 + joy * .4));
            const one = (ox: number, a: number, am: number) => { x.globalAlpha = a; for (let i = 0; i < N; i++) { const q = 1 - i / N, o = (Math.sin(t * 3.4 + i * .34) * .6 + Math.sin(t * 5.9 + i * .7) * .4) * am * q * q * K; x.drawImage(li, 0, ih * i / N, iw, ih / N + 1, px - w / 2 + ox + o, py - h * br + h * br * i / N, w, h * br / N + .8); } x.globalAlpha = 1; };
            if (mock > .02) for (const s of [-1, 1]) for (const k of [2, 1]) { x.globalAlpha = .24 * mock * (3 - k); x.drawImage(li, px - w / 2 + s * k * w * .3 * mock + Math.sin(t * 31 + k * s) * 3, py - h * br, w, h * br); x.globalAlpha = 1; }
            one(mock * Math.sin(t * 47) * 5, 1, 3.4 + mock * 5);
            add(() => { for (let i = 0; i < 26; i++) { const q = (t / (1.1 + R[i] * 1.3) + R[i + 40]) % 1, ex = px + (R[i + 70] - .6) * w * .9 + Math.sin(t * 3 + i) * 7 + q * 16, ey = py - h * (.25 + R[i + 100] * .6) - q * h * .5; x.globalAlpha = Math.sin(q * 3.14); x.fillStyle = i % 3 ? '#FF8A3A' : '#FFD08A'; const z = (.8 + R[i + 9] * 1.8) * K; x.fillRect(ex, ey, z, z); } x.globalAlpha = 1; });
        };
        const hill = (t: number) => {
            const tr = now.current.trial, b = at0('hill2'), d = at0('hill3'), p2 = ez(sun / 2.5), p3 = ez((sun - 2.5) / 2.5), layer = (i: HTMLImageElement, a: number) => { if (a > .01 && isUp(i)) { x.globalAlpha = a; x.drawImage(i, X0, Y0, 1536 * S0, 1024 * S0); x.globalAlpha = 1; } };
            if (tr) { const e = ez(lift); S0 = Math.max(H * (.9 - .22 * e) / 1024, W / 1536); X0 = W / 2 - 768 * S0; Y0 = Math.min(0, H * (.4 - .12 * e) - 500 * S0); x.drawImage(im, X0, Y0, 1536 * S0, 1024 * S0); } else paint(t);
            if (p3 < 1) layer(b, p2); layer(d, p3); const [sx, sy] = at(.5, .37), [, fy] = at(0, .75); add(() => glow(sx, sy, 420 * S0, '255,150,70', (.16 + .03 * Math.sin(t * .9)) * (1 - p3 * .8)));
            if (p3 > .3) stars(t, .24, Math.round(50 * p3)); lion(t, W / 2, fy, 1024 * S0 * .46, p3); sparks(t, 26, .9, 60, fy);
            if (tr) { const e = Y0 + 1024 * S0, y = Math.min(e, H * (.86 - .14 * ez(lift))), g = x.createLinearGradient(0, y - H * .22, 0, y); g.addColorStop(0, 'rgba(14,6,16,0)'); g.addColorStop(1, '#0E0610'); x.fillStyle = g; x.fillRect(0, y - H * .22, W, H); } else grass(t, 130, 'rgba(255,140,70,.55)');
        };
        const HUND = Array.from({ length: 100 }, (_, i) => ({ d: i < 1 ? 0 : 1.1 + Math.pow(i / 100, .7) * 3.6, a: R[i + 300] * TAU, r: .16 + R[i + 180] * .84, z: 17 + Math.floor(R[i + 33] * 4) * 7 }));

        // ── 場面 ──
        const S: Record<Scene, (t: number) => void> = {
            sun: t => { paint(t); sway(t, .29, .52, 1, .6, true); const [sx, sy] = at(.5, .22); add(() => glow(sx, sy, 560 * S0, '255,140,60', .14 + Math.sin(t * .8) * .03)); rays(t, sx, sy, .8); sparks(t, 14, .5, 30); },
            title: t => { S.sun(t); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(12,4,14,.34)'); g.addColorStop(.5, 'rgba(12,4,14,.05)'); g.addColorStop(1, 'rgba(12,4,14,.7)'); x.fillStyle = g; x.fillRect(0, 0, W, H); },
            king: t => { const q = Math.max(0, 1 - Math.abs(t - .9) / 1.1); paint(t, Math.sin(t * 47) * q * 7, Math.cos(t * 41) * q * 6, q * .02); sway(t, .82, 1, 1.6, 1.2); const [mx, my] = at(.5, .37); for (let i = 0; i < 4; i++) ring(mx, my, t > .4 ? ((t - .4) / 3.2 + i / 4) % 1 : 0, Math.max(W, H) * .8, '255,196,96', 1.2); flare(q * .3); add(() => glow(mx, my, 330 * S0, '255,120,50', .22 + .06 * Math.sin(t * 2.2))); sparks(t, 26, .8, -30); },
            shadows: t => { paint(t); const [sx, sy] = at(.525, .18); add(() => glow(sx, sy, 480 * S0, '255,130,60', .18 + .04 * Math.sin(t * 1.1))); sparks(t, 18, .7, -20); },
            noshadow: t => { paint(t); const [sx, sy] = at(.255, .31); add(() => glow(sx, sy, 460 * S0, '255,150,80', .14)); sparks(t, 14, .6); grass(t, 90, 'rgba(255,150,80,.5)'); },
            hill, stand: t => { const q = Math.max(0, 1 - t / 1.1); paint(t, Math.sin(t * 50) * q * 5, 0); const [mx, my] = at(.5, .4); rays(t, mx, my, .7); add(() => glow(mx, my, 420 * S0, '255,110,40', .16 + .05 * Math.sin(t * 2.4))); sparks(t, 60, 1, 90); grass(t, 120, 'rgba(255,140,70,.6)'); },
            wall: t => { paint(t, Math.sin(t * .8) * 3 * K, 0); flare(.42); lamp(t, .875, .57, .2, .3, '255,170,90', 1.3); sparks(t, 8, .35, 10); },
            ear: t => { paint(t); flare(.2); const tw = t % 4.2, k = tw > 1.4 && tw < 1.9 ? Math.sin((tw - 1.4) * 6.28) : 0; const [px, py] = at(.515, .31); add(() => glow(px, py, 230 * S0, '255,110,40', .1 + k * .3)); ring(px, py, (tw - 1.4) / 1.3, 220 * K, '255,170,100', .7); sparks(t, 12, .5, 10); },
            bread: t => { paint(t); flare(.34); lamp(t, .137, .72, .2, .3, '255,150,70', 1.8); lamp(t, .82, .5, .26, .14, '255,150,70', 1.8); sparks(t, 12, .6, 10); },
            snow: t => { paint(t, Math.sin(t * 1.1) * 2 * K, 0); snow(t, 190, .7); },
            flame: t => { const q = Math.max(0, 1 - Math.abs(t - .7) / 1.2); paint(t, Math.sin(t * 53) * q * 7, Math.cos(t * 47) * q * 7, q * .03); flare(q * .4 + .1 * (.5 + .5 * Math.sin(t * 5))); const [mx, my] = at(.5, .35); ring(mx, my, (t - .3) / 1.5, Math.max(W, H), '255,140,60', 1.6); add(() => glow(mx, my, 700 * S0, '255,100,30', .14 + .05 * Math.sin(t * 6))); snow(t, 90, .45, 700); sparks(t, 80, 1, 120); },
            feet: t => { paint(t); const [lx, ly] = at(.5, .2); add(() => glow(lx, ly, 460 * S0, '255,226,170', .14 + .03 * Math.sin(t))); const [ex, ey] = at(.687, .677); add(() => glow(ex, ey, 60 * S0, '255,110,40', .5 + .3 * Math.sin(t * 1.6))); x.fillStyle = '#FFF6E2'; for (let i = 0; i < 12; i++) { const q = (t / (8 + R[i] * 5) + R[i + 30]) % 1, z = (4 + R[i + 7] * 6) * K; x.save(); x.globalAlpha = Math.sin(q * 3.14) * .75; x.translate(W * R[i + 60] + Math.sin(t + i) * 24, q * H * .7); x.rotate(t * .7 + i); x.scale(1, .3 + .7 * Math.abs(Math.sin(t * 1.2 + i))); x.fillRect(-z / 2, -z * .7, z, z * 1.4); x.restore(); } },
            road: t => { paint(t); sway(t, .52, .74, 1.6, .9); const [sx, sy] = at(.53, .49); add(() => glow(sx, sy, 420 * S0, '255,140,60', .2 + .04 * Math.sin(t))); sparks(t, 40, 1, 14); }, call: t => S.road(t),
            turn: t => { paint(t); const [px, py] = at(.613, .345); ring(px, py, (t - .5) / 1.6, 420 * K, '255,180,110', 1); add(() => glow(px, py, 90 * S0, '255,130,60', .4 + .25 * Math.sin(t * 2.2))); x.save(); add(() => { for (let i = 0; i < 46; i++) { const px2 = W * R[i + 55] + Math.sin(t * .4 + i) * 5, py2 = H * .82 * R[i + 140]; x.globalAlpha = .4 + .5 * Math.sin(t * 2 + i); x.fillStyle = '#FFB066'; const z = (1 + R[i] * 2) * K; x.fillRect(px2, py2, z, z); } }); x.restore(); },
            two: t => { paint(t); sway(t, .64, .96, 1.6, .7); const [px, py] = at(.6, .39); add(() => glow(px, py, 300 * S0, '255,170,90', .16 + .05 * Math.sin(t * 1.3))); sparks(t, 34, .9, 10); },
            hundred: t => {
                const q = t > 1.1 ? Math.max(0, 1 - (t - 1.1) / 2.6) : 0; paint(t, Math.sin(t * 43) * q * 3, Math.cos(t * 39) * q * 3); sway(t, .64, .96, 2.4, 1.2); const [cx, cy] = at(.6, .37); add(() => glow(cx, cy, 700 * S0, '255,150,70', .16 + q * .4)); for (let i = 0; i < 3; i++) ring(cx, cy, (t - 1.1 - i * .5) / 2, Math.max(W, H), '255,190,120', 1.2); sparks(t, 70, 1, 0);
                // 百回ぶんの「いるよ」。最初の1つは まんなかに、あとは いっぺんに
                for (const [i, h] of HUND.entries()) { const a = t - h.d; if (a < 0) continue; const e = 1 - Math.exp(-a * 1.5), wd = Math.min(W * .54, 620), g = ink('いるよ', Math.round(h.z * Math.min(1.5, K)) + (i ? 0 : 16)), px = cx + Math.cos(h.a) * wd * h.r * e * (i ? 1 : 0), py = cy + Math.sin(h.a) * H * .36 * h.r * e * (i ? 1 : 0) - a * 5, o = i ? cl(a * 5) * (.5 + .5 * Math.sin(t * 1.6 + i)) * .9 : cl(a * 3) * cl(1.9 - a); if (o > .02 && py < H * .76) { x.globalAlpha = o; x.drawImage(g, Math.max(4, Math.min(W - g.width - 4, px - g.width / 2)), py - g.height / 2); } } x.globalAlpha = 1;
            },
            hug: t => { paint(t); const [px, py] = at(.55, .5); add(() => glow(px, py, 480 * S0, '255,130,56', .14 + .06 * Math.sin(t * 1.5))); sparks(t, 80, 1, 10); },
            roar: t => { const q = cl(t * 4) * Math.max(0, 1 - Math.max(0, t - .8) / 1.8); paint(t, Math.sin(t * 57) * q * 9, Math.cos(t * 49) * q * 8, q * .03); sway(t, .86, 1, 2.6, 1.5); const [lx, ly] = at(.46, .73), [kx, ky] = at(.5, .2); for (let i = 0; i < 5; i++) ring(lx, ly, (t - .2 - i * .28) / 1.7, Math.max(W, H) * 1.1, i % 2 ? '255,210,130' : '255,96,30', 1.6); flare(q * .45); add(() => { glow(lx, ly, 360 * S0, '255,96,30', .14 + q * .3); glow(kx, ky, 420 * S0, '255,206,110', .1 + .06 * Math.sin(t * 8)); }); x.fillStyle = '#FFD27A'; for (let i = 0; i < 70; i++) { const a = t - .9 - R[i] * .6; if (a < 0 || a > 2.6) continue; const px = kx + (R[i + 40] - .5) * W * 1.1 * (.4 + a * .6), py = ky + (R[i + 80] - .5) * 260 * S0 - 60 * a * K + 210 * a * a * K; x.save(); x.globalAlpha = cl(2.6 - a); x.translate(px, py); x.rotate(i + a * 5); const z = (2 + R[i + 99] * 6) * K; x.fillRect(-z / 2, -z / 6, z, z / 3); x.restore(); } sparks(t, 90, 1, 60); },
            night: t => { paint(t, 0, 0, Math.sin(t * .8) * .006); stars(t, .55, 110); const [px, py] = at(.5, .3); add(() => glow(px, py, 380 * S0, '255,110,50', .05 + .04 * Math.sin(t * .8))); add(() => { for (let i = 0; i < 16; i++) { const [lx, ly] = at(.3 + R[i] * .4, .7 + R[i + 60] * .16), a = Math.sin(t * (.6 + R[i + 9]) + i * 2); if (a > 0) glow(lx, ly, 20 * K, '255,184,96', a * .4); } }); },
            back: t => { paint(t); rays(t, W / 2, H * .34, 1); sparks(t, 60, 1, 20); },
            camp: t => { paint(t); lamp(t, .5, .72, .22, .24, '255,150,70', 1.8); sparks(t, 26, .9, 14); stars(t, .2, 30); },
            radio: t => { paint(t); const b = Math.floor(t * 9) % 7 ? 1 : .55; add(() => { for (let i = 0; i < 22; i++) { const [px, py] = at(.12 + R[i] * .76, .12 + R[i + 50] * .4); glow(px, py, (18 + R[i + 30] * 30) * K, '255,180,80', (.12 + .1 * Math.sin(t * 3 + i)) * b); } }); const [mx, my] = at(.5, .3); for (let i = 0; i < 2; i++) ring(mx, my, (t / 2.6 + i / 2) % 1, 340 * K, '255,196,110', .7); },
            queen: t => { paint(t); const [px, py] = at(.5, .5); for (let i = 0; i < 3; i++) ring(px, py, (t / 3.4 + i / 3) % 1, Math.max(W, H) * .6, '255,190,110', .7); add(() => { for (let i = 0; i < 26; i++) { const q = (t / (9 + R[i] * 6) + R[i + 90]) % 1; glow(W * R[i + 55], H * .8 * q, 3 * K, '190,205,255', Math.sin(q * 3.14) * .5); } }); },
            fleet: t => { const f = flash(t, 4.4); paint(t); sway(t, .5, .98, 1.1, .5); const [lx, ly] = at(.44 + R[Math.floor(t / 4.4) % 40] * .12, .26); add(() => glow(lx, ly, 330 * S0, '196,206,255', f * .75)); flare(f * .22); add(() => { for (let i = 0; i < 34; i++) { const [px, py] = at(.32 + R[i] * .36, .5 + R[i + 60] * .4), a = Math.sin(t * (.8 + R[i + 9]) + i * 2); if (a > 0) glow(px, py, 16 * K, '255,186,96', a * .35); } }); },
            pier: t => { const f = flash(t, 4.8); paint(t, Math.sin(t * 1.2) * 2 * K, 0); sway(t, .6, .8, 1.4, 1.1); flare(f * .32); x.strokeStyle = 'rgba(206,218,250,.4)'; x.lineWidth = 1.1; x.beginPath(); for (let i = 0; i < 110; i++) { const py = (R[i] * H + t * 1050 * (1 + R[i + 50] * .4)) % (H + 40) - 20, px = ((R[i + 120] * W * 1.4 - py * .5 + W * 2) % (W * 1.4)) - W * .1; x.moveTo(px, py); x.lineTo(px - 11, py + 22); } x.stroke(); },
        };

        const tick = (n: number) => {
            raf = requestAnimationFrame(tick); const dt = Math.min(.05, (n - last) / 1000), o = now.current; last = n; if (!isUp(im)) t0 = n; const t = Math.max(0, (n - t0) / 1000);
            side += ((o.side ? 1 : 0) - side) * Math.min(1, dt * 3); sun += (o.sun - sun) * Math.min(1, dt * 1.1); mock += ((o.mock ? 1 : 0) - mock) * Math.min(1, dt * (o.mock ? 12 : 5)); joy += ((o.answer ? 1 : 0) - joy) * Math.min(1, dt * 3); lift += ((o.lift ? 1 : 0) - lift) * Math.min(1, dt * 4); if (o.look !== undefined) { aim = aim < 0 ? o.look : aim + (o.look - aim) * Math.min(1, dt * 2.6); aimed += (1 - aimed) * Math.min(1, dt * 2.6); } else aimed += -aimed * Math.min(1, dt * 2.6);
            x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); if (isUp(im)) { S[sc](t); up++; }
            if (before && t < .7) { x.globalAlpha = 1 - t / .7; x.drawImage(before, 0, 0, W, H); x.globalAlpha = 1; }
        };
        raf = requestAnimationFrame(tick);
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); if (up > 2) { const g = sheet(c.width, c.height); g.x.drawImage(c, 0, 0); ghost = g.c; } };
    }, [sc]);
    return <canvas ref={cv} aria-hidden data-hino-scene={sc} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}
