/**
 * 旅の戦いの演出。本人(2026-12-08)「ビジュアルを改善 もっとたのしく もっとエフェクト面白く」。
 * 画面のいちばん上に1枚の層を置いて、そこに光・粒・数字を出す。出したものは自分で消える。
 *   strike: 攻める側が踏みこむ → 属性の弾が飛ぶ → 当たった所で輪と粒がはじける → 受けた側がのけぞって白く光る → 画面がゆれる
 *   burst:  その場ではじける(封じた・箱を開けた・勝った)
 * 属性ごとに弾と粒の形がちがう(炎=火の粉が上へ / 水=しずくが落ちる / 草=葉が回る / 雷=折れ線 / 氷=とがった欠片 / ほかは光の粒)。
 */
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
    put(l, `width:${90 * power}px;height:${90 * power}px;margin:-${45 * power}px 0 0 -${45 * power}px;border-radius:50%;background:radial-gradient(circle,#fff 0,${c0} 30%,${c1} 55%,transparent 70%);mix-blend-mode:screen`,
        [{ transform: `translate(${p.x}px,${p.y}px) scale(.2)`, opacity: 1 }, { transform: `translate(${p.x}px,${p.y}px) scale(1.5)`, opacity: 0 }], 380);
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
    const l = layer(); if (!l) return;
    const d = put(l, `transform-origin:50% 50%;font-family:"Arial Black",Arial,sans-serif;font-weight:900;font-size:${26 + power * 8}px;line-height:1;letter-spacing:1px;color:${c0};white-space:nowrap;-webkit-text-stroke:2px ${c2};paint-order:stroke fill;text-shadow:0 3px 0 rgba(0,0,0,.65),0 0 16px ${c2}`,
        [{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.3) rotate(-10deg)`, opacity: 0 },
            { transform: `translate(${x}px,${y - 18}px) translate(-50%,-50%) scale(1.35) rotate(4deg)`, opacity: 1, offset: .22 },
            { transform: `translate(${x}px,${y - 24}px) translate(-50%,-50%) scale(1) rotate(0deg)`, opacity: 1, offset: .4 },
            { transform: `translate(${x}px,${y - 30}px) translate(-50%,-50%) scale(1) rotate(0deg)`, opacity: 1, offset: .75 },
            { transform: `translate(${x}px,${y - 62}px) translate(-50%,-50%) scale(.9)`, opacity: 0 }], 1000);
    d.textContent = text;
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
    put(l, `inset:0;width:100%;height:100%;box-shadow:inset 0 0 90px 24px ${color}`, [{ opacity: 0 }, { opacity: .95, offset: .2 }, { opacity: 0 }], ms);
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
    // 当たり
    window.setTimeout(() => {
        burst(to, el, power, o.text);
        if (!quiet) (to as HTMLElement).animate([{ translate: '0 0', filter: 'brightness(4) saturate(0)' }, { translate: `${dx / len * 22}px ${dy / len * 22}px`, rotate: `${dx > 0 ? 9 : -9}deg`, filter: 'brightness(2.2)', offset: .25 }, { translate: `${-dx / len * 8}px ${-dy / len * 8}px`, rotate: `${dx > 0 ? -4 : 4}deg`, filter: 'brightness(1.3)', offset: .6 }, { translate: '0 0', rotate: '0deg', filter: 'brightness(1)' }], { duration: 480, easing: 'ease-out' });
        shake(o.root ?? document.querySelector('[data-fx-root]'), power);
        rim(o.hurt ? 'rgba(220,38,38,.75)' : `${c1}99`, o.hurt ? 520 : 360);
    }, d0 + T - 20);
}

/** 紙ふぶき(勝ち・封じた) */
export function confetti(el: FxEl = 'light', n = 46) {
    const l = layer(); if (!l || still()) return;
    const W = window.innerWidth, H = window.innerHeight;
    const cols = [...PALETTE[el], '#FFF6C8', '#F6C85F', '#FFFFFF'];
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
function flash(color = '#fff', ms = 160) { const l = layer(); if (!l || still()) return; put(l, `inset:0;width:100%;height:100%;background:${color};mix-blend-mode:screen`, [{ opacity: .85 }, { opacity: 0 }], ms, { easing: 'ease-out' }); }
function recoil(to: Element, dx: number, dy: number, power: number) {
    if (still()) return; const len = Math.hypot(dx, dy) || 1, k = 14 + power * 6;
    (to as HTMLElement).animate([{ translate: '0 0', filter: 'brightness(4) saturate(0)' }, { translate: `${dx / len * k}px ${dy / len * k}px`, rotate: `${dx > 0 ? 8 : -8}deg`, filter: 'brightness(2)', offset: .25 }, { translate: `${-dx / len * 6}px ${-dy / len * 6}px`, rotate: '0deg', filter: 'none', offset: .6 }, { translate: '0 0', filter: 'none' }], { duration: 420, easing: 'ease-out' });
}
function lunge(from: Element, dx: number, dy: number, far = 30) {
    if (still()) return; const len = Math.hypot(dx, dy) || 1;
    (from as HTMLElement).animate([{ translate: '0 0', scale: '1' }, { translate: `${-dx / len * 12}px ${-dy / len * 12}px`, scale: '.93', offset: .25 }, { translate: `${dx / len * far}px ${dy / len * far}px`, scale: '1.1', offset: .5 }, { translate: '0 0', scale: '1' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' });
}
type CastO = { power?: number; text?: string; root?: Element | null; hurt?: boolean; name?: string; img?: string };
/** 属性ごとの動き。t0 = 始めるまでの待ち、s = 大きさ。返すのは当たる時刻(t0 から) */
function pattern(l: HTMLElement, el: FxEl, a: { x: number; y: number }, b: { x: number; y: number; w: number; h: number }, t0: number, s: number): number {
    const [c0, c1, c2] = PALETTE[el];
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) * 180 / Math.PI, nx = -dy / len, ny = dx / len;
    const T = (x: number, y: number, extra = '') => `translate(${x}px,${y}px) ${extra}`;
    switch (el) {
        case 'fire': {
            for (let i = 0; i < 3; i++) {
                const sz = (34 + i * 8) * s, bow = (i - 1) * 70;
                put(l, `width:${sz}px;height:${sz}px;margin:-${sz / 2}px 0 0 -${sz / 2}px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff,${c0} 30%,${c1} 60%,${c2});box-shadow:0 0 24px 8px ${c1}`,
                    [{ transform: T(a.x, a.y, 'scale(.3)'), opacity: 0 }, { transform: T(a.x + dx * .5 + nx * bow, a.y + dy * .5 + ny * bow - 30, 'scale(1.1)'), opacity: 1, offset: .5 }, { transform: T(b.x, b.y, 'scale(.9)'), opacity: 1 }], 300, { delay: t0 + i * 90, easing: 'ease-in' });
            }
            const w = 96 * s, h = 150 * s;   // 火柱
            const FLAME = 'clip-path:polygon(50% 0,60% 16%,56% 28%,72% 18%,69% 42%,86% 36%,80% 66%,94% 100%,6% 100%,20% 66%,14% 36%,31% 42%,28% 18%,44% 28%,40% 16%)';
            put(l, `width:${w * 2.2}px;height:${w * 1.1}px;margin:-${w * .55}px 0 0 -${w * 1.1}px;border-radius:50%;background:radial-gradient(ellipse,${c0},${c1}aa 40%,transparent 70%)`, [{ transform: T(b.x, b.y + b.h * .4, 'scale(.3)'), opacity: 0 }, { transform: T(b.x, b.y + b.h * .4, 'scale(1)'), opacity: 1, offset: .3 }, { transform: T(b.x, b.y + b.h * .4, 'scale(1.3)'), opacity: 0 }], 560, { delay: t0 + 420 });
            for (let k = 0; k < 3; k++) { const ww = w * [1, .7, .4][k], hh = h * [1, .82, .6][k]; put(l, `width:${ww}px;height:${hh}px;margin:-${hh}px 0 0 -${ww / 2}px;transform-origin:50% 100%;${FLAME};background:${[`linear-gradient(0deg,${c1} 0,${c2} 70%,${c2})`, `linear-gradient(0deg,${c0} 0,${c1} 80%)`, 'linear-gradient(0deg,#fff 0,#FFF6C8 60%,' + c0 + ')'][k]}`,
                [{ transform: T(b.x, b.y + b.h * .45, 'scaleY(0) scaleX(.5)'), opacity: 1 }, { transform: T(b.x, b.y + b.h * .45, 'scaleY(1.1) scaleX(1)'), opacity: 1, offset: .35 }, { transform: T(b.x, b.y + b.h * .45, 'scaleY(1.25) scaleX(.8)'), opacity: .9, offset: .7 }, { transform: T(b.x, b.y + b.h * .45, 'scaleY(1.4) scaleX(.3)'), opacity: 0 }], 560, { delay: t0 + 420 + k * 30, easing: 'linear' }); }
            if (!still()) for (let i = 0; i < 12; i++) { const z = 6 + Math.random() * 8, ox = (Math.random() - .5) * 90 * s; put(l, `width:${z}px;height:${z * 1.4}px;margin:-${z / 2}px;background:${i % 2 ? c0 : c1};${SHAPE.fire};box-shadow:0 0 8px ${c1}`, [{ transform: T(b.x + ox, b.y + b.h * .3), opacity: 1 }, { transform: T(b.x + ox * 1.4, b.y - 120 - Math.random() * 110, 'scale(.2)'), opacity: 0 }], 600 + Math.random() * 300, { delay: t0 + 430 + Math.random() * 160 }); }
            return 440;
        }
        case 'water': {
            for (let i = 0; i < 16; i++) { const z = (10 + (i % 4) * 4) * s, w = Math.sin(i * 1.3) * 14; put(l, `width:${z * 1.8}px;height:${z}px;margin:-${z / 2}px 0 0 -${z}px;border-radius:50%;background:linear-gradient(90deg,transparent,${c1},${c0},#fff);box-shadow:0 0 10px ${c1}`, [{ transform: T(a.x, a.y, `rotate(${ang}deg) scale(.4)`), opacity: 0 }, { transform: T(a.x + dx * .2 + nx * w, a.y + dy * .2 + ny * w, `rotate(${ang}deg)`), opacity: 1, offset: .2 }, { transform: T(b.x - nx * w, b.y - ny * w, `rotate(${ang}deg) scale(1.2)`), opacity: 1 }], 260, { delay: t0 + i * 16, easing: 'linear' }); }
            if (!still()) for (let i = 0; i < 12; i++) { const z = 7 + Math.random() * 9, ox = (Math.random() - .5) * 170 * s, up = 70 + Math.random() * 110; put(l, `width:${z}px;height:${z * 1.3}px;margin:-${z / 2}px;background:${i % 3 ? c1 : c0};${SHAPE.water}`, [{ transform: T(b.x, b.y), opacity: 1 }, { transform: T(b.x + ox * .6, b.y - up), opacity: 1, offset: .45 }, { transform: T(b.x + ox, b.y + 60), opacity: 0 }], 700, { delay: t0 + 330 + Math.random() * 120, easing: 'ease-out' }); }
            put(l, `width:${170 * s}px;height:${46 * s}px;margin:-${23 * s}px 0 0 -${85 * s}px;border-radius:50%;border:4px solid ${c0};box-shadow:0 0 14px ${c1}`, [{ transform: T(b.x, b.y + b.h * .35, 'scale(.2)'), opacity: 1 }, { transform: T(b.x, b.y + b.h * .35, 'scale(1.5)'), opacity: 0 }], 520, { delay: t0 + 340 });
            return 350;
        }
        case 'grass': {
            for (let i = 0; i < 8; i++) { const z = (22 + (i % 3) * 7) * s, side = i % 2 ? 1 : -1, bow = side * (50 + i * 9); put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;background:linear-gradient(135deg,${c0},${c1} 50%,${c2});${SHAPE.grass};box-shadow:0 0 8px ${c1}`, [{ transform: T(a.x, a.y, 'rotate(0deg) scale(.4)'), opacity: 0 }, { transform: T(a.x + dx * .5 + nx * bow, a.y + dy * .5 + ny * bow, 'rotate(360deg)'), opacity: 1, offset: .5 }, { transform: T(b.x, b.y, 'rotate(720deg) scale(.8)'), opacity: 1 }], 380, { delay: t0 + i * 28, easing: 'ease-in-out' }); }
            for (let k = 0; k < 2; k++) put(l, `width:${200 * s}px;height:${14 * s}px;margin:-${7 * s}px 0 0 -${100 * s}px;border-radius:50%;background:linear-gradient(90deg,transparent,${c1} 15%,#fff 40%,#fff 60%,${c1} 85%,transparent);box-shadow:0 0 18px 4px ${c1}`, [{ transform: T(b.x, b.y, `rotate(${k ? 45 : -45}deg) scaleX(0)`), opacity: 1 }, { transform: T(b.x, b.y, `rotate(${k ? 45 : -45}deg) scaleX(1)`), opacity: 1, offset: .4 }, { transform: T(b.x, b.y, `rotate(${k ? 45 : -45}deg) scaleX(1.1)`), opacity: 0 }], 300, { delay: t0 + 400 + k * 70 });
            return 430;
        }
        case 'thunder': {
            dim('rgba(6,8,30,1)', 560, .55);
            const H = b.y + 20, w = 70 * s;
            for (let k = 0; k < 3; k++) put(l, `width:${w - k * 14}px;height:${H}px;margin:0 0 0 -${(w - k * 14) / 2}px;transform-origin:50% 0;background:${k === 2 ? '#fff' : k ? c1 : c2};box-shadow:0 0 26px 6px ${c1};clip-path:polygon(40% 0,62% 0,48% 22%,72% 22%,40% 48%,64% 48%,30% 76%,54% 76%,44% 100%,34% 100%,40% 80%,18% 80%,48% 52%,26% 52%,54% 26%,32% 26%)`,
                [{ transform: T(b.x + (k - 1) * 6, 0, 'scaleY(0)'), opacity: 1 }, { transform: T(b.x + (k - 1) * 6, 0, 'scaleY(1)'), opacity: 1, offset: .3 }, { transform: T(b.x + (k - 1) * 6, 0, 'scaleY(1)'), opacity: .2, offset: .5 }, { transform: T(b.x + (k - 1) * 6, 0, 'scaleY(1)'), opacity: 1, offset: .65 }, { transform: T(b.x + (k - 1) * 6, 0, 'scaleY(1)'), opacity: 0 }], 360, { delay: t0 + 200, easing: 'linear' });
            window.setTimeout(() => flash('#FFFBE0', 200), t0 + 280);
            if (!still()) for (let i = 0; i < 8; i++) { const an = Math.random() * 360, d = 50 + Math.random() * 60; put(l, `width:${18 * s}px;height:${30 * s}px;margin:-15px 0 0 -9px;background:${i % 2 ? c1 : '#fff'};${SHAPE.thunder}`, [{ transform: T(b.x, b.y, `rotate(${an}deg)`), opacity: 1 }, { transform: T(b.x + Math.cos(an) * d, b.y + Math.sin(an) * d, `rotate(${an}deg) scale(.3)`), opacity: 0 }], 380, { delay: t0 + 300 }); }
            return 300;
        }
        case 'ice': {
            for (let i = 0; i < 6; i++) { const z = (22 + (i % 3) * 8) * s, ox = (i - 2.5) * 30 * s; put(l, `width:${z * .5}px;height:${z * 1.8}px;margin:-${z}px 0 0 -${z * .25}px;background:linear-gradient(180deg,#fff,${c1} 60%,${c2});clip-path:polygon(50% 100%,100% 20%,70% 0,30% 0,0 20%);box-shadow:0 0 12px ${c1}`, [{ transform: T(b.x + ox - 60, b.y - 320, 'rotate(12deg)'), opacity: 0 }, { transform: T(b.x + ox - 30, b.y - 160, 'rotate(12deg)'), opacity: 1, offset: .4 }, { transform: T(b.x + ox, b.y + b.h * .2, 'rotate(12deg)'), opacity: 1, offset: .9 }, { transform: T(b.x + ox, b.y + b.h * .25, 'rotate(12deg) scaleY(.4)'), opacity: 0 }], 330, { delay: t0 + i * 45, easing: 'ease-in' }); }
            const z = 150 * s;
            put(l, `width:${z}px;height:${z * 1.2}px;margin:-${z * .6}px 0 0 -${z / 2}px;background:linear-gradient(135deg,rgba(255,255,255,.95),${c1} 45%,${c2});clip-path:polygon(50% 0,85% 25%,100% 60%,70% 100%,30% 100%,0 60%,15% 25%);mix-blend-mode:screen`, [{ transform: T(b.x, b.y, 'scale(.2)'), opacity: 0 }, { transform: T(b.x, b.y, 'scale(1)'), opacity: .95, offset: .3 }, { transform: T(b.x, b.y, 'scale(1)'), opacity: .95, offset: .7 }, { transform: T(b.x, b.y, 'scale(1.5)'), opacity: 0 }], 520, { delay: t0 + 380 });
            return 470;
        }
        case 'earth': {
            for (let i = 0; i < 4; i++) { const w = (54 + (i % 2) * 22) * s, h = (120 + (i % 3) * 36) * s, ox = (i - 1.5) * 48 * s; put(l, `width:${w}px;height:${h}px;margin:-${h}px 0 0 -${w / 2}px;transform-origin:50% 100%;background:linear-gradient(100deg,${c0},${c1} 40%,${c2});clip-path:polygon(50% 0,78% 40%,100% 100%,0 100%,24% 46%);filter:drop-shadow(0 0 6px rgba(0,0,0,.5))`, [{ transform: T(b.x + ox, b.y + b.h * .5, 'scaleY(0)'), opacity: 1 }, { transform: T(b.x + ox, b.y + b.h * .5, 'scaleY(1.1)'), opacity: 1, offset: .3 }, { transform: T(b.x + ox, b.y + b.h * .5, 'scaleY(1)'), opacity: 1, offset: .7 }, { transform: T(b.x + ox, b.y + b.h * .5, 'scaleY(.2)'), opacity: 0 }], 560, { delay: t0 + 200 + i * 45, easing: 'cubic-bezier(.2,1.5,.4,1)' }); }
            if (!still()) for (let i = 0; i < 10; i++) { const z = 22 + Math.random() * 26, side = i % 2 ? 1 : -1; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;border-radius:50%;background:rgba(201,170,120,.75);filter:blur(4px)`, [{ transform: T(b.x, b.y + b.h * .45), opacity: .9 }, { transform: T(b.x + side * (60 + Math.random() * 90), b.y + b.h * .45 - Math.random() * 30, 'scale(2)'), opacity: 0 }], 650, { delay: t0 + 220 + Math.random() * 150 }); }
            return 290;
        }
        case 'sky': {
            const dir = dx >= 0 ? 1 : -1;
            for (let i = 0; i < 3; i++) { const z = (110 + i * 30) * s, oy = (i - 1) * 34 * s; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;border-radius:50%;border:${7 * s}px solid transparent;border-${dir > 0 ? 'right' : 'left'}-color:${i === 1 ? '#fff' : c1};filter:drop-shadow(0 0 10px ${c1})`, [{ transform: T(a.x, a.y + oy, 'scale(.4)'), opacity: 0 }, { transform: T(a.x + dx * .3, a.y + dy * .3 + oy, 'scale(.8)'), opacity: 1, offset: .25 }, { transform: T(b.x, b.y + oy, 'scale(1)'), opacity: 1, offset: .7 }, { transform: T(b.x + dir * 150, b.y + dy / len * 100 + oy, 'scale(1.2)'), opacity: 0 }], 400, { delay: t0 + i * 70, easing: 'ease-in' }); }
            if (!still()) for (let i = 0; i < 9; i++) { const w = 60 + Math.random() * 120, y = b.y + (Math.random() - .5) * 160 * s; put(l, `width:${w}px;height:2.5px;margin:0 0 0 -${w / 2}px;background:linear-gradient(90deg,transparent,${c0},transparent)`, [{ transform: T(b.x - dir * 180, y), opacity: 0 }, { transform: T(b.x, y), opacity: 1, offset: .5 }, { transform: T(b.x + dir * 200, y), opacity: 0 }], 320, { delay: t0 + 180 + Math.random() * 200, easing: 'linear' }); }
            return 320;
        }
        case 'poison': {
            for (let i = 0; i < 5; i++) { const z = (20 + (i % 3) * 8) * s, ox = (i - 2) * 22; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,${c0} 25%,${c1} 60%,${c2});box-shadow:0 0 12px ${c1};opacity:.92`, [{ transform: T(a.x, a.y, 'scale(.4)'), opacity: 0 }, { transform: T(a.x + dx * .5 + ox, a.y + dy * .5 - 150, 'scale(1)'), opacity: 1, offset: .5 }, { transform: T(b.x + ox, b.y, 'scale(1.3)'), opacity: 1 }], 430, { delay: t0 + i * 55, easing: 'cubic-bezier(.3,0,.7,1)' }); }
            for (let i = 0; i < 5; i++) { const z = (100 + Math.random() * 80) * s, ox = (Math.random() - .5) * 100, oy = (Math.random() - .5) * 60; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;border-radius:50%;background:radial-gradient(circle,${c1}cc,${c2}88 50%,transparent 70%);filter:blur(8px)`, [{ transform: T(b.x + ox, b.y + oy, 'scale(.3)'), opacity: 0 }, { transform: T(b.x + ox, b.y + oy - 10, 'scale(1)'), opacity: .85, offset: .3 }, { transform: T(b.x + ox * 1.5, b.y + oy - 50, 'scale(1.5)'), opacity: 0 }], 1000, { delay: t0 + 470 + i * 50, easing: 'ease-out' }); }
            return 480;
        }
        case 'dark': {
            dim('rgba(10,4,24,1)', 620, .72);
            for (let i = 0; i < 3; i++) { const w = 230 * s, oy = (i - 1) * 40 * s; put(l, `width:${w}px;height:${12 * s}px;margin:-${6 * s}px 0 0 -${w / 2}px;transform-origin:0 50%;border-radius:50%;background:linear-gradient(90deg,transparent,#fff 25%,${c0} 50%,${c1} 80%,transparent);box-shadow:0 0 18px ${c0}`, [{ transform: T(b.x, b.y + oy, 'rotate(-38deg) scaleX(0)'), opacity: 1 }, { transform: T(b.x, b.y + oy, 'rotate(-38deg) scaleX(1)'), opacity: 1, offset: .35 }, { transform: T(b.x, b.y + oy, 'rotate(-38deg) scaleX(1)'), opacity: 0 }], 380, { delay: t0 + 230 + i * 60, easing: 'ease-out' }); }
            return 300;
        }
        case 'spirit': {
            for (let i = 0; i < 7; i++) { const an = -150 + i * 20, h = 340 * s; put(l, `width:${10 * s}px;height:${h}px;margin:-${h}px 0 0 -${5 * s}px;transform-origin:50% 100%;background:linear-gradient(0deg,#fff,${c0} 30%,${c1} 70%,transparent);box-shadow:0 0 16px ${c1};mix-blend-mode:screen`, [{ transform: T(b.x, b.y, `rotate(${an + 90}deg) scaleY(0)`), opacity: 0 }, { transform: T(b.x, b.y, `rotate(${an + 90}deg) scaleY(1)`), opacity: 1, offset: .5 }, { transform: T(b.x, b.y, `rotate(${an + 90}deg) scaleY(1) scaleX(.2)`), opacity: 0 }], 460, { delay: t0 + i * 35 }); }
            if (!still()) for (let i = 0; i < 8; i++) { const an = (Math.PI * 2 * i) / 8, z = 20 * s; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;background:${i % 2 ? c0 : '#fff'};${SHAPE.spirit}`, [{ transform: T(b.x + Math.cos(an) * 130, b.y + Math.sin(an) * 130, 'rotate(0deg)'), opacity: 0 }, { transform: T(b.x + Math.cos(an + 1) * 70, b.y + Math.sin(an + 1) * 70, 'rotate(180deg)'), opacity: 1, offset: .6 }, { transform: T(b.x, b.y, 'rotate(360deg) scale(.2)'), opacity: 0 }], 460, { delay: t0 }); }
            return 400;
        }
        default: return 0;
    }
}
/** 技を放つ。返す数字 = 当たるまでのミリ秒 */
export function cast(kind: 'tackle' | 'type' | 'big', from: Element | null, to: Element | null, el: FxEl, o: CastO = {}): number {
    const l = layer(); if (!l || !from || !to) return 0;
    const a = mid(from), b = mid(to), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const [c0, c1, c2] = PALETTE[el];
    const power = Math.max(1, Math.min(3, o.power || 1));
    const root = o.root ?? document.querySelector('[data-fx-root]');
    const land = (at: number, p: number, text?: string) => window.setTimeout(() => { burst(to, el, p, text); recoil(to, dx, dy, p); shake(root, p); rim(o.hurt ? 'rgba(220,38,38,.75)' : `${c1}99`, o.hurt ? 520 : 360); }, at);
    if (kind === 'tackle' || el === 'light') {
        // 本体が相手まで突っこむ
        if (!still()) (from as HTMLElement).animate([{ translate: '0 0', scale: '1' }, { translate: `${-dx / len * 18}px ${-dy / len * 18}px`, scale: '.9', offset: .3 }, { translate: `${dx * .78}px ${dy * .78}px`, scale: '1.12', offset: .55 }, { translate: `${dx * .7}px ${dy * .7}px`, scale: '1', offset: .65 }, { translate: '0 0', scale: '1' }], { duration: 620, easing: 'cubic-bezier(.4,0,.3,1)' });
        if (!still()) for (let i = 0; i < 7; i++) { const w = 70 + Math.random() * 90, off = (Math.random() - .5) * 70; put(l, `width:${w}px;height:3px;margin:0 0 0 -${w / 2}px;background:linear-gradient(90deg,transparent,#fff,transparent)`, [{ transform: `translate(${a.x + dx * .2 - dy / len * off}px,${a.y + dy * .2 + dx / len * off}px) rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)`, opacity: 0 }, { transform: `translate(${a.x + dx * .6 - dy / len * off}px,${a.y + dy * .6 + dx / len * off}px) rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)`, opacity: .9, offset: .5 }, { transform: `translate(${b.x - dy / len * off}px,${b.y + dx / len * off}px) rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)`, opacity: 0 }], 260, { delay: 150 + i * 14, easing: 'linear' }); }
        land(340, power, o.text);
        return 340;
    }
    if (kind === 'type') {
        lunge(from, dx, dy);
        put(l, `width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(circle,${c0},${c1} 45%,transparent 70%);mix-blend-mode:screen`, [{ transform: `translate(${a.x}px,${a.y}px) scale(1.7)`, opacity: 0 }, { transform: `translate(${a.x}px,${a.y}px) scale(.5)`, opacity: 1 }], 170);
        const sc = Math.max(1, Math.min(2, b.w / 100));
        dim('rgba(5,8,22,1)', 1000, .34);
        const t = 150 + pattern(l, el, a, b, 150, sc * (power >= 3 ? 1.2 : 1));
        land(t, power, o.text);
        return t;
    }
    // 大技: 暗転 → 名前と本体の帯 → 大きな動きが3回当たる
    const W = window.innerWidth, H = window.innerHeight, pre = still() ? 200 : 780;
    dim('rgba(4,3,12,1)', pre + 900, .78);
    if (!still()) {
        const band = put(l, `width:${W * 1.3}px;height:${Math.min(170, H * .24)}px;margin:-${Math.min(85, H * .12)}px 0 0 -${W * .15}px;background:linear-gradient(90deg,transparent,${c2} 12%,${c1} 50%,${c2} 88%,transparent);box-shadow:0 0 40px ${c1};overflow:hidden`,
            [{ transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(0)`, opacity: 1 }, { transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(1)`, opacity: 1, offset: .14 }, { transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(1)`, opacity: 1, offset: .84 }, { transform: `translate(0px,${H * .4}px) skewY(-5deg) scaleY(0)`, opacity: 1 }], pre, { easing: 'linear' });
        for (let i = 0; i < 10; i++) { const s = el2('span'); s.style.cssText = `position:absolute;left:0;top:${8 + i * 9}%;width:${30 + Math.random() * 40}%;height:2px;background:linear-gradient(90deg,transparent,#fff,transparent);opacity:.8`; band.appendChild(s); s.animate([{ transform: 'translateX(120vw)' }, { transform: 'translateX(-60vw)' }], { duration: 300 + Math.random() * 260, iterations: 3, delay: Math.random() * 200 }); }
        if (o.img) { const im = el2('img') as HTMLImageElement; im.src = o.img; im.style.cssText = `position:absolute;left:${W * .15}px;top:-22%;height:144%;width:auto;filter:drop-shadow(0 0 16px #fff)${o.hurt ? '' : ''};transform:skewY(5deg) scaleX(${o.hurt ? 1 : -1})`; band.appendChild(im); im.animate([{ translate: '-60vw 0', easing: 'cubic-bezier(.1,.9,.3,1)' }, { translate: `${W * .06}px 0`, offset: .25 }, { translate: `${W * .12}px 0`, offset: .8 }, { translate: '120vw 0' }], { duration: pre, easing: 'linear' }); }
        if (o.name) { const tx = el2('div'); tx.textContent = o.name; tx.style.cssText = `position:absolute;right:${W * .2}px;top:50%;translate:0 -50%;transform:skewY(5deg);font-family:"Yu Mincho","Hiragino Mincho ProN",Georgia,serif;font-weight:900;font-size:${Math.min(44, W * .09)}px;letter-spacing:6px;color:#fff;-webkit-text-stroke:2px ${c2};paint-order:stroke fill;text-shadow:0 0 18px ${c0},0 4px 0 rgba(0,0,0,.5);white-space:nowrap`; band.appendChild(tx); tx.animate([{ opacity: 0, scale: '2.2' }, { opacity: 1, scale: '1', offset: .22 }, { opacity: 1, scale: '1.04', offset: .82 }, { opacity: 0, scale: '1.3' }], { duration: pre, easing: 'linear' }); }
    }
    lunge(from, dx, dy, 46);
    const sc = Math.max(1, Math.min(2, b.w / 100));
    const t1 = pre + pattern(l, el, a, b, pre, sc * 1.5);
    window.setTimeout(() => pattern(l, el, a, { ...b, x: b.x + 26 }, 0, sc * 1.15), pre + 150);
    land(t1 - 130, 1); land(t1 - 10, 2);
    window.setTimeout(() => flash(c0, 260), t1 + 100);
    land(t1 + 120, 3, o.text);
    return t1 + 120;
}

/** 変化の技の見せ方。user = 使った子、target = 相手 */
export function aura(eff: string, user: Element | null, target: Element | null, el: FxEl) {
    const l = layer(); if (!l || !user || !target) return;
    const u = mid(user), t = mid(target), [c0, c1, c2] = PALETTE[el];
    const rise = (p: { x: number; y: number; w: number; h: number }, col: string[], shape: string, n = 10, up = true) => { if (still()) return; for (let i = 0; i < n; i++) { const z = 10 + Math.random() * 12, ox = (Math.random() - .5) * p.w * .9; put(l, `width:${z}px;height:${z}px;margin:-${z / 2}px;background:${col[i % col.length]};box-shadow:0 0 8px ${col[0]};${shape}`, [{ transform: `translate(${p.x + ox}px,${p.y + (up ? p.h * .4 : -p.h * .5)}px) scale(.4)`, opacity: 0 }, { transform: `translate(${p.x + ox}px,${p.y}px) scale(1)`, opacity: 1, offset: .4 }, { transform: `translate(${p.x + ox * 1.1}px,${p.y + (up ? -p.h * .7 : p.h * .5)}px) scale(.5)`, opacity: 0 }], 800 + Math.random() * 300, { delay: Math.random() * 380 }); } };
    const ring = (p: { x: number; y: number; w: number }, col: string) => put(l, `width:${p.w}px;height:${p.w}px;margin:-${p.w / 2}px;border-radius:50%;border:4px solid ${col};box-shadow:0 0 20px ${col}, inset 0 0 20px ${col}`, [{ transform: `translate(${p.x}px,${p.y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${p.x}px,${p.y}px) scale(1)`, opacity: 1, offset: .35 }, { transform: `translate(${p.x}px,${p.y}px) scale(1.25)`, opacity: 0 }], 800);
    const PLUS = 'clip-path:polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)';
    const UP = 'clip-path:polygon(50% 0,100% 55%,68% 55%,68% 100%,32% 100%,32% 55%,0 55%)', DOWN = 'clip-path:polygon(50% 100%,100% 45%,68% 45%,68% 0,32% 0,32% 45%,0 45%)';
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
