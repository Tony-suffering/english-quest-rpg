/**
 * ガチャの見た目の色と動き。動かすのは位置・大きさ・濃さだけ(端末を熱くしない)
 * 段の色は src/lib/gacha/table.ts(スロットと同じ値)
 */
import { RAINBOW, TIER_COLOR, type Tier } from '../../lib/gacha';

export const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
export const sans = '"Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",sans-serif';
export const GOLD = '#F6C85F', GOLD_D = '#B8941E', CREAM = '#FFF6C8', NIGHT = '#0B0A12';
export { RAINBOW };
/** 段ごとの光(にじみ) */
export const GLOW = ['rgba(0,0,0,0)', 'rgba(244,244,245,.75)', 'rgba(59,157,255,.9)', 'rgba(47,212,90,.9)', 'rgba(255,59,59,.95)', 'rgba(255,204,51,1)', 'rgba(255,90,209,1)'] as const;
/** 卵の地の色(明るい / ふつう / 暗い) */
export const SHELL: Record<Tier, [string, string, string]> = {
    1: ['#FFFFFF', '#E9E6E1', '#9C968C'],
    2: ['#D7ECFF', '#3B9DFF', '#123D7A'],
    3: ['#D9FBE3', '#2FD45A', '#0E5A27'],
    4: ['#FFE0DC', '#FF3B3B', '#7A1010'],
    5: ['#FFF6C8', '#FFCC33', '#8A5A00'],
    6: ['#FFFFFF', '#FF5AD1', '#5B1FA6'],
};
export const tierColor = (t: Tier) => TIER_COLOR[t];

export const GACHA_CSS = `
.gc-root { position: relative; overflow: hidden; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; font-family: ${sans}; }
.gc-btn { appearance: none; border: 0; cursor: pointer; font-family: inherit; touch-action: manipulation; }
.gc-btn:active { transform: translateY(2px) scale(.98); }
.gc-btn[disabled] { cursor: default; filter: grayscale(.8) brightness(.6); }

@keyframes gc-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-9px) } }
@keyframes gc-breathe { 0%,100% { opacity: .55; transform: translate(-50%,-50%) scale(.94) } 50% { opacity: 1; transform: translate(-50%,-50%) scale(1.06) } }
@keyframes gc-spin { from { transform: translate(-50%,-50%) rotate(0deg) } to { transform: translate(-50%,-50%) rotate(360deg) } }
@keyframes gc-drop { 0% { transform: translateY(-120vh) scale(.9) } 60% { transform: translateY(12px) scale(1.06,.9) } 78% { transform: translateY(-10px) scale(.97,1.04) } 100% { transform: translateY(0) scale(1) } }
@keyframes gc-wob { 0%,100% { transform: rotate(0) } 15% { transform: rotate(-13deg) } 35% { transform: rotate(11deg) } 55% { transform: rotate(-7deg) } 75% { transform: rotate(4deg) } }
@keyframes gc-wob-big { 0%,100% { transform: rotate(0) translateY(0) } 12% { transform: rotate(-17deg) translateY(-6px) } 30% { transform: rotate(15deg) translateY(-14px) } 48% { transform: rotate(-12deg) translateY(-4px) } 66% { transform: rotate(8deg) } 84% { transform: rotate(-3deg) } }
@keyframes gc-stone { 0% { transform: translate(var(--sx), 0) scale(.6); opacity: 0 } 15% { opacity: 1 } 100% { transform: translate(0, var(--sy)) scale(.2); opacity: 0 } }
@keyframes gc-ring { 0% { transform: translate(-50%,-50%) scale(.25); opacity: 1 } 100% { transform: translate(-50%,-50%) scale(2.6); opacity: 0 } }
@keyframes gc-flash { 0% { opacity: 0 } 10% { opacity: 1 } 100% { opacity: 0 } }
@keyframes gc-rays { 0% { transform: translate(-50%,-50%) rotate(0) scale(.6); opacity: 0 } 20% { opacity: 1 } 100% { transform: translate(-50%,-50%) rotate(40deg) scale(1.25); opacity: var(--rh, .85) } }
@keyframes gc-rays-turn { from { transform: translate(-50%,-50%) rotate(0deg) scale(1) } to { transform: translate(-50%,-50%) rotate(360deg) scale(1) } }
@keyframes gc-shard { 0% { transform: translate(0,0) rotate(0); opacity: 1 } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--dr)); opacity: 0 } }
@keyframes gc-pop { 0% { transform: scale(.2) translateY(40px); opacity: 0 } 55% { transform: scale(1.12) translateY(-8px); opacity: 1 } 75% { transform: scale(.96) } 100% { transform: scale(1) } }
@keyframes gc-rise { 0% { transform: translateY(16px); opacity: 0 } 100% { transform: none; opacity: 1 } }
@keyframes gc-stamp { 0% { transform: scale(2.4) rotate(-8deg); opacity: 0 } 60% { transform: scale(.92) rotate(-8deg); opacity: 1 } 100% { transform: scale(1) rotate(-8deg); opacity: 1 } }
@keyframes gc-shake { 0%,100% { transform: translate(0,0) } 20% { transform: translate(-7px,4px) } 40% { transform: translate(6px,-5px) } 60% { transform: translate(-5px,-3px) } 80% { transform: translate(4px,5px) } }
@keyframes gc-blink { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
@keyframes gc-star { 0% { transform: scale(0) rotate(-90deg); opacity: 0 } 60% { transform: scale(1.5) rotate(10deg); opacity: 1 } 100% { transform: scale(1) rotate(0); opacity: 1 } }
@keyframes gc-crack { 0% { stroke-dashoffset: 1 } 100% { stroke-dashoffset: 0 } }
@keyframes gc-freeze-line { 0% { transform: scaleX(0); opacity: 0 } 30% { opacity: 1 } 100% { transform: scaleX(1); opacity: 1 } }
@keyframes gc-flip { 0% { transform: perspective(700px) rotateY(0) } 100% { transform: perspective(700px) rotateY(180deg) } }
@keyframes gc-card-in { 0% { transform: translateY(60px) scale(.6) rotate(var(--r0)); opacity: 0 } 100% { transform: none; opacity: 1 } }
@keyframes gc-dex-fly { 0% { transform: translate(0,0) scale(1); opacity: 1 } 100% { transform: translate(var(--fx), var(--fy)) scale(.18); opacity: .2 } }
@keyframes gc-slot-fill { 0% { box-shadow: 0 0 0 0 rgba(255,246,200,0) } 40% { box-shadow: 0 0 0 6px rgba(255,246,200,.9), 0 0 30px 8px rgba(246,200,95,.9) } 100% { box-shadow: 0 0 0 1px rgba(246,200,95,.8) } }
@keyframes gc-sweep { 0% { transform: translateX(-120%) skewX(-18deg) } 100% { transform: translateX(320%) skewX(-18deg) } }
@keyframes gc-confetti { 0% { transform: translate(0,-10vh) rotate(0); opacity: 1 } 100% { transform: translate(var(--cx), 110vh) rotate(var(--cr)); opacity: 1 } }
@keyframes gc-hue { to { filter: hue-rotate(360deg) } }
@keyframes gc-egg-in { 0% { opacity: .2; transform: scale(1.06) } 100% { opacity: 1; transform: none } }
`;
