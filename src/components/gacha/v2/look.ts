/**
 * 名呼びの祭壇(ガチャ 2版め)の色・動き・小さな道具。
 * 動かすのは位置・回転・大きさ・濃さ。光と粒は stage.ts(WebGL)と FxGL(canvas)が描く。
 */
import { useEffect, useState } from 'react';
import type { Rarity, Tier } from '../../../lib/gacha';
import FRAMES from './frames.json';

export const serif = '"Shippori Mincho B1", "Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
export const sans = '"Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif';
export const GOLD = '#F6C85F', CREAM = '#FFF6C8', NIGHT = '#07060D';

/** 段の光の色(0〜255)。白 青 緑 赤 金 虹 */
export const TIER_RGB: [number, number, number][] = [[0, 0, 0], [236, 238, 255], [70, 160, 255], [60, 225, 110], [255, 70, 70], [255, 206, 70], [255, 120, 220]];
export const tierUnit = (t: Tier): [number, number, number] => TIER_RGB[t].map(v => v / 255) as [number, number, number];
export const tierCss = (t: Tier, a = 1) => `rgba(${TIER_RGB[t].join(',')},${a})`;
/** 粒の色(明るい・段の色・白) */
export const tierSpark = (t: Tier): [number, number, number][] => t === 6
    ? [[255, 90, 90], [255, 210, 80], [90, 230, 120], [90, 170, 255], [190, 120, 255], [255, 255, 255]]
    : [TIER_RGB[t], [255, 255, 255], TIER_RGB[t].map(v => Math.round(v * .6 + 100)) as [number, number, number]];

/** 珍しさ → 札の枠の絵(public/gacha/v2/frame-N.webp) */
export const FRAME_OF: Record<Rarity, number> = { common: 1, uncommon: 2, rare: 3, partner: 5, legend: 4, myth: 6 };
export const frameSrc = (r: Rarity) => `/gacha/v2/frame-${FRAME_OF[r]}.webp`;
/** 枠の内側の窓(札の幅・高さに対する割合)。scripts/gacha-art2-generate.mjs が測って書く */
export const frameWin = (r: Rarity) => (FRAMES as Record<string, { l: number; r: number; t: number; b: number }>)[`frame-${FRAME_OF[r]}`] || { l: .07, r: .07, t: .12, b: .115 };
/** 箔(虹の反射)の濃さ */
export const FOIL: Record<Rarity, number> = { common: 0, uncommon: .12, rare: .34, partner: .5, legend: .62, myth: .85 };
/** 珍しさの色(札の名前の下の帯) */
export const RARE_INK: Record<Rarity, [string, string]> = {
    common: ['#D9CFB4', '#8E8468'], uncommon: ['#BFE6FF', '#3B9DFF'], rare: ['#E9D0FF', '#A855F7'],
    partner: ['#FFF3B0', '#E0A91E'], legend: ['#FFD0D6', '#F0364F'], myth: ['#FFFFFF', '#FF8AE0'],
};

/** 画面の大きさ(回したとき・窓を変えたときに追いかける) */
export function useViewport() {
    const [v, setV] = useState(() => (typeof window === 'undefined' ? { w: 390, h: 800 } : { w: window.innerWidth, h: window.innerHeight }));
    useEffect(() => {
        const on = () => setV({ w: window.innerWidth, h: window.innerHeight });
        on(); window.addEventListener('resize', on);
        return () => window.removeEventListener('resize', on);
    }, []);
    return v;
}
/** 箱の大きさ */
export function useBox(ref: React.RefObject<HTMLElement | null>) {
    const [b, setB] = useState({ w: 0, h: 0 });
    useEffect(() => {
        const el = ref.current; if (!el) return;
        const on = () => { const r = el.getBoundingClientRect(); setB(p => (Math.abs(p.w - r.width) < 1 && Math.abs(p.h - r.height) < 1 ? p : { w: r.width, h: r.height })); };
        on();
        const ro = new ResizeObserver(on); ro.observe(el);
        return () => ro.disconnect();
    }, [ref]);
    return b;
}
/**
 * 祭壇の絵(1500 x 1000、石の台は左右の真ん中)を箱いっぱいに敷く。台の上面が箱の高さの want の所に来るように上下を合わせる。
 * 返すのは絵の置き場所と、実際に台が来た高さ(px)
 */
export function fitBg(W: number, H: number, dais: number, want = .8, zoom = 1) {
    const s = Math.max(W / 1500, H / 1000) * zoom, iw = 1500 * s, ih = 1000 * s;
    const top = Math.max(H - ih, Math.min(0, want * H - dais * ih));
    return { left: (W - iw) / 2, top, width: iw, height: ih, daisY: top + dais * ih, daisW: iw * .2 };
}

export const CSS2 = `
@property --mx { syntax: '<number>'; inherits: true; initial-value: 50; }
@property --my { syntax: '<number>'; inherits: true; initial-value: 50; }
.g2 { position: relative; overflow: hidden; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; font-family: ${sans}; color: ${CREAM}; }
.g2 * { box-sizing: border-box; }
.g2-btn { appearance: none; border: 0; cursor: pointer; font-family: inherit; touch-action: manipulation; transition: transform .12s ease, filter .12s ease, box-shadow .2s ease; }
.g2-btn:hover { filter: brightness(1.12); }
.g2-btn:active { transform: translateY(2px) scale(.97); }
.g2-btn[disabled] { cursor: default; filter: grayscale(.85) brightness(.55); }
.g2-btn:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

/* ── 札 ── */
.g2-card { position: relative; flex: none; --rx: 0deg; --ry: 0deg; --mx: 50; --my: 50; --lift: 0; }
.g2-card-body { position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateX(var(--rx)) rotateY(var(--ry)); transition: transform .5s cubic-bezier(.2,.9,.3,1); will-change: transform; }
.g2-card.live .g2-card-body { transition: transform .06s linear; }
.g2-card.idle { animation: g2-foil-idle 6s ease-in-out infinite; }
.g2-foil { position: absolute; pointer-events: none; mix-blend-mode: color-dodge;
  background: repeating-linear-gradient(118deg, rgba(255,60,120,0) 0%, rgba(255,60,120,.55) 5%, rgba(255,220,80,.55) 10%, rgba(80,255,160,.5) 15%, rgba(80,180,255,.55) 20%, rgba(200,120,255,.55) 25%, rgba(255,60,120,0) 30%);
  background-size: 260% 260%; background-position: calc(var(--mx) * 1%) calc(var(--my) * 1%); }
.g2-foil2 { position: absolute; pointer-events: none; mix-blend-mode: overlay; opacity: .55;
  background: radial-gradient(circle at 20% 30%, #fff 0 1px, transparent 2px), radial-gradient(circle at 70% 60%, #fff 0 1px, transparent 2px), radial-gradient(circle at 40% 80%, #fff 0 1.2px, transparent 2.2px), radial-gradient(circle at 85% 20%, #fff 0 1px, transparent 2px);
  background-size: 23px 29px, 31px 37px, 41px 43px, 53px 47px; background-position: calc(var(--mx) * .4px) calc(var(--my) * .4px), calc(var(--mx) * -.3px) calc(var(--my) * .5px), calc(var(--mx) * .6px) calc(var(--my) * -.3px), 0 0; }
.g2-glare { position: absolute; pointer-events: none; mix-blend-mode: soft-light;
  background: radial-gradient(circle at calc(var(--mx) * 1%) calc(var(--my) * 1%), rgba(255,255,255,.95) 0%, rgba(255,255,255,.25) 28%, rgba(255,255,255,0) 58%); }
@keyframes g2-foil-idle { 0%,100% { --mx: 28; --my: 34; } 50% { --mx: 72; --my: 66; } }

/* 3D でめくる */
.g2-flip { position: relative; perspective: 1100px; }
.g2-flip-in { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .62s cubic-bezier(.3,1.25,.45,1); }
.g2-flip-in.on { transform: rotateY(180deg); }
.g2-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.g2-face.front { transform: rotateY(180deg); }

@keyframes g2-float { 0%,100% { transform: translateY(0) rotate(-1.2deg) } 50% { transform: translateY(-12px) rotate(1.2deg) } }
@keyframes g2-descend { 0% { transform: translateY(-110vh) scale(.5) rotateY(540deg); opacity: 0 } 18% { opacity: 1 } 72% { transform: translateY(10px) scale(1.05) rotateY(0deg) } 86% { transform: translateY(-8px) scale(.98) } 100% { transform: none } }
@keyframes g2-rattle { 0%,100% { transform: rotate(0) translate(0,0) } 12% { transform: rotate(-7deg) translate(-5px,2px) } 28% { transform: rotate(6deg) translate(5px,-3px) } 44% { transform: rotate(-5deg) translate(-3px,-1px) } 60% { transform: rotate(4deg) translate(3px,2px) } 78% { transform: rotate(-2deg) } }
@keyframes g2-rattle-big { 0%,100% { transform: rotate(0) translate(0,0) scale(1) } 8% { transform: rotate(-11deg) translate(-9px,3px) scale(1.04) } 20% { transform: rotate(10deg) translate(9px,-6px) scale(1.07) } 32% { transform: rotate(-9deg) translate(-7px,-3px) scale(1.09) } 46% { transform: rotate(8deg) translate(6px,4px) scale(1.1) } 60% { transform: rotate(-6deg) translate(-4px,-2px) scale(1.08) } 76% { transform: rotate(4deg) translate(3px,1px) scale(1.04) } }
@keyframes g2-charge { 0% { transform: scale(1) translateY(0); filter: brightness(1) } 100% { transform: scale(.86) translateY(-14px); filter: brightness(1.9) } }
@keyframes g2-spin-out { 0% { transform: rotateY(0) scale(.86); filter: brightness(1.8) } 60% { transform: rotateY(900deg) scale(1.35); filter: brightness(3) } 100% { transform: rotateY(1260deg) scale(1.9); filter: brightness(8); opacity: 0 } }
@keyframes g2-card-in { 0% { transform: scale(1.7) translateY(-10px) rotateY(-70deg); opacity: 0; filter: brightness(6) } 45% { opacity: 1; filter: brightness(2.2) } 70% { transform: scale(.97) rotateY(6deg); filter: brightness(1.2) } 100% { transform: none; filter: none } }
@keyframes g2-letter { 0% { opacity: 0; transform: translateY(-.25em) scale(1.9); filter: blur(3px) brightness(3) } 55% { opacity: 1; transform: scale(.94); filter: blur(0) brightness(2) } 100% { opacity: 1; transform: none; filter: none } }
@keyframes g2-star { 0% { transform: scale(0) rotate(-120deg); opacity: 0 } 60% { transform: scale(1.7) rotate(12deg); opacity: 1 } 100% { transform: none; opacity: 1 } }
@keyframes g2-stamp { 0% { transform: scale(3) rotate(-14deg); opacity: 0 } 55% { transform: scale(.9) rotate(-8deg); opacity: 1 } 100% { transform: scale(1) rotate(-8deg); opacity: 1 } }
@keyframes g2-flash { 0% { opacity: 0 } 8% { opacity: 1 } 100% { opacity: 0 } }
@keyframes g2-flare { 0% { transform: translate(-50%,-50%) scale(.1) rotate(0); opacity: 0 } 18% { opacity: 1 } 100% { transform: translate(-50%,-50%) scale(1.9) rotate(38deg); opacity: 0 } }
@keyframes g2-flare-hold { 0% { transform: translate(-50%,-50%) scale(.2) rotate(0); opacity: 0 } 30% { opacity: .9 } 100% { transform: translate(-50%,-50%) scale(1) rotate(20deg); opacity: .5 } }
@keyframes g2-turn { from { transform: translate(-50%,-50%) rotate(0) } to { transform: translate(-50%,-50%) rotate(360deg) } }
@keyframes g2-rise { 0% { transform: translateY(18px); opacity: 0 } 100% { transform: none; opacity: 1 } }
@keyframes g2-fade { 0% { opacity: 0 } 100% { opacity: 1 } }
@keyframes g2-blink { 0%,100% { opacity: 1 } 50% { opacity: .4 } }
@keyframes g2-breath { 0%,100% { opacity: .55; transform: translate(-50%,-50%) scale(.94) } 50% { opacity: 1; transform: translate(-50%,-50%) scale(1.07) } }
@keyframes g2-shake { 0%,100% { transform: translate(0,0) } 15% { transform: translate(-9px,5px) } 30% { transform: translate(8px,-6px) } 45% { transform: translate(-6px,-4px) } 60% { transform: translate(6px,5px) } 80% { transform: translate(-3px,2px) } }
@keyframes g2-pop { 0% { transform: scale(.4); opacity: 0 } 60% { transform: scale(1.12); opacity: 1 } 100% { transform: none; opacity: 1 } }
@keyframes g2-sheen { 0% { transform: translateX(-140%) skewX(-18deg) } 100% { transform: translateX(340%) skewX(-18deg) } }
@keyframes g2-line { 0% { transform: scaleX(0); opacity: 0 } 30% { opacity: 1 } 100% { transform: scaleX(1); opacity: 1 } }
@keyframes g2-omen { 0% { opacity: 0; letter-spacing: .6em; filter: blur(6px) } 100% { opacity: 1; letter-spacing: .22em; filter: none } }
@keyframes g2-bg { 0% { opacity: 0; transform: scale(1.06) } 100% { opacity: 1; transform: none } }
@keyframes g2-aura { 0%,100% { box-shadow: 0 0 18px 2px var(--au), 0 0 0 0 var(--au) } 50% { box-shadow: 0 0 34px 8px var(--au), 0 0 0 3px var(--au) } }
@keyframes g2-fill { 0% { box-shadow: 0 0 0 0 rgba(255,246,200,0) } 40% { box-shadow: 0 0 0 5px rgba(255,246,200,.9), 0 0 30px 8px rgba(246,200,95,.9) } 100% { box-shadow: 0 0 0 1px rgba(246,200,95,.8) } }
@media (prefers-reduced-motion: reduce) { .g2-card.idle { animation: none } }
`;
