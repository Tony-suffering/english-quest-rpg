'use client';

/**
 * はじく場面の作り直し(2026-12-10 本人「見た目とかその他すべてがしょぼすぎるから外した。触ってて楽しくなれば使い道ある。やって」)。
 * 前の Capture.tsx は div を動かしていた。ここは場の全部を canvas 1枚に毎コマ描く。受け取るものと返すものは Capture と同じ。
 *
 * 手触りの芯
 * - 引くと時間が遅くなり、場が暗くなり、少し寄る。道すじは壁と相手に当たる所まで出る。引ききると MAX
 * - 当たった瞬間に止まる(ヒットストップ)。相手は白く光って押され、画面は当たった向きへ揺れる
 * - 相手は上の壁の近くにいる。壁と相手のすき間に入ると連打になる。弱点は1投ごとに場所が変わる(3投目は壁に当てて回り込む)
 * - 立っている仲間に触れると、その子の属性の技が出る(爆炎・追尾弾・雷撃・光線・十字砲)
 * - 結晶に当たると加速して力が溜まり、次の一撃に乗る。属性の有利不利も弾きに効く
 * - 土地ごとの仕掛け: 渡り門(600)・ゆれる盾(700)・割れる氷(800)・両方(900)
 * - 目盛りが満ちたら BREAK(遅くなって寄る)。3投のあと、目盛りがそのまま当たりの確率になって絵が3つ回る
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Reels, { rollSlot, type ReelsHandle, type Sym } from '../spin/Reels';
import { confetti, rim, fxEl } from './Fx';
import { BEATS, type BUnit } from './Battle';
import { tx, en, monName } from './MonKit';

export type CapRes = { caught: boolean; slot: 'jack' | 'reach' | 'miss'; gauge: number; hits: number; maxCombo: number };
type Props = {
    foe: BUnit; team: BUnit[]; kind: 'wild' | 'rival' | 'boss';
    bonus: number; sure: boolean; fresh: boolean; strip: Sym[]; bg: string;
    /** 土地(500〜900)。場の仕掛けが変わる。無ければ 500 */
    land?: number;
    mode?: 'seal' | 'bonus'; prize?: string; z?: number; debug?: boolean;
    /** 場に出す言葉の札(2026-12-20 本人「英語を全然勉強できない」)。当てた札は onWord で返す(判定はしない。当てた = 1段上げる) */
    words?: { id: string; en: string; ja: string }[]; onWord?: (id: string) => void;
    sfx: (n: string) => void; onDone: (r: CapRes) => void;
};

const GOLD = '#F6C85F';
const SHOTS = 3;
/** 目盛りの満タン。2026-12-20 本人「相手が強すぎる」で下げた(数発で満ちる) */
const NEED = { wild: 20, rival: 28, boss: 24 } as const;
/** 目盛りへの効き(全体のさじ加減)と、画面に出す数字の倍率 */
const DMG = .072, SHOW = 31;
type Combo = 'blast' | 'homing' | 'bolt' | 'laser' | 'cross';
const KIND: Record<string, Combo> = { fire: 'blast', earth: 'blast', water: 'homing', ice: 'homing', spirit: 'homing', thunder: 'bolt', sky: 'bolt', grass: 'laser', light: 'laser', dark: 'cross', poison: 'cross' };
const KIND_JA: Record<Combo, string> = { blast: '爆炎', homing: '追尾弾', bolt: '雷撃', laser: '光線', cross: '十字砲' };
const KIND_EN: Record<Combo, string> = { blast: 'Blast', homing: 'Homing Shot', bolt: 'Bolt', laser: 'Laser', cross: 'Cross Fire' };
const kindName = (kd: Combo) => tx(KIND_JA[kd], KIND_EN[kd]);
type Layout = { bump: [number, number][]; ice?: [number, number][]; warp?: [[number, number], [number, number]]; swing?: boolean };
const LANDS: Record<number, Layout[]> = {
    500: [{ bump: [[.12, .46], [.88, .46], [.5, .6]] }, { bump: [[.3, .53], [.7, .53]] }, { bump: [[.5, .47], [.16, .64], [.84, .64]] }],
    600: [{ bump: [[.5, .58]], warp: [[.12, .4], [.88, .7]] }],
    700: [{ bump: [[.5, .66]], swing: true }],
    800: [{ bump: [[.1, .44], [.9, .44]], ice: [[.3, .5], [.5, .56], [.7, .5], [.4, .67], [.6, .67]] }],
    900: [{ bump: [[.5, .62]], warp: [[.1, .44], [.9, .44]], swing: true }],
};
const ORBS: [number, number][] = [[.5, .47], [.2, .38], [.8, .38], [.3, .72], [.7, .72], [.5, .74]];
const FONT = '"Arial Black", "Hiragino Sans", "Noto Sans JP", sans-serif';
const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* 震えない端末 */ } };
const rgbOf = (hex: string): string => { const h = (hex || '#F6C85F').replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
const WHITE = '255,255,255', GLD = '255,214,110';
const R = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const angDiff = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; grow: number; c: string; g: number; drag: number; kind: 0 | 1 | 2 | 3; w: number; rot: number };
type Txt = { x: number; y: number; vx: number; vy: number; life: number; max: number; s: string; size: number; fill: string; stroke: string };
type Line = { pts: number[]; life: number; max: number; c: string; w: number; jag: boolean; seed: number };
type Proj = { x0: number; y0: number; x: number; y: number; t: number; dur: number; bow: number; c: string; dmg: number; wait: number };
/** 1投ごとの予告の色。光る的に当てた瞬間、この確率で確変に入る(虹はどこに当てても入る) */
const LAMP_P = [.02, .1, .3, .7, 1], LAMP_C = ['255,214,110', '96,165,250', '74,222,128', '248,113,113', '255,255,255'], LAMP_JA = ['', 'CHANCE', 'HOT', '激アツ', '虹'], LAMP_EN = ['', 'CHANCE', 'HOT', 'RED HOT', 'RAINBOW'];
const lampName = (i: number) => tx(LAMP_JA[i], LAMP_EN[i]);
const hueRgb = (h: number) => { const f = (n: number) => { const kk = (n + h / 30) % 12; return Math.round(255 * (.62 - .38 * Math.max(-1, Math.min(kk - 3, 9 - kk, 1)))); }; return `${f(0)},${f(8)},${f(4)}`; };
const ART = ['gem', 'shield', 'orb', 'portal', 'ice', 'weak', 'ring', 'circle'];
type Peg = { x: number; y: number; r: number; kind: 'bump' | 'ice' | 'warp' | 'swing'; alive: boolean; flash: number; pair: number; side: number };

export default function Flick({ foe, team: teamIn, kind, bonus, sure, fresh, strip, bg, land = 500, sfx, onDone, mode = 'seal', prize = tx('経験 +30', 'EXP +30'), z = 5000, debug = false, words, onWord }: Props) {
    const seal = mode === 'seal';
    const team = useMemo(() => teamIn.slice(0, 3), [teamIn]);
    const n = Math.max(1, team.length);
    const [phase, setPhase] = useState<'aim' | 'slot' | 'got' | 'gone'>('aim');
    const [shots, setShots] = useState(SHOTS);
    const [slot, setSlot] = useState<'jack' | 'reach' | 'miss' | null>(null);
    const [vw, setVw] = useState(390), [ai, setAi] = useState(0);
    const root = useRef<HTMLDivElement>(null), cvs = useRef<HTMLCanvasElement>(null);
    const barEl = useRef<HTMLDivElement>(null), lagEl = useRef<HTMLDivElement>(null), pctEl = useRef<HTMLSpanElement>(null), barBox = useRef<HTMLDivElement>(null);
    const reels = useRef<ReelsHandle>(null);
    const api = useRef<{ skip: () => void }>({ skip: () => { /* 起動前 */ } });
    const P = useRef({ sfx, onDone, onWord }); P.current = { sfx, onDone, onWord };
    const wq = useRef((words || []).slice(0, 12));

    useEffect(() => {
        const cv = cvs.current, rt = root.current; if (!cv || !rt) return;
        const cx0 = cv.getContext('2d'); if (!cx0) return;
        let cx = cx0;
        const play = (name: string) => P.current.sfx(name);
        // 待ち合わせは場の時計で数える(コマが落ちても順番が狂わない。試し場では早送りできる)
        let clock = 0, queue: { at: number; f: () => void }[] = [];
        const later = (ms: number, f: () => void) => { queue.push({ at: clock + ms, f }); };
        const need = NEED[kind];
        const foeC = rgbOf(foe.color);
        const defs = LANDS[land] || LANDS[500], def = defs[Math.floor(Math.random() * defs.length)];

        // ---- 場の大きさ ----
        let dprCap = 2, slow = 0;   // 重い端末では、描く細かさを 2 → 1.5 → 1 と下げる
        let W = 0, H = 0, dpr = 1, ax = 0, ay = 0, w = 0, h = 0, k = 1, r = 26, RR = 80;
        let base: HTMLCanvasElement | null = null;
        const S = {
            u: [] as { x: number; y: number; used: boolean; pop: number }[], ai: 0, vx: 0, vy: 0, moving: false,
            fx: 0, fy: 0, kx: 0, ky: 0, kvx: 0, kvy: 0, sq: 0, flash: 0, t: 0, wa: Math.PI / 2,
            combo: 0, maxCombo: 0, hits: 0, comboPunch: 0, mult: 1, charge: 0, dmg: (Math.min(95, bonus) / 100) * need, shotDmg: 0, shots: SHOTS,
            stop: 0, lastStop: 0, lastHit: 0, lastWall: 0, lastClick: 0, shotAt: 0, warpAt: 0,
            orb: { x: 0, y: 0, on: false }, pegs: [] as Peg[],
            plates: [] as { x: number; y: number; id: string; en: string; ja: string; alive: boolean; t: number }[], wi: 0, wordsHit: 0,
            drag: null as null | { sx: number; sy: number; id: number; step: number }, aim: { ux: 0, uy: 0, p: 0, on: false }, aimT: 0,
            ts: 1, tsT: 1, zoom: 1, zoomT: 1, cfx: 0, cfy: 0, trauma: 0, shx: 0, shy: 0, white: 0, dim: 0,
            bsq: 0, bnx: 0, bny: 1, spin: 0, hist: [] as number[], advSaid: false, just: false, guardFx: null as null | { x: number; y: number; t: number }, lamp: 0, fever: 0, feverT: 0, fmul: 1.3, feverN: 0, punch: 0, slowUntil: 0, shotHits: 0, rolled: false, extra: false, given: 0, nth: 0, million: false,
            phase: 'aim' as 'aim' | 'break' | 'slot' | 'end', ended: false, hint: true,
            banner: null as null | { s: string; sub: string; life: number; max: number; c: string }, foeOut: null as null | { k: 'seal' | 'flee'; t: number },
            parts: [] as Part[], txts: [] as Txt[], lines: [] as Line[], projs: [] as Proj[], walls: [] as { x: number; y: number; hz: boolean; life: number }[],
        };

        // ---- 絵 ----
        const load = (src: string, done: (i: HTMLImageElement) => void) => { const i = new Image(); i.onload = () => done(i); i.src = src; };
        const art: Record<string, HTMLImageElement | null> = {};
        let foeImg: HTMLImageElement | null = null, foeWhite: HTMLCanvasElement | null = null, bgImg: HTMLImageElement | null = null;
        const disc: (HTMLCanvasElement | null)[] = team.map(() => null), uImg: (HTMLImageElement | null)[] = team.map(() => null);
        const mkDisc = (i: number) => {
            const m = team[i]; if (!m) return; const sz = Math.ceil((r + 14) * 2 * 2), c = document.createElement('canvas'); c.width = c.height = sz; const g = c.getContext('2d'); if (!g) return;
            const q = sz / 2, rr = r * 2, col = rgbOf(m.color);
            if (!art.ring) { g.beginPath(); g.arc(q, q, rr + 5, 0, 7); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); }
            g.beginPath(); g.arc(q, q, rr + 1, 0, 7); g.fillStyle = `rgb(${col})`; g.fill();
            const gr = g.createRadialGradient(q - rr * .3, q - rr * .4, 2, q, q, rr); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, `rgba(${col},.35)`); gr.addColorStop(1, `rgba(${col},.85)`);
            g.beginPath(); g.arc(q, q, rr - 5, 0, 7); g.fillStyle = '#1b1710'; g.fill(); g.fillStyle = gr; g.fill();
            const im = uImg[i]; if (im) { g.save(); g.beginPath(); g.arc(q, q, rr - 5, 0, 7); g.clip(); const s = Math.min((rr * 2.3) / im.width, (rr * 2.3) / im.height); g.drawImage(im, q - im.width * s / 2, q - im.height * s / 2 + rr * .08, im.width * s, im.height * s); g.restore(); }
            const hl = g.createLinearGradient(0, q - rr, 0, q); hl.addColorStop(0, 'rgba(255,255,255,.5)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
            g.beginPath(); g.ellipse(q, q - rr * .5, rr * .7, rr * .36, 0, 0, 7); g.fillStyle = hl; g.fill();
            if (art.ring) g.drawImage(art.ring, q - rr * 1.36, q - rr * 1.36, rr * 2.72, rr * 2.72);
            disc[i] = c;
        };
        const glowCache = new Map<string, HTMLCanvasElement>();
        const glow = (c: string) => {
            let s = glowCache.get(c); if (s) return s;
            s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d')!;
            const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.18, `rgba(${c},.9)`); gr.addColorStop(.5, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`);
            g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glowCache.set(c, s); return s;
        };
        const rrect = (g: CanvasRenderingContext2D, x: number, y: number, ww: number, hh: number, rad: number) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + ww, y, x + ww, y + hh, rad); g.arcTo(x + ww, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + ww, y, rad); g.closePath(); };
        const mkBase = () => {
            const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); const g = c.getContext('2d'); if (!g) return;
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.fillStyle = '#0b0a12'; g.fillRect(0, 0, W, H);
            if (bgImg) { const s = Math.max(W / bgImg.width, H / bgImg.height) * 1.02; g.drawImage(bgImg, (W - bgImg.width * s) / 2, (H - bgImg.height * s) / 2, bgImg.width * s, bgImg.height * s); }
            g.fillStyle = 'rgba(8,7,18,.38)'; g.fillRect(0, 0, W, H);
            const vg = g.createRadialGradient(W / 2, ay + h * .42, Math.min(w, h) * .25, W / 2, ay + h * .5, Math.max(W, H) * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.72)');
            g.fillStyle = vg; g.fillRect(0, 0, W, H);
            // 場の床と結界
            rrect(g, ax + 3, ay + 3, w - 6, h - 6, 22); g.fillStyle = 'rgba(8,10,26,.36)'; g.fill();
            g.save(); rrect(g, ax + 3, ay + 3, w - 6, h - 6, 22); g.clip();
            const fl = g.createRadialGradient(ax + w / 2, ay + h * .3, 10, ax + w / 2, ay + h * .3, h * .7); fl.addColorStop(0, `rgba(${foeC},.2)`); fl.addColorStop(1, `rgba(${foeC},0)`); g.fillStyle = fl; g.fillRect(ax, ay, w, h);
            if (art.circle) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .15; const cs = w * 1.02; g.drawImage(art.circle, ax + w / 2 - cs / 2, ay + h * .58 - cs / 2, cs, cs); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
            g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1;
            for (let i = 1; i < 7; i++) { g.beginPath(); g.ellipse(ax + w / 2, ay + h * .56, i * w * .16, i * w * .16, 0, 0, 7); g.stroke(); }
            for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(ax + w / 2 + Math.cos(a) * w * .16, ay + h * .56 + Math.sin(a) * w * .16); g.lineTo(ax + w / 2 + Math.cos(a) * h, ay + h * .56 + Math.sin(a) * h); g.stroke(); }
            g.restore();
            g.shadowColor = GOLD; g.shadowBlur = 16; rrect(g, ax + 3, ay + 3, w - 6, h - 6, 22); g.strokeStyle = 'rgba(246,200,95,.95)'; g.lineWidth = 2.5; g.stroke();
            g.shadowBlur = 0; rrect(g, ax + 7, ay + 7, w - 14, h - 14, 18); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1; g.stroke();
            base = c;
        };
        const fit = () => {
            const ow = w, oh = h;
            W = window.innerWidth; H = window.innerHeight; dpr = Math.min(dprCap, window.devicePixelRatio || 1);
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            w = Math.min(W, 540); ay = 84; h = Math.max(260, H - ay - 88); ax = (W - w) / 2;
            k = clamp(Math.min(w / 390, h / 640), .7, 1.35); r = 26 * k; RR = Math.min(w * .215, h * .15);
            setVw(w);
            if (!S.u.length) {
                const xs = n === 1 ? [.5] : n === 2 ? [.3, .7] : [.2, .5, .8];
                S.u = xs.map(q => ({ x: w * q, y: h * .87, used: false, pop: 0 }));
                S.pegs = [
                    ...def.bump.map(([a, b]) => ({ x: w * a, y: h * b, r: 15 * k, kind: 'bump' as const, alive: true, flash: 0, pair: -1, side: 0 })),
                    ...(def.ice || []).map(([a, b]) => ({ x: w * a, y: h * b, r: 19 * k, kind: 'ice' as const, alive: true, flash: 0, pair: -1, side: 0 })),
                    ...(def.swing ? [-1, 1].map(sd => ({ x: 0, y: 0, r: 14 * k, kind: 'swing' as const, alive: true, flash: 0, pair: -1, side: sd })) : []),
                ];
                if (def.warp) { const i0 = S.pegs.length; def.warp.forEach(([a, b], i) => S.pegs.push({ x: w * a, y: h * b, r: 17 * k, kind: 'warp', alive: true, flash: 0, pair: i0 + 1 - i, side: 0 })); }
                S.cfx = W / 2; S.cfy = H / 2;
            } else if (ow && (ow !== w || oh !== h)) {
                const qx = w / ow, qy = h / oh;
                S.u.forEach(p => { p.x = clamp(p.x * qx, r, w - r); p.y = clamp(p.y * qy, r, h - r); });
                S.pegs.forEach(p => { p.x *= qx; p.y *= qy; p.r = (p.kind === 'ice' ? 19 : p.kind === 'warp' ? 17 : p.kind === 'swing' ? 14 : 15) * k; });
                S.orb.x *= qx; S.orb.y *= qy;
            }
            team.forEach((_, i) => mkDisc(i)); mkBase();
        };
        fit(); window.addEventListener('resize', fit);
        load(bg, i => { bgImg = i; mkBase(); });
        load(foe.img, i => {
            foeImg = i; const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d');
            if (g) { g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); foeWhite = c; }
        });
        team.forEach((m, i) => load(m.img, im => { uImg[i] = im; mkDisc(i); }));
        ART.forEach(nm => load(`/duel/flick/${nm}.webp`, im => { art[nm] = im; if (nm === 'ring') team.forEach((_, j) => mkDisc(j)); if (nm === 'circle') mkBase(); }));

        // ---- 演出の部品 ----
        const emit = (x: number, y: number, cnt: number, cs: string[], o: { sp?: [number, number]; ang?: [number, number]; life?: [number, number]; size?: [number, number]; kind?: 0 | 1 | 3; g?: number; drag?: number; grow?: number; spread?: number } = {}) => {
            for (let i = 0; i < cnt && S.parts.length < 900; i++) {
                const a = R(o.ang?.[0] ?? 0, o.ang?.[1] ?? Math.PI * 2), sp = R(o.sp?.[0] ?? 60, o.sp?.[1] ?? 260) * k, sr = o.spread || 0;
                S.parts.push({ x: x + R(-sr, sr), y: y + R(-sr, sr), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: R(o.life?.[0] ?? .25, o.life?.[1] ?? .6), size: R(o.size?.[0] ?? 4, o.size?.[1] ?? 10) * k, grow: o.grow ?? 0, c: cs[i % cs.length], g: o.g ?? 0, drag: o.drag ?? 2.2, kind: o.kind ?? 0, w: 0, rot: R(0, 7) });
            }
        };
        const ring = (x: number, y: number, c: string, to: number, ms: number, lw: number) => { S.parts.push({ x, y, vx: 0, vy: 0, life: 0, max: ms / 1000, size: 6, grow: (to * k) / (ms / 1000), c, g: 0, drag: 0, kind: 2, w: lw, rot: 0 }); };
        const text = (x: number, y: number, s: string, size: number, fill: string, stroke: string, up = 1) => { S.txts.push({ x: clamp(x, 40, w - 40), y: Math.max(26, y), vx: R(-30, 30) * k, vy: -R(150, 230) * k * up, life: 0, max: .85, s, size: size * k, fill, stroke }); };
        const line = (pts: number[], c: string, ms: number, lw: number, jag = false) => { S.lines.push({ pts, life: 0, max: ms / 1000, c, w: lw * k, jag, seed: -1 }); };
        const kick = (nx: number, ny: number, amt: number, tr: number) => { S.shx += nx * amt * k; S.shy += ny * amt * k; S.trauma = Math.min(1, S.trauma + tr); };
        const pctOf = () => Math.min(100, Math.round((S.dmg / need) * 100));
        const paintBar = () => {
            const p = sure ? 100 : pctOf();
            if (barEl.current) barEl.current.style.width = `${p}%`; if (lagEl.current) lagEl.current.style.width = `${p}%`;
            if (pctEl.current) pctEl.current.textContent = String(p);
            if (barBox.current) barBox.current.dataset.full = p >= 100 ? '1' : '0';
            barBox.current?.animate([{ scale: '1 1.5' }, { scale: '1 1' }], { duration: 180, easing: 'ease-out' });
        };
        const advOf = (m?: BUnit) => !m ? 1 : (BEATS[m.type] || []).includes(foe.type) ? 1.5 : (BEATS[foe.type] || []).includes(m.type) ? .75 : 1;

        const add = (v: number) => {
            if (S.ended || S.phase !== 'aim') return;
            S.dmg += v * DMG; S.shotDmg += v * DMG; paintBar();
            if (pctOf() >= 100 && S.fever <= 0) doBreak();
        };
        const doBreak = () => {
            S.phase = 'break'; S.drag = null; S.aim.on = false;
            S.tsT = .07; S.ts = .07; S.zoomT = 1.24; S.white = .95; S.trauma = 1;
            S.banner = { s: 'BREAK!!', sub: seal ? tx('かならず 仲間になる', 'Sure catch') : tx('かならず 大当たり', 'Sure jackpot'), life: 0, max: 1.7, c: GOLD };
            play('strike'); buzz([40, 30, 40, 30, 160]);
            const X = S.fx, Y = S.fy;
            ring(X, Y, WHITE, 420, 700, 10); ring(X, Y, GLD, 300, 900, 7); ring(X, Y, foeC, 520, 1100, 5);
            emit(X, Y, 90, [WHITE, GLD, foeC], { sp: [200, 1100], life: [.5, 1.3], size: [2, 5], kind: 1, drag: 1.2 });
            emit(X, Y, 40, [GLD, foeC], { sp: [40, 320], life: [.6, 1.4], size: [10, 26], drag: 1.6, grow: -8 });
            later(620, () => { S.tsT = 1; S.zoomT = 1; S.moving = false; play('win'); emit(S.fx, S.fy, 50, [WHITE, GLD], { sp: [100, 700], life: [.4, 1], size: [2, 4], kind: 1, g: 500 }); });
            later(1500, toSlot);
        };
        const toSlot = () => {
            if (S.ended) return; S.ended = true; S.phase = 'slot'; S.moving = false; S.drag = null; S.aim.on = false; S.tsT = 1; S.zoomT = 1;
            const pct = pctOf();
            setPhase('slot'); play('turn');
            const p = sure || pct >= 100 ? 1 : Math.max(.08, pct / 100);
            const want = { id: foe.id, img: foe.img };
            const pool = [want, ...strip.filter(x => x.id !== foe.id)];
            if (pool.length < 2) pool.push({ id: `_${team[0]?.id || 'x'}`, img: team[0]?.img || foe.img });
            const res = rollSlot(pool, p, .7, want);
            // 回転の部品が画面に出てから回す(出る前に呼ぶと、回らないまま止まる)
            const spin = () => {
                if (!reels.current) { later(60, spin); return; }
                void reels.current.run(res).then(() => {
                    const out = (caught: boolean): CapRes => ({ caught, slot: res.kind, gauge: pct, hits: S.hits, maxCombo: S.maxCombo });
                    const el = fxEl(foe.type);
                    setSlot(res.kind);
                    if (!seal) {
                        setPhase('got');
                        if (res.kind === 'jack') { play('win'); buzz([30, 40, 30, 40, 120]); confetti(el, 60); rim('rgba(246,200,95,.85)', 900); } else { play(res.kind === 'reach' ? 'ward' : 'click'); buzz(20); }
                        later(res.kind === 'jack' ? 1700 : 950, () => P.current.onDone(out(true)));
                    } else if (res.kind === 'jack') {
                        setPhase('got'); play('win'); buzz([30, 40, 30, 40, 120]); S.foeOut = { k: 'seal', t: 0 };
                        later(1500, () => { confetti(el, fresh ? 70 : 40); rim('rgba(246,200,95,.85)', 900); play('heal'); buzz(200); });
                        later(3100, () => P.current.onDone(out(true)));
                    } else {
                        setPhase('gone'); play('die'); buzz(60); S.foeOut = { k: 'flee', t: 0 };
                        later(1700, () => P.current.onDone(out(false)));
                    }
                });
            };
            later(520, spin);
        };
        api.current.skip = () => { if (S.ended || S.phase !== 'aim') return; buzz(10); toSlot(); };

        const newOrb = () => {
            const ok = ORBS.filter(([a, b]) => S.u.every(p => Math.hypot(p.x - w * a, p.y - h * b) > r * 2 + 30 * k) && S.pegs.every(p => !p.alive || Math.hypot(p.x - w * a, p.y - h * b) > p.r + 34 * k));
            const list = ok.length ? ok : ORBS, o = list[Math.floor(Math.random() * list.length)];
            S.orb = { x: w * o[0], y: h * o[1], on: true };
            newPlates();
        };
        /** 言葉の札を2枚。光の玉・仲間・仕掛けと重ならない所へ */
        const PLATE = [[.22, .5], [.78, .5], [.5, .66], [.25, .7], [.75, .7], [.5, .5]] as [number, number][];
        const newPlates = () => {
            const q = wq.current; S.plates = S.plates.filter(p => p.alive);
            const free = PLATE.filter(([a, b]) => Math.hypot(S.orb.x - w * a, S.orb.y - h * b) > 70 * k && S.u.every(p => Math.hypot(p.x - w * a, p.y - h * b) > r * 2 + 40 * k) && S.pegs.every(p => !p.alive || Math.hypot(p.x - w * a, p.y - h * b) > p.r + 50 * k) && S.plates.every(p => Math.hypot(p.x - w * a, p.y - h * b) > 90 * k));
            while (S.plates.length < 2 && S.wi < q.length && free.length) { const [a, b] = free.splice(Math.floor(Math.random() * free.length), 1)[0], c = q[S.wi++]; S.plates.push({ x: w * a, y: h * b, id: c.id, en: c.en, ja: c.ja, alive: true, t: 0 }); }
        };
        /** 弱点の場所。1投目は下(狙いやすい)、2投目は横、3投目は上の肩(壁に当てて回り込む) */
        const newWeak = () => {
            const i = S.nth, sd = Math.random() < .5 ? 1 : -1, rl = Math.random();
            S.lamp = rl < .015 ? 4 : rl < .065 ? 3 : rl < .185 ? 2 : rl < .435 ? 1 : 0; if (S.lamp >= 3) { play('ward'); buzz([10, 30, 10, 30, 10]); }
            S.wa = i <= 0 ? Math.PI / 2 + R(-.5, .5) : i === 1 ? Math.PI / 2 - sd * R(1.15, 1.5) : -Math.PI / 2 + sd * R(.75, 1.05);
            const X = S.fx + Math.cos(S.wa) * RR, Y = S.fy + Math.sin(S.wa) * RR; ring(X, Y, '253,224,71', 70, 420, 4);
        };
        newOrb(); S.fx = w / 2; S.fy = RR + r * 1.3 + 8; newWeak(); S.u[0].pop = 1;

        const endShot = () => {
            S.moving = false; S.vx = S.vy = 0; S.combo = 0; S.mult = 1; S.charge = 0; S.hist = []; S.shots--; S.nth++;
            const whiff = S.shotHits === 0 && S.phase === 'aim';
            if (whiff && S.shots > 0) { S.shots--; S.banner = { s: tx('からぶり', 'MISS'), sub: tx('1投 へった', 'Lost a shot'), life: 0, max: 1, c: '#FCA5A5' }; play('die'); buzz(70); kick(R(-1, 1), 1, 10, .4); }
            const d = (S.shotDmg / need) * 100;
            const rate = d >= 40 ? 'EXCELLENT' : d >= 24 ? 'GREAT' : d >= 12 ? 'NICE' : '';
            if (rate && !whiff && S.phase === 'aim') { S.banner = { s: rate, sub: `+${Math.round(d)}%`, life: 0, max: 1, c: rate === 'EXCELLENT' ? GOLD : rate === 'GREAT' ? '#6EE7B7' : '#fff' }; if (rate === 'EXCELLENT') { play('heal'); buzz([20, 30, 60]); } }
            S.shotDmg = 0; S.u.forEach(u => { u.used = false; });
            S.ai = (S.ai + 1) % n; setShots(S.shots); setAi(S.ai);
            if (S.phase !== 'aim') return;
            if (S.shots <= 0) later(rate || whiff ? 750 : 380, toSlot); else { play('draw'); newOrb(); newWeak(); S.u[S.ai].pop = 1; S.advSaid = false; }
        };

        const hitFoe = (nx: number, ny: number, speed: number, now: number) => {
            if (now - S.lastHit < 55) return;
            S.lastHit = now; const first = S.shotHits === 0; S.shotHits++; S.combo = S.fever > 0 ? Math.min(9_999_999, Math.ceil(S.combo * S.fmul + 4)) : S.combo + 1; S.hits++; S.maxCombo = Math.max(S.maxCombo, S.combo); S.comboPunch = 1;
            const m = team[S.ai], weak = angDiff(Math.atan2(ny, nx), S.wa) < .52; if (first) S.just = weak; const jm = S.fever > 0 ? 1 : S.just ? 1.5 : .3, adv = advOf(m), ch = 1 + S.charge * .3;
            const v = (3 + speed / (260 * k)) * Math.min(3, 1 + (S.combo - 1) * .12) * (weak ? 3 : 1) * adv * S.mult * ch * (S.fever > 0 ? 1.5 : 1) * jm;
            const X = S.fx + nx * RR, Y = S.fy + ny * RR, col = rgbOf(m?.color || '#ffffff');
            if (S.fever > 0) { if (now - S.lastStop > 240) { S.stop = now + 26; S.lastStop = now; } } else if (weak || now - S.lastStop > 170) { S.stop = now + (weak ? 130 : S.charge ? 85 : 48); S.lastStop = now; }
            S.flash = 1; S.sq = Math.min(1, .5 + speed / (2400 * k)); S.kvx -= nx * (140 + speed * .12); S.kvy -= ny * (140 + speed * .12);
            S.bsq = 1; S.bnx = nx; S.bny = ny;
            kick(-nx, -ny, weak ? 16 : 6 + Math.min(8, S.combo), weak ? .5 : .16 + Math.min(.2, S.combo * .02));
            const a0 = Math.atan2(ny, nx);
            emit(X, Y, weak ? 26 : 10 + Math.min(10, S.combo), [WHITE, col, GLD], { ang: [a0 - 1.1, a0 + 1.1], sp: [160, weak ? 900 : 560], life: [.2, .5], size: [2, 4.5], kind: 1 });
            emit(X, Y, weak ? 8 : 3, [col, WHITE], { sp: [20, 120], life: [.2, .45], size: [12, weak ? 34 : 22], grow: -20 });
            ring(X, Y, weak ? '253,224,71' : WHITE, weak ? 170 : 70 + S.charge * 30, weak ? 420 : 260, weak ? 8 : 4);
            emit(X, Y, weak ? 12 : 4, [col, WHITE, GLD], { ang: [a0 - 1.3, a0 + 1.3], sp: [160, 620], life: [.4, .9], size: [4, 9], kind: 3, g: 1100, drag: .7 });
            if (weak) {
                S.white = Math.max(S.white, S.fever > 0 ? .1 : .5); ring(X, Y, col, 260, 560, 5); ring(X, Y, WHITE, 360, 640, 4); text(X, Y - 38 * k, first ? 'JUST!' : 'WEAK!', first ? 34 : 26, '#FDE047', '#7C2D12', 1.15);
                if (S.fever <= 0) { S.slowUntil = now + 240; S.punch = 1; }
                for (let j = 0; j < 8; j++) { const a = a0 + (j - 3.5) * .42 + R(-.1, .1), L = R(120, 240) * k; line([X, Y, X + Math.cos(a) * L, Y + Math.sin(a) * L], j % 2 ? '253,224,71' : col, 300, 5); }
                emit(X, Y, 40, ['253,224,71', WHITE, col], { sp: [300, 1300], life: [.25, .6], size: [2, 5], kind: 1, drag: 1.6 });
                if (first && !S.extra && S.given < 2 && S.phase === 'aim') { S.extra = true; S.given++; S.shots++; setShots(S.shots); later(260, () => { text(X, Y + 44 * k, tx('もう1投!', 'Extra shot!'), 19, '#86EFAC', '#14532D', .6); play('heal'); }); }
            }
            if (first && !weak && S.fever <= 0) { S.guardFx = { x: X + nx * 14 * k, y: Y + ny * 14 * k, t: 0 }; text(X, Y - 34 * k, tx('ガード', 'GUARD'), 20, '#C4B5FD', '#1E1B4B', .7); ring(X, Y, '167,139,250', 120, 320, 6); play('ward'); }
            if (S.fever > 0) {
                const hc = hueRgb((clock * .5) % 360); ring(X, Y, hc, 200, 360, 7); S.white = Math.max(S.white, .1);
                const ex = Math.random() < .5 ? (Math.random() < .5 ? 0 : w) : R(0, w), ey = ex === 0 || ex === w ? R(0, h) : (Math.random() < .5 ? 0 : h); line([ex, ey, X, Y], hc, 220, 5, true);
                if (S.combo >= 1_000_000 && !S.million) { S.million = true; S.banner = { s: '1,000,000 HIT', sub: tx('ミリオン コンボ', 'MILLION COMBO'), life: 0, max: 1.6, c: '#fff' }; S.white = 1; S.trauma = 1; S.punch = 1; play('win'); buzz([60, 40, 60, 40, 300]); }
            } else if (!S.rolled && S.phase === 'aim' && ((first && weak) || S.lamp === 4)) { S.rolled = true; if (Math.random() < LAMP_P[S.lamp]) startFever(now); }
            if (S.charge) text(X + 30 * k, Y - 10 * k, `CHARGE ×${ch.toFixed(1)}`, 13, '#6EE7B7', '#064E3B', .8);
            if (!S.advSaid && adv !== 1) { S.advSaid = true; text(X, Y + 30 * k, adv > 1 ? tx('効果ばつぐん', "It's super effective!") : tx('いまひとつ', 'Not very effective'), 14, adv > 1 ? '#86EFAC' : '#D6D3D1', adv > 1 ? '#14532D' : '#44403C', .5); }
            text(X, Y, `${Math.max(1, Math.round(v * SHOW))}`, weak ? 34 : 20 + Math.min(12, v * .5), weak ? '#FFF6C8' : '#fff', weak ? '#B45309' : '#1c1917');
            S.charge = 0;
            play(weak ? 'strike' : 'hit'); buzz(weak ? [20, 20, 40] : 12);
            add(v);
        };
        /** 確変: しばらく止まらず相手へ向かいつづけ、当たるたびに連続の数が掛け算で増える。目盛りの 100% は確変が終わってから */
        const startFever = (now: number) => {
            S.fever = 4.4; S.feverT = 0; S.fmul = S.lamp === 4 || Math.random() < .2 ? 1.42 : R(1.14, 1.24); S.shotAt = now; S.white = 1; S.trauma = 1; S.punch = 1; S.slowUntil = now + 420; S.combo = Math.max(S.combo, 3); S.feverN++;
            S.banner = { s: tx('確変', 'FEVER'), sub: tx('当たるたびに 連続が はねあがる', 'Every hit sends the combo soaring'), life: 0, max: 1.4, c: '#fff' }; play('win'); buzz([40, 30, 40, 30, 200]);
            const cs = [GLD, '248,113,113', '96,165,250', '74,222,128', '232,121,249', WHITE];
            for (let i = 0; i < 6; i++) ring(S.fx, S.fy, cs[i], 300 + i * 90, 700 + i * 120, 9 - i);
            emit(S.fx, S.fy, 120, cs, { sp: [200, 1300], life: [.6, 1.5], size: [2, 6], kind: 1, drag: 1.1 });
            const sp = Math.hypot(S.vx, S.vy) || 1, up = Math.max(1, 1700 * k / sp); S.vx *= up; S.vy *= up;
        };
        const endFever = () => {
            S.fever = 0; S.banner = { s: `${S.combo.toLocaleString()} HIT`, sub: tx('確変 おわり', 'Fever over'), life: 0, max: 1.3, c: GOLD }; play('heal'); S.white = Math.max(S.white, .4);
            if (pctOf() >= 100 && S.phase === 'aim') later(500, () => { if (S.phase === 'aim' && !S.ended) doBreak(); });
        };
        /** 仲間の技。当たる瞬間に目盛りへ足す */
        const comboHit = (v: number, c: string, label?: string) => {
            if (S.phase !== 'aim') return;
            S.hits++; S.flash = Math.max(S.flash, .7); S.sq = Math.max(S.sq, .5); kick(R(-1, 1), R(-1, 1), 5, .14);
            text(S.fx + R(-RR * .5, RR * .5), S.fy + R(-RR * .4, RR * .2), label || `${Math.max(1, Math.round(v * SHOW))}`, 20, `rgb(${c})`, '#1c1917');
            emit(S.fx, S.fy, 8, [c, WHITE], { sp: [100, 420], life: [.2, .45], size: [2, 4], kind: 1 }); play('hit'); buzz(10); add(v);
        };
        const friend = (i: number) => {
            const u = S.u[i], m = team[i]; if (!u || !m) return;
            u.used = true; u.pop = 1;
            const c = rgbOf(m.color), kd = KIND[m.type] || 'laser', pw = S.mult * advOf(m);
            ring(u.x, u.y, c, 110, 360, 6); emit(u.x, u.y, 14, [c, WHITE], { sp: [80, 380], life: [.25, .55], size: [2, 4], kind: 1 });
            text(u.x, u.y - r - 16 * k, kindName(kd), 15, '#fff', `rgb(${c})`, .45); play('swing'); buzz(14);
            if (kd === 'laser') {
                const dx = S.fx - u.x, dy = S.fy - u.y, L = Math.hypot(dx, dy) || 1, ex = u.x + dx / L * (L + h), ey = u.y + dy / L * (L + h);
                later(110, () => { line([u.x, u.y, ex, ey], c, 480, 20); kick(dx / L, dy / L, 8, .25); comboHit(5 * pw, c); });
            } else if (kd === 'homing') {
                for (let j = 0; j < 6; j++) S.projs.push({ x0: u.x, y0: u.y, x: u.x, y: u.y, t: 0, dur: .5 + j * .03, bow: (j % 2 ? 1 : -1) * R(50, 150) * k, c, dmg: .9 * pw, wait: j * .05 });
            } else if (kd === 'bolt') {
                for (let j = 0; j < 3; j++) later(j * 110, () => { line([S.fx + R(-40, 40) * k, -10, S.fx + R(-RR * .4, RR * .4), S.fy], c, 240, 5, true); line([u.x, u.y, S.fx, S.fy], c, 200, 3, true); S.white = Math.max(S.white, .12); comboHit(1.8 * pw, c); });
            } else if (kd === 'blast') {
                const d = Math.hypot(S.fx - u.x, S.fy - u.y), near = clamp(1 - (d - RR) / (300 * k), 0, 1);
                ring(u.x, u.y, c, 300, 520, 12); ring(u.x, u.y, WHITE, 200, 380, 6);
                emit(u.x, u.y, 36, [c, GLD, WHITE], { sp: [120, 760], life: [.3, .8], size: [8, 26], grow: -14, drag: 3 });
                kick(0, 1, 12, .4); later(140, () => comboHit((2 + 5 * near) * pw, c));
            } else {
                let hit = false;
                for (let j = 0; j < 4; j++) { const a = j * Math.PI / 4 + .2, dx = Math.cos(a), dy = Math.sin(a); line([u.x - dx * h * 1.5, u.y - dy * h * 1.5, u.x + dx * h * 1.5, u.y + dy * h * 1.5], c, 440, 11); if (Math.abs((S.fx - u.x) * dy - (S.fy - u.y) * dx) < RR) hit = true; }
                later(120, () => comboHit((hit ? 6 : 2) * pw, c));
            }
        };

        // ---- 物理(1コマを細かく割る) ----
        const swingPos = (p: Peg) => { const a = Math.PI / 2 + p.side * (.95 + .55 * Math.sin(S.t * 1.1 * p.side + (p.side > 0 ? 0 : 1.2))); p.x = S.fx + Math.cos(a) * (RR + r * 2.2); p.y = S.fy + Math.sin(a) * (RR + r * 2.2); };
        const stepBall = (dt: number, now: number) => {
            const b = S.u[S.ai]; if (!b) return;
            const sp0 = Math.hypot(S.vx, S.vy), N = clamp(Math.ceil(sp0 * dt / (r * .4)), 1, 14), d = dt / N;
            for (let i = 0; i < N && S.moving; i++) {
                b.x += S.vx * d; b.y += S.vy * d;
                let wl = 0, wx = 0, wy = 0;
                if (b.x < r) { b.x = r; S.vx = Math.abs(S.vx); wl = 1; wx = 1; } else if (b.x > w - r) { b.x = w - r; S.vx = -Math.abs(S.vx); wl = 1; wx = -1; }
                if (b.y < r) { b.y = r; S.vy = Math.abs(S.vy); wl = 2; wy = 1; wx = 0; } else if (b.y > h - r) { b.y = h - r; S.vy = -Math.abs(S.vy); wl = 2; wy = -1; wx = 0; }
                if (wl && now - S.lastWall > 45) {
                    S.lastWall = now; const sp = Math.hypot(S.vx, S.vy), px = b.x - wx * r, py = b.y - wy * r, a0 = Math.atan2(wy, wx);
                    S.walls.push({ x: px, y: py, hz: wl === 2, life: 0 }); S.bsq = .8; S.bnx = wx; S.bny = wy;
                    emit(px, py, 6 + Math.min(10, sp / (220 * k)), [WHITE, GLD], { ang: [a0 - 1.2, a0 + 1.2], sp: [80, 420], life: [.15, .4], size: [1.5, 3.5], kind: 1 });
                    kick(-wx, -wy, Math.min(7, sp / (300 * k)), .06);
                    if (now - S.lastClick > 70) { S.lastClick = now; play('click'); buzz(5); }
                    if (S.fever > 0) { const a = Math.atan2(S.fy - b.y, S.fx - b.x) + R(-.3, .3), v2 = Math.max(1700 * k, sp); S.vx = Math.cos(a) * v2; S.vy = Math.sin(a) * v2; }
                }
                // 相手
                let dx = b.x - S.fx, dy = b.y - S.fy, dist = Math.hypot(dx, dy);
                if (dist < RR + r && dist > 0) {
                    const nx = dx / dist, ny = dy / dist, dot = S.vx * nx + S.vy * ny, speed = Math.hypot(S.vx, S.vy);
                    b.x = S.fx + nx * (RR + r + .5); b.y = S.fy + ny * (RR + r + .5);
                    if (dot < 0) { S.vx -= 2 * dot * nx; S.vy -= 2 * dot * ny; S.vx *= .9; S.vy *= .9; if (speed > 130 * k) hitFoe(nx, ny, speed, now); }
                    else if (speed < 150 * k) { S.vx += nx * 170 * k; S.vy += ny * 170 * k; }
                }
                // 仕掛け
                for (let j = 0; j < S.pegs.length; j++) {
                    const pg = S.pegs[j]; if (!pg.alive) continue;
                    dx = b.x - pg.x; dy = b.y - pg.y; dist = Math.hypot(dx, dy);
                    if (dist >= pg.r + r || dist <= 0) continue;
                    const nx = dx / dist, ny = dy / dist;
                    if (pg.kind === 'warp') {
                        if (now - S.warpAt < 450 || dist > pg.r + r * .3) continue;
                        const to = S.pegs[pg.pair]; if (!to) continue; S.warpAt = now; pg.flash = to.flash = 1;
                        ring(pg.x, pg.y, '167,139,250', 90, 300, 5); b.x = to.x; b.y = to.y; S.hist = [];
                        ring(to.x, to.y, '167,139,250', 140, 380, 6); emit(to.x, to.y, 18, ['167,139,250', WHITE], { sp: [100, 500], life: [.2, .5], size: [2, 4], kind: 1 });
                        const sp = Math.hypot(S.vx, S.vy), up = Math.min(2300 * k, sp * 1.12 + 80 * k) / (sp || 1); S.vx *= up; S.vy *= up; play('ward'); buzz(12);
                    } else if (pg.kind === 'ice') {
                        pg.alive = false; S.vx *= .93; S.vy *= .93; S.stop = now + 40; S.lastStop = now;
                        emit(pg.x, pg.y, 16, ['186,230,253', WHITE], { sp: [120, 520], life: [.4, .9], size: [5, 10], kind: 3, g: 900, drag: .6 });
                        ring(pg.x, pg.y, '186,230,253', 90, 300, 5); kick(nx, ny, 5, .12); play('ward'); buzz(16);
                        for (let q = 0; q < 3; q++) S.projs.push({ x0: pg.x, y0: pg.y, x: pg.x, y: pg.y, t: 0, dur: .42 + q * .05, bow: R(-90, 90) * k, c: '186,230,253', dmg: 1.3 * S.mult, wait: .08 + q * .04 });
                    } else {
                        const dot = S.vx * nx + S.vy * ny;
                        b.x = pg.x + nx * (pg.r + r + .5); b.y = pg.y + ny * (pg.r + r + .5);
                        if (dot < 0) { S.vx -= 2 * dot * nx; S.vy -= 2 * dot * ny; }
                        const sp = Math.hypot(S.vx, S.vy), up = Math.min(2300 * k, sp * 1.16 + 130 * k) / (sp || 1); S.vx *= up; S.vy *= up;
                        if (pg.flash < .5) {
                            pg.flash = 1; S.charge = Math.min(4, S.charge + 1); S.bsq = .8; S.bnx = nx; S.bny = ny;
                            ring(pg.x, pg.y, GLD, 80, 300, 5); emit(pg.x, pg.y, 14, [GLD, WHITE], { sp: [120, 460], life: [.2, .5], size: [2, 4.5], kind: 1 });
                            text(pg.x, pg.y - 20 * k, `CHARGE ${S.charge}`, 12, '#6EE7B7', '#064E3B', .5); kick(-nx, -ny, 4, .08); play('ward'); buzz(10);
                        }
                    }
                }
                // 光の玉
                if (S.orb.on && Math.hypot(b.x - S.orb.x, b.y - S.orb.y) < 17 * k + r) {
                    S.orb.on = false; S.mult = 2; ring(S.orb.x, S.orb.y, '52,211,153', 150, 440, 7);
                    emit(S.orb.x, S.orb.y, 22, ['52,211,153', WHITE], { sp: [100, 520], life: [.3, .7], size: [2, 5], kind: 1 });
                    text(S.orb.x, S.orb.y, '×2', 26, '#A7F3D0', '#065F46'); play('heal'); buzz([10, 20, 30]);
                }
                // 言葉の札: 当てると その言葉を大きく出し、目盛りを足して 次の当たりを 1.5倍に
                for (const pl of S.plates) {
                    if (!pl.alive || Math.abs(b.x - pl.x) > 52 * k + r * .6 || Math.abs(b.y - pl.y) > 22 * k + r * .6) continue;
                    pl.alive = false; S.wordsHit++; S.mult = Math.max(S.mult, 1.5); S.stop = now + 70; S.lastStop = now; S.slowUntil = now + 380;
                    ring(pl.x, pl.y, GLD, 160, 460, 7); emit(pl.x, pl.y, 26, [GLD, WHITE], { sp: [120, 620], life: [.3, .8], size: [2, 5], kind: 1 });
                    S.banner = { s: pl.en.length > 26 ? pl.en.slice(0, 25) + '…' : pl.en, sub: pl.ja.length > 30 ? pl.ja.slice(0, 29) + '…' : pl.ja, life: 0, max: 1.5, c: '#FFF6C8' };
                    play('heal'); buzz([10, 20, 30]); add(4); P.current.onWord?.(pl.id);
                }
                // 仲間
                if (now - S.shotAt > 140) for (let j = 0; j < S.u.length; j++) { if (j === S.ai || S.u[j].used) continue; if (Math.hypot(b.x - S.u[j].x, b.y - S.u[j].y) < r * 2) friend(j); }
            }
            const sp = Math.hypot(S.vx, S.vy), kd = S.fever > 0 ? 1 : Math.exp(-(sp < 380 * k ? 2.6 : .44) * dt); S.vx *= kd; S.vy *= kd;
            if (S.fever > 0) { S.fever -= dt; S.feverT += dt; if (Math.random() < .9) emit(b.x, b.y, 2, [hueRgb((clock * .5) % 360), WHITE], { sp: [20, 140], life: [.25, .6], size: [5, 13], grow: -14, spread: 10 * k }); if (S.fever <= 0) endFever(); }
            S.spin += sp * dt / r * .35;
            if (S.moving) { S.hist.unshift(b.x, b.y); if (S.hist.length > 32) S.hist.length = 32; }
            if (sp > 380 * k && Math.random() < .7) emit(b.x, b.y, 1, [rgbOf(team[S.ai]?.color || '#fff'), WHITE, GLD], { sp: [10, 60], life: [.2, .5], size: [4, 10 + S.charge * 3], grow: -14, spread: 8 * k });
            if (S.moving && S.fever <= 0 && (sp < 80 * k || now - S.shotAt > 7000)) endShot();
        };

        /** 狙いの道すじ(壁・相手・結晶ではね返る。相手に当たった少し先まで) */
        const trace = (x: number, y: number, ux: number, uy: number, len: number) => {
            const pts: number[] = []; let px = x, py = y, vx = ux, vy = uy, left = len, hit: null | [number, number] = null, after = 0, bn = 0; const st = 4 * k;
            for (let i = 0; left > 0 && bn < 4 && i < 400; i++) {
                px += vx * st; py += vy * st; left -= st;
                if (px < r) { px = r; vx = Math.abs(vx); bn++; } else if (px > w - r) { px = w - r; vx = -Math.abs(vx); bn++; }
                if (py < r) { py = r; vy = Math.abs(vy); bn++; } else if (py > h - r) { py = h - r; vy = -Math.abs(vy); bn++; }
                const dx = px - S.fx, dy = py - S.fy, dd = Math.hypot(dx, dy);
                if (dd < RR + r) { const nx = dx / dd, ny = dy / dd, dot = vx * nx + vy * ny; px = S.fx + nx * (RR + r); py = S.fy + ny * (RR + r); if (dot < 0) { vx -= 2 * dot * nx; vy -= 2 * dot * ny; } if (!hit) { hit = [px, py]; left = Math.min(left, 70 * k); } bn++; }
                for (const pg of S.pegs) { if (!pg.alive || pg.kind === 'warp' || pg.kind === 'ice') continue; const ex = px - pg.x, ey = py - pg.y, ed = Math.hypot(ex, ey); if (ed < pg.r + r) { const nx = ex / ed, ny = ey / ed, dot = vx * nx + vy * ny; px = pg.x + nx * (pg.r + r); py = pg.y + ny * (pg.r + r); if (dot < 0) { vx -= 2 * dot * nx; vy -= 2 * dot * ny; } bn++; } }
                if (hit) after++;
                if (i % 4 === 3) pts.push(px, py);
            }
            return { pts, hit, after };
        };

        // ---- 指 ----
        const MAXP = 135;
        const pullOf = (e: PointerEvent) => { const d = S.drag!; const dx = d.sx - e.clientX, dy = d.sy - e.clientY, len = Math.hypot(dx, dy); return { dx, dy, len, p: Math.min(1, Math.pow(len / MAXP, .9)) }; };
        const down = (e: PointerEvent) => {
            if ((e.target as HTMLElement).closest?.('[data-flick-ui]')) return;
            if (S.phase !== 'aim' || S.moving || S.shots <= 0 || S.ended || S.drag) return;
            try { rt.setPointerCapture(e.pointerId); } catch { /* 古い端末 */ }
            S.drag = { sx: e.clientX, sy: e.clientY, id: e.pointerId, step: 0 }; S.hint = false; S.aim = { ux: 0, uy: 0, p: 0, on: false };
        };
        const move = (e: PointerEvent) => {
            if (!S.drag || e.pointerId !== S.drag.id) return;
            const { dx, dy, len, p } = pullOf(e);
            if (len < 14) { S.aim.on = false; return; }
            S.aim = { ux: dx / len, uy: dy / len, p, on: true };
            const st = p >= 1 ? 5 : Math.floor(p * 4); if (st !== S.drag.step) { S.drag.step = st; buzz(st === 5 ? [12, 20, 24] : 4 + st * 3); if (st > 0) play('click'); }
        };
        const up = (e: PointerEvent) => {
            if (!S.drag || e.pointerId !== S.drag.id) return;
            const { dx, dy, len, p } = pullOf(e), b = S.u[S.ai]; S.drag = null; S.aim.on = false;
            if (len < 22 || S.phase !== 'aim' || S.ended || S.moving || !b) return;
            shoot(dx / len, dy / len, p);
        };
        const cancel = (e: PointerEvent) => { if (!S.drag || e.pointerId !== S.drag.id) return; S.drag = null; S.aim.on = false; };
        const shoot = (ux: number, uy: number, p: number) => {
            const b = S.u[S.ai]; if (!b) return; const mx = p >= 1;
            const sp = (620 + p * 1650) * k * (mx ? 1.08 : 1); S.vx = ux * sp; S.vy = uy * sp; S.moving = true; S.shotAt = clock; S.shotDmg = 0; S.hist = []; S.shotHits = 0; S.rolled = false; S.extra = false; S.just = false;
            const c = rgbOf(team[S.ai]?.color || '#fff'), a0 = Math.atan2(-uy, -ux);
            ring(b.x, b.y, WHITE, 80 + p * 90, 300, 6); if (mx) { ring(b.x, b.y, '248,113,113', 190, 420, 8); for (let j = 0; j < 5; j++) { const o = (j - 2) * 9 * k; line([b.x - uy * o - ux * 30 * k, b.y + ux * o - uy * 30 * k, b.x - uy * o - ux * (150 + R(0, 90)) * k, b.y + ux * o - uy * (150 + R(0, 90)) * k], j % 2 ? WHITE : '248,113,113', 260, 3); } }
            emit(b.x, b.y, 10 + p * 16, [c, WHITE, GLD], { ang: [a0 - .5, a0 + .5], sp: [120, 700], life: [.2, .5], size: [2, 4], kind: 1 });
            kick(-ux, -uy, 5 + p * 9, .1 + p * .16); play('swing'); buzz(mx ? [10, 10, 40] : 22);
        };
        rt.addEventListener('pointerdown', down); rt.addEventListener('pointermove', move); rt.addEventListener('pointerup', up); rt.addEventListener('pointercancel', cancel);
        if (debug) (window as unknown as { __flick?: unknown }).__flick = { shoot: (deg: number, p: number) => { if (S.phase === 'aim' && !S.moving && S.shots > 0) shoot(Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180), p); }, state: () => ({ phase: S.phase, moving: S.moving, shots: S.shots, pct: pctOf(), hits: S.hits, maxCombo: S.maxCombo, parts: S.parts.length, w, h, k, r, RR, fx: S.fx, fy: S.fy, wa: S.wa, u: S.u.map(q => [Math.round(q.x), Math.round(q.y)]) }), S,
            /** 早送り(コマ数)。確かめ用 */
            fast: (nf: number) => { const tiny = document.createElement('canvas').getContext('2d'); if (tiny) cx = tiny; for (let i = 0; i < nf; i++) frame(prev + 16.7); cx = cx0; },
            /** 1コマ描くのにかかる時間(ミリ秒)。確かめ用 */
            bench: (nf = 30) => { const t0 = performance.now(); for (let i = 0; i < nf; i++) frame(prev + 16.7); cx0.getImageData(0, 0, 1, 1); return (performance.now() - t0) / nf; },
            /** 最初の形に戻す。確かめ用 */
            reset: () => { queue = []; const xs = n === 1 ? [.5] : n === 2 ? [.3, .7] : [.2, .5, .8]; S.u.forEach((q, i) => { q.x = w * xs[i]; q.y = h * .87; q.used = false; }); S.pegs.forEach(q => { q.alive = true; }); Object.assign(S, { dmg: 0, shots: SHOTS, ai: 0, hits: 0, maxCombo: 0, combo: 0, moving: false, phase: 'aim', ended: false, shotDmg: 0, mult: 1, charge: 0, fever: 0, nth: 0, given: 0, million: false, shotHits: 0, ts: 1, tsT: 1, zoomT: 1, banner: null, stop: 0 }); newOrb(); newWeak(); } };

        // ---- 描く ----
        const dot = (x: number, y: number, rad: number, c: string, al: number) => { if (al <= 0 || rad <= 0) return; cx.globalAlpha = Math.min(1, al); cx.drawImage(glow(c), x - rad, y - rad, rad * 2, rad * 2); };
        const label = (s: string, x: number, y: number, size: number, fill: string, stroke: string, align: CanvasTextAlign = 'center', lw = .16) => { cx.font = `900 ${size}px ${FONT}`; cx.textAlign = align; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; cx.lineWidth = Math.max(2, size * lw); cx.strokeStyle = stroke; cx.strokeText(s, x, y); cx.fillStyle = fill; cx.fillText(s, x, y); };
        const drawDisc = (i: number, x: number, y: number, sc: number, ax2 = 0, sx2 = 1, sy2 = 1) => {
            const d = disc[i]; if (!d) return; const hs = (r + 14) * sc;
            cx.save(); cx.translate(x, y); if (sx2 !== 1 || sy2 !== 1) { cx.rotate(ax2); cx.scale(sx2, sy2); cx.rotate(-ax2); }
            cx.drawImage(d, -hs, -hs, hs * 2, hs * 2); cx.restore();
        };

        const spr = (nm: string, x: number, y: number, size: number, rot = 0, al = 1, add = false) => { const im = art[nm]; if (!im) return false; cx.save(); cx.translate(x, y); if (rot) cx.rotate(rot); cx.globalAlpha = al; if (add) cx.globalCompositeOperation = 'lighter'; cx.drawImage(im, -size / 2, -size / 2, size, size); cx.restore(); return true; };
        let raf = 0, prev = performance.now();
        const frame = (t: number) => {
            // 場の時計は、描けたコマの分だけ進む(コマが落ちても、演出と待ち合わせがずれない)
            const gap = t - prev;
            if (gap > 26 && gap < 200 && !document.hidden) { if (++slow >= 45 && dprCap > 1 && dpr > 1) { dprCap -= .5; slow = 0; fit(); } } else if (gap <= 20) slow = Math.max(0, slow - 1);
            const real = clamp(gap / 1000, 0, .034); prev = t; clock += real * 1000; const now = clock;
            if (queue.length) { const due = queue.filter(q => q.at <= now); if (due.length) { queue = queue.filter(q => q.at > now); due.forEach(q => q.f()); } }
            const aiming = !!S.drag && S.aim.on;
            S.aimT += ((aiming ? 1 : 0) - S.aimT) * Math.min(1, real * 12);
            const tsGoal = S.phase === 'break' ? S.tsT : aiming ? .35 : now < S.slowUntil ? .2 : 1;
            S.ts += (tsGoal - S.ts) * Math.min(1, real * 14);
            const frozen = now < S.stop, dt = frozen ? 0 : real * S.ts, fdt = frozen ? real * .06 : real * Math.max(.3, S.ts);
            S.t += dt;
            // 相手: ゆっくり左右に。押されたら戻る
            if (S.phase === 'aim' || S.phase === 'break') { S.fx = w / 2 + Math.sin(S.t * .8) * w * .12; S.fy = RR + r * 1.3 + 8 + Math.sin(S.t * 1.7) * 4 * k; }
            S.kvx += (-260 * S.kx - 17 * S.kvx) * fdt; S.kvy += (-260 * S.ky - 17 * S.kvy) * fdt; S.kx += S.kvx * fdt; S.ky += S.kvy * fdt;
            S.sq *= Math.exp(-9 * fdt); S.flash *= Math.exp(-11 * real); S.bsq *= Math.exp(-14 * real); S.comboPunch *= Math.exp(-10 * real); S.white *= Math.exp(-6 * real);
            S.pegs.forEach(p => { p.flash *= Math.exp(-7 * real); if (p.kind === 'swing') swingPos(p); });
            S.u.forEach(u => { u.pop *= Math.exp(-6 * real); });
            if (S.moving && dt > 0) stepBall(dt, now);
            // カメラ
            S.punch *= Math.exp(-4.5 * real);
            const zg = S.phase === 'break' ? S.zoomT : 1 + .035 * S.aimT + S.punch * .11, b = S.u[S.ai];
            const gx = S.phase === 'break' ? ax + S.fx : aiming && b ? W / 2 + (ax + b.x - W / 2) * .3 : W / 2, gy = S.phase === 'break' ? ay + S.fy : aiming && b ? H / 2 + (ay + b.y - H / 2) * .3 : H / 2;
            S.zoom += (zg - S.zoom) * Math.min(1, real * 9); S.cfx += (gx - S.cfx) * Math.min(1, real * 9); S.cfy += (gy - S.cfy) * Math.min(1, real * 9);
            S.trauma = Math.max(0, S.trauma - real * 1.9); S.shx *= Math.exp(-16 * real); S.shy *= Math.exp(-16 * real);
            const tq = S.trauma * S.trauma * 13 * k, ox = S.shx + (Math.random() - .5) * 2 * tq, oy = S.shy + (Math.random() - .5) * 2 * tq;
            const dimGoal = S.phase === 'slot' ? .55 : 0; S.dim += (dimGoal - S.dim) * Math.min(1, real * 6);

            cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
            cx.fillStyle = '#07060c'; cx.fillRect(0, 0, W, H);
            // 寄っても下地の外(黒)が見えない所まで
            const hx = W / (2 * S.zoom), hy = H / (2 * S.zoom), ccx = clamp(S.cfx, hx - 4, W - hx + 4), ccy = clamp(S.cfy, hy - 4, H - hy + 4);
            cx.translate(W / 2 + ox, H / 2 + oy); cx.scale(S.zoom, S.zoom); cx.translate(-ccx, -ccy);
            if (base) cx.drawImage(base, -14, -14, W + 28, H + 28);
            if (S.aimT > .01) { cx.fillStyle = `rgba(4,3,12,${.3 * S.aimT})`; cx.fillRect(-20, -20, W + 40, H + 40); }
            cx.translate(ax, ay);

            const FX = S.fx + S.kx, FY = S.fy + S.ky, live = S.phase === 'aim' || S.phase === 'break';
            // 足もとの陣
            cx.save(); cx.translate(S.fx, S.fy + RR * .9); cx.scale(1, .34); cx.globalCompositeOperation = 'lighter';
            if (art.circle) { cx.save(); cx.rotate(S.t * .35); cx.globalAlpha = .9; cx.drawImage(art.circle, -RR * 2.1, -RR * 2.1, RR * 4.2, RR * 4.2); cx.restore(); if (S.fever > 0) { cx.save(); cx.rotate(-S.t * 2.2); cx.drawImage(art.circle, -RR * 3.6, -RR * 3.6, RR * 7.2, RR * 7.2); cx.restore(); } cx.globalAlpha = 1; }
            else for (let i = 0; i < 2; i++) { cx.save(); cx.rotate(S.t * (i ? -.5 : .35)); cx.setLineDash(i ? [5 * k, 12 * k] : [26 * k, 10 * k]); cx.strokeStyle = `rgba(${foeC},${i ? .55 : .8})`; cx.lineWidth = (i ? 2 : 3.5) * k; cx.beginPath(); cx.arc(0, 0, RR * (i ? 1.75 : 1.45), 0, 7); cx.stroke(); cx.restore(); }
            cx.setLineDash([]); cx.restore();
            cx.globalAlpha = .5; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(S.fx, S.fy + RR * .98, RR * .8, RR * .2, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
            // 壁の光
            cx.globalCompositeOperation = 'lighter';
            S.walls = S.walls.filter(q => (q.life += real) < .35);
            for (const q of S.walls) { const a = 1 - q.life / .35, L = 90 * k; const g = q.hz ? cx.createLinearGradient(q.x - L, 0, q.x + L, 0) : cx.createLinearGradient(0, q.y - L, 0, q.y + L); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(.5, `rgba(255,240,190,${a})`); g.addColorStop(1, 'rgba(255,240,190,0)'); cx.fillStyle = g; if (q.hz) cx.fillRect(q.x - L, q.y - 5 * k, L * 2, 10 * k); else cx.fillRect(q.x - 5 * k, q.y - L, 10 * k, L * 2); dot(q.x, q.y, 46 * k * a, GLD, a); }
            cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
            // 仕掛け
            for (const pg of S.pegs) {
                if (!pg.alive) continue; const f = pg.flash, pr = pg.r * (1 + f * .5);
                if (pg.kind === 'warp') {
                    cx.globalCompositeOperation = 'lighter'; dot(pg.x, pg.y, pr * 2.6, '139,92,246', .7 + f * .3); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
                    if (!spr('portal', pg.x, pg.y, pr * 3.3, -S.t * 2.4)) { cx.fillStyle = '#0b0620'; cx.beginPath(); cx.arc(pg.x, pg.y, pr, 0, 7); cx.fill(); }
                    if (f > .05) spr('portal', pg.x, pg.y, pr * 3.3, -S.t * 2.4, f, true);
                } else if (pg.kind === 'ice') {
                    cx.globalAlpha = .35; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(pg.x + 3 * k, pg.y + pr * .8, pr * .9, pr * .3, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
                    if (!spr('ice', pg.x, pg.y, pr * 2.8, Math.sin(S.t * 1.2 + pg.x) * .06)) { cx.fillStyle = '#7DD3FC'; cx.beginPath(); cx.arc(pg.x, pg.y, pr, 0, 7); cx.fill(); }
                } else {
                    cx.globalCompositeOperation = 'lighter'; dot(pg.x, pg.y, pr * (2.2 + f * 1.5), pg.kind === 'swing' ? foeC : GLD, .55 + f * .45); cx.globalCompositeOperation = 'source-over';
                    cx.globalAlpha = 1; const nm = pg.kind === 'swing' ? 'shield' : 'gem', rot = pg.kind === 'swing' ? S.t * 2 : Math.sin(S.t * 1.4 + pg.x) * .14, sz = pr * (pg.kind === 'swing' ? 3.3 : 3.2);
                    if (!spr(nm, pg.x, pg.y, sz, rot)) { cx.fillStyle = GOLD; cx.beginPath(); cx.arc(pg.x, pg.y, pr, 0, 7); cx.fill(); }
                    if (f > .05) spr(nm, pg.x, pg.y, sz, rot, f, true);
                }
            }
            // 光の玉
            if (S.orb.on && live) {
                const oy2 = S.orb.y + Math.sin(S.t * 3) * 3 * k, or = 17 * k;
                cx.globalCompositeOperation = 'lighter'; dot(S.orb.x, oy2, or * (2.3 + Math.sin(S.t * 5) * .2), '52,211,153', .8); cx.globalCompositeOperation = 'source-over';
                cx.globalAlpha = 1; if (!spr('orb', S.orb.x, oy2, or * 3.9)) { cx.fillStyle = '#34D399'; cx.beginPath(); cx.arc(S.orb.x, oy2, or, 0, 7); cx.fill(); }
                label('×2', S.orb.x, oy2 + or * 1.55, 13 * k, '#A7F3D0', '#064E3B', 'center', .22);
            }
            // 言葉の札
            if (live) for (const pl of S.plates) {
                if (!pl.alive) continue; pl.t += 1 / 60; cx.globalAlpha = 1;
                const py = pl.y + Math.sin(S.t * 2.4 + pl.x) * 2.5 * k, fs = (pl.en.length > 18 ? 11 : 13.5) * k;
                cx.font = `900 ${fs}px ${FONT}`; const tw = Math.min(150 * k, Math.max(74 * k, cx.measureText(pl.en.length > 22 ? pl.en.slice(0, 21) + '…' : pl.en).width + 22 * k)), th = 40 * k;
                cx.globalCompositeOperation = 'lighter'; dot(pl.x, py, tw * .7, GLD, .35); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
                rrect(cx, pl.x - tw / 2, py - th / 2, tw, th, 12 * k); cx.fillStyle = 'rgba(255,251,235,.96)'; cx.fill(); cx.strokeStyle = GOLD; cx.lineWidth = 2 * k; cx.stroke();
                label(pl.en.length > 22 ? pl.en.slice(0, 21) + '…' : pl.en, pl.x, py - 6 * k, fs, '#292524', '#FFFBEB', 'center', .04);
                label(pl.ja.length > 12 ? pl.ja.slice(0, 11) + '…' : pl.ja, pl.x, py + 10 * k, 9.5 * k, '#78716C', '#FFFBEB', 'center', .04);
            }
            // 狙い
            if (aiming && b && S.phase === 'aim') {
                const { ux, uy, p } = S.aim, mx = p >= 1, jit = mx ? (Math.random() - .5) * 3 * k : 0;
                const bx = b.x - ux * p * 30 * k + jit, by = b.y - uy * p * 30 * k + jit;
                const tr = trace(b.x, b.y, ux, uy, (190 + p * 560) * k);
                cx.globalCompositeOperation = 'lighter';
                for (let i = 0; i < tr.pts.length; i += 2) { const q = i / tr.pts.length; dot(tr.pts[i], tr.pts[i + 1], (7 - q * 3.5) * k, mx ? '252,165,165' : GLD, (1 - q * .75) * (.55 + .45 * Math.sin(S.t * 30 - i * .5) ** 2)); }
                if (tr.hit) { cx.globalAlpha = .9; cx.strokeStyle = '#fff'; cx.lineWidth = 2.5 * k; cx.setLineDash([6 * k, 6 * k]); cx.beginPath(); cx.arc(tr.hit[0], tr.hit[1], r, 0, 7); cx.stroke(); cx.setLineDash([]); dot(tr.hit[0], tr.hit[1], r * 1.6, WHITE, .5); }
                cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
                // ゴムの線
                const px = -uy, py = ux; cx.strokeStyle = `rgba(255,236,170,${.5 + p * .5})`; cx.lineWidth = (2 + p * 2) * k; cx.lineCap = 'round';
                cx.beginPath(); cx.moveTo(b.x + px * r * 1.25, b.y + py * r * 1.25); cx.lineTo(bx, by); cx.lineTo(b.x - px * r * 1.25, b.y - py * r * 1.25); cx.stroke();
                // 太い矢印
                const L = (44 + p * 120) * k, wd = (8 + p * 10) * k, hd = wd * 2.1, hl = (24 + p * 16) * k, x0 = bx + ux * (r + 8 * k), y0 = by + uy * (r + 8 * k), x1 = x0 + ux * L, y1 = y0 + uy * L, xs = x1 - ux * hl, ys = y1 - uy * hl;
                const g = cx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(253,230,138,.25)'); g.addColorStop(.5, mx ? '#F97316' : '#F6C85F'); g.addColorStop(1, mx ? '#DC2626' : '#F59E0B');
                cx.beginPath(); cx.moveTo(x0 + px * wd * .4, y0 + py * wd * .4); cx.lineTo(xs + px * wd, ys + py * wd); cx.lineTo(xs + px * hd, ys + py * hd); cx.lineTo(x1, y1); cx.lineTo(xs - px * hd, ys - py * hd); cx.lineTo(xs - px * wd, ys - py * wd); cx.lineTo(x0 - px * wd * .4, y0 - py * wd * .4); cx.closePath();
                cx.shadowColor = mx ? '#DC2626' : GOLD; cx.shadowBlur = 18 * k; cx.fillStyle = g; cx.fill(); cx.shadowBlur = 0; cx.strokeStyle = 'rgba(255,255,255,.95)'; cx.lineWidth = 2.5 * k; cx.lineJoin = 'round'; cx.stroke();
                // 力の輪
                cx.lineWidth = 5 * k; cx.strokeStyle = 'rgba(0,0,0,.45)'; cx.beginPath(); cx.arc(bx, by, r + 11 * k, 0, 7); cx.stroke();
                cx.strokeStyle = mx ? '#F87171' : p > .7 ? '#FBBF24' : '#6EE7B7'; cx.beginPath(); cx.arc(bx, by, r + 11 * k, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); cx.stroke();
                if (mx) label('MAX', bx, by - r - 26 * k, 17 * k, '#FECACA', '#7F1D1D');
            }
            // 立っている仲間
            for (let i = 0; i < S.u.length; i++) {
                if (i === S.ai) continue; const u = S.u[i];
                cx.globalAlpha = .4; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(u.x, u.y + r * .95, r * .85, r * .26, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
                if (live && !u.used && S.moving) { cx.globalCompositeOperation = 'lighter'; dot(u.x, u.y, r * (2 + Math.sin(S.t * 6 + i) * .25), rgbOf(team[i]?.color || '#fff'), .6); cx.globalCompositeOperation = 'source-over'; }
                drawDisc(i, u.x, u.y, .9 + u.pop * .45);
            }
            // 相手
            if (foeImg) {
                let sc = 1, oyf = 0, al = 1;
                if (S.foeOut) { S.foeOut.t += real; const t = S.foeOut.t; if (S.foeOut.k === 'seal') { sc = Math.max(0, 1 - t / .9); al = sc; if (t < .9 && Math.random() < .8) emit(FX + R(-RR, RR), FY + R(-RR, RR), 1, [GLD, WHITE], { sp: [20, 90], life: [.3, .6], size: [3, 8] }); } else { oyf = t < .2 ? t * 70 : 14 - (t - .2) * (t - .2) * 2600; al = clamp(1.4 - t * 1.6, 0, 1); } }
                const s0 = Math.min((RR * 2.5) / foeImg.height, (RR * 3) / foeImg.width) * sc, bh = foeImg.height * s0, bw = foeImg.width * s0, br = 1 + Math.sin(S.t * 2.2) * .018;
                const sx = (1 + S.sq * .16) * br, sy = (1 - S.sq * .14) / br;
                cx.save(); cx.translate(FX, FY + RR * .95 + oyf * k); cx.scale(sx, sy); cx.globalAlpha = al;
                cx.drawImage(foeImg, -bw / 2, -bh * .93, bw, bh);
                if (S.flash > .03 && foeWhite) { cx.globalAlpha = Math.min(1, S.flash) * al; cx.drawImage(foeWhite, -bw / 2, -bh * .93, bw, bh); }
                cx.restore(); cx.globalAlpha = 1;
            }
            // 弱点
            if (S.phase === 'aim') {
                const X = FX + Math.cos(S.wa) * RR, Y = FY + Math.sin(S.wa) * RR, pu = 1 + Math.sin(S.t * 7) * .14, wr = 15 * k * pu;
                cx.globalCompositeOperation = 'lighter'; dot(X, Y, wr * 3, '253,224,71', .85);
                cx.strokeStyle = 'rgba(253,224,71,.8)'; cx.lineWidth = 4 * k; cx.beginPath(); cx.arc(FX, FY, RR + 4 * k, S.wa - .52, S.wa + .52); cx.stroke();
                cx.globalCompositeOperation = 'source-over';
                cx.globalAlpha = 1; if (!spr('weak', X, Y, wr * 3.7, S.t * 1.3)) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(X, Y, wr, 0, 7); cx.fill(); cx.fillStyle = '#DC2626'; cx.beginPath(); cx.arc(X, Y, wr * .78, 0, 7); cx.fill();                 cx.fillStyle = '#FDE047'; cx.beginPath(); cx.arc(X, Y, wr * .5, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(X, Y, wr * .2, 0, 7); cx.fill(); }
            }
            if (S.guardFx) { const gq = S.guardFx; gq.t += real; if (gq.t > .5) S.guardFx = null; else spr('shield', gq.x, gq.y, (60 + gq.t * 90) * k, gq.t * 3, 1 - gq.t / .5); cx.globalAlpha = 1; }
            // 弾く子
            if (b) {
                const c = rgbOf(team[S.ai]?.color || '#fff'), sp = Math.hypot(S.vx, S.vy);
                const px = aiming ? b.x - S.aim.ux * S.aim.p * 30 * k + (S.aim.p >= 1 ? (Math.random() - .5) * 3 * k : 0) : b.x, py = aiming ? b.y - S.aim.uy * S.aim.p * 30 * k : b.y;
                if (S.moving && S.hist.length >= 6) {
                    cx.globalCompositeOperation = 'lighter';
                    const hn = S.hist.length / 2;
                    for (let pass = 0; pass < 2; pass++) {
                        cx.beginPath(); const L2: number[] = [], R2: number[] = [];
                        let run = 0; const TL = 210 * k;
                        for (let i = 0; i < hn - 1 && run < TL; i++) { const x0 = S.hist[i * 2], y0 = S.hist[i * 2 + 1], x1 = S.hist[i * 2 + 2], y1 = S.hist[i * 2 + 3], dl = Math.hypot(x1 - x0, y1 - y0) || 1; if (dl > r * 6) break; const nx = -(y1 - y0) / dl, ny = (x1 - x0) / dl, wd = r * (pass ? .26 : .8) * Math.max(0, 1 - run / TL); run += dl; L2.push(x0 + nx * wd, y0 + ny * wd); R2.push(x0 - nx * wd, y0 - ny * wd); }
                        if (L2.length >= 4) { cx.moveTo(L2[0], L2[1]); for (let i = 2; i < L2.length; i += 2) cx.lineTo(L2[i], L2[i + 1]); for (let i = R2.length - 2; i >= 0; i -= 2) cx.lineTo(R2[i], R2[i + 1]); cx.closePath(); cx.fillStyle = pass ? 'rgba(255,255,255,.5)' : `rgba(${c},.42)`; cx.fill(); }
                    }
                    dot(px, py, r * (2.1 + S.charge * .45 + (S.mult > 1 ? .5 : 0)), S.mult > 1 ? '52,211,153' : c, .75);
                    cx.globalCompositeOperation = 'source-over';
                } else if (S.phase === 'aim' && !S.moving) {
                    const lc = S.lamp === 4 ? hueRgb((clock * .5) % 360) : LAMP_C[S.lamp];
                    cx.globalCompositeOperation = 'lighter'; dot(px, py, r * (2.2 + S.lamp * .35 + Math.sin(S.t * (5 + S.lamp * 2)) * .3), lc, .7 + S.lamp * .07);
                    cx.strokeStyle = `rgba(246,200,95,${.9 - ((S.t * 1.2) % 1) * .9})`; cx.lineWidth = 3 * k; cx.beginPath(); cx.arc(px, py, r + 6 * k + ((S.t * 1.2) % 1) * 22 * k, 0, 7); cx.stroke();
                    cx.globalCompositeOperation = 'source-over';
                }
                if (S.lamp > 0 && S.phase === 'aim' && !S.moving) { const lc = S.lamp === 4 ? hueRgb((clock * .5) % 360) : LAMP_C[S.lamp]; label(lampName(S.lamp), px, py - r - 24 * k - (aiming ? 22 * k : 0), (13 + S.lamp * 2) * k * (1 + Math.sin(S.t * 9) * .05), `rgb(${lc})`, '#1c1917', 'center', .24); }
                if (S.fever > 0) { cx.globalCompositeOperation = 'lighter'; dot(px, py, r * 3.4, hueRgb((clock * .5) % 360), .9); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; }
                cx.globalAlpha = .45; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(px, py + r * 1.02, r * .9, r * .28, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
                if (S.bsq > .06) drawDisc(S.ai, px, py, 1.08, Math.atan2(S.bny, S.bnx), 1 - .32 * S.bsq, 1 + .22 * S.bsq);
                else if (S.moving) { const st = Math.min(.26, sp / (5200 * k)); drawDisc(S.ai, px, py, 1.08, Math.atan2(S.vy, S.vx), 1 + st, 1 - st * .55); }
                else drawDisc(S.ai, px, py, 1.08 + b.pop * .5 + (aiming ? -.06 * S.aim.p : Math.sin(S.t * 5) * .025));
                if (S.charge && S.moving) { cx.globalCompositeOperation = 'lighter'; for (let i = 0; i < S.charge; i++) { const a = S.t * 9 + i * Math.PI * 2 / S.charge; dot(px + Math.cos(a) * (r + 9 * k), py + Math.sin(a) * (r + 9 * k), 9 * k, '110,231,183', 1); } cx.globalCompositeOperation = 'source-over'; }
                if (S.hint && S.phase === 'aim' && !S.moving && !aiming) {
                    // 指の動きの手本
                    const q = (S.t * .7) % 1, e = q < .6 ? q / .6 : 1, hx = px + 10 * k, hy = py + r + 14 * k + e * 54 * k, a = q < .6 ? 1 : 1 - (q - .6) / .4;
                    cx.globalAlpha = a * .9; cx.strokeStyle = '#fff'; cx.lineWidth = 2 * k; cx.setLineDash([4 * k, 5 * k]); cx.beginPath(); cx.moveTo(px + 10 * k, py + r + 14 * k); cx.lineTo(hx, hy); cx.stroke(); cx.setLineDash([]);
                    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(hx, hy, 11 * k, 0, 7); cx.fill(); cx.fillStyle = 'rgba(246,200,95,.9)'; cx.beginPath(); cx.arc(hx, hy, 7 * k, 0, 7); cx.fill(); cx.globalAlpha = 1;
                }
            }
            // 光(加算)
            cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round'; cx.lineJoin = 'round';
            S.lines = S.lines.filter(l => (l.life += fdt) < l.max);
            for (const l of S.lines) {
                const t = l.life / l.max, al = t < .15 ? t / .15 : 1 - (t - .15) / .85; let pts = l.pts;
                if (l.jag) { const sd = Math.floor(l.life * 30); if (sd !== l.seed || pts.length <= 4) { l.seed = sd; const [x0, y0, x1, y1] = [l.pts[0], l.pts[1], l.pts[l.pts.length - 2], l.pts[l.pts.length - 1]], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len; const out = [x0, y0]; for (let i = 1; i < 9; i++) { const q = i / 9, o = (Math.random() - .5) * 46 * k * Math.sin(q * Math.PI); out.push(x0 + dx * q + nx * o, y0 + dy * q + ny * o); } out.push(x1, y1); l.pts = out; } pts = l.pts; }
                for (const [kw, a2, col] of [[2.6, .28, l.c], [1.3, .7, l.c], [.5, 1, WHITE]] as [number, number, string][]) { cx.globalAlpha = Math.max(0, al * a2); cx.strokeStyle = `rgb(${col})`; cx.lineWidth = l.w * kw * (l.jag ? 1 : .6 + .4 * Math.sin(l.life * 70)); cx.beginPath(); cx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) cx.lineTo(pts[i], pts[i + 1]); cx.stroke(); }
            }
            S.projs = S.projs.filter(pj => {
                if (pj.wait > 0) { pj.wait -= fdt; return true; }
                pj.t += fdt / pj.dur; const t = Math.min(1, pj.t), e = t * t, dx = S.fx - pj.x0, dy = S.fy - pj.y0, len = Math.hypot(dx, dy) || 1;
                pj.x = pj.x0 + dx * e - dy / len * pj.bow * Math.sin(t * Math.PI); pj.y = pj.y0 + dy * e + dx / len * pj.bow * Math.sin(t * Math.PI);
                emit(pj.x, pj.y, 1, [pj.c, WHITE], { sp: [5, 40], life: [.15, .35], size: [4, 9], grow: -16 }); dot(pj.x, pj.y, 13 * k, pj.c, 1);
                if (t >= 1) { comboHit(pj.dmg, pj.c); return false; } return true;
            });
            for (const p of S.parts) {
                const t = p.life / p.max, al = t < .1 ? t / .1 : 1 - Math.pow((t - .1) / .9, 1.5); if (al <= 0) continue; const sz = Math.max(.5, p.size + p.grow * k * p.life);
                if (p.kind === 0) dot(p.x, p.y, sz, p.c, al);
                else if (p.kind === 1) { cx.globalAlpha = al; cx.strokeStyle = `rgb(${p.c})`; cx.lineWidth = sz; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * .04, p.y - p.vy * .04); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = sz * .4; cx.stroke(); }
                else if (p.kind === 2) { cx.globalAlpha = al; cx.strokeStyle = `rgb(${p.c})`; cx.lineWidth = p.w * k * (1 - t * .8); cx.beginPath(); cx.arc(p.x, p.y, sz, 0, 7); cx.stroke(); }
            }
            cx.globalCompositeOperation = 'source-over';
            for (const p of S.parts) { if (p.kind !== 3) continue; const t = p.life / p.max; cx.globalAlpha = 1 - t * t; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot + p.life * 9); cx.fillStyle = `rgb(${p.c})`; cx.beginPath(); cx.moveTo(-p.size, p.size * .5); cx.lineTo(0, -p.size); cx.lineTo(p.size * .8, p.size * .7); cx.closePath(); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 1; cx.stroke(); cx.restore(); }
            cx.globalAlpha = 1;
            for (const p of S.parts) { p.life += fdt; if (p.kind === 2) continue; const dk = Math.exp(-p.drag * fdt); p.vx *= dk; p.vy = p.vy * dk + p.g * k * fdt; p.x += p.vx * fdt; p.y += p.vy * fdt; }
            S.parts = S.parts.filter(p => p.life < p.max);
            // 数字
            S.txts = S.txts.filter(t => (t.life += Math.max(fdt, real * .5)) < t.max);
            for (const t of S.txts) {
                const q = t.life / t.max, sc = q < .14 ? 1.9 - (q / .14) * .9 : 1; t.vy += 520 * k * real * .5; t.x += t.vx * real * .5; t.y += t.vy * real * .5;
                cx.globalAlpha = q > .7 ? 1 - (q - .7) / .3 : 1; label(t.s, t.x, t.y, t.size * sc, t.fill, t.stroke);
            }
            cx.globalAlpha = 1;
            // 連続の数
            if (S.fever > 0 && S.phase === 'aim') {
                const sz = Math.min(64, 34 + Math.log10(S.combo + 1) * 6) * k * (1 + S.comboPunch * .3), hc = hueRgb((clock * .6) % 360);
                label(S.combo.toLocaleString(), w / 2, h * .62, sz, `rgb(${hc})`, '#3b0764'); label('HIT', w / 2, h * .62 + sz * .75, 18 * k, '#F6C85F', '#1c1917');
                cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(w * .2, h * .62 + sz * 1.15, w * .6, 5 * k); cx.fillStyle = `rgb(${hc})`; cx.fillRect(w * .2, h * .62 + sz * 1.15, w * .6 * clamp(S.fever / 4.4, 0, 1), 5 * k);
            } else if (S.combo >= 2 && S.phase === 'aim') {
                const sc = 1 + S.comboPunch * .5, sz = (34 + Math.min(26, S.combo * 2.2)) * k * sc, hot = S.combo >= 8;
                label(`${S.combo}`, w - 58 * k, h * .5, sz, hot ? '#FDE047' : '#fff', hot ? '#B91C1C' : '#7C2D12', 'right');
                label('HIT', w - 12 * k, h * .5 + sz * .12, 17 * k, '#F6C85F', '#7C2D12', 'right');
                label(`×${Math.min(3, 1 + (S.combo - 1) * .12).toFixed(2)}`, w - 12 * k, h * .5 + sz * .6, 12 * k, '#fff', '#1c1917', 'right');
            }
            // 帯の文字
            if (S.banner) {
                const bn = S.banner; bn.life += real; const q = bn.life / bn.max;
                if (q >= 1) S.banner = null; else {
                    const big = bn.s === 'BREAK!!' || bn.s === '確変' || bn.s === 'FEVER' || bn.s.startsWith('1,000,000'), sc = q < .12 ? 2.4 - (q / .12) * 1.4 : 1 + Math.sin(q * 30) * .012, al = q > .78 ? 1 - (q - .78) / .22 : 1, by = big ? h * .46 : h * .55;
                    cx.globalAlpha = al * .55; const g = cx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(0, by - (big ? 46 : 30) * k, w, (big ? 104 : 66) * k);
                    cx.globalAlpha = al; label(bn.s, w / 2, by, (bn.s.length > 8 ? 40 : big ? 58 : 34) * k * sc, bn.s === 'BREAK!!' || !big ? bn.c : `rgb(${hueRgb((clock * .6) % 360)})`, bn.s === 'BREAK!!' ? '#7C2D12' : big ? '#fff' : '#1c1917', 'center', big && bn.s !== 'BREAK!!' ? .08 : .16);
                    label(bn.sub, w / 2, by + (big ? 44 : 28) * k, (big ? 15 : 14) * k, '#fff', '#1c1917'); cx.globalAlpha = 1;
                }
            }
            if (S.hint && S.phase === 'aim' && !S.moving && !aiming) { cx.globalAlpha = .75 + Math.sin(S.t * 4) * .25; label(tx('引っぱって はなす', 'Pull back and let go'), w / 2, h * .6, 19 * k, '#fff', '#1c1917'); cx.globalAlpha = .9; const tip = wq.current.length ? seal ? tx('言葉の札に当てると その言葉が1段上がる ・ 相手に当てて目盛りを満たすと 仲間に', 'Hit a word card and it goes up a stage · fill the gauge on the monster to catch it') : tx('言葉の札に当てると その言葉が1段上がる ・ 相手に当てると ごほうびが近づく', 'Hit a word card and it goes up a stage · hit the monster to raise the prize chance') : tx('最初に 光る的へ。当たれば もう1投 ・ 外すと はじかれる', 'Aim for the glowing target first. Hit it for an extra shot · miss and you bounce off'); cx.font = `900 ${11.5 * k}px ${FONT}`; label(tip, w / 2, h * .6 + 26 * k, 11.5 * k * Math.min(1, (w - 20) / cx.measureText(tip).width), '#FDE68A', '#1c1917', 'center', .22); cx.globalAlpha = 1; }

            // 画面ぜんたい
            cx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (S.dim > .01) { cx.fillStyle = `rgba(4,3,10,${S.dim})`; cx.fillRect(0, 0, W, H); }
            if (S.fever > 0) {
                const hue = S.feverT * 220, hs = (hh: number, a: number) => `hsla(${hh % 360},95%,62%,${a})`; cx.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 4; i++) { const g = i < 2 ? cx.createLinearGradient(0, i ? H : 0, 0, i ? H - 100 * k : 100 * k) : cx.createLinearGradient(i === 2 ? 0 : W, 0, i === 2 ? 76 * k : W - 76 * k, 0); g.addColorStop(0, hs(hue + i * 90, .55)); g.addColorStop(1, hs(hue + i * 90, 0)); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
                cx.globalAlpha = .13; const ox2 = ax + S.fx, oy3 = ay + S.fy; for (let i = 0; i < 10; i++) { const a = S.feverT * .9 + i * Math.PI / 5; cx.fillStyle = hs(hue + i * 36, 1); cx.beginPath(); cx.moveTo(ox2, oy3); cx.lineTo(ox2 + Math.cos(a) * H * 1.3, oy3 + Math.sin(a) * H * 1.3); cx.lineTo(ox2 + Math.cos(a + .13) * H * 1.3, oy3 + Math.sin(a + .13) * H * 1.3); cx.closePath(); cx.fill(); }
                cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
            }
            if (S.white > .01) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = `rgba(255,250,235,${Math.min(1, S.white)})`; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over'; }
            if (S.phase === 'break') { const g = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
        };
        const loop = (t: number) => { raf = requestAnimationFrame(loop); frame(t); };
        raf = requestAnimationFrame(loop);
        paintBar();
        return () => {
            cancelAnimationFrame(raf); window.removeEventListener('resize', fit); queue = [];
            rt.removeEventListener('pointerdown', down); rt.removeEventListener('pointermove', move); rt.removeEventListener('pointerup', up); rt.removeEventListener('pointercancel', cancel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const reelSize = Math.max(64, Math.min(96, Math.floor((vw - 70) / 3)));
    const turn = ai;
    const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(22,18,12,.9), rgba(8,7,5,.88))', border: '1px solid rgba(246,200,95,.75)', boxShadow: '0 6px 18px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12)' };
    return (
        <div ref={root} data-flick data-flick-phase={phase} onContextMenu={e => e.preventDefault()}
            style={{ position: 'fixed', inset: 0, zIndex: z, touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', overflow: 'hidden', background: '#07060c', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', color: '#FFF6C8', cursor: phase === 'aim' ? 'grab' : 'default' }}>
            <style>{CSS}</style>
            <canvas ref={cvs} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
            {/* 上: 相手の名札と目盛り */}
            <div style={{ position: 'absolute', left: '50%', translate: '-50% 0', width: `min(100% - 16px, ${vw - 16}px)`, top: 8, pointerEvents: 'none' }}>
                <div style={{ ...plate, height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 6px 0 12px', borderRadius: 12 }}>
                    <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#1c1917', background: fresh ? 'linear-gradient(180deg,#FFE9A8,#D4AF37)' : '#A8A29E', padding: '2px 8px', borderRadius: 99, flex: 'none' }}>{kind === 'boss' ? 'LEGEND' : fresh ? 'NEW' : 'AGAIN'}</span>
                    <span style={{ fontWeight: 900, fontSize: 17, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textShadow: '0 1px 3px #000' }}>{monName(foe.id, foe.name)}</span>
                    <span style={{ fontSize: 12, fontWeight: 900, color: foe.color, flex: 'none', textShadow: '0 1px 2px #000' }}>{en(foe.el)} Lv{foe.lv}</span>
                    <span data-flick-shots={shots} style={{ marginLeft: 'auto', flex: 'none', display: 'flex', gap: 5, alignItems: 'center' }}>
                        {Array.from({ length: Math.max(SHOTS, shots) }, (_, i) => <i key={i} style={{ width: 11, height: 11, rotate: '45deg', borderRadius: 2, background: i < shots ? 'linear-gradient(135deg,#FFF6C8,#F6C85F)' : 'rgba(255,255,255,.14)', boxShadow: i < shots ? '0 0 8px #F6C85F' : 'none', transition: 'background .2s' }} />)}
                    </span>
                    {!seal && phase === 'aim' ? <button type="button" data-flick-ui data-flick-skip onClick={() => api.current.skip()}
                        style={{ pointerEvents: 'auto', flex: 'none', minWidth: 46, height: 30, marginLeft: 6, padding: '0 10px', borderRadius: 99, border: '1px solid rgba(246,200,95,.7)', background: 'rgba(246,200,95,.12)', color: '#FFF6C8', fontSize: 12, fontWeight: 900, cursor: 'pointer' }}>{tx('とばす', 'Skip')}</button> : <span style={{ width: 6 }} />}
                </div>
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px' }}>
                    <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1, color: '#FFF6C8', flex: 'none', textShadow: '0 1px 3px #000, 0 0 6px #000', lineHeight: 1.15, textAlign: 'center' }}>{seal ? tx('仲間になる確率', 'CATCH CHANCE') : tx('ごほうびの確率', 'PRIZE CHANCE')}<span style={{ display: 'block', fontSize: 9, fontWeight: 800, color: '#E8D9A8', letterSpacing: 0 }}>{tx('当てるほど上がる', 'hit to raise')}</span></span>
                    <div ref={barBox} className="fk-bar" style={{ flex: 1, height: 16, borderRadius: 8, background: 'rgba(8,7,5,.85)', border: '1.5px solid rgba(246,200,95,.8)', overflow: 'hidden', position: 'relative' }}>
                        <div ref={lagEl} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '0%', background: '#fff', transition: 'width .16s ease-out' }} />
                        <div ref={barEl} data-flick-gauge className="fk-fill" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '0%', transition: 'width .55s cubic-bezier(.3,.9,.4,1) .12s' }} />
                        {[25, 50, 75].map(v => <span key={v} style={{ position: 'absolute', left: `${v}%`, top: 0, bottom: 0, width: 1.5, background: 'rgba(0,0,0,.4)' }} />)}
                    </div>
                    <span style={{ flex: 'none', minWidth: 50, textAlign: 'right', fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 21, fontWeight: 900, color: '#F6C85F', textShadow: '0 2px 0 #000, 0 0 8px #000' }}><span ref={pctEl}>0</span><span style={{ fontSize: 12 }}>%</span></span>
                </div>
            </div>

            {/* 絵が3つ回る */}
            {phase !== 'aim' && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, animation: 'fk-pop .3s cubic-bezier(.2,1.4,.4,1) both', zIndex: 7, pointerEvents: 'none' }}>
                    <Reels ref={reels} strip={[{ id: foe.id, img: foe.img }, ...strip.filter(s => s.id !== foe.id)]} size={reelSize} sfx={sfx} cutin={team[0]?.img} />
                    {phase === 'slot' && <div style={{ padding: '3px 14px', borderRadius: 99, background: 'rgba(11,9,7,.8)', fontSize: 13, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8' }}>{tx('3つ そろえば ', 'Match 3: ')}{seal ? tx('仲間になる', 'it joins you') : prize}</div>}
                    {!seal && phase === 'got' && <div data-flick-prize={slot || ''} style={{ textAlign: 'center', animation: 'fk-pop .35s cubic-bezier(.2,1.6,.4,1) both' }}>
                        <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontSize: slot === 'jack' ? 36 : 22, fontWeight: 900, letterSpacing: 5, color: slot === 'jack' ? '#F6C85F' : '#fff', textShadow: slot === 'jack' ? `0 0 18px ${GOLD}, 0 2px 0 #000` : '0 1px 4px #000' }}>{slot === 'jack' ? tx('大当たり', 'JACKPOT') : slot === 'reach' ? tx('おしい', 'SO CLOSE') : tx('はずれ', 'MISS')}</div>
                        {slot === 'jack' && <div style={{ fontSize: 16, fontWeight: 900, color: '#fff', textShadow: '0 1px 4px #000' }}>{prize}</div>}
                    </div>}
                    {seal && phase === 'got' && <div data-flick-got style={{ textAlign: 'center', animation: 'fk-pop .4s cubic-bezier(.2,1.6,.4,1) .9s both' }}>
                        <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontSize: 38, fontWeight: 900, letterSpacing: 6, color: '#F6C85F', WebkitTextStroke: '1px #7C2D12', textShadow: `0 0 18px ${GOLD}` }}>GET</div>
                        <div style={{ fontSize: 16, fontWeight: 900, color: '#fff', textShadow: '0 1px 4px #000, 0 0 8px #000' }}>{tx(`${foe.name}が 仲間になった`, `${monName(foe.id, foe.name)} joined your team!`)}</div>
                    </div>}
                    {phase === 'gone' && <div data-flick-gone style={{ textAlign: 'center', padding: '6px 16px', borderRadius: 14, background: 'rgba(11,9,7,.85)', border: '1px solid rgba(246,200,95,.6)' }}>
                        <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 3 }}>{tx('にげられた', 'It got away!')}</div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#86EFAC' }}>{tx('次は はじめから +15%', 'Next time: head start +15%')}</div>
                    </div>}
                </div>
            )}

            {/* 下: 隊の順番と、それぞれの技 */}
            <div style={{ position: 'absolute', left: '50%', translate: '-50% 0', width: `min(100% - 16px, ${vw - 16}px)`, bottom: 8, height: 70, pointerEvents: 'none', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 8, ...plate }}>
                {team.map((m, i) => {
                    const now = phase === 'aim' && i === turn;
                    return (
                        <div key={i} data-flick-slot={now ? 'now' : ''} style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 7, padding: '4px 6px', borderRadius: 11, background: now ? `linear-gradient(180deg, ${m.color}55, ${m.color}22)` : 'rgba(255,255,255,.05)', border: `1.5px solid ${now ? '#F6C85F' : 'rgba(255,255,255,.12)'}`, boxShadow: now ? '0 0 14px rgba(246,200,95,.55)' : 'none', opacity: now || phase !== 'aim' ? 1 : .72, transition: 'all .2s' }}>
                            <div style={{ position: 'relative', width: 40, height: 40, borderRadius: '50%', flex: 'none', background: `radial-gradient(circle at 35% 28%, #fff, ${m.color}66 70%, ${m.color})`, border: `2px solid ${m.color}`, overflow: 'hidden' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={m.img} alt="" draggable={false} style={{ position: 'absolute', inset: '-8%', width: '116%', height: '116%', objectFit: 'contain' }} />
                            </div>
                            <div style={{ minWidth: 0, lineHeight: 1.25 }}>
                                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 1, color: now ? '#F6C85F' : '#A8A29E' }}>{now ? 'GO' : `${i + 1}`}</div>
                                <div style={{ fontSize: 12.5, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{kindName(KIND[m.type] || 'laser')}</div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const CSS = `
@keyframes fk-pop { from { opacity: 0; scale: .5; } to { opacity: 1; scale: 1; } }
@keyframes fk-run { to { background-position: -200% 0; } }
.fk-fill { background-image: linear-gradient(180deg, #FFF3B8, #F6C85F 45%, #C8901E); box-shadow: inset 0 1px 0 rgba(255,255,255,.7); }
.fk-bar[data-full="1"] { box-shadow: 0 0 16px #F6C85F; }
.fk-bar[data-full="1"] .fk-fill { background-image: linear-gradient(90deg, #F6C85F, #FFFBE8, #F6C85F); background-size: 200% 100%; animation: fk-run .7s linear infinite; }
`;
