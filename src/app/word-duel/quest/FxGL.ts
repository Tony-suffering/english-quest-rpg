/**
 * 光の粒の描き手(画面いっぱいの canvas 1枚、加算合成)。
 * 本人(2026-12-08)「攻撃モーションとかビジュアルが圧倒的なだけ人はくる　本気で」。
 * それまでの演出は div の図形を動かしていただけで、粒の量も光の重なりも出せなかった。
 * ここは数百個の粒・尾を引く火花・煙・衝撃波の輪・枝分かれする稲妻・ビームを、1枚の canvas に毎フレーム描く。
 * 外部ライブラリなし。粒が無くなったら描くのを止める。
 */
type RGB = [number, number, number];
type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; grow: number; c: RGB; g: number; drag: number; kind: 0 | 1 | 2 | 3 | 4; a: number; w?: number; sh?: Shape; rot?: number; vr?: number; pf?: (t: number) => { x: number; y: number }; fc?: boolean };
/** 形のある粒(葉・花びら・氷の欠片・岩・しずく・羽・歯車・音符・星・雪・泡・針)。回りながら飛ぶ */
export type Shape = 'leaf' | 'petal' | 'shard' | 'rock' | 'drop' | 'feather' | 'gear' | 'note' | 'star' | 'snow' | 'bubble' | 'needle' | 'card' | 'ember';
const paths = new Map<Shape, Path2D>();
function path(s: Shape): Path2D {
    let p = paths.get(s); if (p) return p; p = new Path2D();
    switch (s) {
        case 'leaf': p.moveTo(-1, 0); p.quadraticCurveTo(0, -.75, 1, 0); p.quadraticCurveTo(0, .75, -1, 0); break;
        case 'petal': p.moveTo(-1, 0); p.bezierCurveTo(-.4, -.8, .7, -.7, 1, 0); p.bezierCurveTo(.7, .7, -.4, .8, -1, 0); break;
        case 'shard': p.moveTo(-1, .1); p.lineTo(-.1, -.5); p.lineTo(1, -.05); p.lineTo(.2, .5); p.closePath(); break;
        case 'rock': p.moveTo(-.9, -.2); p.lineTo(-.3, -.85); p.lineTo(.6, -.7); p.lineTo(1, .1); p.lineTo(.4, .85); p.lineTo(-.6, .7); p.closePath(); break;
        case 'drop': p.moveTo(1, 0); p.bezierCurveTo(.2, -.3, -.6, -.75, -1, 0); p.bezierCurveTo(-.6, .75, .2, .3, 1, 0); break;
        case 'feather': p.moveTo(-1, 0); p.quadraticCurveTo(-.2, -.5, 1, -.12); p.lineTo(.55, 0); p.lineTo(1, .12); p.quadraticCurveTo(-.2, .5, -1, 0); break;
        case 'gear': for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 1 : .68; if (i) p.lineTo(Math.cos(a) * r, Math.sin(a) * r); else p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); p.moveTo(.3, 0); p.arc(0, 0, .3, 0, Math.PI * 2, true); break;
        case 'note': p.ellipse(-.35, .55, .5, .36, -.4, 0, Math.PI * 2); p.rect(.02, -1, .16, 1.55); p.moveTo(.18, -1); p.quadraticCurveTo(.9, -.8, .8, -.1); p.quadraticCurveTo(.7, -.55, .18, -.6); break;
        case 'star': for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? .32 : 1; if (i) p.lineTo(Math.cos(a) * r, Math.sin(a) * r); else p.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); break;
        case 'snow': for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); p.moveTo(-sn * .09, c * .09); p.lineTo(c, sn); p.lineTo(sn * .09, -c * .09); p.closePath(); } break;
        case 'bubble': p.arc(0, 0, 1, 0, Math.PI * 2); p.moveTo(.78, 0); p.arc(0, 0, .78, 0, Math.PI * 2, true); p.moveTo(-.25, -.45); p.arc(-.4, -.45, .16, 0, Math.PI * 2); break;
        case 'needle': p.moveTo(-1, 0); p.lineTo(.2, -.14); p.lineTo(1, 0); p.lineTo(.2, .14); p.closePath(); break;
        case 'card': p.rect(-.7, -1, 1.4, 2); break;
        case 'ember': p.moveTo(-.8, .3); p.quadraticCurveTo(-.3, -.9, .9, -.4); p.quadraticCurveTo(.3, .7, -.8, .3); break;
    }
    paths.set(s, p); return p;
}
type Bolt = { pts: { x: number; y: number }[][]; life: number; max: number; c: RGB; w: number; x0: number; y0: number; x1: number; y1: number; seed: number };
type Beam = { x0: number; y0: number; x1: number; y1: number; life: number; max: number; c: RGB; w: number };

let cv: HTMLCanvasElement | null = null, cx: CanvasRenderingContext2D | null = null;
let ps: P[] = [], bolts: Bolt[] = [], beams: Beam[] = [];
let raf = 0, last = 0, dpr = 1;
const glow = new Map<string, HTMLCanvasElement>();
const MAXP = 1400;
/**
 * 重い端末では粒を減らす。粒が多いのにコマが落ちている(1コマ30ミリ秒より遅い)のが続いたら量を6割に、それでも遅ければさらに。
 * 軽くなったら少しずつ戻す。その回の値は sessionStorage に置いて、次の戦いは最初から減らした量で始める。
 */
let q = 1, slowF = 0, fastF = 0, qRead = false;
const readQ = () => { if (qRead) return; qRead = true; try { const v = Number(sessionStorage.getItem('duel:fx:q')); if (v >= .25 && v <= 1) q = v; } catch { /* 使えなければ 1 のまま */ } };
const setQ = (v: number) => { q = Math.max(.25, Math.min(1, v)); slowF = 0; fastF = 0; try { sessionStorage.setItem('duel:fx:q', String(q)); } catch { /* 置けなくても動く */ } };
export const fxQuality = () => q;

export const rgb = (hex: string): RGB => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function ensure(): boolean {
    if (typeof document === 'undefined') return false;
    if (!cv || !cv.isConnected) {
        cv = document.createElement('canvas'); cv.id = 'q-fx-gl';
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:902;pointer-events:none';
        document.body.appendChild(cv); cx = cv.getContext('2d');
    }
    readQ();
    dpr = Math.min(q <= .5 ? 1 : 2, window.devicePixelRatio || 1);
    const w = Math.round(window.innerWidth * dpr), h = Math.round(window.innerHeight * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return !!cx;
}
/** 色ごとの光の玉(1回だけ描いて使い回す) */
function sprite(c: RGB): HTMLCanvasElement {
    const k = c.join(','); let s = glow.get(k);
    if (!s) {
        s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d')!;
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        // 芯は白でなく その色を明るくしたもの。白い所は まん中の点だけ(前は 芯が白くて 重なると白い円になっていた)
        const hi = (v: number, d: number) => Math.min(255, v + d);
        gr.addColorStop(0, `rgba(${hi(c[0], 70)},${hi(c[1], 70)},${hi(c[2], 70)},.82)`); gr.addColorStop(.12, `rgba(${hi(c[0], 24)},${hi(c[1], 24)},${hi(c[2], 24)},.66)`);
        gr.addColorStop(.4, `rgba(${c[0]},${c[1]},${c[2]},.32)`); gr.addColorStop(.7, `rgba(${c[0]},${c[1]},${c[2]},.09)`); gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glow.set(k, s);
    }
    return s;
}
function jag(x0: number, y0: number, x1: number, y1: number, amp: number, n: number) {
    const pts = [{ x: x0, y: y0 }], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    for (let i = 1; i < n; i++) { const t = i / n, o = (Math.random() - .5) * amp * 2 * Math.sin(t * Math.PI); pts.push({ x: x0 + dx * t + nx * o, y: y0 + dy * t + ny * o }); }
    pts.push({ x: x1, y: y1 }); return pts;
}
function mkBolt(b: Bolt) {
    const main = jag(b.x0, b.y0, b.x1, b.y1, 34, 12); b.pts = [main];
    for (let k = 0; k < 3; k++) { const i = 2 + Math.floor(Math.random() * 8), p = main[i], an = Math.random() * Math.PI * 2, l = 50 + Math.random() * 90; b.pts.push(jag(p.x, p.y, p.x + Math.cos(an) * l, p.y + Math.abs(Math.sin(an)) * l, 14, 5)); }
}
/** 芯の色: 白そのものでなく、その色を白へ6割寄せたもの */
const hot = (c: RGB): RGB => [Math.round(c[0] * .4 + 153), Math.round(c[1] * .4 + 153), Math.round(c[2] * .4 + 153)];
/** 白い粒は、いっしょにまく色のうち いちばん濃い色へ半分寄せる(白だけの粒が重なると 色が消える) */
function tint(cs: RGB[]): RGB[] {
    let best: RGB | null = null, bs = 40;
    for (const c of cs) { const s = Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]); if (s > bs) { bs = s; best = c; } }
    if (!best) return cs; const b = best;
    return cs.map(c => (Math.min(c[0], c[1], c[2]) >= 235 ? [Math.round((c[0] + b[0]) / 2), Math.round((c[1] + b[1]) / 2), Math.round((c[2] + b[2]) / 2)] as RGB : c));
}
function frame(now: number) {
    if (!cx || !cv) { raf = 0; return; }
    const raw = now - last;
    const dt = Math.min(.05, raw / 1000 || .016); last = now;
    if (ps.length > 50 && raw > 0 && raw < 250 && !document.hidden) {
        if (raw > 30) { slowF += 1; if (slowF >= 14) setQ(q * .6); }
        else { slowF = Math.max(0, slowF - .25); fastF += 1; if (fastF >= 300 && q < 1) setQ(q * 1.25); }
    }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    // 煙(ふつうの重ね方)を先に、光(加算)をあとに
    for (let pass = 0; pass < 3; pass++) {
        cx.globalCompositeOperation = pass === 2 ? 'screen' : 'source-over';
        for (const p of ps) {
            if ((p.kind === 3 ? 0 : p.kind === 4 ? 1 : 2) !== pass) continue;
            const t = p.life / p.max, al = p.a * (t < .12 ? t / .12 : 1 - Math.pow(Math.max(0, (t - .12) / .88), 1.6));
            if (al <= 0) continue;
            const sz = Math.max(.5, p.size + p.grow * p.life);
            cx.globalAlpha = Math.min(1, al);
            if (p.kind === 4) { const c = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot || 0); cx.scale(sz, sz); cx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; cx.shadowColor = `rgba(${c[0]},${c[1]},${c[2]},.9)`; cx.shadowBlur = q >= 1 ? 8 : 0; cx.fill(path(p.sh || 'leaf'), 'evenodd'); cx.shadowBlur = 0; cx.globalAlpha = Math.min(1, al * .45); cx.fillStyle = '#fff'; cx.scale(.55, .55); cx.fill(path(p.sh || 'leaf'), 'evenodd'); cx.restore(); }
            else if (p.kind === 0 || p.kind === 3) { /* 大きい光ほど うすく(大きくて濃い光は 画面を白くぬりつぶす) */ if (p.kind === 0 && sz > 30) cx.globalAlpha = Math.min(1, al) * Math.pow(30 / sz, .8); cx.drawImage(sprite(p.c), p.x - sz, p.y - sz, sz * 2, sz * 2); }
            else if (p.kind === 1) { const k = .045; cx.strokeStyle = `rgb(${p.c[0]},${p.c[1]},${p.c[2]})`; cx.lineWidth = sz; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * k, p.y - p.vy * k); cx.stroke(); cx.globalAlpha = Math.min(1, al * .6); cx.strokeStyle = '#fff'; cx.lineWidth = sz * .34; cx.stroke(); }
            else { cx.globalAlpha = Math.min(1, al) * .8; cx.strokeStyle = `rgb(${p.c[0]},${p.c[1]},${p.c[2]})`; cx.lineWidth = (p.w || 6) * (1 - t * .8); cx.beginPath(); cx.ellipse(p.x, p.y, sz, sz * (p.vy || 1), 0, 0, Math.PI * 2); cx.stroke(); }
        }
    }
    cx.globalCompositeOperation = 'screen';
    for (const b of beams) {
        const t = b.life / b.max, al = t < .15 ? t / .15 : 1 - (t - .15) / .85, w = b.w * (.6 + .4 * Math.sin(b.life * 60)) * (t < .15 ? t / .15 : 1);
        cx.lineCap = 'round';
        for (const [k, a2, col] of [[2.6, .22, b.c], [1.4, .55, b.c], [.4, .85, hot(b.c)]] as [number, number, RGB][]) { cx.globalAlpha = Math.max(0, al * a2); cx.strokeStyle = `rgb(${col[0]},${col[1]},${col[2]})`; cx.lineWidth = w * k; cx.beginPath(); cx.moveTo(b.x0, b.y0); cx.lineTo(b.x1, b.y1); cx.stroke(); }
    }
    for (const b of bolts) {
        const t = b.life / b.max; if (Math.floor(b.life * 28) !== b.seed) { b.seed = Math.floor(b.life * 28); mkBolt(b); }
        const al = t > .6 ? 1 - (t - .6) / .4 : 1; cx.lineJoin = 'round'; cx.lineCap = 'round';
        b.pts.forEach((pts, i) => {
            for (const [k, a2, col] of [[3.2, .2, b.c], [1.5, .65, b.c], [.42, .9, hot(b.c)]] as [number, number, RGB][]) {
                cx!.globalAlpha = Math.max(0, al * a2); cx!.strokeStyle = `rgb(${col[0]},${col[1]},${col[2]})`; cx!.lineWidth = b.w * k * (i ? .45 : 1);
                cx!.beginPath(); pts.forEach((p, j) => (j ? cx!.lineTo(p.x, p.y) : cx!.moveTo(p.x, p.y))); cx!.stroke();
            }
        });
    }
    cx.globalAlpha = 1;
    for (const p of ps) { p.life += dt; p.vx *= Math.pow(p.drag, dt * 60); p.vy = p.vy * Math.pow(p.drag, dt * 60) + (p.kind === 2 ? 0 : p.g * dt); if (p.kind !== 2) { p.x += p.vx * dt; p.y += p.vy * dt; } if (p.kind === 4) p.rot = (p.rot || 0) + (p.vr || 0) * dt; if (p.pf) { const n = p.pf(Math.min(1, p.life / p.max)); if (p.fc && (n.x !== p.x || n.y !== p.y)) p.rot = Math.atan2(n.y - p.y, n.x - p.x); p.x = n.x; p.y = n.y; } }
    for (const b of bolts) b.life += dt; for (const b of beams) b.life += dt;
    ps = ps.filter(p => p.life < p.max); bolts = bolts.filter(b => b.life < b.max); beams = beams.filter(b => b.life < b.max);
    if (ps.length || bolts.length || beams.length) raf = requestAnimationFrame(frame); else { raf = 0; cx.clearRect(0, 0, cv.width, cv.height); }
}
function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

export type Emit = { x: number; y: number; n: number; c: RGB[]; speed?: [number, number]; ang?: [number, number]; life?: [number, number]; size?: [number, number]; grow?: number; g?: number; drag?: number; kind?: 0 | 1 | 3; spread?: number; a?: number; /** 形のある粒。spin = 回る速さ(rad/秒)、face = 進む向きに頭を向ける */ shape?: Shape; spin?: number; face?: boolean; /** 決まった道すじを進む(0〜1 を渡すと位置が返る) */ path?: (t: number) => { x: number; y: number } };
const R = (a: number, b: number) => a + Math.random() * (b - a);
/** 粒をまく。ang は度(0 = 右、90 = 下) */
export function emit(o: Emit) {
    if (!ensure()) return; const n = still() ? Math.ceil(o.n / 4) : Math.max(1, Math.round(o.n * q));
    const cs = o.shape || o.kind === 3 ? o.c : tint(o.c);
    for (let i = 0; i < n && ps.length < MAXP * q; i++) {
        const an = R(o.ang?.[0] ?? 0, o.ang?.[1] ?? 360) * Math.PI / 180, sp = R(o.speed?.[0] ?? 40, o.speed?.[1] ?? 200), sr = o.spread || 0;
        ps.push({ x: o.x + R(-sr, sr), y: o.y + R(-sr, sr), vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 0, max: R(o.life?.[0] ?? .3, o.life?.[1] ?? .7), size: R(o.size?.[0] ?? 6, o.size?.[1] ?? 14), grow: o.grow ?? 0, c: cs[i % cs.length], g: o.g ?? 0, drag: o.drag ?? .94, kind: o.shape ? 4 : o.kind ?? 0, a: o.a ?? 1, sh: o.shape, rot: o.face ? an : Math.random() * 6.28, vr: o.face ? 0 : (Math.random() - .5) * 2 * (o.spin ?? 6), pf: o.path, fc: o.face });
    }
    kick();
}
/** 衝撃波の輪。flat = 地面に寝かせる(縦をつぶす) */
export function ring(x: number, y: number, c: RGB, to = 160, ms = 420, w = 8, flat = 1) {
    if (!ensure()) return;
    ps.push({ x, y, vx: 0, vy: flat, life: 0, max: ms / 1000, size: 8, grow: to / (ms / 1000), c, g: 0, drag: 1, kind: 2, a: 1, w }); kick();
}
/** 稲妻(枝つき。毎フレーム形が変わる) */
export function bolt(x0: number, y0: number, x1: number, y1: number, c: RGB, ms = 260, w = 5) {
    if (!ensure()) return; const b: Bolt = { pts: [], life: 0, max: ms / 1000, c, w, x0, y0, x1, y1, seed: -1 }; mkBolt(b); bolts.push(b); kick();
}
/** まっすぐな光線 */
export function beam(x0: number, y0: number, x1: number, y1: number, c: RGB, ms = 380, w = 14) {
    if (!ensure()) return; beams.push({ x0, y0, x1, y1, life: 0, max: ms / 1000, c, w }); kick();
}
/** a から b へ飛ぶ玉。尾を引く。bow = 弧のふくらみ(px)。着いたら done */
export function shot(a: { x: number; y: number }, b: { x: number; y: number }, c: RGB[], ms: number, o: { bow?: number; size?: number; kind?: 0 | 1; n?: number; g?: number; done?: () => void } = {}) {
    if (!ensure()) return; const t0 = performance.now(), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, bow = o.bow || 0;
    let px = a.x, py = a.y;
    const step = () => {
        const t = Math.min(1, (performance.now() - t0) / ms), e = t * t, x = a.x + dx * e + nx * bow * Math.sin(t * Math.PI), y = a.y + dy * e + ny * bow * Math.sin(t * Math.PI);
        const vx = (x - px) * 60, vy = (y - py) * 60; px = x; py = y;
        emit({ x, y, n: o.n ?? 5, c, speed: [10, 70], life: [.18, .42], size: [(o.size || 14) * .5, o.size || 14], grow: -18, spread: 4, g: o.g ?? 0, kind: 0, a: .55 });
        if (o.kind === 1) emit({ x, y, n: 2, c, speed: [Math.hypot(vx, vy) * .2, Math.hypot(vx, vy) * .5], ang: [Math.atan2(-vy, -vx) * 57.3 - 25, Math.atan2(-vy, -vx) * 57.3 + 25], life: [.15, .3], size: [2, 4], kind: 1 });
        if (t < 1) requestAnimationFrame(step); else o.done?.();
    };
    requestAnimationFrame(step);
}
