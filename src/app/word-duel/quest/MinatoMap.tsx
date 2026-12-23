'use client';
/**
 * 港町(600)の地図に重ねる景色。物語の進みで 港そのものが変わる。
 *   0 = 「届ける」が消えたまま: 色がうすい。もやが流れ、荷物の山が道の横に残り、ゴウザクが 手紙を持って家の前まで行っては 帰っていく
 *   1 = 「届ける」が戻った: 色が戻り、荷物の山が消え、船と荷車が動きだし、手紙が海をわたる。灯台が回る
 *   2 = ジムに勝った: 1 に加えて、ゴウザクが ナギの横にいる
 * 海と空で キャンバスを1枚ずつ。地図と同じ大きさで、見えている所だけを描く。
 */
import { useEffect, useMemo, useRef } from 'react';

type P = { x: number; y: number };
const A = '/duel/minato/', TAU = Math.PI * 2;
const R = Array.from({ length: 256 }, (_, i) => { const v = Math.sin(i * 78.2 + 9.1) * 43758.5453; return v - Math.floor(v); });
const cl = (v: number) => Math.max(0, Math.min(1, v));
/** 荷物の山を置く所(歩けないマスの上) と 大きさ */
const PILES: [number, number, number][] = [[16.6, 26.6, 3.3], [9.3, 24.6, 3.1], [16.3, 17.6, 3], [2.4, 8.4, 2.8], [8.4, 8.8, 2.8], [17.6, 31.4, 3]];
/** 海をわたる船。[はじめの所, おわりの所, 1周の秒, 大きさ] */
const SHIPS: [P, P, number, number][] = [[{ x: 25.5, y: 12 }, { x: 19.5, y: 38 }, 36, 2.8], [{ x: 26, y: -3 }, { x: 20.5, y: 10.4 }, 27, 2.4], [{ x: 13.5, y: -2 }, { x: 26, y: 9 }, 31, 2.1]];
const orb = (col: string, n = 96) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d')!, g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, n, n); return c; };

/** 船長がジムと家を 行ったり来たりする仕掛け。本人「船長かってにうごかさないで」(2026-12-23)で止めた。true で前の動きに戻る */
const WALK_MAN = false;
export default function MinatoMap({ stage, TS, W, H, G, walk }: { stage: 0 | 1 | 2; TS: number; W: number; H: number; G: string[][]; /** ジムから家までの道 */ walk: P[] }) {
    const sea = useRef<HTMLCanvasElement | null>(null), sky = useRef<HTMLCanvasElement | null>(null), man = useRef<HTMLDivElement | null>(null), cart = useRef<HTMLImageElement | null>(null);
    const w = W * TS, h = H * TS;
    /** 波が寄せる所: 海のマスで、左か上か下が岸 */
    const shore = useMemo(() => { const o: number[][] = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G[y][x] === 'w') { if (G[y][x - 1] && G[y][x - 1] !== 'w') o.push([x, y, 1]); } return o; }, [G, W, H]);
    const cells = useMemo(() => { const o: number[][] = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G[y][x] === 'w' && G[y][x - 1] === 'w') o.push([x, y]); return o; }, [G, W, H]);
    useEffect(() => {
        const a = sea.current, b = sky.current, x = a?.getContext('2d'), y = b?.getContext('2d'); if (!a || !b || !x || !y) return;
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, k = Math.min(1, 960 / w), live = stage > 0;
        for (const c of [a, b]) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
        const boat = new Image(), gold = orb('255,214,130'), fog = orb('214,226,236', 160), dark = orb('10,30,50', 160); if (live) boat.src = `${A}s_boat.webp`;
        let raf = 0, t0 = performance.now(), last = 0, y0 = 0, y1 = H, n = 0;
        const T = TS * k;
        /** 手紙1通。ひらひら回る */
        const letter = (c: CanvasRenderingContext2D, px: number, py: number, z: number, r: number, f: number, al: number) => { c.save(); c.globalAlpha = al; c.translate(px, py); c.rotate(r); c.scale(1, .35 + .65 * Math.abs(f)); c.fillStyle = f > 0 ? '#FFFDF4' : '#E4D9BE'; c.fillRect(-z, -z * .66, z * 2, z * 1.32); c.strokeStyle = 'rgba(120,96,60,.75)'; c.lineWidth = Math.max(.7, z * .12); c.strokeRect(-z, -z * .66, z * 2, z * 1.32); c.beginPath(); c.moveTo(-z, -z * .66); c.lineTo(0, z * .12); c.lineTo(z, -z * .66); c.stroke(); c.restore(); };
        const gull = (c: CanvasRenderingContext2D, px: number, py: number, z: number, f: number) => { c.save(); c.translate(px, py); c.fillStyle = 'rgba(8,30,44,.28)'; c.beginPath(); c.ellipse(z * .5, z * 3, z * 1.1, z * .3, 0, 0, TAU); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = z * .42; c.lineCap = 'round'; c.beginPath(); c.moveTo(-z * 1.7, -f * z * .8); c.quadraticCurveTo(-z * .7, -f * z * .5 - z * .5, 0, 0); c.quadraticCurveTo(z * .7, -f * z * .5 - z * .5, z * 1.7, -f * z * .8); c.stroke(); c.restore(); };
        const draw = (ms: number) => {
            raf = requestAnimationFrame(draw); if (document.hidden || ms - last < 30) return; last = ms; const t = Math.max(0, ms - t0) / 1000;   /* 1コマ目の時刻は t0 より前のことがある */
            if (n++ % 8 === 0) { const r = a.getBoundingClientRect(), s = r.height / h || 1; y0 = Math.max(0, -r.top / s / TS - 2); y1 = Math.min(H, (window.innerHeight - r.top) / s / TS + 2); }
            const see = (v: number) => v > y0 && v < y1; x.clearRect(0, y0 * T - T, a.width, (y1 - y0 + 2) * T); y.clearRect(0, 0, b.width, b.height);
            // 海のきらめき。止まった港では 鏡のように動かない
            if (live) { x.globalCompositeOperation = 'lighter'; for (let i = 0; i < cells.length; i++) { const [cx, cy] = cells[i]; if (!see(cy)) continue; const q = Math.sin(t * (1.1 + R[i % 256]) + i * 2.3); if (q > .55) { const z = (q - .55) * 2.2; x.globalAlpha = z * .75; x.fillStyle = '#E8FBFF'; const px = (cx + R[(i * 7) % 256]) * T, py = (cy + R[(i * 13) % 256]) * T; x.fillRect(px - T * .28 * z, py, T * .56 * z, Math.max(1, T * .045)); } } x.globalCompositeOperation = 'source-over'; }
            // 岸に寄せる波
            for (let i = 0; i < shore.length; i++) { const [cx, cy] = shore[i]; if (!see(cy)) continue; const sp = live ? .55 : .16; for (const o of [0, .5]) { const q = (t * sp + o + Math.sin(cy * .9) * .12) % 1, px = (cx + 1.25 - q * 1.15) * T; x.globalAlpha = Math.sin(q * Math.PI) * (live ? .62 : .2); x.strokeStyle = '#F4FDFF'; x.lineWidth = T * (.05 + q * .07); x.beginPath(); x.moveTo(px + Math.sin(cy * 1.7 + t) * T * .1, cy * T); x.quadraticCurveTo(px - T * .16, (cy + .5) * T, px + Math.sin((cy + 1) * 1.7 + t) * T * .1, (cy + 1) * T); x.stroke(); } } x.globalAlpha = 1;
            if (live) {
                // 船。うしろに 白い筋を引く
                if (boat.complete && boat.naturalWidth) SHIPS.forEach(([p, q, s, z], i) => { const e = ((t + 9 + i * 11) / s) % 1, bx = (p.x + (q.x - p.x) * e) * T, by = (p.y + (q.y - p.y) * e + Math.sin(t * 1.6 + i) * .07) * T, al = cl(e * 8) * cl((1 - e) * 8), ang = Math.atan2(q.y - p.y, q.x - p.x); x.save(); x.globalAlpha = al * .5; x.strokeStyle = '#F4FDFF'; for (const d of [-1, 1]) { x.lineWidth = T * .07; x.beginPath(); for (let j = 0; j < 9; j++) { const u = j / 8 * z * 1.25 * T, v = d * (.25 + j * .075) * T + Math.sin(t * 3 - j) * T * .04, wx = bx - Math.cos(ang) * u - Math.sin(ang) * v, wy = by + z * .3 * T - Math.sin(ang) * u + Math.cos(ang) * v; if (j) x.lineTo(wx, wy); else x.moveTo(wx, wy); } x.stroke(); } x.globalAlpha = al; x.translate(bx, by); x.rotate(Math.sin(t * 1.3 + i * 2) * .035); if (q.x > p.x) x.scale(-1, 1);   /* 絵は 左下へ進む船 */ const bw = z * T, bh = bw * boat.naturalHeight / boat.naturalWidth; x.drawImage(boat, -bw / 2, -bh / 2, bw, bh); x.restore(); });
                // 灯台の光が ひとまわりする
                y.globalCompositeOperation = 'lighter'; const lx = 11.6 * T, ly = 1.2 * T, th = t * .5; for (const o of [0, Math.PI]) { const g = y.createRadialGradient(lx, ly, 0, lx, ly, 17 * T); g.addColorStop(0, 'rgba(255,240,190,.34)'); g.addColorStop(1, 'rgba(255,240,190,0)'); y.fillStyle = g; y.beginPath(); y.moveTo(lx, ly); y.arc(lx, ly, 17 * T, th + o - .15, th + o + .15); y.fill(); } y.globalAlpha = .55 + .2 * Math.sin(t * 3); y.drawImage(gold, lx - 1.4 * T, ly - 1.4 * T, 2.8 * T, 2.8 * T); y.globalAlpha = 1; y.globalCompositeOperation = 'source-over';
                // 手紙が、家から海へ 列になって飛んでいく
                for (let i = 0; i < 26; i++) { const e = (t * .045 + i / 26 + R[i] * .02) % 1, px = (1 + e * 25 + Math.sin(e * 9 + i) * .5) * T, py = (31 - e * 27 + Math.sin(e * 6.3 + (i % 3)) * 2.6 + (i % 4) * .6) * T; if (!see(py / T)) continue; const z = T * (.2 + R[i + 30] * .1), al = cl(e * 10) * cl((1 - e) * 10); y.globalAlpha = al * .2; y.fillStyle = '#0A2230'; y.fillRect(px + T * .1 - z, py + T * 1.1, z * 2, z * .7); y.globalCompositeOperation = 'lighter'; y.globalAlpha = al * .3; y.drawImage(gold, px - z * 3, py - z * 3, z * 6, z * 6); y.globalCompositeOperation = 'source-over'; letter(y, px, py, z, Math.sin(t * 1.4 + i) * .5 - .4, Math.sin(t * 3.2 + i * 1.3), al); }
                for (let i = 0; i < 5; i++) { const e = (t * (.028 + i * .004) + i * .23) % 1, px = (25 - e * 28) * T, py = (4 + i * 7 + Math.sin(e * 8 + i) * 2) * T; if (see(py / T)) gull(y, px, py, T * .3, Math.sin(t * 6 + i * 2) * (Math.sin(t * .7 + i) > 0 ? 1 : .2)); }
            } else {
                // もや。海から ゆっくり流れてくる
                for (let i = 0; i < 11; i++) { const e = (t * .012 * (1 + R[i]) + R[i + 40]) % 1, px = (28 - e * 34) * T, py = R[i + 80] * H * T, z = (6 + R[i + 20] * 6) * T; if (py / T < y0 - 6 || py / T > y1 + 6) continue; y.globalAlpha = Math.sin(e * Math.PI) * .32; y.drawImage(fog, px - z, py - z * .45, z * 2, z * .9); }
                // 行き先のない手紙が、足もとを転がる
                for (let i = 0; i < 9; i++) { const e = (t * .03 + R[i + 10]) % 1, px = (2 + e * 17) * T, py = (R[i + 50] * H + Math.sin(e * 14 + i) * .4) * T; if (see(py / T)) letter(y, px, py, T * .17, e * 20, Math.sin(e * 40 + i), Math.sin(e * Math.PI) * .8); }
            }
            if (live) { y.globalAlpha = .1; for (let i = 0; i < 3; i++) { const e = (t * .011 + i / 3) % 1, z = 7 * T; y.drawImage(dark, (30 - e * 40) * T - z, (6 + i * 12) * T - z * .5, z * 2, z); } }
            y.globalAlpha = 1;
            // 手紙を持った男。家の前で止まり、首をかしげて 帰る
            const el = man.current; if (el && !live && walk.length > 1) { const go = walk.length * .62, e = t % (go * 2 + 8), out = e < go, stop = e >= go && e < go + 6, i = out ? e / .62 : stop ? walk.length - 1 : Math.max(0, walk.length - 1 - (e - go - 6) / .62), j = Math.min(walk.length - 1, Math.floor(i)), p = walk[j], q = walk[Math.min(walk.length - 1, j + 1)], f = i - j, px = p.x + (q.x - p.x) * f, py = p.y + (q.y - p.y) * f, step = stop ? 0 : Math.abs(Math.sin(t * 8)) * TS * .08; el.style.transform = `translate(${(px + .5) * TS}px, ${(py + 1) * TS - step}px)`; el.style.zIndex = String(9 + Math.round(py) * 2); el.dataset.stop = stop && e > go + 1 ? '1' : ''; (el.lastElementChild as HTMLElement).style.transform = `translateX(-50%) scaleX(${(out ? q.x < p.x : q.x > p.x) ? -1 : 1}) rotate(${stop ? Math.sin((e - go) * 1.2) * 5 : Math.sin(t * 8) * 2}deg)`; }
            const ca = cart.current; if (ca && live && walk.length > 1) { const s = walk.length * .5, e = (t / s) % 2, back = e > 1, i = (back ? 2 - e : e) * (walk.length - 1), j = Math.min(walk.length - 2, Math.floor(i)), p = walk[j], q = walk[j + 1], f = i - j; ca.style.transform = `translate(${(p.x + (q.x - p.x) * f + .5) * TS}px, ${(p.y + (q.y - p.y) * f + 1) * TS}px) translate(-50%, -100%) translateY(${Math.abs(Math.sin(t * 9)) * -TS * .05}px)`; ca.style.zIndex = String(9 + Math.round(p.y) * 2); }
            if (calm) cancelAnimationFrame(raf);
        };
        raf = requestAnimationFrame(draw); t0 = performance.now(); return () => cancelAnimationFrame(raf);
    }, [stage, TS, w, h, H, W, cells, shore, walk]);
    const cv: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: w, height: h, pointerEvents: 'none' }, live = stage > 0;
    const Man = <img src="/quest/g600.webp" alt="" style={{ position: 'absolute', left: 0, bottom: 0, height: TS * 2.5, width: 'auto', maxWidth: 'none', transform: 'translateX(-50%)', transformOrigin: '50% 100%', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.55))' }} />;   // eslint-disable-line @next/next/no-img-element
    return (
        <div data-minato={stage} aria-hidden style={{ pointerEvents: 'none' }}>
            <style>{'[data-minato-man] b{opacity:0;transition:opacity .4s}[data-minato-man][data-stop="1"] b{opacity:1}'}</style>
            <div style={{ position: 'absolute', left: 0, top: -h, width: w, height: h * 3, zIndex: 1, background: '#7C8791', mixBlendMode: 'saturation', opacity: live ? 0 : .62, transition: 'opacity 3s' }} />
            <div style={{ position: 'absolute', left: 0, top: -h, width: w, height: h * 3, zIndex: 1, background: live ? 'linear-gradient(120deg, rgba(255,210,120,.14), rgba(255,170,90,.04) 60%, transparent)' : 'rgba(28,48,74,.2)', transition: 'background 3s' }} />
            <canvas ref={sea} style={{ ...cv, zIndex: 2 }} />
            {!live && PILES.map(([px, py, z], i) => <img key={i} src={`${A}s_pile.webp`} alt="" style={{ position: 'absolute', left: px * TS, top: py * TS, width: z * TS, height: 'auto', transform: `translate(-50%, -78%)${i % 2 ? ' scaleX(-1)' : ''}`, zIndex: 9 + Math.round(py) * 2, filter: 'saturate(.62) brightness(.94) drop-shadow(0 4px 3px rgba(0,0,0,.4))' }} />)}{/* eslint-disable-line @next/next/no-img-element */}
            {WALK_MAN && !live && walk.length > 1 && <div ref={man} data-minato-man style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, willChange: 'transform' }}><b style={{ position: 'absolute', left: TS * .35, bottom: TS * 2.3, width: 28, height: 28, borderRadius: '50% 50% 50% 4px', background: '#FFF6C8', color: '#2A1F08', fontFamily: 'Georgia, serif', fontSize: 19, lineHeight: '28px', textAlign: 'center', boxShadow: '0 3px 8px rgba(0,0,0,.45)' }}>?</b>{Man}</div>}
            {live && walk.length > 1 && <img ref={cart} src={`${A}s_cart.webp`} alt="" style={{ position: 'absolute', left: 0, top: 0, width: TS * 1.7, height: 'auto', filter: 'drop-shadow(0 3px 2px rgba(0,0,0,.45))', willChange: 'transform' }} />}{/* eslint-disable-line @next/next/no-img-element */}
            {stage === 2 && <div data-minato-pair style={{ position: 'absolute', left: 15.7 * TS, top: 33 * TS, width: 0, height: 0, zIndex: 73 }}><span style={{ position: 'absolute', left: -TS * 2.6, bottom: -TS * .6, width: TS * 4, height: TS * 3.4, borderRadius: '50%', background: 'radial-gradient(rgba(255,214,130,.5), transparent 68%)' }} />{Man}</div>}
            <canvas ref={sky} style={{ ...cv, zIndex: 405 }} />
        </div>
    );
}
