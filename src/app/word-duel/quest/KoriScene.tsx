'use client';
/**
 * 第3部2話め「四十年おそい放送」(コオリノスケ)の景色。描きおろした絵(public/duel/kori、作り方は scripts/duel-kori-art.mjs)を、
 * 場面ごとに決めた道すじでカメラを動かし、オーロラ・雪・波・稲妻・氷のかけらを その場で重ねる。
 * 大将軍(gate)だけは 同じ絵の3つの段階を重ねていて、放送を聞き分けるたびに 四十年ぶんの氷が割れていく。
 */
import { useEffect, useRef } from 'react';

export type Scene = 'storm' | 'boat' | 'north' | 'title' | 'drop' | 'stand' | 'gate' | 'listen' | 'sleep' | 'sunk' | 'fall' | 'feet' | 'ask' | 'axe' | 'voice' | 'call' | 'melt' | 'sky' | 'turn' | 'wave' | 'step' | 'slide' | 'freeze' | 'back' | 'morning' | 'mic' | 'asleep' | 'window' | 'grip' | 'fox';
/** thaw = 割れた氷(0〜6) / no = 言っていない事を選んだ / hit = いま1つ聞き取れた回数 / side = 前に人が立っている / trial = 上だけに寄せて見せる / lift = 解説を出している / look = この行で見せたい横の場所(0〜1) / word = 凍って落ちてくる言葉 */
export type View = { thaw: number; no?: boolean; hit?: number; side?: boolean; trial?: boolean; lift?: boolean; look?: number; word?: string };

const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', TAU = Math.PI * 2;
const cl = (v: number) => Math.max(0, Math.min(1, v)), ez = (v: number) => { const t = cl(v); return t * t * (3 - 2 * t); };
const R = Array.from({ length: 512 }, (_, i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); });

const IMG: Record<string, HTMLImageElement> = {};
const img = (src: string) => { if (!IMG[src]) { const i = new Image(); i.src = src; IMG[src] = i; } return IMG[src]; };
const isUp = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
export const GENERAL = '/monster/m158.webp', FIRST = '/duel/kori/storm.webp';
const FILE: Partial<Record<Scene, string>> = { title: 'north', call: 'voice' };
const at0 = (n: string) => img(`/duel/kori/${n}.webp`), pic = (s: Scene) => at0(FILE[s] || s);
const OPEN: Scene[] = ['storm', 'boat', 'north', 'drop', 'stand', 'gate', 'listen', 'sleep', 'sunk', 'fall', 'feet', 'ask', 'axe', 'voice', 'melt', 'sky', 'turn', 'wave', 'step', 'slide', 'freeze', 'back', 'morning', 'mic', 'asleep'], AFTER: Scene[] = ['window', 'grip', 'fox'];
/** 話の順に、先に読んでおく */
export const warmScene = (after: boolean) => { img(GENERAL); for (const s of after ? AFTER : OPEN) pic(s); if (!after) { at0('gate2'); at0('gate3'); } };

/** カメラの道すじ。[はじめの寄り, おわりの寄り, はじめの横, おわりの横, はじめの縦, おわりの縦, 秒] 横と縦は 絵の中の場所(0〜1) */
const CAM: Record<Scene, [number, number, number, number, number, number, number]> = {
    storm: [1.3, 1, .5, .5, .6, .3, 9], boat: [1.04, 1.18, .56, .54, .2, .2, 12], north: [1.4, 1, .5, .5, 0, .5, 10], title: [1, 1.1, .5, .5, .3, .3, 16], drop: [1.02, 1.14, .5, .5, .5, .5, 12],
    stand: [1.5, 1, .5, .49, 0, .4, 6], gate: [1, 1.04, .5, .5, .3, .3, 20], listen: [1.04, 1.14, .56, .58, .5, .5, 14], sleep: [1.06, 1.12, .62, .6, .5, .5, 9], sunk: [1, 1.08, .42, .5, .4, .5, 13],
    fall: [1.35, 1, .5, .5, 0, .4, 7], feet: [1, 1.1, .5, .5, .3, .7, 13], ask: [1.18, 1.02, .4, .6, .2, .3, 8], axe: [1.24, 1.02, .55, .58, .8, .3, 5], voice: [1.02, 1.2, .5, .5, .5, .5, 14], call: [1.1, 1.24, .5, .5, .5, .5, 14],
    melt: [1.02, 1.2, .52, .52, .2, .3, 14], sky: [1.5, 1, .51, .51, .1, .3, 6], turn: [1.3, 1, .49, .49, .3, .5, 9], wave: [1.5, 1, .51, .51, .1, .3, 6], step: [1.34, 1, .52, .52, .9, .1, 5], slide: [1, 1.24, .5, .5, .4, .5, 5],
    freeze: [1.45, 1, .5, .5, .7, .3, 12], back: [1.02, 1.12, .5, .5, .3, .3, 14], morning: [1.02, 1.1, .5, .48, .4, .4, 14], mic: [1.02, 1.14, .47, .47, .2, .2, 14], asleep: [1.14, 1, .54, .54, .4, .5, 18],
    window: [1.02, 1.16, .42, .47, .2, .2, 14], grip: [1.4, 1, .5, .5, .9, .1, 7], fox: [1.02, 1.18, .5, .5, .2, .2, 16],
};
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return { c, x: c.getContext('2d')! }; };
/** 凍った言葉。1回だけ描いて使い回す */
const iced: Record<string, HTMLCanvasElement> = {};
const ice = (txt: string, z: number) => iced[txt + z] ||= (() => { const g = sheet(txt.length * z * 1.08 + 44, z * 1.7 + 30), x = g.x, cx = g.c.width / 2, cy = g.c.height / 2, f = x.createLinearGradient(0, cy - z * .5, 0, cy + z * .5); f.addColorStop(0, '#FFFFFF'); f.addColorStop(.45, '#BDEBFF'); f.addColorStop(.55, '#6FB9EE'); f.addColorStop(1, '#D9F6FF'); x.font = `900 ${z}px ${serif}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(20,60,110,.9)'; x.lineWidth = z * .24; x.shadowColor = '#7FD0FF'; x.shadowBlur = 16; x.strokeText(txt, cx, cy); x.shadowBlur = 0; x.strokeStyle = '#A9E2FF'; x.lineWidth = z * .12; x.strokeText(txt, cx, cy); x.fillStyle = f; x.fillText(txt, cx, cy); return g.c; })();
/** オーロラの光の帯1本。縁を ぼかした絵を 1回だけ作って のばして使う */
const veils: Record<string, HTMLCanvasElement> = {};
const veil = (col: string) => veils[col] ||= (() => { const g = sheet(64, 128), x = g.x, h = x.createLinearGradient(0, 0, 64, 0), v = x.createLinearGradient(0, 0, 0, 128); for (const [p, a] of [[0, 0], [.25, .28], [.5, 1], [.75, .28], [1, 0]]) h.addColorStop(p, `rgba(${col},${a})`); x.fillStyle = h; x.fillRect(0, 0, 64, 128); x.globalCompositeOperation = 'destination-in'; for (const [p, a] of [[0, 0], [.35, .55], [.65, 1], [1, 0]]) v.addColorStop(p, `rgba(0,0,0,${a})`); x.fillStyle = v; x.fillRect(0, 0, 64, 128); return g.c; })();
/** 丸い光。色ごとに 1回だけ作って のばして使う */
const orbs: Record<string, HTMLCanvasElement> = {};
const orb = (col: string) => orbs[col] ||= (() => { const g = sheet(128, 128), h = g.x.createRadialGradient(64, 64, 0, 64, 64, 64); h.addColorStop(0, `rgba(${col},1)`); h.addColorStop(1, `rgba(${col},0)`); g.x.fillStyle = h; g.x.fillRect(0, 0, 128, 128); return g.c; })();
let ghost: HTMLCanvasElement | null = null;

export default function KoriScene({ sc, v }: { sc: Scene; v: View }) {
    const cv = useRef<HTMLCanvasElement | null>(null), now = useRef(v); now.current = v;
    useEffect(() => {
        const c = cv.current, x = c?.getContext('2d'); if (!c || !x) return;
        let raf = 0, W = 0, H = 0, K = 1, last = performance.now(), t0 = last, up = 0, side = now.current.side ? 1 : 0, thaw = now.current.thaw, no = 0, lift = now.current.lift ? 1 : 0, aim = now.current.look ?? -1, aimed = aim < 0 ? 0 : 1, word = '', wt = 0, hits = now.current.hit || 0, ht = -9; const before = ghost, im = pic(sc);
        const fit = () => { const d = Math.min(1.5, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; K = Math.max(.75, Math.min(1.9, W / 390, H / 700)); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; fit(); window.addEventListener('resize', fit);
        let S0 = 1, X0 = 0, Y0 = 0; const at = (u: number, w: number): [number, number] => [X0 + u * 1536 * S0, Y0 + w * 1024 * S0];
        const paint = (t: number, dx = 0, dy = 0, zz = 0) => {
            const [a, b, fa, fb, ya, yb, s] = CAM[sc], p = 1 - Math.exp(-t / s * 2.6), z = a + (b - a) * p + zz, m = 1.012; S0 = Math.max(W / 1536, H / 1024) * z * m; const w = 1536 * S0, h = 1024 * S0;
            X0 = Math.min(0, Math.max(W - w, W / 2 - ((fa + (fb - fa) * p) * (1 - aimed) + aim * aimed + side * .07) * w)) + dx; Y0 = -(h - H) * (ya + (yb - ya) * p) + dy; if (dx || dy) { X0 = Math.min(0, Math.max(W - w, X0)); Y0 = Math.min(0, Math.max(H - h, Y0)); } x.drawImage(im, X0, Y0, w, h);
        };
        const add = (f: () => void) => { x.save(); x.globalCompositeOperation = 'lighter'; f(); x.restore(); };
        const glow = (px: number, py: number, r: number, col: string, a = 1) => { if (a <= .004 || r <= 0) return; const g = x.globalAlpha; x.globalAlpha = g * Math.min(1, a); x.drawImage(orb(col), px - r, py - r, r * 2, r * 2); x.globalAlpha = g; };
        const lamp = (t: number, u: number, w: number, r: number, a: number, col = '255,170,90', sp = 1) => { const [px, py] = at(u, w), n = .72 + .16 * Math.sin(t * 2.3 * sp + u * 40) + .12 * Math.sin(t * 7.1 * sp + w * 30); add(() => glow(px, py, r * 1536 * S0, col, a * n)); };
        /** 絵の その高さの帯だけを 横にゆらす(水・かげろう) */
        const sway = (t: number, w0: number, w1: number, am: number, sp = 1, both = false) => { const [, y0] = at(0, w0), [, y1] = at(0, w1), st = 3; for (let y = Math.max(0, y0); y < Math.min(H, y1); y += st) { const q = (y - y0) / (y1 - y0), o = (Math.sin(y * .21 / S0 - t * 2.1 * sp) + Math.sin(y * .083 / S0 + t * 1.3 * sp) * .7) * am * K * (both ? Math.sin(q * 3.14) : q); if (Math.abs(o) > .15) x.drawImage(im, 0, (y - Y0) / S0, 1536, st / S0, X0 + o, y, 1536 * S0, st + .6); } };
        const flare = (a: number) => { if (a <= .01) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(im, X0, Y0, 1536 * S0, 1024 * S0); x.restore(); };
        const flash = (t: number, e = 5.6) => { const u = (t + .1) % e; return u < .5 ? 0 : u < .6 ? 1 : u < .68 ? .15 : u < .82 ? .8 : u < 1.5 ? (1.5 - u) * .9 : 0; };
        /** 火の粉。下から上へ、風に流れる */
        const sparks = (t: number, n: number, a = 1, wind = 40, y1 = H * .92, col = '#BFE8FF') => add(() => { x.fillStyle = col; for (let i = 0; i < n; i++) { const q = (t / (3.4 + R[i] * 5) + R[i + 90]) % 1, z = (.7 + R[i + 12] * 2.1) * K, px = W * R[i + 55] + Math.sin(t * 1.4 + i * 2) * 16 + q * wind * K, py = y1 * (1 - q); x.globalAlpha = Math.sin(q * 3.14) * a * (.35 + .65 * R[i + 33]) * (.6 + .4 * Math.sin(t * 9 + i)); x.fillRect(px, py, z, z); if (z > 2.2 * K) glow(px, py, z * 4.5, '120,190,255', x.globalAlpha * .5); } x.globalAlpha = 1; });
        const snow = (t: number, n: number, a: number, wind = 420) => { x.fillStyle = '#F2F6FF'; for (let i = 0; i < n; i++) { const d = .4 + R[i + 60] * 1.2, py = (R[i] * H + t * 210 * d) % (H + 20) - 10, px = ((R[i + 120] * W * 1.4 - t * wind * d) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, z = d * 1.7 * K; x.globalAlpha = a * (.35 + .65 * R[i + 200]); x.fillRect(px, py, z * 2.6, z * .9); } x.globalAlpha = 1; };
        /** 音の輪。塗りつぶすと重いので、太さのちがう線を重ねて ぼかす */
        const ring = (px: number, py: number, a: number, r: number, col: string, k = 1) => { if (a <= 0 || a >= 1) return; const e = 1 - (1 - a) ** 2, w = e * r * .2 + 6; add(() => { for (const q of [.8, .3]) { x.strokeStyle = `rgba(${col},${(1 - a) ** 1.6 * .17 * k})`; x.lineWidth = w * q; x.beginPath(); x.arc(px, py, Math.max(1, e * r * .88), 0, TAU); x.stroke(); } }); };
        const stars = (t: number, w1: number, n = 60) => add(() => { for (let i = 0; i < n; i++) { const [px, py] = at(R[i], R[i + 200] * w1), a = Math.sin(t * (1 + R[i + 9] * 2) + i); if (a > 0) glow(px, py, 3.6 * K, '226,232,255', a * .85); } });
        const rays = (t: number, px: number, py: number, k: number, c = '170,220,255') => add(() => { const L = Math.max(W, H); x.translate(px, py); for (let i = 0; i < 12; i++) { const th = i / 12 * TAU + t * .03 + R[i] * .2, wd = .03 + R[i + 9] * .05, g = x.createRadialGradient(0, 0, 30 * K, 0, 0, L * (.45 + R[i + 21] * .5)); g.addColorStop(0, `rgba(${c},${.16 * k})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, L, th - wd, th + wd); x.fill(); } });
        /** オーロラの幕。絵のオーロラの上で、光の帯だけが ゆれて流れる */
        const aurora = (t: number, a: number, u0: number, u1: number, w0: number, w1: number, cols = ['90,255,190', '120,190,255', '200,120,255']) => add(() => { const [, py] = at(0, w0), [, qy] = at(0, w1); for (let i = 0; i < 6; i++) { const u = u0 + (u1 - u0) * ((i + .5) / 6 + Math.sin(t * .23 + i * 1.9) * .06), [px] = at(u, 0), wd = (230 + R[i] * 220) * S0 * 1.6; x.save(); x.globalAlpha = Math.min(1, a * (1 + Math.sin(t * (.5 + R[i + 9] * .6) + i * 2.1))); x.transform(1, 0, Math.sin(t * .4 + i) * .16, 1, px, py); x.drawImage(veil(cols[i % 3]), -wd / 2, 0, wd, qy - py); x.restore(); } });
        /** しずかに降る雪 */
        const flakes = (t: number, n: number, a: number, wind = 14) => { x.fillStyle = '#F2F8FF'; for (let i = 0; i < n; i++) { const d = .4 + R[i + 60] * 1.1, py = (R[i] * H + t * 34 * d) % (H + 20) - 10, px = ((R[i + 120] * W + t * wind * d + Math.sin(t * .8 + i) * 12) % (W + 20) + W + 20) % (W + 20) - 10, z = d * 1.9 * K; x.globalAlpha = a * (.35 + .65 * R[i + 200]); x.fillRect(px, py, z, z); } x.globalAlpha = 1; };
        /** 飛び散る氷のかけら。a = 割れてからの秒 */
        const shards = (cx: number, cy: number, a: number, n: number, sp: number, col = '#CDEFFF') => { if (a < 0 || a > 2.4) return; x.fillStyle = col; for (let i = 0; i < n; i++) { const th = R[i + 40] * TAU, v0 = sp * (.25 + R[i + 80]), px = cx + Math.cos(th) * v0 * a, py = cy + Math.sin(th) * v0 * a * .8 + 320 * K * a * a, z = (3 + R[i + 99] * 11) * K; x.save(); x.globalAlpha = cl(2.4 - a) * .9; x.translate(px, py); x.rotate(i + a * (3 + R[i] * 6)); x.beginPath(); x.moveTo(-z, 0); x.lineTo(0, -z * .45); x.lineTo(z * .9, z * .1); x.lineTo(0, z * .4); x.fill(); x.restore(); } x.globalAlpha = 1; };
        const rain = (t: number, a = .4) => { x.strokeStyle = `rgba(206,222,250,${a})`; x.lineWidth = 1.1; x.beginPath(); for (let i = 0; i < 110; i++) { const py = (R[i] * H + t * 1050 * (1 + R[i + 50] * .4)) % (H + 40) - 20, px = ((R[i + 120] * W * 1.4 - py * .5 + W * 2) % (W * 1.4)) - W * .1; x.moveTo(px, py); x.lineTo(px - 11, py + 22); } x.stroke(); };
        const lamps = (t: number, u0: number, u1: number, w0: number, w1: number, n = 30) => add(() => { for (let i = 0; i < n; i++) { const [px, py] = at(u0 + R[i] * (u1 - u0), w0 + R[i + 60] * (w1 - w0)), a = Math.sin(t * (.8 + R[i + 9]) + i * 2); if (a > 0) glow(px, py, 16 * K, '255,186,96', a * .34); } });
        const boom = (t: number, at1: number, len: number) => cl((t - at1) * 12) * Math.max(0, 1 - Math.max(0, t - at1) / len);

        const gate = (t: number) => {
            const o = now.current, b = at0('gate2'), d = at0('gate3'), p2 = ez(thaw / 3), p3 = ez((thaw - 3) / 3), layer = (i: HTMLImageElement, a: number) => { if (a > .01 && isUp(i)) { x.globalAlpha = a; x.drawImage(i, X0, Y0, 1536 * S0, 1024 * S0); x.globalAlpha = 1; } }, q = boom(t, ht, .7);
            if (o.trial) { const e = ez(lift); S0 = Math.max(H * (.68 - .1 * e) / 1024, W / 1536); X0 = W / 2 - 768 * S0 + Math.sin(t * 53) * q * 7; Y0 = -8 * K + Math.cos(t * 47) * q * 5 - e * 30 * S0; x.drawImage(im, X0, Y0, 1536 * S0, 1024 * S0); } else paint(t);
            if (p3 < 1) layer(b, p2); layer(d, p3); aurora(t, .13, .05, .95, 0, .5);
            const [cx, cy] = at(.5, thaw < 3 ? .42 : .68), [ex, ey] = at(.5, .17), [fx, fy] = at(.5, .84); if (no > .02) add(() => { glow(ex, ey, 120 * S0, '120,190,255', no * .32); });
            if (p3 > .1 && o.trial) add(() => glow(fx, fy, 190 * S0, '255,220,150', p3 * (.34 + .12 * Math.sin(t * 1.8))));
            flakes(t, 40, .6); if (ht > 0) { shards(cx, cy, t - ht, 60, 420 * K); flare(q * .4); }
            if (o.trial) { const e = Y0 + 1024 * S0, y = Math.min(e, H * .7), g = x.createLinearGradient(0, y - H * .2, 0, y); g.addColorStop(0, 'rgba(5,11,24,0)'); g.addColorStop(1, '#050B18'); x.fillStyle = g; x.fillRect(0, y - H * .2, W, H); }
        };

        // ── 場面 ──
        const S: Record<Scene, (t: number) => void> = {
            storm: t => { const f = flash(t, 4.2); paint(t, Math.sin(t * .9) * 4 * K, 0); sway(t, .5, .98, 2, .9); const [lx, ly] = at(.42 + R[Math.floor(t / 4.2) % 40] * .16, .24); add(() => glow(lx, ly, 380 * S0, '200,206,255', f * .75)); flare(.12 + f * .25); lamps(t, .1, .9, .45, .62, 40); lamp(t, .5, .535, .05, .5, '255,190,100', 1.4); rain(t, .28); },
            boat: t => { const r = Math.sin(t * 1.3); paint(t, r * 5 * K, 0, .03 + Math.sin(t * .9) * .008); sway(t, .62, 1, 3, 1.3); flare(.7); lamp(t, .855, .53, .1, .5, '255,180,90', 1.6); add(() => { for (let i = 0; i < 40; i++) { const q = (t / (.7 + R[i] * .6) + R[i + 40]) % 1, [px, py] = at(.33 + R[i + 80] * .16, .78); glow(px - q * 90 * K * R[i + 7], py - Math.sin(q * 3.14) * 90 * K * R[i + 20], 3.5 * K, '220,236,255', (1 - q) * .7); } }); rain(t, .3); },
            north: t => { paint(t); aurora(t, .2, 0, .85, .02, .66); stars(t, .3, 40); for (let i = 0; i < 34; i++) { const q = (t / (9 + R[i] * 8) + R[i + 90]) % 1, px = W * R[i + 55], py = H * (q * 1.1 - .05), z = (3 + R[i + 12] * 6) * K, a = Math.sin(q * 3.14) * (.5 + .5 * Math.sin(t * 2 + i * 3)); x.save(); x.globalAlpha = Math.max(0, a); x.translate(px, py); x.strokeStyle = '#D6F4FF'; x.lineWidth = 1.2; for (let k = 1; k < 4; k++) { x.beginPath(); x.ellipse(0, 0, z * k * .5, z * k * .2, R[i] * 3 + t * .2, 0, TAU); x.stroke(); } x.restore(); } },
            title: t => { S.north(t); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(4,10,24,.3)'); g.addColorStop(.5, 'rgba(4,10,24,.18)'); g.addColorStop(1, 'rgba(4,10,24,.76)'); x.fillStyle = g; x.fillRect(0, 0, W, H); },
            drop: t => {
                paint(t); flare(.34); aurora(t, .16, .1, .9, 0, .36); flakes(t, 36, .6);
                const w = now.current.word; if (w && w !== word) { word = w; wt = t; } if (!word) return; const a = t - wt - .25, g = ice(word, Math.round(62 * Math.min(1.5, K))), [mx, my] = at(.455, .27), [, fy] = at(0, .635); if (a < 0) return;
                // 口から出る → 凍る → 足に落ちて はねる
                const s = Math.min(1, a / .3), T = .62, d = a - .55, land = fy - my, px = mx + (d > T ? Math.min(1, (d - T) / .5) * -26 * K : 0), py = d < 0 ? my - 6 * K * s : d < T ? my + land * (d / T) ** 2 : fy - Math.abs(Math.sin(Math.min(1, (d - T) / .5) * 3.14)) * 40 * K, rot = d < 0 ? 0 : d < T ? -.1 * d / T : -.1 - Math.min(1, (d - T) / .5) * .16;
                x.save(); x.translate(px, py); x.rotate(rot); x.scale(.4 + .6 * s, .4 + .6 * s); x.globalAlpha = s; x.drawImage(g, -g.width / 2, -g.height / 2); x.restore(); x.globalAlpha = 1; if (d > T) shards(px, fy, d - T, 26, 210 * K);
            },
            stand: t => { const q = boom(t, .3, 1.2); paint(t, Math.sin(t * 50) * q * 5, 0); const [mx, my] = at(.49, .19); add(() => glow(mx, my, 420 * S0, '214,232,255', .03 + .02 * Math.sin(t))); aurora(t, .16, .1, .9, .05, .55); flakes(t, 70, .8, 40); },
            gate,
            listen: t => { paint(t); aurora(t, .1, .05, .95, 0, .4); stars(t, .4, 50); lamp(t, .7, .62, .12, .5, '255,180,90', 1.2); for (let i = 0; i < 2; i++) { const [px, py] = at(.7, .62); ring(px, py, (t / 3 + i / 2) % 1, 190 * K, '255,206,130', .8); } add(() => { for (let i = 0; i < 9; i++) { const q = (t / 3.4 + i / 9) % 1, [px, py] = at(.625, .46); glow(px + Math.sin(q * 6 + i) * 6 * K, py - q * 70 * K, (7 + q * 12) * K, '220,236,255', Math.sin(q * 3.14) * .16); } }); },
            sleep: t => { paint(t, 0, 0, Math.sin(t * 1.4) * .005); stars(t, .35, 50); const f = flash(t, 3.6), [lx, ly] = at(.72, .36); add(() => glow(lx, ly, 200 * S0, '255,214,170', f * .8)); lamp(t, .222, .62, .1, .5, '255,180,90', 1.2); for (let i = 0; i < 3; i++) { const q = (t / 3.2 + i / 3) % 1, [px, py] = at(.61, .33), z = Math.round((15 + i * 5) * K); x.globalAlpha = Math.sin(q * 3.14) * .85; x.fillStyle = '#DDF1FF'; x.font = `900 ${z}px ${serif}`; x.fillText('ぐう', px + q * 44 * K + i * 6, py - q * 80 * K); } x.globalAlpha = 1; },
            sunk: t => { paint(t); sway(t, .5, .8, 1.2, .5); flare(.16); lamp(t, .745, .66, .05, .4, '255,180,90', 1.6); flakes(t, 90, .8, 30); },
            fall: t => { paint(t); const [px, py] = at(.505, .25); add(() => { glow(px, py, 260 * S0, '190,226,255', .2 + .08 * Math.sin(t * 2)); glow(px, py, 80 * S0, '255,236,190', .22); }); for (let i = 0; i < 2; i++) ring(px, py, (t / 3 + i / 2) % 1, 260 * K, '180,220,255', .8); flakes(t, 110, .85, 10); },
            feet: t => { paint(t, Math.sin(t * 1.2) * 2 * K, 0); const [px, py] = at(.5, .73); add(() => { glow(px, py, 260 * S0, '255,226,160', .16 + .08 * Math.sin(t * 1.7)); glow(px, py, 90 * S0, '255,246,214', .12); }); snow(t, 110, .5, 520); },
            ask: t => { paint(t); const [px, py] = at(.755, .27); add(() => glow(px, py, 150 * S0, '130,200,255', .26 + .1 * Math.sin(t * 2.4))); snow(t, 70, .4, 260); },
            axe: t => { const q = boom(t, .12, 1.3); paint(t, Math.sin(t * 57) * q * 11, Math.cos(t * 49) * q * 10, q * .04); const [px, py] = at(.42, .72); for (let i = 0; i < 3; i++) ring(px, py, (t - .15 - i * .18) / 1.2, Math.max(W, H), '180,226,255', 1.5); add(() => glow(px, py, 300 * S0, '130,206,255', .2 + q * .5)); flare(q * .6); shards(px, py, t - .14, 80, 560 * K); flakes(t, 60, .7); },
            voice: t => { paint(t); const [px, py] = at(.505, .5); add(() => { glow(px, py, 420 * S0, '255,214,140', .13 + .07 * Math.sin(t * 1.6)); glow(px, py, 200 * S0, '255,240,200', .1 + .06 * Math.sin(t * 2.3)); }); for (let i = 0; i < 2; i++) ring(px, py, (t / 3.4 + i / 2) % 1, 300 * K, '255,226,170', .7); sparks(t, 20, .7, 6, H * .9, '#FFE7B8'); }, call: t => S.voice(t),
            melt: t => { paint(t); flare(.12); const [px, py] = at(.515, .39); add(() => { glow(px, py, 420 * S0, '255,206,120', .14 + .06 * Math.sin(t * 2.1)); glow(px, py, 130 * S0, '255,246,214', .16); }); rays(t, px, py, .45, '255,214,140'); x.fillStyle = '#FFE9BE'; for (let i = 0; i < 6; i++) { const q = (t / 1.5 + i / 6) % 1, [dx, dy] = at(.5 + (R[i] - .5) * .035, .47), z = 2.2 * K; x.globalAlpha = 1 - q; x.fillRect(dx, dy + q * q * 300 * S0, z, z * 2.6); } x.globalAlpha = 1; flakes(t, 40, .6); },
            sky: t => { const q = boom(t, .1, 1.8); paint(t, Math.sin(t * 47) * q * 4, Math.cos(t * 41) * q * 4); const [px, py] = at(.51, .22); flare(q * .3); aurora(t, .1, .1, .9, 0, .55, ['150,255,170', '255,226,140', '120,230,220']); for (let i = 0; i < 3; i++) ring(px, py, t > .1 ? ((t - .1) / 3.4 + i / 3) % 1 : 0, Math.max(W, H) * 1.1, '255,232,160', .9); add(() => glow(px, py, 560 * S0, '255,226,150', .04 + q * .16)); lamps(t, .02, .98, .68, .78, 30); sparks(t, 40, .9, 0, H * .9, '#FFF0C0'); },
            turn: t => { paint(t); sway(t, .5, 1, 1.4, .7); flare(.12); aurora(t, .16, .1, .9, 0, .4, ['150,255,170', '255,226,140', '120,230,220']); lamps(t, .2, .8, .45, .95, 60); },
            wave: t => { const q = Math.max(0, 1 - Math.abs(t - 1) / 1.4), f = flash(t, 3.8); paint(t, Math.sin(t * 43) * (2 + q * 7), Math.cos(t * 39) * (2 + q * 6), q * .03); sway(t, .2, 1, 3, 1.2); const [mx, my] = at(.51, .25); for (let i = 0; i < 4; i++) ring(mx, my, t > .4 ? ((t - .4) / 2.6 + i / 4) % 1 : 0, Math.max(W, H), '255,206,110', 1.3); add(() => glow(mx, my, 360 * S0, '255,190,90', .2 + .08 * Math.sin(t * 5))); flare(f * .22 + q * .2); rain(t, .4); },
            step: t => { const q = boom(t, .2, 1.6); paint(t, Math.sin(t * 53) * q * 8, Math.cos(t * 47) * q * 8, q * .03); const [px, py] = at(.5, .3); rays(t, px, py, .8); for (let i = 0; i < 2; i++) ring(px, py, (t - .2 - i * .4) / 1.5, Math.max(W, H), '160,220,255', 1.5); aurora(t, .18, .1, .9, 0, .7); flare(q * .45); sparks(t, 80, 1, 30); snow(t, 60, .5, 500); },
            slide: t => { paint(t, Math.sin(t * 61) * 5, Math.cos(t * 53) * 5, Math.sin(t * 9) * .006); const [px, py] = at(.5, .5), L = Math.max(W, H); add(() => { x.strokeStyle = '#DDF4FF'; for (let i = 0; i < 70; i++) { const q = (t * (1.6 + R[i]) + R[i + 40]) % 1, th = R[i + 80] * TAU, r0 = L * (.16 + q * .8), r1 = r0 + L * (.05 + q * .16); x.globalAlpha = q * .6; x.lineWidth = (.7 + R[i + 9] * 2) * K; x.beginPath(); x.moveTo(px + Math.cos(th) * r0, py + Math.sin(th) * r0); x.lineTo(px + Math.cos(th) * r1, py + Math.sin(th) * r1); x.stroke(); } x.globalAlpha = 1; }); },
            freeze: t => { paint(t); const w = Math.max(0, 1 - t / .8), [px, py] = at(.5, .7); aurora(t, .12, .1, .9, 0, .4); stars(t, .3, 60); lamps(t, .15, .85, .66, .86, 30); add(() => { for (let i = 0; i < 40; i++) { const [gx, gy] = at(.12 + R[i] * .76, .1 + R[i + 50] * .5), a = Math.sin(t * (1 + R[i + 9] * 2) + i * 2); if (a > .3) glow(gx, gy, 5 * K, '220,244,255', a * .8); } }); ring(px, py, t / 2.2, Math.max(W, H) * 1.3, '200,236,255', 1.4); if (w > 0) { x.globalAlpha = w; x.fillStyle = '#EAF8FF'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } flakes(t, 40, .7, 6); },
            back: t => { paint(t); aurora(t, .16, .05, .95, 0, .7); rays(t, W / 2, H * .34, 1); sparks(t, 50, 1, 12); },
            morning: t => { paint(t); const [px, py] = at(.5, .2); add(() => glow(px, py, 520 * S0, '255,226,170', .12 + .03 * Math.sin(t))); add(() => { for (let i = 0; i < 16; i++) { const q = (t / (4 + R[i] * 2) + i / 16) % 1, [sx, sy] = at(.3 + (i % 4) * .13, .6); glow(sx + Math.sin(q * 5 + i) * 10 * K, sy - q * 120 * K, (12 + q * 22) * K, '255,244,226', Math.sin(q * 3.14) * .1); } }); sparks(t, 16, .7, 8, H * .9, '#FFF4D8'); },
            mic: t => { paint(t); flare(.22); lamp(t, .235, .37, .1, .45, '255,190,110', 1); lamp(t, .24, .11, .1, .3, '255,190,110', 1); for (let i = 0; i < 2; i++) { const [px, py] = at(.375, .42); ring(px, py, (t / 3.6 + i / 2) % 1, 260 * K, '255,216,150', .7); } },
            asleep: t => { paint(t, 0, 0, Math.sin(t * 1.2) * .004); aurora(t, .13, .05, .95, 0, .5); stars(t, .45, 90); lamp(t, .69, .79, .07, .4, '255,180,90', 1); flakes(t, 34, .7, 5); },
            window: t => { paint(t); aurora(t, .14, 0, 1, 0, .5, ['150,255,170', '255,226,140', '120,230,220']); const [px, py] = at(.24, .32); add(() => glow(px, py, 460 * S0, '150,255,190', .1 + .05 * Math.sin(t * 1.2))); sparks(t, 26, .7, -20, H * .8, '#E8F8C8'); },
            grip: t => { const q = Math.max(0, 1 - Math.abs(t - .8) / 1.1); paint(t, Math.sin(t * 47) * q * 7, Math.cos(t * 41) * q * 6, q * .02); const [mx, my] = at(.5, .3); for (let i = 0; i < 4; i++) ring(mx, my, t > .3 ? ((t - .3) / 3 + i / 4) % 1 : 0, Math.max(W, H) * .9, '255,200,100', 1.2); flare(q * .3); add(() => glow(mx, my, 420 * S0, '255,180,80', .14 + .06 * Math.sin(t * 2.4))); sparks(t, 40, .9, -10, H * .9, '#FFD27A'); },
            fox: t => { paint(t); stars(t, .45, 70); const [px, py] = at(.5, .3); for (let i = 0; i < 2; i++) ring(px, py, 1 - (t / 4 + i / 2) % 1, 260 * K, '255,220,140', .5); add(() => { for (let i = 0; i < 20; i++) { const q = (t / (7 + R[i] * 5) + R[i + 90]) % 1; glow(W * R[i + 55] + Math.sin(t + i) * 12, H * (.95 - q * .5), 3 * K, '255,236,180', Math.sin(q * 3.14) * .6); } }); },
        };

        const tick = (n: number) => {
            raf = requestAnimationFrame(tick); const dt = Math.min(.05, (n - last) / 1000), o = now.current; last = n; if (!isUp(im)) t0 = n; const t = Math.max(0, (n - t0) / 1000); if ((o.hit || 0) !== hits) { hits = o.hit || 0; ht = t; }
            side += ((o.side ? 1 : 0) - side) * Math.min(1, dt * 3); thaw += (o.thaw - thaw) * Math.min(1, dt * 2.2); no += ((o.no ? 1 : 0) - no) * Math.min(1, dt * (o.no ? 12 : 4)); lift += ((o.lift ? 1 : 0) - lift) * Math.min(1, dt * 4); if (o.look !== undefined) { aim = aim < 0 ? o.look : aim + (o.look - aim) * Math.min(1, dt * 2.6); aimed += (1 - aimed) * Math.min(1, dt * 2.6); } else aimed += -aimed * Math.min(1, dt * 2.6);
            x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); if (isUp(im)) { S[sc](t); up++; }
            if (before && t < .7) { x.globalAlpha = 1 - t / .7; x.drawImage(before, 0, 0, W, H); x.globalAlpha = 1; }
        };
        raf = requestAnimationFrame(tick);
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); if (up > 2) { const g = sheet(c.width, c.height); g.x.drawImage(c, 0, 0); ghost = g.c; } };
    }, [sc]);
    return <canvas ref={cv} aria-hidden data-kori-scene={sc} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}
