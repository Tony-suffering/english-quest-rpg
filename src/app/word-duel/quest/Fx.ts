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
