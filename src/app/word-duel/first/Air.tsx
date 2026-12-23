'use client';

import { useEffect, useRef } from 'react';

/** 話の場面の空気(2026-12-23)。湯気・木もれ日・花びら・木くず・蛍・舞う紙。絵の上に うすく重ねる。押す邪魔はしない */
type P = { x: number; y: number; vx: number; vy: number; s: number; t: number; life: number; r: number; w: number; c: string };
type Kind = { n: number; c: string[]; v: [number, number, number, number]; s: [number, number]; from: 'all' | 'low' | 'mid'; shape: 'glow' | 'petal' | 'page'; a: number; sway: number };
const K: Record<string, Kind> = {
    mote: { n: 26, c: ['255,226,150', '255,244,205'], v: [-8, 10, -16, -4], s: [3, 9], from: 'all', shape: 'glow', a: .55, sway: 10 },
    leaf: { n: 16, c: ['196,226,120', '247,214,110'], v: [-46, -16, 24, 52], s: [6, 11], from: 'all', shape: 'petal', a: .8, sway: 26 },
    petal: { n: 24, c: ['255,255,255', '255,238,214'], v: [-10, 30, -34, -10], s: [5, 9], from: 'all', shape: 'petal', a: .85, sway: 24 },
    chip: { n: 30, c: ['255,206,110', '214,150,70'], v: [-60, 60, -80, 40], s: [4, 9], from: 'mid', shape: 'petal', a: .9, sway: 8 },
    fire: { n: 24, c: ['150,255,170', '226,255,150'], v: [-10, 10, -14, 6], s: [5, 12], from: 'all', shape: 'glow', a: .75, sway: 22 },
    blue: { n: 22, c: ['150,200,255', '214,234,255'], v: [-6, 6, -20, -6], s: [4, 10], from: 'low', shape: 'glow', a: .7, sway: 18 },
    page: { n: 12, c: ['250,248,240', '214,210,226'], v: [-16, 16, 16, 40], s: [11, 24], from: 'all', shape: 'page', a: .6, sway: 34 },
    sea: { n: 20, c: ['255,255,255', '205,238,255'], v: [30, 80, -14, 8], s: [3, 8], from: 'all', shape: 'glow', a: .5, sway: 12 },
    // 場面に合わせた動き(2026-12-24): 鳥のように横切る紙の群れ / 空へ舞い上がる手紙 / 茶わんの湯気 / とけて谷へ帰る声 / 峠の吹雪
    flock: { n: 30, c: ['252,250,244', '226,224,236'], v: [70, 170, -34, 30], s: [10, 22], from: 'all', shape: 'page', a: .85, sway: 46 },
    rise: { n: 24, c: ['255,250,236', '255,226,170'], v: [-18, 18, -110, -46], s: [9, 19], from: 'low', shape: 'page', a: .85, sway: 30 },
    steam: { n: 12, c: ['255,255,255', '255,244,226'], v: [-4, 4, -30, -14], s: [22, 46], from: 'mid', shape: 'glow', a: .2, sway: 12 },
    dawn: { n: 36, c: ['255,232,160', '255,250,226'], v: [-12, 12, -40, -12], s: [4, 11], from: 'low', shape: 'glow', a: .85, sway: 16 },
    snow: { n: 60, c: ['255,255,255', '226,238,255'], v: [50, 130, 70, 150], s: [2, 5], from: 'all', shape: 'glow', a: .85, sway: 26 },
};
export default function Air({ kind }: { kind: string }) {
    const cv = useRef<HTMLCanvasElement | null>(null);
    useEffect(() => {
        const k = K[kind], c = cv.current, g = c?.getContext('2d'); if (!k || !c || !g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const d = Math.min(1.5, window.devicePixelRatio || 1), fit = () => { c.width = c.clientWidth * d; c.height = c.clientHeight * d; }; fit(); window.addEventListener('resize', fit);
        const rnd = (a: number, b: number) => a + Math.random() * (b - a), W = () => c.width / d, H = () => c.height / d;
        const make = (first: boolean): P => ({ x: k.from === 'mid' ? W() * rnd(.2, .8) : rnd(0, W()), y: H() * (k.from === 'low' ? rnd(.45, .8) : k.from === 'mid' ? rnd(.25, .6) : rnd(0, .8)), vx: rnd(k.v[0], k.v[1]), vy: rnd(k.v[2], k.v[3]), s: rnd(...k.s), life: rnd(3, 6), t: first ? rnd(0, 3) : 0, r: rnd(0, 6), w: rnd(-1.6, 1.6), c: k.c[Math.random() * k.c.length | 0] });
        const ps = Array.from({ length: k.n }, () => make(true)); let id = 0, last = performance.now();
        const step = (now: number) => {
            const dt = Math.min(.05, (now - last) / 1000); last = now; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W(), H());
            ps.forEach((p, i) => {
                p.t += dt; if (p.t > p.life) { ps[i] = make(false); return; } p.x += (p.vx + Math.sin(p.t * 1.7 + p.r) * k.sway) * dt; p.y += p.vy * dt; const a = Math.sin(Math.PI * p.t / p.life) * k.a;
                if (k.shape === 'glow') { const q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); q.addColorStop(0, `rgba(${p.c},${a})`); q.addColorStop(.3, `rgba(${p.c},${a * .5})`); q.addColorStop(1, `rgba(${p.c},0)`); g.fillStyle = q; g.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); return; }
                g.save(); g.translate(p.x, p.y); g.rotate(p.r + p.t * p.w); g.scale(1, .35 + Math.abs(Math.cos(p.t * 1.9 + p.r)) * .65); g.fillStyle = `rgba(${p.c},${a})`;
                if (k.shape === 'page') g.fillRect(-p.s * .38, -p.s / 2, p.s * .76, p.s); else { g.beginPath(); g.ellipse(0, 0, p.s / 2, p.s / 4, 0, 0, 7); g.fill(); } g.restore();
            }); id = requestAnimationFrame(step);
        }; id = requestAnimationFrame(step);
        return () => { cancelAnimationFrame(id); window.removeEventListener('resize', fit); };
    }, [kind]);
    return <canvas ref={cv} aria-hidden data-air={kind} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}
