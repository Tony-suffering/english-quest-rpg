'use client';
/**
 * 港町(600)の会話の後ろで動く景色。描きおろした絵(public/duel/minato、作り方は scripts/duel-minato-art.mjs)を
 * 場面ごとの道すじでカメラが動き、もや・手紙・光・波を その場で重ねる。
 * どの台詞で どの絵かは AT。Quest.tsx の Talk が minatoAt(場面, 何行め) で引く(旅の中でも /word-duel/story でも同じ)。
 */
import { useEffect, useRef } from 'react';

type Sc = 'still' | 'door' | 'nagi' | 'pier' | 'ear' | 'load' | 'hold' | 'open' | 'alive' | 'whale' | 'gym' | 'door2' | 'read' | 'sail' | 'tag';
/** [何行めから, 絵(null = いつもの絵), 縦の画面で見せる横の場所(0〜1), 鳴らす音] */
type Cue = [number, Sc | null, number?, string?];
const AT: Record<string, Cue[]> = {
    arrive_600: [[0, 'still', .5, 'wind'], [1, 'still', .3], [2, 'door', .5, 'stomp'], [5, 'still', .7, 'wind']],
    v600: [[0, 'nagi', .4, 'pop'], [1, 'nagi', .68], [2, 'door', .5, 'stomp'], [3, 'door', .5], [4, 'nagi', .4], [5, 'nagi', .42]],
    rival_600: [[0, 'pier', .5, 'wind'], [1, 'ear', .4], [2, 'pier', .5, 'rumble']],
    rival_600_win: [[0, 'pier', .5], [1, 'ear', .36, 'chime'], [2, 'ear', .44], [3, 'pier', .5, 'wind']],
    rival_600_lose: [[0, 'pier', .5, 'wind']],
    dan_600: [[0, 'load', .66, 'dark-cast'], [1, 'load', .5], [2, 'load', .46, 'dark-hit']],
    dan_600_win: [[0, 'load', .48, 'weak'], [1, 'hold', .72, 'whoosh-l'], [2, 'hold', .5], [3, 'hold', .5, 'debuff'], [4, 'open', .52, 'charge'], [5, 'alive', .5, 'super'], [6, 'alive', .24, 'whoosh'], [7, 'alive', .5]],
    legend_600: [[0, 'whale', .66, 'rumble'], [1, 'whale', .44, 'splash'], [2, 'whale', .62, 'water-cast']],
    gym_600_pre: [[0, 'gym', .5, 'summon'], [1, 'gym', .4], [2, 'gym', .5], [3, 'gym', .52, 'fire-cast']],
    gym_600_win: [[0, 'gym', .5, 'level'], [3, 'door2', .45, 'stomp'], [4, 'door2', .52], [5, 'door2', .7, 'heal'], [6, 'door2', .62], [7, 'read', .53, 'chime']],
    depart_600: [[0, 'sail', .5, 'splash'], [1, null], [3, 'tag', .53, 'chime'], [5, null]],
};
export const minatoAt = (id: string, i: number): { sc: Sc; look: number; cue: string; sound?: string } | null => { let c: Cue | null = null; for (const x of AT[id] || []) if (i >= x[0]) c = x; return c && c[1] ? { sc: c[1], look: c[2] ?? .5, cue: `${id}:${c[0]}`, sound: c[3] } : null; };

const TAU = Math.PI * 2, cl = (v: number) => Math.max(0, Math.min(1, v)), ez = (v: number) => { const t = cl(v); return t * t * (3 - 2 * t); };
const R = Array.from({ length: 512 }, (_, i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); });
const IMG: Record<string, HTMLImageElement> = {};
const pic = (n: string) => IMG[n] ||= (() => { const i = new Image(); i.src = `/duel/minato/${n}.webp`; return i; })();
const isUp = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
/** カメラ。[はじめの寄り, おわりの寄り, はじめの縦, おわりの縦, 秒] */
const CAM: Record<Sc, [number, number, number, number, number]> = {
    still: [1.04, 1.16, .5, .4, 16], door: [1.02, 1.2, .3, .2, 14], nagi: [1.16, 1.02, .1, .2, 10], pier: [1.3, 1.04, .3, .2, 9], ear: [1.02, 1.22, .3, .25, 14], load: [1.24, 1.03, .3, .2, 6], hold: [1.36, 1, .6, .2, 9],
    open: [1, 1.3, .6, .75, 10], alive: [1.3, 1, .7, .3, 9], whale: [1.4, 1, 0, .4, 9], gym: [1.34, 1.02, .5, .1, 6], door2: [1.02, 1.16, .3, .35, 14], read: [1.22, 1, .7, .3, 14], sail: [1.42, 1, .3, .3, 9], tag: [1, 1.26, .5, .55, 13],
};
const sheet = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return { c, x: c.getContext('2d')! }; };
const orbs: Record<string, HTMLCanvasElement> = {};
const orb = (col: string) => orbs[col] ||= (() => { const g = sheet(128, 128), h = g.x.createRadialGradient(64, 64, 0, 64, 64, 64); h.addColorStop(0, `rgba(${col},1)`); h.addColorStop(.4, `rgba(${col},.34)`); h.addColorStop(1, `rgba(${col},0)`); g.x.fillStyle = h; g.x.fillRect(0, 0, 128, 128); return g.c; })();
let ghost: HTMLCanvasElement | null = null;

export default function MinatoScene({ sc, look, cue, sound }: { sc: Sc; look: number; cue: string; sound?: string }) {
    const cv = useRef<HTMLCanvasElement | null>(null), aim = useRef(look), id = cue.split(':')[0]; aim.current = look;
    // この場面で使う絵を 先に全部読む
    useEffect(() => { for (const c of AT[id] || []) if (c[1]) pic(c[1]); if (id === 'dan_600_win') pic('still'); if (id === 'depart_600') for (const n of ['j3', 'j4']) { const i = new Image(); i.src = `/duel/story/${n}.webp`; } }, [id]);
    useEffect(() => { if (!sound) return; try { if (localStorage.getItem('duel:quest:mute:v1') === '1') return; } catch { return; } const a = new Audio(`/duel/fx/${sound}.mp3`); a.volume = .42; a.play().catch(() => 0); return () => { const t = window.setInterval(() => { a.volume = Math.max(0, a.volume - .06); if (a.volume <= 0) { a.pause(); window.clearInterval(t); } }, 60); }; }, [cue, sound]);
    useEffect(() => {
        const c = cv.current, x = c?.getContext('2d'); if (!c || !x) return;
        const im = pic(sc), before = ghost; let raf = 0, W = 0, H = 0, K = 1, last = performance.now(), t0 = last, up = false, eye = aim.current;
        const fit = () => { const d = Math.min(1.5, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; K = Math.max(.75, Math.min(1.9, W / 390, H / 700)); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; fit(); window.addEventListener('resize', fit);
        let S = 1, X0 = 0, Y0 = 0; const at = (u: number, w: number): [number, number] => [X0 + u * 1536 * S, Y0 + w * 1024 * S];
        const paint = (t: number, dx = 0, dy = 0) => { const [a, b, ya, yb, s] = CAM[sc], p = 1 - Math.exp(-t / s * 2.6), z = (a + (b - a) * p) * 1.02; S = Math.max(W / 1536, H / 1024) * z; const w = 1536 * S, h = 1024 * S; X0 = Math.min(0, Math.max(W - w, W / 2 - eye * w + dx)); Y0 = Math.min(0, Math.max(H - h, -(h - H) * (ya + (yb - ya) * p) + dy)); x.drawImage(im, X0, Y0, w, h); };
        const add = (f: () => void) => { x.save(); x.globalCompositeOperation = 'lighter'; f(); x.restore(); };
        const glow = (px: number, py: number, r: number, col: string, a: number) => { if (a <= .004) return; x.globalAlpha = Math.min(1, a); x.drawImage(orb(col), px - r, py - r, r * 2, r * 2); x.globalAlpha = 1; };
        const lamp = (t: number, u: number, w: number, r: number, a: number, col = '255,186,96') => { const [px, py] = at(u, w); add(() => glow(px, py, r * 1024 * S, col, a * (.78 + .14 * Math.sin(t * 2.3 + u * 40) + .08 * Math.sin(t * 7.1 + w * 30)))); };
        const sway = (t: number, w0: number, w1: number, am: number) => { const [, a] = at(0, w0), [, b] = at(0, w1); for (let y = Math.max(0, a); y < Math.min(H, b); y += 3) { const q = (y - a) / (b - a), o = (Math.sin(y * .21 / S - t * 2.1) + Math.sin(y * .083 / S + t * 1.3) * .7) * am * K * Math.sin(q * 3.14); if (Math.abs(o) > .15) x.drawImage(im, 0, (y - Y0) / S, 1536, 3 / S, X0 + o, y, 1536 * S, 3.6); } };
        const flare = (a: number) => { if (a > .01) add(() => { x.globalAlpha = Math.min(1, a); x.drawImage(im, X0, Y0, 1536 * S, 1024 * S); }); };
        const fog = (t: number, a: number, col = '176,196,214') => { for (let i = 0; i < 9; i++) { const e = (t * .014 * (1 + R[i]) + R[i + 40]) % 1, z = (190 + R[i + 9] * 190) * K; x.globalAlpha = Math.sin(e * 3.14) * a; x.drawImage(orb(col), W * 1.5 - e * W * 2.2 - z, H * (.3 + R[i + 80] * .5) - z * .4, z * 2.4, z * .8); } x.globalAlpha = 1; };
        const motes = (t: number, n: number, a: number, col = '255,220,150', wind = 20) => add(() => { for (let i = 0; i < n; i++) { const q = (t / (4 + R[i] * 6) + R[i + 90]) % 1; glow(W * R[i + 55] + Math.sin(t * 1.1 + i * 2) * 16 + q * wind * K, H * .95 * (1 - q), (3 + R[i + 12] * 5) * K, col, Math.sin(q * 3.14) * a * (.6 + .4 * Math.sin(t * 6 + i))); } });
        const rays = (t: number, px: number, py: number, k: number, col = '255,214,130', n = 12) => add(() => { const L = Math.max(W, H); x.translate(px, py); for (let i = 0; i < n; i++) { const th = i / n * TAU + t * .05 + R[i] * .3, wd = .03 + R[i + 9] * .06, g = x.createRadialGradient(0, 0, 10, 0, 0, L * (.4 + R[i + 21] * .5)); g.addColorStop(0, `rgba(${col},${.2 * k})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, L, th - wd, th + wd); x.fill(); } });
        const ring = (px: number, py: number, a: number, r: number, col: string, k = 1) => { if (a <= 0 || a >= 1) return; const e = 1 - (1 - a) ** 2; add(() => { for (const q of [1, .35]) { x.strokeStyle = `rgba(${col},${(1 - a) ** 1.4 * .3 * k})`; x.lineWidth = (e * r * .12 + 4) * q; x.beginPath(); x.arc(px, py, e * r, 0, TAU); x.stroke(); } }); };
        /** 手紙か、白い紙。f = 表と裏 */
        const leaf = (px: number, py: number, z: number, r: number, f: number, al: number, env = true, lit = 0) => { if (al <= .01) return; if (lit) add(() => glow(px, py, z * 3.4, '255,214,130', al * lit)); x.save(); x.globalAlpha = al; x.translate(px, py); x.rotate(r); x.transform(1, f * .3, 0, .3 + .7 * Math.abs(f), 0, 0); x.fillStyle = f > 0 ? '#FBF3DC' : '#CDBE9A'; const h = env ? z * .66 : z * 1.3; x.fillRect(-z, -h, z * 2, h * 2); if (env) { x.strokeStyle = 'rgba(110,84,48,.6)'; x.lineWidth = Math.max(.8, z * .07); x.strokeRect(-z, -h, z * 2, h * 2); x.beginPath(); x.moveTo(-z, -h); x.lineTo(0, h * .2); x.lineTo(z, -h); x.stroke(); } x.restore(); };
        /** 手紙の渦。(u,w) の所から らせんで昇る */
        const spiral = (t: number, u: number, w: number, n: number, a: number) => { const [cx, cy] = at(u, w); for (let i = 0; i < n; i++) { const q = (t * .11 + i / n) % 1, th = q * 9 + i * .4, r = (30 + q * 210) * K; leaf(cx + Math.cos(th) * r, cy - q * H * .75 + Math.sin(th) * r * .28, (3.5 + R[i] * 5 + (Math.sin(th) + 1) * 3) * K, th, Math.sin(t * 4 + i), a * Math.sin(q * 3.14), true, .3); } };
        const fall = (t: number, n: number, a: number, env = false) => { for (let i = 0; i < n; i++) { const d = .5 + R[i + 60] * 1.6, q = (t * .07 * d + R[i]) % 1; leaf(W * (R[i + 120] * 1.2 - .1) + Math.sin(t * d + i) * 34 * K, q * H * 1.2 - H * .1, d * 9 * K, Math.sin(t * .8 + i) * .9, Math.sin(t * 1.7 * d + i), a * (d > 1.6 ? .55 : .9), env, .16); } };
        const wind = (t: number, a: number) => { x.strokeStyle = `rgba(220,232,250,${a})`; x.lineWidth = 1.2 * K; x.beginPath(); for (let i = 0; i < 26; i++) { const q = (t * (.5 + R[i] * .6) + R[i + 40]) % 1, py = H * R[i + 80] * .8, px = W * 1.3 - q * W * 1.8, l = (40 + R[i + 20] * 90) * K; x.moveTo(px, py); x.lineTo(px + l, py - l * .06); } x.stroke(); };
        const stars = (t: number, w1: number, n = 40) => add(() => { for (let i = 0; i < n; i++) { const [px, py] = at(R[i], R[i + 200] * w1), a = Math.sin(t * (1 + R[i + 9] * 2) + i); if (a > 0) glow(px, py, 5 * K, '226,232,255', a * .8); } });
        const lamps = (t: number, u0: number, u1: number, w0: number, w1: number, n = 24) => add(() => { for (let i = 0; i < n; i++) { const [px, py] = at(u0 + R[i] * (u1 - u0), w0 + R[i + 60] * (w1 - w0)), a = Math.sin(t * (.8 + R[i + 9]) + i * 2); if (a > 0) glow(px, py, 18 * K, '255,186,96', a * .5); } });
        const gulls = (t: number, n: number) => { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const q = (t * (.03 + R[i] * .02) + R[i + 7]) % 1, z = (5 + R[i + 3] * 7) * K, px = W * 1.2 - q * W * 1.5, py = H * (.08 + R[i + 30] * .28) + Math.sin(t + i) * 10, f = Math.sin(t * 5 + i * 2) * (Math.sin(t * .8 + i) > 0 ? 1 : .2); x.lineWidth = z * .22; x.beginPath(); x.moveTo(px - z * 1.7, py - f * z * .8); x.quadraticCurveTo(px - z * .6, py - z * .5, px, py); x.quadraticCurveTo(px + z * .6, py - z * .5, px + z * 1.7, py - f * z * .8); x.stroke(); } };

        const PLAY: Record<Sc, (t: number) => void> = {
            still: t => { paint(t); fog(t, .5); fall(t * .5, 5, .5, true); },
            door: t => { paint(t); fog(t, .42); },
            nagi: t => { paint(t); fog(t, .22, '236,230,210'); add(() => { for (let i = 0; i < 26; i++) { const [px, py] = at(.45 + R[i] * .5, .25 + R[i + 60] * .4), a = Math.sin(t * (1 + R[i + 9]) + i * 3); if (a > .7) { glow(px, py, 11 * K, '255,255,255', (a - .7) * 2.4); } } }); gulls(t, 4); },
            pier: t => { paint(t); sway(t, .56, .8, 1.6); wind(t, .2); lamp(t, .5, .56, .5, .16, '255,90,60'); motes(t, 14, .3, '255,120,90', -90); },
            ear: t => { paint(t); const [ex, ey] = at(.315, .265), b = .5 + .5 * Math.sin(t * 2.4); add(() => { glow(ex, ey, 70 * K, '255,96,48', .3 + b * .4); glow(ex, ey, 22 * K, '255,214,150', .3 + b * .4); for (let i = 0; i < 9; i++) { const q = (t * .28 + i / 9) % 1; glow(ex + Math.sin(t * 2 + i * 2) * 16 * K * q, ey - q * 170 * K, (5 - q * 3) * K, '255,170,90', (1 - q) * .9); } }); ring(ex, ey, (t * .45) % 1, 90 * K, '255,140,80', .6); },
            load: t => { paint(t, t < .5 ? Math.sin(t * 60) * 5 * (1 - t * 2) : 0); lamp(t, .07, .24, .22, .4 + (Math.sin(t * 13) > .93 ? -.3 : 0), '255,220,160'); const [ax, ay] = at(.55, .5), [bx, by] = at(.76, .47); add(() => { for (let i = 0; i < 34; i++) { const q = (t * (.5 + R[i] * .4) + R[i + 40]) % 1, v = 1 - q, px = ax + (bx - ax) * v + Math.sin(q * 6 + i) * 20 * K * v, py = ay + (by - ay) * v + (R[i + 80] - .5) * 200 * S * 1.4 * v; glow(px, py, (4 + R[i] * 7) * K, i % 3 ? '90,190,255' : '190,120,255', Math.sin(q * 3.14) * .9); } glow(ax, ay, 90 * K, '220,240,255', .3 + .14 * Math.sin(t * 5)); }); },
            hold: t => { paint(t); const [px, py] = at(.5, 0); add(() => { const g = x.createLinearGradient(0, py, 0, py + H * .8); g.addColorStop(0, `rgba(170,214,255,${.26 + .05 * Math.sin(t)})`); g.addColorStop(1, 'rgba(170,214,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(px - 30 * K, py); x.lineTo(px + 30 * K, py); x.lineTo(px + 190 * K, py + H * .8); x.lineTo(px - 190 * K, py + H * .8); x.fill(); }); fall(t, 26, .85); },
            open: t => { paint(t, Math.sin(t * 47) * 3 * cl(1.4 - t)); const [px, py] = at(.52, .68), q = ez(t / 1.6); rays(t, px, py, .7 + q * .8); add(() => { glow(px, py, 330 * K * (.4 + q * .6), '255,206,110', .34 + .1 * Math.sin(t * 3)); for (let i = 0; i < 70; i++) { const e = (t * (.24 + R[i] * .3) + R[i + 90]) % 1, th = -Math.PI / 2 + (R[i + 30] - .5) * 2.3, d = e * H * .85; glow(px + Math.cos(th) * d, py + Math.sin(th) * d, (3 + R[i + 60] * 7) * K * (1 + e), '255,224,150', Math.sin(e * 3.14) * .9); } }); for (let i = 0; i < 16; i++) { const e = (t * (.2 + R[i] * .14) + i / 16) % 1, th = -Math.PI / 2 + (R[i + 130] - .5) * 2.1, d = e * e * H * .95; leaf(px + Math.cos(th) * d, py + Math.sin(th) * d, (3 + e * 24) * K, th + t + i, Math.sin(t * 3 + i), Math.sin(e * 3.14), true, .5); } for (let i = 0; i < 3; i++) ring(px, py, (t - i * .5) / 1.5, 420 * K, '255,220,140'); },
            alive: t => {
                const old = pic('still'), [cx, cy] = (paint(t), at(.5, .55)), L = Math.hypot(W, H) * .8, first = cue.startsWith('dan_600_win'), q = first ? ez((t - .9) / 2.4) : 1;
                if (q < 1 && isUp(old)) { x.drawImage(old, X0, Y0, 1536 * S, 1024 * S); fog(t, .4 * (1 - q)); if (q > 0) { x.save(); x.beginPath(); x.arc(cx, cy, q * L, 0, TAU); x.clip(); x.drawImage(im, X0, Y0, 1536 * S, 1024 * S); x.restore(); add(() => { for (const [w, a] of [[60, .16], [26, .3], [7, .85]]) { x.strokeStyle = `rgba(255,222,140,${a * (1 - q * .6)})`; x.lineWidth = w * K; x.beginPath(); x.arc(cx, cy, q * L, 0, TAU); x.stroke(); } for (let i = 0; i < 44; i++) { const th = i / 44 * TAU + R[i]; glow(cx + Math.cos(th) * q * L, cy + Math.sin(th) * q * L, (12 + R[i] * 22) * K, '255,230,160', .7 * (1 - q * .5)); } }); } }
                if (q > .3) { const a = cl((q - .3) * 2); flare(Math.max(0, .5 - Math.abs(t - 3.2) * .5) * (first ? 1 : 0)); lamps(t, .02, .32, .2, .7); lamps(t + 9, .66, 1, .45, .75, 16); spiral(t, .5, .72, 46, a); fall(t * .7, 8, a * .8, true); motes(t, 30, a * .7); }
            },
            whale: t => { const q = cl(1 - t / 2.6); paint(t, Math.sin(t * 41) * 6 * q, Math.cos(t * 37) * 5 * q); stars(t, .35); sway(t, .72, .95, 2.4); lamps(t, .32, .68, .12, .36, 30); add(() => { for (let i = 0; i < 90; i++) { const e = (t * (.5 + R[i] * .4) + R[i + 90]) % 1, [px, py] = at(.2 + R[i + 30] * .5, .42 + e * .4); x.globalAlpha = (1 - e) * .5; x.fillStyle = '#CFE8FF'; x.fillRect(px, py, 1.4 * K, (7 + R[i] * 14) * K); } x.globalAlpha = 1; }); const [ex, ey] = at(.617, .41); add(() => glow(ex, ey, 46 * K, '110,200,255', .4 + .25 * Math.sin(t * 1.6))); fall(t * .6, 7, .7, true); for (let i = 0; i < 3; i++) { const [px, py] = at(.5, .78); ring(px, py, ((t - i * .6) / 2.6), 380 * K, '160,210,255', .5); } },
            gym: t => { paint(t); const [lx, ly] = at(.52, .2); rays(t * 6, lx, ly, 1.1, '255,206,110', 8); lamp(t, .52, .2, .5, .34); const [px, py] = at(.375, .115); add(() => glow(px, py, 34 * K, '255,250,230', .3 + .2 * Math.sin(t * 11))); motes(t, 26, .6); },
            door2: t => { paint(t); const [px, py] = at(.6, .53), b = .5 + .5 * Math.sin(t * 2.6); rays(t, ...at(.72, .4), .5); add(() => { glow(px, py, 120 * K, '255,214,130', .2 + b * .2); glow(px, py, 34 * K, '255,250,226', .24 + b * .24); }); motes(t, 34, .8); fall(t * .4, 3, .6, true); },
            read: t => { paint(t); stars(t, .3); sway(t, .5, .7, 1); lamp(t, .515, .63, .3, .55); lamps(t, 0, 1, .42, .6, 40); add(() => { for (const u of [.47, .56]) for (let i = 0; i < 5; i++) { const q = (t * .2 + i / 5) % 1, [px, py] = at(u, .7); glow(px + Math.sin(q * 5 + i) * 7 * K, py - q * 64 * K, (6 + q * 13) * K, '230,226,214', (1 - q) * .13); } }); motes(t, 14, .4); },
            sail: t => { paint(t, 0, Math.sin(t * 1.3) * 7 * K); sway(t, .68, .84, 2.6); rays(t, ...at(.24, .5), .9, '255,214,140'); gulls(t, 7); for (let i = 0; i < 26; i++) { const e = (t * (.09 + R[i] * .08) + R[i + 40]) % 1, z = (4 + R[i + 9] * 9) * K * (1 + e); leaf(W * (R[i + 70] * 1.3 - .15) + e * 90 * K, H * (.75 - e * .85), z, t * .6 + i, Math.sin(t * 3 + i), Math.sin(e * 3.14) * .95, true, .2); } add(() => { for (let i = 0; i < 40; i++) { const e = (t * (.6 + R[i] * .5) + R[i + 90]) % 1, [px, py] = at(.49 + (R[i + 30] - .5) * .34 * (1 + e), .8); glow(px, py - Math.sin(e * 3.14) * 90 * K * R[i + 11], (3 + R[i] * 5) * K, '235,246,255', (1 - e) * .7); } }); },
            tag: t => { paint(t); const [px, py] = at(.527, .51), r = 128 * S, e = (t * .3) % 1; add(() => { x.save(); x.beginPath(); x.arc(px, py, r * .9, 0, TAU); x.clip(); const gx = px - r * 2 + e * 4 * r * 1.3, g = x.createLinearGradient(gx - r * .5, 0, gx + r * .5, r * .3); g.addColorStop(0, 'rgba(255,240,190,0)'); g.addColorStop(.5, 'rgba(255,244,206,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); x.restore(); glow(px + r * .5, py - r * .6, 30 * K, '255,244,206', .5 + .4 * Math.sin(t * 2.2)); }); add(() => { for (let i = 0; i < 24; i++) { const [qx, qy] = at(R[i] * .5, R[i + 60] * .3), a = Math.sin(t * (1 + R[i + 9]) + i * 3); if (a > .4) glow(qx, qy, 15 * K, '255,236,190', (a - .4) * .7); } }); },
        };
        const frame = (n: number) => {
            raf = requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.05, (n - last) / 1000); last = n;
            if (!up) { if (!isUp(im)) { if (before) x.drawImage(before, 0, 0, W, H); return; } up = true; t0 = n; }
            const t = Math.max(0, (n - t0) / 1000); eye += (aim.current - eye) * (1 - Math.exp(-dt * 1.5)); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; PLAY[sc](t); c.dataset.minatoUp = sc;
            if (before && t < .8) { x.globalAlpha = 1 - ez(t / .8); x.drawImage(before, 0, 0, W, H); x.globalAlpha = 1; }
        };
        raf = requestAnimationFrame(frame);
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); if (up) { const g = sheet(c.width / 2, c.height / 2); g.x.drawImage(c, 0, 0, g.c.width, g.c.height); ghost = g.c; const me = ghost; window.setTimeout(() => { if (ghost === me) ghost = null; }, 900); } };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sc]);
    return <canvas ref={cv} data-minato-scene={sc} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', animation: 'q-fade .5s both' }} />;
}
