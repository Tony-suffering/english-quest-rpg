/**
 * 技の振り付け。2026-12-11 本人「ポケモンごとの個性とか技の名前とか、根元的に考えて」。
 * それまでは属性ごとに1つの動きしか無く、151体のどれが撃っても同じ絵だった。
 * ここは「型」(60ほど)を持ち、1体ごとに 型・色・飛ばす物(葉・歯車・音符…) を決める(MonKit.ts)。
 * 型は 攻める側の体の動き(のけぞる・跳ぶ・回る・消える・急降下)と、技の絵(FxShader)と、粒(FxGL)と、音を、時刻つきで並べたもの。
 * 返す数字 = 当たるまでのミリ秒。tier(1〜3)は技の育ち・進化の段で、同じ型でも大きく・手数が増える。
 */
import { emit, bolt as glBolt, shot, type Shape } from './FxGL';
import { sh, type SK, type Sh } from './FxShader';
import { snd } from './FxSound';

type RGB = [number, number, number];
type V = { x: number; y: number };
type Box = V & { w: number; h: number };
export type Ctx = {
    a: Box; b: Box; from: HTMLElement; to: HTMLElement;
    c: [RGB, RGB, RGB]; s: number; tier: number; t0: number;
    dx: number; dy: number; len: number; ux: number; uy: number; ang: number; side: number;
    /** 場面を縮めている時(Fit)の 1 / 縮み。a・b・dx・dy は 画面の px。場面の中の絵そのものを その距離だけ動かす時に掛ける(層に出す光や残像には掛けない) */
    k: number;
    foot: number; afoot: number; W: number; H: number; shape: Shape;
    dim: (color: string, ms: number, peak?: number) => void; flash: (color?: string, ms?: number) => void; ghosts: (dx: number, dy: number) => void;
};
export type Form = (c: Ctx) => number;

const WHITE: RGB = [255, 255, 255], GOLD: RGB = [255, 214, 110], PINK: RGB = [255, 150, 200], CYAN: RGB = [120, 230, 255], LAVA: RGB = [255, 120, 40], DUST: RGB = [176, 150, 110], SOOT: RGB = [50, 40, 36], VIOLET: RGB = [150, 90, 240], NIGHT: RGB = [30, 14, 60];
const R = (a: number, b: number) => a + Math.random() * (b - a);
const arc = (p: V, q: V, bow = 0, ease = 1) => (t: number): V => { const e = Math.pow(t, ease), dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1, k = bow * Math.sin(t * Math.PI); return { x: p.x + dx * e - dy / len * k, y: p.y + dy * e + dx / len * k }; };
const T = (c: Ctx, ms: number, f: () => void) => window.setTimeout(f, Math.max(0, c.t0 + ms));
const Z = (c: Ctx, name: string, at = 0, vol = 1, rate = 1) => snd(name, c.t0 + at, { vol, rate, x: c.b.x / c.W });
type SO = Omit<Sh, 'c1' | 'c2' | 'delay'> & { c1?: RGB; c2?: RGB };
const S = (c: Ctx, kind: SK, at: number, o: SO) => sh(kind, { ...o, c1: o.c1 || c.c[1], c2: o.c2 || c.c[2], delay: c.t0 + at });
const mid = (c: Ctx): V => ({ x: (c.a.x + c.b.x) / 2, y: (c.a.y + c.b.y) / 2 });

/* ───────── 体の動き ───────── */
const an = (c: Ctx, f: Keyframe[], ms: number, at = 0, easing = 'cubic-bezier(.3,.8,.3,1)') => { try { c.from.animate(f, { duration: ms, delay: Math.max(0, c.t0 + at), easing }); } catch { /* 古い端末では動かさない */ } };
const A = {
    lunge: (c: Ctx, at = 0, far = 34) => an(c, [{ translate: '0 0', scale: '1' }, { translate: `${-c.ux * 12}px ${-c.uy * 12}px`, scale: '.93', offset: .25 }, { translate: `${c.ux * far}px ${c.uy * far}px`, scale: '1.1', offset: .5 }, { translate: '0 0', scale: '1' }], 420, at),
    /** のけぞってから突き出す。放つのは at + 280 ごろ */
    rear: (c: Ctx, at = 0) => an(c, [{ translate: '0 0', rotate: '0deg', scale: '1' }, { translate: `${-c.ux * 18}px ${-c.uy * 10 - 8}px`, scale: '1.07', offset: .45 }, { translate: `${c.ux * 26}px ${c.uy * 26}px`, scale: '1.04', offset: .62 }, { translate: '0 0', rotate: '0deg', scale: '1' }], 460, at),
    hop: (c: Ctx, at = 0) => an(c, [{ translate: '0 0', scale: '1 1' }, { translate: '0 4px', scale: '1.1 .86', offset: .2 }, { translate: '0 -30px', scale: '.93 1.1', offset: .5 }, { translate: '0 0', scale: '1.08 .9', offset: .8 }, { translate: '0 0', scale: '1 1' }], 440, at),
    /** 跳んで踏みつける。地面に着くのは at + 320 ごろ */
    stomp: (c: Ctx, at = 0) => an(c, [{ translate: '0 0', scale: '1 1' }, { translate: '0 5px', scale: '1.08 .9', offset: .15 }, { translate: '0 -46px', scale: '.94 1.1', offset: .42 }, { translate: '0 6px', scale: '1.22 .76', offset: .62 }, { translate: '0 0', scale: '1 1' }], 520, at, 'cubic-bezier(.4,0,.6,1)'),
    /** 息を吸いこんで吐く。吐くのは at + 430 ごろ */
    swell: (c: Ctx, at = 0) => an(c, [{ scale: '1', translate: '0 0' }, { scale: '1.18', translate: `${-c.ux * 8}px ${-c.uy * 8}px`, offset: .6 }, { scale: '.94', translate: `${c.ux * 14}px ${c.uy * 14}px`, offset: .72 }, { scale: '1', translate: '0 0' }], 620, at),
    /** 身を沈めて溜め、前へ踏みこむ(12/11 前は体をぐるっと回していた。本人「キャラが回転とかするのはしょぼい」) */
    spin: (c: Ctx, at = 0, ms = 460) => an(c, [{ translate: '0 0', scale: '1 1' }, { translate: `${-c.ux * 14}px ${-c.uy * 8 + 5}px`, scale: '1.12 .86', offset: .42 }, { translate: `${c.ux * 22}px ${c.uy * 16 - 4}px`, scale: '.94 1.1', offset: .64 }, { translate: '0 0', scale: '1 1' }], ms, at, 'cubic-bezier(.4,0,.2,1)'),
    rise: (c: Ctx, at = 0, ms = 760) => an(c, [{ translate: '0 0', filter: 'brightness(1)' }, { translate: '0 -24px', filter: 'brightness(1.8)', offset: .5 }, { translate: '0 -20px', filter: 'brightness(1.4)', offset: .8 }, { translate: '0 0', filter: 'brightness(1)' }], ms, at, 'ease-in-out'),
    shiver: (c: Ctx, at = 0, ms = 380) => an(c, [0, 5, -5, 4, -4, 3, -2, 0].map(x => ({ translate: `${x}px 0` })), ms, at, 'linear'),
    /** 相手まで突っこんで戻る。当たるのは at + 330 ごろ */
    dash: (c: Ctx, at = 0, spin = 0) => { an(c, [{ translate: '0 0', scale: '1', rotate: '0deg' }, { translate: `${-c.ux * 18}px ${-c.uy * 18}px`, scale: '.9', rotate: '0deg', offset: .3 }, { translate: `${c.dx * .78 * c.k}px ${c.dy * .78 * c.k}px`, scale: '1.12', rotate: '0deg', offset: .55 }, { translate: `${c.dx * .7 * c.k}px ${c.dy * .7 * c.k}px`, scale: '1', rotate: '0deg', offset: .65 }, { translate: '0 0', scale: '1', rotate: '0deg' }], 620, at, 'cubic-bezier(.4,0,.3,1)'); T(c, at, () => c.ghosts(c.dx * .78, c.dy * .78)); },
    /** 空へ消えて、相手の真上から落ちてくる。当たるのは at + 500 */
    dive: (c: Ctx, at = 0) => { const up = -(c.a.y + c.a.h) * c.k; an(c, [{ translate: '0 0', scale: '1' }, { translate: '0 8px', scale: '1.1 .86', offset: .1 }, { translate: `0 ${up}px`, scale: '.9 1.15', offset: .28 }, { translate: `${c.dx * c.k}px ${(c.dy - c.b.y - c.b.h) * c.k}px`, scale: '.9 1.2', offset: .3 }, { translate: `${c.dx * .94 * c.k}px ${c.dy * .94 * c.k}px`, scale: '1.15 .85', offset: .5 }, { translate: `${c.dx * .8 * c.k}px ${c.dy * .8 * c.k - 26}px`, scale: '1', offset: .62 }, { translate: '0 0', scale: '1' }], 1000, at, 'linear'); },
    /** 消えて、相手のすぐ横に現れる。斬るのは at + 380 ごろ */
    blink: (c: Ctx, at = 0) => { const x = (c.dx - c.side * c.b.w * .5) * c.k, y = c.dy * c.k; an(c, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 0', offset: .14 }, { opacity: 0, translate: `${x}px ${y}px`, offset: .3 }, { opacity: 1, translate: `${x + c.side * 10}px ${y}px`, offset: .36 }, { opacity: 1, translate: `${x + c.side * 30}px ${y}px`, offset: .6 }, { opacity: 0, translate: `${x + c.side * 30}px ${y}px`, offset: .7 }, { opacity: 0, translate: '0 0', offset: .8 }, { opacity: 1, translate: '0 0' }], 900, at, 'linear'); },
};

/* ───────── 絵の部品 ───────── */
/** 飛ぶ光の玉(尾を引く)。shape があれば、その形の粒を道すじに落としていく */
function orb(c: Ctx, at: number, p: V, q: V, ms: number, size: number, o: { bow?: number; c1?: RGB; c2?: RGB; dark?: boolean; turb?: number; shape?: Shape; col?: RGB[] } = {}) {
    S(c, 'orb', at, { x: p.x, y: p.y, w: size, h: size, ms, to: q, bow: o.bow, ease: 2, c1: o.c1, c2: o.c2, p: [o.turb ?? 1, o.dark ? 1 : 0, 0, 0] });
    const col = o.col || [o.c1 || c.c[1], o.c2 || c.c[2], c.c[0]];
    T(c, at, () => shot(p, q, col, ms, { bow: o.bow, size: size * .55, kind: 1, n: 3 }));
    if (o.shape) { const f = arc(p, q, o.bow, 2), n = Math.ceil(ms / 34); for (let k = 0; k < n; k++) T(c, at + k * 34, () => { const v = f(k / n); emit({ x: v.x, y: v.y, n: 1, c: col, shape: o.shape, speed: [20, 110], life: [.35, .7], size: [size * .22, size * .4], g: 120, drag: .95 }); }); }
}
/** 形のある物が1つ飛ぶ(岩・羽・針・歯車・札) */
function toss(c: Ctx, at: number, p: V, q: V, ms: number, shape: Shape, size: number, o: { bow?: number; ease?: number; col?: RGB; face?: boolean; spin?: number } = {}) {
    T(c, at, () => emit({ x: p.x, y: p.y, n: 1, c: [o.col || c.c[1]], shape, size: [size, size], life: [ms / 1000, ms / 1000], path: arc(p, q, o.bow, o.ease ?? 1.5), face: o.face, spin: o.spin ?? 12, a: 5, speed: [0, 0], drag: 1 }));
}
/** 当たった所の光と輪と火花 */
function boom(c: Ctx, at: number, p: V, size = 1, o: { c1?: RGB; c2?: RGB; flat?: boolean; shape?: Shape; n?: number; up?: boolean } = {}) {
    const z = 64 * c.s * size, c1 = o.c1 || c.c[1], c2 = o.c2 || c.c[2];
    S(c, 'flare', at, { x: p.x, y: p.y, w: z * 1.6, h: z * 1.6, ms: 300, c1: c.c[0], c2: c1, p: [.5, c.tier >= 2 ? 1 : 0, 0, 0] });
    S(c, 'shock', at, { x: p.x, y: p.y, w: z * 1.8, h: z * 1.8 * (o.flat ? .32 : 1), ms: 440, c1, c2, p: [1, 1, 0, 0] });
    if (c.tier >= 3) S(c, 'shock', at + 90, { x: p.x, y: p.y, w: z * 2.6, h: z * 2.6 * (o.flat ? .32 : 1), ms: 560, c1: c.c[0], c2, p: [.6, 1.5, 0, 0] });
    T(c, at, () => {
        emit({ x: p.x, y: p.y, n: 14 + 8 * c.tier, c: [c.c[0], c1, WHITE], speed: [260, 620 + 160 * c.tier], ang: o.up ? [-160, -20] : [0, 360], life: [.2, .5], size: [2, 4.5], g: 700, drag: .95, kind: 1 });
        if (o.shape) emit({ x: p.x, y: p.y, n: o.n ?? 10 + 4 * c.tier, c: [c1, c2, c.c[0]], shape: o.shape, speed: [120, 460], ang: o.up ? [-165, -15] : [0, 360], life: [.5, 1.1], size: [5 * c.s, 11 * c.s], g: 600, drag: .96 });
    });
}
/** 形の粒をまく */
const bits = (c: Ctx, at: number, p: V, shape: Shape, n: number, o: { col?: RGB[]; speed?: [number, number]; ang?: [number, number]; g?: number; life?: [number, number]; size?: [number, number]; spread?: number; drag?: number; face?: boolean } = {}) =>
    T(c, at, () => emit({ x: p.x, y: p.y, n, c: o.col || [c.c[1], c.c[2], c.c[0]], shape, speed: o.speed || [100, 380], ang: o.ang, life: o.life || [.5, 1.1], size: o.size || [5 * c.s, 10 * c.s], g: o.g ?? 500, drag: o.drag ?? .96, spread: o.spread, face: o.face }));
/** 光の粒をまく */
const glow = (c: Ctx, at: number, p: V, n: number, o: { col?: RGB[]; speed?: [number, number]; ang?: [number, number]; g?: number; life?: [number, number]; size?: [number, number]; spread?: number; kind?: 0 | 1 | 3; a?: number; grow?: number } = {}) =>
    T(c, at, () => emit({ x: p.x, y: p.y, n, c: o.col || [c.c[0], c.c[1], WHITE], speed: o.speed || [60, 300], ang: o.ang, life: o.life || [.35, .8], size: o.size || [6 * c.s, 16 * c.s], g: o.g ?? 0, drag: .93, spread: o.spread, kind: o.kind ?? 0, a: o.a ?? 1, grow: o.grow ?? -10 }));
/** a から b へ向かう帯(光線・息) */
const ray = (c: Ctx, at: number, ms: number, width: number, h: number, o: { c1?: RGB; c2?: RGB; p?: V; q?: V; dark?: number } = {}) => {
    const p = o.p || c.a, q = o.q || c.b, L = Math.hypot(q.x - p.x, q.y - p.y) / 2;
    S(c, 'beam', at, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, w: L + 8, h, rot: Math.atan2(q.y - p.y, q.x - p.x) * 57.2958, ms, c1: o.c1, c2: o.c2, p: [width, o.dark || 0, 0, 0] });
};
/** p から q への稲妻(シェーダー + 枝つきの線) */
const zap = (c: Ctx, at: number, p: V, q: V, ms = 260, w = 1, o: { c1?: RGB; c2?: RGB; still?: boolean; h?: number } = {}) => {
    const L = Math.hypot(q.x - p.x, q.y - p.y) / 2;
    S(c, 'bolt', at, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, w: L, h: (o.h ?? 46) * c.s, rot: Math.atan2(q.y - p.y, q.x - p.x) * 57.2958, ms, c1: o.c1 || c.c[1], c2: o.c2 || c.c[0], p: [w, o.still ? 1 : 0, 0, 0] });
    if (!o.still) T(c, at, () => glBolt(p.x, p.y, q.x, q.y, o.c1 || c.c[1], ms * .8, 2.5 * w * c.s));
};
/** 足もとの魔法陣 */
const circle = (c: Ctx, at: number, p: V, r: number, ms: number, n = 5, o: { c1?: RGB; c2?: RGB; flat?: number } = {}) => S(c, 'rune', at, { x: p.x, y: p.y, w: r, h: r * (o.flat ?? .34), ms, c1: o.c1 || c.c[0], c2: o.c2 || c.c[1], p: [n, 0, 0, 0] });
/** 煙・霧 */
const fog = (c: Ctx, at: number, p: V, w: number, h: number, ms: number, col: RGB, col2: RGB, op = .6, lit = .1) => S(c, 'mist', at, { x: p.x, y: p.y, w, h, ms, c1: col, c2: col2, p: [lit, op, 0, 0], grow: 1.25 });
const footB = (c: Ctx): V => ({ x: c.b.x, y: c.foot });
const footA = (c: Ctx): V => ({ x: c.a.x, y: c.afoot });
const wobble = (c: Ctx, at: number, ms: number, deg = 6) => { try { c.to.animate([{ translate: '0 0' }, { translate: `${deg}px -2px` }, { translate: `${-deg}px 1px` }, { translate: `${deg * .6}px -1px` }, { translate: '0 0' }], { duration: ms, delay: Math.max(0, c.t0 + at), easing: 'ease-in-out', iterations: Math.max(1, Math.round(ms / 320)) }); } catch { /* */ } };

/* ───────── 溜め と 光線(12/11 本人「昔のポケモンのエアロブラストとか破壊光線とか ためる演出とか」) ───────── */
/** 口もと(光が集まり、光線が出る所) */
const mouth = (c: Ctx): V => ({ x: c.a.x + c.ux * c.a.w * .28, y: c.a.y - c.a.h * .1 + c.uy * c.a.h * .1 });
/**
 * 溜め。場が暗くなり、足もとに陣が開き、まわりから光の粒が口もとへ吸いこまれ、玉が育ち、体がふるえて白く光る。
 * 返すのは 溜めが終わる時刻(ms)。k = 強さ(0.6 = 短い溜め 〜 1.3 = 必殺)
 */
export function charge(c: Ctx, at: number, ms: number, k = 1): number {
    const m = mouth(c), s = c.s, f = footA(c), [c0, c1, c2] = c.c;
    c.dim('rgba(3,4,14,1)', ms + 700, Math.min(.72, .42 * k + .12));
    // 体: 沈んで踏んばり、ふるえが大きくなり、白く光る
    const n = 14, fr: Keyframe[] = [{ translate: '0 0', scale: '1 1', filter: 'brightness(1)' }];
    for (let i = 1; i < n; i++) { const t = i / n, j = (i % 2 ? 1 : -1) * (1 + t * 4.5 * k); fr.push({ translate: `${-c.ux * 12 * t + j}px ${-c.uy * 8 * t + 4 * t}px`, scale: `${1 + .1 * t} ${1 - .07 * t + .05 * t * t}`, filter: `brightness(${1 + t * 1.3 * k})`, offset: t * .94 }); }
    fr.push({ translate: `${-c.ux * 14}px ${-c.uy * 9 + 3}px`, scale: '1.12 .98', filter: `brightness(${1.6 + 1.1 * k})`, offset: .97 }, { translate: '0 0', scale: '1 1', filter: 'brightness(1)' });
    an(c, fr, ms + 90, at, 'linear');
    // 足もとの陣・集まる光・育つ玉
    circle(c, at, f, 96 * s * k, ms + 260, 6);
    const cs = Math.min(s, 1.4);   // 集まる線は細く・少なく(太いと本体が隠れる)
    S(c, 'rays', at, { x: m.x, y: m.y, w: 150 * cs * k, h: 150 * cs * k, ms, c1: c0, c2: c1, p: [30, -1, 2.6, .022] });
    S(c, 'rays', at + ms * .5, { x: m.x, y: m.y, w: 95 * cs * k, h: 95 * cs * k, ms: ms * .5, c1: WHITE, c2: c0, p: [22, -1, 3.2, .018] });
    S(c, 'orb', at + ms * .08, { x: m.x, y: m.y, w: 7 * s, h: 7 * s, ms: ms * .96, c1: c0, c2: c1, grow: 4.2 * k, p: [1.4, 0, 0, 0] });
    S(c, 'flare', at + ms - 130, { x: m.x, y: m.y, w: 110 * s * k, h: 110 * s * k, ms: 260, c1: WHITE, c2: c0, p: [.7, 1, 0, 0] });
    const N = Math.round(30 * k);
    for (let i = 0; i < N; i++) {
        const t = at + (i / N) * ms * .86, q = R(0, 6.283), r = R(110, 230) * s * k, p = { x: m.x + Math.cos(q) * r, y: m.y + Math.sin(q) * r * .8 }, life = R(.26, .42);
        T(c, t, () => emit({ x: p.x, y: p.y, n: 1, c: [c0, c1, WHITE], life: [life, life], size: [3 * s, 7 * s], kind: 1, path: arc(p, m, R(-30, 30), 1.8) }));
    }
    // 足もとから砂と光が吸い上げられる
    for (let i = 0; i < 6; i++) glow(c, at + i * ms / 6, f, 5, { ang: [-110, -70], speed: [90, 260], g: -260, life: [.4, .8], size: [2 * s, 5 * s], spread: 60 * s, col: [c1, c2, WHITE] });
    Z(c, 'charge', at, .9, .85); Z(c, 'charge', at + ms * .5, .9, 1.25);
    T(c, at + ms - 40, () => c.flash('#fff', 110));
    return at + ms;
}
/**
 * 太い光線を撃ちつづける。撃った反動で体が下がり、光線の上を輪が走り、当たった所は光と火花が噴きつづけ、最後に弾ける。
 * spiral = 風の渦が光線に巻きつく(エアロブラストの組み立て)。返すのは 弾ける時刻(ms)
 */
export function megaBeam(c: Ctx, at: number, o: { spiral?: boolean; ms?: number } = {}): number {
    const D = o.ms ?? 900, m = mouth(c), s = c.s, [c0, c1, c2] = c.c, b = c.b, end = at + D;
    // 撃つ側: 反動で下がって、押されながらこらえる
    const fr: Keyframe[] = [{ translate: '0 0', scale: '1 1', filter: 'brightness(2)' }, { translate: `${-c.ux * 24}px ${-c.uy * 14}px`, scale: '1.06 .96', filter: 'brightness(1.5)', offset: .08 }];
    for (let i = 1; i < 10; i++) fr.push({ translate: `${-c.ux * (24 + i) + (i % 2 ? 2 : -2)}px ${-c.uy * 14 + (i % 2 ? -1 : 1)}px`, scale: '1.05 .97', filter: 'brightness(1.35)', offset: .08 + i * .084 });
    fr.push({ translate: '0 0', scale: '1 1', filter: 'brightness(1)' });
    an(c, fr, D + 200, at, 'linear');
    // 受ける側: 光線に押されて下がり、ふるえつづける
    try { const tf: Keyframe[] = [{ translate: '0 0', filter: 'brightness(1)' }]; for (let i = 1; i < 12; i++) tf.push({ translate: `${c.ux * 16 + (i % 2 ? 4 : -4)}px ${c.uy * 10 + (i % 2 ? -2 : 2)}px`, filter: `brightness(${1.5 + (i % 2) * .9})`, offset: i / 12.5 }); tf.push({ translate: '0 0', filter: 'brightness(1)' }); c.to.animate(tf, { duration: D - 60, delay: Math.max(0, c.t0 + at + 90), easing: 'linear' }); } catch { /* */ }
    c.flash('#fff', 100);
    // 口もとの光と、広がる輪
    S(c, 'flare', at, { x: m.x, y: m.y, w: 100 * Math.min(s, 1.4), h: 100 * Math.min(s, 1.4), ms: 320, c1: WHITE, c2: c0, p: [.8, 1, 0, 0] });
    for (let i = 0; i < 3; i++) S(c, 'shock', at + i * 90, { x: m.x, y: m.y, w: (50 + i * 30) * Math.min(s, 1.4), h: (50 + i * 30) * Math.min(s, 1.4), ms: 360, c1: i ? c1 : c0, c2, p: [.7, 2, 0, 0] });
    S(c, 'orb', at, { x: m.x, y: m.y, w: 20 * Math.min(s, 1.4), h: 20 * Math.min(s, 1.4), ms: D, c1: WHITE, c2: c0, p: [1.6, 0, 0, 0] });
    // 光線: 外の色・中の色・白い芯。立ち上がりは細く、すぐ太る
    const bs = Math.min(s, 1.45);   // 太さは 描く枠(h)で決める。幅の指定は .3 まで(それより上は枠からはみ出して四角く切れる)
    ray(c, at, 170, .1, 70 * bs, { c1: WHITE, c2: c0, p: m });
    ray(c, at + 70, D - 70, .3, 185 * bs, { c1, c2, p: m });
    ray(c, at + 80, D - 110, .2, 165 * bs, { c1: c0, c2: c1, p: m });
    ray(c, at + 90, D - 150, .1, 150 * bs, { c1: WHITE, c2: c0, p: m });
    // 光線の上を走る輪
    for (let i = 0; i < 7; i++) S(c, 'shock', at + 110 + i * 105, { x: m.x, y: m.y, w: 15 * s, h: 62 * s, rot: c.ang, ms: 330, to: { x: b.x, y: b.y }, ease: 1.1, c1: WHITE, c2: c1, p: [1.3, 1, 0, 0] });
    // 巻きつく渦(エアロブラスト)
    if (o.spiral) {
        for (let i = 0; i < 12; i++) orb(c, at + 60 + i * 62, m, b, 300, 8 * s, { bow: (i % 2 ? 1 : -1) * (50 - (i % 3) * 8) * s, c1: WHITE, c2: c1, shape: 'feather', turb: 1.8 });
        S(c, 'vortex', at + 120, { x: b.x, y: b.y, w: 120 * s, h: 120 * s, ms: D - 80, c1: WHITE, c2: c1, p: [1, 0, 0, 0] });
        Z(c, 'wind', at + 60, 1, 1.1); Z(c, 'wind', at + 480, .9, .9);
    }
    // 当たっている所: 光が噴きつづけ、火花が後ろへ飛ぶ
    for (let t = 140; t < D - 40; t += 105) {
        const q = { x: b.x + R(-14, 14) * s, y: b.y + R(-14, 14) * s };
        S(c, 'flare', at + t, { x: q.x, y: q.y, w: R(80, 120) * s, h: R(80, 120) * s, ms: 230, c1: c0, c2: c1, p: [.6, 1, 0, 0] });
        glow(c, at + t, q, 9, { kind: 1, ang: [c.ang - 70, c.ang + 70], speed: [300, 900], size: [2, 5], life: [.2, .5] });
        T(c, at + t, () => emit({ x: q.x, y: q.y, n: 3, c: [c1, c2, c0], shape: c.shape, ang: [c.ang - 80, c.ang + 80], speed: [220, 620], life: [.5, 1], size: [5 * s, 10 * s], g: 500, drag: .96 }));
    }
    fog(c, at + D * .4, { x: b.x + c.ux * 30 * s, y: b.y }, 130 * s, 100 * s, D, SOOT, [24, 20, 22], .5);
    Z(c, 'whoosh-l', at, 1, .8); Z(c, 'cutin', at + 60, .8, 1.1); Z(c, 'rumble', at + 240, .9);
    // しめ: 細くなって消え、大きく弾ける
    boom(c, end, b, 2, { c1: c0, shape: c.shape, n: 26 });
    T(c, end, () => c.flash(`rgb(${c0[0]},${c0[1]},${c0[2]})`, 200));
    return end;
}

/* ───────── 型 ───────── */
export const FORMS: Record<string, Form> = {
    /* ── 溜めて撃つ ── */
    hyperBeam: c => megaBeam(c, charge(c, 0, 560 + 120 * c.tier, .8 + .15 * c.tier)),
    aeroBlast: c => megaBeam(c, charge(c, 0, 560 + 120 * c.tier, .8 + .15 * c.tier), { spiral: true }),
    /* ── 体でぶつかる ── */
    dash: c => { A.dash(c); Z(c, 'whoosh', 120); glow(c, 150, footA(c), 12, { col: [DUST], kind: 3, size: [14, 30], grow: 30, a: .5, ang: [150, 210] }); boom(c, 340, c.b, .9); return 340; },
    rollout: c => { A.dash(c, 0, 720); Z(c, 'rumble', 0, .7); for (let k = 0; k < 6; k++) glow(c, 160 + k * 30, { x: c.a.x + c.dx * .13 * k, y: c.a.y + c.dy * .13 * k + c.a.h * .4 }, 5, { col: [DUST, [130, 104, 70]], kind: 3, size: [16, 34], grow: 36, a: .55 }); boom(c, 340, c.b, 1.1, { shape: 'rock' }); return 340; },
    hornCharge: c => { A.rear(c); A.dash(c, 300); S(c, 'rays', 380, { x: c.b.x, y: c.b.y, w: 230 * c.s, h: 230 * c.s, ms: 420, c1: c.c[0], p: [60, 1, 3, .1] }); Z(c, 'whoosh-l', 380); boom(c, 640, c.b, 1.2, { shape: c.shape }); S(c, 'slash', 600, { x: c.b.x, y: c.b.y, w: 90 * c.s, h: 90 * c.s, rot: c.ang, ms: 260, c1: c.c[0], p: [1, 0, 0, 0] }); return 640; },
    pounce: c => { A.dive(c); Z(c, 'whoosh', 120); Z(c, 'whoosh-l', 380); bits(c, 500, c.b, c.shape, 12, { ang: [-170, -10] }); boom(c, 500, footB(c), 1.2, { flat: true }); return 500; },
    slamDown: c => { A.stomp(c); Z(c, 'stomp', 320); S(c, 'shock', 320, { x: c.a.x, y: c.afoot, w: 110 * c.s, h: 34 * c.s, ms: 380, p: [1, 1, 0, 0] }); toss(c, 330, { x: c.b.x - c.side * 40, y: -60 }, footB(c), 300, c.shape, 30 * c.s, { ease: 2.2, spin: 3 }); boom(c, 630, footB(c), 1.3, { flat: true, shape: 'rock', up: true }); fog(c, 640, footB(c), 120 * c.s, 50 * c.s, 900, DUST, [120, 96, 66], .55); return 630; },
    tailWhip: c => { A.spin(c, 0, 380); A.lunge(c, 60, 50); Z(c, 'slash', 200); S(c, 'slash', 220, { x: c.b.x - c.side * 10, y: c.b.y, w: 100 * c.s, h: 100 * c.s, rot: c.side > 0 ? -30 : 150, ms: 300, c1: c.c[0], p: [1.1, 0, 0, 0] }); boom(c, 330, c.b, .9, { shape: c.shape }); return 330; },

    clawSwipe: c => { A.lunge(c, 0, 60); Z(c, 'slash', 200, 1, .9); S(c, 'claw', 210, { x: c.b.x, y: c.b.y, w: c.side * 92 * c.s, h: 80 * c.s, rot: 35 * c.side, ms: 320, c1: c.c[0], c2: c.c[1], p: [1, 0, 0, 0] }); bits(c, 280, c.b, c.shape, 10); glow(c, 280, c.b, 18, { kind: 1, speed: [300, 800], size: [2, 4], life: [.15, .4] }); return 270; },

    /* ── 火 ── */
    ember: c => { A.hop(c); Z(c, 'fire-cast', 150, .7); for (let i = 0; i < 3; i++) { orb(c, 180 + i * 90, c.a, { x: c.b.x + (i - 1) * 16, y: c.b.y }, 320, 16 * c.s, { bow: (i - 1) * 60, shape: 'ember' }); S(c, 'flame', 500 + i * 90, { x: c.b.x + (i - 1) * 22 * c.s, y: c.foot - 46 * c.s, w: 30 * c.s, h: 56 * c.s, ms: 480, c1: c.c[1], c2: c.c[2], p: [.6, 0, 0, 0] }); } bits(c, 520, c.b, 'ember', 10, { g: -260, ang: [-150, -30] }); return 500; },
    flamePillar: c => { A.rear(c); circle(c, 100, footB(c), 96 * c.s, 1100, 3, { c1: c.c[1], c2: c.c[2] }); Z(c, 'charge', 100); Z(c, 'fire-cast', 520);
        S(c, 'flame', 540, { x: c.b.x, y: c.foot - 190 * c.s, w: 84 * c.s, h: 200 * c.s, ms: 900, p: [.8, 0, 0, 0] }); S(c, 'flame', 580, { x: c.b.x, y: c.foot - 150 * c.s, w: 44 * c.s, h: 160 * c.s, ms: 760, c1: c.c[0], c2: c.c[1], p: [0, 0, 0, 0] });
        S(c, 'shock', 540, { x: c.b.x, y: c.foot, w: 150 * c.s, h: 46 * c.s, ms: 480, p: [1.2, 1, 0, 0] });
        for (let k = 0; k < 8; k++) bits(c, 560 + k * 70, footB(c), 'ember', 4, { g: -420, ang: [-120, -60], spread: 40 * c.s, speed: [160, 520] });
        fog(c, 1000, { x: c.b.x, y: c.b.y - 60 * c.s }, 90 * c.s, 90 * c.s, 1100, SOOT, [24, 18, 18], .5); return 560; },
    fireBreath: c => { A.swell(c); Z(c, 'whoosh-l', 380); Z(c, 'fire-cast', 400); ray(c, 420, 760, .6, 60 * c.s, { c1: c.c[1], c2: c.c[2] }); ray(c, 440, 640, .28, 60 * c.s, { c1: c.c[0], c2: c.c[1] });
        for (let k = 0; k < 9; k++) { const t = k / 9; bits(c, 460 + k * 40, { x: c.a.x + c.dx * t, y: c.a.y + c.dy * t }, 'ember', 3, { g: -300, speed: [60, 260] }); }
        S(c, 'flame', 620, { x: c.b.x, y: c.foot - 70 * c.s, w: 70 * c.s, h: 84 * c.s, ms: 700, p: [.7, 0, 0, 0] }); return 620; },
    meteor: c => { A.rise(c); c.dim('rgba(30,6,0,1)', 1300, .5); Z(c, 'charge', 0); const p = { x: c.b.x - c.side * 260, y: -90 }; Z(c, 'whoosh-l', 360);
        orb(c, 360, p, c.b, 430, 46 * c.s, { shape: 'ember', turb: 1.6 }); S(c, 'flame', 360, { x: p.x, y: p.y, w: 40 * c.s, h: 110 * c.s, ms: 430, to: c.b, ease: 2, aim: true, rot: 0, p: [0, 0, 0, 0] });
        boom(c, 790, c.b, 1.7, { shape: 'rock', up: true }); S(c, 'flame', 790, { x: c.b.x, y: c.foot - 90 * c.s, w: 150 * c.s, h: 110 * c.s, ms: 800, p: [.9, 0, 0, 0] });
        zap(c, 800, { x: c.b.x - 150 * c.s, y: c.foot + 6 }, { x: c.b.x + 150 * c.s, y: c.foot + 10 }, 900, 1.2, { still: true, c1: LAVA, c2: GOLD, h: 26 }); fog(c, 1100, c.b, 130 * c.s, 100 * c.s, 1200, SOOT, [20, 16, 16], .6); return 790; },
    forge: c => { A.dash(c); Z(c, 'whoosh', 120); S(c, 'flare', 340, { x: c.b.x, y: c.b.y - c.b.h * .2, w: 150 * c.s, h: 150 * c.s, ms: 340, c1: GOLD, c2: LAVA, p: [.6, 1, 0, 0] }); Z(c, 'earth-hit', 340, .8);
        glow(c, 340, c.b, 50, { col: [GOLD, LAVA, WHITE], kind: 1, speed: [300, 1000], size: [2, 4.5], g: 1300, life: [.35, .8], ang: [-170, -10] });
        zap(c, 350, { x: c.b.x - 120 * c.s, y: c.foot + 4 }, { x: c.b.x + 120 * c.s, y: c.foot + 8 }, 800, 1, { still: true, c1: LAVA, c2: GOLD, h: 22 }); boom(c, 340, footB(c), 1.2, { flat: true, shape: 'ember', up: true }); return 340; },
    firework: c => { A.spin(c); const cols: RGB[][] = [[GOLD, LAVA], [PINK, VIOLET], [CYAN, [90, 160, 255]]];
        for (let i = 0; i < 3; i++) { const q = { x: c.b.x + (i - 1) * 60 * c.s, y: c.b.y - (30 + (i % 2) * 50) * c.s }; Z(c, 'whoosh', 160 + i * 150, .6, 1.2 + i * .15); orb(c, 160 + i * 150, c.a, q, 340, 10 * c.s, { bow: (i - 1) * 40, c1: cols[i][0], c2: cols[i][1] });
            S(c, 'flare', 500 + i * 150, { x: q.x, y: q.y, w: 110 * c.s, h: 110 * c.s, ms: 360, c1: cols[i][0], c2: cols[i][1], p: [.6, 1, 0, 0] }); S(c, 'shock', 500 + i * 150, { x: q.x, y: q.y, w: 110 * c.s, h: 110 * c.s, ms: 520, c1: cols[i][0], c2: cols[i][1], p: [.8, 2, 0, 0] }); Z(c, 'pop', 500 + i * 150, 1, 1 - i * .1);
            T(c, 500 + i * 150, () => { for (let k = 0; k < 28; k++) { const an2 = k / 28 * 360; emit({ x: q.x, y: q.y, n: 1, c: [cols[i][k % 2], WHITE], speed: [300, 420], ang: [an2, an2], life: [.6, 1], size: [2.5, 4.5], g: 300, drag: .94, kind: 1 }); } });
            bits(c, 500 + i * 150, q, 'star', 8, { col: [cols[i][0], WHITE], g: 240 }); } return 650; },

    /* ── 水 ── */
    bubble: c => { A.hop(c); Z(c, 'water-cast', 120, .7); for (let i = 0; i < 6; i++) { const q = { x: c.b.x + R(-26, 26) * c.s, y: c.b.y + R(-30, 30) * c.s }; toss(c, 160 + i * 60, c.a, q, 460, 'bubble', (9 + (i % 3) * 5) * c.s, { bow: (i % 2 ? 1 : -1) * R(20, 70), ease: 1.2, col: c.c[i % 2], spin: 0 }); S(c, 'shock', 620 + i * 60, { x: q.x, y: q.y, w: 34 * c.s, h: 34 * c.s, ms: 300, c1: c.c[0], p: [.8, 1, 0, 0] }); Z(c, 'pop', 620 + i * 60, .5, 1.3 + i * .08); bits(c, 620 + i * 60, q, 'drop', 4, { face: true, speed: [120, 300] }); } return 640; },
    tidal: c => { A.rear(c); Z(c, 'water-cast', 200); Z(c, 'whoosh-l', 300, .8, .7); S(c, 'wave', 250, { x: c.b.x - c.side * 70 * c.s, y: c.foot - 78 * c.s, w: c.side * 190 * c.s, h: 92 * c.s, ms: 950, c1: c.c[1], c2: c.c[2], p: [1, 0, 0, 0] });
        for (let k = 0; k < 6; k++) bits(c, 560 + k * 50, { x: c.b.x + c.side * (k - 3) * 20, y: c.b.y - 20 * c.s }, 'drop', 6, { face: true, ang: [-150, -30], speed: [200, 560], g: 1100 }); Z(c, 'splash', 700);
        S(c, 'shock', 740, { x: c.b.x, y: c.foot, w: 170 * c.s, h: 50 * c.s, ms: 520, c1: c.c[0], p: [1, 1, 0, 0] }); return 720; },
    geyser: c => { A.stomp(c); Z(c, 'stomp', 320, .7); circle(c, 80, footB(c), 80 * c.s, 900, 6); Z(c, 'water-cast', 400);
        S(c, 'flame', 420, { x: c.b.x, y: c.foot - 200 * c.s, w: 56 * c.s, h: 210 * c.s, ms: 900, c1: c.c[0], c2: c.c[1], p: [.5, 1, 0, 0] }); S(c, 'flame', 440, { x: c.b.x, y: c.foot - 170 * c.s, w: 30 * c.s, h: 180 * c.s, ms: 800, c1: WHITE, c2: c.c[0], p: [0, 1, 0, 0] });
        for (let k = 0; k < 9; k++) bits(c, 440 + k * 60, { x: c.b.x, y: c.foot - 120 * c.s }, 'drop', 5, { face: true, ang: [-140, -40], speed: [200, 620], g: 1300, spread: 20 }); Z(c, 'splash', 520);
        S(c, 'shock', 440, { x: c.b.x, y: c.foot, w: 130 * c.s, h: 40 * c.s, ms: 500, c1: c.c[0], p: [1, 1, 0, 0] }); return 460; },
    whirlpool: c => { A.spin(c, 0, 700); Z(c, 'water-cast', 180); S(c, 'vortex', 200, { x: c.b.x, y: c.b.y + c.b.h * .1, w: 130 * c.s, h: 100 * c.s, ms: 1150, c1: c.c[0], c2: c.c[1], p: [3, 0, 1, .35] }); wobble(c, 300, 800, 9);
        for (let k = 0; k < 10; k++) bits(c, 300 + k * 70, { x: c.b.x + Math.cos(k) * 80 * c.s, y: c.b.y + Math.sin(k) * 50 * c.s }, 'drop', 3, { face: true, speed: [80, 240], g: 200 }); Z(c, 'splash', 760); boom(c, 760, c.b, 1.1, { shape: 'drop' }); return 720; },
    jet: c => { A.swell(c); Z(c, 'whoosh-l', 400, .8, 1.3); Z(c, 'water-cast', 420); ray(c, 430, 520, .34, 40 * c.s, { c1: c.c[0], c2: c.c[1] }); ray(c, 430, 480, .12, 40 * c.s, { c1: WHITE, c2: c.c[0] });
        for (let k = 0; k < 6; k++) bits(c, 560 + k * 40, c.b, 'drop', 6, { face: true, ang: [c.ang + 110, c.ang + 250], speed: [200, 600], g: 900 }); S(c, 'shock', 560, { x: c.b.x, y: c.b.y, w: 90 * c.s, h: 90 * c.s, ms: 380, c1: c.c[0], p: [1, 1, 0, 0] }); return 560; },
    rainLance: c => { A.rise(c); c.dim('rgba(4,12,34,1)', 1200, .42); Z(c, 'wind', 100, .6); for (let i = 0; i < 9; i++) { const q = { x: c.b.x + R(-60, 60) * c.s, y: c.foot + R(-20, 6) }; toss(c, 320 + i * 45, { x: q.x - c.side * 120, y: q.y - 420 }, q, 240, 'needle', 22 * c.s, { face: true, ease: 1.3, col: c.c[i % 2] }); S(c, 'shock', 560 + i * 45, { x: q.x, y: q.y, w: 36 * c.s, h: 12 * c.s, ms: 320, c1: c.c[0], p: [.8, 1, 0, 0] }); bits(c, 560 + i * 45, q, 'drop', 3, { face: true, ang: [-140, -40], speed: [120, 320], g: 900 }); } Z(c, 'splash', 560, .8); return 600; },

    /* ── 草 ── */
    leafStorm: c => { A.spin(c); Z(c, 'grass-cast', 100); for (let i = 0; i < 5; i++) orb(c, 140 + i * 60, c.a, c.b, 420, 9 * c.s, { bow: (i % 2 ? 1 : -1) * (40 + i * 18), shape: 'leaf', turb: .4 });
        S(c, 'twister', 520, { x: c.b.x, y: c.foot - 90 * c.s, w: 70 * c.s, h: 100 * c.s, ms: 700, c1: c.c[0], c2: c.c[1], p: [0, .4, 0, 0] }); bits(c, 560, c.b, 'leaf', 26, { speed: [160, 520], g: 80, life: [.6, 1.3] }); Z(c, 'slash', 560, .8); return 580; },
    vineWhip: c => { A.lunge(c); Z(c, 'slash', 240, 1, .85); Z(c, 'slash', 370, 1, 1.05); S(c, 'slash', 250, { x: c.b.x, y: c.b.y, w: 105 * c.s, h: 105 * c.s, rot: c.side > 0 ? -40 : 140, ms: 300, c1: c.c[0], c2: c.c[2], p: [.9, 0, 0, 0] }); S(c, 'slash', 380, { x: c.b.x, y: c.b.y, w: 105 * c.s, h: 105 * c.s, rot: c.side > 0 ? 150 : -30, ms: 300, c1: c.c[0], c2: c.c[2], p: [.9, 0, 0, 0] });
        bits(c, 300, c.b, 'leaf', 12); bits(c, 420, c.b, 'leaf', 12); return 340; },
    rootSpike: c => { A.stomp(c); Z(c, 'stomp', 320); zap(c, 320, footA(c), footB(c), 520, 1, { still: true, c1: c.c[1], c2: [120, 90, 50], h: 18 }); Z(c, 'rumble', 330, .8);
        S(c, 'crystal', 560, { x: c.b.x, y: c.foot - 20 * c.s, w: 120 * c.s, h: 150 * c.s, ms: 800, c1: c.c[1], c2: [110, 80, 44], p: [9, 1, 0, 0], seed: 3.3 }); bits(c, 580, footB(c), 'rock', 8, { col: [[130, 100, 64], [90, 70, 44]], ang: [-150, -30] }); bits(c, 600, c.b, 'leaf', 14, { ang: [-160, -20] }); Z(c, 'grass-cast', 560); return 600; },
    petalDance: c => { A.spin(c, 0, 760); Z(c, 'chime', 80, .6); S(c, 'vortex', 160, { x: c.b.x, y: c.b.y, w: 120 * c.s, h: 120 * c.s, ms: 1000, c1: PINK, c2: c.c[1], p: [5, 0, .6, 0] });
        for (let k = 0; k < 12; k++) bits(c, 160 + k * 60, { x: c.b.x + Math.cos(k * 1.1) * 90 * c.s, y: c.b.y + Math.sin(k * 1.1) * 90 * c.s }, 'petal', 4, { col: [PINK, [255, 210, 230], c.c[0]], speed: [60, 220], g: 60, life: [.7, 1.4] });
        for (let i = 0; i < 3; i++) { S(c, 'slash', 420 + i * 110, { x: c.b.x, y: c.b.y, w: 80 * c.s, h: 80 * c.s, rot: i * 120 + 20, ms: 240, c1: [255, 220, 235], c2: PINK, p: [.7, 0, 0, 0] }); Z(c, 'slash', 420 + i * 110, .6, 1.3); } return 560; },
    seedBarrage: c => { A.rear(c); for (let i = 0; i < 5; i++) { const q = { x: c.b.x + R(-18, 18) * c.s, y: c.b.y + R(-22, 22) * c.s }; toss(c, 280 + i * 70, c.a, q, 190, 'rock', 8 * c.s, { col: [150, 110, 60], ease: 1 }); Z(c, 'whoosh', 280 + i * 70, .4, 1.6); S(c, 'flare', 470 + i * 70, { x: q.x, y: q.y, w: 50 * c.s, h: 50 * c.s, ms: 200, c1: c.c[0], c2: c.c[1], p: [.4, 0, 0, 0] }); bits(c, 470 + i * 70, q, 'leaf', 3); Z(c, 'pop', 470 + i * 70, .6, .8); } return 540; },
    solar: c => { A.rise(c, 0, 900); Z(c, 'charge', 0, 1, .8); S(c, 'rays', 0, { x: c.a.x, y: c.a.y, w: 170 * c.s, h: 170 * c.s, ms: 620, c1: GOLD, p: [50, -1, 2.5, .05] }); S(c, 'orb', 100, { x: c.a.x, y: c.a.y - c.a.h * .3, w: 14 * c.s, h: 14 * c.s, ms: 560, c1: GOLD, c2: c.c[1], grow: 3, p: [1, 0, 0, 0] });
        Z(c, 'spirit-cast', 640); ray(c, 640, 640, .8, 70 * c.s, { c1: GOLD, c2: c.c[1], p: { x: c.a.x, y: c.a.y - c.a.h * .3 } }); ray(c, 640, 560, .3, 70 * c.s, { c1: WHITE, c2: GOLD, p: { x: c.a.x, y: c.a.y - c.a.h * .3 } }); c.flash('#FFF6C8', 200);
        boom(c, 800, c.b, 1.4, { c1: GOLD, shape: 'leaf' }); return 800; },

    /* ── 雷 ── */
    spark: c => { A.shiver(c); for (let i = 0; i < 3; i++) { zap(c, 200 + i * 85, c.a, c.b, 190, .8 + i * .2); Z(c, 'zap', 200 + i * 85, .7, 1.2 - i * .1); } glow(c, 330, c.b, 26, { kind: 1, speed: [300, 800], size: [2, 4], life: [.15, .4] }); return 330; },
    boltDrop: c => { A.rear(c); c.dim('rgba(6,8,30,1)', 900, .58); S(c, 'beam', 120, { x: c.b.x, y: c.b.y / 2, w: c.b.y / 2 + 10, h: 10, rot: 90, ms: 300, c1: c.c[1], c2: c.c[1], p: [.3, 0, 0, 0] });
        zap(c, 430, { x: c.b.x + R(-40, 40), y: -20 }, c.b, 380, 1.5, { h: 70 }); zap(c, 470, { x: c.b.x + R(-90, 90), y: -20 }, c.b, 300, .9, { h: 90, c1: c.c[0] }); Z(c, 'thunder-cast', 430);
        T(c, 450, () => c.flash('#FFFBE0', 180)); S(c, 'shock', 450, { x: c.b.x, y: c.foot, w: 170 * c.s, h: 52 * c.s, ms: 460, c1: c.c[1], p: [1, 1.5, 0, 0] }); glow(c, 450, c.b, 44, { kind: 1, speed: [300, 900], size: [2, 4.5], life: [.15, .45] });
        for (let k = 0; k < 4; k++) T(c, 480 + k * 60, () => { const q = R(0, 6.28); glBolt(c.b.x, c.b.y, c.b.x + Math.cos(q) * 90 * c.s, c.b.y + Math.sin(q) * 70 * c.s, c.c[0], 120, 2); }); return 450; },
    chain: c => { A.spin(c, 0, 360); zap(c, 220, c.a, c.b, 260, 1.2); Z(c, 'zap', 220); Z(c, 'thunder-cast', 300, .7); for (let i = 0; i < 4; i++) { const q = { x: c.b.x + Math.cos(i * 1.7 + 1) * 150 * c.s, y: c.b.y + Math.sin(i * 1.7 + 1) * 100 * c.s }; zap(c, 330 + i * 60, c.b, q, 200, .7, { h: 30 }); S(c, 'flare', 330 + i * 60 + 150, { x: q.x, y: q.y, w: 40 * c.s, h: 40 * c.s, ms: 200, c1: c.c[0], c2: c.c[1], p: [.4, 0, 0, 0] }); } glow(c, 320, c.b, 30, { kind: 1, speed: [300, 800], size: [2, 4], life: [.15, .4] }); return 320; },
    thunderDrum: c => { for (let i = 0; i < 3; i++) { A.hop(c, i * 170); S(c, 'shock', 120 + i * 170, { x: c.a.x, y: c.a.y, w: (120 + i * 40) * c.s, h: (120 + i * 40) * c.s, ms: 420, c1: c.c[1], p: [1.3, 2, 0, 0] }); Z(c, 'stomp', 120 + i * 170, .9, 1 - i * .12); }
        c.dim('rgba(6,8,30,1)', 1300, .5); for (let i = 0; i < 3; i++) { const q = { x: c.b.x + (i - 1) * 46 * c.s, y: c.foot }; zap(c, 600 + i * 110, { x: q.x + R(-50, 50), y: -20 }, q, 320, 1.3, { h: 60 }); S(c, 'shock', 620 + i * 110, { x: q.x, y: q.y, w: 110 * c.s, h: 34 * c.s, ms: 400, c1: c.c[1], p: [1, 1.5, 0, 0] }); T(c, 620 + i * 110, () => c.flash('#FFFBE0', 110)); } Z(c, 'thunder-cast', 600); Z(c, 'thunder-cast', 800, .8, .85); return 630; },
    railgun: c => { A.rise(c, 0, 800); Z(c, 'charge', 0); S(c, 'rays', 0, { x: c.a.x, y: c.a.y, w: 150 * c.s, h: 150 * c.s, ms: 520, c1: c.c[1], p: [44, -1, 3, .05] }); for (let k = 0; k < 5; k++) T(c, 80 + k * 80, () => { const q = R(0, 6.28); glBolt(c.a.x + Math.cos(q) * 70, c.a.y + Math.sin(q) * 70, c.a.x, c.a.y, c.c[1], 110, 2); });
        ray(c, 540, 340, .22, 50 * c.s, { c1: WHITE, c2: c.c[1] }); zap(c, 540, c.a, c.b, 300, 1.3, { h: 30 }); Z(c, 'zap', 540, 1, .7); Z(c, 'thunder-cast', 560); c.flash('#FFFBE0', 120);
        S(c, 'flare', 540, { x: c.a.x, y: c.a.y, w: 90 * c.s, h: 90 * c.s, ms: 260, c1: c.c[0], c2: c.c[1], p: [.5, 1, 0, 0] }); boom(c, 620, c.b, 1.4); return 620; },

    /* ── 闇 ── */
    shadowClaw: c => { A.blink(c); Z(c, 'vanish', 0, .5); fog(c, 0, c.a, 60 * c.s, 60 * c.s, 500, NIGHT, [10, 4, 24], .7); Z(c, 'slash', 360, 1, .8); S(c, 'claw', 370, { x: c.b.x, y: c.b.y, w: c.side * 92 * c.s, h: 80 * c.s, rot: 35 * c.side, ms: 340, c1: c.c[0], c2: c.c[1], p: [1, 1, 0, 0] });
        fog(c, 380, c.b, 90 * c.s, 90 * c.s, 700, NIGHT, [10, 4, 24], .55); glow(c, 400, c.b, 20, { kind: 1, speed: [300, 800], size: [2, 4], life: [.15, .4] }); return 400; },
    eclipse: c => { A.rise(c, 0, 1000); c.dim('rgba(6,2,18,1)', 1500, .7); const p = { x: c.b.x, y: c.b.y - 170 * c.s }; Z(c, 'dark-cast', 80);
        S(c, 'orb', 100, { x: p.x, y: p.y, w: 44 * c.s, h: 44 * c.s, ms: 1000, c1: c.c[0], c2: c.c[1], grow: 1.5, p: [1.6, 1, 0, 0] }); S(c, 'rays', 100, { x: p.x, y: p.y, w: 200 * c.s, h: 200 * c.s, ms: 700, c1: c.c[0], p: [50, -1, 2, .2] });
        ray(c, 800, 520, .7, 60 * c.s, { p, q: footB(c), c1: c.c[0], c2: c.c[1], dark: 1 }); Z(c, 'whoosh-l', 780, 1, .6); S(c, 'vortex', 860, { x: c.b.x, y: c.foot, w: 130 * c.s, h: 44 * c.s, ms: 700, c1: c.c[0], c2: c.c[1], p: [4, 1, 1, .5] }); boom(c, 860, c.b, 1.3); return 860; },
    shadowSneak: c => { A.blink(c); Z(c, 'vanish', 0, .5); for (let i = 0; i < 2; i++) { S(c, 'slash', 370 + i * 110, { x: c.b.x, y: c.b.y, w: 105 * c.s, h: 105 * c.s, rot: i ? 140 : -40, ms: 280, c1: c.c[0], c2: c.c[1], p: [.9, 1, 0, 0] }); Z(c, 'slash', 370 + i * 110, 1, .8 + i * .15); } fog(c, 400, c.b, 80 * c.s, 80 * c.s, 600, NIGHT, [10, 4, 24], .5); return 430; },
    voidHole: c => { A.rear(c); c.dim('rgba(4,0,12,1)', 1500, .6); Z(c, 'dark-cast', 150); S(c, 'vortex', 200, { x: c.b.x, y: c.b.y, w: 150 * c.s, h: 150 * c.s, ms: 1150, c1: c.c[0], c2: c.c[1], p: [4, 1, 1.4, .3] }); wobble(c, 300, 700, 8);
        T(c, 260, () => { for (let i = 0; i < 70; i++) { const q = R(0, 6.28), d = R(160, 300) * c.s; emit({ x: c.b.x + Math.cos(q) * d, y: c.b.y + Math.sin(q) * d, n: 1, c: [c.c[0], c.c[1], WHITE], speed: [d * 1.6, d * 2], ang: [q * 57.3 + 180, q * 57.3 + 180], life: [.45, .6], size: [2.5, 5], kind: 1, drag: .99 }); } });
        S(c, 'flare', 980, { x: c.b.x, y: c.b.y, w: 190 * c.s, h: 190 * c.s, ms: 380, c1: c.c[0], c2: c.c[1], p: [.6, 1, 0, 0] }); boom(c, 980, c.b, 1.6); return 980; },
    nightWing: c => { A.rear(c); for (let i = 0; i < 3; i++) { S(c, 'slash', 280 + i * 90, { x: c.a.x, y: c.a.y + (i - 1) * 16, w: 46 * c.s, h: 62 * c.s, ms: 260, to: { x: c.b.x, y: c.b.y + (i - 1) * 22 * c.s }, ease: 1.4, aim: true, c1: c.c[0], c2: c.c[1], p: [1.2, 1, 0, 0] }); Z(c, 'slash', 280 + i * 90, .8, .9 + i * .1); glow(c, 540 + i * 90, c.b, 10, { kind: 1, speed: [200, 600], size: [2, 4], life: [.15, .35] }); } bits(c, 300, c.a, 'feather', 8, { col: [c.c[1], c.c[2]] }); return 540; },
    moonBite: c => { A.rise(c); c.dim('rgba(6,2,18,1)', 1200, .6); S(c, 'slash', 100, { x: c.b.x, y: c.b.y - 130 * c.s, w: 60 * c.s, h: 60 * c.s, rot: 200, ms: 700, c1: [255, 244, 200], c2: GOLD, p: [1.4, 0, 0, 0] }); Z(c, 'chime', 100, .6, .6);
        S(c, 'claw', 560, { x: c.b.x, y: c.b.y - 34 * c.s, w: 80 * c.s, h: 70 * c.s, rot: 90, ms: 300, c1: c.c[0], c2: c.c[1], p: [1.1, 1, 0, 0] }); S(c, 'claw', 560, { x: c.b.x, y: c.b.y + 34 * c.s, w: 80 * c.s, h: 70 * c.s, rot: -90, ms: 300, c1: c.c[0], c2: c.c[1], p: [1.1, 1, 0, 0] }); Z(c, 'slash', 560, 1, .7); Z(c, 'dark-cast', 560, .7); boom(c, 660, c.b, 1.2); return 660; },

    /* ── 氷 ── */
    icicleRain: c => { A.hop(c); Z(c, 'ice-cast', 150, .8); for (let i = 0; i < 6; i++) { const q = { x: c.b.x + (i - 2.5) * 26 * c.s, y: c.foot - R(0, 30) }; toss(c, 240 + i * 55, { x: q.x - c.side * 70, y: q.y - 380 }, q, 260, 'needle', 26 * c.s, { face: true, ease: 1.6, col: c.c[i % 2] }); S(c, 'crystal', 500 + i * 55, { x: q.x, y: q.y - 14 * c.s, w: 30 * c.s, h: 40 * c.s, ms: 600, c1: c.c[0], c2: c.c[1], p: [5, 1, 0, 0] }); bits(c, 500 + i * 55, q, 'shard', 4, { col: [WHITE, c.c[1]], ang: [-160, -20] }); Z(c, 'shatter', 500 + i * 55, .45, 1.3 + i * .06); } return 560; },
    frostBreath: c => { A.swell(c); Z(c, 'wind', 380); ray(c, 420, 820, .62, 64 * c.s, { c1: [235, 250, 255], c2: c.c[1] }); for (let k = 0; k < 12; k++) { const t = k / 12; bits(c, 440 + k * 40, { x: c.a.x + c.dx * t, y: c.a.y + c.dy * t }, 'snow', 3, { col: [WHITE, c.c[0]], speed: [80, 260], g: 40, ang: [c.ang - 50, c.ang + 50], size: [4, 8] }); }
        S(c, 'crystal', 620, { x: c.b.x, y: c.b.y, w: 96 * c.s, h: 96 * c.s, ms: 900, c1: c.c[0], c2: c.c[1], p: [9, 0, 0, 0] }); Z(c, 'ice-cast', 620); fog(c, 600, c.b, 110 * c.s, 90 * c.s, 1100, [220, 240, 255], [150, 200, 240], .35, .25); return 640; },
    crystalBloom: c => { A.stomp(c); Z(c, 'stomp', 320, .6); circle(c, 80, footB(c), 96 * c.s, 1000, 6); Z(c, 'ice-cast', 440); S(c, 'crystal', 440, { x: c.b.x, y: c.b.y, w: 140 * c.s, h: 140 * c.s, ms: 950, c1: c.c[0], c2: c.c[1], p: [11, 0, 0, 0] }); S(c, 'crystal', 500, { x: c.b.x, y: c.b.y, w: 80 * c.s, h: 80 * c.s, ms: 850, c1: WHITE, c2: c.c[0], p: [7, 0, 0, 0], seed: 9 });
        bits(c, 460, c.b, 'star', 8, { col: [WHITE, c.c[0]], g: 0, speed: [30, 120], size: [5, 10] }); Z(c, 'shatter', 1120); bits(c, 1120, c.b, 'shard', 30, { col: [WHITE, c.c[0], c.c[1]], speed: [260, 760], g: 700 }); S(c, 'shock', 1120, { x: c.b.x, y: c.b.y, w: 170 * c.s, h: 170 * c.s, ms: 420, c1: WHITE, p: [.7, 2, 0, 0] }); return 480; },
    aurora: c => { A.rise(c, 0, 1100); c.dim('rgba(2,6,26,1)', 1700, .62); Z(c, 'chime', 60, .8, .7); const y = Math.max(70, c.b.y - 190 * c.s); S(c, 'aurora', 80, { x: c.W / 2, y, w: c.W * .55, h: 120 * c.s, ms: 1500, c1: [120, 255, 190], c2: VIOLET });
        S(c, 'beam', 740, { x: c.b.x, y: (y + c.foot) / 2, w: (c.foot - y) / 2 + 6, h: 66 * c.s, rot: 90, ms: 640, c1: [150, 255, 210], c2: VIOLET, p: [.75, 0, 0, 0] }); Z(c, 'ice-cast', 740); Z(c, 'spirit-cast', 760, .7);
        bits(c, 760, { x: c.b.x, y: c.b.y - 60 }, 'snow', 24, { col: [WHITE, [150, 255, 210]], g: 90, speed: [30, 160], spread: 60 * c.s, life: [.9, 1.6] }); S(c, 'crystal', 840, { x: c.b.x, y: c.foot - 16 * c.s, w: 110 * c.s, h: 90 * c.s, ms: 800, c1: [190, 255, 235], c2: c.c[1], p: [9, 1, 0, 0] }); boom(c, 820, footB(c), 1.3, { flat: true, c1: [150, 255, 210] }); return 820; },
    blizzard: c => { A.swell(c); Z(c, 'wind', 300, 1, .8); c.dim('rgba(200,225,255,1)', 1300, .22); fog(c, 380, mid(c), c.len * .6, 110 * c.s, 1100, [235, 245, 255], [170, 210, 245], .4, .3);
        T(c, 400, () => { for (let i = 0; i < 70; i++) window.setTimeout(() => { const o = R(-110, 110) * c.s; emit({ x: c.a.x - c.uy * o, y: c.a.y + c.ux * o, n: 1, c: [WHITE, c.c[0]], speed: [700, 1300], ang: [c.ang - 6, c.ang + 6], life: [.3, .55], size: [2, 4.5], kind: 1, drag: .99 }); if (i % 3 === 0) emit({ x: c.a.x - c.uy * o, y: c.a.y + c.ux * o, n: 1, c: [WHITE], shape: 'snow', speed: [400, 800], ang: [c.ang - 10, c.ang + 10], life: [.5, .9], size: [5, 10], drag: .98 }); }, i * 9); });
        S(c, 'crystal', 700, { x: c.b.x, y: c.b.y, w: 90 * c.s, h: 90 * c.s, ms: 800, c1: c.c[0], c2: c.c[1], p: [8, 0, 0, 0] }); Z(c, 'ice-cast', 700); return 700; },

    /* ── 地 ── */
    rockThrow: c => { A.rear(c); for (let i = 0; i < 3; i++) { const q = { x: c.b.x + (i - 1) * 20 * c.s, y: c.b.y + (i - 1) * 10 }; toss(c, 280 + i * 110, c.a, q, 360, 'rock', (15 + i * 3) * c.s, { bow: -c.side * (90 + i * 20), col: [[160, 130, 96], [130, 104, 74], [176, 150, 110]][i] as RGB }); Z(c, 'whoosh', 280 + i * 110, .6, .8); boom(c, 640 + i * 110, q, .7, { shape: 'rock', n: 6 }); Z(c, 'earth-hit', 640 + i * 110, .6, 1.2); } return 640; },
    quake: c => { A.stomp(c); Z(c, 'stomp', 320); Z(c, 'rumble', 330); S(c, 'shock', 320, { x: c.a.x, y: c.afoot, w: 130 * c.s, h: 40 * c.s, ms: 420, p: [1.2, 1, 0, 0] });
        zap(c, 360, { x: c.b.x - 170 * c.s, y: c.foot + 4 }, { x: c.b.x + 170 * c.s, y: c.foot + 10 }, 1100, 1.3, { still: true, c1: c.tier >= 3 ? LAVA : c.c[1], c2: c.tier >= 3 ? GOLD : c.c[0], h: 30 }); try { c.to.animate([0, -7, 7, -6, 6, -4, 3, 0].map(y => ({ translate: `0 ${y}px` })), { duration: 600, delay: c.t0 + 380 }); } catch { /* */ }
        for (let k = 0; k < 6; k++) bits(c, 420 + k * 55, { x: c.b.x + R(-120, 120) * c.s, y: c.foot }, 'rock', 5, { col: [[160, 130, 96], [120, 94, 64]], ang: [-115, -65], speed: [300, 760], g: 1700, size: [6 * c.s, 14 * c.s] });
        fog(c, 420, footB(c), 170 * c.s, 60 * c.s, 1200, DUST, [120, 96, 66], .6); S(c, 'shock', 440, { x: c.b.x, y: c.foot, w: 210 * c.s, h: 60 * c.s, ms: 560, c1: c.c[1], p: [1.2, 1, 0, 0] }); return 440; },
    stoneSpike: c => { A.lunge(c); zap(c, 120, footA(c), footB(c), 420, .9, { still: true, c1: c.c[1], c2: c.c[0], h: 16 }); Z(c, 'rumble', 120, .7); S(c, 'crystal', 440, { x: c.b.x, y: c.foot - 20 * c.s, w: 110 * c.s, h: 170 * c.s, ms: 760, c1: c.c[0], c2: c.c[2], p: [7, 1, 0, 0], seed: 1.7 }); Z(c, 'earth-hit', 450);
        bits(c, 460, footB(c), 'rock', 12, { col: [[160, 130, 96], [120, 94, 64]], ang: [-150, -30], speed: [200, 600], g: 1500 }); fog(c, 460, footB(c), 110 * c.s, 46 * c.s, 900, DUST, [120, 96, 66], .5); return 470; },
    wallSlam: c => { A.rear(c); Z(c, 'whoosh', 250, .7, .7); for (let i = 0; i < 6; i++) { const q = { x: c.b.x + ((i % 3) - 1) * 30 * c.s, y: c.foot - 14 * c.s - Math.floor(i / 3) * 30 * c.s }; toss(c, 260 + i * 60, { x: q.x, y: -40 }, q, 280, 'card', 15 * c.s, { ease: 2, spin: 2, col: c.c[i % 2 + 1] }); Z(c, 'earth-hit', 540 + i * 60, .5, 1 + (i % 3) * .1); S(c, 'shock', 540 + i * 60, { x: q.x, y: q.y, w: 44 * c.s, h: 16 * c.s, ms: 280, c1: c.c[0], p: [.9, 1, 0, 0] }); }
        bits(c, 900, c.b, 'card', 14, { col: [c.c[1], c.c[2]], size: [5 * c.s, 9 * c.s], speed: [200, 600] }); fog(c, 560, footB(c), 110 * c.s, 46 * c.s, 1000, DUST, [150, 90, 70], .5); return 600; },

    /* ── 風 ── */
    gust: c => { A.rear(c); Z(c, 'wind', 220, .8, 1.2); for (let i = 0; i < 3; i++) { S(c, 'slash', 280 + i * 90, { x: c.a.x, y: c.a.y + (i - 1) * 18, w: 50 * c.s, h: 70 * c.s, ms: 280, to: { x: c.b.x, y: c.b.y + (i - 1) * 26 * c.s }, ease: 1.3, aim: true, c1: WHITE, c2: c.c[1], p: [1.1, 0, 0, 0] }); Z(c, 'slash', 280 + i * 90, .6, 1.2 + i * .1); }
        T(c, 280, () => { for (let i = 0; i < 26; i++) window.setTimeout(() => emit({ x: c.a.x + R(-20, 20), y: c.a.y + R(-60, 60) * c.s, n: 1, c: [WHITE, c.c[0]], speed: [800, 1300], ang: [c.ang - 5, c.ang + 5], life: [.25, .4], size: [2, 4], kind: 1, drag: .99 }), i * 10); }); bits(c, 560, c.b, c.shape, 8); return 560; },
    tornado: c => { A.spin(c, 0, 900); Z(c, 'wind', 150); S(c, 'twister', 200, { x: c.b.x, y: c.foot - 170 * c.s, w: 90 * c.s, h: 180 * c.s, ms: 1250, c1: WHITE, c2: c.c[1], p: [0, 1, 0, 0] }); wobble(c, 320, 900, 11);
        for (let k = 0; k < 12; k++) bits(c, 260 + k * 70, { x: c.b.x + Math.cos(k) * 40 * c.s, y: c.foot - k * 12 * c.s }, c.shape, 3, { speed: [200, 500], g: -200, ang: [200 + k * 30, 260 + k * 30], life: [.5, 1] });
        S(c, 'shock', 260, { x: c.b.x, y: c.foot, w: 140 * c.s, h: 44 * c.s, ms: 600, c1: c.c[0], p: [1, 1, 0, 0] }); boom(c, 700, c.b, 1, { shape: c.shape }); return 640; },
    dive: c => { A.dive(c); Z(c, 'whoosh', 100); Z(c, 'whoosh-l', 360, 1, 1.2); bits(c, 120, c.a, 'feather', 8, { col: [c.c[0], c.c[1]], g: 200 }); S(c, 'beam', 330, { x: c.b.x, y: c.b.y / 2, w: c.b.y / 2 + 10, h: 26 * c.s, rot: 90, ms: 260, c1: WHITE, c2: c.c[1], p: [.4, 0, 0, 0] });
        boom(c, 500, c.b, 1.3, { shape: 'feather' }); S(c, 'shock', 500, { x: c.b.x, y: c.foot, w: 150 * c.s, h: 46 * c.s, ms: 480, c1: c.c[0], p: [1, 1, 0, 0] }); return 500; },
    featherDarts: c => { A.spin(c, 0, 360); for (let i = 0; i < 7; i++) { const q = { x: c.b.x + R(-24, 24) * c.s, y: c.b.y + R(-30, 30) * c.s }; toss(c, 220 + i * 45, c.a, q, 200, 'feather', 14 * c.s, { face: true, ease: 1, bow: (i - 3) * 14, col: c.c[i % 2] }); Z(c, 'whoosh', 220 + i * 45, .35, 1.7); S(c, 'flare', 420 + i * 45, { x: q.x, y: q.y, w: 44 * c.s, h: 44 * c.s, ms: 180, c1: WHITE, c2: c.c[1], p: [.4, 0, 0, 0] }); } bits(c, 520, c.b, 'feather', 10, { col: [c.c[0], c.c[1]], g: 200 }); return 500; },
    airCross: c => { A.lunge(c); for (let i = 0; i < 2; i++) { S(c, 'slash', 240 + i * 100, { x: c.b.x, y: c.b.y, w: 125 * c.s, h: 125 * c.s, rot: i ? 135 : -45, ms: 300, c1: WHITE, c2: c.c[1], p: [1, 0, 0, 0] }); S(c, 'slash', 240 + i * 100, { x: c.b.x, y: c.b.y, w: 125 * c.s, h: 125 * c.s, rot: i ? -45 : 135, ms: 300, c1: WHITE, c2: c.c[1], p: [1, 0, 0, 0] }); Z(c, 'slash', 240 + i * 100, 1, 1.1 + i * .15); }
        S(c, 'shock', 420, { x: c.b.x, y: c.b.y, w: 150 * c.s, h: 150 * c.s, ms: 420, c1: c.c[0], p: [.7, 2, 0, 0] }); Z(c, 'wind', 400, .6, 1.4); return 380; },
    fluffBomb: c => { A.hop(c); for (let i = 0; i < 4; i++) { const q = { x: c.b.x + R(-34, 34) * c.s, y: c.b.y + R(-34, 34) * c.s }; orb(c, 160 + i * 80, c.a, q, 520, 15 * c.s, { bow: (i % 2 ? 1 : -1) * R(50, 100), c1: WHITE, c2: c.c[1], turb: 2 }); fog(c, 680 + i * 80, q, 50 * c.s, 50 * c.s, 600, WHITE, c.c[0], .5, .4); Z(c, 'pop', 680 + i * 80, .8, .7 + i * .1); bits(c, 680 + i * 80, q, 'star', 4, { col: [WHITE, GOLD], g: 60 }); } return 700; },

    /* ── 毒 ── */
    sporeCloud: c => { A.shiver(c, 0, 520); Z(c, 'poison-cast', 100, .8); for (let i = 0; i < 16; i++) toss(c, 100 + i * 28, { x: c.a.x + R(-20, 20), y: c.a.y - c.a.h * .3 }, { x: c.b.x + R(-40, 40) * c.s, y: c.b.y + R(-40, 40) * c.s }, 560, 'bubble', R(3, 7) * c.s, { bow: R(-60, 60), ease: .8, col: c.c[i % 3], spin: 0 });
        fog(c, 520, c.b, 130 * c.s, 110 * c.s, 1500, c.c[1], c.c[2], .7, .15); glow(c, 600, c.b, 20, { g: -100, speed: [20, 120], life: [.8, 1.5], size: [4, 9], spread: 50 * c.s }); wobble(c, 640, 700, 4); return 640; },
    venomSpit: c => { A.rear(c); for (let i = 0; i < 3; i++) { const q = { x: c.b.x + (i - 1) * 22 * c.s, y: c.b.y }; orb(c, 280 + i * 80, c.a, q, 420, 15 * c.s, { bow: -c.side * (110 + i * 14), shape: 'drop', turb: 1.6 }); Z(c, 'whoosh', 280 + i * 80, .5, .9); bits(c, 700 + i * 80, q, 'drop', 8, { face: true, speed: [160, 420], g: 900 }); Z(c, 'splash', 700 + i * 80, .5, 1.3); }
        Z(c, 'poison-cast', 700); S(c, 'vortex', 720, { x: c.b.x, y: c.foot, w: 120 * c.s, h: 36 * c.s, ms: 1200, c1: c.c[1], c2: c.c[2], p: [3, 0, .25, .6] }); glow(c, 760, footB(c), 16, { g: -160, speed: [30, 140], life: [.7, 1.3], size: [5, 11], spread: 50 * c.s }); return 700; },
    needleVolley: c => { A.rear(c); for (let i = 0; i < 8; i++) { const q = { x: c.b.x + R(-26, 26) * c.s, y: c.b.y + R(-32, 32) * c.s }; toss(c, 270 + i * 38, c.a, q, 170, 'needle', 15 * c.s, { face: true, ease: 1, col: c.c[i % 2] }); Z(c, 'whoosh', 270 + i * 38, .3, 2); S(c, 'flare', 440 + i * 38, { x: q.x, y: q.y, w: 36 * c.s, h: 36 * c.s, ms: 170, c1: c.c[0], c2: c.c[1], p: [.4, 0, 0, 0] }); } Z(c, 'poison-cast', 460, .6); glow(c, 520, c.b, 14, { g: -120, life: [.6, 1.1], size: [5, 10] }); return 500; },
    acidRain: c => { A.rise(c); c.dim('rgba(20,4,30,1)', 1300, .45); fog(c, 80, { x: c.b.x, y: Math.max(50, c.b.y - 200 * c.s) }, 150 * c.s, 50 * c.s, 1300, c.c[1], c.c[2], .7, .15); Z(c, 'poison-cast', 300);
        for (let i = 0; i < 12; i++) { const q = { x: c.b.x + R(-70, 70) * c.s, y: c.foot + R(-30, 6) }; toss(c, 320 + i * 40, { x: q.x, y: Math.max(50, c.b.y - 200 * c.s) }, q, 260, 'drop', 9 * c.s, { face: true, ease: 1.8, col: c.c[i % 2] }); S(c, 'shock', 580 + i * 40, { x: q.x, y: q.y, w: 30 * c.s, h: 10 * c.s, ms: 300, c1: c.c[0], p: [.8, 1, 0, 0] }); glow(c, 580 + i * 40, q, 3, { g: -140, life: [.5, 1], size: [4, 9] }); } Z(c, 'splash', 580, .6, 1.3); return 620; },
    miasma: c => { A.swell(c); Z(c, 'poison-cast', 380); S(c, 'vortex', 420, { x: c.b.x, y: c.b.y, w: 140 * c.s, h: 140 * c.s, ms: 1250, c1: c.c[1], c2: c.c[2], p: [3, 0, .45, .7] }); fog(c, 420, c.b, 120 * c.s, 120 * c.s, 1300, c.c[1], c.c[2], .55, .1); wobble(c, 500, 800, 5);
        for (let k = 0; k < 8; k++) bits(c, 480 + k * 80, c.b, 'bubble', 3, { g: -160, speed: [20, 120], spread: 60 * c.s, size: [4 * c.s, 9 * c.s], life: [.7, 1.3] }); return 660; },
    prism: c => { A.rise(c, 0, 600); Z(c, 'chime', 60); S(c, 'flare', 100, { x: c.a.x, y: c.a.y, w: 100 * c.s, h: 100 * c.s, ms: 400, c1: WHITE, c2: c.c[1], p: [.6, 1, 0, 0] }); const cols: RGB[] = [[255, 90, 120], [255, 220, 90], [110, 230, 160], [110, 170, 255], [200, 120, 255]];
        for (let i = 0; i < 5; i++) { const q = { x: c.b.x + (i - 2) * 18 * c.s * -c.uy, y: c.b.y + (i - 2) * 18 * c.s * c.ux }; ray(c, 330 + i * 40, 420, .16, 30 * c.s, { q, c1: cols[i], c2: cols[i] }); bits(c, 480 + i * 40, q, 'shard', 4, { col: [cols[i], WHITE] }); } Z(c, 'shatter', 480); Z(c, 'poison-cast', 500, .6); boom(c, 480, c.b, 1.1, { shape: 'shard' }); return 480; },
    clockwork: c => { A.spin(c, 0, 520); circle(c, 60, c.b, 100 * c.s, 1000, 12, { flat: 1, c1: GOLD, c2: c.c[1] }); Z(c, 'chime', 80, .7, 1.5);
        for (let i = 0; i < 4; i++) { toss(c, 200 + i * 80, c.a, c.b, 340, 'gear', (11 + i * 2) * c.s, { bow: (i % 2 ? 1 : -1) * (40 + i * 16), col: i % 2 ? GOLD : c.c[1], spin: 18 }); Z(c, 'slash', 540 + i * 80, .6, 1.5 + i * .1); S(c, 'slash', 540 + i * 80, { x: c.b.x, y: c.b.y, w: 76 * c.s, h: 76 * c.s, rot: i * 90 + 30, ms: 220, c1: GOLD, c2: c.c[1], p: [.6, 0, 0, 0] }); }
        bits(c, 620, c.b, 'gear', 8, { col: [GOLD, c.c[1]], size: [4 * c.s, 8 * c.s] }); return 560; },

    /* ── 霊 ── */
    bellToll: c => { for (let i = 0; i < 3; i++) { A.hop(c, i * 200); Z(c, 'chime', 120 + i * 200, 1, [.5, .63, .75][i]); S(c, 'shock', 120 + i * 200, { x: c.a.x, y: c.a.y, w: (140 + i * 70) * c.s, h: (140 + i * 70) * c.s, ms: 620, c1: c.c[0], c2: c.c[1], p: [.9, 2.5, 0, 0] }); S(c, 'shock', 300 + i * 200, { x: c.b.x, y: c.b.y, w: (60 + i * 26) * c.s, h: (60 + i * 26) * c.s, ms: 420, c1: c.c[1], c2: c.c[2], p: [1.1, 2, 0, 0] }); bits(c, 140 + i * 200, { x: c.a.x, y: c.a.y - c.a.h * .4 }, 'note', 2, { col: [c.c[0], WHITE], g: -120, speed: [60, 160], size: [7 * c.s, 10 * c.s], life: [.8, 1.3] }); }
        wobble(c, 320, 600, 5); Z(c, 'spirit-cast', 520, .7); return 540; },
    wisp: c => { A.rise(c); Z(c, 'spirit-cast', 80, .7); for (let i = 0; i < 4; i++) { const p = { x: c.a.x + Math.cos(i * 1.57) * 50, y: c.a.y - c.a.h * .3 + Math.sin(i * 1.57) * 34 }; S(c, 'flame', 60 + i * 60, { x: p.x, y: p.y - 12, w: 12 * c.s, h: 22 * c.s, ms: 340, c1: c.c[0], c2: c.c[1], p: [0, 0, 0, 0] }); orb(c, 380 + i * 80, p, c.b, 400, 13 * c.s, { bow: (i % 2 ? 1 : -1) * (70 + i * 20), turb: 1.8 }); Z(c, 'whoosh', 380 + i * 80, .4, 1.4);
            S(c, 'flame', 780 + i * 80, { x: c.b.x + (i - 1.5) * 20 * c.s, y: c.b.y - 30 * c.s, w: 24 * c.s, h: 52 * c.s, ms: 460, c1: c.c[0], c2: c.c[1], p: [0, 0, 0, 0] }); } return 780; },
    holyPillar: c => { A.rise(c); circle(c, 60, footB(c), 100 * c.s, 1200, 5, { c1: GOLD, c2: c.c[1] }); Z(c, 'chime', 60, .8); Z(c, 'spirit-cast', 500);
        S(c, 'beam', 500, { x: c.b.x, y: c.foot / 2, w: c.foot / 2 + 10, h: 84 * c.s, rot: 90, ms: 900, c1: [255, 246, 210], c2: c.c[1], p: [.8, 0, 0, 0] }); S(c, 'beam', 520, { x: c.b.x, y: c.foot / 2, w: c.foot / 2 + 10, h: 84 * c.s, rot: 90, ms: 760, c1: WHITE, c2: GOLD, p: [.3, 0, 0, 0] }); T(c, 520, () => c.flash('#FFF6DC', 200));
        for (let k = 0; k < 8; k++) bits(c, 560 + k * 70, footB(c), 'star', 3, { col: [WHITE, GOLD, c.c[0]], g: -360, ang: [-110, -70], speed: [120, 420], spread: 40 * c.s, size: [4 * c.s, 8 * c.s] });
        S(c, 'shock', 540, { x: c.b.x, y: c.foot, w: 160 * c.s, h: 50 * c.s, ms: 600, c1: GOLD, p: [1, 1, 0, 0] }); return 560; },
    mirror: c => { A.rise(c, 0, 600); Z(c, 'chime', 40, .8, 1.3); S(c, 'flare', 80, { x: c.a.x, y: c.a.y, w: 110 * c.s, h: 110 * c.s, ms: 360, c1: WHITE, c2: c.c[1], p: [.7, 1, 0, 0] }); ray(c, 280, 300, .14, 30 * c.s, { c1: WHITE, c2: c.c[0] });
        for (let i = 0; i < 4; i++) { const p = { x: c.b.x + Math.cos(i * 1.6 + .5) * 220 * c.s, y: c.b.y + Math.sin(i * 1.6 + .5) * 160 * c.s }; S(c, 'flare', 380 + i * 60, { x: p.x, y: p.y, w: 50 * c.s, h: 50 * c.s, ms: 260, c1: WHITE, c2: c.c[1], p: [.5, 1, 0, 0] }); ray(c, 420 + i * 60, 300, .16, 30 * c.s, { p, c1: c.c[0], c2: c.c[1] }); Z(c, 'zap', 420 + i * 60, .4, 1.8); }
        Z(c, 'shatter', 600, .7); bits(c, 600, c.b, 'shard', 16, { col: [WHITE, c.c[0], c.c[1]] }); boom(c, 600, c.b, 1.1); return 600; },
    starfall: c => { A.rise(c); c.dim('rgba(4,4,26,1)', 1400, .55); Z(c, 'chime', 80, .8, .8); for (let i = 0; i < 5; i++) { const q = { x: c.b.x + (i - 2) * 26 * c.s, y: c.b.y + R(-20, 30) * c.s }; orb(c, 300 + i * 100, { x: q.x - c.side * 200, y: -40 }, q, 380, 13 * c.s, { shape: 'star', c1: i % 2 ? GOLD : c.c[0], c2: c.c[1], col: [WHITE, GOLD, c.c[0]] }); Z(c, 'whoosh', 300 + i * 100, .4, 1.5);
            S(c, 'flare', 680 + i * 100, { x: q.x, y: q.y, w: 80 * c.s, h: 80 * c.s, ms: 300, c1: WHITE, c2: GOLD, p: [.6, 1, 0, 0] }); Z(c, 'pop', 680 + i * 100, .7, 1.2); } Z(c, 'spirit-cast', 700, .7); return 700; },
    timeStop: c => { A.rise(c, 0, 1300); c.dim('rgba(40,30,10,1)', 1900, .55); Z(c, 'chime', 40, 1, .5); circle(c, 40, { x: c.W / 2, y: c.H * .42 }, Math.min(c.W, c.H) * .42, 1800, 12, { flat: 1, c1: GOLD, c2: c.c[1] }); circle(c, 200, c.b, 90 * c.s, 1500, 4, { flat: 1, c1: WHITE, c2: GOLD });
        for (let i = 0; i < 6; i++) Z(c, 'tick', 200 + i * 130, .8, 1); try { c.to.animate([{ filter: 'grayscale(1) brightness(.8)' }, { filter: 'grayscale(1) brightness(.8)', offset: .9 }, { filter: 'none' }], { duration: 1000, delay: c.t0 + 200 }); } catch { /* */ }
        bits(c, 200, c.b, 'gear', 8, { col: [GOLD, c.c[1]], g: 0, speed: [10, 40], life: [.9, 1.1], spread: 80 * c.s });
        for (let i = 0; i < 4; i++) { S(c, 'slash', 420 + i * 150, { x: c.b.x, y: c.b.y, w: 96 * c.s, h: 96 * c.s, rot: i * 95 + 10, ms: 900 - i * 150, c1: GOLD, c2: c.c[1], p: [.7, 0, 0, 0] }); }
        S(c, 'flare', 1200, { x: c.b.x, y: c.b.y, w: 200 * c.s, h: 200 * c.s, ms: 400, c1: WHITE, c2: GOLD, p: [.7, 1, 0, 0] }); Z(c, 'shatter', 1200); Z(c, 'spirit-cast', 1200); boom(c, 1200, c.b, 1.6, { c1: GOLD, shape: 'gear' }); return 1200; },
    soundWave: c => { A.swell(c); Z(c, 'chime', 380, 1, .9); for (let i = 0; i < 4; i++) { S(c, 'shock', 420 + i * 90, { x: c.a.x, y: c.a.y, w: 40 * c.s, h: 70 * c.s, rot: c.ang, ms: 380, to: c.b, ease: 1.2, grow: 1.8, c1: c.c[0], c2: c.c[1], p: [1.2, 2, 0, 0] }); toss(c, 420 + i * 90, { x: c.a.x, y: c.a.y - 10 }, { x: c.b.x + R(-20, 20), y: c.b.y + R(-30, 30) }, 420, 'note', 10 * c.s, { bow: (i % 2 ? 1 : -1) * 30, col: i % 2 ? WHITE : c.c[0], spin: 3, ease: 1 }); }
        wobble(c, 760, 500, 7); Z(c, 'spirit-cast', 760, .6); boom(c, 780, c.b, .9, { shape: 'note', n: 6 }); return 780; },
    lantern: c => { A.rise(c); Z(c, 'chime', 60, .7, 1.2); for (let i = 0; i < 5; i++) { const q = { x: c.b.x + Math.cos(i * 1.26) * 70 * c.s, y: c.b.y + Math.sin(i * 1.26) * 60 * c.s }; orb(c, 100 + i * 70, c.a, q, 560, 9 * c.s, { bow: (i % 2 ? 1 : -1) * 50, c1: GOLD, c2: c.c[1], turb: .6 }); S(c, 'orb', 660 + i * 70, { x: q.x, y: q.y, w: 12 * c.s, h: 12 * c.s, ms: 500 - i * 70, c1: GOLD, c2: c.c[1], p: [.6, 0, 0, 0] }); S(c, 'beam', 1020, { x: (q.x + c.b.x) / 2, y: (q.y + c.b.y) / 2, w: Math.hypot(q.x - c.b.x, q.y - c.b.y) / 2, h: 16 * c.s, rot: Math.atan2(c.b.y - q.y, c.b.x - q.x) * 57.3, ms: 260, c1: GOLD, c2: c.c[1], p: [.4, 0, 0, 0] }); }
        T(c, 1040, () => c.flash('#FFF1B8', 220)); Z(c, 'spirit-cast', 1020); boom(c, 1040, c.b, 1.3, { c1: GOLD, shape: 'star' }); return 1040; },
    phantomRush: c => { fog(c, 0, c.a, 70 * c.s, 70 * c.s, 600, c.c[1], c.c[2], .4, .3); for (let i = 0; i < 3; i++) { A.dash(c, i * 200); Z(c, 'whoosh', 100 + i * 200, .7, 1 + i * .15); S(c, 'slash', 320 + i * 200, { x: c.b.x, y: c.b.y, w: 90 * c.s, h: 90 * c.s, rot: i * 120 - 30, ms: 240, c1: c.c[0], c2: c.c[1], p: [.8, 0, 0, 0] }); S(c, 'flame', 330 + i * 200, { x: c.b.x + (i - 1) * 24 * c.s, y: c.b.y - 30 * c.s, w: 20 * c.s, h: 46 * c.s, ms: 400, c1: c.c[0], c2: c.c[1], p: [0, 0, 0, 0] }); } return 730; },
    portrait: c => { A.rise(c); Z(c, 'chime', 60, .8, .6); S(c, 'rune', 80, { x: c.b.x, y: c.b.y, w: 130 * c.s, h: 130 * c.s, ms: 1000, c1: GOLD, c2: c.c[1], p: [4, 1, 0, 0], grow: .55 }); c.dim('rgba(10,6,20,1)', 1300, .5);
        for (let i = 0; i < 4; i++) S(c, 'beam', 700, { x: c.b.x + [0, 1, 0, -1][i] * 70 * c.s, y: c.b.y + [-1, 0, 1, 0][i] * 70 * c.s, w: 70 * c.s, h: 22 * c.s, rot: [90, 180, 270, 0][i], ms: 380, c1: GOLD, c2: c.c[1], p: [.5, 0, 0, 0] });
        Z(c, 'shatter', 900); Z(c, 'spirit-cast', 900); S(c, 'flare', 900, { x: c.b.x, y: c.b.y, w: 170 * c.s, h: 170 * c.s, ms: 360, c1: WHITE, c2: GOLD, p: [.6, 1, 0, 0] }); bits(c, 900, c.b, 'card', 14, { col: [GOLD, c.c[1]], size: [4 * c.s, 8 * c.s] }); boom(c, 900, c.b, 1.3); return 900; },
    cardStorm: c => { A.spin(c, 0, 700); c.dim('rgba(8,2,20,1)', 1400, .55); Z(c, 'dark-cast', 100); for (let i = 0; i < 12; i++) { const q = { x: c.b.x + R(-30, 30) * c.s, y: c.b.y + R(-36, 36) * c.s }; toss(c, 160 + i * 50, c.a, q, 300, 'card', 11 * c.s, { bow: (i % 2 ? 1 : -1) * R(20, 120), col: [c.c[0], GOLD, c.c[1]][i % 3] as RGB, spin: 16 }); Z(c, 'slash', 460 + i * 50, .35, 1.6 + (i % 4) * .1); if (i % 3 === 0) S(c, 'slash', 460 + i * 50, { x: q.x, y: q.y, w: 70 * c.s, h: 70 * c.s, rot: i * 50, ms: 220, c1: c.c[0], c2: c.c[1], p: [.7, 1, 0, 0] }); }
        S(c, 'claw', 1060, { x: c.b.x, y: c.b.y, w: c.side * 120 * c.s, h: 100 * c.s, rot: 30 * c.side, ms: 360, c1: GOLD, c2: c.c[1], p: [1.2, 1, 0, 0] }); Z(c, 'slash', 1060, 1, .6); boom(c, 1100, c.b, 1.5, { shape: 'card' }); return 1100; },
};

/** 属性だけ分かっているとき(図鑑の番号が無い)の型 */
export const DEFAULT_FORM: Record<string, string> = { fire: 'flamePillar', water: 'jet', grass: 'vineWhip', thunder: 'boltDrop', ice: 'icicleRain', earth: 'stoneSpike', sky: 'gust', poison: 'venomSpit', dark: 'shadowClaw', spirit: 'holyPillar', light: 'dash' };
/** 連撃(1発ずつ)の型: 速く、軽く */
export const RUSH_FORM: Record<string, string> = { fire: 'ember', water: 'bubble', grass: 'seedBarrage', thunder: 'spark', ice: 'icicleRain', earth: 'rockThrow', sky: 'featherDarts', poison: 'needleVolley', dark: 'shadowSneak', spirit: 'wisp', light: 'dash' };

/** 大技のしめ(最後の一撃と同時)。属性ごとに画面いっぱいの絵 */
export function finale(c: Ctx) {
    const b = c.b, s = c.s * 1.2, f = footB(c), [c0, c1, c2] = c.c, el = c.shape;
    S(c, 'rays', 0, { x: b.x, y: b.y, w: Math.max(c.W, c.H) * .7, h: Math.max(c.W, c.H) * .7, ms: 700, c1: c0, p: [70, 1, 3, .12] });
    S(c, 'flare', 0, { x: b.x, y: b.y, w: 260 * s, h: 260 * s, ms: 460, c1: c0, c2: c1, p: [.8, 1, 0, 0] });
    for (let i = 0; i < 3; i++) S(c, 'shock', i * 110, { x: b.x, y: b.y, w: (200 + i * 110) * s, h: (200 + i * 110) * s, ms: 620, c1: i ? c1 : c0, c2, p: [1.2 - i * .25, 2.5, 0, 0] });
    bits(c, 0, b, el, 30, { speed: [260, 900], g: 500, life: [.6, 1.4], size: [6 * s, 13 * s] });
    return f;
}
/** 属性ごとの しめの追い打ち */
export const FINALE: Record<string, (c: Ctx) => void> = {
    fire: c => { const f = footB(c), s = c.s; S(c, 'flame', 0, { x: c.b.x, y: c.foot - 240 * s, w: 150 * s, h: 250 * s, ms: 1200, p: [.9, 0, 0, 0] }); S(c, 'flame', 60, { x: c.b.x, y: c.foot - 200 * s, w: 80 * s, h: 210 * s, ms: 1000, c1: c.c[0], c2: c.c[1], p: [0, 0, 0, 0] }); for (let k = 0; k < 10; k++) bits(c, k * 60, f, 'ember', 8, { g: -420, ang: [-130, -50], speed: [200, 700], spread: 70 * s }); fog(c, 500, { x: c.b.x, y: c.b.y - 80 * s }, 170 * s, 130 * s, 1500, SOOT, [20, 16, 16], .6); },
    water: c => { const s = c.s; S(c, 'flame', 0, { x: c.b.x, y: c.foot - 260 * s, w: 110 * s, h: 270 * s, ms: 1200, c1: c.c[0], c2: c.c[1], p: [.5, 1, 0, 0] }); S(c, 'wave', 0, { x: c.b.x, y: c.foot - 90 * s, w: 280 * s, h: 110 * s, ms: 1100, p: [1, 0, 0, 0] }); S(c, 'wave', 80, { x: c.b.x, y: c.foot - 90 * s, w: -280 * s, h: 110 * s, ms: 1100, p: [1, 0, 0, 0], seed: 4 }); T(c, 200, () => { for (let k = 0; k < 50; k++) window.setTimeout(() => emit({ x: R(0, c.W), y: -10, n: 1, c: [c.c[0], c.c[1]], speed: [900, 1300], ang: [80, 84], life: [.5, .8], size: [1.5, 3], kind: 1, drag: 1 }), k * 14); }); },
    grass: c => { const s = c.s; S(c, 'twister', 0, { x: c.b.x, y: c.foot - 220 * s, w: 130 * s, h: 230 * s, ms: 1300, c1: c.c[0], c2: c.c[1], p: [0, .5, 0, 0] }); S(c, 'crystal', 100, { x: c.b.x, y: c.foot - 20 * s, w: 200 * s, h: 190 * s, ms: 1000, c1: c.c[1], c2: [110, 80, 44], p: [13, 1, 0, 0] }); for (let k = 0; k < 10; k++) bits(c, k * 70, c.b, k % 2 ? 'leaf' : 'petal', 10, { speed: [200, 700], g: -80, life: [.8, 1.6], col: k % 2 ? undefined : [PINK, [255, 220, 235]] }); },
    thunder: c => { const s = c.s; for (let k = 0; k < 7; k++) { const x = k % 2 ? c.b.x + R(-70, 70) : R(c.W * .1, c.W * .9), y = k % 2 ? c.foot : R(c.H * .3, c.H * .75); zap(c, k * 80, { x: x + R(-80, 80), y: -20 }, { x, y }, 320, 1.6, { h: 80 }); S(c, 'shock', k * 80 + 30, { x, y, w: 120 * s, h: 38 * s, ms: 400, c1: c.c[1], p: [1, 2, 0, 0] }); if (k === 1 || k === 4) T(c, k * 80, () => c.flash('#FFFBE0', 150)); } glow(c, 0, c.b, 80, { kind: 1, speed: [300, 1100], size: [2, 5], life: [.2, .6] }); },
    ice: c => { const s = c.s; S(c, 'crystal', 0, { x: c.b.x, y: c.b.y, w: 230 * s, h: 230 * s, ms: 1300, c1: c.c[0], c2: c.c[1], p: [15, 0, 0, 0] }); S(c, 'aurora', 0, { x: c.W / 2, y: Math.max(60, c.b.y - 200 * s), w: c.W * .6, h: 110 * s, ms: 1600, c1: [120, 255, 190], c2: VIOLET }); bits(c, 900, c.b, 'shard', 44, { col: [WHITE, c.c[0], c.c[1]], speed: [300, 900], g: 600 }); T(c, 0, () => { for (let k = 0; k < 60; k++) window.setTimeout(() => emit({ x: R(0, c.W), y: R(-10, c.H * .3), n: 1, c: [WHITE], shape: 'snow', speed: [60, 180], ang: [70, 110], life: [1, 1.8], size: [3, 7], drag: .99 }), k * 16); }); },
    earth: c => { const s = c.s; for (let k = 0; k < 3; k++) zap(c, k * 60, { x: c.b.x - 300 * s, y: c.foot + k * 8 }, { x: c.b.x + 300 * s, y: c.foot + 14 - k * 6 }, 1300, 1.6 - k * .3, { still: true, c1: LAVA, c2: GOLD, h: 40 }); S(c, 'crystal', 80, { x: c.b.x, y: c.foot - 20 * s, w: 220 * s, h: 240 * s, ms: 1100, c1: c.c[0], c2: c.c[2], p: [11, 1, 0, 0] }); for (let k = 0; k < 8; k++) bits(c, k * 50, { x: c.b.x + R(-170, 170) * s, y: c.foot }, 'rock', 8, { col: [[160, 130, 96], [120, 94, 64]], ang: [-115, -65], speed: [400, 1000], g: 1900, size: [7 * s, 16 * s] }); fog(c, 100, footB(c), 260 * s, 90 * s, 1600, DUST, [120, 96, 66], .7); },
    sky: c => { const s = c.s; S(c, 'twister', 0, { x: c.b.x, y: c.foot - 280 * s, w: 150 * s, h: 290 * s, ms: 1400, c1: WHITE, c2: c.c[1], p: [0, 1, 0, 0] }); for (let i = 0; i < 4; i++) S(c, 'slash', 200 + i * 140, { x: c.b.x, y: c.b.y, w: 160 * s, h: 160 * s, rot: i * 80 - 40, ms: 300, c1: WHITE, c2: c.c[1], p: [1, 0, 0, 0] }); bits(c, 0, c.b, 'feather', 26, { col: [WHITE, c.c[0]], speed: [200, 700], g: -100, life: [.8, 1.6] }); },
    poison: c => { const s = c.s; S(c, 'vortex', 0, { x: c.b.x, y: c.foot, w: 240 * s, h: 80 * s, ms: 1600, c1: c.c[1], c2: c.c[2], p: [4, 0, .4, .7] }); fog(c, 0, c.b, 210 * s, 180 * s, 1800, c.c[1], c.c[2], .75, .15); S(c, 'claw', 100, { x: c.b.x, y: c.b.y - 30 * s, w: 130 * s, h: 110 * s, rot: 90, ms: 380, c1: c.c[0], c2: c.c[1], p: [1.2, 1, 0, 0] }); S(c, 'claw', 100, { x: c.b.x, y: c.b.y + 30 * s, w: 130 * s, h: 110 * s, rot: -90, ms: 380, c1: c.c[0], c2: c.c[1], p: [1.2, 1, 0, 0] }); for (let k = 0; k < 12; k++) bits(c, k * 80, { x: c.b.x + R(-100, 100) * s, y: c.foot }, 'bubble', 4, { g: -200, speed: [60, 240], life: [.8, 1.5] }); },
    dark: c => { const s = c.s; S(c, 'vortex', 0, { x: c.b.x, y: c.b.y, w: 250 * s, h: 250 * s, ms: 1300, c1: c.c[0], c2: c.c[1], p: [5, 1, 1.6, .4] }); T(c, 0, () => { for (let i = 0; i < 100; i++) { const q = R(0, 6.28), d = R(220, 480); emit({ x: c.b.x + Math.cos(q) * d, y: c.b.y + Math.sin(q) * d, n: 1, c: [c.c[0], c.c[1], WHITE], speed: [d * 2, d * 2.4], ang: [q * 57.3 + 180, q * 57.3 + 180], life: [.4, .5], size: [3, 6], kind: 1, drag: .99 }); } }); for (let i = 0; i < 3; i++) S(c, 'claw', 500 + i * 120, { x: c.b.x, y: c.b.y, w: 170 * s, h: 140 * s, rot: i * 60 - 60, ms: 340, c1: c.c[0], c2: c.c[1], p: [1.2, 1, 0, 0] }); },
    spirit: c => { const s = c.s; S(c, 'beam', 0, { x: c.b.x, y: c.foot / 2, w: c.foot / 2 + 10, h: 150 * s, rot: 90, ms: 1300, c1: [255, 246, 210], c2: c.c[1], p: [.85, 0, 0, 0] }); S(c, 'beam', 40, { x: c.b.x, y: c.foot / 2, w: c.foot / 2 + 10, h: 150 * s, rot: 90, ms: 1100, c1: WHITE, c2: GOLD, p: [.35, 0, 0, 0] }); circle(c, 0, footB(c), 200 * s, 1500, 7, { c1: GOLD, c2: c.c[1] }); for (let k = 0; k < 14; k++) bits(c, k * 60, footB(c), 'star', 5, { col: [WHITE, GOLD, c.c[0]], g: -400, ang: [-120, -60], speed: [160, 560], spread: 70 * s }); },
};
