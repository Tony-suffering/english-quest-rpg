'use client';

/**
 * 仲間にする場面(2026-12-09 本人「捕まえるところを凄い作りに。指ざわりと操作性。スロットと操作性で一瞬も飽きさせない」
 * 「最初としてはいいけど作りが雑。丸写しはだめだけど、引っぱって弾くゲームの型をちゃんと見て」)
 *
 * 引っぱって弾く型から借りた仕組み(絵・名前・画面の見た目は自前):
 * - 弾くのは自分の隊の子。隊の3体が場に立っていて、順番に1体ずつ弾く。止まった所に残る
 * - 動いている子が、立っている仲間に触れると、その仲間が野生へ撃つ(1投に1回ずつ)
 * - 引いた強さで伸びる太い矢印。壁ではね返る先まで点線で見せる
 * - 当て続けると連続の倍率、回っている的(弱点)の側から当てると1.6倍、結晶ではね返ると加速、光の玉に触れるとその1投が2倍
 * - 場の結晶の並びは毎回3種から変わる
 *
 * 3投のあと、目盛りがそのまま当たりの確率になって、絵が3つ回る
 * - mode 'bonus'(旅): 仲間になるのは決まっている。そろえば経験の大当たり
 * - mode 'seal'(カードで戦う): そろえば仲間になる。逃げられたら次は目盛りが最初から +15%
 * 当たりを決めるのはこの部品。呼ぶ側は onDone の結果(slot / caught)を見て経験や仲間を書く
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Reels, { rollSlot, type ReelsHandle, type Sym } from '../spin/Reels';
import { burst, word, shake, rim, confetti, sealFx, fxEl } from './Fx';
import { emit, ring, beam, rgb } from './FxGL';
import type { BUnit } from './Battle';
import { tx, en, monName } from './MonKit';

export type CapRes = { caught: boolean; slot: 'jack' | 'reach' | 'miss'; gauge: number; hits: number; maxCombo: number };
type Props = {
    foe: BUnit;
    /** 弾く子たち(先頭から3体まで)。1体だけなら、その子を3回弾く */
    team: BUnit[]; kind: 'wild' | 'rival' | 'boss';
    /** 最初から入っている目盛り(連戦と、前に逃げられた分) */
    bonus: number; sure: boolean; fresh: boolean; strip: Sym[]; bg: string;
    mode?: 'seal' | 'bonus'; dark?: boolean; prize?: string; z?: number;
    sfx: (n: string) => void; onDone: (r: CapRes) => void;
};

const GOLD = '#D4AF37';
const SHOTS = 3;
const NEED = { wild: 100, rival: 135, boss: 110 } as const;
const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* 震えない端末 */ } };
const WHITE: [number, number, number] = [255, 255, 255], GLD: [number, number, number] = [255, 214, 110];
/** 結晶の並び(場の幅と高さに対する割合)。毎回どれか1つ */
const LAYOUTS: [number, number][][] = [
    [[.2, .07], [.8, .07], [.5, .57]],
    [[.07, .5], [.93, .5], [.5, .62], [.5, .04]],
    [[.26, .52], [.74, .52], [.13, .1], [.87, .1]],
];
const ORBS: [number, number][] = [[.5, .46], [.2, .4], [.8, .4], [.32, .64], [.68, .64], [.5, .7]];

export default function Capture({ foe, team: teamIn, kind, bonus, sure, fresh, strip, bg, sfx, onDone, mode = 'seal', dark = false, prize = tx('経験 +30', 'EXP +30'), z = 5000 }: Props) {
    const seal = mode === 'seal';
    const foeName = monName(foe.id, foe.name);
    const team = useMemo(() => teamIn.slice(0, 3), [teamIn]);
    const n = Math.max(1, team.length);
    const ink = dark ? '#FFF6C8' : '#292524', sub = dark ? '#E8D9A8' : '#57534E', edge = dark ? '0 1px 4px #000' : '0 1px 0 #fff';
    const [phase, setPhase] = useState<'aim' | 'slot' | 'got' | 'gone'>('aim');
    const [shots, setShots] = useState(SHOTS);
    const [gauge, setGauge] = useState(Math.min(95, bonus));
    const [combo, setCombo] = useState(0);
    const [hint, setHint] = useState(true);
    const [slot, setSlot] = useState<'jack' | 'reach' | 'miss' | null>(null);
    const [size, setSize] = useState({ w: 0, h: 0, x: 0, y: 0 });
    const layout = useMemo(() => LAYOUTS[Math.floor(Math.random() * LAYOUTS.length)], []);

    const arena = useRef<HTMLDivElement>(null);
    const monEl = useRef<HTMLDivElement>(null), weakEl = useRef<HTMLDivElement>(null), orbEl = useRef<HTMLDivElement>(null);
    const aimEl = useRef<SVGPolylineElement>(null), arrowEl = useRef<SVGPolygonElement>(null), gradEl = useRef<SVGLinearGradientElement>(null), powEl = useRef<HTMLDivElement>(null);
    const unitEl = useRef<(HTMLDivElement | null)[]>([]), pegEl = useRef<(HTMLDivElement | null)[]>([]);
    const reels = useRef<ReelsHandle>(null);
    const timers = useRef<number[]>([]);
    const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
    const el = fxEl(foe.type);

    // 動くものは全部ここ(毎コマ React を通さない)
    const S = useRef({
        u: [] as { x: number; y: number }[], ai: 0, vx: 0, vy: 0, moving: false, mx: 0, my: 0, t: 0, combo: 0, maxCombo: 0, hits: 0, mult: 1,
        dmg: (Math.min(95, bonus) / 100) * NEED[kind], shots: SHOTS, stop: 0, lastHit: 0, lastWall: 0, pegAt: [0, 0, 0, 0],
        used: [false, false, false], orb: { x: 0, y: 0, on: false }, ox: 0, oy: 0,
        drag: null as null | { sx: number; sy: number; step: number; id: number }, ended: false, phase: 'aim', shotAt: 0, ow: 0, oh: 0,
    });

    // 場の大きさ(スマホは画面いっぱい、PC は中央の柱)。上に名前、下に目盛りと隊
    useEffect(() => {
        const fit = () => {
            const W = window.innerWidth, H = window.innerHeight, w = Math.min(W, 520), top = 58, h = H - top - 122;
            setSize({ w, h, x: (W - w) / 2, y: top });
            const s = S.current;
            if (!s.u.length) {
                const xs = n === 1 ? [.5] : n === 2 ? [.32, .68] : [.2, .5, .8];
                s.u = xs.map(k => ({ x: w * k, y: h * .84 }));
                const o = ORBS[Math.floor(Math.random() * ORBS.length)]; s.orb = { x: w * o[0], y: h * o[1], on: true };
            } else if (s.ow && (s.ow !== w || s.oh !== h)) {
                // 向きを変えた・画面を分けた: 立っている子と光の玉を同じ割合で置き直し、場の中に収める(場の外に残って見えなくなっていた)
                const kx = w / s.ow, ky = h / s.oh, r = 27, cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
                s.u.forEach(p => { p.x = cl(p.x * kx, r, w - r); p.y = cl(p.y * ky, r, h - r); });
                s.orb.x *= kx; s.orb.y *= ky;
            }
            s.ow = w; s.oh = h;
        };
        fit(); window.addEventListener('resize', fit);
        return () => { window.removeEventListener('resize', fit); timers.current.forEach(t => window.clearTimeout(t)); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const geo = useMemo(() => {
        const { w, h } = size;
        return { R: Math.min(w * .2, h * .16), r: 27, mon: { x: w / 2, y: h * .27 }, peg: layout.map(([a, b]) => ({ x: w * a, y: h * b })), pr: 15, or: 17 };
    }, [size, layout]);
    const G = useRef(geo); G.current = geo;
    const SZ = useRef(size); SZ.current = size;
    const abs = (x: number, y: number) => ({ x: x + SZ.current.x, y: y + SZ.current.y });
    const pctOf = () => Math.min(100, Math.round((S.current.dmg / NEED[kind]) * 100));

    const toSlot = () => {
        const s = S.current; if (s.ended) return; s.ended = true; s.phase = 'slot'; s.moving = false; s.drag = null; clearAim();
        const pct = pctOf();
        setPhase('slot'); setCombo(0); sfx('turn');
        // 表示どおり「目盛り = 当たりの確率」(0% のときだけ下限 8%)
        const p = sure || pct >= 100 ? 1 : Math.max(.08, pct / 100);
        const want = { id: foe.id, img: foe.img };
        const pool = [want, ...strip.filter(x => x.id !== foe.id)];
        if (pool.length < 2) pool.push({ id: `_${team[0]?.id || 'x'}`, img: team[0]?.img || foe.img });   // 絵が1種だけだと外れでも3つそろって見える
        const res = rollSlot(pool, p, .7, want);
        later(520, () => {
            void reels.current?.run(res).then(() => {
                const out = (caught: boolean): CapRes => ({ caught, slot: res.kind, gauge: pct, hits: s.hits, maxCombo: s.maxCombo });
                setSlot(res.kind);
                if (!seal) {
                    // 旅: 仲間になるのは決まっている。回転は経験の当たりだけを決めて、すぐ次の場面へ渡す
                    setPhase('got');
                    if (res.kind === 'jack') { sfx('win'); buzz([30, 40, 30, 40, 120]); confetti(el, 60); rim('rgba(246,200,95,.85)', 900); } else { sfx(res.kind === 'reach' ? 'ward' : 'click'); buzz(20); }
                    later(res.kind === 'jack' ? 1700 : 950, () => onDone(out(true)));
                } else if (res.kind === 'jack') {
                    setPhase('got'); sfx('win'); buzz([30, 40, 30, 40, 120]);
                    sealFx(monEl.current, unitEl.current[s.ai], el);
                    monEl.current?.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.1' }], { duration: 900, fill: 'forwards', easing: 'ease-in' });
                    later(1700, () => { confetti(el, fresh ? 70 : 40); rim('rgba(246,200,95,.85)', 900); sfx('heal'); buzz(200); });
                    later(3300, () => onDone(out(true)));
                } else {
                    setPhase('gone'); sfx('die'); buzz(60);
                    monEl.current?.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 14px', opacity: 1, offset: .25 }, { translate: '0 -220px', opacity: 0 }], { duration: 700, fill: 'forwards', easing: 'cubic-bezier(.5,0,.8,.4)' });
                    later(1700, () => onDone(out(false)));
                }
            });
        });
    };

    // 毎コマ
    useEffect(() => {
        if (!size.w) return;
        let raf = 0, prev = performance.now();
        const add = (v: number) => { const s = S.current; s.dmg += v; const pct = pctOf(); setGauge(pct); if (pct >= 100 && !s.ended && s.phase === 'aim') { s.moving = false; s.phase = 'full'; s.drag = null; clearAim(); later(280, toSlot); } };   // 満タンの瞬間に入力を閉じる(回転の裏でもう1投撃てていた)
        const hitMon = (nx: number, ny: number, speed: number, now: number) => {
            const s = S.current, g = G.current;
            if (now - s.lastHit < 90) return;
            s.lastHit = now; s.combo++; s.hits++; s.maxCombo = Math.max(s.maxCombo, s.combo);
            // 弱点: 輪のまわりを回る的に近い側から当てる
            const ang = Math.atan2(ny, nx), wa = s.t * 1.3;
            const weak = Math.abs(Math.atan2(Math.sin(ang - wa), Math.cos(ang - wa))) < .6;
            const v = (1.8 + speed / 420) * (1 + (s.combo - 1) * .15) * (weak ? 1.6 : 1) * s.mult;
            const p = abs(s.mx + nx * g.R, s.my + ny * g.R), power = weak ? 3 : s.combo >= 4 ? 2 : 1;
            s.stop = now + (weak ? 110 : 55);   // 当たった瞬間、一拍止める
            burst(p, fxEl(team[s.ai]?.type), power, weak ? tx(`弱点 +${Math.round(v)}`, `Weak spot +${Math.round(v)}`) : `+${Math.round(v)}`);
            shake(arena.current, weak ? 2 : .6 + Math.min(1.4, s.combo * .2));
            if (weak) { rim(`${foe.color}aa`, 300); ring(p.x, p.y, WHITE, 150, 380, 7); }
            sfx(weak ? 'strike' : 'hit'); buzz(weak ? [20, 20, 40] : 14);
            setCombo(s.combo);
            monEl.current?.querySelector('img')?.animate([{ scale: '1 1', filter: 'brightness(2.4)' }, { scale: `${1 + .1 * power} ${1 - .1 * power}`, filter: 'brightness(1.5)', offset: .3 }, { scale: '1 1', filter: 'none' }], { duration: 260, easing: 'ease-out' });
            add(v);
        };
        // 次の光の玉は、隊の子の近くには置かない(弾いた瞬間に勝手に2倍が付いていた)
        const newOrb = () => {
            const s = S.current, { w, h } = SZ.current, g = G.current;
            const ok = ORBS.filter(([a, b]) => s.u.every(p => Math.hypot(p.x - w * a, p.y - h * b) > g.r * 2 + g.or + 6));
            const list = ok.length ? ok : ORBS, o = list[Math.floor(Math.random() * list.length)];
            s.orb = { x: w * o[0], y: h * o[1], on: true }; if (orbEl.current) orbEl.current.style.display = '';
        };
        const endShot = () => {
            const s = S.current;
            s.moving = false; s.combo = 0; s.mult = 1; s.shots--; s.used = [false, false, false]; s.vx = s.vy = 0;
            s.ai = (s.ai + 1) % n;
            setCombo(0); setShots(s.shots);
            if (s.shots <= 0) later(380, toSlot); else { sfx('draw'); newOrb(); }
        };
        const tick = (now: number) => {
            raf = requestAnimationFrame(tick);
            const s = S.current, g = G.current, { w, h } = SZ.current;
            const dt = Math.min(.033, (now - prev) / 1000); prev = now;
            s.t += dt;
            // 野生はゆっくり左右に揺れる
            if (s.phase === 'aim') { s.mx = g.mon.x + Math.sin(s.t * .9) * w * .15; s.my = g.mon.y + Math.sin(s.t * 1.7) * 9; }
            const b = s.u[s.ai];
            if (s.moving && b && now >= s.stop) {
                const N = 5, d = dt / N;
                for (let i = 0; i < N && s.moving; i++) {
                    b.x += s.vx * d; b.y += s.vy * d;
                    let wall = false;
                    if (b.x < g.r) { b.x = g.r; s.vx = Math.abs(s.vx); wall = true; } else if (b.x > w - g.r) { b.x = w - g.r; s.vx = -Math.abs(s.vx); wall = true; }
                    if (b.y < g.r) { b.y = g.r; s.vy = Math.abs(s.vy); wall = true; } else if (b.y > h - g.r) { b.y = h - g.r; s.vy = -Math.abs(s.vy); wall = true; }
                    if (wall && now - s.lastWall > 60) { s.lastWall = now; const p = abs(b.x, b.y); emit({ x: p.x, y: p.y, n: 8, c: [WHITE, GLD], speed: [60, 260], life: [.2, .45], size: [2, 4], kind: 1 }); sfx('click'); buzz(6); }
                    // 野生
                    let dx = b.x - s.mx, dy = b.y - s.my, dist = Math.hypot(dx, dy);
                    if (dist < g.R + g.r && dist > 0) {
                        const nx = dx / dist, ny = dy / dist, dot = s.vx * nx + s.vy * ny, speed = Math.hypot(s.vx, s.vy);
                        b.x = s.mx + nx * (g.R + g.r + .5); b.y = s.my + ny * (g.R + g.r + .5);
                        // 向かって当たったときだけ数える(揺れてきた野生に押されただけでは当たりにしない)。当たるたびに少し遅くなる
                        if (dot < 0) { s.vx -= 2 * dot * nx; s.vy -= 2 * dot * ny; s.vx *= .88; s.vy *= .88; if (speed > 140) hitMon(nx, ny, speed, now); }
                        else if (speed < 140) { s.vx += nx * 160; s.vy += ny * 160; }
                    }
                    // 結晶: はね返って加速
                    g.peg.forEach((pg, k) => {
                        dx = b.x - pg.x; dy = b.y - pg.y; dist = Math.hypot(dx, dy);
                        if (dist < g.pr + g.r && dist > 0) {
                            const nx = dx / dist, ny = dy / dist, dot = s.vx * nx + s.vy * ny;
                            b.x = pg.x + nx * (g.pr + g.r + .5); b.y = pg.y + ny * (g.pr + g.r + .5);
                            if (dot < 0) { s.vx -= 2 * dot * nx; s.vy -= 2 * dot * ny; }
                            const sp = Math.hypot(s.vx, s.vy), up = Math.min(2100, sp * 1.18 + 120) / (sp || 1); s.vx *= up; s.vy *= up;
                            if (now - s.pegAt[k] > 80) { s.pegAt[k] = now; const p = abs(pg.x, pg.y); ring(p.x, p.y, GLD, 70, 300, 5); emit({ x: p.x, y: p.y, n: 14, c: [GLD, WHITE], speed: [120, 420], life: [.25, .5], size: [2, 4.5], kind: 1 }); sfx('ward'); buzz(10); pegEl.current[k]?.animate([{ scale: '1.7' }, { scale: '1' }], { duration: 240, easing: 'ease-out' }); }
                        }
                    });
                    // 光の玉: この1投が2倍
                    if (s.orb.on && Math.hypot(b.x - s.orb.x, b.y - s.orb.y) < g.or + g.r) {
                        s.orb.on = false; s.mult = 2; if (orbEl.current) orbEl.current.style.display = 'none';
                        const p = abs(s.orb.x, s.orb.y); burst(p, 'light', 2, tx('2倍', 'x2')); ring(p.x, p.y, GLD, 130, 420, 7); sfx('heal'); buzz([10, 20, 30]);
                    }
                    // 立っている仲間: 触れると野生へ撃つ(1投に1回ずつ)
                    for (let k = 0; k < s.u.length && now - s.shotAt > 150; k++) {   // 弾いた直後は数えない(隣で止まっていた子にただで撃たせない)
                        if (k === s.ai || s.used[k] || !team[k]) continue; const mp = s.u[k], m = team[k];
                        if (Math.hypot(b.x - mp.x, b.y - mp.y) < g.r * 2) {
                            s.used[k] = true; const a = abs(mp.x, mp.y), t2 = abs(s.mx, s.my), c = rgb(m.color);
                            beam(a.x, a.y, t2.x, t2.y, c, 380, 18); ring(a.x, a.y, c, 100, 320, 6);
                            unitEl.current[k]?.animate([{ scale: '1.5', filter: 'brightness(1.8)' }, { scale: '1', filter: 'none' }], { duration: 380, easing: 'ease-out' });
                            sfx('swing');
                            later(160, () => { const v = 5 * s.mult; s.hits++; burst(abs(s.mx, s.my), fxEl(m.type), 2, `${monName(m.id, m.name)} +${v}`); shake(arena.current, 1); sfx('strike'); buzz(18); add(v); });
                        }
                    }
                }
                // 速いうちは長く走り、遅くなったらすぐ止まる(だらだら転がる時間を作らない)
                const k = Math.exp(-(Math.hypot(s.vx, s.vy) < 420 ? 2.2 : .62) * dt); s.vx *= k; s.vy *= k;
                const sp = Math.hypot(s.vx, s.vy);
                if (sp > 450) { const p = abs(b.x, b.y); emit({ x: p.x, y: p.y, n: 2, c: [WHITE, GLD, rgb(team[s.ai]?.color || '#ffffff')], speed: [10, 70], life: [.2, .45], size: [5, 12], grow: -14, spread: 8 }); }
                // 1投は長くても6秒(挟まって止まらないのを防ぐ)
                if (s.moving && (sp < 85 || now - s.shotAt > 6000)) endShot();
            }
            // 画面へ
            s.u.forEach((p, k) => {
                const e = unitEl.current[k]; if (!e) return;
                const me = k === s.ai, ox = me && s.drag ? s.ox : 0, oy = me && s.drag ? s.oy : 0;
                e.style.transform = `translate(${p.x + ox - g.r}px,${p.y + oy - g.r}px)`;
                e.dataset.on = me && !s.moving && s.phase === 'aim' ? '1' : '0';
            });
            if (monEl.current) monEl.current.style.transform = `translate(${s.mx - g.R}px,${s.my - g.R}px)`;
            if (weakEl.current) { const a = s.t * 1.3; weakEl.current.style.transform = `translate(${s.mx + Math.cos(a) * g.R - 13}px,${s.my + Math.sin(a) * g.R - 13}px)`; }
            if (orbEl.current) orbEl.current.style.transform = `translate(${s.orb.x - g.or}px,${s.orb.y - g.or + Math.sin(s.t * 3) * 3}px)`;
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [size.w, size.h]);

    // 引っぱる(画面のどこからでも)
    const MAXP = 150;
    const pull = (e: React.PointerEvent) => {
        const d = S.current.drag; if (!d) return { dx: 0, dy: 0, len: 0, p: 0 };
        const dx = d.sx - e.clientX, dy = d.sy - e.clientY, len = Math.hypot(dx, dy);
        return { dx, dy, len, p: Math.min(1, len / MAXP) };
    };
    const clearAim = () => { aimEl.current?.setAttribute('points', ''); arrowEl.current?.setAttribute('points', ''); if (powEl.current) powEl.current.style.width = '0%'; };
    const down = (e: React.PointerEvent) => {
        const s = S.current; if (s.phase !== 'aim' || s.moving || s.shots <= 0 || s.ended) return;
        if (s.drag) return;   // 2本目の指は無視する
        try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* 古い端末 */ }
        s.drag = { sx: e.clientX, sy: e.clientY, step: 0, id: e.pointerId }; s.ox = s.oy = 0; setHint(false);
    };
    const move = (e: React.PointerEvent) => {
        const s = S.current, g = G.current, b = s.u[s.ai]; if (!s.drag || !b || e.pointerId !== s.drag.id) return;
        const { dx, dy, len, p } = pull(e); const { w, h } = SZ.current;
        const ux = len ? dx / len : 0, uy = len ? dy / len : 0;
        s.ox = -ux * p * 26; s.oy = -uy * p * 26;   // 弾く子は指の方へ少し引かれる
        if (powEl.current) { powEl.current.style.width = `${Math.round(p * 100)}%`; powEl.current.style.background = p > .85 ? 'linear-gradient(90deg,#F59E0B,#DC2626)' : `linear-gradient(90deg,${GOLD},#10B981)`; }
        const step = Math.floor(p * 4); if (step !== s.drag.step) { s.drag.step = step; buzz(4 + step * 3); if (step > 0) sfx('click'); }
        if (len < 14) { clearAim(); return; }
        // 太い矢印: 引くほど長く太く
        const L = 46 + p * 150, wd = 9 + p * 11, hd = wd * 2.1, hl = 26 + p * 16;
        const x0 = b.x + s.ox + ux * (g.r + 4), y0 = b.y + s.oy + uy * (g.r + 4), x1 = x0 + ux * L, y1 = y0 + uy * L, px = -uy, py = ux;
        const xs = x1 - ux * hl, ys = y1 - uy * hl;
        const P = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
        arrowEl.current?.setAttribute('points', [P(x0 + px * wd * .45, y0 + py * wd * .45), P(xs + px * wd, ys + py * wd), P(xs + px * hd, ys + py * hd), P(x1, y1), P(xs - px * hd, ys - py * hd), P(xs - px * wd, ys - py * wd), P(x0 - px * wd * .45, y0 - py * wd * .45)].join(' '));
        if (gradEl.current) { gradEl.current.setAttribute('x1', String(x0)); gradEl.current.setAttribute('y1', String(y0)); gradEl.current.setAttribute('x2', String(x1)); gradEl.current.setAttribute('y2', String(y1)); }
        // その先の道すじ(壁で2回はね返る所まで)
        let x = x1, y = y1, vx = ux, vy = uy, left = 120 + p * 300; const pts = [P(x, y)];
        for (let i = 0; i < 3 && left > 0; i++) {
            const tx = vx > 0 ? (w - g.r - x) / vx : vx < 0 ? (g.r - x) / vx : 1e9, ty = vy > 0 ? (h - g.r - y) / vy : vy < 0 ? (g.r - y) / vy : 1e9;
            const t = Math.max(0, Math.min(tx, ty, left)); x += vx * t; y += vy * t; left -= t; pts.push(P(x, y));
            if (t === tx) vx = -vx; else if (t === ty) vy = -vy; else break;
        }
        aimEl.current?.setAttribute('points', pts.join(' '));
    };
    const up = (e: React.PointerEvent) => {
        const s = S.current, b = s.u[s.ai]; if (!s.drag || !b || e.pointerId !== s.drag.id) return;
        const { dx, dy, len, p } = pull(e); s.drag = null; clearAim(); s.ox = s.oy = 0;
        if (len < 22 || s.phase !== 'aim' || s.ended || s.moving) return;   // 短すぎる引き・満タン後・回転中は撃たない

        const sp = 520 + p * 1500; s.vx = (dx / len) * sp; s.vy = (dy / len) * sp; s.moving = true; s.stop = 0; s.shotAt = performance.now();
        sfx('swing'); buzz(22);
        const a = abs(b.x, b.y); ring(a.x, a.y, WHITE, 70 + p * 70, 280, 6);
    };
    // 戻るジェスチャ・通知・着信で指が奪われたときは、撃たずに取り消す(勝手に1投減っていた)
    const cancel = (e: React.PointerEvent) => { const s = S.current; if (!s.drag || e.pointerId !== s.drag.id) return; s.drag = null; s.ox = s.oy = 0; clearAim(); };
    // とばす: 旅では仲間になるのは決まっているので、いつでも回転へ
    const skip = () => { const s = S.current; if (s.ended || s.phase === 'full') return; buzz(10); toSlot(); };

    const { w, h, x, y } = size, g = geo;
    const full = gauge >= 100 || sure;
    const reelSize = Math.max(64, Math.min(96, Math.floor((w - 70) / 3)));
    const turn = (SHOTS - shots) % n;
    return (
        <div data-cap data-cap-phase={phase} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onContextMenu={e => e.preventDefault()}
            style={{ position: 'fixed', inset: 0, zIndex: z, touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', overflow: 'hidden', background: dark ? `radial-gradient(ellipse at 50% 34%, ${foe.color}33, rgba(6,5,2,.5) 46%, rgba(4,3,1,.9) 86%), url(${bg}) center/cover` : `radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0) 40%, rgba(255,251,235,.75) 100%), url(${bg}) center/cover`, fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', color: ink, cursor: phase === 'aim' ? 'grab' : 'default' }}>
            <style>{CSS}</style>
            {/* 上: 相手の名札と、残りの回数 */}
            <div style={{ position: 'absolute', left: x + 10, width: Math.max(0, w - 20), top: 8, height: 42, pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', boxSizing: 'border-box', borderRadius: 14, background: dark ? 'rgba(11,9,7,.82)' : 'rgba(255,255,255,.9)', border: `1.5px solid ${GOLD}`, boxShadow: '0 4px 14px rgba(0,0,0,.18)' }}>
                <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#fff', background: fresh ? 'linear-gradient(180deg,#E5C04A,#B8941E)' : '#78716C', padding: '2px 8px', borderRadius: 99, flex: 'none' }}>{kind === 'boss' ? 'LEGEND' : fresh ? 'NEW' : 'AGAIN'}</span>
                <span style={{ fontWeight: 900, fontSize: 17, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{foeName}</span>
                <span style={{ fontSize: 12, fontWeight: 900, color: foe.color, flex: 'none' }}>{en(foe.el)} Lv{foe.lv}</span>
                <span data-cap-shots={shots} style={{ marginLeft: 'auto', flex: 'none', fontSize: 11, fontWeight: 900, color: sub }}>{tx('あと ', '')}<b style={{ fontSize: 20, color: dark ? '#F6C85F' : '#A16207' }}>{shots}</b>{tx(' 回', ' left')}</span>
                {!seal && phase === 'aim' && <button type="button" data-cap-skip onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()} onClick={skip}
                    style={{ pointerEvents: 'auto', flex: 'none', minWidth: 44, height: 32, padding: '0 10px', borderRadius: 99, border: `1.5px solid ${GOLD}`, background: dark ? 'rgba(246,200,95,.14)' : '#FFFBEB', color: ink, fontSize: 12, fontWeight: 900, cursor: 'pointer' }}>{tx('とばす', 'Skip')}</button>}
            </div>

            {/* 場 */}
            <div ref={arena} data-cap-arena style={{ position: 'absolute', left: x, top: y, width: w, height: h }}>
                <div style={{ position: 'absolute', inset: 4, borderRadius: 24, border: `3px solid ${GOLD}`, boxShadow: `inset 0 0 0 2px rgba(255,255,255,.5), inset 0 0 50px ${dark ? 'rgba(246,200,95,.2)' : 'rgba(184,148,30,.28)'}, 0 6px 18px rgba(0,0,0,.2)`, pointerEvents: 'none' }} />
                {w > 0 && <>
                    {/* 足もとの陣 */}
                    <div style={{ position: 'absolute', left: g.mon.x - g.R * 2.1, top: g.mon.y - g.R * .1, width: g.R * 4.2, height: g.R * 1.9, borderRadius: '50%', border: `2px solid ${foe.color}66`, background: `radial-gradient(ellipse, ${foe.color}2e, transparent 68%)`, pointerEvents: 'none' }} />
                    <svg width={w} height={h} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible', zIndex: 4 }}>
                        <defs><linearGradient ref={gradEl} id="cp-arrow" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FDE68A" /><stop offset=".55" stopColor="#F59E0B" /><stop offset="1" stopColor="#DC2626" /></linearGradient></defs>
                        <polyline ref={aimEl} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 14" style={{ filter: 'drop-shadow(0 0 3px #B8941E)' }} />
                        <polygon ref={arrowEl} fill="url(#cp-arrow)" stroke="#fff" strokeWidth={3} strokeLinejoin="round" style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.35))' }} />
                    </svg>
                    {g.peg.map((p, k) => <div key={k} ref={e => { pegEl.current[k] = e; }} style={{ position: 'absolute', left: p.x - g.pr, top: p.y - g.pr, width: g.pr * 2, height: g.pr * 2, pointerEvents: 'none' }}>
                        <div style={{ position: 'absolute', inset: 0, rotate: '45deg', borderRadius: 6, background: 'linear-gradient(135deg, #FFF6C8, #F6C85F 45%, #B8841E)', border: '2px solid #fff', boxShadow: `0 0 14px ${GOLD}, 0 4px 6px rgba(0,0,0,.3)`, animation: 'cp-glint 2.2s ease-in-out infinite', animationDelay: `${k * .3}s` }} />
                    </div>)}
                    <div ref={orbEl} data-cap-orb style={{ position: 'absolute', left: 0, top: 0, width: g.or * 2, height: g.or * 2, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #A7F3D0 45%, #10B981)', border: '2px solid #fff', boxShadow: '0 0 16px 4px #34D399', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, color: '#065F46', pointerEvents: 'none' }}>{tx('2倍', 'x2')}</div>
                    {/* 野生 */}
                    <div ref={monEl} data-cap-mon style={{ position: 'absolute', left: 0, top: 0, width: g.R * 2, height: g.R * 2, willChange: 'transform', zIndex: 2, pointerEvents: 'none' }}>
                        <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', border: `3px dashed ${foe.color}`, opacity: .7, animation: 'cp-spin 9s linear infinite' }} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={foe.img} alt="" draggable={false} style={{ position: 'absolute', inset: '-14%', width: '128%', height: '128%', objectFit: 'contain', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,.4))' }} />
                    </div>
                    {phase === 'aim' && <div ref={weakEl} style={{ position: 'absolute', left: 0, top: 0, width: 26, height: 26, borderRadius: '50%', background: 'radial-gradient(circle, #fff 22%, #FDE047 23%, #FDE047 44%, #DC2626 45%, #DC2626 70%, #fff 71%)', boxShadow: '0 0 16px 5px #FDE047', animation: 'cp-blink .5s ease-in-out infinite', pointerEvents: 'none', zIndex: 3 }} />}
                    {/* 隊の子(弾く子・立っている子) */}
                    {team.map((m, k) => (
                        <div key={k} ref={e => { unitEl.current[k] = e; }} data-cap-unit={k} className="cp-unit" style={{ position: 'absolute', left: 0, top: 0, width: g.r * 2, height: g.r * 2, willChange: 'transform', zIndex: 5, pointerEvents: 'none' }}>
                            <div className="cp-go" style={{ position: 'absolute', left: '50%', top: -24, translate: '-50% 0', padding: '1px 9px', borderRadius: 99, background: 'linear-gradient(180deg,#F59E0B,#DC2626)', border: '2px solid #fff', color: '#fff', fontSize: 11, fontWeight: 900, letterSpacing: 1, whiteSpace: 'nowrap' }}>GO</div>
                            <div className="cp-ring" style={{ position: 'absolute', inset: -7, borderRadius: '50%', border: `3px solid ${GOLD}` }} />
                            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 28%, #fff, ${m.color}55 70%, ${m.color}aa)`, border: `3px solid ${m.color}`, boxShadow: `0 0 0 2px #fff, 0 5px 0 rgba(0,0,0,.28), 0 0 14px ${m.color}aa`, overflow: 'hidden' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={m.img} alt="" draggable={false} style={{ position: 'absolute', inset: '-10%', width: '120%', height: '120%', objectFit: 'contain' }} />
                            </div>
                        </div>
                    ))}
                    {combo >= 2 && phase === 'aim' && <div data-cap-combo key={combo} style={{ position: 'absolute', right: 14, top: h * .44, textAlign: 'right', pointerEvents: 'none', animation: 'cp-pop .22s cubic-bezier(.2,1.6,.4,1) both', zIndex: 6 }}>
                        <div style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 40 + Math.min(24, combo * 3), lineHeight: 1, fontWeight: 900, color: '#F6C85F', WebkitTextStroke: '2px #7C2D12', textShadow: '0 4px 0 rgba(0,0,0,.3)' }}>{combo}<span style={{ fontSize: 18 }}> HIT</span></div>
                        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 1, color: '#fff', WebkitTextStroke: '.5px #7C2D12', textShadow: '0 1px 3px #000' }}>×{(1 + (combo - 1) * .15).toFixed(2)}</div>
                    </div>}
                    {hint && phase === 'aim' && <div style={{ position: 'absolute', left: 0, right: 0, top: h * .58, textAlign: 'center', pointerEvents: 'none', zIndex: 6 }}>
                        <span style={{ display: 'inline-block', padding: '7px 18px', borderRadius: 99, background: 'rgba(255,255,255,.95)', color: '#292524', border: `2px solid ${GOLD}`, fontSize: 15, fontWeight: 900, letterSpacing: 1, boxShadow: '0 4px 12px rgba(0,0,0,.2)', animation: 'cp-bob 1.2s ease-in-out infinite' }}>{tx('引っぱって はなす', 'Pull back and let go')}</span>
                        <div style={{ marginTop: 6, fontSize: 11.5, fontWeight: 800, color: '#fff', textShadow: '0 1px 3px #000, 0 0 6px #000' }}>{tx('的の側から当てると強い', 'Hit it from the target side for more power')}{n > 1 ? tx(' ・ 仲間に触れると撃つ', ' · Bump a teammate to make it attack') : ''}</div>
                    </div>}
                </>}
                {/* 絵が3つ回る */}
                {phase !== 'aim' && (
                    <div style={{ position: 'absolute', left: 0, right: 0, top: h * .5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, animation: 'cp-pop .3s cubic-bezier(.2,1.4,.4,1) both', zIndex: 7 }}>
                        <Reels ref={reels} strip={[{ id: foe.id, img: foe.img }, ...strip.filter(s => s.id !== foe.id)]} size={reelSize} sfx={sfx} cutin={team[0]?.img} />
                        {phase === 'slot' && <div style={{ padding: '3px 14px', borderRadius: 99, background: 'rgba(11,9,7,.75)', fontSize: 13, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8' }}>{tx('3つ そろえば ', 'Match 3: ')}{seal ? tx('仲間になる', 'it joins you') : prize}</div>}
                        {!seal && phase === 'got' && <div data-cap-prize={slot || ''} style={{ textAlign: 'center', animation: 'cp-pop .35s cubic-bezier(.2,1.6,.4,1) both' }}>
                            <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontSize: slot === 'jack' ? 36 : 22, fontWeight: 900, letterSpacing: 5, color: slot === 'jack' ? '#F6C85F' : '#fff', textShadow: slot === 'jack' ? `0 0 18px ${GOLD}, 0 2px 0 #000` : '0 1px 4px #000' }}>{slot === 'jack' ? tx('大当たり', 'JACKPOT') : slot === 'reach' ? tx('おしい', 'SO CLOSE') : tx('はずれ', 'MISS')}</div>
                            {slot === 'jack' && <div style={{ fontSize: 16, fontWeight: 900, color: '#fff', textShadow: '0 1px 4px #000' }}>{prize}</div>}
                        </div>}
                        {seal && phase === 'got' && <div data-cap-got style={{ textAlign: 'center', animation: 'cp-pop .4s cubic-bezier(.2,1.6,.4,1) .9s both' }}>
                            <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontSize: 38, fontWeight: 900, letterSpacing: 6, color: '#F6C85F', WebkitTextStroke: '1px #7C2D12', textShadow: `0 0 18px ${GOLD}` }}>GET</div>
                            <div style={{ fontSize: 16, fontWeight: 900, color: '#fff', textShadow: '0 1px 4px #000, 0 0 8px #000' }}>{tx(`${foeName}が 仲間になった`, `${foeName} joined your team!`)}</div>
                        </div>}
                        {phase === 'gone' && <div data-cap-gone style={{ textAlign: 'center', padding: '6px 16px', borderRadius: 14, background: 'rgba(255,255,255,.92)', color: '#292524' }}>
                            <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 3 }}>{tx('にげられた', 'It got away!')}</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: '#166534' }}>{tx('次は はじめから +15%', 'Next time: head start +15%')}</div>
                        </div>}
                    </div>
                )}
            </div>

            {/* 下: 太い目盛りと、隊の順番 */}
            <div style={{ position: 'absolute', left: x + 10, width: Math.max(0, w - 20), bottom: 10, height: 104, pointerEvents: 'none', boxSizing: 'border-box', padding: '8px 12px', borderRadius: 18, background: dark ? 'rgba(11,9,7,.86)' : 'rgba(255,255,255,.93)', border: `1.5px solid ${GOLD}`, boxShadow: '0 -4px 16px rgba(0,0,0,.16)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1, color: sub, flex: 'none' }}>{seal ? tx('仲間になる', 'CATCH') : tx('大当たり', 'JACKPOT')}</span>
                    <div style={{ flex: 1, height: 22, borderRadius: 11, background: dark ? '#1C1917' : '#E7E5E4', border: `2px solid ${full ? '#F6C85F' : dark ? '#57534E' : '#fff'}`, overflow: 'hidden', position: 'relative', boxShadow: full ? `0 0 14px ${GOLD}` : 'inset 0 2px 4px rgba(0,0,0,.2)' }}>
                        <div data-cap-gauge={gauge} style={{ height: '100%', width: `${sure ? 100 : gauge}%`, backgroundImage: full ? 'linear-gradient(90deg,#F6C85F,#FFF6C8,#F6C85F)' : 'linear-gradient(180deg, #6EE7B7, #10B981 55%, #047857)', backgroundSize: full ? '200% 100%' : '100% 100%', animation: full ? 'cp-run .8s linear infinite' : 'none', transition: 'width .22s cubic-bezier(.2,1.2,.4,1)', boxShadow: 'inset 0 2px 0 rgba(255,255,255,.5)' }} />
                        {[25, 50, 75].map(v => <span key={v} style={{ position: 'absolute', left: `${v}%`, top: 0, bottom: 0, width: 1.5, background: 'rgba(0,0,0,.22)' }} />)}
                    </div>
                    <span style={{ flex: 'none', minWidth: 54, textAlign: 'right', fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 22, fontWeight: 900, color: full ? '#D4AF37' : ink }}>{sure ? '100' : gauge}<span style={{ fontSize: 12 }}>%</span></span>
                </div>
                <div style={{ marginTop: 4, height: 4, borderRadius: 2, background: dark ? '#292524' : '#F5F5F4', overflow: 'hidden' }}><div ref={powEl} style={{ height: '100%', width: '0%' }} /></div>
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {team.map((m, k) => {
                        const now = phase === 'aim' && k === turn;
                        return (
                            <div key={k} data-cap-slot={now ? 'now' : ''} style={{ position: 'relative', width: 42, height: 42, borderRadius: 11, flex: 'none', background: `linear-gradient(180deg, #fff, ${m.color}44)`, border: `2.5px solid ${now ? '#F59E0B' : m.color + '88'}`, boxShadow: now ? '0 0 12px #F59E0B' : 'none', opacity: now ? 1 : .7, scale: now ? '1.08' : '1', transition: 'scale .2s, opacity .2s' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={m.img} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                <span style={{ position: 'absolute', left: -5, top: -6, minWidth: 16, height: 16, borderRadius: 8, background: now ? '#DC2626' : '#57534E', color: '#fff', fontSize: 10, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid #fff' }}>{k + 1}</span>
                            </div>
                        );
                    })}
                    <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 800, color: dark ? '#86EFAC' : '#166534', textAlign: 'right', lineHeight: 1.35 }}>{bonus > 0 ? <>{tx(`はじめから +${Math.min(95, bonus)}%`, `Head start +${Math.min(95, bonus)}%`)}<br /></> : null}<span style={{ color: sub }}>{sure ? tx('かならず 当たる', 'Guaranteed hit') : tx('目盛りが 当たりの確率', 'Gauge = win chance')}</span></span>
                </div>
            </div>
        </div>
    );
}

const CSS = `
@keyframes cp-run { to { background-position: -200% 0; } }
@keyframes cp-spin { to { rotate: 360deg; } }
@keyframes cp-bob { 0%,100% { translate: 0 0; } 50% { translate: 0 -5px; } }
@keyframes cp-blink { 0%,100% { opacity: 1; scale: 1; } 50% { opacity: .7; scale: 1.3; } }
@keyframes cp-pop { from { opacity: 0; scale: .5; } to { opacity: 1; scale: 1; } }
@keyframes cp-glint { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.35); } }
@keyframes cp-pulse { 0%,100% { scale: 1; opacity: 1; } 50% { scale: 1.18; opacity: .5; } }
.cp-unit .cp-go, .cp-unit .cp-ring { display: none; }
.cp-unit[data-on="1"] .cp-go { display: block; animation: cp-bob .7s ease-in-out infinite; }
.cp-unit[data-on="1"] .cp-ring { display: block; animation: cp-pulse 1s ease-in-out infinite; }
`;
