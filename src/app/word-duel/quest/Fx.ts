/**
 * 旅の戦いの演出。本人(2026-12-08)「ビジュアルを改善 もっとたのしく もっとエフェクト面白く」。
 * 画面のいちばん上に1枚の層を置いて、そこに光・粒・数字を出す。出したものは自分で消える。
 *   strike: 攻める側が踏みこむ → 属性の弾が飛ぶ → 当たった所で輪と粒がはじける → 受けた側がのけぞって白く光る → 画面がゆれる
 *   burst:  その場ではじける(封じた・箱を開けた・勝った)
 * 属性ごとに弾と粒の形がちがう(炎=火の粉が上へ / 水=しずくが落ちる / 草=葉が回る / 雷=折れ線 / 氷=とがった欠片 / ほかは光の粒)。
 */
import { emit, ring as glRing, bolt as glBolt, beam, shot, rgb } from './FxGL';
import { snd, sndCharge, sndWhoosh, sndBoom, sndElement, sndCutin, sndSummon, sndVanish, sndAura, sndKill, sndEvolve } from './FxSound';
import { sh } from './FxShader';
import { charge, megaBeam, FORMS, DEFAULT_FORM, RUSH_FORM, FINALE, finale, type Ctx } from './FxMoves';
import { kitOf } from './MonKit';
import type { Shape } from './FxGL';
type RGB = [number, number, number];
export type FxEl = 'fire' | 'water' | 'grass' | 'thunder' | 'ice' | 'light' | 'earth' | 'sky' | 'poison' | 'dark' | 'spirit';

const PALETTE: Record<FxEl, [string, string, string]> = {
    fire: ['#FFF1B8', '#FF9A2E', '#E0341B'],
    water: ['#E6FBFF', '#5CC8F5', '#1F6FD0'],
    grass: ['#F0FFC8', '#7FD35A', '#2E8B3A'],
    thunder: ['#FFFFFF', '#FFE45C', '#F5A300'],
    ice: ['#FFFFFF', '#BDEBFF', '#6FB6E8'],
    light: ['#FFFFFF', '#FFF6C8', '#F6C85F'],
    earth: ['#FFF0D0', '#C9925A', '#7A4B22'],
    sky: ['#FFFFFF', '#CFE8FF', '#8FB8E8'],
    poison: ['#F6D8FF', '#B45CF0', '#6B1FA8'],
    dark: ['#C9B8FF', '#5B3FA0', '#1B1030'],
    spirit: ['#FFFFFF', '#FFD6F3', '#F08AC8'],
};
/** 属性の名前(日本語でも英語でも)から */
export const fxEl = (s?: string): FxEl => {
    const t = s || '';
    if (/fire|炎|火/.test(t)) return 'fire';
    if (/water|水/.test(t)) return 'water';
    if (/grass|草/.test(t)) return 'grass';
    if (/thunder|雷/.test(t)) return 'thunder';
    if (/ice|氷/.test(t)) return 'ice';
    if (/earth|地|岩/.test(t)) return 'earth';
    if (/sky|空|風/.test(t)) return 'sky';
    if (/poison|毒/.test(t)) return 'poison';
    if (/dark|闇/.test(t)) return 'dark';
    if (/spirit|霊|光/.test(t)) return 'spirit';
    return 'light';
};

function layer(): HTMLDivElement | null {
    if (typeof document === 'undefined') return null;
    let l = document.getElementById('q-fx') as HTMLDivElement | null;
    if (!l) {
        l = document.createElement('div'); l.id = 'q-fx';
        l.style.cssText = 'position:fixed;inset:0;z-index:900;pointer-events:none;overflow:hidden;contain:strict';
        document.body.appendChild(l);
    }
    return l;
}
const mid = (e: Element) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function put(l: HTMLElement, css: string, frames: Keyframe[], ms: number, opt: KeyframeAnimationOptions = {}) {
    const d = document.createElement('div'); d.style.cssText = `position:absolute;left:0;top:0;will-change:transform,opacity;${css}`;
    l.appendChild(d);
    // 待ちのある粒は、出番まで見せない(最初のコマが当たる前から見えてしまうのを防ぐ)
    const wait = Number(opt.delay) || 0;
    if (wait > 0) { d.style.visibility = 'hidden'; window.setTimeout(() => { d.style.visibility = ''; }, wait); }
    const a = d.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both', ...opt });
    const kill = () => d.remove(); a.onfinish = kill; a.oncancel = kill; window.setTimeout(kill, ms + (Number(opt.delay) || 0) + 400);
    return d;
}
const SHAPE: Record<FxEl, string> = {
    fire: 'border-radius:50% 50% 50% 50% / 60% 60% 40% 40%',
    water: 'border-radius:50% 50% 50% 50% / 35% 35% 65% 65%',
    grass: 'border-radius:80% 0 80% 0',
    thunder: 'clip-path:polygon(40% 0,100% 0,60% 42%,90% 42%,20% 100%,42% 55%,10% 55%)',
    ice: 'clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)',
    light: 'border-radius:50%',
    earth: 'clip-path:polygon(20% 10%,75% 0,100% 45%,80% 95%,25% 100%,0 55%)',
    sky: 'border-radius:100% 0 100% 0 / 60% 0 60% 0',
    poison: 'border-radius:50% 50% 45% 55% / 55% 45% 60% 40%',
    dark: 'clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)',
    spirit: 'clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)',
};

/** その場ではじける。power 1〜3 で粒の数と大きさが増える */
export function burst(at: Element | { x: number; y: number }, el: FxEl = 'light', power = 1, text?: string) {
    const l = layer(); if (!l) return;
    const p = at instanceof Element ? mid(at) : { ...at, w: 80, h: 80 };
    const [c0, c1, c2] = PALETTE[el];
    const quiet = still();
    // 白い芯
    put(l, `width:${90 * power}px;height:${90 * power}px;margin:-${45 * power}px 0 0 -${45 * power}px;border-radius:50%;background:radial-gradient(circle,${c0} 0,${c1} 16%,${c1}99 40%,transparent 68%);mix-blend-mode:screen`,
        [{ transform: `translate(${p.x}px,${p.y}px) scale(.2)`, opacity: .8 }, { transform: `translate(${p.x}px,${p.y}px) scale(1.5)`, opacity: 0 }], 380);
    // 輪が2つ
    for (let k = 0; k < 2; k++) put(l, `width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:${4 - k}px solid ${k ? c1 : c0};box-shadow:0 0 14px ${c1}`,
        [{ transform: `translate(${p.x}px,${p.y}px) scale(.3)`, opacity: 1 }, { transform: `translate(${p.x}px,${p.y}px) scale(${2.4 + power * .7 + k})`, opacity: 0 }], 460 + k * 140, { delay: k * 70 });
    if (!quiet) {
        // 粒
        const n = 10 + power * 6;
        for (let i = 0; i < n; i++) {
            const ang = (Math.PI * 2 * i) / n + Math.random() * .5, dist = 46 + Math.random() * 70 * (0.7 + power * .35);
            const size = 6 + Math.random() * 9 * (0.8 + power * .25);
            const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
            // 炎は上へ、水は落ちる
            const fall = el === 'fire' ? -34 - Math.random() * 30 : el === 'water' || el === 'ice' ? 40 + Math.random() * 30 : el === 'grass' ? 18 : 0;
            const col = [c0, c1, c2][i % 3];
            put(l, `width:${size}px;height:${size * (el === 'thunder' ? 1.7 : 1.15)}px;margin:-${size / 2}px 0 0 -${size / 2}px;background:${col};box-shadow:0 0 8px ${c1};${SHAPE[el]}`,
                [{ transform: `translate(${p.x}px,${p.y}px) scale(1) rotate(0deg)`, opacity: 1 },
                    { transform: `translate(${p.x + dx * .8}px,${p.y + dy * .8 + fall * .3}px) scale(.9) rotate(${el === 'grass' ? 220 : 80}deg)`, opacity: 1, offset: .55 },
                    { transform: `translate(${p.x + dx}px,${p.y + dy + fall}px) scale(.1) rotate(${el === 'grass' ? 480 : 140}deg)`, opacity: 0 }],
                520 + Math.random() * 320, { delay: Math.random() * 60 });
        }
        // 光の筋(十字)
        for (let k = 0; k < 4; k++) put(l, `width:${120 + power * 50}px;height:3px;margin:-1.5px 0 0 -${60 + power * 25}px;background:linear-gradient(90deg,transparent,${c0},#fff,${c0},transparent);box-shadow:0 0 10px ${c1}`,
            [{ transform: `translate(${p.x}px,${p.y}px) rotate(${k * 45 + 20}deg) scaleX(.1)`, opacity: 1 }, { transform: `translate(${p.x}px,${p.y}px) rotate(${k * 45 + 20}deg) scaleX(1)`, opacity: 0 }], 300, { delay: k * 25 });
    }
    if (text) word(p.x, p.y - p.h * .45, text, c0, c2, power);
}

/** はねる文字(ダメージ・連続の数) */
export function word(x: number, y: number, text: string, c0 = '#FFF6C8', c2 = '#B8841E', power = 1) {
    { const fs = 26 + power * 8, half = [...text].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 1.08 : .72), 0) * fs / 2 + 10, vw = window.innerWidth; x = half * 2 > vw ? vw / 2 : Math.max(half, Math.min(vw - half, x)); }   // 画面のはしで 字を切らない
    const l = layer(); if (!l) return;
    y = Math.max(y, 78 + power * 10);
    const d = put(l, `transform-origin:50% 50%;font-family:"Arial Black",Arial,sans-serif;font-weight:900;font-size:${Math.round(26 + power * 8)}px;line-height:1;letter-spacing:1px;color:${c0};white-space:nowrap;-webkit-text-stroke:2px ${c2};paint-order:stroke fill;text-shadow:0 3px 0 rgba(0,0,0,.65),0 0 16px ${c2}`,
        [{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.3) rotate(-10deg)`, opacity: 0 },
            { transform: `translate(${x}px,${y - 18}px) translate(-50%,-50%) scale(1.35) rotate(4deg)`, opacity: 1, offset: .22 },
            { transform: `translate(${x}px,${y - 24}px) translate(-50%,-50%) scale(1) rotate(0deg)`, opacity: 1, offset: .4 },
            { transform: `translate(${x}px,${y - 30}px) translate(-50%,-50%) scale(1) rotate(0deg)`, opacity: 1, offset: .75 },
            { transform: `translate(${x}px,${y - 62}px) translate(-50%,-50%) scale(.9)`, opacity: 0 }], 1000);
    // 1文字ずつ、ずれて跳ねる
    if (still()) { d.textContent = text; return; }
    [...text].forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch; s.style.cssText = 'display:inline-block;white-space:pre'; d.appendChild(s); s.animate([{ translate: '0 26px', scale: '.4 1.6', opacity: 0 }, { translate: '0 -14px', scale: '1.15 .9', opacity: 1, offset: .45 }, { translate: '0 3px', scale: '.96 1.06', offset: .7 }, { translate: '0 0', scale: '1 1' }], { duration: 300, delay: i * 34, fill: 'backwards', easing: 'ease-out' }); });
}

/** 画面をゆらす */
export function shake(root: Element | null, power = 1) {
    if (!root || still()) return;
    const a = 5 + power * 4;
    root.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-a}px,${a * .5}px)` }, { transform: `translate(${a * .8}px,${-a * .4}px)` }, { transform: `translate(${-a * .5}px,${a * .3}px)` }, { transform: `translate(${a * .3}px,0)` }, { transform: 'translate(0,0)' }], { duration: 320, easing: 'ease-out' });
}

/** 画面のふちが光る(受けたとき = 赤 / 決めたとき = 属性の色) */
export function rim(color: string, ms = 420) {
    const l = layer(); if (!l) return;
    put(l, `inset:0;width:100%;height:100%;box-shadow:inset 0 0 64px 4px ${color}`, [{ opacity: 0 }, { opacity: .7, offset: .2 }, { opacity: 0 }], ms);
}

/**
 * 一撃。from が踏みこんで弾を放ち、to に当たる。
 * power: 1 ふつう / 2 連続2回目 / 3 連続3回目から・とどめ。text は当たった所に出す文字。
 */
export function strike(from: Element | null, to: Element | null, el: FxEl, o: { power?: number; text?: string; root?: Element | null; hurt?: boolean } = {}) {
    const l = layer(); if (!l || !from || !to) return;
    const power = Math.max(1, Math.min(3, o.power || 1));
    const a = mid(from), b = mid(to);
    const [c0, c1, c2] = PALETTE[el];
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const quiet = still();
    const T = 300;   // 弾が飛ぶ時間
    // 踏みこみ
    if (!quiet) (from as HTMLElement).animate([{ translate: '0 0', scale: '1' }, { translate: `${-dx / len * 10}px ${-dy / len * 10}px`, scale: '.94', offset: .25 }, { translate: `${dx / len * 34}px ${dy / len * 34}px`, scale: '1.12', offset: .5 }, { translate: '0 0', scale: '1' }], { duration: 460, easing: 'cubic-bezier(.3,1.4,.4,1)' });
    // ためる光
    put(l, `width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:radial-gradient(circle,${c0},${c1} 45%,transparent 70%);mix-blend-mode:screen`,
        [{ transform: `translate(${a.x}px,${a.y}px) scale(1.6)`, opacity: 0 }, { transform: `translate(${a.x}px,${a.y}px) scale(.5)`, opacity: 1 }], 150);
    // 弾(雷は折れ線が一気に走る)
    const d0 = 130;
    if (el === 'thunder') {
        for (let k = 0; k < 3; k++) put(l, `width:${len}px;height:${10 - k * 2}px;margin:-5px 0 0 0;transform-origin:0 50%;background:${k ? c1 : '#fff'};box-shadow:0 0 16px ${c1};clip-path:polygon(0 40%,12% 0,24% 70%,38% 10%,52% 90%,66% 20%,80% 80%,92% 30%,100% 55%,92% 60%,80% 100%,66% 50%,52% 100%,38% 40%,24% 100%,12% 30%,0 60%)`,
            [{ transform: `translate(${a.x}px,${a.y + (k - 1) * 5}px) rotate(${ang}deg) scaleX(0)`, opacity: 1 }, { transform: `translate(${a.x}px,${a.y + (k - 1) * 5}px) rotate(${ang}deg) scaleX(1)`, opacity: 1, offset: .5 }, { transform: `translate(${a.x}px,${a.y + (k - 1) * 5}px) rotate(${ang}deg) scaleX(1)`, opacity: 0 }], T + 120, { delay: d0 + k * 30 });
    } else {
        const size = 26 + power * 8;
        put(l, `width:${size}px;height:${size}px;margin:-${size / 2}px 0 0 -${size / 2}px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff,${c0} 35%,${c1} 65%,${c2});box-shadow:0 0 22px 6px ${c1}`,
            [{ transform: `translate(${a.x}px,${a.y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${a.x + dx * .15}px,${a.y + dy * .15 - 14}px) scale(1.1)`, opacity: 1, offset: .15 }, { transform: `translate(${b.x}px,${b.y}px) scale(1)`, opacity: 1 }], T, { delay: d0, easing: 'cubic-bezier(.5,0,.9,.6)' });
        // 尾
        if (!quiet) for (let i = 1; i <= 7; i++) {
            const s = size * (1 - i * .1);
            put(l, `width:${s}px;height:${s}px;margin:-${s / 2}px 0 0 -${s / 2}px;background:${i % 2 ? c1 : c0};opacity:.8;${SHAPE[el]}`,
                [{ transform: `translate(${a.x}px,${a.y}px) scale(.4) rotate(${ang + 90}deg)`, opacity: 0 }, { transform: `translate(${a.x + dx * .15}px,${a.y + dy * .15 - 14}px) scale(1) rotate(${ang + 90}deg)`, opacity: .8, offset: .15 }, { transform: `translate(${b.x}px,${b.y}px) scale(.3) rotate(${ang + 90}deg)`, opacity: 0 }], T, { delay: d0 + i * 22, easing: 'cubic-bezier(.5,0,.9,.6)' });
        }
    }
    // 光の粒と音(草むらの小さな戦い・判定の1戦でも、本戦と同じ重さで当たる)
    if (!quiet) window.setTimeout(() => shot(a, b, [rgb(c0), rgb(c1), rgb(c2)], T, { size: 12 + power * 4, kind: 1, n: 5 }), d0);
    sndCharge(0); sndWhoosh(d0, .3); sndBoom(d0 + T - 20, power); sndElement(el, d0 + T - 20);
    // 当たり
    window.setTimeout(() => {
        const bb = mid(to), root = o.root ?? document.querySelector('[data-fx-root]');
        glImpact(el, bb, power); punch(root, bb, power); if (power >= 3) { invert(70); radial(bb, rgb(c0)); }
        window.setTimeout(() => hitStop([to, from], 50 + 30 * power), 0);
        burst(to, el, power, o.hurt ? undefined : o.text); if (o.hurt && o.text) word(bb.x, bb.y - bb.h * 1.75, o.text, '#FFE4E1', '#9F1D20', power);   // 自分が受けた時は 子のせりふの上に 赤で
        if (!quiet) (to as HTMLElement).animate([{ translate: '0 0', filter: 'brightness(2) saturate(.4)' }, { translate: `${dx / len * 22}px ${dy / len * 22}px`, rotate: `${dx > 0 ? 9 : -9}deg`, filter: 'brightness(1.6)', offset: .25 }, { translate: `${-dx / len * 8}px ${-dy / len * 8}px`, rotate: `${dx > 0 ? -4 : 4}deg`, filter: 'brightness(1.3)', offset: .6 }, { translate: '0 0', rotate: '0deg', filter: 'brightness(1)' }], { duration: 480, easing: 'ease-out' });
        shake(o.root ?? document.querySelector('[data-fx-root]'), power);
        rim(o.hurt ? 'rgba(220,38,38,.75)' : `${c1}99`, o.hurt ? 520 : 360);
    }, d0 + T - 20);
}

/** 紙ふぶき(勝ち・封じた) */
export function confetti(el: FxEl = 'light', n = 46) {
    const l = layer(); if (!l || still()) return;
    const W = window.innerWidth, H = window.innerHeight;
    const cols = [...PALETTE[el], '#FFF6C8', '#F6C85F', '#FFFFFF'];
    // 花火: 上のほうで3〜5発、色ちがいで開く
    const fc = C3(el), gold: RGB = [246, 200, 95];
    for (let k = 0; k < (n >= 40 ? 5 : 3); k++) window.setTimeout(() => {
        const x = W * (.15 + Math.random() * .7), y = H * (.12 + Math.random() * .3), c = k % 2 ? [fc[0], fc[1], WHITE] : [gold, [255, 246, 200] as RGB, WHITE];
        emit({ x, y, n: 46, c, speed: [140, 460], life: [.6, 1.2], size: [2.5, 5], g: 260, drag: .94, kind: 1 });
        emit({ x, y, n: 16, c, speed: [40, 200], life: [.3, .7], size: [10, 22], grow: -14 });
        glRing(x, y, c[0], 120, 420, 3);
    }, k * 170);
    for (let i = 0; i < n; i++) {
        const x = W * (.1 + Math.random() * .8), w = 6 + Math.random() * 7;
        put(l, `width:${w}px;height:${w * (1 + Math.random())}px;background:${cols[i % cols.length]};border-radius:${i % 3 ? 1 : 50}%`,
            [{ transform: `translate(${W / 2}px,${H * .42}px) rotate(0deg) scale(.4)`, opacity: 1 },
                { transform: `translate(${x}px,${H * (.08 + Math.random() * .3)}px) rotate(${200 + Math.random() * 300}deg) scale(1)`, opacity: 1, offset: .35 },
                { transform: `translate(${x + (Math.random() - .5) * 90}px,${H * (.7 + Math.random() * .3)}px) rotate(${700 + Math.random() * 500}deg) scale(.9)`, opacity: 0 }],
            1500 + Math.random() * 900, { delay: Math.random() * 180, easing: 'cubic-bezier(.2,.6,.4,1)' });
    }
}

/* ───────────────────────── 技ごとの演出 ─────────────────────────
 * 本人(2026-12-08)「やっぱ攻撃エフェクトとかバトルが最優先」。それまでは、どの技も「属性の色の弾が1発飛ぶ」だけだった。
 * cast は技の種類(ぶつかる / 属性の技 / 大技)と属性で、動きそのものを変える。返す数字は「当たるまでのミリ秒」。呼ぶ側はその時間だけ待ってから体力の棒を減らす。
 *   ぶつかる: 弾なし。本体が相手まで突っこむ
 *   炎 = 火の玉が3つ弧を描く → 火柱 / 水 = 水の筋 → 水しぶきが上がる / 草 = 葉が左右から回りこむ → 十字の斬り
 *   雷 = 空が暗くなって上から落ちる / 氷 = つららが降る → 結晶が割れる / 地 = 足もとから岩が突き出る
 *   空 = 三日月の風が横切る / 毒 = 泡が山なりに飛ぶ → 紫の霧が残る / 闇 = 画面が沈んで爪あと3本 / 霊 = 光の筋が集まる
 *   大技: 画面が暗くなり、技の名前と本体が帯で横切ってから、同じ属性の動きが大きく3回当たる
 */
const el2 = (t: string) => document.createElement(t);
function dim(color: string, ms: number, peak = .7) { const l = layer(); if (!l) return; put(l, `inset:0;width:100%;height:100%;background:${color}`, [{ opacity: 0 }, { opacity: peak, offset: .18 }, { opacity: peak, offset: .75 }, { opacity: 0 }], ms, { easing: 'linear' }); }
function flash(color = '#fff', ms = 160) { const l = layer(); if (!l || still()) return; put(l, `inset:0;width:100%;height:100%;background:${color};mix-blend-mode:screen`, [{ opacity: .2 }, { opacity: 0 }], ms, { easing: 'ease-out' }); }
function recoil(to: Element, dx: number, dy: number, power: number) {
    if (still()) return; const len = Math.hypot(dx, dy) || 1, k = 14 + power * 6;
    (to as HTMLElement).animate([{ translate: '0 0', filter: 'brightness(2) saturate(.4)' }, { translate: `${dx / len * k}px ${dy / len * k}px`, rotate: `${dx > 0 ? 8 : -8}deg`, scale: power >= 3 ? '.84 1.12' : power >= 2 ? '.93 1.05' : '1 1', filter: 'brightness(1.5)', offset: .25 }, { translate: `${-dx / len * 6}px ${-dy / len * 6}px`, rotate: '0deg', filter: 'none', offset: .6 }, { translate: '0 0', filter: 'none' }], { duration: 420, easing: 'ease-out' });
}
function lunge(from: Element, dx: number, dy: number, far = 30) {
    if (still()) return; const len = Math.hypot(dx, dy) || 1;
    (from as HTMLElement).animate([{ translate: '0 0', scale: '1' }, { translate: `${-dx / len * 12}px ${-dy / len * 12}px`, scale: '.93', offset: .25 }, { translate: `${dx / len * far}px ${dy / len * far}px`, scale: '1.1', offset: .5 }, { translate: '0 0', scale: '1' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' });
}

/* ───────────── 光の粒(FxGL)を、技と当たりに重ねる ─────────────
 * 本人(2026-12-08)「攻撃モーションとかビジュアルが圧倒的なだけ人はくる　本気で」「力尽きるまで演出にこだわって」
 */
const C3 = (el: FxEl): [RGB, RGB, RGB] => [rgb(PALETTE[el][0]), rgb(PALETTE[el][1]), rgb(PALETTE[el][2])];
const WHITE: RGB = [255, 255, 255];
const later = (ms: number, f: () => void) => window.setTimeout(f, Math.max(0, ms));
/** 当たった瞬間: 白い芯 + 光の玉 + 火花 + 衝撃波 */
function glImpact(el: FxEl, b: { x: number; y: number; w: number }, power: number) {
    const [c0, c1, c2] = C3(el), k = Math.min(1.5, Math.max(1, b.w / 110));
    emit({ x: b.x, y: b.y, n: 1, c: [c1], speed: [0, 0], life: [.16, .2], size: [30 * k * power, 36 * k * power], grow: 180, a: .85 });   /* 当たった所の光は その属性の色で、小さく(前は白い大きな円が相手を隠していた) */
    emit({ x: b.x, y: b.y, n: 16 * power, c: [c0, c1, c2], speed: [120, 420 + 120 * power], life: [.25, .65], size: [8 * k, 22 * k], grow: -14, drag: .9 });
    emit({ x: b.x, y: b.y, n: 14 * power, c: [c0, c1, WHITE], speed: [320, 760 + 160 * power], life: [.2, .5], size: [2, 4.5], g: 700, drag: .95, kind: 1 });
    glRing(b.x, b.y, c1, (120 + 50 * power) * k, 380, 5 + 2 * power);
    if (power >= 2) later(70, () => glRing(b.x, b.y, c0, (170 + 60 * power) * k, 460, 3));
    sh('flare', { x: b.x, y: b.y, w: (70 + 36 * power) * k, h: (70 + 36 * power) * k, ms: 260 + 40 * power, c1: c0, c2: c1, p: [.5, power >= 2 ? 1 : 0, 0, 0] });
    sh('shock', { x: b.x, y: b.y, w: (90 + 50 * power) * k, h: (90 + 50 * power) * k, ms: 380 + 60 * power, c1, c2, p: [1, 1 + power * .5, 0, 0] });
}
/** 一瞬の停止(当たった絵のまま止まる) */
function hitStop(els: (Element | null)[], ms: number) {
    if (still()) return;
    for (const e of els) if (e) for (const an of (e as HTMLElement).getAnimations()) if (an.playState === 'running') { an.pause(); later(ms, () => { try { an.play(); } catch { /* 消えていたら何もしない */ } }); }
}
/** 場面を縮めている箱(Fit)の中なら その縮み、無ければ 1。画面の px を 場面の中の px に直す時に割る */
const fitOf = (el: Element | null) => Number((el?.closest('[data-fit]') as HTMLElement | null)?.dataset.fit) || 1;
/** 画面が当たった所へ寄る */
function punch(root: Element | null, b: { x: number; y: number }, power: number) {
    if (!root || still()) return; const r = root.getBoundingClientRect(), h = root as HTMLElement, fit = fitOf(root);
    h.style.transformOrigin = `${(b.x - r.left) / fit}px ${(b.y - r.top) / fit}px`;
    h.animate([{ scale: '1' }, { scale: String(1 + .03 * power), offset: .2 }, { scale: '1' }], { duration: 240 + 70 * power, easing: 'ease-out' });
}
/** 当たった1コマだけ 画面の色が濃く締まる(大技と会心)。前は白黒を裏返していたが、暗い場面が裏返ると 画面ぜんぶが白く光る */
function invert(ms = 80) { const l = layer(); if (!l || still()) return; put(l, 'inset:0;width:100%;height:100%;backdrop-filter:contrast(1.4) saturate(1.6) brightness(.8);-webkit-backdrop-filter:contrast(1.4) saturate(1.6) brightness(.8)', [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], ms, { easing: 'linear' }); }
/** 放射状の線(当たった所から外へ) */
function radial(b: { x: number; y: number }, c: RGB, n = 26) { for (let i = 0; i < n; i++) { const an = (360 / n) * i + Math.random() * 10; emit({ x: b.x, y: b.y, n: 1, c: [i % 3 ? c : WHITE, c], speed: [900, 1500], ang: [an, an], life: [.22, .36], size: [3, 6], drag: .97, kind: 1, spread: 30 }); } }
/** 突進の残像 */
function ghosts(from: Element, dx: number, dy: number, color: string) {
    const l = layer(); if (!l || still()) return; const r = from.getBoundingClientRect(), src = (from as HTMLImageElement).src; if (!src) return;
    const flip = getComputedStyle(from).transform.startsWith('matrix(-1') ? 'scaleX(-1)' : '';
    [.18, .36, .54, .7].forEach((t, i) => {
        const im = document.createElement('img'); im.src = src; im.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;object-fit:contain;pointer-events:none;filter:brightness(1.2) drop-shadow(0 0 8px ${color});transform:translate(${dx * t}px,${dy * t}px) ${flip}`;
        l.appendChild(im); const a = im.animate([{ opacity: 0 }, { opacity: .4, offset: .2 }, { opacity: 0 }], { duration: 300, delay: 170 + i * 45, fill: 'both' }); a.onfinish = () => im.remove(); later(900, () => im.remove());
    });
}
type CastO = { /** 図鑑の番号(m001…)。その子だけの技の型になる */ mon?: string; /** 技の育ち 1〜3(無ければ power) */ tier?: number; power?: number; text?: string; root?: Element | null; hurt?: boolean; name?: string; img?: string; /** 1 よく効いた / -1 効きがうすい */ eff?: number; crit?: boolean; /** この一撃で倒れる */ kill?: boolean };
/** 集中線(当たった所へ向かって画面じゅうの線が集まる) */
function focusLines(b: { x: number; y: number }, color = '#fff', ms = 420) {
    const l = layer(); if (!l || still()) return;
    for (let k = 0; k < 2; k++) put(l, `inset:0;width:100%;height:100%;background:repeating-conic-gradient(from ${k * 3.7}deg at ${b.x}px ${b.y}px,${color} 0 ${k ? .5 : .8}deg,transparent ${k ? .5 : .8}deg ${k ? 5.3 : 8.7}deg);-webkit-mask-image:radial-gradient(circle at ${b.x}px ${b.y}px,transparent 0,transparent ${26 + k * 6}%,#000 78%);mask-image:radial-gradient(circle at ${b.x}px ${b.y}px,transparent 0,transparent ${26 + k * 6}%,#000 78%)`,
        [{ opacity: 0 }, { opacity: .5, offset: .12 }, { opacity: .36, offset: .6 }, { opacity: 0 }], ms, { easing: 'linear', delay: k * 40 });
}
/** よく効いた: 二段目の波と、外へ飛ぶ火花 */
function superHit(el: FxEl, b: { x: number; y: number; w: number; h: number }) {
    const [c0, c1] = C3(el), k = Math.min(1.5, Math.max(1, b.w / 110));
    later(110, () => {
        snd('super', 60, { vol: .6 }); sh('rays', { x: b.x, y: b.y, w: 330 * k, h: 330 * k, ms: 520, c1: c0, c2: c1, p: [56, 1, 3, .1] });
        glRing(b.x, b.y, c0, 230 * k, 420, 7); glRing(b.x, b.y, c1, 330 * k, 620, 5);
        radial(b, c0, 36);
        emit({ x: b.x, y: b.y, n: 70, c: [c0, c1, WHITE], speed: [260, 980], life: [.35, .9], size: [2.5, 6], g: 900, drag: .96, kind: 1 });
        emit({ x: b.x, y: b.y, n: 26, c: [c0, c1], speed: [60, 300], life: [.4, .9], size: [14 * k, 34 * k], grow: -18, drag: .9 });
    });
    later(230, () => glRing(b.x, b.y, c1, 420 * k, 700, 3));
}
/** 効きがうすい: はじかれて、くすんだ煙だけが残る */
function weakHit(b: { x: number; y: number; w: number }) {
    emit({ x: b.x, y: b.y, n: 12, c: [[150, 156, 170]], speed: [30, 150], life: [.5, 1], size: [16, 34], grow: 26, kind: 3, a: .45 });
    emit({ x: b.x, y: b.y, n: 10, c: [[210, 214, 224]], speed: [300, 620], ang: [200, 340], life: [.2, .4], size: [2, 3.5], g: 1200, kind: 1 });
}
/** とどめ: 白く抜けて止まり、画面が寄って、遅れて砕ける */
function killBlow(el: FxEl, to: Element, from: Element | null, root: Element | null, b: { x: number; y: number; w: number; h: number }) {
    const [c0, c1, c2] = C3(el), k = Math.min(1.5, Math.max(1, b.w / 110));
    sndKill(0);
    if (!still()) {
        (to as HTMLElement).animate([{ filter: 'brightness(1.9) saturate(.6)' }, { filter: 'brightness(1.9) saturate(.6)', offset: .72 }, { filter: 'brightness(1.3) saturate(1)' }], { duration: 430, easing: 'linear' });
        if (root) { const r = root.getBoundingClientRect(), h = root as HTMLElement, fit = fitOf(root); h.style.transformOrigin = `${(b.x - r.left) / fit}px ${(b.y - r.top) / fit}px`; h.animate([{ scale: '1' }, { scale: '1.16', offset: .12 }, { scale: '1.13', offset: .7 }, { scale: '1' }], { duration: 620, easing: 'linear' }); }
    }
    dim('rgba(0,0,0,1)', 620, .62); invert(90); focusLines(b, PALETTE[el][0], 560);
    sh('rays', { x: b.x, y: b.y, w: 520 * k, h: 520 * k, ms: 700, c1: c0, c2: c1, p: [70, -1, 3, .08] }); later(300, () => { sh('flare', { x: b.x, y: b.y, w: 380 * k, h: 380 * k, ms: 520, c1: c0, c2: c1, p: [.8, 1, 0, 0] }); for (let i = 0; i < 3; i++) sh('shock', { x: b.x, y: b.y, w: (260 + i * 150) * k, h: (260 + i * 150) * k, ms: 700, delay: i * 100, c1: i ? c1 : c0, c2, p: [1.2 - i * .3, 3, 0, 0] }); });
    hitStop([to, from], 300);
    glRing(b.x, b.y, c0, 120 * k, 300, 10);
    later(300, () => {
        flash(PALETTE[el][0], 220);
        glRing(b.x, b.y, c0, 520 * k, 700, 7); glRing(b.x, b.y, c1, 700 * k, 900, 5);
        radial(b, c0, 44);
        emit({ x: b.x, y: b.y, n: 120, c: [c0, c1, c2, WHITE], speed: [200, 1300], life: [.5, 1.3], size: [2.5, 7], g: 800, drag: .965, kind: 1 });
        emit({ x: b.x, y: b.y, n: 40, c: [c0, c1, WHITE], speed: [40, 420], life: [.5, 1.2], size: [18 * k, 46 * k], grow: -20, drag: .9 });
        emit({ x: b.x, y: b.y, n: 16, c: [[40, 40, 52]], speed: [30, 160], life: [.8, 1.5], size: [30 * k, 60 * k], grow: 40, kind: 3, a: .5 });
    });
}
const SHAPE_OF: Record<FxEl, Shape> = { fire: 'ember', water: 'drop', grass: 'leaf', thunder: 'star', ice: 'shard', light: 'star', earth: 'rock', sky: 'feather', poison: 'bubble', dark: 'feather', spirit: 'star' };
/**
 * 技を放つ。返す数字 = 当たるまでのミリ秒。
 *   tackle = 体でぶつかる / rush = 連撃の1発(属性ごとの速い型) / type = その子だけの技(MonKit の型。番号が無ければ属性の型) / big = 必殺(帯 → その子の型を最大で → しめ)
 */
export function cast(kind: 'tackle' | 'rush' | 'type' | 'big', from: Element | null, to: Element | null, el: FxEl, o: CastO = {}): number {
    const l = layer(); if (!l || !from || !to) return 0;
    const a = mid(from), b = mid(to), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const [c0, c1, c2] = PALETTE[el];
    const power = Math.max(1, Math.min(3, o.power || 1));
    const root = o.root ?? document.querySelector('[data-fx-root]');
    const land = (at: number, p: number, text?: string) => {
        const weak = !!text && (o.eff || 0) < 0, sup = !!text && (o.eff || 0) > 0;
        // 当たる瞬間の音は1本だけ(12/11 本人「音が圧倒的にへん」: 当たり+属性+会心+前の効果音 が同時に鳴っていた)。とどめは killBlow が鳴らす
        if (o.kill && text) { /* とどめの音にまかせる */ }
        else if (weak) snd('weak', at);
        else if (text && o.crit) snd('crit', at);
        else if (text && kind !== 'tackle' && el !== 'light') sndElement(el, at);
        else sndBoom(at, p);
        return window.setTimeout(() => {
            const bb = mid(to);
            burst(to, el, weak ? 1 : p); recoil(to, dx, dy, weak ? 1 : p); if (!weak && (text || kind !== 'rush' || o.hurt)) shake(root, p + (sup ? 1 : 0));   /* 仲間の追い打ち(字なしの rush)では ゆらさない。1回の答えに ゆれは1回 */ punch(root, bb, p); glImpact(el, bb, weak ? 1 : p);
            if (text) word(bb.x, bb.y - bb.h * .45, text, weak ? '#D8DCE6' : c0, weak ? '#4B5263' : c2, weak ? .4 : p + (sup ? 1.4 : 0) + (o.crit ? 1 : 0));
            if (text && o.kill) killBlow(el, to, from, root, bb); else hitStop([to, from], 50 + 30 * p + (sup ? 60 : 0));
            if (p >= 3 && !(text && o.kill)) { invert(70); radial(bb, rgb(c0)); }
            if (sup) superHit(el, bb);
            if (weak) weakHit(bb);
            if (text && o.crit) focusLines(bb, c0, 460);
            rim(o.hurt ? 'rgba(220,38,38,.75)' : `${c1}99`, o.hurt ? 520 : 360);
        }, at);
    };
    if (kind !== 'big' && o.name && !still()) {
        const tag = put(l, `padding:4px 12px;border-radius:99px;background:rgba(11,9,7,.88);border:1.5px solid ${c1};box-shadow:0 0 14px ${c1}88;font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;font-weight:900;font-size:14px;letter-spacing:2px;color:${c0};white-space:nowrap`,
            [{ transform: `translate(${a.x}px,${a.y - a.h * .62}px) translate(-50%,-50%) scale(.5)`, opacity: 0 }, { transform: `translate(${a.x}px,${a.y - a.h * .62 - 8}px) translate(-50%,-50%) scale(1.08)`, opacity: 1, offset: .2 }, { transform: `translate(${a.x}px,${a.y - a.h * .62 - 10}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: .75 }, { transform: `translate(${a.x}px,${a.y - a.h * .62 - 22}px) translate(-50%,-50%) scale(1)`, opacity: 0 }], 900, { easing: 'linear' });
        tag.textContent = o.name;
    }
    if (still()) { land(220, power, o.text); return 220; }
    const kit = kitOf(o.mon);
    const mk = (tier: number, t0: number, big = 1): Ctx => ({
        a, b, from: from as HTMLElement, to: to as HTMLElement, c: C3(el), tier, t0,
        s: Math.max(.8, Math.min(1.9, b.w / 115)) * [.9, .9, 1.05, 1.25][Math.max(1, Math.min(3, tier))] * big,
        dx, dy, len, ux: dx / len, uy: dy / len, ang: Math.atan2(dy, dx) * 57.2958, side: dx >= 0 ? 1 : -1, k: 1 / fitOf(from),
        foot: b.y + b.h * .4, afoot: a.y + a.h * .4, W: window.innerWidth, H: window.innerHeight,
        shape: kit?.shape || SHAPE_OF[el], dim, flash, ghosts: (gx, gy) => ghosts(from, gx, gy, c1),
    });
    if (kind === 'tackle' || el === 'light') { const t = FORMS.dash(mk(power, 0)); land(t, power, o.text); return t; }
    if (kind === 'rush') { const t = (FORMS[RUSH_FORM[el]] || FORMS.dash)(mk(1, 0)); land(t, power, o.text); return t; }
    const form = FORMS[kit?.form || DEFAULT_FORM[el]] || FORMS.dash;
    if (kind === 'type') {
        const tier = o.tier ?? power;
        // 3段め(育ちきった技)は、短い溜めを入れてから撃つ
        const pre = tier >= 3 ? charge(mk(3, 0), 0, 440, .7) : 0;
        dim('rgba(5,8,22,1)', pre + 1000, .3); const t = form(mk(tier, pre)); land(t, power, o.text); return t;
    }
    // 大技: 暗転 → 名前と本体の帯 → その子の技を最大の大きさで → しめの絵
    const W = window.innerWidth, H = window.innerHeight, pre = 780;
    dim('rgba(4,3,12,1)', pre + 3200, .78); sndCutin(0);
    {
        const band = put(l, `width:${W * 1.3}px;height:${Math.min(170, H * .24)}px;margin:-${Math.min(85, H * .12)}px 0 0 -${W * .15}px;background:linear-gradient(90deg,transparent,${c2} 12%,${c1} 50%,${c2} 88%,transparent);box-shadow:0 0 40px ${c1};overflow:hidden`,
            [{ transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(0)`, opacity: 1 }, { transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(1)`, opacity: 1, offset: .14 }, { transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(1)`, opacity: 1, offset: .84 }, { transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(0)`, opacity: 1 }], pre, { easing: 'linear' });
        for (let i = 0; i < 10; i++) { const s = el2('span'); s.style.cssText = `position:absolute;left:0;top:${8 + i * 9}%;width:${30 + Math.random() * 40}%;height:2px;background:linear-gradient(90deg,transparent,#fff,transparent);opacity:.8`; band.appendChild(s); s.animate([{ transform: 'translateX(120vw)' }, { transform: 'translateX(-60vw)' }], { duration: 300 + Math.random() * 260, iterations: 3, delay: Math.random() * 200 }); }
        if (o.img) { const im = el2('img') as HTMLImageElement; im.src = o.img; im.style.cssText = `position:absolute;left:${W * .15}px;top:-22%;height:144%;width:auto;filter:drop-shadow(0 0 16px #fff);transform:skewY(5deg) scaleX(${o.hurt ? 1 : -1})`; band.appendChild(im); im.animate([{ translate: '-60vw 0', easing: 'cubic-bezier(.1,.9,.3,1)' }, { translate: `${W * .06}px 0`, offset: .25 }, { translate: `${W * .12}px 0`, offset: .8 }, { translate: '120vw 0' }], { duration: pre, easing: 'linear' }); }
        if (o.name) { const tx = el2('div'); tx.textContent = o.name; tx.style.cssText = `position:absolute;right:${W * .2}px;top:50%;translate:0 -50%;transform:skewY(5deg);font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;font-weight:900;font-size:${Math.min(44, W * (o.name.length > 12 ? .055 : .09))}px;letter-spacing:${o.name.length > 12 ? 2 : 6}px;color:#fff;-webkit-text-stroke:2px ${c2};paint-order:stroke fill;text-shadow:0 0 18px ${c0},0 4px 0 rgba(0,0,0,.5);white-space:nowrap`; band.appendChild(tx); tx.animate([{ opacity: 0, scale: '2.2' }, { opacity: 1, scale: '1', offset: .22 }, { opacity: 1, scale: '1.04', offset: .82 }, { opacity: 0, scale: '1.3' }], { duration: pre, easing: 'linear' }); }
        sh('rays', { x: W / 2, y: H * .4, w: W * .8, h: W * .8, ms: pre, c1: rgb(c0), c2: rgb(c1), p: [80, -1, 2.4, .25] });
    }
    // 12/11 本人「破壊光線とか ためる演出とか」: 帯のあと、長く溜めてから 太い光線を撃ちつづけ、最後にしめの絵
    const bc = mk(3, 0, 1.15);
    const tc = charge(bc, pre - 120, 820, 1.3);
    const t1 = megaBeam(bc, tc, { spiral: el === 'sky', ms: 1000 });
    land(tc + 260, 2);
    const t2 = t1, fc = mk(3, t2, 1.25);
    later(t2, () => flash(c0, 260));
    finale(fc); (FINALE[el] || (() => { /* 属性なし */ }))(fc);
    land(t2, 3, o.text);
    return t2;
}

/** 変化の技の見せ方。user = 使った子、target = 相手 */
export function aura(eff: string, user: Element | null, target: Element | null, el: FxEl) {
    const l = layer(); if (!l || !user || !target) return;
    const u = mid(user), t = mid(target), [c0, c1, c2] = PALETTE[el];
    const rise = (p: { x: number; y: number; w: number; h: number }, col: string[], shape: string, n = 10, up = true) => { if (still()) return; for (let i = 0; i < n; i++) { const z = 10 + Math.random() * 12, ox = (Math.random() - .5) * p.w * .9; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;background:${col[i % col.length]};box-shadow:0 0 8px ${col[0]};${shape}`, [{ transform: `translate(${p.x + ox}px,${p.y + (up ? p.h * .4 : -p.h * .5)}px) scale(.4)`, opacity: 0 }, { transform: `translate(${p.x + ox}px,${p.y}px) scale(1)`, opacity: 1, offset: .4 }, { transform: `translate(${p.x + ox * 1.1}px,${p.y + (up ? -p.h * .7 : p.h * .5)}px) scale(.5)`, opacity: 0 }], 800 + Math.random() * 300, { delay: Math.random() * 380 }); } };
    const ring = (p: { x: number; y: number; w: number }, col: string) => put(l, `width:${p.w}px;height:${p.w}px;margin:-${p.w / 2}px;border-radius:50%;border:4px solid ${col};box-shadow:0 0 20px ${col}, inset 0 0 20px ${col}`, [{ transform: `translate(${p.x}px,${p.y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${p.x}px,${p.y}px) scale(1)`, opacity: 1, offset: .35 }, { transform: `translate(${p.x}px,${p.y}px) scale(1.25)`, opacity: 0 }], 800);
    const PLUS = 'clip-path:polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)';
    const UP = 'clip-path:polygon(50% 0,100% 55%,68% 55%,68% 100%,32% 100%,32% 55%,0 55%)', DOWN = 'clip-path:polygon(50% 100%,100% 45%,68% 45%,68% 0,32% 0,32% 45%,0 45%)';
    sndAura(['heal', 'drain', 'guard', 'haste', 'power'].includes(eff));
    const gc = C3(el), up = (p: { x: number; y: number; w: number; h: number }, c: RGB[], n = 34, g = -220) => emit({ x: p.x, y: p.y + p.h * .3, n, c, speed: [40, 240], ang: [-120, -60], life: [.6, 1.3], size: [5, 13], g, drag: .95, spread: p.w * .36 });
    switch (eff) {
        case 'heal': case 'drain': up(u, [[134, 239, 172], WHITE, [34, 197, 94]]); glRing(u.x, u.y + u.h * .4, [134, 239, 172], u.w, 600, 5, .3); break;
        case 'guard': glRing(u.x, u.y, gc[1], u.w * .8, 500, 8); glRing(u.x, u.y, WHITE, u.w * .95, 620, 3); break;
        case 'haste': for (let i = 0; i < 30; i++) later(i * 12, () => emit({ x: u.x - u.w, y: u.y + (Math.random() - .5) * u.h, n: 1, c: [gc[0], gc[1], WHITE], speed: [700, 1200], ang: [-4, 4], life: [.25, .4], size: [2.5, 5], kind: 1 })); break;
        case 'power': up(u, [[246, 200, 95], WHITE, [255, 154, 46]], 44, -420); glRing(u.x, u.y + u.h * .4, [246, 200, 95], u.w * 1.1, 520, 7, .3); break;
        case 'burn': up(t, [[255, 154, 46], [255, 241, 184], [224, 52, 27]], 40, -380); break;
        case 'poison': emit({ x: t.x, y: t.y, n: 22, c: [[150, 70, 210], [96, 30, 150]], speed: [10, 80], ang: [-150, -30], life: [.9, 1.6], size: [26, 46], grow: 22, kind: 3, a: .55, spread: t.w * .3 }); up(t, [[180, 92, 240], [246, 216, 255]], 20, -120); break;
        case 'para': for (let k = 0; k < 6; k++) later(k * 70, () => { const an = Math.random() * 6.28; glBolt(t.x + Math.cos(an) * t.w * .4, t.y + Math.sin(an) * t.h * .4, t.x - Math.cos(an) * t.w * .3, t.y - Math.sin(an) * t.h * .3, [255, 228, 92], 130, 2.5); }); break;
        case 'freeze': emit({ x: t.x, y: t.y, n: 46, c: [WHITE, [189, 235, 255]], speed: [10, 110], life: [.7, 1.4], size: [3, 7], g: 50, spread: t.w * .4 }); glRing(t.x, t.y, [189, 235, 255], t.w * .8, 480, 5); break;
        case 'weaken': emit({ x: t.x, y: t.y - t.h * .4, n: 34, c: [[91, 63, 160], [40, 20, 80]], speed: [40, 200], ang: [70, 110], life: [.6, 1.2], size: [8, 18], g: 200, spread: t.w * .36, kind: 3, a: .7 }); break;
    }
    switch (eff) {
        case 'heal': ring(u, '#86EFAC'); rise(u, ['#86EFAC', '#fff', '#22C55E'], PLUS, 12); break;
        case 'drain': if (!still()) for (let i = 0; i < 9; i++) { const z = 12 + Math.random() * 8; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;border-radius:50%;background:radial-gradient(circle,#fff,#86EFAC 50%,#22C55E);box-shadow:0 0 10px #86EFAC`, [{ transform: `translate(${t.x + (Math.random() - .5) * 60}px,${t.y + (Math.random() - .5) * 60}px)`, opacity: 0 }, { transform: `translate(${(t.x + u.x) / 2 + (Math.random() - .5) * 120}px,${(t.y + u.y) / 2 - 60}px)`, opacity: 1, offset: .5 }, { transform: `translate(${u.x}px,${u.y}px) scale(.3)`, opacity: 0 }], 700, { delay: i * 50 }); } break;
        case 'guard': { const z = u.w * 1.15; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;background:linear-gradient(135deg,rgba(255,255,255,.75),${c1}88 50%,${c2}55);clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%);mix-blend-mode:screen`, [{ transform: `translate(${u.x}px,${u.y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${u.x}px,${u.y}px) scale(1)`, opacity: .95, offset: .3 }, { transform: `translate(${u.x}px,${u.y}px) scale(1)`, opacity: .8, offset: .75 }, { transform: `translate(${u.x}px,${u.y}px) scale(1.15)`, opacity: 0 }], 900); break; }
        case 'haste': for (let i = 0; i < 3; i++) { const z = u.w * (1 + i * .12); put(l, `width:${z}px;height:${z * .34}px;margin:-${z * .17}px 0 0 -${z / 2}px;border-radius:50%;border:4px solid transparent;border-top-color:${i % 2 ? '#fff' : c1};border-right-color:${c1};filter:drop-shadow(0 0 8px ${c1})`, [{ transform: `translate(${u.x}px,${u.y + u.h * (.3 - i * .3)}px) rotate(0deg)`, opacity: 0 }, { transform: `translate(${u.x}px,${u.y + u.h * (.3 - i * .3)}px) rotate(360deg)`, opacity: 1, offset: .5 }, { transform: `translate(${u.x}px,${u.y + u.h * (.3 - i * .3)}px) rotate(720deg)`, opacity: 0 }], 900, { delay: i * 90, easing: 'linear' }); } break;
        case 'power': ring(u, '#F6C85F'); rise(u, ['#F6C85F', '#fff', '#FF9A2E'], UP, 12); break;
        case 'burn': rise(t, ['#FF9A2E', '#FFF1B8', '#E0341B'], SHAPE.fire, 14); break;
        case 'poison': rise(t, ['#B45CF0', '#F6D8FF', '#6B1FA8'], 'border-radius:50%', 14); break;
        case 'para': if (!still()) for (let i = 0; i < 10; i++) { const an = Math.random() * 6.28, d = t.w * (.25 + Math.random() * .3); put(l, `width:14px;height:26px;margin:-13px 0 0 -7px;background:${i % 2 ? '#FFE45C' : '#fff'};${SHAPE.thunder};filter:drop-shadow(0 0 6px #FFE45C)`, [{ transform: `translate(${t.x + Math.cos(an) * d}px,${t.y + Math.sin(an) * d}px) rotate(${an * 57}deg)`, opacity: 0 }, { transform: `translate(${t.x + Math.cos(an) * d}px,${t.y + Math.sin(an) * d}px) rotate(${an * 57}deg)`, opacity: 1, offset: .2 }, { transform: `translate(${t.x + Math.cos(an) * d * 1.2}px,${t.y + Math.sin(an) * d * 1.2}px) rotate(${an * 57 + 30}deg)`, opacity: 0 }], 260, { delay: i * 70 }); } break;
        case 'freeze': { const z = t.w * 1.05; put(l, `width:${z}px;height:${z * 1.1}px;margin:-${z * .55}px 0 0 -${z / 2}px;background:linear-gradient(135deg,rgba(255,255,255,.9),#BDEBFFcc 45%,#6FB6E8aa);clip-path:polygon(50% 0,88% 22%,100% 62%,72% 100%,28% 100%,0 62%,12% 22%);mix-blend-mode:screen`, [{ transform: `translate(${t.x}px,${t.y}px) scale(.2)`, opacity: 0 }, { transform: `translate(${t.x}px,${t.y}px) scale(1)`, opacity: 1, offset: .25 }, { transform: `translate(${t.x}px,${t.y}px) scale(1)`, opacity: .9, offset: .8 }, { transform: `translate(${t.x}px,${t.y}px) scale(1.1)`, opacity: 0 }], 1000); break; }
        case 'weaken': rise(t, ['#5B3FA0', '#C9B8FF', '#1B1030'], DOWN, 12, false); break;
    }
}

/** 倒れた: 体が光の粒にほどけて上へ昇る */
export function vanish(at: Element | null, el: FxEl) {
    if (!at) return; const p = mid(at), [c0, c1] = C3(el); sndVanish();
    emit({ x: p.x, y: p.y, n: 70, c: [WHITE, c0, c1], speed: [30, 220], ang: [-150, -30], life: [.6, 1.5], size: [4, 12], g: -260, drag: .95, spread: p.w * .32 });
    emit({ x: p.x, y: p.y, n: 26, c: [c0, WHITE], speed: [200, 620], life: [.25, .55], size: [2, 4], kind: 1, drag: .92 });
    glRing(p.x, p.y + p.h * .4, c1, p.w * 1.1, 600, 5, .3); glRing(p.x, p.y, WHITE, p.w * .9, 420, 3);
}
/** 出てきた: 光の粒が集まって、足もとに輪が開く */
export function summon(at: Element | null, el: FxEl) {
    if (!at) return; const p = mid(at), [c0, c1] = C3(el), foot = p.y + p.h * .4; sndSummon();
    for (let i = 0; i < 36; i++) { const an = Math.random() * 6.28, d = p.w * (.7 + Math.random() * .5); emit({ x: p.x + Math.cos(an) * d, y: p.y + Math.sin(an) * d, n: 1, c: [c0, c1, WHITE], speed: [d * 2.4, d * 3], ang: [an * 57.3 + 180, an * 57.3 + 180], life: [.3, .38], size: [5, 11], drag: .985 }); }
    later(300, () => { emit({ x: p.x, y: foot, n: 30, c: [WHITE, c0, c1], speed: [160, 520], ang: [-110, -70], life: [.35, .8], size: [5, 14], grow: -8, spread: p.w * .25 }); emit({ x: p.x, y: p.y, n: 20, c: [c0, WHITE], speed: [240, 600], life: [.2, .45], size: [2, 4], kind: 1 }); glRing(p.x, foot, c1, p.w, 520, 6, .3); glRing(p.x, foot, WHITE, p.w * 1.4, 640, 3, .3); });
}
/** 戦いに入る瞬間: 黒い画面を斜めの一閃が割って、左右に開く。strong = 人との勝負(線が増える) */
export function encounter(el: FxEl, strong = false): number {
    const l = layer(); if (!l) return 0; const W = window.innerWidth, H = window.innerHeight, [c0, c1] = PALETTE[el], [g0, g1] = C3(el);
    if (still()) { put(l, 'inset:0;width:100%;height:100%;background:#07060c', [{ opacity: 1 }, { opacity: 0 }], 400, { easing: 'linear' }); return 400; }
    const hold = strong ? 520 : 300, open = 440, all = hold + open, k = hold / all;
    const half = (poly: string, tx: number, ty: number) => put(l, `inset:0;width:100%;height:100%;background:linear-gradient(135deg,#050409,#191226 55%,#050409);clip-path:${poly}`,
        [{ transform: 'translate(0px,0px)' }, { transform: 'translate(0px,0px)', offset: k, easing: 'cubic-bezier(.7,0,.25,1)' }, { transform: `translate(${tx}px,${ty}px)` }], all, { easing: 'linear' });
    half('polygon(0 0,101% 0,0 101%)', -W * .75, -H * .75); half('polygon(100% -1%,100% 100%,-1% 100%)', W * .75, H * .75);
    // 黒の上を走る細い線
    for (let i = 0; i < (strong ? 16 : 8); i++) { const y = Math.random() * H, w = W * (.3 + Math.random() * .5); put(l, `width:${w}px;height:${1 + Math.random() * 2}px;background:linear-gradient(90deg,transparent,${i % 2 ? c0 : '#fff'},transparent)`, [{ transform: `translate(${W}px,${y}px)`, opacity: .9 }, { transform: `translate(${-w}px,${y}px)`, opacity: .9 }], 200 + Math.random() * 160, { delay: Math.random() * (hold - 160), easing: 'linear' }); }
    if (strong) { focusLines({ x: W / 2, y: H / 2 }, c0, hold); later(hold - 300, () => { beam(0, 0, W, H, g1, 240, 10); sndWhoosh(0, .2); }); }
    sndWhoosh(hold - 170, .25); sndBoom(hold, strong ? 3 : 2);
    later(hold - 130, () => beam(0, H, W, 0, g0, 320, strong ? 26 : 18));
    later(hold, () => {
        flash(c0, 240);
        for (let i = 0; i <= 26; i++) { const t = i / 26; emit({ x: W * t, y: H * (1 - t), n: strong ? 7 : 4, c: [g0, g1, WHITE], speed: [120, 700], life: [.3, .8], size: [2, 5.5], g: 500, drag: .96, kind: 1 }); }
        glRing(W / 2, H / 2, WHITE, Math.max(W, H) * .7, 520, 8);
        rim(`${c1}aa`, 520);
    });
    return all;
}
/** 技を選んだ・決まった瞬間の構え。足もとに輪、下から粒、本体が光る */
export function ready(at: Element | null, el: FxEl, strong = false) {
    if (!at || still()) return; const b = mid(at), [c0, c1] = C3(el), fy = b.y + b.h * .42;
    glRing(b.x, fy, c1, b.w * (strong ? 1.6 : 1.1), strong ? 520 : 400, strong ? 6 : 4, .32);
    if (strong) glRing(b.x, fy, WHITE, b.w * 1.1, 380, 3, .32);
    emit({ x: b.x, y: fy, n: strong ? 36 : 14, c: [c0, c1, WHITE], speed: [80, strong ? 460 : 240], ang: [255, 285], life: [.35, .85], size: [2, 5], g: -220, kind: 1, spread: b.w * .45 });
    if (strong) emit({ x: b.x, y: b.y, n: 14, c: [c0, c1], speed: [20, 90], life: [.3, .6], size: [16, 34], grow: -30, a: .5, spread: b.w * .3 });
    (at as HTMLElement).animate([{ filter: 'brightness(1)' }, { filter: `brightness(${strong ? 1.9 : 1.35}) drop-shadow(0 0 ${strong ? 18 : 9}px ${PALETTE[el][1]})`, offset: .35 }, { filter: 'brightness(1)' }], { duration: strong ? 520 : 360, easing: 'linear' });
}
/** かかっている間ずっと出る粒(やけど・毒・しびれ・凍り)。戦いの画面から一定の間隔で呼ぶ */
export function ail(at: Element | null, k: 'burn' | 'poison' | 'para' | 'frozen') {
    if (!at || still()) return; const b = mid(at); const rx = () => b.x + (Math.random() - .5) * b.w * .7, ry = () => b.y + (Math.random() - .4) * b.h * .6;
    if (k === 'burn') emit({ x: rx(), y: b.y + b.h * .15, n: 3, c: [rgb('#FDBA74'), rgb('#F97316'), rgb('#FEF08A')], speed: [30, 120], ang: [255, 285], life: [.5, 1], size: [4, 10], grow: -6, g: -140, spread: b.w * .25 });
    else if (k === 'poison') emit({ x: rx(), y: b.y + b.h * .25, n: 2, c: [rgb('#C084FC'), rgb('#7E22CE')], speed: [20, 70], ang: [260, 280], life: [.7, 1.2], size: [6, 13], grow: 6, g: -70, a: .7 });
    else if (k === 'para') { const x = rx(), y = ry(); glBolt(x - 20, y - 16, x + 18, y + 18, rgb('#FDE047'), 150, 2.5); emit({ x, y, n: 5, c: [rgb('#FEF9C3')], speed: [120, 320], life: [.12, .26], size: [1.5, 3], kind: 1 }); }
    else emit({ x: rx(), y: ry(), n: 3, c: [rgb('#E0F2FE'), WHITE], speed: [5, 40], life: [.5, 1], size: [3, 7], grow: -5, g: 60 });
}
/** 進化の場面(2.6秒の絵の入れ替わりに合わせる): 光が渦を巻いて集まり、鼓動が3回、はじけて柱が立ち、きらめきが降る */
export function evolveFx(at: Element | null, el: FxEl) {
    if (!at || still()) return; const [c0, c1, c2] = C3(el), P = () => mid(at);
    sndEvolve();
    // 暗くするのは場面の側(Quest.tsx の q-evo-dark)。ここで上から幕をかけると、進化する体まで暗くなる
    // 渦を巻いて集まる(だんだん速く、近く)
    for (let t = 0; t < 1560; t += 60) later(t, () => {
        const p = P(), k = t / 1560, n = 5 + Math.round(k * 10);
        for (let i = 0; i < n; i++) { const an = Math.random() * 6.28, d = p.w * (1.5 - k * .6) * (.7 + Math.random() * .5); emit({ x: p.x + Math.cos(an) * d, y: p.y + Math.sin(an) * d, n: 1, c: [c0, c1, WHITE], speed: [d * (1.6 + k * 1.6), d * (2 + k * 2)], ang: [an * 57.3 + 180 + 28, an * 57.3 + 180 + 28], life: [.34, .44], size: [4, 10], drag: .985 }); }
        emit({ x: p.x, y: p.y + p.h * .45, n: 1 + Math.round(k * 3), c: [c0, WHITE], speed: [80, 300 + k * 300], ang: [262, 278], life: [.4, .9], size: [2, 4.5], g: -200, kind: 1, spread: p.w * .5 });
    });
    // 鼓動
    [520, 940, 1280].forEach((t, i) => later(t, () => { const p = P(); glRing(p.x, p.y, i === 2 ? WHITE : c1, p.w * (1 + i * .35), 420, 5 + i * 2); glRing(p.x, p.y + p.h * .42, c0, p.w * (1.2 + i * .3), 460, 4, .3); }));
    // はじける
    later(1640, () => {
        const p = P();
        flash(PALETTE[el][0], 320); focusLines(p, PALETTE[el][0], 520);
        const l = layer(); if (l) put(l, `width:${p.w * 1.1}px;height:${window.innerHeight * 1.2}px;margin:0 0 0 -${p.w * .55}px;background:linear-gradient(90deg,transparent,${PALETTE[el][1]} 24%,${PALETTE[el][0]} 50%,${PALETTE[el][1]} 76%,transparent);mix-blend-mode:screen;transform-origin:50% 100%;-webkit-mask-image:linear-gradient(180deg,#000 74%,transparent 99%);mask-image:linear-gradient(180deg,#000 74%,transparent 99%)`,
            [{ transform: `translate(${p.x}px,${p.y + p.h * .5 - window.innerHeight * 1.2}px) scaleX(.1)`, opacity: 0 }, { transform: `translate(${p.x}px,${p.y + p.h * .5 - window.innerHeight * 1.2}px) scaleX(1)`, opacity: .78, offset: .18 }, { transform: `translate(${p.x}px,${p.y + p.h * .5 - window.innerHeight * 1.2}px) scaleX(.7)`, opacity: .55, offset: .6 }, { transform: `translate(${p.x}px,${p.y + p.h * .5 - window.innerHeight * 1.2}px) scaleX(0)`, opacity: 0 }], 900, { easing: 'linear' });
        glRing(p.x, p.y, WHITE, p.w * 3, 700, 12); glRing(p.x, p.y, c1, p.w * 4.2, 950, 6); glRing(p.x, p.y + p.h * .42, c0, p.w * 2.6, 800, 6, .3);
        radial(p, c0, 48);
        emit({ x: p.x, y: p.y, n: 160, c: [c0, c1, c2, WHITE], speed: [200, 1200], life: [.5, 1.4], size: [2.5, 7], g: 600, drag: .965, kind: 1 });
        emit({ x: p.x, y: p.y, n: 46, c: [c0, c1, WHITE], speed: [40, 420], life: [.5, 1.2], size: [18, 46], grow: -22, drag: .9 });
    });
    // きらめきが降る
    for (let t = 1900; t < 3600; t += 90) later(t, () => { const p = P(); emit({ x: p.x, y: p.y - p.h * .9, n: 4, c: [WHITE, c0, c1], speed: [10, 90], ang: [70, 110], life: [.9, 1.6], size: [3, 7], grow: -3, g: 120, spread: p.w * 1.6 }); });
}
/** 勝った瞬間: 勝った子が跳ねて、足もとから光が噴き、画面の左右に火花の柱、斜めの光が走る。big = 人との勝負 */
export function victory(at: Element | null, el: FxEl, big = false) {
    const l = layer(); if (!l || !at || still()) return; const W = window.innerWidth, H = window.innerHeight, [c0, c1] = C3(el), GOLD: RGB = [255, 214, 110], p = mid(at);
    (at as HTMLElement).animate([{ translate: '0 0', scale: '1 1' }, { translate: '0 6px', scale: '1.08 .9', offset: .1 }, { translate: '0 -34px', scale: '.95 1.08', offset: .3 }, { translate: '0 0', scale: '1.06 .94', offset: .5 }, { translate: '0 -18px', scale: '.98 1.04', offset: .68 }, { translate: '0 0', scale: '1 1' }], { duration: 900, easing: 'ease-out' });
    put(l, `width:${W * .5}px;height:${H * 2}px;margin:-${H}px 0 0 0;background:linear-gradient(90deg,transparent,rgba(255,246,200,.4) 45%,rgba(255,246,200,.85) 50%,rgba(255,246,200,.4) 55%,transparent);mix-blend-mode:screen`, [{ transform: `translate(${-W * .7}px,${H / 2}px) rotate(24deg)`, opacity: .75 }, { transform: `translate(${W * 1.2}px,${H / 2}px) rotate(24deg)`, opacity: .75 }], 620, { easing: 'cubic-bezier(.4,0,.2,1)' });
    glRing(p.x, p.y + p.h * .42, GOLD, p.w * 2.2, 700, 7, .3); glRing(p.x, p.y, WHITE, p.w * 1.6, 520, 5);
    for (let t = 0; t < (big ? 1500 : 900); t += 70) later(t, () => {
        const q = mid(at);
        emit({ x: q.x, y: q.y + q.h * .42, n: 7, c: [GOLD, c0, WHITE], speed: [240, 620], ang: [250, 290], life: [.5, 1], size: [2.5, 6], g: 520, kind: 1, spread: q.w * .4 });
        for (const x of [W * .08, W * .92]) emit({ x, y: H * .98, n: big ? 15 : 8, c: [GOLD, c1, WHITE], speed: [520, 1100], ang: [x < W / 2 ? 272 : 258, x < W / 2 ? 292 : 278], life: [.6, 1.2], size: [2.5, 6.5], g: 900, drag: .985, kind: 1 });
    });
    rim('rgba(246,200,95,.8)', 900);
}
/** その土地の空気。戦いのあいだ、一定の間隔で呼ぶ(1回に1〜3粒。目立たせない) */
export type Air = 'leaf' | 'sea' | 'gear' | 'snow' | 'royal';
export function ambient(air: Air) {
    if (still() || document.hidden) return; const W = window.innerWidth, H = window.innerHeight, x = Math.random() * W;
    if (air === 'leaf') { emit({ x, y: Math.random() * H * .6 - 10, n: 3, c: [[134, 239, 172], [74, 222, 128], [253, 224, 71]], speed: [50, 130], ang: [60, 120], life: [3, 5], size: [5, 10], g: 6, drag: .999, a: .9, spread: 30 }); if (Math.random() < .3) emit({ x, y: H * (.3 + Math.random() * .4), n: 1, c: [[254, 240, 138]], speed: [4, 18], life: [1.6, 2.6], size: [6, 10], drag: .99, a: 1 }); }
    else if (air === 'sea') { emit({ x, y: H * (.45 + Math.random() * .55), n: 2, c: [[186, 230, 253], [125, 211, 252], WHITE], speed: [30, 90], ang: [250, 290], life: [2.4, 4], size: [4, 8], g: -8, drag: .999, a: .8, spread: 30 }); }
    else if (air === 'gear') { emit({ x, y: Math.random() * H * .7, n: 2, c: [[253, 230, 138], [217, 119, 6]], speed: [4, 22], life: [2.4, 4], size: [3, 6], drag: .995, a: .9, spread: 20 }); if (Math.random() < .2) emit({ x, y: Math.random() * H * .5, n: 3, c: [[254, 243, 199]], speed: [80, 220], life: [.15, .3], size: [1.2, 2.2], kind: 1 }); }
    else if (air === 'snow') { emit({ x, y: Math.random() * H * .6 - 10, n: 4, c: [WHITE, [224, 242, 254]], speed: [70, 170], ang: [70, 115], life: [3, 5], size: [3, 7], g: 4, drag: .999, a: .9, spread: 40, kind: 3 }); }
    else { emit({ x, y: H * (.45 + Math.random() * .55), n: 2, c: [[253, 224, 71], [251, 191, 36], [254, 215, 170]], speed: [30, 90], ang: [255, 285], life: [2.5, 4.5], size: [3.5, 7], g: -10, drag: .999, a: .9, spread: 30 }); }
}
/** 伝説の相手が現れる: 空が暗くなり、光の柱と稲妻が3度落ち、波が広がる。返す数字 = かかるミリ秒 */
export function grandEntry(at: Element | null, el: FxEl, root: Element | null): number {
    const l = layer(); if (!l || !at) return 0; if (still()) { summon(at, el); return 300; }
    const [c0, c1, c2] = C3(el), H = window.innerHeight, P = () => mid(at);
    dim('rgba(3,2,10,1)', 2300, .82); sndCutin(0);
    (at as HTMLElement).animate([{ opacity: 0, filter: 'brightness(0)' }, { opacity: 0, filter: 'brightness(0)', offset: .5 }, { opacity: 1, filter: 'brightness(0)', offset: .62 }, { opacity: 1, filter: 'brightness(0)', offset: .82 }, { opacity: 1, filter: 'brightness(3)', offset: .86 }, { opacity: 1, filter: 'brightness(1)' }], { duration: 2200, easing: 'linear' });
    // 渦を巻いて集まる闇と光
    for (let t = 0; t < 1100; t += 50) later(t, () => { const p = P(); for (let i = 0; i < 5; i++) { const an = Math.random() * 6.28, d = p.w * (1.9 - t / 1100); emit({ x: p.x + Math.cos(an) * d, y: p.y + Math.sin(an) * d, n: 1, c: [c0, c1, c2], speed: [d * 2.2, d * 2.8], ang: [an * 57.3 + 180 + 30, an * 57.3 + 180 + 30], life: [.36, .46], size: [5, 12], drag: .985 }); } });
    [1100, 1400, 1700].forEach((t, i) => later(t, () => {
        const p = P(), x = p.x + (i - 1) * p.w * .35;
        sndElement('thunder', 0); sndBoom(0, 2 + (i === 2 ? 1 : 0));
        glBolt(x + (Math.random() - .5) * 120, -20, x, p.y + p.h * .3, WHITE, 320, 7); glBolt(x + (Math.random() - .5) * 200, -20, x, p.y + p.h * .3, c0, 360, 5);
        beam(x, -20, x, p.y + p.h * .45, c1, 380, 26 + i * 10);
        flash(PALETTE[el][0], 180); shake(root, 2 + (i === 2 ? 1 : 0));
        glRing(p.x, p.y + p.h * .42, c0, p.w * (2 + i * .8), 620, 7, .3);
        emit({ x, y: p.y + p.h * .4, n: 40, c: [c0, c1, WHITE], speed: [200, 800], ang: [200, 340], life: [.3, .8], size: [2.5, 6], g: 900, kind: 1 });
    }));
    later(1880, () => {
        const p = P(); focusLines(p, PALETTE[el][0], 520); invert(80);
        glRing(p.x, p.y, WHITE, p.w * 3.4, 760, 12); glRing(p.x, p.y, c1, Math.max(window.innerWidth, H) * .9, 1000, 6);
        radial(p, c0, 48);
        emit({ x: p.x, y: p.y, n: 140, c: [c0, c1, c2, WHITE], speed: [200, 1200], life: [.5, 1.3], size: [2.5, 7], g: 500, drag: .965, kind: 1 });
        rim(`${PALETTE[el][1]}cc`, 900);
    });
    return 2300;
}
/** 封じる(1.7秒): 当たった瞬間に白く光り、野生が光の粒になって札へ吸いこまれ、札が3回鼓動して、はじける */
export function sealFx(mon: Element | null, card: Element | null, el: FxEl) {
    if (!mon || still()) return; const [c0, c1, c2] = C3(el), M = () => mid(mon), Cd = () => (card && card.isConnected ? mid(card) : M());
    const m = M(); glRing(m.x, m.y, WHITE, m.w * 1.6, 420, 8); radial(m, c0, 28); sndVanish(0);
    for (let t = 0; t < 900; t += 40) later(t, () => {
        const a = M(), b = Cd();
        for (let i = 0; i < 9; i++) { const an = Math.random() * 6.28, d = a.w * (.5 + Math.random() * .7), x = b.x + Math.cos(an) * d, y = b.y + Math.sin(an) * d, life = .32 + Math.random() * .16, sp = d / life * 1.05, back = an * 57.3 + 180 + 24; emit({ x, y, n: 1, c: [c0, c1, WHITE], speed: [sp, sp], ang: [back, back], life: [life, life], size: [6, 14], drag: .99 }); }
    });
    [950, 1200, 1450].forEach((t, i) => later(t, () => { const b = Cd(); glRing(b.x, b.y, i === 2 ? WHITE : c1, b.w * (1.4 + i * .5), 380, 5); emit({ x: b.x, y: b.y, n: 12, c: [c0, WHITE], speed: [80, 280], life: [.2, .45], size: [2, 4], kind: 1 }); snd('charge', 0, { vol: .5, rate: 1 + i * .15 }); }));   // 3回 同じ高さで鳴っていた → だんだん高く
    later(1680, () => {
        const b = Cd(); sndBoom(0, 3); focusLines(b, PALETTE[el][0], 480);
        glRing(b.x, b.y, WHITE, b.w * 4, 700, 12); glRing(b.x, b.y, c1, b.w * 6, 950, 6); radial(b, c0, 44);
        emit({ x: b.x, y: b.y, n: 140, c: [c0, c1, c2, WHITE], speed: [200, 1200], life: [.5, 1.3], size: [2.5, 7], g: 600, drag: .965, kind: 1 });
        emit({ x: b.x, y: b.y, n: 40, c: [c0, c1, WHITE], speed: [40, 400], life: [.5, 1.1], size: [16, 40], grow: -20, drag: .9 });
    });
}
/** 投げた札の尾(飛んでいるあいだ、札の位置に粒を残す) */
export function trailOf(at: Element | null, ms = 380) {
    if (!at || still()) return;
    for (let t = 0; t < ms; t += 24) later(t, () => { if (!at.isConnected) return; const p = mid(at); emit({ x: p.x, y: p.y, n: 3, c: [WHITE, [253, 230, 138], [186, 230, 253]], speed: [10, 80], life: [.25, .5], size: [5, 12], grow: -14, spread: 8 }); });
}
/** 結果の表でレベルが上がった行: 光が横に走って、火花が立つ */
export function levelFx(at: Element | null) {
    if (!at || still()) return; const r = at.getBoundingClientRect(), y = r.top + r.height / 2, G: RGB = [255, 214, 110];
    beam(r.left, y, r.right, y, G, 340, r.height * .32); sndAura(true, 0);
    for (let i = 0; i <= 10; i++) later(i * 22, () => emit({ x: r.left + (r.width * i) / 10, y: r.bottom - 4, n: 5, c: [G, WHITE], speed: [120, 420], ang: [255, 285], life: [.35, .8], size: [2, 4.5], g: 500, kind: 1 }));
    glRing(r.left + 33, y, G, 60, 460, 4);
}
/** スロットの台の光。リーチ = 輪と火花 / スーパーリーチ = 輪が重なって左右から光が走る / 復活 = 落雷 / 当たり = 金の大爆発と火花の雨 */
export function slotFx(at: Element | null, k: 'reach' | 'super' | 'revive' | 'jack') {
    if (!at || still()) return; const r = at.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, w = r.width, G: RGB = [255, 214, 110];
    if (k === 'reach') { glRing(x, y, G, w * .9, 480, 5, .45); emit({ x, y: r.bottom, n: 22, c: [G, WHITE], speed: [120, 380], ang: [250, 290], life: [.4, .9], size: [2, 4.5], g: 300, kind: 1, spread: w * .45 }); return; }
    if (k === 'super') {
        sndCharge(0);
        for (let i = 0; i < 5; i++) later(i * 230, () => { glRing(x, y, i % 2 ? WHITE : G, w * (1 + i * .18), 420, 4, .45); emit({ x: r.left - 30, y, n: 8, c: [G, WHITE], speed: [300, 700], ang: [-14, 14], life: [.25, .5], size: [2, 4], kind: 1, spread: r.height * .4 }); emit({ x: r.right + 30, y, n: 8, c: [G, WHITE], speed: [300, 700], ang: [166, 194], life: [.25, .5], size: [2, 4], kind: 1, spread: r.height * .4 }); });
        return;
    }
    if (k === 'revive') { sndElement('thunder', 0); flash('#fff', 200); glBolt(x + (Math.random() - .5) * 80, -20, x, y, [253, 224, 71], 340, 6); glRing(x, y, WHITE, w * 1.4, 520, 8); emit({ x, y, n: 60, c: [G, WHITE, [253, 224, 71]], speed: [200, 800], life: [.3, .8], size: [2, 5], g: 600, kind: 1 }); return; }
    sndBoom(0, 3); flash('#FFF6C8', 260); focusLines({ x, y }, '#F6C85F', 520);
    glRing(x, y, WHITE, Math.max(160, w * 1.6), 600, 10); glRing(x, y, G, Math.max(260, w * 2.6), 860, 6); radial({ x, y }, G, 44);
    emit({ x, y, n: 150, c: [G, WHITE, [253, 186, 116]], speed: [200, 1100], life: [.5, 1.4], size: [2.5, 7], g: 800, drag: .965, kind: 1 });
    emit({ x, y, n: 30, c: [G, WHITE], speed: [40, 360], life: [.5, 1.1], size: [16, 40], grow: -20, drag: .9 });
    for (let t = 200; t < 1800; t += 90) later(t, () => { const q = at.isConnected ? at.getBoundingClientRect() : r; emit({ x: q.left + Math.random() * q.width, y: q.top, n: 5, c: [G, WHITE], speed: [160, 520], ang: [240, 300], life: [.6, 1.1], size: [2.5, 6], g: 900, kind: 1 }); });
}
