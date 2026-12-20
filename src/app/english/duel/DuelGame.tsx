'use client';

/**
 * カード対戦 — 自分の英語カード20枚でデッキを組み、相手(CPU)のリーダーを倒す。
 * ルールは src/lib/duel.ts(第3版)。画面の文字は全部英語、カードの日本語は出さない(本人 2026-11-27)。
 *
 * 見た目(本人「見た目がすごく大事」「盤上もしょぼい」「演出がほしい」):
 * - カードは 240×340 で組んで縮める。絵はカードの id から毎回同じ模様を描く(属性の色と紋章)。
 * - 盤面は1枚の卓。リーダー、エナジーの珠、扇形の手札、右に END TURN。
 * - 演出: 召喚の光、攻撃の突進、衝撃の粒、ダメージの数字、破壊、ターンの帯、勝敗。効果音は Web Audio で鳴らす(素材なし)。
 * - 暗い画面にはしない(このアプリの決まり)。卓は明るい緑と金。
 */

import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { QRCodeSVG } from 'qrcode.react';
import STYLES from '@/data/english/duel-styles.json';
import FIXED_STYLES from '@/data/english/duel-card-styles.json';
import STORY from '@/data/english/duel-story.json';   // 本編の会話(塔の階にはさむ)
import StoryScene, { type StoryData, type StoryCast } from './StoryScene';
import { MONSTER_GAME } from '@/lib/monster-game';
import { jw, setJourneyWords, readJourney, hasJourney, J_LANDS, J_BADGE, J_PEOPLE, J_TOWN, J_CLASSIC, type Journey } from '@/lib/duel-journey';
import type { Unit } from '@/lib/duel';
import { PackOpen, Reveal, Cut } from './DuelPack';
import { Town, type TownSpot, type TownRooms } from './DuelTown';
import { TownPanel, type PanelKind } from './DuelTownRooms';
import { AnthemVideo, ANTHEM_VIDEO, ANTHEM_POSTER } from './DuelAnthem';
import { Awaken, Missions, noteMatch, missionAdd, takeBonus, streakOf, clozeOf, type Cloze } from './DuelAwaken';
import { Zukan, Fray, DailyCard, DistrictClear, X_CSS, countStep, dailyPick, visitDays, fraySync, frayDue, frayMark, frayGraduate, Leap, shareCard, bandLabel, bandText, bandWords, type XCard } from './DuelExtras';   // 画風を入れる前に作った絵(id → 実際の画風)
import {
    ABILITY_TEXT, DECK_SIZE, ELEMENT_NAMES, ENERGY_MAX, START_HP, RULES,
    aiAction, apply, autoDeck, canAttack, canPlay, makeRng, newGame, shuffle, targetsFor, toSpec, wordSpec, SPELL_NAME, spellText,
    canEvolve, canRead5, withReading,
    type Action, type CardSpec, type Game, type PoolCard, type Side, type WordPack,
} from '@/lib/duel';
import { DocToken, Part5Rite, Part6Rite, Part7Reader, ReadingReport, makePicker, saveReadLog, useBank, type P5, type P6, type P7, type ReadLog } from './ReadingPanels';

const GOLD = '#D4AF37';
const INK = '#1C1917';
const SUB = '#78716C';
const DECK_KEY = 'duel:deck:v3';
const RECORD_KEY = 'duel:record:v3';
const ROOM_KEY = 'duel:room:v1';   // 自分が作った部屋(読み込み直しても続きに戻るため)
const CW = 240, CH = 340;

const PAL: Record<string, [string, string, string]> = {
    flame: ['#FFE4D6', '#FB923C', '#C2410C'],
    aqua: ['#DBEAFE', '#38BDF8', '#1D4ED8'],
    wind: ['#D1FAE5', '#34D399', '#047857'],
    earth: ['#FEF3C7', '#D99A3B', '#92400E'],
    thunder: ['#FEF9C3', '#FACC15', '#A16207'],
};

const CSS = `
@keyframes duel-summon { 0% { transform: translateY(-46px) scale(1.35); opacity: 0; filter: brightness(3); } 55% { transform: translateY(0) scale(0.94); opacity: 1; filter: brightness(1.6); } 100% { transform: none; filter: none; } }
@keyframes duel-ring { 0% { transform: translate(-50%,-50%) scale(0.2); opacity: 0.95; } 100% { transform: translate(-50%,-50%) scale(2.4); opacity: 0; } }
@keyframes duel-draw { 0% { transform: translate(120px, -160px) rotate(25deg) scale(0.5); opacity: 0; } 100% { opacity: 1; } }
@keyframes duel-pop { 0% { transform: translate(-50%,-50%) scale(0.3); opacity: 0; } 18% { transform: translate(-50%,-70%) scale(1.5); opacity: 1; } 100% { transform: translate(-50%,-190%) scale(1); opacity: 0; } }
@keyframes duel-die { 0% { opacity: 1; filter: none; } 35% { filter: brightness(2.6) saturate(0); transform: scale(1.08) rotate(-3deg); } 100% { opacity: 0; transform: scale(0.55) rotate(9deg) translateY(26px); filter: brightness(3) blur(3px); } }
@keyframes duel-spark { 0% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; } }
@keyframes duel-flash { 0% { transform: translate(-50%,-50%) scale(0.2); opacity: 1; } 100% { transform: translate(-50%,-50%) scale(1.9); opacity: 0; } }
@keyframes duel-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-9px) rotate(-2deg); } 40% { transform: translateX(8px) rotate(2deg); } 60% { transform: translateX(-6px); } 80% { transform: translateX(4px); } }
@keyframes duel-ready { 0%,100% { opacity: 1; } 50% { opacity: 0.8; } }
[style*="duel-ready"] { box-shadow: 0 0 0 3px rgba(134,239,172,1), 0 0 22px 8px rgba(34,197,94,0.9) !important; }
[style*="duel-target"] { box-shadow: 0 0 0 3px rgba(252,165,165,1), 0 0 20px 7px rgba(239,68,68,0.85) !important; }
/* しばらく触っていないあいだは、回りっぱなしの演出を止める(端末を休ませる)。触るか、盤面が動けば戻る */
.duel-rest [style*="infinite"] { animation-play-state: paused !important; }
/* ゲームの裏に隠れているサイトの背景の粒。見えないのに動きつづけるので、ゲームのあいだは消す */
body:has(#duel-root) .particles-container { display: none !important; }
@keyframes duel-target { 0%,100% { opacity: 1; } 50% { opacity: 0.78; } }
@keyframes duel-banner { 0% { transform: translateX(-110%) skewX(-14deg); opacity: 0; } 18%,72% { transform: translateX(0) skewX(-14deg); opacity: 1; } 100% { transform: translateX(110%) skewX(-14deg); opacity: 0; } }
@keyframes duel-spin { to { transform: translate(-50%,-50%) rotate(360deg); } }
@keyframes duel-orb { 0% { transform: scale(0.3); filter: brightness(3); } 100% { transform: none; filter: none; } }
@keyframes duel-win { 0% { transform: scale(0.2) rotate(-8deg); opacity: 0; } 60% { transform: scale(1.15) rotate(2deg); opacity: 1; } 100% { transform: none; } }
@keyframes duel-rays { to { transform: translate(-50%,-50%) rotate(360deg); } }
@keyframes duel-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes duel-quake { 0%,100% { transform: translate(0,0); } 20% { transform: translate(-10px,6px); } 40% { transform: translate(9px,-7px); } 60% { transform: translate(-6px,-4px); } 80% { transform: translate(5px,5px); } }
@keyframes duel-reveal { 0% { transform: translate(-50%,-50%) scale(0.3) rotate(-8deg); opacity: 0; } 10% { transform: translate(-50%,-50%) scale(1.06); opacity: 1; } 88% { transform: translate(-50%,-50%) scale(1); opacity: 1; } 100% { transform: translate(-50%,-30%) scale(0.35); opacity: 0; } }
@keyframes duel-aim { to { stroke-dashoffset: -28; } }
@keyframes duel-cap { 0% { transform: translateY(14px); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes duel-ping { 0% { transform: scale(0.4); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
@keyframes duel-chant { 0% { opacity: 0.28; text-shadow: none; } 40% { opacity: 1; color: #FFF2A8; text-shadow: 0 0 12px #FDE68A, 0 0 26px #F59E0B; } 100% { opacity: 1; color: #FFFDF2; text-shadow: 0 0 8px rgba(253,230,138,0.85), 0 1px 2px #000; } }
@keyframes duel-chev { 0%,100% { opacity: 0.45; } 50% { opacity: 1; } }
@keyframes duel-veil { 0% { opacity: 0; } 100% { opacity: 1; } }
@keyframes duel-bar-top { 0% { transform: translateY(-100%); } 100% { transform: none; } }
@keyframes duel-bar-bottom { 0% { transform: translateY(100%); } 100% { transform: none; } }
@keyframes duel-letter { 0% { opacity: 0; transform: translateY(46px) scale(1.5); filter: blur(10px); } 100% { opacity: 1; transform: none; } }
@keyframes duel-line { 0% { transform: scaleX(0); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes duel-fadeup { 0% { opacity: 0; transform: translateY(16px); } 100% { opacity: 1; transform: none; } }
@keyframes duel-crest { 0% { opacity: 0; transform: scale(0.2) rotate(-40deg); } 100% { opacity: 1; transform: none; } }
@keyframes duel-mote { 0% { opacity: 0; transform: translate(0,0); } 12% { opacity: 0.95; } 80% { opacity: 0.7; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
@keyframes duel-sway { 0% { transform: rotate(-5deg); } 100% { transform: rotate(5deg); } }
.duel-menu { transition: transform .14s ease, filter .14s ease; }
.duel-menu:not(:disabled):hover { transform: translateX(8px); filter: brightness(1.15); }
@keyframes duel-kenburns { 0% { transform: translate(-50%,-50%) scale(1.02); } 100% { transform: translate(-50%,-50%) scale(1.1); } }
@keyframes duel-cloud { 0% { transform: translateX(-70%); } 100% { transform: translateX(200%); } }
@keyframes duel-breathe { 0%,100% { opacity: 0.45; } 50% { opacity: 1; } }
@keyframes duel-shine { 0% { transform: translateX(-112%); opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translateX(638%); opacity: 0; } }
@keyframes duel-wave { 0% { opacity: 0.9; transform: translate(-50%,-50%) scaleY(var(--sq, 1)) scale(0.12); } 100% { opacity: 0; transform: translate(-50%,-50%) scaleY(var(--sq, 1)) scale(1.45); } }
@keyframes duel-spin2 { from { transform: translate(-50%,-50%) scaleY(var(--sq, 1)) rotate(0deg); } to { transform: translate(-50%,-50%) scaleY(var(--sq, 1)) rotate(360deg); } }
@keyframes duel-drift { 0% { opacity: 0; transform: translate(0,0) rotate(0deg); } 8% { opacity: 0.95; } 88% { opacity: 0.85; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--rot)); } }
@keyframes duel-firefly { 0%,100% { opacity: 0; transform: translate(0,0); } 20% { opacity: 1; transform: translate(var(--dx), calc(var(--dy) * 0.3)); } 50% { opacity: 0.2; transform: translate(calc(var(--dx) * 0.4), var(--dy)); } 75% { opacity: 1; transform: translate(calc(var(--dx) * -0.5), calc(var(--dy) * 0.5)); } }
@keyframes duel-chant-hot { 0% { opacity: 0.28; text-shadow: none; } 40% { opacity: 1; color: #fff; text-shadow: 0 0 14px #FDE68A, 0 0 30px #F59E0B; transform: scale(1.25); } 100% { opacity: 1; color: #F6C85F; font-weight: 900; text-shadow: 0 0 10px rgba(246,200,95,0.95), 0 1px 2px #000; transform: scale(1.08); } }
@keyframes duel-cine-line { 0% { opacity: 0; transform: translateY(18px); filter: blur(10px); } 100% { opacity: 1; transform: none; filter: blur(0); } }
@keyframes duel-vs-l { 0% { opacity: 0; transform: translateX(-70%) skewX(-8deg); } 100% { opacity: 1; transform: skewX(-8deg); } }
@keyframes duel-vs-r { 0% { opacity: 0; transform: translateX(70%) skewX(-8deg); } 100% { opacity: 1; transform: skewX(-8deg); } }
@keyframes duel-vs-mid { 0% { opacity: 0; transform: scale(3.4) rotate(-12deg); } 60% { opacity: 1; transform: scale(0.9); } 100% { opacity: 1; transform: scale(1); } }
@keyframes duel-vs-out { 0%, 86% { opacity: 1; } 100% { opacity: 0; } }
@keyframes duel-mont { 0% { transform: scale(1.18); filter: brightness(1.7); } 100% { transform: scale(1.04); filter: brightness(1); } }
@keyframes duel-slash-line { 0% { transform: scaleX(0); opacity: 1; } 70% { transform: scaleX(1); opacity: 1; } 100% { transform: scaleX(1); opacity: 0.85; } }
@keyframes duel-slash-text { 0% { opacity: 0; transform: scale(1.7); } 18% { opacity: 1; transform: scale(1); } 75% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: translateY(-18px) scale(1); } }
@keyframes duel-combo-out { 0% { transform: none; opacity: 1; } 30% { transform: scale(1.12) rotate(-3deg); opacity: 1; } 100% { transform: translate(60%, -40%) scale(0.2) rotate(40deg); opacity: 0; } }
@keyframes duel-cine-flash { 0% { opacity: 0.95; } 100% { opacity: 0; } }
@keyframes duel-drain { from { width: 100%; } to { width: 0%; } }
@keyframes duel-bob { 0%,100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -9px); } }
@keyframes duel-spot { 0%,100% { box-shadow: 0 0 0 9999px rgba(5,4,12,0.6), 0 0 0 3px #FDE68A, 0 0 22px 6px rgba(253,230,138,0.85); } 50% { box-shadow: 0 0 0 9999px rgba(5,4,12,0.6), 0 0 0 5px #fff, 0 0 34px 12px rgba(253,230,138,1); } }
@keyframes duel-nudge { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@keyframes duel-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.07); } }
@keyframes duel-shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
.duel-hand-card { transition: transform .16s ease; }
.duel-hand-card:hover { transform: translateY(var(--lift, -16px)) scale(1.08); }
div:has(> .duel-hand-card:hover) { z-index: 40 !important; }
`;

// ── 音 ──
// 効果音は録音素材(CC0)を重ねて作った mp3(public/duel/sfx)。読み込めるまでは発振の音で代わりをする。
// 曲は public/duel/bgm(CC0: Emma_MA / Joth / cynicmusic、OpenGameArt)。出どころは public/duel/AUDIO-CREDITS.txt
let audio: AudioContext | null = null;
function actx(): AudioContext | null {
    try {
        audio = audio || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume().catch(() => { /* まだ操作が無い */ });
        return audio;
    } catch { return null; }
}
function tone(freq: number, dur: number, type: OscillatorType, vol: number, to?: number, delay = 0) {
    try {
        const ac = actx();
        if (!ac) return;
        const t = ac.currentTime + delay;
        const o = ac.createOscillator(), gn = ac.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
        gn.gain.setValueAtTime(vol, t);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(gn).connect(ac.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
    } catch { /* 音が出せない端末 */ }
}
const TONES: Record<string, () => void> = {
    play: () => { tone(260, 0.16, 'triangle', 0.12, 780); tone(1040, 0.3, 'sine', 0.06, 1560, 0.1); },
    swing: () => tone(520, 0.14, 'sawtooth', 0.05, 110),
    hit: () => { tone(140, 0.2, 'square', 0.12, 45); tone(900, 0.06, 'sawtooth', 0.05, 200); },
    die: () => tone(300, 0.45, 'sawtooth', 0.07, 40),
    turn: () => { tone(660, 0.12, 'sine', 0.08); tone(990, 0.22, 'sine', 0.08, undefined, 0.11); },
    heal: () => { tone(520, 0.2, 'sine', 0.08, 1040); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, undefined, i * 0.13)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sawtooth', 0.06, undefined, i * 0.16)),
};
/** 効果音の名前と、そろえるための音量。vary は鳴らすたびに高さを少し変える幅(同じ音の連打に聞こえないように) */
const SFX_SET: Record<string, { vol: number; vary?: number }> = {
    play: { vol: 0.85 }, draw: { vol: 1.0, vary: 0.06 }, select: { vol: 1.5, vary: 0.05 }, swing: { vol: 1.4, vary: 0.08 }, hit: { vol: 0.95, vary: 0.08 }, face: { vol: 0.85, vary: 0.04 },
    die: { vol: 0.95, vary: 0.06 }, turn: { vol: 1.0 }, end: { vol: 1.1 }, heal: { vol: 1.3 }, strike: { vol: 0.85 }, ward: { vol: 1.0 }, click: { vol: 1.5, vary: 0.04 }, win: { vol: 1.3 }, lose: { vol: 0.95 },
};
const SFX_V = 3;   // 2026-12-10 曲を 64kbps に作り直した(home 2.6MB → 1.5MB)。Cloudflare の古い版を避けるため上げる
const sfxBuf: Record<string, AudioBuffer> = {};
let sfxAsked = false;
export function loadSfx() {
    if (sfxAsked) return;
    const ac = actx();
    if (!ac) return;
    sfxAsked = true;
    for (const name of Object.keys(SFX_SET)) {
        fetch(`/duel/sfx/${name}.mp3?v=${SFX_V}`, { priority: 'low' } as RequestInit).then(r => r.arrayBuffer()).then(d => ac.decodeAudioData(d)).then(buf => { sfxBuf[name] = buf; }).catch(() => { /* 無ければ発振の音 */ });
    }
}
export function playSfx(name: string) {
    const ac = actx();
    const buf = sfxBuf[name], set = SFX_SET[name];
    if (!ac || !buf || !set) { TONES[name]?.(); return; }
    try {
        const src = ac.createBufferSource(), gn = ac.createGain();
        src.buffer = buf;
        if (set.vary) src.playbackRate.value = 1 - set.vary + Math.random() * set.vary * 2;
        gn.gain.value = set.vol * 0.8;
        src.connect(gn).connect(ac.destination);
        src.start();
    } catch { /* 音が出せない端末 */ }
}

// 曲。場面ごとに1曲、切り替えはなめらかに。カードの声が鳴っているあいだは下げる
type BgmName = string;
/** 対戦の曲。対戦ごとに1つ選ぶ(本人 2026-11-27「曲も背景も何パターンか用意してランダムで」) */
const BATTLE_TRACKS = ['battle', 'battle-2', 'battle-3', 'battle-4', 'battle-5', 'battle-6', 'battle-7'];
const bgmVol = (n: string) => n.startsWith('battle') ? 0.34 : n === 'victory' ? 0.5 : 0.4;
let bgmEl: HTMLAudioElement | null = null;
let bgmName: BgmName | null = null;
let bgmDuck = 1;
const fades = new WeakMap<HTMLAudioElement, number>();
function fadeTo(el: HTMLAudioElement, to: number, ms: number, then?: () => void) {
    window.clearInterval(fades.get(el));
    const from = el.volume, t0 = performance.now();
    const id = window.setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
        if (k >= 1) { window.clearInterval(id); then?.(); }
    }, 40);
    fades.set(el, id);
}
export function setBgm(name: BgmName | null) {
    if (name === bgmName) { if (name && bgmEl?.paused && !document.hidden) bgmEl.play().catch(() => { /* まだ操作が無い */ }); return; }
    const old = bgmEl;
    if (old) fadeTo(old, 0, 500, () => old.pause());
    bgmEl = null; bgmName = null;
    if (!name) return;
    const el = new Audio(`/duel/bgm/${name}.mp3?v=${SFX_V}`);
    el.loop = name !== 'victory';
    el.volume = 0;
    bgmEl = el; bgmName = name;
    el.play().then(() => { if (bgmEl === el) fadeTo(el, bgmVol(name) * bgmDuck, 900); else el.pause(); })
        .catch(() => { if (bgmEl === el) { bgmEl = null; bgmName = null; } });   // 操作の前は鳴らせない。次に押したときにもう一度試す
}
let duckTimer = 0;
function duck(on: boolean) {
    window.clearTimeout(duckTimer);
    bgmDuck = on ? 0.3 : 1;
    if (bgmEl && bgmName) fadeTo(bgmEl, bgmVol(bgmName) * bgmDuck, on ? 180 : 600);
    if (on) duckTimer = window.setTimeout(() => duck(false), 9000);   // 終わりの合図が来ない端末でも、下げっぱなしにしない
}

/** 取り込み済みの絵。public/duel/art/manifest.json にある分だけ(scripts/duel-art-import.mjs が書く) */
let ART: Record<string, string> = {};
/** 絵の小さい版(public/duel/art-s。scripts/duel-art-thumbs.mjs が作る)。元の絵は平均 200KB、小さい版は 35KB 前後。
 *  本人(2026-11-29)「モバイルデータで絵を読み込むと、データ使用量が多すぎる」。手札・場・一覧は小さい版で足りる */
let THUMB: Record<string, string> = {};
/** データ節約(モバイル回線では最初から入。曲を流さず、絵はいつも小さい版) */
let LITE = false;
const LITE_KEY = 'duel:lite:v1';
/** 大きく見せる絵か。カードの見た目の幅 × 画面の密度が、小さい版(幅 360px)を超えるときだけ元の絵を使う */
const wantBig = (cssW: number) => !LITE && typeof window !== 'undefined' && cssW * (window.devicePixelRatio || 1) > 420;
/** 絵の URL。小さい版があればそれ(big のときは元の絵) */
function pic(key: string, big = false): string | undefined {
    return big ? ART[key] || THUMB[key] : THUMB[key] || ART[key];
}
function artFor(spec: CardSpec, big = false): string | undefined {
    const k = [`card-${spec.id}`, `${spec.element}-${spec.ability.toLowerCase()}`, spec.element].find(x => ART[x] || THUMB[x]);
    return k ? pic(k, big) : undefined;
}

/** そのカードの画風(100種から id で1つ決まる。scripts/duel-art-generate.mjs の styleIndex と同じ計算) */
function styleOf(id: string): string {
    const fixed = (FIXED_STYLES as Record<string, string>)[id];
    if (fixed) return fixed;
    let h = 0;
    for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return (STYLES as { name: string }[])[h % STYLES.length].name;
}

/** 演じた声のあるカード(public/duel/voice/manifest.json。scripts/duel-voice-generate.mjs が作る) */
let VOICE: Record<string, string> = {};
let voiceEl: HTMLAudioElement | null = null;

/** カードの英文を声に出す(出した瞬間に自動で鳴らす。SOUND を切っていれば鳴らさない)。演じた声があればそれ、無ければ端末の読み上げ */
function speakLine(text: string, id?: string) {
    try {
        voiceEl?.pause();
        if (id && VOICE[id]) {
            window.speechSynthesis?.cancel();
            const el = new Audio(VOICE[id]);
            voiceEl = el;
            duck(true);
            el.onended = el.onerror = () => duck(false);
            el.play().catch(() => duck(false));
            return;
        }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = 1.0;
        duck(true);
        u.onend = u.onerror = () => duck(false);
        window.speechSynthesis.speak(u);
    } catch { /* 読み上げが無い端末 */ }
}

function load<T>(key: string, fallback: T): T {
    try { const v = window.localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; }
}
function save(key: string, value: unknown) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* 残せなくても遊べる */ }
}
/** 待ち時間の倍率。幕開けの「見せる対戦」のあいだだけ縮める(ふだんは 1) */
/** 進行の待ち時間の倍率。小さいほど速い。本人(2026-12-01)「サクサクできてテンポがいい感じ、1試合3分以内」で 1 → 0.75 */
const PACE_PLAY = 0.75;
let PACE = PACE_PLAY;
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms * PACE));

function Sigil({ el, size, color = '#fff' }: { el: string; size: number; color?: string }) {
    const p: Record<string, React.ReactNode> = {
        flame: <path fill={color} d="M12 2c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2 0 2 1 3 2 3 0-3-1-5.3 1-9.3z" />,
        aqua: <path fill={color} d="M12 2.5c4 5 6 8 6 11.5a6 6 0 0 1-12 0c0-3.500 2-6.500 6-11.500z" />,
        wind: <path fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" d="M3 9h10a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6" />,
        earth: <path fill={color} fillRule="evenodd" d="M12 3l9.500 17h-19zM12 9.500l-4.300 7.500h8.600z" />,
        thunder: <path fill={color} d="M13.500 2L4 14h6l-1.500 8L19 10h-6z" />,
    };
    return <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>{p[el] || p.flame}</svg>;
}

/** 読み終えた大きい絵(1度届いたら、次からは最初から大きい版を出す) */
const BIG_READY = new Set<string>();
/** いま出している画面が、札を大量に並べる一覧か(一覧では、見える所まで来てから絵を読む) */
let LAZY_ART = false;
/** 札の絵を、出る前に読んでおく(小さい版) */
function preArt(cards: CardSpec[]) {
    if (typeof window === 'undefined') return;
    for (const c of cards) { const u = artFor(c, false); if (u && !PRE_DONE.has(u)) { PRE_DONE.add(u); const im = new Image(); im.decoding = 'async'; im.src = u; } }
}
const PRE_DONE = new Set<string>();
/** カードの絵。id から毎回同じ模様になる */
function CardArt({ spec, w = 0 }: { spec: CardSpec; w?: number }) {
    const [c0, c1, c2] = PAL[spec.element] || PAL.flame;
    const small = artFor(spec, false);
    const big = wantBig(w) ? artFor(spec, true) : undefined;
    const [bigOk, setBigOk] = useState(() => !!big && BIG_READY.has(big));
    useEffect(() => {
        if (!big || big === small || BIG_READY.has(big)) { setBigOk(!!big && BIG_READY.has(big)); return; }
        let live = true;
        const im = new Image();
        im.onload = () => { BIG_READY.add(big); if (live) setBigOk(true); };
        im.src = big;
        return () => { live = false; };
    }, [big, small]);
    // 小さい版をすぐ出す。大きい版は、届いてから上に重ねる。どちらも届くまでは、黒ではなく札の色を敷く。一覧(大量に並ぶ画面)だけ、見える所まで来てから読む
    const imgStyle: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 22%' };
    if (small) return (
        <>
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${c1}, ${c2})` }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={small} alt="" draggable={false} loading={LAZY_ART ? 'lazy' : 'eager'} decoding="async" style={imgStyle} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {big && big !== small && bigOk && <img src={big} alt="" draggable={false} decoding="async" style={imgStyle} />}
        </>
    );
    const n = (i: number) => spec.id.charCodeAt(i % spec.id.length);
    const sides = 3 + (n(0) % 6), rays = 8 + (n(1) % 9), rot = n(2) % 360, r2 = 30 + (n(3) % 30);
    const poly = (r: number, k: number, off: number) => Array.from({ length: k }).map((_, i) => {
        const a = (i / k) * Math.PI * 2 + off;
        return `${(112 + Math.cos(a) * r).toFixed(1)},${(112 + Math.sin(a) * r).toFixed(1)}`;
    }).join(' ');
    const gid = `g${spec.id.replace(/[^a-zA-Z0-9]/g, '')}`;
    return (
        <svg viewBox="0 0 224 224" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <defs>
                <radialGradient id={gid} cx="50%" cy="42%" r="75%">
                    <stop offset="0%" stopColor="#fff" /><stop offset="28%" stopColor={c0} /><stop offset="68%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
                </radialGradient>
            </defs>
            <rect width="224" height="224" fill={`url(#${gid})`} />
            <g transform={`rotate(${rot} 112 112)`} opacity="0.5">
                {Array.from({ length: rays }).map((_, i) => <line key={i} x1="112" y1="112" x2={112 + Math.cos((i / rays) * Math.PI * 2) * 180} y2={112 + Math.sin((i / rays) * Math.PI * 2) * 180} stroke="#fff" strokeWidth={i % 2 ? 1 : 3} />)}
            </g>
            <polygon points={poly(92, sides, rot / 57)} fill="none" stroke="#fff" strokeWidth="2" opacity="0.75" />
            <polygon points={poly(92 - r2 / 2, sides, rot / 57 + Math.PI / sides)} fill={c2} opacity="0.28" />
            <circle cx="112" cy="112" r={r2 + 22} fill="none" stroke={c2} strokeWidth="1.5" opacity="0.6" strokeDasharray={`${4 + (n(4) % 8)} ${3 + (n(5) % 6)}`} />
            <circle cx="112" cy="112" r="38" fill={c2} opacity="0.55" />
            <circle cx="112" cy="112" r="38" fill="none" stroke="#fff" strokeWidth="2.5" />
            <g transform="translate(84 84)"><Sigil el={spec.element} size={56} /></g>
        </svg>
    );
}

// 数字の宝石。色ガラスの結晶(試作 /english/duel/lab/glass の C4 案)。
// 経緯(2026-11-27): 丸い珠 →「しょぼい」→ 面取りの濃い宝石 →「強調が強すぎる。もっと調和させて」→ 透ける案 →「はみ出していい」→ C4 に決定。
// 透ける色ガラスに白い細い縁、面の線。後ろの絵が透けるので絵となじむ。外の光と三重の縁はやめた。
// 形で意味を分ける: コスト = 六角(緑)、攻撃 = 菱形(青)、体力 = 盾(赤)。呼ぶ側は今まで通り色を渡すだけで、色から形を決める。
// 数字は高さのそろった太い書体を、形の重心に置く(Georgia は数字の高さがばらばらで、真ん中に見えない)。
const JEWEL: Record<string, { d: string; cy: number }> = {
    '#047857': { d: 'M24 2 L43.500 13 V35 L24 46 L4.500 35 V13 Z', cy: 24 },
    '#1D4ED8': { d: 'M24 1.500 L46 24 L24 46.500 L2 24 Z', cy: 24 },
    '#B91C1C': { d: 'M24 2.500 L43.500 8.500 V23 C43.500 34.500 35 42 24 46 C13 42 4.500 34.500 4.500 23 V8.500 Z', cy: 22.500 },
};
function Gem({ value, color, size, tint }: { value: number | string; color: [string, string]; size: number; tint?: string }) {
    const id = useId().replace(/:/g, '');
    const j = JEWEL[color[1]] || JEWEL['#047857'];
    const two = String(value).length > 1;
    return (
        <svg width={size} height={size} viewBox="0 0 48 48" style={{ display: 'block', flexShrink: 0, overflow: 'visible', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))' }}>
            <defs>
                <clipPath id={`c${id}`}><path d={j.d} /></clipPath>
                <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.45" stopColor="#fff" stopOpacity="0.05" /><stop offset="1" stopColor="#000" stopOpacity="0.25" /></linearGradient>
            </defs>
            <path d={j.d} fill={color[1]} fillOpacity="0.5" />
            <path d={j.d} fill={`url(#h${id})`} />
            <g clipPath={`url(#c${id})`} stroke="rgba(255,255,255,0.45)" strokeWidth="0.800" fill="none">
                <path d={j.d} transform={`translate(24 ${j.cy}) scale(0.6) translate(-24 ${-j.cy})`} />
                <line x1="24" y1={j.cy} x2="24" y2="0" /><line x1="24" y1={j.cy} x2="0" y2="40" /><line x1="24" y1={j.cy} x2="48" y2="40" />
            </g>
            <path d={j.d} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.600" />
            <text x="24" y={j.cy} textAnchor="middle" dominantBaseline="central" fontFamily={'"Arial Black", "Segoe UI Black", "Helvetica Neue", Arial, sans-serif'} fontWeight="900" fontSize={two ? 19 : 24}
                fill={tint || '#fff'} stroke="rgba(0,0,0,0.62)" strokeWidth="2.600" strokeLinejoin="round" paintOrder="stroke">{value}</text>
        </svg>
    );
}

// 枠・影・窓・帯の値は、本物のカード(training/card-preview/page.tsx の getCardFrame / getCardShadow / getCardWindowBg /
// getFrameAccent と CARD_RANKS)から写した。角は 8px、縁は 8px、内側の余白は 6px、上の帯・窓・下の帯の3段。
// 向こうを直したら、ここも同じ値に直す。
const RANK_STYLE: { paper: string; edge: string; shadow: string; win: string; accent: string; label: string }[] = [
    { paper: 'linear-gradient(#FAFAF9, #FAFAF9)', edge: 'linear-gradient(#E7E5E4, #E7E5E4)', shadow: '0 4px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)', win: '#F5F5F4', accent: '#E7E5E4', label: '#A8A29E' },
    { paper: 'linear-gradient(#FFFBF5, #FFFBF5)', edge: 'linear-gradient(135deg, #CD7F32 0%, #E8B87A 30%, #CD7F32 60%, #A0622E 100%)', shadow: '0 6px 16px rgba(205,127,50,0.15), 0 2px 6px rgba(205,127,50,0.1)', win: 'linear-gradient(180deg, #FDF8F0, #FAF0E4)', accent: '#CD7F32', label: '#CD7F32' },
    { paper: 'linear-gradient(#F8FAFB, #F8FAFB)', edge: 'linear-gradient(135deg, #e2e8f0 0%, #ffffff 40%, #cbd5e1 60%, #94a3b8 100%)', shadow: '0 6px 20px rgba(148,163,184,0.25), 0 2px 8px rgba(148,163,184,0.15)', win: 'linear-gradient(135deg, #F1F5F9 0%, #E2E8F0 100%)', accent: '#94A3B8', label: '#94A3B8' },
    { paper: 'linear-gradient(180deg, #FFFEF5 0%, #FFFBEB 100%)', edge: 'linear-gradient(135deg, #D4AF37 0%, #FFF2A8 25%, #F6C85F 50%, #D4AF37 75%, #B8941E 100%)', shadow: '0 8px 24px rgba(212,175,55,0.35), 0 4px 12px rgba(246,200,95,0.25)', win: 'radial-gradient(ellipse at top, #FFFBEB, #FFF3CC 100%)', accent: '#D4AF37', label: '#F6C85F' },
    { paper: 'linear-gradient(135deg, #FAF5FF 0%, #F3E8FF 50%, #E0E7FF 100%)', edge: 'linear-gradient(135deg, #E879F9 0%, #A855F7 25%, #6366F1 50%, #3B82F6 75%, #06B6D4 100%)', shadow: '0 8px 30px rgba(168,85,247,0.3), 0 4px 16px rgba(99,102,241,0.25)', win: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(243,232,255,0.8))', accent: '#A855F7', label: '#A855F7' },
    { paper: 'linear-gradient(135deg, #1C1917 0%, #2D2438 50%, #1c1813 100%)', edge: 'linear-gradient(135deg, #18181B 0%, #A855F7 40%, #D4AF37 60%, #18181B 100%)', shadow: '0 12px 40px rgba(0,0,0,0.5), 0 0 20px rgba(212,175,55,0.4), 0 0 30px rgba(168,85,247,0.3)', win: 'radial-gradient(circle at center, #2D2438 0%, #181A1B 100%)', accent: '#D4AF37', label: '#D4AF37' },
];
const RANK_NAMES = ['', 'BRONZE', 'SILVER', 'GOLD', 'HOLO', 'LEGENDARY'];

/**
 * カード1枚。枠は本物のカードの値(240×340、角8px、縁8px)。絵は全面(本人 2026-11-27「絵が隠れちゃう。絵が優先で全部写して」)。
 * 英語は下の薄い幕に、金の細い線に挟んだ斜体で出す(試作 /english/duel/lab の A 案)。
 * chant = 出した瞬間の見せ場。1語ずつ順に光る(同 D 案)。読み上げは呼ぶ側(perform)が鳴らす。
 */
function Card({ spec, w, back, chant, noCost, fx, onClick, onHover, attrs, style }: {
    spec: CardSpec; w: number; back?: boolean; chant?: boolean; noCost?: boolean;
    fx?: 'chosen' | 'playable' | 'dim';
    onClick?: () => void; onHover?: (s: CardSpec | null) => void; attrs?: Record<string, string | number>; style?: React.CSSProperties;
}) {
    const k = w / CW;
    const R = RANK_STYLE[spec.rank];
    const [, c1] = PAL[spec.element] || PAL.flame;
    const ring =
        fx === 'chosen' ? `0 0 0 4px #fff, 0 0 30px 10px ${GOLD}`
            : fx === 'playable' ? '0 0 0 3px rgba(52,211,153,0.95), 0 0 18px 5px rgba(16,185,129,0.75)'
                : spec.evo ? `0 0 0 ${1 + spec.evo}px #F6C85F, 0 0 ${8 + spec.evo * 8}px ${spec.evo * 2}px rgba(246,200,95,0.85)` : R.shadow;
    const words = spec.text.split(' ');
    const step = Math.min(0.16, 1.15 / words.length);
    const size = spec.text.length > 80 ? 12 : spec.text.length > 55 ? 13.5 : spec.text.length > 30 ? 15.5 : 18;
    const hot = new Set((spec.word || '').toLowerCase().split(' ').filter(Boolean));
    const isHot = (x: string) => { const t = x.toLowerCase().replace(/[^a-z]/g, ''); return hot.has(t) || [...hot].some(h => h.length >= 5 && t.startsWith(h)); };   // executives のような変化形も光らせる
    const own = !!ART[`card-${spec.id}`];
    return (
        <div {...attrs} onClick={onClick} onMouseEnter={onHover ? () => onHover(spec) : undefined} onMouseLeave={onHover ? () => onHover(null) : undefined}
            style={{ position: 'relative', width: w, height: CH * k, flexShrink: 0, cursor: onClick ? 'pointer' : 'default', filter: fx === 'dim' ? 'saturate(0.6) brightness(0.72)' : undefined, ...style }}>
            <div style={{
                width: CW, height: CH, transform: `scale(${k})`, transformOrigin: 'top left', position: 'relative', overflow: 'hidden', boxSizing: 'border-box',
                border: '8px solid transparent', borderRadius: 8,
                background: `linear-gradient(#14101F, #14101F) padding-box, ${R.edge} border-box`,
                boxShadow: ring,
            }}>
                {back ? (
                    ART['card-back']
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={pic('card-back')} alt="" draggable={false} decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                        : (
                            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, #FFF8DC 0%, #F6C85F 45%, #B8941E 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ position: 'absolute', inset: 8, border: '3px double #fff', borderRadius: 6, opacity: 0.8 }} />
                                <div style={{ width: 110, height: 110, borderRadius: '50%', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(140,109,15,0.55)' }}>
                                    <span style={{ fontSize: 60, fontWeight: 900, color: '#fff', fontFamily: 'Georgia, serif' }}>E</span>
                                </div>
                            </div>
                        )
                ) : (
                    <>
                        <CardArt spec={spec} w={w} />
                        {/* 下の幕と英語 */}
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '52%', background: 'linear-gradient(180deg, rgba(10,8,30,0) 0%, rgba(10,8,30,0.72) 48%, rgba(10,8,30,0.94) 100%)' }} />
                        <div style={{ position: 'absolute', left: 14, right: 14, bottom: 44, textAlign: 'center' }}>
                            <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #FFF2A8, transparent)', marginBottom: 6 }} />
                            {spec.word && (
                                <div style={{ marginBottom: chant ? 4 : 0 }}>
                                    <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: spec.word.length > 11 ? 23 : 30, lineHeight: 1.1, letterSpacing: 0.5, color: '#FFF6C8', textShadow: '0 0 12px rgba(246,200,95,0.9), 0 2px 3px #000' }}>{spec.word}</div>
                                    <div style={{ marginTop: 3, fontSize: 13, fontWeight: 800, lineHeight: 1.3, color: '#fff', textShadow: '0 1px 3px #000' }}>{spec.ja}</div>
                                </div>
                            )}
                            {(!spec.word || chant) && (
                                <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic', fontSize: spec.word ? Math.min(size, 13.5) : size, lineHeight: 1.32, color: '#FFFDF2', textShadow: '0 0 8px rgba(253,230,138,0.85), 0 1px 2px #000', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {chant
                                        ? words.map((x, i) => <span key={i} style={{ display: 'inline-block', marginRight: '0.28em', opacity: 0.28, animation: `duel-${isHot(x) ? 'chant-hot' : 'chant'} .5s ease-out ${0.15 + i * step}s forwards` }}>{x}</span>)
                                        : spec.text}
                                </div>
                            )}
                            <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #FFF2A8, transparent)', marginTop: 6 }} />
                            {spec.spell && (
                                <div data-spell={spec.spell} style={{ marginTop: 4, fontSize: 9, lineHeight: 1.3, color: 'rgba(237,233,254,0.96)', textShadow: '0 1px 2px #000' }}>
                                    <b style={{ letterSpacing: 1, color: '#C4B5FD' }}>{LANG === 'ja' ? '呪文' : 'SPELL'} · {SPELL_NAME[spec.spell][LANG === 'ja' ? 0 : 1]}</b>{!noCost && <> {spellText(spec.spell, spec.cost)[LANG === 'ja' ? 0 : 1]}</>}
                                </div>
                            )}
                            {!spec.spell && spec.ability !== 'NONE' && (
                                <div style={{ marginTop: 4, fontSize: 9, lineHeight: 1.3, color: 'rgba(255,242,168,0.92)', textShadow: '0 1px 2px #000' }}>
                                    <b style={{ letterSpacing: 1, color: c1 }}>{abilityName(spec.ability)}</b> {LANG === 'ja' ? ABILITY_JA[spec.ability] : ABILITY_TEXT[spec.ability]}
                                </div>
                            )}
                        </div>
                        {/* 上: コスト … 属性と枠 */}
                        <div style={{ position: 'absolute', right: 6, top: 7, display: 'flex', gap: 4, alignItems: 'center' }}>
                            {rankLabel(spec) && <span style={{ fontSize: 8, fontWeight: 900, letterSpacing: 1.5, color: R.label, background: 'rgba(10,8,30,0.6)', borderRadius: 4, padding: '1px 5px' }}>{rankLabel(spec)}</span>}
                            {spec.spell && <span style={{ fontSize: 9, fontWeight: 900, letterSpacing: 1, color: '#1E1B4B', background: 'linear-gradient(180deg, #EDE9FE, #A78BFA)', borderRadius: 4, padding: '1px 6px' }}>{LANG === 'ja' ? '呪文' : 'SPELL'}</span>}
                            <span style={{ fontSize: 9, fontWeight: 900, letterSpacing: 1, color: '#fff', background: 'rgba(10,8,30,0.6)', border: `1px solid ${c1}`, borderRadius: 4, padding: '1px 6px' }}>{elementLabel(spec)}</span>
                        </div>
                        {/* 下: ATK … 画風・番号 … HP */}
                        {/* 四隅の飾り */}
                        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => (
                            <svg key={`${x}${y}`} width="30" height="30" viewBox="0 0 30 30" style={{ position: 'absolute', [x ? 'right' : 'left']: 3, [y ? 'bottom' : 'top']: 3, transform: `scale(${x ? -1 : 1}, ${y ? -1 : 1})`, opacity: 0.9, pointerEvents: 'none' } as React.CSSProperties}>
                                <path d="M2 28 V9 C2 5 5 2 9 2 H28" fill="none" stroke="#FFF2A8" strokeWidth="1.400" />
                                <path d="M6 22 V11 C6 8 8 6 11 6 H22" fill="none" stroke="#FFF2A8" strokeWidth="0.700" opacity="0.7" />
                                <circle cx="8.500" cy="8.500" r="2" fill="#FFF2A8" />
                            </svg>
                        ))}
                        <div style={{ position: 'absolute', left: 44, right: 44, bottom: 9, textAlign: 'center', fontSize: 7.5, fontWeight: 700, letterSpacing: 1, lineHeight: 1.35, color: 'rgba(255,255,255,0.5)', fontFamily: 'monospace' }}>
                            {own && <>{spec.style || styleOf(spec.id)}<br /></>}{spec.tier} · {spec.no ? `No.${spec.no}` : spec.id.slice(0, 6)}
                        </div>
                    </>
                )}
            </div>
            {!back && (
                <>
                    {!noCost && <div style={{ position: 'absolute', left: -w * 0.06, top: -w * 0.06 }}><Gem value={spec.cost} color={['#6EE7B7', '#047857']} size={Math.round(w * 0.22)} /></div>}
                    {!noCost && !spec.spell && <div style={{ position: 'absolute', left: -w * 0.06, bottom: -w * 0.06 }}><Gem value={spec.atk} color={['#93C5FD', '#1D4ED8']} size={Math.round(w * 0.22)} /></div>}
                    {!noCost && !spec.spell && <div style={{ position: 'absolute', right: -w * 0.06, bottom: -w * 0.06 }}><Gem value={spec.hp} color={['#FCA5A5', '#B91C1C']} size={Math.round(w * 0.22)} /></div>}
                </>
            )}
        </div>
    );
}

/** 場のユニット。カードではなく、絵だけのアーチ形の駒。左下に ATK(青)、右下に HP(赤)。英語は駒の下に出す */
function Token({ spec, w, atk, hp, fx, attrs, onClick, onHover }: {
    spec: CardSpec; w: number; atk: number; hp: number; fx?: 'ready' | 'target' | 'chosen' | 'spent';
    attrs?: Record<string, string | number>; onClick?: () => void; onHover?: (s: CardSpec | null) => void;
}) {
    const R = RANK_STYLE[spec.rank];
    const [, c1, c2] = PAL[spec.element] || PAL.flame;
    const h = Math.round(w * 1.24), gem = Math.round(w * 0.4), bw = Math.max(3, Math.round(w * 0.055));
    const shape = `${w / 2}px ${w / 2}px ${w * 0.16}px ${w * 0.16}px`;
    const edge = spec.rank === 0 ? 'linear-gradient(160deg, #FAFAF9 0%, #A8A29E 45%, #F5F5F4 70%, #78716C 100%)' : R.edge;
    const glow = fx === 'chosen' ? `0 0 0 3px #fff, 0 0 26px 10px ${GOLD}` : fx === 'spent' ? '0 6px 12px rgba(0,0,0,0.45)' : '0 8px 16px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.35)';
    const anim = fx === 'ready' ? 'duel-ready 1.3s ease-in-out infinite' : fx === 'target' ? 'duel-target 0.9s ease-in-out infinite' : undefined;
    return (
        <div {...attrs} onClick={onClick} onMouseEnter={onHover ? () => onHover(spec) : undefined} onMouseLeave={onHover ? () => onHover(null) : undefined}
            style={{ position: 'relative', width: w, height: h, cursor: onClick ? 'pointer' : 'default', filter: fx === 'spent' ? 'saturate(0.55) brightness(0.82)' : undefined, animation: fx === 'ready' || fx === 'chosen' ? 'duel-float 2.4s ease-in-out infinite' : undefined }}>
            <div style={{ position: 'absolute', left: '8%', right: '8%', bottom: -h * 0.09, height: h * 0.16, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)' }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: shape, border: `${bw}px solid transparent`, background: `linear-gradient(#111, #111) padding-box, ${edge} border-box`, overflow: 'hidden', boxShadow: anim ? undefined : glow, animation: anim }}>
                <CardArt spec={spec} w={w} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.5) 100%)' }} />
                {spec.ability === 'WARD' && <div style={{ position: 'absolute', inset: 0, borderRadius: shape, boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.9), inset 0 0 18px 6px rgba(96,165,250,0.95)' }} />}
            </div>
            {spec.ability !== 'NONE' && (
                <div style={{ position: 'absolute', left: '50%', top: -Math.round(w * 0.07), transform: 'translateX(-50%)', fontSize: Math.max(8, w * 0.1), fontWeight: 900, letterSpacing: 1, color: '#fff', background: `linear-gradient(180deg, ${c1}, ${c2})`, border: '1.5px solid #fff', borderRadius: 999, padding: '0 7px', lineHeight: 1.5, whiteSpace: 'nowrap', boxShadow: '0 2px 5px rgba(0,0,0,0.45)' }}>{abilityName(spec.ability)}</div>
            )}
            <div style={{ position: 'absolute', left: -gem * 0.28, bottom: -gem * 0.22 }}><Gem value={atk} color={['#93C5FD', '#1D4ED8']} size={gem} tint={atk > spec.atk ? '#BBF7D0' : undefined} /></div>
            <div style={{ position: 'absolute', right: -gem * 0.28, bottom: -gem * 0.22 }}><Gem value={hp} color={['#FCA5A5', '#B91C1C']} size={gem} tint={hp < spec.hp ? '#FECACA' : undefined} /></div>
        </div>
    );
}

/** 動く絵があるプレイヤー(public/duel/live。動画AIで、元の絵と同じ構図のまま動かした数秒の繰り返し)。無い人は止め絵のまま */
const LIVE: Record<string, string> = { you: '/duel/live/you.mp4', gray: '/duel/live/gray.mp4' };
/** 3Dのフィギュア(勝った瞬間の決めポーズに使う)。three.js ごと、要るときにだけ読み込む */
const Figure3D = dynamic(() => import('./DuelFigure'), { ssr: false });
/** リーダー。金の輪の中に絵(無ければ紋章)。右下に体力、下に名前の札。live があれば、絵の上で動画を繰り返し流す(データ節約のときは流さない) */
function Leader({ side, hp, size, hit, target, onClick, art, label, live }: { side: 0 | 1; hp: number; size: number; hit: boolean; target: boolean; onClick?: () => void; art?: string; label?: string; live?: string }) {
    const c = side === 0 ? ['#A7F3D0', '#059669', '#064E3B'] : ['#FECDD3', '#E11D48', '#881337'];
    const img = art || ART[side === 0 ? 'leader-you' : 'leader-rival'];   // ボス戦では、相手の顔がそのボスになる
    const gem = Math.round(size * 0.46);
    return (
        <div data-leader={side} onClick={onClick} style={{ position: 'relative', width: size, height: size, cursor: onClick ? 'pointer' : 'default', animation: hit ? 'duel-shake 0.4s ease' : undefined }}>
            <div style={{ position: 'absolute', inset: -Math.round(size * 0.09), borderRadius: '50%', background: 'conic-gradient(from 0deg, #8C6D0F, #FFF2A8, #D4AF37, #8C6D0F, #FFF2A8, #D4AF37, #8C6D0F)', boxShadow: '0 10px 24px rgba(0,0,0,0.6)' }} />
            <div style={{ position: 'absolute', inset: -Math.round(size * 0.04), borderRadius: '50%', background: '#3B2F16' }} />
            <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden',
                background: `radial-gradient(circle at 38% 28%, #fff 0%, ${c[0]} 22%, ${c[1]} 62%, ${c[2]} 100%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: target ? 'duel-target 0.9s ease-in-out infinite' : undefined,
            }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {img && live && !LITE && <video data-live src={live} poster={img} autoPlay loop muted playsInline preload="auto" style={{ position: 'absolute', inset: 0, zIndex: 1, width: '100%', height: '100%', objectFit: 'cover', objectPosition: art ? '50% 16%' : undefined, transform: art ? 'scale(1.5)' : undefined, transformOrigin: '50% 22%', pointerEvents: 'none' }} />}
                {img ? <img src={img} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: art ? '50% 16%' : undefined, transform: art ? 'scale(1.5)' : undefined, transformOrigin: '50% 22%' }} /> : (
                    <svg viewBox="0 0 64 64" width={size * 0.62} height={size * 0.62}>
                        <path d="M8 44l4-24 12 12 8-18 8 18 12-12 4 24z" fill="#fff" opacity="0.95" />
                        <rect x="8" y="46" width="48" height="6" rx="2" fill="#fff" opacity="0.95" />
                        <circle cx="32" cy="12" r="3.500" fill="#FFF2A8" /><circle cx="11" cy="19" r="3" fill="#FFF2A8" /><circle cx="53" cy="19" r="3" fill="#FFF2A8" />
                    </svg>
                )}
            </div>
            <div style={{ position: 'absolute', right: -gem * 0.5, bottom: -gem * 0.12 }}><Gem value={hp} color={['#FCA5A5', '#B91C1C']} size={gem} tint={hp < START_HP ? '#FECACA' : undefined} /></div>
            <div style={{ position: 'absolute', left: '50%', bottom: -Math.round(size * 0.2), transform: 'translateX(-50%)', fontSize: Math.max(9, size * 0.12), fontWeight: 900, letterSpacing: 3, color: '#FFF2A8', background: 'linear-gradient(180deg, #5B4513, #2E220A)', border: '1.5px solid #D4AF37', borderRadius: 4, padding: '1px 10px', fontFamily: 'Georgia, serif', whiteSpace: 'nowrap' }}>{label || (side === 0 ? BT[LANG].you : BT[LANG].rival)}</div>
        </div>
    );
}

/** 金の縁の小さな札(枚数やエナジーを書く) */
function Plaque({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
    return (
        <div style={{ background: 'linear-gradient(180deg, #4A3A14, #2A1F08)', border: '2px solid #D4AF37', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,242,168,0.35)', color: '#FFF2A8', fontWeight: 900, fontFamily: 'Georgia, serif', whiteSpace: 'nowrap', ...style }}>{children}</div>
    );
}

interface Pop { id: number; x: number; y: number; text: string; color: string }
interface Ghost { id: number; x: number; y: number; w: number; spec: CardSpec }
interface Burst { id: number; x: number; y: number; color: string }

// ── ルールのデモ(盤面が勝手に動いて、順に説明する)──
// 本人(2026-11-27)「ページ開いてルールとか説明するデモを作って」。初めて開いたとき自動で流れ、HOW TO PLAY で見直せる。
// 中身は本物のカード(山の先頭から)に、説明用の数字と能力をかぶせたもの。行動は本番と同じ apply() を通る。
const DEMO_SEEN_KEY = 'duel:demo:seen:v1';
/** 幕開けで見せる対戦の盤面。追いつめられた終盤から始まる */
function trailerGame(pool: CardSpec[]): Game {
    const mk = (id: string, i: number, o: Partial<CardSpec>): CardSpec => ({ ...(pool.find(c => c.id === id) || pool[i % pool.length]), ...o });
    const unit = (uid: number, card: CardSpec): Unit => ({ uid, card, atk: card.atk, hp: card.hp, attacked: false, summonedTurn: 5 });
    const me: Side = {
        hp: 5, energy: 0, energyMax: 5, grave: [],
        field: [unit(1, mk('tw005', 4, { cost: 3, atk: 5, hp: 3, ability: 'NONE' })), unit(2, mk('tw316', 15, { cost: 3, atk: 4, hp: 4, ability: 'NONE' }))],
        hand: [mk('tw002', 1, { cost: 3, atk: 4, hp: 3, ability: 'RUSH' }), mk('tw536', 35, { cost: 2, atk: 2, hp: 3, ability: 'NONE' })],
        deck: [mk('tw727', 26, { cost: 3, atk: 3, hp: 3, ability: 'NONE' }), mk('tw651', 50, { cost: 2, atk: 2, hp: 2, ability: 'NONE' }), mk('tw001', 0, { cost: 2, atk: 2, hp: 2, ability: 'NONE' })],
    };
    const foe: Side = {
        hp: 9, energy: 4, energyMax: 6, grave: [],
        field: [unit(3, mk('tw739', 38, { cost: 4, atk: 4, hp: 5, ability: 'WARD' })), unit(4, mk('tw406', 5, { cost: 3, atk: 3, hp: 4, ability: 'NONE' }))],
        hand: [mk('tw020', 19, { cost: 2, atk: 2, hp: 2, ability: 'NONE' }), mk('tw009', 8, { cost: 2, atk: 2, hp: 3, ability: 'NONE' })],
        deck: [mk('tw012', 11, { cost: 3, atk: 3, hp: 3, ability: 'NONE' }), mk('tw013', 12, { cost: 2, atk: 2, hp: 2, ability: 'NONE' }), mk('tw014', 13, { cost: 3, atk: 2, hp: 4, ability: 'NONE' }), mk('tw015', 14, { cost: 2, atk: 2, hp: 2, ability: 'NONE' })],
    };
    return { seed: 7, turn: 8, active: 1, sides: [me, foe], winner: null, log: ['Trailer.'], nextUid: 10, surge: { pts: [1, 0], turn: [0, 0] } };
}
function demoGame(pool: CardSpec[]): Game {
    const pick = (i: number, o: Partial<CardSpec>): CardSpec => ({ ...pool[i % pool.length], ...o, spell: undefined });
    const me: Side = {
        hp: START_HP, energy: 1, energyMax: 1, field: [], grave: [],
        hand: [pick(0, { cost: 1, atk: 2, hp: 3, ability: 'NONE' }), pick(1, { cost: 2, atk: 2, hp: 2, ability: 'RUSH' }), pick(2, { cost: 3, atk: 3, hp: 4, ability: 'INSIGHT' })],
        deck: [pick(6, { cost: 3, atk: 3, hp: 3, ability: 'HEAL' }), pick(7, { cost: 4, atk: 4, hp: 4, ability: 'STRIKE' }), pick(8, { cost: 2, atk: 2, hp: 3, ability: 'NONE' })],
    };
    const foe: Side = {
        hp: START_HP, energy: 0, energyMax: 0, field: [], grave: [],
        hand: [pick(3, { cost: 1, atk: 1, hp: 2, ability: 'NONE' }), pick(4, { cost: 2, atk: 1, hp: 4, ability: 'WARD' }), pick(5, { cost: 4, atk: 4, hp: 5, ability: 'NONE' })],
        deck: [pick(9, { cost: 3, atk: 3, hp: 3, ability: 'NONE' }), pick(10, { cost: 2, atk: 2, hp: 2, ability: 'NONE' }), pick(11, { cost: 3, atk: 2, hp: 4, ability: 'NONE' })],
    };
    return { seed: 1, turn: 1, active: 0, sides: [me, foe], winner: null, log: ['Demo.'], nextUid: 1 };
}
const DEMO_STEPS: { cap: string; act?: Action; read?: number }[] = [
    { cap: `Each leader has ${START_HP} HP. Bring the rival leader to 0 and you win.`, read: 3800 },
    { cap: 'You get 1 more energy every turn. The green gem on a card is its cost.', read: 3800 },
    { cap: 'You have 1 energy. Tap a glowing card to play it.', act: { type: 'play', idx: 0 }, read: 2600 },
    { cap: 'A unit cannot attack on the turn it is played. End your turn.', act: { type: 'end' }, read: 3000 },
    { cap: 'The rival plays a unit too.', act: { type: 'play', idx: 0 }, read: 1600 },
    { cap: 'Blue gem = attack. Red gem = health.', act: { type: 'end' }, read: 3000 },
    { cap: 'Tap your unit, then a target. Each one loses health equal to the other\'s attack.', act: { type: 'attack', a: 1, t: 2 }, read: 3600 },
    { cap: 'Health at 0 means destroyed. Yours survived with 2 left.', read: 3000 },
    { cap: 'RUSH: this unit can attack on the turn it is played.', act: { type: 'play', idx: 0 }, read: 2800 },
    { cap: 'Nothing in the way? Hit the rival leader.', act: { type: 'attack', a: 3, t: null }, read: 2400 },
    { cap: 'End your turn.', act: { type: 'end' }, read: 1400 },
    { cap: 'WARD: enemies must attack this unit first.', act: { type: 'play', idx: 0 }, read: 2000 },
    { cap: 'The WARD blocks the way to the leader.', act: { type: 'end' }, read: 2600 },
    { cap: 'So break the WARD first.', act: { type: 'attack', a: 1, t: 4 }, read: 2200 },
    { cap: 'One more hit.', act: { type: 'attack', a: 3, t: 4 }, read: 1500 },
    { cap: 'Other abilities. HEAL: +2 HP to your leader. INSIGHT: draw a card. STRIKE: 2 damage to the strongest enemy.', read: 5200 },
    { cap: 'That is everything. Pick 20 cards and duel.', read: 3000 },
];

/** 0 から to まで、数え上げて見せる数字 */
function CountUp({ to, delay = 0 }: { to: number; delay?: number }) {
    const [v, setV] = useState(0);
    useEffect(() => {
        let raf = 0;
        const t0 = performance.now() + delay;
        const tick = (now: number) => {
            const k = Math.max(0, Math.min(1, (now - t0) / 900));
            setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
            if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        const done = setTimeout(() => setV(to), delay + 1200);   // 裏のタブなどで描画が止まっていても、最後は正しい数にする
        return () => { cancelAnimationFrame(raf); clearTimeout(done); };
    }, [to, delay]);
    return <>{v}</>;
}

// 最初の画面とカード一覧の文言(日本語 / 英語)。対戦中の短い札(ENERGY など)は英語のまま
const LANG_KEY = 'duel:lang:v1';
const TEXT = {
    ja: {
        pitch: '自分の英語カードで戦うカードゲーム。カードを出すたびに、英語の音声が流れる。相手のリーダーの体力を0にしたら勝ち。',
        play: '対戦する', playSub: 'コンピューターと1戦。デッキは自動で組まれる',
        online: '友だちと対戦', onlineSub: '招待リンクを送るだけ。相手は登録もデッキも不要。',
        walk: '中庭を歩く', walkSub: '3Dの中庭を歩き、声を聞きながら20枚を自分で選ぶ。',
        how: 'チュートリアル', howSub: '案内に沿って押すだけ。約3分で、遊び方をひととおり体験できる。',
        guide: 'ルールブック', guideSub: '図で読む。画面の見方から、勝つコツまで。',
        cards: 'カードを見る', cardsSub: '絵と英文と声。押すと大きく表示される。',
        record: '戦績', win: '勝', lose: '敗', loading: 'カードを読み込み中...', loadFail: 'カードを読み込めなかった。もう一度読み込んで。',
        back: '戻る', count: '枚', cardsHint: 'カードを押すと、大きく表示される。', close: '閉じる',
        listen: '読み上げを聞く', listenActed: '声を聞く', cost: 'コスト', atk: '攻撃', hp: '体力', noAbility: '能力なし', style: '画風',
        room: '対戦の部屋', roomHelp: 'このリンクを相手に送る。相手が開いた瞬間に対戦が始まる。', waiting: '相手を待っています...', copy: 'リンクをコピー', cancel: 'やめる',
    },
    en: {
        pitch: 'A card game played with your own English lines. Every card you play is spoken aloud. Bring the rival leader to 0 HP to win.',
        play: 'Play', playSub: 'One match against the computer. Your deck is built for you',
        online: 'Play a friend', onlineSub: 'Send an invite link. No account or deck needed on their side',
        walk: 'Walk the grounds', walkSub: 'A 3D courtyard. Hear each card and pick your own twenty',
        how: 'Tutorial', howSub: 'Follow the guide and press what lights up. About three minutes, hands-on',
        guide: 'Rulebook', guideSub: 'Read it with pictures: the screen, the cards, a turn, tips',
        cards: 'Cards', cardsSub: 'Art, lines and voices. Tap one to see it large',
        record: 'Record', win: 'W', lose: 'L', loading: 'Loading cards...', loadFail: 'Could not load the cards. Reload the page.',
        back: 'Back', count: 'cards', cardsHint: 'Tap a card to see it large.', close: 'Close',
        listen: 'Hear it read', listenActed: 'Hear the voice', cost: 'Cost', atk: 'Attack', hp: 'Health', noAbility: 'No ability', style: 'Art style',
        room: 'ONLINE ROOM', roomHelp: 'Send this link. The duel starts the moment they open it.', waiting: 'Waiting for the other player...', copy: 'Copy link', cancel: 'Cancel',
    },
} as const;
/** いま表示している言語。対戦の部品(Card など)は DuelGame の外にあるので、ここから読む。DuelGame が描くたびに書き込む */
let LANG: 'ja' | 'en' = 'ja';
// 裏版(C2 の語のパック、iwasaki だけ)。本人(2026-11-28)「TOEIC 980点の人でも、C2 レベルにお前はいないんだよ、と挫折を与えるレベルの裏版も作って。そこからしか俺は学ばない」。
// 表とのちがい: カードに日本語を出さず、英語の定義で戦う。見切りと試練は、まぎらわしい語の定義4つから選ぶ。殿堂入りには進化の印が3つ要る。日本語は、殿堂入りした言葉だけ開く。
let DEEP = false;
/** 旅(/word-duel/quest)の記録がある人。町を、言の葉島の町として見せる(呼び名と案内だけ替える。元の町は duel:classic:v1 で戻る) */
let JN: Journey | null = null;
// 本人(2026-11-27)「日本人が使いやすいように日本語の表記を工夫して、バトル説明も超丁寧に」。対戦中の表示は全部ここから出す(English に切り替えると元の英語)
const ABILITY_NAME_JA: Record<string, string> = { HEAL: '回復', STRIKE: '一撃', WARD: '守護', INSIGHT: 'ひらめき', RUSH: '速攻', NONE: '' };
const abilityName = (a: string) => LANG === 'ja' ? (ABILITY_NAME_JA[a] ?? a) : a;
const ELEMENT_JA: Record<string, string> = { flame: '炎', aqua: '水', wind: '風', earth: '土', thunder: '雷' };
const POS_LABEL: Record<string, [string, string]> = { flame: ['動詞', 'VERB'], earth: ['名詞', 'NOUN'], wind: ['形容詞', 'ADJ'], thunder: ['副詞', 'ADV'], aqua: ['熟語', 'PHRASE'] };
/** カード右上の札。単語カードは品詞、ふつうのカードは属性 */
const elementLabel = (c: CardSpec) => c.word ? (POS_LABEL[c.element] || ['', ''])[LANG === 'ja' ? 0 : 1] : LANG === 'ja' ? ELEMENT_JA[c.element] : ELEMENT_NAMES[c.element];
/** その隣の札。単語カードは TOEIC の点数帯、ふつうのカードはランク */
const rankLabel = (c: CardSpec) => c.word ? (DEEP ? `DEPTH ${((c.band || 500) - 400) / 100}` : `${bandText(c.band || 500)}`) : RANK_NAMES[c.rank];
const BT = {
    ja: {
        you: 'あなた', rival: '相手', energy: 'エナジー', deck: '山札', hand: '手札', turn: 'ターン', win: '勝', lose: '敗',
        end1: 'ターン', end2: '終了', rv1: '相手', rv2: 'の番', yourField: '自分の場', rivalField: '相手の場',
        soundOn: '音 オン', soundOff: '音 オフ', quit: 'やめる', yourTurn: 'あなたの番', rivalTurn: '相手の番',
        play: '場に出す', noEnergy: 'エナジーが足りない。', notTurn: '相手の番です', back: '戻る',
        howto: '遊び方', skip: '飛ばして対戦する', restart: '最初から',
        winSub: '相手のリーダーを倒した', loseSub: '自分のリーダーが倒された', tLeader: 'あなたの体力', tTurns: 'ターン数', tRecord: '戦績',
        home: 'ホームへ', words: '出た単語', rematch: 'もう1戦', guestAgain: 'もう1戦するときは、新しいリンクをもらって。',
        reviewTitle: 'この対戦で出た単語', reviewHelp: '意味を思い出してから、押して確かめる。', tapMeaning: '押すと意味が出る',
        hOver: '対戦は終了。', hRival: '相手の番。相手が考え中...', hTarget: '攻撃する相手を押す。相手のユニットでも、リーダーでもOK。',
        hWard: '「守護」のユニットが道をふさいでいる。先にそれを攻撃しよう。', hIdle: 'やることがなくなったら、右の「ターン終了」を押す。',
        hBoth: '緑に光るカードは出せる。光っているユニットは攻撃できる。どちらからでもOK。',
        hPlay: '緑に光っているカードを押すと、場に出る。左上の数字が必要なエナジー。',
        hAttack: '光っている自分のユニットを選び、次に攻撃する相手を押す。',
        hPhonePlay: '手札を押すと大きく表示。「場に出す」で場に出せる。', hPhoneBoth: '手札を押すと出せる。光っているユニットを押すと攻撃できる。',
        // 読解モード
        evolve: '覚醒', evoLeft: '覚醒', docs: '相手の封書', docRead: '解く', docPlaced: '封書が置かれた', docQs: (n: number) => `封印 ${n} · 3ターンで発動`,
        docBoom: '封書の呪いが発動した。', docClear: (n: number) => `封書を解ききった · 相手に ${n} ダメージ`, evoRival: '相手のユニットが覚醒した', report: '解読の記録',
        hDoc: '左上の封書を押して解く。発動する前に、封印をすべて解こう。', hEvo: '金の「覚醒」を押すと試練が1問。正解するとそのユニットが +2/+2。',
    },
    en: {
        you: 'YOU', rival: 'RIVAL', energy: 'ENERGY', deck: 'DECK', hand: 'HAND', turn: 'TURN', win: 'W', lose: 'L',
        end1: 'END', end2: 'TURN', rv1: 'RIVAL', rv2: 'TURN', yourField: 'YOUR FIELD', rivalField: 'RIVAL FIELD',
        soundOn: 'SOUND ON', soundOff: 'SOUND OFF', quit: 'QUIT', yourTurn: 'YOUR TURN', rivalTurn: 'RIVAL TURN',
        play: 'PLAY', noEnergy: 'NOT ENOUGH ENERGY', notTurn: 'RIVAL TURN', back: 'BACK',
        howto: 'HOW TO PLAY', skip: 'SKIP AND PLAY', restart: 'RESTART',
        winSub: 'THE RIVAL LEADER HAS FALLEN', loseSub: 'YOUR LEADER HAS FALLEN', tLeader: 'YOUR LEADER', tTurns: 'TURNS', tRecord: 'RECORD',
        home: 'HOME', words: 'WORDS', rematch: 'REMATCH', guestAgain: 'Ask for a new link to play again.',
        reviewTitle: 'WORDS FROM THIS DUEL', reviewHelp: 'Recall the meaning first, then tap to check.', tapMeaning: 'tap for meaning',
        hOver: 'Game over.', hRival: 'Rival is thinking...', hTarget: 'Tap a rival unit or the rival leader.',
        hWard: 'A WARD unit blocks the way. Tap it.', hIdle: 'Nothing left to do. End your turn.',
        hBoth: 'Tap a glowing card to play it. Tap a glowing unit, then a target.',
        hPlay: 'Tap a glowing card to play it. The number at its top left is the energy it needs.',
        hAttack: 'Tap one of your glowing units, then tap a target.',
        hPhonePlay: 'Tap a card to look at it and play it.', hPhoneBoth: 'Tap a card to play it. Tap a glowing unit to attack.',
        evolve: 'AWAKEN', evoLeft: 'AWAKEN', docs: 'RIVAL LETTERS', docRead: 'BREAK', docPlaced: 'A sealed letter appears', docQs: (n: number) => `${n} seals · triggers in 3`,
        docBoom: 'The letter\'s curse triggered', docClear: (n: number) => `Every seal broken · ${n} damage to the rival`, evoRival: 'A rival unit awakened', report: 'CHRONICLE',
        hDoc: 'Tap a sealed letter at the top left. Break every seal before it triggers.', hEvo: 'Tap the gold AWAKEN for a trial. A hit gives that unit +2/+2.',
    },
} as const;
const ABILITY_JA: Record<string, string> = {
    HEAL: '出したとき、自分のリーダーの体力を2回復する。',
    STRIKE: '出したとき、相手のいちばん攻撃力が高いユニットに2ダメージ。',
    WARD: '相手は、先にこのユニットを攻撃しなければならない。',
    INSIGHT: '出したとき、カードを1枚引く。',
    RUSH: '出したターンに攻撃できる。',
};
const DEMO_JA = [
    `リーダーの体力は${START_HP}。相手のリーダーを0にしたら勝ち。`,
    'エナジーは毎ターン1増える。カードの緑の宝石がコスト。',
    'いまエナジーは1。光っているカードを押して出そう。',
    '出したターンは攻撃できない。ターンを終えよう。',
    '相手もユニットを出してきた。',
    '青い宝石が攻撃力、赤い宝石が体力。',
    '自分のユニットを押し、次に相手を押す。お互いの攻撃力ぶん、体力が減る。',
    '体力が0になると破壊。こちらは2残って生き残った。',
    '能力「速攻」: このユニットは、出したターンにすぐ攻撃できる。',
    '邪魔がいなければ、相手のリーダーを攻撃しよう。',
    'ターンを終えよう。',
    '能力「守護」: 相手は、先にこのユニットを攻撃しなければならない。',
    '「守護」が、リーダーへの道をふさいでいる。',
    'だから、先に「守護」のユニットを倒す。',
    'もう1回。',
    'ほかの能力。「回復」: リーダーの体力 +2。「ひらめき」: カードを1枚引く。「一撃」: 相手のいちばん強いユニットに2ダメージ。',
    'これで基本は全部。くわしくは最初の画面の「ルールブック」へ。さあ対戦しよう。',
];

// ── チュートリアル(自分で押して進める)──
// 本人(2026-11-28)「丁寧なチュートリアルがないと絶対にわからない。なにをどうすればいいのかを丁寧に説明するチュートリアルを作って、デラックスに」。
// 見るだけのデモ(上の DEMO_STEPS)とは別。決まった山で1戦ぶんを、案内のとおりに自分で押していく。
// 押す場所だけを照らし、ちがう行動は受け付けない。相手の手は台本が動かす。行動は本番と同じ apply() を通る。
type TStep = { lesson: number; kind: 'say' | 'do' | 'rival' | 'finish'; ja: string; en: string; jaPhone?: string; act?: Action; spot?: string; packOnly?: boolean; who?: string; face?: string; name?: string };   // who = しゃべる住人
const TUTOR_LESSONS: [string, string][] = [['札を出す', 'Play a card'], ['殴る', 'Attack'], ['速攻', 'Rush'], ['守護', 'Ward'], ['本番の前に', 'Before the real thing']];
const TUTOR: TStep[] = [
    { lesson: 0, kind: 'say', who: 'midori', ja: '練習を1回だけやります。光っている所を押すだけ。1分で終わるはず。', en: 'One practice round. Just press whatever is glowing. It takes a minute. Probably.' },
    { lesson: 0, kind: 'say', who: 'gray', spot: '[data-leader="1"]', ja: `上にいるのが相手だ。赤い数字が体力（${START_HP}）。0にすれば勝ちだ。`, en: `That is the rival up there. The red number is health. It starts at ${START_HP}. Take it to zero and we win.` },
    { lesson: 0, kind: 'say', who: 'midori', spot: '[data-hand="0"]', ja: '下が自分の手札。左上の緑の数字がコスト、右の珠がエナジー。足りていれば出せる。経費とちがい、毎ターン1ずつ増える。', en: 'These are your cards. The green number is the cost. The orbs on the right are energy. If you have enough, you can play it. Unlike our budget, it grows by one every turn.' },
    { lesson: 0, kind: 'do', who: 'midori', act: { type: 'play', idx: 0 }, ja: '光っている札を押して、場に出してみよう。', jaPhone: '光っている札を押そう。大きく出たら「場に出す」を押す。', en: 'Press the glowing card to play it.' },
    { lesson: 0, kind: 'say', who: 'gray', spot: '[data-u="1"]', ja: '札は出すと英語でしゃべる。左下の青が攻撃力、右下の赤が体力。出したばかりの札は、次の番まで殴れない。新人と同じだ。', en: 'A card speaks English when it lands. Blue is attack, red is health. A card that just arrived cannot hit yet. Same as a new hire.' },
    { lesson: 0, kind: 'do', who: 'midori', act: { type: 'end' }, ja: 'やることがなくなったら、右の丸いボタンで番を相手に渡す。', en: 'Nothing left to do. Press the round button on the right to end your turn.' },

    { lesson: 1, kind: 'rival', who: 'ink', act: { type: 'play', idx: 0 }, ja: '相手も札を出してきたぞ。攻撃1、体力2。弱そうだな。わしほどではないが。', en: 'The rival played a card too. Attack one, health two. Looks weak. Not as weak as me, mind you.' },
    { lesson: 1, kind: 'rival', who: 'midori', act: { type: 'end' }, ja: '相手の番が終わった。あなたの番になると、札を1枚引き、エナジーが1増える。', en: 'The rival is done. On your turn you draw a card and gain one energy.' },
    { lesson: 1, kind: 'do', who: 'gray', act: { type: 'attack', a: 1, t: 2 }, ja: '光っている札は殴れる。自分の札を押し、次に相手の札を押そう。', en: 'A glowing card can hit. Press your card, then press theirs.' },
    { lesson: 1, kind: 'say', who: 'ink', ja: 'ぶつかると、お互いの攻撃力ぶん体力が減る。相手は消え、こっちは残った。計算は合っとる……たぶん。', en: 'When cards clash, each loses health equal to the other one\'s attack. Theirs is gone. Ours is still here. The math checks out. Probably.' },

    { lesson: 2, kind: 'do', who: 'midori', act: { type: 'play', idx: 0 }, ja: 'この札の能力は「速攻」。出したその番にすぐ殴れる。押して出してみよう。', jaPhone: 'この札の能力は「速攻」。出したその番にすぐ殴れる。札を押して「場に出す」。', en: 'This card has Rush. It can hit on the turn it arrives. Play it.' },
    { lesson: 2, kind: 'do', who: 'gray', act: { type: 'attack', a: 3, t: null }, ja: '相手の場は空だ。邪魔がいなければ、本人を殴れる。いま出した札を押し、上の相手を押そう。', en: 'Their side is empty. With nobody in the way, you hit the rival directly. Press the card you just played, then the rival.' },
    { lesson: 2, kind: 'do', who: 'midori', act: { type: 'end' }, ja: `相手の体力が${START_HP}から${START_HP - 2}に減った。番を終えよう。`, en: 'The rival went from twenty to eighteen. End your turn.' },

    { lesson: 3, kind: 'rival', who: 'ink', act: { type: 'play', idx: 0 }, ja: '「守護」が出た！ こいつがいるあいだ、ほかは殴れん。先にこいつだ。わしも昔、門番をやった。すぐ寝ておったが。', en: 'A Ward! While it stands you cannot hit anything else. It goes first. I was a guard once. I slept through it.' },
    { lesson: 3, kind: 'rival', who: 'gray', act: { type: 'end' }, ja: '相手は番を終えた。', en: 'The rival ended the turn.' },
    { lesson: 3, kind: 'do', who: 'gray', act: { type: 'attack', a: 1, t: 4 }, ja: '1体目。自分の札を押し、守護を押そう。', en: 'First one. Press your card, then the Ward.' },
    { lesson: 3, kind: 'do', who: 'gray', act: { type: 'attack', a: 3, t: 4 }, ja: 'もう1体。札が殴れるのは、1つの番に1回だ。おれの残業とはちがう。', en: 'Now the other. A card hits once per turn. Unlike my overtime.' },

    { lesson: 4, kind: 'do', who: 'midori', act: { type: 'play', idx: 0 }, ja: '最後だ。「ひらめき」は出すと札を1枚引ける。押して出してみよう。', jaPhone: '最後だ。「ひらめき」は出すと札を1枚引ける。札を押して「場に出す」。', en: 'Last one. Insight draws you a card when it arrives. Play it.' },
    { lesson: 4, kind: 'say', who: 'midori', packOnly: true, ja: '本番では、相手が札を出すたびに「知ってる？」と聞かれる。知っている言葉は一撃で消え、糸になる。知らない言葉とは、戦いながら仲よくなろう。', en: 'In a real job, every time the rival plays a card you are asked if you know the word. Words you know vanish in one hit and become threads. Words you do not know, you learn by fighting them.' },
    { lesson: 4, kind: 'finish', who: 'gray', ja: '練習は終わりだ。雨は止まらなかったな。本番も、だいたいこんな調子だ。', en: 'Practice is over. The rain never stopped. The real thing goes about the same.' },
];
// 旅(/word-duel/quest)から来た人の練習。本人の通し遊び(2026-12-07)で、20手は長く、案内役が旅と別の4人だった。9手にして、旅の人(ホサクとトワキ)が教える。旅の対戦は召喚酔いなし(RULES.noSick)なので、出した番に殴る。守護とひらめきは本番で覚える
const HOSAKU = { face: '/quest/haru.webp', name: 'ホサク' }, TOWAKI = { face: '/study-monster/rival.webp', name: 'トワキ' };
const TUTOR_QUEST: TStep[] = [
    { lesson: 0, kind: 'say', ...HOSAKU, spot: '[data-leader="1"]', ja: `まず練習を1回。光っている所を押すだけだ。上にいる相手の体力（${START_HP}）を0にすれば勝ち。`, en: 'One practice round. Just press what glows. Take the rival up there to zero and you win.' },
    { lesson: 0, kind: 'do', ...HOSAKU, act: { type: 'play', idx: 0 }, ja: '光っている札を押して、場に出す。', jaPhone: '光っている札を押す。大きく出たら「場に出す」を押す。', en: 'Press the glowing card to play it.' },
    { lesson: 1, kind: 'do', ...HOSAKU, act: { type: 'attack', a: 1, t: null }, ja: '出した札は、その番から殴れる。自分の札を押して、次に上の相手を押す。', en: 'A card can hit the turn it lands. Press your card, then the rival.' },
    { lesson: 1, kind: 'do', ...HOSAKU, act: { type: 'end' }, ja: '札が殴れるのは、1つの番に1回。右の丸いボタンで、番を相手に渡す。', en: 'A card hits once per turn. Press the round button to end your turn.' },
    { lesson: 1, kind: 'rival', ...TOWAKI, act: { type: 'play', idx: 0 }, ja: 'こっちも1枚出すよ。左下の青が攻撃、右下の赤が体力。', en: 'My turn. Blue is attack, red is health.' },
    { lesson: 1, kind: 'rival', ...HOSAKU, act: { type: 'end' }, ja: '相手の番が終わった。自分の番が来るたびに、札を1枚引いて、エナジーが1増える。', en: 'The rival is done. Each turn you draw a card and gain one energy.' },
    { lesson: 1, kind: 'do', ...HOSAKU, act: { type: 'attack', a: 1, t: 2 }, ja: '相手の札も殴れる。ぶつかると、お互いの攻撃のぶん体力が減る。自分の札を押して、相手の札を押す。', en: 'You can hit their card too. Each loses health equal to the attack of the other. Press your card, then theirs.' },
    { lesson: 4, kind: 'say', ...HOSAKU, packOnly: true, ja: '本番では、相手が札を出すたびに「知ってる？」と聞かれる。知っている言葉は一撃で倒せる。ときどき意味を確かめられるから、正直にな。', en: 'In a real duel you are asked whether you know each word. Known words fall in one hit. Sometimes you are asked the meaning, so be honest.' },
    { lesson: 4, kind: 'finish', ...HOSAKU, ja: '練習は終わりだ。次が本番。', en: 'Practice is over. Now the real thing.' },
];
const sameAct = (x: Action, y: Action) => x.type === y.type && (x.type === 'play' ? x.idx === (y as { idx: number }).idx : x.type === 'attack' ? x.a === (y as { a: number }).a && x.t === (y as { t: number | null }).t : true);
function tutorGame(pool: CardSpec[]): Game {
    const pick = (i: number, o: Partial<CardSpec>): CardSpec => ({ ...pool[i % pool.length], ...o, spell: undefined });
    const me: Side = {
        hp: START_HP, energy: 1, energyMax: 1, field: [], grave: [],
        hand: [pick(0, { cost: 1, atk: 2, hp: 3, ability: 'NONE' }), pick(1, { cost: 2, atk: 2, hp: 2, ability: 'RUSH' }), pick(2, { cost: 3, atk: 3, hp: 4, ability: 'INSIGHT' })],
        deck: [pick(6, { cost: 3, atk: 3, hp: 3, ability: 'HEAL' }), pick(7, { cost: 4, atk: 4, hp: 4, ability: 'STRIKE' }), pick(8, { cost: 2, atk: 2, hp: 3, ability: 'NONE' }), pick(12, { cost: 3, atk: 3, hp: 3, ability: 'NONE' }), pick(13, { cost: 2, atk: 2, hp: 2, ability: 'NONE' }), pick(14, { cost: 4, atk: 4, hp: 5, ability: 'NONE' })],
    };
    const foe: Side = {
        hp: START_HP, energy: 0, energyMax: 0, field: [], grave: [],
        hand: [pick(3, { cost: 1, atk: 1, hp: 2, ability: 'NONE' }), pick(4, { cost: 2, atk: 1, hp: 4, ability: 'WARD' }), pick(5, { cost: 4, atk: 4, hp: 5, ability: 'NONE' })],
        deck: [pick(9, { cost: 3, atk: 3, hp: 3, ability: 'NONE' }), pick(10, { cost: 2, atk: 2, hp: 2, ability: 'NONE' }), pick(11, { cost: 3, atk: 2, hp: 4, ability: 'NONE' }), pick(15, { cost: 2, atk: 2, hp: 2, ability: 'NONE' }), pick(16, { cost: 3, atk: 3, hp: 3, ability: 'NONE' }), pick(17, { cost: 4, atk: 4, hp: 4, ability: 'NONE' })],
    };
    return { seed: 1, turn: 1, active: 0, sides: [me, foe], winner: null, log: ['Tutorial.'], nextUid: 1 };
}

/** 舞台。1つずつ専用の絵がある(public/duel/art/board*.webp。scripts/duel-art-generate.mjs --base で作る。お題は src/data/english/duel-art.json)。
 *  横長(1536x1024)と、スマホ用の縦長(<名前>-tall、1024x1536)の2枚ずつ。cy は絵の中の魔法陣の中心の高さ(0〜1)、ring は魔法陣の幅(絵の幅に対する割合)。tcy / tring は縦長の絵の同じ数字。重ねる輪をこれに合わせる。
 *  色だけ替えた版(夕暮れ・月夜・秋・雪。同じ地形の色ちがい)は、本人の「5枚作って」(2026-11-27)で絵のある舞台に入れ替えた */
type Arena = { name: string; img: string; cy: number; ring: number | null; tcy: number; tring: number | null; corners: boolean; base: string; filter: string; tint: string | null; blend: string; ray: string; rayOpacity: number; shade: number; glow: string; line: string; motes: { kind: 'fall' | 'rise' | 'float'; colors: string[]; leaf?: boolean; n: number; size: [number, number] } };
const ARENAS: Arena[] = [
    { name: 'MEADOW', img: 'board', cy: 0.5, ring: null, tcy: 0.5, tring: null, corners: true, base: '#14240f', filter: 'none', tint: null, blend: 'normal', ray: 'rgba(255,244,190,0.55)', rayOpacity: 0.5, shade: 0.3, glow: '#FFF2A8', line: '#FFF2A8', motes: { kind: 'fall', colors: ['#FFD1E3', '#ffffff', '#FBCFE8'], leaf: true, n: 26, size: [7, 13] } },
    { name: 'VOLCANO', img: 'board-volcano', cy: 0.49, ring: 0.45, tcy: 0.47, tring: 0.73, corners: false, base: '#120604', filter: 'none', tint: null, blend: 'normal', ray: 'rgba(255,140,60,0.6)', rayOpacity: 0.28, shade: 0.3, glow: '#FF9A4D', line: '#FFB37A', motes: { kind: 'rise', colors: ['#FDBA74', '#FDE68A', '#F97316', '#EF4444'], n: 40, size: [3, 6] } },
    { name: 'MOONLIT RUINS', img: 'board-moon', cy: 0.5, ring: 0.475, tcy: 0.5, tring: 0.7, corners: false, base: '#050a1c', filter: 'none', tint: null, blend: 'normal', ray: 'rgba(170,200,255,0.6)', rayOpacity: 0.35, shade: 0.3, glow: '#BFDBFE', line: '#DBEAFE', motes: { kind: 'float', colors: ['#FEF9C3', '#BBF7D0', '#ffffff', '#BFDBFE'], n: 32, size: [4, 7] } },
    { name: 'AUTUMN SHRINE', img: 'board-shrine', cy: 0.5, ring: 0.5, tcy: 0.49, tring: 0.7, corners: false, base: '#2a1206', filter: 'none', tint: null, blend: 'normal', ray: 'rgba(255,214,140,0.6)', rayOpacity: 0.4, shade: 0.3, glow: '#FED7AA', line: '#FFE8B8', motes: { kind: 'fall', colors: ['#F59E0B', '#DC2626', '#B45309', '#EF4444'], leaf: true, n: 30, size: [9, 16] } },
    { name: 'ICE CATHEDRAL', img: 'board-ice', cy: 0.5, ring: 0.57, tcy: 0.57, tring: 0.8, corners: false, base: '#c9d6ee', filter: 'contrast(1.12) saturate(1.25) brightness(0.9)', tint: 'linear-gradient(180deg, rgba(30,58,138,0.22) 0%, rgba(30,64,175,0.12) 100%)', blend: 'normal', ray: 'rgba(255,255,255,0.6)', rayOpacity: 0.3, shade: 0.16, glow: '#7DD3FC', line: '#E0F2FE', motes: { kind: 'fall', colors: ['#ffffff', '#E0F2FE'], n: 46, size: [3, 8] } },
    { name: 'DESERT TEMPLE', img: 'board-desert', cy: 0.49, ring: 0.5, tcy: 0.5, tring: 0.7, corners: false, base: '#3a2208', filter: 'none', tint: null, blend: 'normal', ray: 'rgba(255,200,120,0.6)', rayOpacity: 0.42, shade: 0.28, glow: '#5EEAD4', line: '#FFE8B8', motes: { kind: 'fall', colors: ['#FDE68A', '#F5D08A', '#ffffff'], n: 36, size: [2, 4] } },
];

/** 指で触る端末か(スマホ・タブレット)。演出を軽くする目安 */
const COARSE = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
/** 舞う粒。位置や速さは番号から決める(描き直しても飛ばない) */
const ArenaMotes = memo(function ArenaMotes({ arena, w, h }: { arena: Arena; w: number; h: number }) {
    const m = arena.motes;
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
            {Array.from({ length: COARSE ? Math.ceil(m.n * 0.4) : m.n }).map((_, i) => {
                const x = (i * 61 + 7) % 100, y = (i * 37 + 11) % 100;
                const size = m.size[0] + ((i * 7) % (m.size[1] - m.size[0] + 1));
                const dur = (m.kind === 'float' ? 7 : m.kind === 'rise' ? 6 : 9) + (i % 6) * 1.3;
                const delay = -((i * 1.37) % dur);
                const color = m.colors[i % m.colors.length];
                const base: React.CSSProperties = { position: 'absolute', width: size, height: m.leaf ? size * 0.7 : size, background: color, opacity: 0, willChange: 'transform, opacity' };
                if (m.kind === 'float') {
                    return <span key={i} style={{ ...base, left: `${x}%`, top: `${y}%`, borderRadius: '50%', boxShadow: `0 0 ${size * 2.5}px ${size * 0.8}px ${color}`,
                        ['--dx' as string]: `${((i * 29) % 120) - 60}px`, ['--dy' as string]: `${((i * 43) % 90) - 45}px`, animation: `duel-firefly ${dur}s ease-in-out ${delay}s infinite` } as React.CSSProperties} />;
                }
                const rise = m.kind === 'rise';
                return <span key={i} style={{ ...base, left: `${x}%`, [rise ? 'bottom' : 'top']: -20, borderRadius: m.leaf ? '80% 0 80% 0' : '50%', boxShadow: rise ? `0 0 ${size * 2}px ${size * 0.6}px ${color}` : m.leaf ? '0 1px 2px rgba(0,0,0,0.25)' : `0 0 ${size}px rgba(255,255,255,0.8)`,
                    ['--dx' as string]: `${(rise ? ((i * 29) % 120) - 60 : 60 + ((i * 29) % 200)) * (w / 1400 + 0.4)}px`, ['--dy' as string]: `${(rise ? -0.85 : 1) * (h + 40)}px`, ['--rot' as string]: `${m.leaf ? 360 + (i % 5) * 140 : 0}deg`,
                    animation: `duel-drift ${dur}s linear ${delay}s infinite` } as React.CSSProperties} />;
            })}
        </div>
    );
});

/** 相手側から見た盤面。計算は対称なので、入れ替えた盤面に同じ行動を当てれば、両方の端末で同じ結果になる */
function flip(g: Game): Game {
    return { ...g, active: (1 - g.active) as 0 | 1, sides: [g.sides[1], g.sides[0]], winner: g.winner === null ? null : ((1 - g.winner) as 0 | 1) };
}

// ── 単語パックの進み具合 ──
// 本人(2026-11-27)「覚えたか覚えてないかの基準が無いと進捗が分からない」「デッキは自分の覚えたい語で組む。覚えたら殿堂入り。それを増やしていけば、やってる感がある」
// 「最初のテストがあれば、どんなレベルの人でも始められる」「レベルで勇者が成長する、何をしたらクリアかを明確に」。
// デッキ = いま覚えている途中の20語。対戦のあとの確認テスト(意味の4択)で、日をまたいで2回正解した語は殿堂入りしてデッキから抜け、次の語が入る。
// 殿堂の数が勇者のレベル。章(TOEIC の点数帯)ごとに、殿堂が8割たまるとボスに挑める。記録は端末の中(localStorage)。
type WordStat = { seen: number; ok: string[]; miss: number; k?: boolean };   // k = 掌握(最初から手の内にあった言葉)
type Progress = { words: Record<string, WordStat>; placed: boolean; start: number; bosses: number[]; deck: string[]; bench: string[]; loot: string[]; matches?: number; floor?: number };   // floor = 塔のいまの階(次に戦う相手の Lv)   // loot = 戦利品(相手が使った、まだ手にしていない言葉。次にデッキへ入る)
const emptyProg = (): Progress => ({ words: {}, placed: false, start: 0, bosses: [], deck: [], bench: [], loot: [] });
const progKey = (id: string) => `duel:progress:v1:${id}`;
let HALL_NEED = 1;        // 殿堂入りに要る正解の回数(別の対戦で)
const BOSS_NEED = 0.8;      // ボスに挑むのに要る、その章の殿堂の割合
const okCount = (p: Progress, id: string) => p.words[id]?.ok.length || 0;
const inHall = (p: Progress, id: string) => okCount(p, id) >= HALL_NEED;
/** 自分で「知ってる」と言っただけの語か(対戦で当てて糸にした印 m… が1つも無い)。こういう語は、1回だけ確かめて卒業させる */
const isClaim = (p: Progress, id: string) => (p.words[id]?.ok || []).every(t => !/^m\d/.test(t));
const LEAP_Q = 10, LEAP_NEED = 9;
// 言葉の4つの状態(本人 2026-11-28「知ってるとか微妙とか、そんなしょぼい日本語じゃだめ。常にビジュアルとワードセンス重視」):
//   未踏 = まだ手にしていない / 修練 = いまデッキで鍛えている / 掌握 = 最初から手の内にあった(入門の儀で示した) / 殿堂 = 修練を終えた
/** その言葉は、もう手の内か(掌握か殿堂) */
const owned = (p: Progress, id: string) => inHall(p, id) || !!p.words[id]?.k;
/** 階位。手にした言葉が10で1つ上がる。千語そろうと Lv 100 = TOEIC 990 の語彙の目安 */
const rankOf = (n: number) => Math.max(1, Math.min(100, Math.floor(n / 10) + 1));
/** 塔のいまの階(次に戦う相手の Lv)。本人(2026-11-28)「バトルの相手も Lv 1 から 100 くらいあって、使う単語のレベルで分ければ、どこからでも始められる」。
 *  1〜20階は TOEIC 500 の言葉、21〜40階は 600、…、81〜100階は 900。入門の儀で始める章が決まると、その章の最初の階から始まる。勝つと1つのぼる。Lv 100 を倒せば、塔の頂 */
const floorOf = (p: Progress) => Math.max(1, Math.min(100, p.floor || p.start * 20 + 1));
const floorBand = (f: number) => Math.min(4, Math.floor((f - 1) / 20));
// 数値は、カードではなく「枠」に付ける(本人 2026-11-28「カード自体に数値を割り振ると、入れ替えたときに偏る。最初から20枚のバランスを決めて、そこに言葉を割り当てる。毎回同じカードの数値が違ってよい」)。
// [コスト, 攻撃, 体力, 能力]。軽い順に並べてある。覚えたい言葉ほど軽い枠に座らせる(最初に出すから、いちばん耳に入る)。
type Slot = [number, number, number, CardSpec['ability']];
const FRAME: Slot[] = [
    [1, 1, 2, 'NONE'], [1, 2, 1, 'NONE'], [1, 1, 1, 'RUSH'], [1, 1, 3, 'WARD'],
    [2, 2, 3, 'NONE'], [2, 3, 2, 'NONE'], [2, 2, 2, 'RUSH'], [2, 1, 4, 'WARD'], [2, 2, 2, 'HEAL'],
    [3, 3, 4, 'NONE'], [3, 4, 3, 'NONE'], [3, 3, 3, 'INSIGHT'], [3, 2, 5, 'WARD'], [3, 3, 3, 'STRIKE'],
    [4, 4, 5, 'NONE'], [4, 4, 4, 'HEAL'], [4, 4, 4, 'STRIKE'],
    [5, 5, 6, 'NONE'], [5, 5, 5, 'INSIGHT'],
    [6, 6, 7, 'WARD'],
];
/** 言葉を枠に座らせる。上の点数帯の言葉ほど、最初から攻撃が高い(成長している手応え) */
// 札そのものは数値を持たない。コスト・攻撃・体力・能力は、全部この20の枠から来る(本人 2026-11-29「カード自体には数値を持たせないで、もともとの20枚の数値パターンをカードに当てはめる。そうすれば敵の難易度も調整できる」)。
// 前は点数帯で攻撃と体力を足していたが、やめた。どの言葉をどの枠に入れても、強さは枠で決まる。
/** 子ども向けの箱か(能力と呪文を外して、数字だけで殴り合う)。開いている箱から入れる */
let SIMPLE = false;
const seat = (c: CardSpec, sl: Slot): CardSpec => ({ ...c, cost: sl[0], atk: sl[1], hp: sl[2], ability: SIMPLE ? 'NONE' : sl[3] });
/** 相手の枠。相手の強さは、この枠の数値だけで決める。Lv 1〜10 は体力が1低い、11〜30 は自分と同じ、31〜60 は体力+1、61〜90 は攻撃も+1、91〜 はコスト3以上の攻撃がさらに+1 */
const rivalSlot = (sl: Slot, lv: number): Slot => { const t = lv <= 10 ? -1 : lv <= 30 ? 0 : lv <= 60 ? 1 : lv <= 90 ? 2 : 3; return [sl[0], Math.max(1, sl[1] + (t >= 2 ? 1 : 0) + (t >= 3 && sl[0] >= 3 ? 1 : 0)), Math.max(1, sl[2] + (t < 0 ? -1 : t >= 1 ? 1 : 0)), sl[3]]; };
/** 4択の選択肢。品詞をそろえ、点数帯の近い言葉の意味から選ぶ(ありえない選択肢を混ぜない) */
function choicesFor(c: CardSpec, pool: CardSpec[]): string[] {
    // 裏版: まぎらわしい語の定義3つと、正しい定義
    if (c.traps?.length) return [...c.traps.map(t => t.def), c.ja as string].map(x => ({ x, r: Math.random() })).sort((u, v) => u.r - v.r).map(u => u.x);
    const band = (x: CardSpec) => BANDS.indexOf(x.band || 500);
    const cand = pool.filter(x => x.id !== c.id && x.ja && x.ja !== c.ja).map(x => ({ ja: x.ja as string, k: (x.element === c.element ? 0 : 6) + Math.abs(band(x) - band(c)) + Math.random() * 1.6 })).sort((x, y) => x.k - y.k);
    const others = [...new Set(cand.map(x => x.ja))].slice(0, 3);
    return [...others, c.ja as string].sort(() => Math.random() - 0.5);
}
/** 単語だけを発音する。攻撃する・されるたびに鳴らす(本人「何度も攻撃とか攻撃されるたびに、単語だけでも発音すれば自然に覚える」) */
let wordEl: HTMLAudioElement | null = null;
function speakWord(spec: CardSpec, delay = 0) {
    if (!spec.word) return;
    window.setTimeout(() => {
        try {
            const src = VOICE[`w-${spec.id}`];
            if (src) { wordEl?.pause(); wordEl = new Audio(src); wordEl.play().catch(() => { /* 鳴らせない端末 */ }); return; }
            const u = new SpeechSynthesisUtterance(spec.word as string);
            u.lang = 'en-US';
            window.speechSynthesis.speak(u);
        } catch { /* 読み上げが無い端末 */ }
    }, delay);
}
const BANDS = [500, 600, 700, 800, 900];
const chapterOf = (c: CardSpec) => Math.max(0, BANDS.indexOf(c.band || 500));   // 点数帯が章
/** 飛び級を受けられる帯(自分の出発点より下で、まだ手にしていない語が10語以上残っている、いちばん下の帯)。無ければ null */
const leapBandOf = (p: Progress, pool: CardSpec[]): number | null => {
    for (let ch = 0; ch < Math.min(p.start || 0, BANDS.length); ch++) if (pool.filter(c => chapterOf(c) === ch && !owned(p, c.id)).length >= LEAP_Q) return ch;
    return null;
};
const CHAPTERS: { name: [string, string]; boss: [string, string]; intro: [string, string]; arena: number }[] = [
    { name: ['白黒の路地', 'The Noir Alley'], boss: ['探偵グレイ', 'Detective Gray'], intro: ['雨の止まない路地。よく使う言葉が行き交う。', 'An alley where the rain never stops and the most common words pass by.'], arena: 0 },
    { name: ['雲の検問', 'The Cloud Checkpoint'], boss: ['キャプテン・インク', 'Captain Ink'], intro: ['海賊船と宇宙船が雲を奪い合う空。値段や条件の言葉。', 'A sky where a pirate ship and a saucer share one cloud.'], arena: 5 },
    { name: ['会議の広間', 'The Council Hall'], boss: ['頼りない将軍', 'The Unsure General'], intro: ['3つの世界の会議室が、1つの部屋に留められている。', 'Three meeting rooms stapled into one.'], arena: 3 },
    { name: ['ネオンの屋台街', 'The Neon Stalls'], boss: ['悪役', 'The Villain'], intro: ['ネオンが濡れる雨の街。契約や決まりの、かたい言葉。', 'A street of glowing rain and stiff contract words.'], arena: 4 },
    { name: ['編集部の前', 'Outside the Editorial Office'], boss: ['編集長', 'The Editor'], intro: ['白い紙の世界のすぐ手前。いちばん重い言葉。', 'Just before the world of blank paper. The heaviest words.'], arena: 1 },
];
const HERO_TITLES: [number, string, string][] = [[0, '見習い', 'Apprentice'], [0.2, '冒険者', 'Adventurer'], [0.4, '騎士', 'Knight'], [0.7, '英雄', 'Hero'], [1, '伝説', 'Legend']];
const heroTitle = (hall: number, _total: number) => { const r = (rankOf(hall) - 1) / 99; /* 称号は階位で決める(いま有る語数に対する割合ではなく、千語の塔のどこにいるか) */ void _total; let t = HERO_TITLES[0]; for (const x of HERO_TITLES) if (r >= x[0]) t = x; return LANG === 'ja' ? t[1] : t[2]; };
/** デッキを整える。殿堂入りした語を外し、空きを「始める章から上 → それより下」の順に埋める。控えに回した語は自動では戻さない */
function fillDeck(p: Progress, pool: CardSpec[]): string[] {
    const has = new Set(pool.map(c => c.id));
    const deck = p.deck.filter(id => has.has(id) && !owned(p, id));
    const key = (c: CardSpec) => chapterOf(c) >= p.start ? chapterOf(c) : 10 + (p.start - chapterOf(c));
    const lootAt = (c: CardSpec) => { const i = (p.loot || []).indexOf(c.id); return i < 0 ? 999 : i; };   // 戦利品が先
    const cand = pool.filter(c => !owned(p, c.id) && !deck.includes(c.id) && !p.bench.includes(c.id)).sort((x, y) => lootAt(x) - lootAt(y) || key(x) - key(y) || (x.no || 0) - (y.no || 0));
    for (const c of cand) { if (deck.length >= DECK_SIZE) break; deck.push(c.id); }
    return deck;
}
/** 答えを記録する。正解は「その日」を1つ足す(同じ日に何度当てても1回)。まちがえたら最初から */
function applyAnswers(p: Progress, res: Record<string, boolean>, pool: CardSpec[], fill = true): Progress {
    const words = { ...p.words };
    const day = `m${p.matches || 0}`;   // 進化の印は1つの対戦につき1つまで。別の対戦でもう1つ刻むと殿堂
    for (const [id, ok] of Object.entries(res)) {
        const w = words[id] || { seen: 0, ok: [], miss: 0 };
        words[id] = ok ? { ...w, ok: w.ok.includes(day) ? w.ok : [...w.ok, day] } : { ...w, ok: w.ok.slice(0, -1), miss: w.miss + 1 };
    }
    const n = { ...p, words };
    return fill ? { ...n, deck: fillDeck(n, pool) } : n;   // fill しないとき: 空いた枠に迎える言葉を、本人に選ばせる
}

// ── 入門の儀: 物語の導入 → 門番との一戦 ──
// 本人(2026-11-28)「最初のテストも超デラックスにおもしろくしないと。最初からバトル形式のテストにしないと誰も始めない」「物語もつくらないと。ストーリーがないと主人公がつまらない」。
// 物語: 言葉が力になる世界。すべての言葉を束ねていた《沈黙の塔》を沈黙の王が奪い、千の言葉を封じた。主人公は言霊使いの見習いで、言葉を取り戻すたびに塔をのぼる(頂が Lv 100)。
// 一戦: 関(点数帯)ごとに、門番が言葉を3つ放つ。声で英文が流れ、意味を見切れば打ち返せる。3つのうち2つ見切れば関を越える。越えた関の言葉は「掌握」になり、越えられなかった関から塔をのぼり始める。
const PROLOGUE: { art: string; ja: string; en: string }[] = [
    { art: 'board-moon', ja: 'ここは、言葉が力になる世界。\n手にした言葉だけが、あなたの味方として戦う。', en: 'This is a world where words are power.\nOnly the words you have won will fight for you.' },
    { art: 'board-volcano', ja: 'かつて、すべての言葉を束ねていた《沈黙の塔》は、\n沈黙の王に奪われた。\n千の言葉は封じられ、塔の中で眠っている。', en: 'The Tower of Silence once held every word together.\nThe King of Silence took it.\nA thousand words now sleep, sealed inside.' },
    { art: 'board', ja: 'あなたは、言霊使いの見習い。\n言葉を1つ取り戻すたびに、塔を1段のぼる。\n頂は、Lv 100。', en: 'You are an apprentice wordbinder.\nEvery word you win back takes you one step up the tower.\nThe summit is Lv 100.' },
    { art: 'board-shrine', ja: '塔の入口には、門番が立っている。\n放たれる言葉の意味を見切れば、打ち返せる。\nいま手の内にある言葉で、力を示せ。', en: 'A gatekeeper guards the entrance.\nRead the meaning of each word it casts and you strike back.\nShow what you already hold.' },
];
const OPENING_KEY = 'duel:opening:seen:v3';
const TUTOR_DONE_KEY = 'duel:tutor:done:v1';   // 練習を終えた(か、やめた)
// ── 本編(塔の階にはさむ会話)──
// 本人(2026-11-28)「ストーリーラインをちゃんと作って。いつどこで挟むのとか」。章の最初の階・真ん中の階・ボスの階の前、ボスに勝ったあと、に会話が入る(各章4場面、最後に結末)。
// 台詞の日本語は、俺が書いたものを別のAIに通して直してある(scripts/duel-story-polish.mjs)。見た場面は端末に覚えておき、同じ場面は二度出さない。《冒険と殿堂》から読み返せる。
const STORY_SEEN_KEY = 'duel:story:seen:v3';
const STORY_SCENES = STORY.scenes as unknown as StoryData[];
const STORY_CAST = STORY.cast as unknown as StoryCast;
const STORY_BANTER = ((STORY as unknown as { banter?: { w: string; ja: string; en: string }[] }).banter || []);
/** 物語(第3版)の進み方。話は糸の本数(殿堂に入れた言葉の数)で始まる。点数帯とは関係なく、全員が第1話から読む(本人 2026-11-29「TOEIC のレベルでスタートすると、物語をどう高得点者に読ませるの?」)。
 *  pre = これから見せる話(対戦の前)。ep = いま進行中の話(その対戦に勝つと、勝ったあとの場面が出る) */
// 対戦の相手。話のある対戦は、その話の相手。話の無い対戦は、住人が順番に出てくる(本人 2026-11-29「相手もストーリーに合わせたり、毎回変えないと」)
const EP_RIVAL: Record<number, string> = { 1: 'dragon', 2: 'alien', 3: 'ghost', 4: 'robot', 5: 'granny', 6: 'boss', 7: 'doctor', 8: 'villain', 9: 'senior', 10: 'recept', 11: 'boss', 12: 'boss', 13: 'carrot', 14: 'boss' };
const RESIDENTS = ['gray', 'ink', 'midori', 'wizard', 'general', 'herald', 'gossip', 'diary', 'shop', 'live', 'trailer', 'slow', 'guest', 'news', 'weather', 'pa', 'recept', 'alien', 'robot', 'ghost', 'doctor', 'villain', 'senior', 'granny'];
/** 自分の地区(最初の10枚で決まった出発点)の進み具合。g = 糸にした数、G = その地区の言葉の数 */
function goalOf(pool: CardSpec[], prog: Progress): { g: number; G: number; ch: number } {
    const ch = Math.max(0, Math.min(CHAPTERS.length - 1, prog.start || 0));
    const mine = pool.filter(c => chapterOf(c) === ch);
    return { g: mine.filter(c => inHall(prog, c.id)).length, G: mine.length || 1, ch };
}
/** 物語は 990 本の物差しで書いてある(第14話 = 989本)。自分の地区の進み具合を、その物差しに直す。地区の最後の1語が残った所が 989 */
const storyThreads = (g: number, G: number) => G <= 1 ? 990 : g >= G - 1 ? 989 + (g - (G - 1)) : Math.floor((g * 989) / (G - 1));
/** 物語の中の「990」のうち、自分のゴールの数として言っている行。地区の数に置きかえて見せる */
const GOAL_LINES: Record<string, number[]> = { ep5: [12], ep8: [10], 'ep14-after': [2] };
/** 次に始まる話と、そこまであと何語か(自分の地区の言葉で数える)。left = 0 なら、次の依頼で始まる。もう話が残っていなければ null */
function nextEpisode(g: number, G: number): { title: string; left: number } | null {
    const seen = new Set(load<string[]>(STORY_SEEN_KEY, []));
    const sc = STORY_SCENES.find(x => x.when === 'before' && !seen.has(x.id));
    if (!sc) return null;
    const need = sc.floor >= 989 ? G - 1 : Math.ceil((sc.floor * (G - 1)) / 989);
    return { title: sc.title[0], left: Math.max(0, need - g) };
}
/** 続きの場面(まだ見ていなければ)。k = 縫い終えた地区の数 */
function extScene(k: number, ph: 'start' | 'mid' | 'end'): StoryData | null {
    const id = `ext${k}-${ph}`;
    if (load<string[]>(STORY_SEEN_KEY, []).includes(id)) return null;
    return STORY_SCENES.find(sc => sc.id === id) || null;
}
function storyState(threads: number): { pre: StoryData | null; ep: number | null } {
    const seen = new Set(load<string[]>(STORY_SEEN_KEY, []));
    const epOf = (sc: StoryData) => (sc as unknown as { ep: number }).ep;
    const pend = STORY_SCENES.find(sc => sc.when === 'after' && !seen.has(sc.id) && seen.has(`ep${epOf(sc)}`));   // 前の場面は見たが、まだ勝っていない話
    if (pend) return { pre: null, ep: epOf(pend) };
    const pre = STORY_SCENES.find(sc => sc.when === 'before' && sc.floor <= threads && !seen.has(sc.id)) || null;
    return { pre, ep: pre ? epOf(pre) : null };
}
/** その階の前(または勝ったあと)に出す、まだ見ていない場面。最初の対戦の前には、相棒との出会いを先に出す */
function scenesFor(floor: number, when: 'before' | 'after'): StoryData[] {
    const seen = new Set(load<string[]>(STORY_SEEN_KEY, []));
    const hit = STORY_SCENES.filter(sc => sc.when === when && (sc.floor === floor || (when === 'before' && sc.floor === 0)) && !seen.has(sc.id));
    return hit.sort((a, b) => a.floor - b.floor);
}
// ── 幕開け(初めて開いたときの映像)──
// 本人(2026-11-28)「一番最初に開いたとき、音なくね? 動いて無くね? 演出しょぼくね? 導入部分が雑すぎる。ただ使い回してるでしょ。ストーリーで引き付ける、演出で引き付ける。AIが書いたつまらないストーリーならいりません」。
// 前の版は、盤面の絵に文字の板を4枚重ねただけだった(音なし、動きなし、話は「言葉が力になる世界」という誰でも書ける話)。全部やり直した。
// 物語: この教材を使う人の実感から始める。会議で一言も言えなかった。言えなかった言葉は消えずに落ちていき、世界の底に積もって塔になる。塔の主・沈黙の王は、人が黙るたびに太る。1語ずつ、取り返しに行く。
// 作り: 場面ごとに専用の絵(scripts/duel-opening-generate.mjs、public/duel/opening)。絵はゆっくり寄る。語りの声に合わせて1行ずつ出る。王の場面で音が消える。最後に、自分の手で最初の1語に触れて取り返す。そこから曲が立ち上がって題が出る。
const CINE: { img: string; narr: string; origin: string; from: number; to: number; lines: [string, string][]; hush?: [string, string]; grab?: boolean }[] = [
    { img: 'festival', narr: 'n1', origin: '50% 62%', from: 1.04, to: 1.22, lines: [['あの会議で、あなたは一言も言えなかった。', 'In that meeting, you could not say a single word.'], ['言いたいことはあった。', 'You had something to say.'], ['でも、言葉が出てこなかった。', 'The words would not come.']] },
    { img: 'ascend', narr: 'n2', origin: '50% 12%', from: 1.3, to: 1.02, lines: [['言えなかった言葉は消えない。', 'Words left unsaid do not disappear.'], ['落ちていく。', 'They fall.']] },
    { img: 'tower', narr: 'n3', origin: '50% 88%', from: 1.34, to: 1.02, lines: [['世界中から落ちた言葉が、世界の底に積もっていく。', 'There is a place where the unsaid words of the whole world pile up.'], ['《沈黙の塔》', 'The Tower of Silence']] },
    { img: 'king', narr: 'n4', origin: '50% 30%', from: 1.02, to: 1.26, lines: [['塔の主は、沈黙の王。', 'Its master is the King of Silence.'], ['誰かが黙るたびに太る。', 'He grows fatter every time someone stays quiet.']], hush: ['いまもあなたの言葉を食べている。', 'He is eating your words right now.'] },
    { img: 'hero', narr: 'n5', origin: '50% 55%', from: 1.24, to: 1.04, lines: [['取り返しに行こう。', 'Let us go and take them back.'], ['1語ずつ。', 'One word at a time.']], grab: true },
];
// 第2版(2026-11-29): 物語を、現実と関係のない冒険ものに書き直した。語りの文言は duel-story.json の opening にある(OpenAI の文章モデルが書いた)。
const OP = (STORY as unknown as { opening?: { beats: { lines: [string, string][] }[]; hush: [string, string]; touch: [string, string]; got: [string, string] } }).opening;
if (OP) { CINE.forEach((c, i) => { const b = OP.beats[i] as unknown as { img?: string; lines: [string, string][] }; if (b) { c.lines = b.lines; if (b.img) c.img = b.img; c.origin = '50% 50%'; } }); CINE[3].hush = OP.hush; }
/** 主題歌の映像を流すか。2026-12-01 止め絵を動かした第1版は「質が低すぎてわらった」で止めた。同日、動画AIで作り直した版(題字は C 金の糸)に差し替えて戻した */
const ANTHEM_ON = true;
function Opening({ pool, onDone, onTrailer, auto }: { pool: CardSpec[]; onDone: () => void; onTrailer?: () => void; auto?: boolean }) {
    const J = (ja: string, en: string) => LANG === 'ja' ? ja : en;
    const [phase, setPhase] = useState<'tap' | 'play' | 'grab' | 'got' | 'title'>('tap');
    const [beat, setBeat] = useState(0);
    const [line, setLine] = useState(-1);
    const [hush, setHush] = useState<0 | 1 | 2>(0);     // 0 = ふつう / 1 = 音が消えた / 2 = ささやきが出ている
    const [flash, setFlash] = useState(0);
    const timers = useRef<number[]>([]);
    const bed = useRef<HTMLAudioElement | null>(null);
    const rise = useRef<HTMLAudioElement | null>(null);
    const voice = useRef<HTMLAudioElement | null>(null);
    const alive = useRef(true);
    // 最初の1語: claim(主張する)。「言えなかった」話の最初に取り返す言葉
    const first = useMemo(() => pool.find(c => c.word === 'reimburse') || pool[0], [pool]);
    // 見せ場: この遊びのいちばんの売りは、990枚の絵柄が全部ちがうこと。最初の3秒で、それを目に入れる
    const [mont, setMont] = useState<CardSpec[]>([]);
    const [mi, setMi] = useState(-1);
    // 主題歌の映像(約40秒)。押した直後に流す。終わるか飛ばすと、見せる対戦へ進む
    const [anthem, setAnthem] = useState(false);
    const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(() => { if (alive.current) fn(); }, ms)); };
    const fade = (el: HTMLAudioElement | null, to: number, ms: number) => {
        if (!el) return;
        const from = el.volume, t0 = performance.now();
        const id = window.setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); el.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k >= 1) window.clearInterval(id); }, 40);
        timers.current.push(id);
    };
    useEffect(() => {
        alive.current = true;
        for (const c of CINE) { const im = new Image(); im.src = `/duel/opening/${c.img}.webp`; }   // 先に読んでおく
        if (ANTHEM_ON && !LITE && onTrailer && !auto) {
            // 主題歌の動画を、押される前に読みはじめておく(データ節約のときは流さない)
            try { const im = new Image(); im.src = ANTHEM_POSTER; const v = document.createElement('video'); v.preload = 'auto'; v.muted = true; v.src = ANTHEM_VIDEO; v.load(); } catch { /* 無い端末 */ }
        }
        return () => { alive.current = false; timers.current.forEach(t => { window.clearTimeout(t); window.clearInterval(t); }); [bed.current, rise.current, voice.current].forEach(a => a?.pause()); };
    }, []);
    useEffect(() => { if (!auto) return; const t = window.setTimeout(() => begin(), 80); return () => window.clearTimeout(t); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
    /** 語りを流して、長さに合わせて行を出す。鳴らせないときは、時間で送る */
    const say = (key: string, lens: number[], done: () => void) => {
        void key;   // 声は無い。文字を読む速さで行を送る(1行 = 0.75秒 + 1文字 0.06秒)
        let t = 250;
        lens.forEach((n, i) => { later(() => setLine(i), t); t += Math.round(750 + n * 60); });
        later(done, t + 500);
    };
    const play = (i: number) => {
        const c = CINE[i];
        setBeat(i); setLine(-1); setHush(0);
        say(c.narr, c.lines.map(l => l[0].length), () => {
            if (c.hush) {
                // 王の場面: 一撃のあと、音が消える。少しして、ささやきだけが聞こえる
                playSfx('face');
                fade(bed.current, 0, 220);
                setHush(1);
                later(() => setHush(2), 1500);
                later(() => { fade(bed.current, 0.3, 1400); play(i + 1); }, 5200);
            } else if (c.grab) {
                setPhase('grab');
            } else play(i + 1);
        });
    };
    const begin = () => {
        if (phase !== 'tap' || anthem) return;
        if (onTrailer && !auto && (!ANTHEM_ON || LITE)) { onTrailer(); return; }   // 先に、熱い対戦を見せる
        if (onTrailer && !auto) { setAnthem(true); countStep('anthem_start'); return; }   // 先に主題歌。そのあと、熱い対戦を見せる。終わると auto 付きで戻ってくる
        try { const b = new Audio('/duel/opening/bed.mp3'); b.loop = true; b.volume = 0; bed.current = b; b.play().then(() => fade(b, 0.3, 2500)).catch(() => { /* 鳴らせない端末 */ }); } catch { /* 無い端末 */ }
        setPhase('play'); countStep('begin');
        const mont = pool.filter(c => ART[`card-${c.id}`]).map(c => ({ c, r: Math.random() })).sort((a, b) => a.r - b.r).slice(0, 18).map(x => x.c);
        setMont(mont);
        if (!mont.length) { later(() => play(0), 900); return; }
        mont.forEach(c => { const im = new Image(); im.src = ART[`card-${c.id}`]; });
        let k = 0;
        const id = window.setInterval(() => {
            if (!alive.current) { window.clearInterval(id); return; }
            if (k >= mont.length) { window.clearInterval(id); setMi(-1); play(0); return; }
            setMi(k); if (k % 2 === 0) playSfx('draw'); k++;
        }, 175);
        timers.current.push(id);
    };
    const grab = () => {
        if (phase !== 'grab') return;
        setPhase('got');
        setFlash(f => f + 1);
        playSfx('win');
        speakWord(first);
        fade(bed.current, 0, 500);
        try { const r = new Audio('/duel/opening/rise.mp3'); r.volume = 0.8; rise.current = r; r.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 無い端末 */ }
        later(() => setPhase('title'), 5200);
    };
    const leave = () => { fade(rise.current, 0, 500); fade(bed.current, 0, 500); voice.current?.pause(); later(() => { [bed.current, rise.current].forEach(a => a?.pause()); }, 520); onDone(); };
    const c = CINE[beat];
    const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
    const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", serif';
    return (
        <div data-opening={phase} data-beat={beat} onClick={phase === 'tap' ? begin : undefined} style={{ position: 'absolute', inset: 0, minHeight: '100%', overflow: 'hidden', background: '#05040A', color: '#fff', cursor: phase === 'tap' ? 'pointer' : 'default', userSelect: 'none' }}>
            {/* 絵。場面ごとに1枚。重ねて置き、いまの場面だけ見せる(切り替わりは溶ける)。ゆっくり寄る・引く */}
            <div style={{ position: 'absolute', inset: 0, filter: hush ? 'grayscale(1) brightness(0.45) contrast(1.15)' : 'none', transition: 'filter .35s ease', animation: hush === 1 ? 'duel-quake .45s ease' : undefined }}>
                {CINE.map((x, i) => (
                    <div key={x.img} style={{ position: 'absolute', inset: '-2%', opacity: phase === 'tap' ? (i === 2 ? 0.62 : 0) : i === beat ? 1 : 0, transition: 'opacity 1.6s ease', backgroundImage: `url(/duel/opening/${x.img}.webp)`, backgroundSize: 'cover', backgroundPosition: x.origin,
                        transformOrigin: x.origin, transform: `scale(${phase !== 'tap' && i <= beat ? x.to : x.from})`, transitionProperty: 'opacity, transform', transitionDuration: '1.6s, 16s', transitionTimingFunction: 'ease, cubic-bezier(.2,.5,.3,1)' }} />
                ))}
            </div>
            {anthem && <AnthemVideo ja={LANG === 'ja'} onStep={countStep} onDone={() => { setAnthem(false); onTrailer?.(); }} />}
            {/* 見せ場: 札の絵が次々に切りかわる */}
            {mi >= 0 && mont[mi] && (
                <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: '#05040A' }}>
                    <div key={mi} style={{ position: 'absolute', inset: 0, backgroundImage: `url(${ART[`card-${mont[mi].id}`]})`, backgroundSize: 'cover', backgroundPosition: '50% 30%', animation: 'duel-mont .2s ease-out both' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 55%, rgba(5,4,10,0.15), rgba(5,4,10,0.75))' }} />
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: '16%', textAlign: 'center', padding: '0 5%' }}>
                        <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: 'clamp(54px, 15vw, 170px)', lineHeight: 1, color: '#FFF6C8', textShadow: '0 6px 0 rgba(0,0,0,0.7), 0 0 40px rgba(246,200,95,0.8)' }}>{Math.min(990, Math.round(((mi + 1) / mont.length) * 990))}</div>
                        <div style={{ marginTop: 6, fontFamily: serif, fontWeight: 700, fontSize: 'clamp(17px, 3vw, 32px)', letterSpacing: 4, color: '#FFFDF2', textShadow: '0 2px 10px #000' }}>{J('枚。全部、絵柄がちがう。', 'cards. Every one in a different style.')}</div>
                    </div>
                </div>
            )}
            {/* 暗がりと、映画の帯 */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 90% 80% at 50% 45%, rgba(0,0,0,0) 35%, rgba(3,2,8,0.78) 100%), linear-gradient(180deg, rgba(3,2,8,0.2) 0%, rgba(3,2,8,0) 30%, rgba(3,2,8,0.82) 100%)' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '9%', background: '#05040A', transform: phase === 'tap' ? 'translateY(-100%)' : 'none', transition: 'transform 1.2s cubic-bezier(.2,.8,.2,1)' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '9%', background: '#05040A', transform: phase === 'tap' ? 'translateY(100%)' : 'none', transition: 'transform 1.2s cubic-bezier(.2,.8,.2,1)' }} />
            {/* 落ちてくる言葉(金の粒) */}
            {phase !== 'tap' && !hush && Array.from({ length: 26 }).map((_, i) => {
                const size = 2 + (i % 4), dur = 7 + (i % 6) * 1.4;
                return <span key={i} style={{ position: 'absolute', left: `${(i * 37 + 9) % 100}%`, top: -12, width: size, height: size, borderRadius: '50%', background: i % 3 ? '#F6C85F' : '#fff', boxShadow: `0 0 ${size * 3}px rgba(246,200,95,0.9)`, opacity: 0, pointerEvents: 'none',
                    ['--dx' as string]: `${((i * 29) % 60) - 30}px`, ['--dy' as string]: '110vh', ['--rot' as string]: '0deg', animation: `duel-drift ${dur}s linear ${-((i * 1.3) % dur)}s infinite` } as React.CSSProperties} />;
            })}
            {/* 白い光(言葉を取り返した瞬間) */}
            {flash > 0 && <div key={flash} style={{ position: 'absolute', inset: 0, background: '#FFF6C8', pointerEvents: 'none', animation: 'duel-cine-flash 1.4s ease-out forwards' }} />}

            {/* 始める前 */}
            {phase === 'tap' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, textAlign: 'center', padding: 20 }}>
                    <div style={{ width: 74, height: 74, borderRadius: '50%', border: '2px solid #F6C85F', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'duel-pulse 1.6s ease-in-out infinite', boxShadow: '0 0 30px rgba(246,200,95,0.45)' }}>
                        <svg width="26" height="26" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#F6C85F" /></svg>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 10, color: '#F6C85F', order: -3 }}>TONIO LAB</div>
                    <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: 'clamp(40px, 9vw, 104px)', lineHeight: 1, letterSpacing: 4, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 30px rgba(246,200,95,0.6))', order: -2 }}>WORD DUEL</div>
                    <div style={{ fontFamily: serif, fontSize: 'clamp(15px, 2.4vw, 24px)', fontWeight: 700, letterSpacing: 12, color: '#FFFDF2', textShadow: '0 2px 8px #000', order: -1, marginBottom: 10 }}>{J('990の糸で紡ぐ物語', 'A STORY WOVEN FROM 990 THREADS')}</div>
                    <div data-act="opening-begin" style={{ fontFamily: serif, fontSize: 'clamp(18px, 3vw, 26px)', fontWeight: 700, letterSpacing: 4, color: '#FFFDF2', textShadow: '0 2px 8px #000' }}>{J('画面を押して、はじめる', 'Press to begin')}</div>
                    <div style={{ fontSize: 13, letterSpacing: 2, color: 'rgba(255,255,255,0.6)' }}>{J('音が出ます。イヤホン推奨。', 'Sound on. Headphones recommended.')}</div>
                </div>
            )}

            {/* 語りの文字。1行ずつ、声に合わせて出る */}
            {phase === 'play' && (
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: '14%', padding: '0 6%', textAlign: 'center', pointerEvents: 'none' }}>
                    {hush === 0 && c.lines.map((l, i) => i <= line && i > line - 3 && (
                        <div key={`${beat}-${i}`} style={{ fontFamily: serif, fontWeight: 700, lineHeight: 1.7, letterSpacing: l[0].startsWith('《') ? 8 : 2, fontSize: l[0].startsWith('《') ? 'clamp(30px, 6.5vw, 72px)' : 'clamp(18px, 3.2vw, 36px)',
                            ...(l[0].startsWith('《') ? { background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 4px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 26px rgba(246,200,95,0.6))' } : { color: '#FFFDF2', textShadow: '0 2px 10px #000, 0 0 30px rgba(0,0,0,0.9)' }),
                            opacity: i === line ? 1 : 0.5, transition: 'opacity .5s ease', animation: 'duel-cine-line .8s cubic-bezier(.2,.7,.2,1) both' }}>{LANG === 'ja' ? l[0] : l[1] || l[0]}</div>
                    ))}
                    {hush === 2 && c.hush && <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 'clamp(15px, 2.4vw, 24px)', letterSpacing: 6, color: 'rgba(255,255,255,0.86)', animation: 'duel-cine-line 2s ease both' }}>{LANG === 'ja' ? c.hush[0] : c.hush[1] || c.hush[0]}</div>}
                </div>
            )}

            {/* 最初の1語に触れる */}
            {(phase === 'grab' || phase === 'got') && first && (
                <div style={{ position: 'absolute', left: '50%', top: '44%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                    <div data-act="opening-grab" onClick={grab} style={{ position: 'relative', cursor: phase === 'grab' ? 'pointer' : 'default', animation: phase === 'grab' ? 'duel-bob 1.6s ease-in-out infinite' : 'duel-crest .7s cubic-bezier(.2,1.5,.4,1) both', filter: `drop-shadow(0 0 ${phase === 'grab' ? 26 : 44}px rgba(246,200,95,${phase === 'grab' ? 0.75 : 1}))`, display: 'block', margin: '0 auto', lineHeight: 0, width: Math.round(Math.min(230, window.innerHeight * 0.34 * CW / CH)), height: Math.round(Math.min(230, window.innerHeight * 0.34 * CW / CH) * CH / CW) }}>
                        <div style={{ width: Math.round(Math.min(230, window.innerHeight * 0.34 * CW / CH)), height: Math.round(Math.min(230, window.innerHeight * 0.34 * CW / CH) * CH / CW), transform: phase === 'grab' ? 'translateX(50%)' : 'none' }}><Card spec={phase === 'grab' ? { ...first, ja: '', ability: 'NONE' } : { ...first, ability: 'NONE' }} w={Math.round(Math.min(230, window.innerHeight * 0.34 * CW / CH))} back={phase === 'grab'} noCost /></div>
                    </div>
                    {phase === 'grab' && <div style={{ marginTop: 26, fontFamily: serif, fontSize: 'clamp(16px, 2.6vw, 24px)', fontWeight: 700, letterSpacing: 5, color: '#FFF6C8', textShadow: '0 2px 8px #000', animation: 'duel-breathe 1.8s ease-in-out infinite' }}>{OP ? OP.touch[LANG === 'ja' ? 0 : 1] || OP.touch[0] : J('この言葉に触れろ。', 'Touch this word')}</div>}
                    {phase === 'got' && (
                        <div style={{ marginTop: 22, animation: 'duel-cine-line 1.2s ease .5s both' }}>
                            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 6, color: '#F6C85F' }}>{J('最初の札', 'YOUR FIRST CARD')}</div>
                            <div style={{ fontFamily: serif, fontSize: 'clamp(17px, 2.6vw, 24px)', fontWeight: 700, letterSpacing: 3, color: '#FFFDF2', textShadow: '0 2px 8px #000', marginTop: 4 }}>{OP ? OP.got[LANG === 'ja' ? 0 : 1] || OP.got[0] : J('これが最初の1枚。', 'This is your first card.')}</div>
                        </div>
                    )}
                </div>
            )}

            {/* 題 */}
            {phase === 'title' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 20, background: 'radial-gradient(ellipse at 50% 50%, rgba(5,4,10,0.35), rgba(5,4,10,0.86))', animation: 'duel-veil 1.2s ease both' }}>
                    <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 10, color: '#F6C85F', animation: 'duel-cine-line 1.2s ease .2s both' }}>TONIO LAB</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: 'clamp(46px, 11vw, 132px)', lineHeight: 1.02, letterSpacing: 4 }}>
                        {'WORD DUEL'.split('').map((ch, i) => <span key={i} style={{ display: 'inline-block', minWidth: ch === ' ' ? '0.3em' : undefined, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 30px rgba(246,200,95,0.6))', animation: `duel-letter .8s cubic-bezier(.2,1.3,.3,1) ${0.5 + i * 0.09}s both` }}>{ch}</span>)}
                    </div>
                    <div style={{ width: 'min(520px, 70vw)', height: 2, marginTop: 14, background: 'linear-gradient(90deg, transparent, #FFF6C8, transparent)', boxShadow: '0 0 14px rgba(246,200,95,0.9)', animation: 'duel-line .9s ease-out 1.5s both' }} />
                    <div style={{ marginTop: 12, fontFamily: serif, fontSize: 'clamp(16px, 2.6vw, 26px)', fontWeight: 700, letterSpacing: 12, color: '#FFFDF2', textShadow: '0 2px 8px #000', animation: 'duel-cine-line 1.2s ease 1.8s both' }}>{J('990の糸で紡ぐ物語', 'A STORY WOVEN FROM 990 THREADS')}</div>
                    <button data-act="opening-enter" onClick={leave} style={{ marginTop: 34, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 19, letterSpacing: 4, borderRadius: 12, padding: '14px 46px', cursor: 'pointer', boxShadow: '0 10px 26px rgba(0,0,0,0.6), 0 0 26px rgba(246,200,95,0.6)', animation: 'duel-cine-line 1s ease 2.8s both' }}>{J('塔に入る', 'Enter the tower')}</button>
                </div>
            )}

            {phase !== 'tap' && phase !== 'title' && <button data-act="opening-skip" onClick={e => { e.stopPropagation(); leave(); }} style={{ position: 'absolute', right: 14, top: 'calc(9% + 10px)', border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(0,0,0,0.35)', color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: 700, letterSpacing: 2, borderRadius: 999, padding: '5px 14px', cursor: 'pointer' }}>{J('飛ばす', 'Skip')}</button>}
        </div>
    );
}

function EntryRite({ pool, onDone, onClose, skipStory }: { pool: CardSpec[]; onDone: (r: { passed: number[]; start: number; right: number; asked: number }) => void; onClose: () => void; skipStory?: boolean }) {
    const J = (ja: string, en: string) => LANG === 'ja' ? ja : en;
    const gates = useMemo(() => {
        const chs = [...new Set(pool.map(chapterOf))].sort((x, y) => x - y);
        return chs.map(ch => ({ ch, qs: pool.filter(c => chapterOf(c) === ch).map(c => ({ c, r: Math.random() })).sort((x, y) => x.r - y.r).slice(0, 3).map(x => ({ c: x.c, choices: choicesFor(x.c, pool) })) }));
    }, [pool]);
    const [phase, setPhase] = useState<'story' | 'gate' | 'fight' | 'end'>(skipStory ? 'gate' : 'story');   // 幕開けで物語を読んだ人には、くり返さない
    const [panel, setPanel] = useState(0);
    const [gi, setGi] = useState(0);
    const [qi, setQi] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const [marks, setMarks] = useState<boolean[][]>([]);
    const gate = gates[gi], q = gate?.qs[qi];
    const need = (n: number) => Math.ceil(n * 2 / 3);
    useEffect(() => { if (phase === 'fight' && q) speakLine(q.c.text, q.c.id); }, [phase, gi, qi]);   // eslint-disable-line react-hooks/exhaustive-deps
    const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
    const bgKey = phase === 'story' ? PROLOGUE[panel].art : ARENAS[CHAPTERS[gate ? gate.ch : 0].arena].img;
    const bg = ART[bgKey] || ART.board;
    const got = (i: number) => (marks[i] || []).filter(Boolean).length;
    const passedList = gates.filter((g2, i) => (marks[i] || []).length === g2.qs.length && got(i) >= need(g2.qs.length)).map(g2 => g2.ch);
    const firstFail = gates.find((g2, i) => !((marks[i] || []).length === g2.qs.length && got(i) >= need(g2.qs.length)));
    const startCh = firstFail ? firstFail.ch : gates[gates.length - 1].ch;
    const ownN = pool.filter(c => passedList.includes(chapterOf(c))).length;
    const pick = (x: string) => {
        if (picked || !q) return;
        const ok = x === q.c.ja;
        setPicked(x);
        setMarks(m => { const n = m.map(r => [...r]); while (n.length <= gi) n.push([]); n[gi].push(ok); return n; });
        playSfx(ok ? 'strike' : 'face');
    };
    const next = () => {
        if (!gate) return;
        setPicked(null);
        if (qi + 1 < gate.qs.length) { setQi(qi + 1); return; }
        const ok = got(gi) >= need(gate.qs.length);
        if (ok && gi + 1 < gates.length) { setGi(gi + 1); setQi(0); setPhase('gate'); playSfx('turn'); }
        else { setPhase('end'); playSfx('win'); }
    };
    const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(42,31,8,0.9), rgba(20,14,4,0.94))', border: '1.5px solid #D4AF37', boxShadow: '0 8px 24px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,242,168,0.25)', borderRadius: 14 };
    const goldBtn: React.CSSProperties = { border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 18, letterSpacing: 2, borderRadius: 12, padding: '13px 40px', cursor: 'pointer', boxShadow: '0 10px 26px rgba(0,0,0,0.5), 0 0 22px rgba(246,200,95,0.55)' };
    return (
        <div data-rite={phase} style={{ position: 'absolute', inset: 0, minHeight: '100%', overflow: 'hidden', color: '#fff', background: `linear-gradient(180deg, rgba(8,6,14,0.55) 0%, rgba(8,6,14,0.35) 35%, rgba(8,6,14,0.9) 100%), ${bg ? `center / cover no-repeat url(${bg})` : '#14101F'}`, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', gap: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 4, color: '#FFF2A8', background: 'linear-gradient(180deg, #9F1239, #4C0519)', border: '2px solid #FFF2A8', borderRadius: 999, padding: '3px 16px' }}>{J('入門の儀', 'RITE OF ENTRY')}</span>
                <button data-act="rite-quit" onClick={onClose} style={{ marginLeft: 'auto', border: '1px solid rgba(255,255,255,0.5)', background: 'rgba(0,0,0,0.35)', color: '#fff', fontWeight: 700, fontSize: 12, borderRadius: 8, padding: '5px 12px', cursor: 'pointer' }}>{J('あとにする', 'Later')}</button>
            </div>

            {/* 物語 */}
            {phase === 'story' && (
                <div key={panel} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', padding: '0 16px 40px' }}>
                    <div style={{ ...plate, maxWidth: 680, width: '100%', padding: '22px 24px', textAlign: 'center', animation: 'duel-fadeup .7s ease-out both' }}>
                        <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 5, color: '#F6C85F' }}>{J('序', 'PROLOGUE')} {panel + 1} / {PROLOGUE.length}</div>
                        <div style={{ marginTop: 10, fontFamily: 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif', fontSize: 'clamp(17px, 2.6vw, 24px)', fontWeight: 700, lineHeight: 2, whiteSpace: 'pre-line', color: '#FFFDF2', textShadow: '0 2px 6px #000' }}>{LANG === 'ja' ? PROLOGUE[panel].ja : PROLOGUE[panel].en}</div>
                        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', alignItems: 'center', marginTop: 18 }}>
                            <button data-act="rite-next" onClick={() => { playSfx('click'); if (panel + 1 < PROLOGUE.length) setPanel(panel + 1); else setPhase('gate'); }} style={goldBtn}>{panel + 1 < PROLOGUE.length ? J('次へ', 'Next') : J('門へ進む', 'To the gate')}</button>
                            <button onClick={() => setPhase('gate')} style={{ border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>{J('物語を飛ばす', 'Skip the story')}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* 関の名乗り */}
            {phase === 'gate' && gate && (
                <div key={gi} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 16, textAlign: 'center' }}>
                    <div style={{ animation: 'duel-crest .8s cubic-bezier(.2,1.5,.4,1) both' }}>
                        {ART['leader-rival'] && <div style={{ width: 120, height: 120, margin: '0 auto', borderRadius: '50%', backgroundImage: `url(${pic('leader-rival')})`, backgroundSize: 'cover', border: '4px solid #E11D48', boxShadow: '0 0 34px rgba(225,29,72,0.8)' }} />}
                    </div>
                    <div style={{ marginTop: 14, fontSize: 13, fontWeight: 900, letterSpacing: 6, color: '#FDA4AF', animation: 'duel-fadeup .5s ease-out .3s both' }}>{J(`第${gi + 1}の関`, `GATE ${gi + 1}`)}　{bandText(BANDS[gate.ch])}</div>
                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 'clamp(34px, 7vw, 64px)', lineHeight: 1.15, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 4px 0 rgba(0,0,0,0.5))', animation: 'duel-fadeup .6s ease-out .45s both' }}>{CHAPTERS[gate.ch].boss[LANG === 'ja' ? 0 : 1]}</div>
                    <div style={{ marginTop: 8, fontSize: 15, lineHeight: 1.8, maxWidth: 520, textShadow: '0 1px 4px #000', animation: 'duel-fadeup .6s ease-out .6s both' }}>{J(`門番が、言葉を ${gate.qs.length} つ放つ。${need(gate.qs.length)} つ見切れば、この関を越えられる。`, `The gatekeeper casts ${gate.qs.length} words. Read ${need(gate.qs.length)} of them to pass.`)}</div>
                    <button data-act="rite-go" onClick={() => { playSfx('click'); setPhase('fight'); }} style={{ ...goldBtn, marginTop: 22, animation: 'duel-fadeup .6s ease-out .8s both' }}>{J('受けて立つ', 'Face it')}</button>
                </div>
            )}

            {/* 一戦: 門番が放った言葉を見切る */}
            {phase === 'fight' && gate && q && (
                <div key={`${gi}-${qi}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 14px 18px', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {ART['leader-rival'] && <div style={{ width: 46, height: 46, borderRadius: '50%', backgroundImage: `url(${pic('leader-rival')})`, backgroundSize: 'cover', border: '2px solid #E11D48' }} />}
                        <div>
                            <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#FDA4AF' }}>{J(`第${gi + 1}の関`, `GATE ${gi + 1}`)} · {bandText(BANDS[gate.ch])}</div>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 17 }}>{CHAPTERS[gate.ch].boss[LANG === 'ja' ? 0 : 1]}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 5, marginLeft: 8 }}>
                            {gate.qs.map((_, i) => { const m = (marks[gi] || [])[i]; return <span key={i} style={{ width: 16, height: 16, transform: 'rotate(45deg)', border: '2px solid #FFF2A8', background: m === undefined ? 'rgba(0,0,0,0.4)' : m ? '#34D399' : '#EF4444', boxShadow: i === qi && !picked ? '0 0 10px #FDE68A' : undefined }} />; })}
                        </div>
                    </div>
                    <div style={{ marginTop: 10, fontSize: 13, fontWeight: 900, letterSpacing: 3, color: picked ? (picked === q.c.ja ? '#6EE7B7' : '#FCA5A5') : '#FFF2A8', textShadow: '0 1px 4px #000' }}>
                        {picked ? (picked === q.c.ja ? J('見切った — 打ち返した', 'READ IT — you strike back') : J('見切れず — 一撃を受けた', 'MISSED — you take the hit')) : J('放たれた言葉を、見切れ', 'READ THE WORD IT CASTS')}
                    </div>
                    <div style={{ marginTop: 8, filter: `drop-shadow(0 0 26px ${picked ? (picked === q.c.ja ? 'rgba(52,211,153,0.9)' : 'rgba(239,68,68,0.9)') : 'rgba(253,164,175,0.9)'}) drop-shadow(0 16px 26px rgba(0,0,0,0.6))`, animation: picked && picked !== q.c.ja ? 'duel-shake .4s ease' : 'duel-win .35s ease-out both' }}>
                        <Card spec={{ ...q.c, ja: picked ? q.c.ja : '？？？', ability: 'NONE' }} w={Math.round(Math.min(210, window.innerHeight * 0.3 * CW / CH))} noCost />
                    </div>
                    <button onClick={() => speakLine(q.c.text, q.c.id)} style={{ marginTop: 8, border: '1px solid #D4AF37', background: 'rgba(0,0,0,0.45)', color: '#FFF2A8', fontWeight: 800, fontSize: 12, borderRadius: 999, padding: '4px 14px', cursor: 'pointer' }}>▶ {J('もう一度聞く', 'Hear it again')}</button>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 9, width: '100%', maxWidth: 640, marginTop: 12 }}>
                        {q.choices.map(x => {
                            const good = picked && x === q.c.ja, bad = picked === x && x !== q.c.ja;
                            return <button key={x} data-choice={x === q.c.ja ? 'right' : 'wrong'} onClick={() => pick(x)} style={{ ...plate, textAlign: 'left', fontSize: 16, fontWeight: 800, lineHeight: 1.4, padding: '12px 14px', color: '#fff', cursor: picked ? 'default' : 'pointer',
                                border: `2px solid ${good ? '#10B981' : bad ? '#EF4444' : '#D4AF37'}`, background: good ? 'rgba(6,95,70,0.9)' : bad ? 'rgba(127,29,29,0.9)' : plate.background, opacity: picked && !good && !bad ? 0.45 : 1 }}>{x}</button>;
                        })}
                    </div>
                    {picked && (
                        <div style={{ ...plate, width: '100%', maxWidth: 640, marginTop: 12, padding: '12px 14px', animation: 'duel-fadeup .35s ease-out both' }}>
                            <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 16, lineHeight: 1.45, color: '#FFFDF2' }}>{q.c.text}</div>
                            <div style={{ marginTop: 3, fontSize: 13, lineHeight: 1.55, color: 'rgba(255,255,255,0.85)' }}>{q.c.lineJa}</div>
                            <button data-act="rite-next" onClick={next} style={{ ...goldBtn, width: '100%', marginTop: 12, fontSize: 16, padding: '11px 0' }}>{qi + 1 < gate.qs.length ? J('次の言葉へ', 'Next word') : J('関の裁きへ', 'Judgment')}</button>
                        </div>
                    )}
                </div>
            )}

            {/* 結果: 階位が決まる */}
            {phase === 'end' && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 16, textAlign: 'center', overflowY: 'auto' }}>
                    {ART['leader-you'] && <div style={{ width: 110, height: 110, borderRadius: '50%', backgroundImage: `url(${pic('leader-you')})`, backgroundSize: 'cover', border: '4px solid #F6C85F', boxShadow: '0 0 34px rgba(246,200,95,0.85)', animation: 'duel-crest .9s cubic-bezier(.2,1.5,.4,1) both' }} />}
                    <div style={{ marginTop: 12, fontSize: 13, fontWeight: 900, letterSpacing: 6, color: '#F6C85F', animation: 'duel-fadeup .5s ease-out .3s both' }}>{J('あなたの階位', 'YOUR RANK')}</div>
                    <div data-rite-rank style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 'clamp(60px, 14vw, 120px)', lineHeight: 1, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.5)) drop-shadow(0 0 30px rgba(246,200,95,0.6))', animation: 'duel-fadeup .7s ease-out .5s both' }}>Lv {rankOf(ownN)}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center', animation: 'duel-fadeup .6s ease-out .8s both' }}>
                        {gates.map((g2, i) => { const done = (marks[i] || []).length === g2.qs.length; const ok = done && got(i) >= need(g2.qs.length); return (
                            <div key={g2.ch} style={{ ...plate, padding: '7px 12px', minWidth: 96, opacity: done ? 1 : 0.5, borderColor: ok ? '#10B981' : done ? '#EF4444' : '#D4AF37' }}>
                                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 1, color: '#F6C85F' }}>{bandText(BANDS[g2.ch])}</div>
                                <div style={{ fontSize: 14, fontWeight: 900, color: ok ? '#6EE7B7' : done ? '#FCA5A5' : 'rgba(255,255,255,0.7)' }}>{ok ? J('越えた', 'PASSED') : done ? J('ここから', 'START HERE') : J('未踏', 'AHEAD')}</div>
                            </div>
                        ); })}
                    </div>
                    <div style={{ marginTop: 14, maxWidth: 560, fontSize: 15, lineHeight: 1.85, textShadow: '0 1px 4px #000', animation: 'duel-fadeup .6s ease-out 1s both' }}>
                        {ownN > 0 ? J(`越えた関の言葉 ${ownN} 語は、最初からあなたの手の内にある「掌握」として数える。`, `The ${ownN} words behind the gates you passed count as already yours.`) : J('ここが、あなたの出発点。', 'This is where you begin.')}
                        {J(`あなたは、第${startCh + 1}章「${CHAPTERS[startCh].name[0]}」から塔をのぼる。デッキは、その先のまだ手にしていない言葉で組まれる。`, ` You begin at Chapter ${startCh + 1}, ${CHAPTERS[startCh].name[1]}. Your deck is built from the words beyond.`)}
                    </div>
                    <button data-act="rite-done" onClick={() => onDone({ passed: passedList, start: startCh, right: marks.flat().filter(Boolean).length, asked: marks.flat().length })} style={{ ...goldBtn, marginTop: 20, animation: 'duel-fadeup .6s ease-out 1.3s both' }}>{J('塔に入る', 'Enter the tower')}</button>
                </div>
            )}
        </div>
    );
}

/** 意味の4択。対戦のあとの確認テストと、最初のテストで使う */
/** 10連コンボ。まだ見ていない札を10枚、1枚ずつ絵を見せる。「知ってる」で一撃(その場で糸)、「知らない」で鞄の候補へ。知ってるが続くとコンボの数が上がる */
function Combo({ pool, prog, onKnow, onDont, onClose }: { pool: CardSpec[]; prog: Progress; onKnow: (c: CardSpec) => void; onDont: (c: CardSpec) => void; onClose: () => void }) {
    const J = (ja: string, en: string) => LANG === 'ja' ? ja : en;
    const pick = () => pool.filter(c => !prog.words[c.id] && !owned(prog, c.id) && !prog.deck.includes(c.id)).map(c => ({ c, k: BANDS.indexOf(c.band || 500) * 10 + Math.random() * 6 })).sort((a, b) => a.k - b.k).slice(0, 10).map(x => x.c);
    const [cards, setCards] = useState<CardSpec[]>(() => pick().sort((a, b) => (a.band || 500) - (b.band || 500)));   // いちばん上の札を、最後に
    const [packOn, setPackOn] = useState(true);   // パックを開けている途中
    useEffect(() => { preArt(cards); }, [cards]);   // 10枚の絵を、先に読んでおく
    const [i, setI] = useState(0);
    const [combo, setCombo] = useState(0);
    const [best, setBest] = useState(0);
    const [hit, setHit] = useState<null | boolean>(null);
    const [got, setGot] = useState(0);
    const cur = cards[i];
    useEffect(() => { if (cur && !packOn) speakWord(cur, 350); }, [cur, packOn]);
    const answer = (ok: boolean) => {
        if (hit !== null || !cur) return;
        setHit(ok);
        if (ok) { onKnow(cur); setGot(g => g + 1); setCombo(c => { const n = c + 1; setBest(b => Math.max(b, n)); return n; }); playSfx('strike'); } else { onDont(cur); setCombo(0); playSfx('select'); }
        window.setTimeout(() => { setHit(null); setI(i + 1); }, ok ? 720 : 1500);
    };
    const again = () => { setCards(pick().sort((a, b) => (a.band || 500) - (b.band || 500))); setI(0); setCombo(0); setHit(null); setGot(0); setPackOn(true); };
    const ch = Math.round(Math.min(250, window.innerHeight * 0.4 * CW / CH) * CH / CW);
    const cw = Math.round(Math.min(250, window.innerHeight * 0.4 * CW / CH));
    return (
        <div data-combo style={{ position: 'absolute', inset: 0, zIndex: 88, background: 'radial-gradient(ellipse at 50% 0%, rgba(140,30,50,0.55), rgba(8,6,2,1) 62%), #0A0608', overflowY: 'auto', overflowX: 'hidden', color: '#fff' }}>
            {packOn && cards.length > 0 && <PackOpen count={cards.length} tier={Math.max(...cards.map(c => BANDS.indexOf(c.band || 500)))} back={pic('card-back')} label={bandLabel.names ? `${bandText(cards[0].band || 500)}〜${bandText(cards[cards.length - 1].band || 500)}` : `TOEIC ${cards[0].band || 500}〜${cards[cards.length - 1].band || 500}`} lang={LANG} sfx={n => playSfx(n as Parameters<typeof playSfx>[0])} onOpen={() => setPackOn(false)} />}
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '14px 16px 40px', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 22, color: '#F6C85F' }}>{J('10連コンボ', 'Ten-Card Combo')}</div>
                    <button onClick={onClose} style={{ marginLeft: 'auto', border: '1px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 800, fontSize: 12, borderRadius: 8, padding: '5px 12px', cursor: 'pointer' }}>{J('やめる', 'Quit')}</button>
                </div>
                {packOn && cards.length > 0 ? null : cur ? (
                    <>
                        <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 10 }}>
                            {cards.map((_, k) => <span key={k} style={{ width: 22, height: 6, borderRadius: 3, background: k < i ? '#F6C85F' : k === i ? '#10B981' : 'rgba(255,255,255,0.16)' }} />)}
                        </div>
                        <div style={{ height: 46, marginTop: 6 }}>
                            {combo >= 2 && <div key={combo} style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 34, lineHeight: 1, color: '#FFF6C8', textShadow: '0 0 20px rgba(246,200,95,0.9), 0 3px 0 #5B0F1F', animation: 'duel-crest .35s cubic-bezier(.2,1.6,.4,1) both' }}>{combo} <span style={{ fontSize: 16, letterSpacing: 4 }}>COMBO</span></div>}
                        </div>
                        <div key={cur.id} data-combo-card style={{ position: 'relative', display: 'block', width: cw, height: ch, margin: '0 auto', lineHeight: 0, animation: 'dxf-flip .5s cubic-bezier(.2,.9,.3,1.1) both' }}>
                            <Reveal tier={BANDS.indexOf(cur.band || 500)} w={cw} h={ch} />
                            <Cut on={hit === true} label={J('一撃', 'ONE HIT')}><Card spec={{ ...cur, ja: hit === false ? cur.ja : '？？？' }} w={cw} noCost /></Cut>
                        </div>
                        <div style={{ marginTop: 10, minHeight: 62, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 16, lineHeight: 1.5, color: '#FFFDF2' }}>
                            {cur.text}
                            {hit === false && <div style={{ marginTop: 4, fontFamily: 'inherit', fontStyle: 'normal', fontSize: 14, color: '#FDE68A' }}>{cur.ja} — {cur.lineJa}</div>}
                        </div>
                        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 10 }}>
                            <button data-act="combo-know" onClick={() => answer(true)} style={{ flex: 1, maxWidth: 250, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 20, letterSpacing: 2, borderRadius: 14, padding: '16px 0', cursor: 'pointer' }}>{J('知ってる', 'I know it')}<div style={{ fontSize: 11, fontWeight: 800, marginTop: 2 }}>{J(jw('一撃で糸にする'), 'One hit')}</div></button>
                            <button data-act="combo-dont" onClick={() => answer(false)} style={{ flex: 1, maxWidth: 250, border: '2px solid rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 900, fontSize: 20, letterSpacing: 2, borderRadius: 14, padding: '16px 0', cursor: 'pointer' }}>{J('知らない', 'I do not')}<div style={{ fontSize: 11, fontWeight: 700, marginTop: 2, color: 'rgba(255,255,255,0.75)' }}>{J('鞄の候補へ', 'To the bag')}</div></button>
                        </div>
                    </>
                ) : (
                    <div data-act="combo-done" style={{ padding: '46px 0' }}>
                        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 6, color: '#F6C85F' }}>{J('結果', 'RESULT')}</div>
                        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 'clamp(40px, 9vw, 64px)', color: '#FFF6C8', textShadow: '0 0 26px rgba(246,200,95,0.7)' }}>{J(jw(`糸 +${got}`), `+${got} threads`)}</div>
                        {cards.length >= 10 && got === cards.length && (
                            <div data-act="combo-perfect" style={{ marginTop: 8 }}>
                                <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: 'clamp(22px, 5vw, 34px)', letterSpacing: 6, color: '#F6C85F', textShadow: '0 0 20px rgba(246,200,95,0.9)', animation: 'duel-crest .6s cubic-bezier(.2,1.6,.4,1) .2s both' }}>{J('10連 達成', 'PERFECT TEN')}</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 10 }}>
                                    {cards.map((c, k) => <div key={c.id} style={{ width: 56, height: Math.round(56 * CH / CW), filter: 'drop-shadow(0 0 10px rgba(246,200,95,0.95))', animation: `duel-crest .5s cubic-bezier(.2,1.5,.4,1) ${0.3 + k * 0.07}s both` }}><Card spec={c} w={56} noCost /></div>)}
                                </div>
                            </div>
                        )}
                        <div style={{ marginTop: 6, fontSize: 16, lineHeight: 1.8, color: '#FFFDF2' }}>{cards.length ? J(`最高 ${best} コンボ。知らなかった ${cards.length - got} 語は、鞄の候補に入った。`, `Best combo ${best}. The ${cards.length - got} you did not know are waiting for your bag.`) : J('まだ見ていない札は、もう残っていない。', 'There are no unseen cards left.')}</div>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
                            {cards.length > 0 && <button data-act="combo-again" onClick={again} style={{ border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 17, borderRadius: 12, padding: '13px 28px', cursor: 'pointer' }}>{J('もう1パック', 'Another pack')}</button>}
                            <button data-act="combo-close" onClick={onClose} style={{ border: '1px solid #D4AF37', background: 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 900, fontSize: 16, borderRadius: 12, padding: '13px 24px', cursor: 'pointer' }}>{J('終わる', 'Done')}</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

/** 空の鞄(最初のレベル測定)。10枚だけ見せて「知ってる / 知らない」を自分で押す。やさしい帯から2枚ずつ、5つの帯。
 *  本人(2026-11-29)「20枚選ばせるのは負担が大きすぎる。10枚くらい選ばせて、レベルを推測して」。
 *  知らない言葉が出はじめた帯が、その人の出発点。鞄(デッキ)の20枚は、その帯の言葉からこちらで詰める。2つの帯を続けて1枚も知らなければ、そこで打ち切る */
function Sorter({ pool, prog, onDone, onClose }: { pool: CardSpec[]; prog: Progress; onDone: (known: string[], unknown: string[], lv: number) => void; onClose: () => void }) {
    const J = (ja: string, en: string) => LANG === 'ja' ? ja : en;
    const cards = useMemo(() => {
        const out: CardSpec[] = [];
        for (let b = 0; b < BANDS.length; b++) {
            const hit = pool.filter(c => BANDS.indexOf(c.band || 500) === b && !owned(prog, c.id)).map(c => ({ c, r: Math.random() })).sort((x, y) => x.r - y.r).slice(0, 2).map(x => x.c);
            out.push(...hit);
        }
        return out;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pool]);
    useEffect(() => { preArt(cards); }, [cards]);   // 空の鞄の10枚の絵を、先に読んでおく
    const [i, setI] = useState(0);
    const [ans, setAns] = useState<boolean[]>([]);
    const [shown, setShown] = useState<null | boolean>(null);   // 答えたあと、意味を見せているあいだ
    const [packOn, setPackOn] = useState(true);   // 最初の10枚のパックを開けている途中
    const cur = cards[i];
    const finish = (a: boolean[]) => {
        const known = cards.filter((_, k) => a[k] === true).map(c => c.id), unknown = cards.filter((_, k) => a[k] === false).map(c => c.id);
        const firstMiss = cards.findIndex((_, k) => a[k] === false);
        const lv = firstMiss < 0 ? BANDS.length - 1 : BANDS.indexOf(cards[firstMiss].band || 500);   // 最初に知らない言葉が出た帯が、出発点
        onDone(known, unknown, Math.max(0, lv));
    };
    useEffect(() => { if (cur && !packOn) speakWord(cur, 350); }, [cur, packOn]);
    useEffect(() => { if (!cards.length) onDone([], [], 0); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [cards.length]);
    if (!cur) return null;
    const answer = (ok: boolean) => {
        if (shown !== null) return;
        setShown(ok); playSfx(ok ? 'heal' : 'select');
        window.setTimeout(() => {
            const a = [...ans, ok];
            setAns(a); setShown(null);
            const lastFour = a.length >= 4 && a.length % 2 === 0 && a.slice(-4).every(x => !x);   // 2つの帯を続けて1枚も知らない → もう上は見せない
            if (a.length >= cards.length || lastFour) finish(a); else setI(i + 1);
        }, ok ? 600 : 1500);
    };
    const cw = Math.round(Math.min(230, window.innerHeight * 0.36 * CW / CH));
    if (packOn) return <PackOpen count={cards.length} tier={4} back={pic('card-back')} label={LANG === 'ja' ? '最初の10枚' : 'FIRST TEN'} heading={['最初のパックを、開ける', 'Open your first pack']} lang={LANG} sfx={n => playSfx(n as Parameters<typeof playSfx>[0])} onOpen={() => setPackOn(false)} />;
    return (
        <div data-sorter style={{ position: 'absolute', inset: 0, zIndex: 90, background: 'radial-gradient(ellipse at 50% 0%, rgba(120,90,20,0.5), rgba(8,6,2,0.97) 62%)', overflowY: 'auto', overflowX: 'hidden', color: '#fff' }}>
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '16px 16px 40px', textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 22, color: '#F6C85F' }}>{J('空の鞄', 'The Empty Bag')}</div>
                    <button onClick={onClose} style={{ marginLeft: 'auto', border: '1px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 800, fontSize: 12, borderRadius: 8, padding: '5px 12px', cursor: 'pointer' }}>{J('やめる', 'Quit')}</button>
                </div>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 12 }}>
                    {cards.map((_, k) => <span key={k} style={{ width: 22, height: 6, borderRadius: 3, background: k < ans.length ? (ans[k] ? '#F6C85F' : 'rgba(255,255,255,0.55)') : k === i ? '#10B981' : 'rgba(255,255,255,0.16)' }} />)}
                </div>
                <div style={{ marginTop: 6, fontSize: 12.5, fontWeight: 800, letterSpacing: 2, color: 'rgba(255,255,255,0.75)' }}>{i + 1} / {cards.length}</div>
                <div key={cur.id} data-sort-card style={{ position: 'relative', display: 'block', width: cw, height: Math.round(cw * CH / CW), margin: '14px auto 0', lineHeight: 0, animation: 'dxf-flip .5s cubic-bezier(.2,.9,.3,1.1) both' }}>
                    <Reveal tier={BANDS.indexOf(cur.band || 500)} w={cw} h={Math.round(cw * CH / CW)} />
                    <Card spec={{ ...cur, ja: shown === null ? '？？？' : cur.ja }} w={cw} noCost />
                </div>
                <div style={{ marginTop: 12, minHeight: 66, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 16, lineHeight: 1.5, color: '#FFFDF2' }}>
                    {cur.text}
                    {shown === false && <div style={{ marginTop: 4, fontFamily: 'inherit', fontStyle: 'normal', fontSize: 14, color: '#FDE68A' }}>{cur.ja} — {cur.lineJa}</div>}
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 12 }}>
                    <button data-act="sort-know" onClick={() => answer(true)} style={{ flex: 1, maxWidth: 250, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 20, letterSpacing: 2, borderRadius: 14, padding: '16px 0', cursor: 'pointer' }}>{J('知ってる', 'I know it')}</button>
                    <button data-act="sort-dont" onClick={() => answer(false)} style={{ flex: 1, maxWidth: 250, border: '2px solid rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 900, fontSize: 20, letterSpacing: 2, borderRadius: 14, padding: '16px 0', cursor: 'pointer' }}>{J('知らない', 'I do not')}</button>
                </div>
                <div style={{ marginTop: 14, fontSize: 12.5, lineHeight: 1.7, color: 'rgba(255,255,255,0.7)' }}>{J('10枚だけ。知ってるか、知らないか。それで、あなたに合う言葉を鞄に詰める。', 'Just ten cards. Know it or not. Then your bag is packed with words that fit you.')}</div>
            </div>
        </div>
    );
}

function Quiz({ title, sub, cards, pool, onDone, onClose, skip }: { title: string; sub: string; cards: CardSpec[]; pool: CardSpec[]; onDone: (res: Record<string, boolean>) => void; onClose: () => void; skip?: boolean }) {
    const J = (ja: string, en: string) => LANG === 'ja' ? ja : en;
    const qs = useMemo(() => cards.map(c => {
        return { c, choices: choicesFor(c, pool) };
    }), [cards, pool]);
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const [res, setRes] = useState<Record<string, boolean>>({});
    const q = qs[i];
    if (!q) return null;
    const right = q.c.ja as string;
    const pick = (x: string) => { if (picked) return; setPicked(x); setRes(r => ({ ...r, [q.c.id]: x === right })); playSfx(x === right ? 'heal' : 'end'); };
    const next = () => { if (i + 1 >= qs.length) onDone(res); else { setI(i + 1); setPicked(null); } };
    const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
    return (
        <div data-quiz style={{ position: 'absolute', inset: 0, zIndex: 90, background: 'rgba(8,6,2,0.97)', overflowY: 'auto', color: '#fff' }}>
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '18px 16px 40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 22, color: '#F6C85F' }}>{title}</div>
                    <button onClick={onClose} style={{ marginLeft: 'auto', border: '1px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 800, fontSize: 12, borderRadius: 8, padding: '5px 12px', cursor: 'pointer' }}>{J('やめる', 'Quit')}</button>
                </div>
                <div style={{ marginTop: 2, fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>{sub}</div>
                {skip && !picked && <button data-act="quiz-skip" onClick={() => { setRes(r => ({ ...r, [q.c.id]: false })); playSfx('click'); if (i + 1 >= qs.length) onDone({ ...res, [q.c.id]: false }); else setI(i + 1); }} style={{ display: 'block', width: '100%', marginTop: 12, border: '1.5px solid rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.08)', color: '#fff', fontWeight: 900, fontSize: 17, letterSpacing: 2, borderRadius: 12, padding: '12px 0', cursor: 'pointer' }}>{J('知らない（デッキへ）', 'I do not know it (to my deck)')}</button>}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
                    <span style={{ fontSize: 12, fontWeight: 900, color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '1px 10px' }}>{i + 1} / {qs.length}</span>
                    <div style={{ flex: 1, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.15)', overflow: 'hidden' }}><div style={{ width: `${((i + (picked ? 1 : 0)) / qs.length) * 100}%`, height: '100%', background: '#10B981', transition: 'width .3s ease' }} /></div>
                </div>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 18 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {ART[`card-${q.c.id}`] && <img src={pic(`card-${q.c.id}`)} loading="lazy" decoding="async" alt="" style={{ width: 92, height: 130, objectFit: 'cover', borderRadius: 8, border: '2px solid #D4AF37', flexShrink: 0 }} />}
                    <div>
                        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>{J('この語の意味は？', 'What does this word mean?')}</div>
                        <div data-quiz-word style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: (q.c.word || '').length > 11 ? 30 : 40, lineHeight: 1.15, color: '#FFF6C8' }}>{q.c.word}</div>
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginTop: 16 }}>
                    {q.choices.map(x => {
                        const good = picked && x === right, bad = picked === x && x !== right;
                        return <button key={x} data-choice={x === right ? 'right' : 'wrong'} onClick={() => pick(x)} style={{ textAlign: 'left', fontSize: 16, fontWeight: 800, lineHeight: 1.4, padding: '12px 14px', borderRadius: 10, cursor: picked ? 'default' : 'pointer', color: '#fff',
                            border: `2px solid ${good ? '#10B981' : bad ? '#EF4444' : 'rgba(212,175,55,0.6)'}`, background: good ? 'rgba(16,185,129,0.25)' : bad ? 'rgba(239,68,68,0.22)' : 'rgba(255,255,255,0.05)', opacity: picked && !good && !bad ? 0.5 : 1 }}>{good ? '○ ' : bad ? '× ' : ''}{x}</button>;
                    })}
                </div>
                {picked && (
                    <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(212,175,55,0.4)' }}>
                        <div style={{ fontSize: 15, fontWeight: 900, color: picked === right ? '#6EE7B7' : '#FCA5A5' }}>{picked === right ? J('正解', 'Correct') : J('ちがう。正しくは「', 'Not quite. It means "') + (picked === right ? '' : right) + (picked === right ? '' : J('」', '"'))}</div>
                        <div style={{ marginTop: 6, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 16, lineHeight: 1.45, color: '#FFFDF2' }}>{q.c.text}</div>
                        <div style={{ marginTop: 3, fontSize: 13, lineHeight: 1.55, color: 'rgba(255,255,255,0.85)' }}>{q.c.lineJa}</div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                            <button onClick={() => speakLine(q.c.text, q.c.id)} style={{ border: '1px solid #D4AF37', background: 'rgba(255,242,168,0.1)', color: '#FFF2A8', fontWeight: 800, fontSize: 13, borderRadius: 8, padding: '8px 14px', cursor: 'pointer' }}>▶ {J('声を聞く', 'Hear it')}</button>
                            <button data-act="quiz-next" onClick={next} style={{ flex: 1, border: 'none', background: gold, color: '#2A1F08', fontWeight: 900, fontSize: 16, borderRadius: 10, padding: '10px 0', cursor: 'pointer' }}>{i + 1 >= qs.length ? J('結果を見る', 'See result') : J('次へ', 'Next')}</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}


export default function DuelGame({ guestRoom, pack, worldHref, reading, openMatch }: { guestRoom?: string; pack?: WordPack; worldHref?: string; reading?: boolean; openMatch?: boolean }) {
    // 育てる言葉を選ぶ画面(昇格の間)と、空いた枠に迎える言葉
    const [promo, setPromo] = useState(false);
    const [picks, setPicks] = useState<string[]>([]);
    const [invite, setInvite] = useState<string[]>([]);
    const minPool = pack ? 12 : 40;                                     // 対戦を始められる枚数(単語パックは同じ山を両方が使う)
    // 読解モード(/english/duel/toeic)。問題を解く画面は ReadingPanels.tsx、ルールは duel.ts の「読解モード」
    const bank = useBank(!!reading);
    const picker = useRef<ReturnType<typeof makePicker> | null>(null);
    const docSets = useRef<Map<string, P7>>(new Map());                 // 文書の鍵 → 本文と設問
    const readLog = useRef<ReadLog[]>([]);
    const [rite, setRite] = useState<{ kind: 'p5'; q: P5 } | { kind: 'p6'; set: P6; qi: number; uid: number } | { kind: 'p7'; doc: number } | null>(null);
    const [report, setReport] = useState(false);
    const [docToast, setDocToast] = useState<{ id: number; text: string } | null>(null);
    const [beams, setBeams] = useState<{ id: number; x1: number; y1: number; x2: number; y2: number; color: string }[]>([]);
    const seen = useRef<Map<string, CardSpec>>(new Map());              // この対戦で出た単語(終わったあとの一覧に出す)
    const [review, setReview] = useState(false);
    const [shownJa, setShownJa] = useState<Record<string, boolean>>({});
    const [prog, setProg] = useState<Progress>(emptyProg);
    const packId = pack?.id;
    bandLabel.names = pack?.bandNames || null; SIMPLE = !!pack?.simple;
    const [autoMe, setAutoMe] = useState(false);   // おまかせ(子ども向けの箱): 自分の番を CPU が進めている
    const updateProg = useCallback((fn: (p: Progress) => Progress) => { setProg(p => { const n = fn(p); if (packId) save(progKey(packId), n); return n; }); }, [packId]);
    const [quiz, setQuiz] = useState<CardSpec[] | null>(null);                                           // 対戦のあとの確認テストに出す語
    const [verdict, setVerdict] = useState<{ score: number; n: number; fresh: CardSpec[]; boss: number | null; rb: number; ra: number } | null>(null);   // その結果(fresh = いま殿堂入りした語)
    const [placedMsg, setPlacedMsg] = useState<{ ch: number; score: number; n: number } | null>(null);
    const [testCards, setTestCards] = useState<CardSpec[]>([]);
    const bossRef = useRef<number | null>(null);          // いまの対戦がボス戦なら、その章
    const rivalWords = useRef<Set<string>>(new Set());    // この対戦で相手が使った言葉(戦利品になる)
    const [vs, setVs] = useState<number | null>(null);          // ボス戦の始まりに出す「対決」の画面(その章の番号)
    const [banter, setBanter] = useState<number | null>(null);  // 対戦の始まりに、相棒クレイムが言うひとこと(何番目か)
    const [flips, setFlips] = useState<string[]>([]);
    const [comboOn, setComboOn] = useState(false);   // 10連コンボ(対戦ごとのおまけ)を出しているか
    const [exam, setExam] = useState<{ c: CardSpec; choices: string[]; picked?: string } | null>(null);   // いま受けている最終試験(1語)
    const [examRes, setExamRes] = useState<Record<string, boolean>>({});                                 // この対戦のあとで受けた最終試験の結果           // 振り返りで、めくって答えを見た札
    const [sortCards, setSortCards] = useState<CardSpec[] | null>(null);   // 仕分けに出している札
    const [sortDone, setSortDone] = useState<{ hall: number; deck: number; lv: number; bulk?: number } | null>(null);
    const missRef = useRef(false);                               // この対戦で「知らない」を押したか
    const knowsRef = useRef(0);                                  // この対戦で「知ってる」で倒した数
    const chainRef = useRef(0);                                  // この対戦で「知ってる」が続いている数
    const [slash, setSlash] = useState<{ word: string; chain: number; k: number } | null>(null);   // 一撃の演出
    const rivalRef = useRef<string | null>(null);
    const questRef = useRef<{ me: { art: string; label: string }; foe: { art: string; label: string; key: string }; pending: boolean; hp?: number; lv?: number; meHp?: number; kind?: string; shiny?: boolean; tutor?: boolean; flv?: number } | null>(null);   // 旅(/word-duel/quest)から来た野生との1戦。相棒が自分のリーダー、野生が相手のリーダー               // いまの対戦の相手(住人の名前。絵と名札に使う)
    const epRef = useRef<number | null>(null);                  // いま進行中の話(その対戦に勝つと、勝ったあとの場面が出る)
    const [storyQ, setStoryQ] = useState<StoryData[]>([]);   // これから見せる会話の場面(先頭がいま出ている場面)
    const storyAfter = useRef<(() => void) | null>(null);    // 会話が全部終わったあとにやること(対戦を始める、など)
    const ladderRef = useRef<number | null>(null);        // いま戦っている塔の階(相手の Lv)。塔の対戦でなければ null
    // 見切り: 相手が言葉を放った瞬間、声だけをたよりに意味を選ぶ。見切れば、その言葉の攻撃が1下がる(対戦の勝ち負けは決めない、おまけの一手)。
    // 形は TOEIC の聞き取り(声を聞いて、合う答えを選ぶ)。見た目と呼び名は、この世界のもの
    const [parry, setParry] = useState<{ id: number; spec: CardSpec; choices: string[]; done?: boolean; check?: boolean; lied?: boolean } | null>(null);
    const parryRes = useRef<((ok: boolean) => void) | null>(null);
    const parryTurn = useRef(-1);
    const poolRef = useRef<CardSpec[] | null>(null);
    const forcedArena = useRef<number | null>(null);      // ボス戦は章の舞台で戦う
    const [pool, setPool] = useState<CardSpec[] | null>(null);
    poolRef.current = pool;   // 行動の入口(perform)から、いまの山を読むため
    const [deckIds, setDeckIds] = useState<string[]>([]);
    const [game, setGame] = useState<Game | null>(null);
    // 対戦が始まったら、両方の山と手札の絵を先に読んでおく(札が出た瞬間に絵がある)
    const artGameOn = !!game;
    useEffect(() => { if (game) for (const sd of game.sides) preArt([...sd.hand, ...sd.deck]); }, [artGameOn]);   // eslint-disable-line react-hooks/exhaustive-deps
    const [sel, setSel] = useState<number | null>(null);
    const [record, setRecord] = useState({ win: 0, lose: 0 });
    const [vw, setVw] = useState(1000);
    const [scr, setScr] = useState({ w: 1200, h: 800 });
    const [pops, setPops] = useState<Pop[]>([]);
    const [ghosts, setGhosts] = useState<Ghost[]>([]);
    const [bursts, setBursts] = useState<Burst[]>([]);
    const [hits, setHits] = useState<string[]>([]);
    const [lunge, setLunge] = useState<{ uid: number; dx: number; dy: number } | null>(null);
    const [banner, setBanner] = useState<string | null>(null);
    const [preview, setPreview] = useState<CardSpec | null>(null);
    const [tick, setTick] = useState(0);
    const [aim, setAim] = useState<{ x: number; y: number } | null>(null);
    const [quake, setQuake] = useState(false);
    const [handSel, setHandSel] = useState<number | null>(null);   // (使っていない。前の持ち上げ式の名残)
    const [inspect, setInspect] = useState<{ spec: CardSpec; hand?: number } | null>(null);   // 大きく見ているカード
    const [lang, setLang] = useState<'ja' | 'en'>('ja');
    const [mounted, setMounted] = useState(false);   // 画面全体を覆う部品は body に出すので、ブラウザで開いてから描く
    useEffect(() => setMounted(true), []);
    const [view, setView] = useState<'home' | 'cards' | 'guide' | 'story' | 'test' | 'opening' | 'zukan'>('home');
    const knowTurn = useRef({ turn: -1, n: 0 });   // 相手のこの番に、「知ってる」で倒した数(最初の2回は、相手がその場で出し直す)
    const [awakenQ, setAwakenQ] = useState<{ uid: number; spec: CardSpec; cloze: Cloze | null } | null>(null);
    const [trailerOn, setTrailerOn] = useState(false);       // 幕開けの「見せる対戦」を流している
    const [trailerDone, setTrailerDone] = useState(false);   // 見せ終わった(幕開けは、物語から自動で始まる)
    const trailerSnap = useRef<{ prog: Progress; record: { win: number; lose: number } } | null>(null);   // 覚醒の1問を出している札
    const [townDaily, setTownDaily] = useState(false);              // 街の印刷室で「きょうの1枚」を開いている
    const [townPanel, setTownPanel] = useState<{ kind: PanelKind; title: string; note?: string } | null>(null);   // 街の建物の中で開いている画面
    const frayHome = useRef(false);   // ほつれ直しを、図鑑の館から開いた(終わったら対戦に行かず、部屋に戻る)
    const [frayQ, setFrayQ] = useState<CardSpec[] | null>(null);   // ほつれ直しに出ている札
    const [leap, setLeap] = useState<{ ch: number; cards: CardSpec[]; rest: CardSpec[] } | null>(null);   // 飛び級を受けている帯
    const fraySkip = useRef(false);                                // ほつれ直しを終えた直後の対戦では、もう一度出さない
    const [clearCh, setClearCh] = useState<number | null>(null);    // 地区クリアを出している地区
    const clearShown = useRef(false);                              // 「あとで」を押したら、開いているあいだは出さない
    LANG = lang;
    DEEP = pack?.id === 'c2';
    const [jn, setJn] = useState<Journey | null>(null);
    const [jnHas, setJnHas] = useState(false);
    // 町を言の葉島の町として見せるのは、旅の対戦(?from=quest)で来たときだけ。WORD DUEL はカードゲームとして独り立ち(2026-12-11)
    useEffect(() => { if (pack?.id === 'toeic-500' && /[?&]from=quest\b/.test(window.location.search)) { setJn(readJourney()); setJnHas(hasJourney()); } }, [pack]);
    JN = jn; setJourneyWords(!!jn);
    const dojoRef = useRef<{ art: string; label: string } | null>(null);   // 道場で向かい合う、旅の人
    HALL_NEED = 1;   // 「覚えた」と言って最終試験に通れば、その場で殿堂(糸)。何段も進化させない
    const [detail, setDetail] = useState<CardSpec | null>(null);   // カード一覧で大きく見ているカード
    const [reveal, setReveal] = useState<{ id: number; spec: CardSpec; side: 0 | 1; ms: number } | null>(null);
    const [demo, setDemo] = useState<{ cap: string; n: number; total: number } | null>(null);
    const [ptr, setPtr] = useState<{ x: number; y: number } | null>(null);
    // チュートリアル: いま何番目か。ready = 「次へ」を押せる(相手の手が終わった、など)
    const [tutor, setTutor] = useState<{ i: number; ready: boolean } | null>(null);
    const tutorRef = useRef<{ expect: Action | null; pending: boolean; onMatched: (() => void) | null } | null>(null);
    const [nudge, setNudge] = useState(0);                                  // ちがう所を押したとき、案内を揺らす
    const [spot, setSpot] = useState<{ x: number; y: number; w: number; h: number } | null>(null);   // 照らす場所
    const [questTut, setQuestTut] = useState(false);   // 旅から来た人の練習(短い版)
    const steps = useMemo(() => (questTut ? TUTOR_QUEST : TUTOR).filter(st => !st.packOnly || !!pack), [pack, questTut]);
    // 通信対戦。net = 部屋の状態、applied = ここまでに当てた行動の数(自分のも相手のも)
    const [net, setNet] = useState<{ code: string; role: 'host' | 'guest'; status: 'waiting' | 'playing' | 'error'; msg?: string } | null>(null);
    // 終わっていない通信対戦の部屋(自分が作った側)。最初の画面に「続きに戻る」を出す
    const [resume, setResume] = useState<{ code: string; go: () => void } | null>(null);
    const netRef = useRef<{ code: string; role: 'host' | 'guest' } | null>(null);
    const applied = useRef(0);
    const pending = useRef<{ seed: number; guestDeck: CardSpec[] } | null>(null);
    const hostDeckRef = useRef<CardSpec[] | null>(null);   // 部屋を作ったときのデッキ(読み込み直したあとも同じものを使う)
    const zoomRef = useRef(1);
    const demoToken = useRef(0);
    const demoOn = useRef(false);
    const [sound, setSound] = useState(true);
    const [, setArtV] = useState(0);
    const [lite, setLite] = useState(false);   // データ節約(LITE の写し。切り替えたら描き直す)
    const toggleLite = () => { const l = !LITE; LITE = l; setLite(l); save(LITE_KEY, l); };
    const gameRef = useRef<Game | null>(null);
    const busy = useRef(false);
    const worldDeck = useRef<CardSpec[] | null>(null);   // 中庭(/english/duel/world)で自分で選んだ20枚
    const fromWorld = useRef(false);
    const fxId = useRef(1);
    const soundRef = useRef(true);
    const sfx = (name: string) => { if (soundRef.current) playSfx(name); };
    const wantBgm = useRef<BgmName | null>(null);

    useEffect(() => {
        const onResize = () => { setVw(document.getElementById('duel-root')?.clientWidth || window.innerWidth); setScr({ w: window.innerWidth, h: window.innerHeight }); };
        onResize();
        window.addEventListener('resize', onResize);
        setRecord(load(RECORD_KEY, { win: 0, lose: 0 }));
        // 言語: 自分で選んだことがあればそれ。無ければ端末の言語で決める(日本語の端末だけ日本語)。
        // 2026-11-27 の DMM で、招待リンクで入った先生の画面に日本語が出た。入った側には切り替えが無く、既定が日本語だったため
        const savedLang = load<string | null>(LANG_KEY, null);
        setLang(savedLang === 'en' || savedLang === 'ja' ? savedLang : (navigator.language || 'en').toLowerCase().startsWith('ja') ? 'ja' : 'en');
        fetch('/duel/voice/manifest.json', { cache: 'no-store' }).then(r => r.json()).then((m: { ids: string[]; v: number }) => {
            // URL に一覧の版(?v=)を付けない。付けていたときは、絵や声が1つ増えるたびに版が変わり、端末が全部を取り直していた。
            // ファイルを作り直したとき(同じ名前)は、Vercel の既定(max-age=0, must-revalidate)で端末が問い合わせるので、新しい方が届く
            VOICE = Object.fromEntries((m.ids || []).map(k => [k, `/duel/voice/${k}.mp3`]));
        }).catch(() => { /* 声が無ければ端末の読み上げ */ });
        fetch('/duel/art/manifest.json', { cache: 'no-store' }).then(r => r.json()).then((m: { keys: string[]; v: number }) => {
            ART = Object.fromEntries((m.keys || []).map(k => [k, `/duel/art/${k}.webp`]));
            setArtV(v => v + 1);
        }).catch(() => { /* 絵が無ければ模様で描く */ });
        fetch('/duel/art-s/manifest.json', { cache: 'no-store' }).then(r => r.json()).then((m: { keys: string[] }) => {
            THUMB = Object.fromEntries((m.keys || []).map(k => [k, `/duel/art-s/${k}.webp`]));
            setArtV(v => v + 1);
            for (const u of [...['card-back', 'leader-you', 'leader-rival', 'board'].map(k => THUMB[k] || `/duel/art/${k}.webp`), ...['midori', 'gray', 'ink'].map(k => `/duel/story/${k}.webp`)]) { const im = new Image(); im.src = u; }   // 先に読んでおく
        }).catch(() => { /* 小さい版が無ければ元の絵 */ });
        // 1度取った絵・声・曲を端末に貯める(public/duel-sw.js)。範囲は /english/duel の下だけ、貯めるのは /duel/ の素材だけ
        // (サイト全体の /sw.js より範囲が狭いので、対戦のページではこちらが優先される)
        if ('serviceWorker' in navigator) navigator.serviceWorker.register('/duel-sw.js', { scope: '/english/duel' }).catch(() => { /* 使えない端末は今までどおり */ });
        // データ節約: 自分で決めたことがあればそれ。無ければ、モバイル回線か「データセーバー」のときに入
        const conn = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection;
        const savedLite = load<boolean | null>(LITE_KEY, null);
        const l = savedLite ?? (!!conn?.saveData || conn?.type === 'cellular');
        LITE = l; setLite(l);
        if (guestRoom) { setPool([]); return () => window.removeEventListener('resize', onResize); }
        if (pack) {
            const specs = pack.cards.filter(c => !c.extra).map((c, i) => { const sp: CardSpec = { ...wordSpec(c, i), after: c.after }; if (pack.simple) sp.spell = undefined; return pack.id === 'c2' ? { ...sp, spell: undefined, ja: c.def || sp.ja, jaReal: c.ja, traps: c.traps } : sp; });   // 裏版は、意味の欄に英語の定義を入れる
            setPool(specs);
            const p0 = { ...emptyProg(), ...load<Partial<Progress>>(progKey(pack.id), {}) };
            setProg({ ...p0, deck: fillDeck(p0, specs) });
            // 最初のテストに出す語: 章ごとに3語まで、下の章から
            const pickN = (list: CardSpec[], n: number) => [...list].sort(() => Math.random() - 0.5).slice(0, n);
            setTestCards([0, 1, 2, 3, 4].flatMap(ch => pickN(specs.filter(c => chapterOf(c) === ch), 3)));
            return () => window.removeEventListener('resize', onResize);
        }   // 単語パック: 中身は同梱のファイル。通信しない
        fetch('/api/phrases/duel-pool').then(r => r.json()).then(d => {
            let cards = ((d?.cards || []) as PoolCard[]).map(toSpec);
            // 中庭から来たとき: 向こうで選んだ20枚をデッキにして(山に無ければ足す)、最初の画面を挟まずに始める
            if (new URLSearchParams(window.location.search).get('from') === 'world') {
                const carried = load<PoolCard[]>('duel:world:cards:v1', []).map(toSpec);
                if (carried.length === DECK_SIZE) {
                    cards = [...cards, ...carried.filter(c => !cards.some(x => x.id === c.id))];
                    worldDeck.current = carried;
                    fromWorld.current = true;
                    save(DEMO_SEEN_KEY, 1);
                }
                window.history.replaceState(null, '', window.location.pathname);
            }
            setPool(cards);
            const saved = load<string[]>(DECK_KEY, []).filter(id => cards.some(c => c.id === id));
            setDeckIds(saved.length === DECK_SIZE ? saved : autoDeck(cards).map(c => c.id));
        }).catch(() => setPool([]));
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const deck = useMemo(() => (pool || []).filter(c => deckIds.includes(c.id)), [pool, deckIds]);

    // 舞台と曲は、対戦ごとに選び直す(前と同じものは続けない)
    const [arena, setArena] = useState(0);
    const [track, setTrack] = useState(0);
    const newStage = useCallback(() => {
        const other = (n: number, prev: number) => { let k = Math.floor(Math.random() * n); if (n > 1 && k === prev) k = (k + 1 + Math.floor(Math.random() * (n - 1))) % n; return k; };
        const forced = Number(new URLSearchParams(window.location.search).get('arena'));   // 見た目を確かめるための入口(?arena=1〜)
        setArena(a => forced >= 1 ? forced - 1 : forcedArena.current !== null ? forcedArena.current : other(ARENAS.length, a));
        setTrack(t => other(BATTLE_TRACKS.length, t));
    }, []);
    const hasGame = !!game;
    useEffect(() => { if (hasGame) newStage(); }, [hasGame, newStage]);
    // データ節約のときは曲を流さない(1曲 1〜3MB。効果音と声は残す)
    const bgmWant: BgmName | null = !sound || lite || storyQ.length > 0 || (view === 'opening' && !game) ? null : !game ? 'home' : game.winner === null ? BATTLE_TRACKS[track] : game.winner === 0 ? 'victory' : null;
    wantBgm.current = bgmWant;
    useEffect(() => { setBgm(bgmWant); }, [bgmWant]);
    useEffect(() => {
        const onDown = (e: PointerEvent) => {
            loadSfx();
            setBgm(wantBgm.current);
            if (soundRef.current && (e.target as HTMLElement | null)?.closest?.('button')) playSfx('click');
        };
        const onHide = () => { if (document.hidden) bgmEl?.pause(); else setBgm(wantBgm.current); };
        window.addEventListener('pointerdown', onDown);
        document.addEventListener('visibilitychange', onHide);
        return () => { window.removeEventListener('pointerdown', onDown); document.removeEventListener('visibilitychange', onHide); setBgm(null); };
    }, []);

    const showBanner = (text: string) => { setBanner(text); setTimeout(() => setBanner(b => b === text ? null : b), 1250); };
    const showDocToast = (text: string) => { const id = Date.now() + Math.random(); setDocToast({ id, text }); setTimeout(() => setDocToast(t => t && t.id === id ? null : t), 2600); };

    /** デッキを2つ組む。自分のデッキは、専用の絵があるカードを優先する。毎回ちがう顔ぶれになる */
    const dealDecks = (seed: number, boss: number | null = null, floor: number | null = null) => {
        if (pack) {
            // 単語パック: 言葉を20の枠に座らせる。自分は「修練」の言葉(足りない分は手の内の言葉で埋める)。
            const all = pool || [];
            const rng = makeRng(seed + 3);
            const ids = fillDeck(prog, all);
            let words = ids.map(id => all.find(c => c.id === id)).filter(Boolean) as CardSpec[];
            for (const c of shuffle(all.filter(c => !ids.includes(c.id)), rng)) { if (words.length >= DECK_SIZE) break; words.push(c); }
            // 覚えたい言葉ほど軽い枠へ: 進化の印の少ない言葉から順に、コストの軽い枠に座らせる(同じ進化の印の中では毎回ばらばら)
            const need = (c: CardSpec) => owned(prog, c.id) ? 9 : okCount(prog, c.id);
            words = shuffle(words, rng).sort((x, y) => need(x) - need(y));
            const mine = words.map((c, i) => seat(c, FRAME[i % FRAME.length])).map(u => { const e = okCount(prog, u.id); return e ? { ...u, evo: e } : u; });   // 進化は見た目だけ(縁が金になる)。数値は枠のまま
            // 相手は、こちらがまだ手にしていない言葉を使う。1つ上の点数帯から先に(相手の言葉は、いつも自分の少し上にいる)
            const sh = shuffle(all, makeRng(seed + 7));
            const lb = floor ? floorBand(floor) : prog.start;   // 相手の点数帯。塔の階で決まる
            const above = (c: CardSpec) => { const d = chapterOf(c) - lb; return d >= 0 ? d : 10 - d; };
            const fresh = sh.filter(c => !owned(prog, c.id) && !ids.includes(c.id)).sort((x, y) => above(x) - above(y));
            const base = boss === null ? [...fresh, ...sh.filter(c => !fresh.includes(c))] : [...sh.filter(c => chapterOf(c) === boss), ...sh.filter(c => chapterOf(c) !== boss)];
            const seats = shuffle(FRAME, makeRng(seed + 11));
            const rival = base.slice(0, DECK_SIZE).map((c, i) => seat(c, rivalSlot(seats[i % seats.length], floor || 1)));
            return { mine, rival };
        }
        const sh = shuffle(pool || [], makeRng(seed));
        const own = sh.filter(c => ART[`card-${c.id}`]);
        const mine = autoDeck(own.length >= 40 ? own.slice(0, 60) : sh.slice(0, 70));
        const ids = new Set(mine.map(c => c.id));
        return { mine, rival: autoDeck(sh.filter(c => !ids.has(c.id)).slice(0, 70)) };
    };

    /** 対戦する。単語パックでは、塔のいまの階に挑む(20階ごとはその章のボス) */
    const start = () => {
        if (!pack) { begin(null); return; }
        if (!DEEP && !prog.placed) { openSort(); return; }   // 最初の仕分けがまだなら、先にそれ
        if (!DEEP && !fraySkip.current && !gameRef.current && poolRef.current) {
            const hallIds = poolRef.current.filter(c => inHall(prog, c.id)).map(c => c.id);
            fraySync(pack.id, hallIds, hallIds.filter(id => isClaim(prog, id)));
            const due = frayDue(pack.id, hallIds, 5).map(id => poolRef.current!.find(c => c.id === id)).filter(Boolean) as CardSpec[];
            if (due.length) { setFrayQ(due); return; }
        }
        fraySkip.current = false;
        countStep('match_start');
        const f = floorOf(prog);
        const threads = (poolRef.current || []).filter(c => inHall(prog, c.id)).length;
        const goal = goalOf(poolRef.current || [], prog);
        const st = DEEP ? { pre: null, ep: null } : storyState(storyThreads(goal.g, goal.G));   // 裏版に物語は無い。話は、自分の地区の進み具合で進む
        epRef.current = st.ep;
        rivalRef.current = DEEP ? null : (st.ep && EP_RIVAL[st.ep]) || RESIDENTS[((prog.matches || 0) * 5 + f) % RESIDENTS.length];
        if (JN) { const ps = J_PEOPLE.filter(p => !p.band || JN!.badges.includes(p.band)); const p = ps[((prog.matches || 0) * 5 + f) % ps.length]; dojoRef.current = { art: p.art, label: p.name }; epRef.current = null; } else dojoRef.current = null;
        const go = () => begin(null, f);
        // 糸の本数が節目を越えていたら、その特別映像を先に(いちばん新しい1つだけ。古い節目は見たことにする)
        const seenM = load<string[]>(STORY_SEEN_KEY, []);
        const crossed = DEEP ? [] : STORY_SCENES.filter(sc => sc.when === 'milestone' && sc.floor <= threads && !seenM.includes(sc.id));
        if (crossed.length > 1) save(STORY_SEEN_KEY, [...seenM, ...crossed.slice(0, -1).map(sc => sc.id)]);
        const doneK = load<number[]>(`duel:cleared:v1:${pack.id}`, []).length;
        const midSc = !DEEP && doneK >= 1 && doneK <= 4 && goal.g * 2 >= goal.G ? extScene(doneK, 'mid') : null;
        const q = JN ? [] : [...crossed.slice(-1), ...(st.pre ? [st.pre] : []), ...(midSc ? [midSc] : [])];   // 旅の人には、糸の物語を挟まない
        if (q.length) { storyAfter.current = go; setStoryQ(q); } else go();   // 見せる場面があれば、先に見せてから対戦
    };
    useEffect(() => {
        if (!pack || !pool || DEEP || !prog.placed || game || storyQ.length || view !== 'home' || clearCh !== null || clearShown.current || frayQ) return;
        const gl = goalOf(pool, prog);
        if (gl.g < gl.G || load<number[]>(`duel:cleared:v1:${pack.id}`, []).includes(gl.ch)) return;
        const st = storyState(storyThreads(gl.g, gl.G));
        if (!JN && (st.pre || st.ep)) return;   // 物語の続きが残っているうちは、先にそれ
        countStep('district_clear');
        const k = load<number[]>(`duel:cleared:v1:${pack.id}`, []).length;
        const endSc = !JN && k >= 1 && k <= 4 ? extScene(k, 'end') : null;
        if (endSc) { storyAfter.current = () => setClearCh(gl.ch); setStoryQ([endSc]); } else setClearCh(gl.ch);
    }, [pack, pool, prog, game, storyQ.length, view, clearCh, frayQ]);   // eslint-disable-line react-hooks/exhaustive-deps
    // 端末を休ませる: しばらく触っていないあいだ、回りっぱなしの演出を止める。スマホは6秒、PC は25秒。触る・押す・盤面が動く・場面が替わる、のどれかで戻る
    const wakeRef = useRef<() => void>(() => { /* まだ */ });
    useEffect(() => {
        let t = 0;
        const wake = () => { document.body.classList.remove('duel-rest'); window.clearTimeout(t); t = window.setTimeout(() => document.body.classList.add('duel-rest'), COARSE ? 6000 : 25000); };
        wakeRef.current = wake;
        wake();
        const ev = ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const;
        ev.forEach(e => window.addEventListener(e, wake, { passive: true, capture: true }));
        return () => { window.clearTimeout(t); document.body.classList.remove('duel-rest'); ev.forEach(e => window.removeEventListener(e, wake, { capture: true } as EventListenerOptions)); };
    }, []);
    useEffect(() => { wakeRef.current(); }, [game, view, storyQ.length, frayQ, clearCh]);
    // 開いた日を数える(続けた日数ではない)。2日目に来た人を数える
    useEffect(() => { if (!pack || DEEP) return; countStep('open'); if (visitDays(pack.id) >= 2) countStep('day2'); }, [pack]);   // eslint-disable-line react-hooks/exhaustive-deps
    /** いま出ている会話の場面を閉じる。次があれば次へ、無ければ続き(対戦など)へ */
    const closeStory = () => {
        const cur = storyQ[0];
        if (cur) { save(STORY_SEEN_KEY, [...new Set([...load<string[]>(STORY_SEEN_KEY, []), cur.id])]); countStep('story_' + cur.id); }
        const rest = storyQ.slice(1);
        setStoryQ(rest);
        if (!rest.length) { const f = storyAfter.current; storyAfter.current = null; f?.(); }
    };
    const storyGoal = goalOf(poolRef.current || [], prog);
    const storyScene = storyQ[0] && GOAL_LINES[storyQ[0].id] && !DEEP ? { ...storyQ[0], lines: storyQ[0].lines.map((l, i) => GOAL_LINES[storyQ[0].id].includes(i) ? { ...l, ja: l.ja.replace('990', String(storyGoal.G)), en: (l.en || '').replace('990', String(storyGoal.G)) } : l) } : storyQ[0];
    const storyEl = storyScene ? <StoryScene key={storyScene.id} scene={storyScene} cast={STORY_CAST} lang={lang} onDone={closeStory} sound={sound} n={(storyScene as unknown as { when?: string }).when === 'milestone' ? (poolRef.current || []).filter(c => inHall(prog, c.id)).length : storyGoal.g} /> : null;
    /** 仕分け: まだ触っていない札を20枚、次々に見せる。知っていて意味を当てた言葉は、その場で糸になる。知らない言葉はデッキの候補に回る */
    const openSort = () => {
        setSortDone(null); setSortCards([]);
        const ep0 = STORY_SCENES.find(sc => sc.id === 'ep0');
        if (ep0 && !DEEP && !load<string[]>(STORY_SEEN_KEY, []).includes('ep0')) { storyAfter.current = () => setView('test'); setStoryQ([ep0]); } else setView('test');
    };
    /** 試練のあと: 迎えると決めた言葉をデッキに入れ、残りの空きを埋める */
    const settleDeck = () => {
        if (!pool) return;
        const chosen = invite;
        updateProg(pr => { const n = { ...pr, deck: [...pr.deck.filter(id => !owned(pr, id)), ...chosen.filter(id => !owned(pr, id) && !pr.deck.includes(id))].slice(0, DECK_SIZE) }; return { ...n, deck: fillDeck(n, pool) }; });
        setInvite([]);
    };
    /** 確認テストに出す語: この対戦で出た語のうち、まだ殿堂に入っていないものから5つまで */
    const checkCards = (): CardSpec[] => [...seen.current.values()].filter(c => !inHall(prog, c.id)).slice(0, 5);
    /** 対戦を始める。boss に章の番号を渡すとボス戦(相手のリーダーの体力が多く、その章の舞台で戦う) */
    useEffect(() => {
        if (!pack || DEEP) return;
        try {
            const q = new URLSearchParams(window.location.search);
            if (q.get('from') !== 'quest') return;
            const wild = q.get('wild') || '';
            // 旅の画面が、相棒と野生の顔と名前を置いていく(図鑑151体は旅の側が持つ)
            const f = JSON.parse(localStorage.getItem('duel:quest:fight:v1') || 'null') as { me?: { art: string; label: string }; foe?: { art: string; label: string; key: string }; hp?: number; lv?: number; meHp?: number; kind?: string; shiny?: boolean; flv?: number } | null;
            window.history.replaceState(null, '', window.location.pathname);
            if (!f?.me?.art || !f.foe?.art || f.foe.key !== wild) return;
            RULES.noSick = true; RULES.startEnergy = 2;   // 旅の対戦は速く: 出した番から殴れる、最初のエナジー2(台帳「続き12」)
            questRef.current = { me: f.me, foe: f.foe, pending: true, hp: f.hp, lv: f.lv, meHp: f.meHp, kind: f.kind, shiny: f.shiny, flv: f.flv };   // ジム・ライバル・団長は、旅の側が相手の体力と階(山札の強さ)を決めて渡す
            save(DEMO_SEEN_KEY, 1);
        } catch { /* 旅の記録が読めなければ、ふつうの町から */ }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        const qr = questRef.current;
        if (!qr || !qr.pending || !pack || !pool || !prog.placed || gameRef.current) return;
        qr.pending = false;
        // 初めての人は、本物の1戦の前に練習(光る所を押すだけ、1分)。終わりの画面から旅の1戦へ
        if (!load<number>(TUTOR_DONE_KEY, 0) && pool.length >= 12) { qr.tutor = true; setQuestTut(true); startTutor(); return; }
        rivalRef.current = null; epRef.current = null; dojoRef.current = null;
        begin(null, qr.lv || floorOf(prog));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pool, prog.placed]);
    const begin = (boss: number | null, floor: number | null = null) => {
        ladderRef.current = floor;
        if (!pool || pool.length < minPool) return;
        if (reading && !bank) return;
        seen.current = new Map(); setReview(false); setShownJa({});
        bossRef.current = boss; setQuiz(null); setVerdict(null); rivalWords.current = new Set();
        // 演出: ボスの階は「対決」の画面から。それ以外の塔の階は、クレイムがひとこと言う
        chainRef.current = 0; missRef.current = false; knowsRef.current = 0;
        const last = epRef.current === 14;
        // 対戦の頭に、相手が登場する(毎回)。最後の話(編集長)だけ長い
        if (pack && !DEEP && rivalRef.current && !tutorRef.current) { setVs(last ? 4 : 0); playSfx('strike'); window.setTimeout(() => setVs(null), last ? 3400 : 2300); }
        if (pack && floor && STORY_BANTER.length && !DEEP && !epRef.current && !JN) {
            const own = STORY_BANTER.findIndex(x => x.w === rivalRef.current);   // 相手本人のひとことがあれば、それ
            const n = own >= 0 ? own : (floor * 7) % STORY_BANTER.length;
            window.setTimeout(() => setBanter(n), 2700);
            window.setTimeout(() => setBanter(null), 8200);
        }
        forcedArena.current = boss !== null ? CHAPTERS[boss].arena : null;
        const seed = Math.floor(Math.random() * 1e9);
        let { mine: deck, rival } = dealDecks(seed, boss, floor);
        if (worldDeck.current) {
            deck = worldDeck.current;
            const ids = new Set(deck.map(c => c.id));
            rival = autoDeck(shuffle(pool.filter(c => !ids.has(c.id)), makeRng(seed)).slice(0, 70));
        }
        let g = newGame(deck, rival, seed);
        if (pack && !DEEP && !tutorRef.current) g = { ...g, surge: { pts: [2 + (takeBonus(pack.id) ? 1 : 0), 2], turn: [0, 0] } };
        if (reading && bank) {
            // 読解モード: この対戦で相手が置く文書を、先に8枚決めておく(足りなくなることはまず無い)
            picker.current = makePicker(bank);
            const sets = picker.current.p7Queue(8);
            docSets.current = new Map(sets.map(s => [s.k, s]));
            g = withReading(g, sets.map(s => ({ key: s.k, total: s.q.length })));
            readLog.current = []; setReport(false); setRite(null);
        }
        // 相手の体力は、階(Lv)で増やさない。2026-12-01 本人「ドラゴンのHPが高すぎ。一試合がなるべく短く終わるようにしないと飽きる」(Lv 81 で 36 あった)。
        // 上の階の手ごわさは、相手の山札と打ち方で出す。ボスだけ少し多い
        if (boss !== null) g.sides[1].hp = START_HP + 3;
        if (questRef.current?.hp) g.sides[1].hp = questRef.current.hp;
        if (questRef.current?.meHp) g.sides[0].hp = questRef.current.meHp;   // 相棒のLvと属性の相性で、こちらの体力が増える
        const fxp = new URLSearchParams(window.location.search).get('fx');   // 結果の画面を見るための入口(?fx=victory / ?fx=defeat)
        if (fxp === 'victory' || fxp === 'defeat') { g.winner = fxp === 'victory' ? 0 : 1; g.sides[fxp === 'victory' ? 1 : 0].hp = 0; g.turn = 17; }
        gameRef.current = g;
        busy.current = false;
        setSel(null); setPops([]); setGhosts([]); setBursts([]);
        if (gameRef.current !== g && game) newStage();   // 続けてもう1戦のときも、舞台と曲を替える
        setGame(g);
        sfx('turn');
        showBanner('YOUR TURN');
    };

    const center = (selector: string) => {
        const r = document.querySelector(selector)?.getBoundingClientRect();
        const z = zoomRef.current;   // 盤面を縮めているときは、画面上の位置を盤面の中の位置に直す
        return r ? { x: (r.left + r.width / 2) / z, y: (r.top + r.height / 2) / z, w: r.width / z } : null;
    };

    /** 行動を1つ、演出つきで当てる(自分の手も相手の手もここを通る) */
    const perform = useCallback(async (a: Action, remote = false) => {
        const g = gameRef.current;
        if (!g || busy.current || g.winner !== null) return;
        if (canRead5(g) && a.type !== 'read5') return;   // 読解モード: ターンの頭の Part 5 を答えるまでは、ほかの手を受け付けない
        let next = apply(g, a);
        if (next === g) return;
        const tu = tutorRef.current;
        if (tu) {
            if (!tu.expect || !sameAct(tu.expect, a)) { setNudge(n => n + 1); return; }   // 案内とちがう行動は受け付けない
            tu.pending = true;
        }
        if (netRef.current) {
            if (!remote && g.active !== 0) return;          // 通信対戦で、相手の番に自分が動かすことはない
            const n = applied.current++;
            if (!remote) {
                fetch('/duel-net/room', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'act', code: netRef.current.code, n, action: a }) })
                    .then(r => { if (!r.ok) setNet(x => x && { ...x, status: 'error', msg: 'Lost sync with the other player. Start a new room.' }); })
                    .catch(() => setNet(x => x && { ...x, status: 'error', msg: 'Connection problem.' }));
            }
        }
        busy.current = true;
        const tok = demoToken.current;
        setSel(null);
        setAim(null);
        setHandSel(null);
        setInspect(null);
        const p = g.active, q = (1 - p) as 0 | 1;

        if (a.type === 'play') {
            const spec = g.sides[p].hand[a.idx];
            const id = fxId.current++;
            sfx('play');
            if (spec.word) {
                seen.current.set(spec.id, spec);
                if (p === 1 && !tutorRef.current) rivalWords.current.add(spec.id);
                updateProg(pr => ({ ...pr, words: { ...pr.words, [spec.id]: { ...(pr.words[spec.id] || { ok: [], miss: 0 }), seen: (pr.words[spec.id]?.seen || 0) + 1 } } }));
            }
            if (soundRef.current) speakLine(spec.text, spec.id);
            const hold = Math.min(2600, 1100 + spec.text.split(' ').length * 95);
            // 本人(2026-11-29)「相手がカードを出すたびに、知ってるか知らないかを選択すれば、自動的に殿堂入りできる。そしたら敵は二度と出さない。雑魚(簡単な英語)はクリックで一撃で倒す」。
            // 表(単語パック): 毎回たずねる。知ってる → その札は一撃で倒れて、その場で殿堂に入る(糸が1本)。知らない → 意味を見せて、札は場に残る。
            // 裏版: 前のまま、定義の4択(相手の番に1回)。
            const know = p === 1 && !!spec.word && !DEEP && !tutorRef.current && !netRef.current && !!poolRef.current;
            const canParry = !know && p === 1 && !!spec.word && !tutorRef.current && !netRef.current && !!poolRef.current && (poolRef.current.length >= 12) && parryTurn.current !== g.turn;
            if (canParry) parryTurn.current = g.turn;
            setReveal({ id, spec: know ? { ...spec, ja: '？？？', lineJa: '' } : spec, side: p, ms: (know ? 60000 : canParry ? 8400 : hold) + 300 });
            if (know) {
                const got = await new Promise<boolean>(res => {
                    const tm = window.setTimeout(() => res(false), 45000);
                    parryRes.current = ok => { window.clearTimeout(tm); res(ok); };
                    setParry({ id, spec, choices: [] });
                });
                parryRes.current = null;
                // 本人(2026-12-07)の通し遊びで、「知ってる」を押し続けるだけで無傷で勝てた。続けて押した2回目からと、ときどき、意味を3択で確かめる。外すと札は残る
                let got2 = got;
                if (got && !demoOn.current && (chainRef.current >= 1 || Math.random() < 0.4)) {
                    const ch = [...choicesFor(spec, poolRef.current!).filter(x => x !== spec.ja).slice(0, 2), spec.ja as string].sort(() => Math.random() - 0.5);
                    got2 = await new Promise<boolean>(res => {
                        const tm = window.setTimeout(() => res(false), 15000);
                        parryRes.current = ok => { window.clearTimeout(tm); res(ok); };
                        setParry({ id, spec, choices: ch, check: true });
                    });
                    parryRes.current = null;
                    if (!got2) updateProg(pr => ({ ...pr, words: { ...pr.words, [spec.id]: { ...(pr.words[spec.id] || { ok: [], seen: 1 }), miss: (pr.words[spec.id]?.miss || 0) + 1 } } }));
                }
                setReveal({ id, spec, side: p, ms: 4000 });
                setParry(x => x && { ...x, done: got2, ...(got && !got2 ? { lied: true } : {}) });
                if (got2) {
                    if (spec.spell) next = apply(g, { ...a, fizzle: true });   // 知っている呪文は、打ち消される(何も起きない)
                    else {
                        const f = next.sides[1].field;
                        const k = f.findIndex(u => u.card.id === spec.id);
                        if (k >= 0) f.splice(k, 1);   // 知っている言葉は、一撃で倒れる
                    }
                    // かわりの言葉を、相手に1枚返す(同じ強さの枠に、まだ糸になっていない・この対戦でまだ出ていない言葉)
                    {
                        const rs = next.sides[1], inPlay = new Set<string>([...next.sides[0].deck, ...next.sides[0].hand, ...next.sides[0].field.map(u => u.card), ...rs.deck, ...rs.hand, ...rs.field.map(u => u.card), ...rs.grave, ...next.sides[0].grave].map(c => c.id));
                        const cand = (poolRef.current || []).filter(c => c.id !== spec.id && !inPlay.has(c.id) && !seen.current.has(c.id) && !owned(prog, c.id));
                        const near = cand.filter(c => c.band === spec.band);
                        const from = near.length ? near : cand;
                        if (from.length) {
                            const nw = from[Math.floor(Math.random() * from.length)];
                            const card: CardSpec = { ...nw, cost: spec.cost, atk: spec.atk, hp: spec.hp, ability: spec.ability };
                            if (knowTurn.current.turn !== next.turn) knowTurn.current = { turn: next.turn, n: 0 };
                            knowTurn.current.n += 1;
                            if (knowTurn.current.n <= 2 && rs.hand.length < 8) { rs.hand.push(card); rs.energy = Math.min(rs.energyMax, rs.energy + spec.cost); }
                            else rs.deck.push(card);
                            preArt([card]);
                        }
                    }
                    updateProg(pr => ({ ...pr, words: { ...pr.words, [spec.id]: { seen: (pr.words[spec.id]?.seen || 0) + 1, ok: ['k1', 'k2', 'k3'], miss: pr.words[spec.id]?.miss || 0 } } }));
                    sfx('strike'); sfx('win');
                    chainRef.current += 1; knowsRef.current += 1; if (pack && !demoOn.current) missionAdd(pack.id, 'know');
                    setSlash({ word: spec.word || '', chain: chainRef.current, k: Date.now() });
                    window.setTimeout(() => setSlash(null), 1300);
                    await sleep(spec.after ? 2400 : 1300);
                } else { chainRef.current = 0; missRef.current = true; sfx('end'); await sleep(1900); }
                setParry(null);
            } else if (canParry) {
                const all = choicesFor(spec, poolRef.current!);
                const got = await new Promise<boolean>(res => {
                    const tm = window.setTimeout(() => res(false), 8000);
                    parryRes.current = ok => { window.clearTimeout(tm); res(ok); };
                    setParry({ id, spec, choices: all });
                });
                parryRes.current = null;
                setParry(x => x && { ...x, done: got });
                if (got) {
                    const u = next.sides[1].field[next.sides[1].field.length - 1];
                    if (u && u.card.id === spec.id) u.atk = Math.max(0, u.atk - 1);
                    sfx('ward');
                } else sfx('end');
                await sleep(900);
                setParry(null);
            } else await sleep(hold);
            setTimeout(() => setReveal(r => r && r.id === id ? null : r), 300);
            if (spec.spell) sfx(spec.spell === 'MEND' ? 'heal' : spec.spell === 'DRAW' ? 'draw' : spec.spell === 'RALLY' ? 'ward' : 'strike');
            else if (spec.ability === 'STRIKE') sfx('strike'); else if (spec.ability === 'WARD') sfx('ward'); else if (spec.ability === 'INSIGHT') sfx('draw'); else if (spec.ability === 'RUSH') sfx('swing');
        }
        if (a.type === 'attack') {
            const from = center(`[data-u="${a.a}"]`);
            const to = center(a.t === null ? `[data-leader="${q}"]` : `[data-u="${a.t}"]`);
            if (from && to) {
                sfx('swing');
                const attacker = g.sides[p].field.find(u => u.uid === a.a);
                if (attacker && soundRef.current) speakWord(attacker.card);
                setLunge({ uid: a.a, dx: (to.x - from.x) * 0.82, dy: (to.y - from.y) * 0.82 });
                await sleep(210);
                const id = fxId.current++;
                setBursts(b => [...b, { id, x: to.x, y: to.y, color: '#FDE68A' }]);
                setTimeout(() => setBursts(b => b.filter(x => x.id !== id)), 600);
                sfx(a.t === null ? 'face' : 'hit');
                const struck = a.t === null ? undefined : g.sides[q].field.find(u => u.uid === a.t);
                if (struck && soundRef.current) speakWord(struck.card, 700);
            }
        }

        // 読解モードの演出: エナジーが増える / 進化の光 / 文書の封が外れる・砕けて跳ね返る・爆発する / 相手が文書を置く
        const newPops: Pop[] = [], newGhosts: Ghost[] = [], newHits: string[] = [];
        if (g.reading && next.reading) {
            const burst = (x: number, y: number, color: string) => { const id = fxId.current++; setBursts(b => [...b, { id, x, y, color }]); setTimeout(() => setBursts(b => b.filter(z => z.id !== id)), 600); };
            const beam = (x1: number, y1: number, x2: number, y2: number, color: string) => { const id = fxId.current++; setBeams(b => [...b, { id, x1, y1, x2, y2, color }]); setTimeout(() => setBeams(b => b.filter(z => z.id !== id)), 900); };
            if (a.type === 'read5') {
                const at = center('[data-act="end"]');
                const gain = next.sides[p].energy - g.sides[p].energy;
                if (at) newPops.push({ id: fxId.current++, x: at.x, y: at.y - 40, text: gain ? `+${gain}` : '+0', color: gain ? '#10B981' : '#A8A29E' });
                if (at && gain) burst(at.x, at.y, '#6EE7B7');
                sfx(gain ? 'draw' : 'end');
            }
            if (a.type === 'evolve') {
                const at = center(`[data-u="${a.uid}"]`);
                if (at) {
                    if (a.ok) { burst(at.x, at.y, '#FDE68A'); beam(at.x, at.y + 600, at.x, at.y, '#FDE68A'); newPops.push({ id: fxId.current++, x: at.x, y: at.y - 30, text: '+2/+2', color: '#D4AF37' }); sfx('ward'); }
                    else { newPops.push({ id: fxId.current++, x: at.x, y: at.y, text: 'MISS', color: '#A8A29E' }); sfx('end'); }
                }
                if (p === 1 && a.ok) showDocToast(BT[LANG].evoRival);
                await sleep(a.ok ? 520 : 300);
            }
            // 文書: 前にあって後に無いものは、砕けたか爆発した
            const before = g.reading.docs, after = next.reading.docs;
            for (const d of before) {
                const at = center(`[data-doc="${d.uid}"]`);
                const now = after.find(x => x.uid === d.uid);
                if (!at) continue;
                if (now && now.hit > d.hit) { burst(at.x, at.y, '#FDE68A'); sfx('select'); }
                if (now && now.count < d.count && a.type === 'readDoc') sfx('hit');
                if (!now) {
                    const exploded = next.sides[0].hp < g.sides[0].hp;
                    const to = center(`[data-leader="${exploded ? 0 : 1}"]`);
                    burst(at.x, at.y, exploded ? '#FB7185' : '#FDE68A');
                    if (to && (exploded || next.sides[1].hp < g.sides[1].hp)) { beam(at.x, at.y, to.x, to.y, exploded ? '#F43F5E' : '#FDE68A'); setTimeout(() => burst(to.x, to.y, exploded ? '#FB7185' : '#FDE68A'), 260); }
                    sfx(exploded ? 'face' : 'strike');
                    if (exploded) showDocToast(BT[LANG].docBoom);
                    else if (next.sides[1].hp < g.sides[1].hp) showDocToast(BT[LANG].docClear(g.sides[1].hp - next.sides[1].hp));
                }
            }
            const placed = after.find(d => !before.some(x => x.uid === d.uid));
            if (placed) { const set = docSets.current.get(placed.key); showDocToast(`${BT[LANG].docPlaced} · ${(set?.type || 'letter').toUpperCase()} · ${BT[LANG].docQs(placed.total)}`); setTimeout(() => sfx('play'), 400); }
        }

        // 前と後を比べて、数字・破壊・揺れを出す
        for (const s of [0, 1] as const) {
            for (const u of g.sides[s].field) {
                const after = next.sides[s].field.find(x => x.uid === u.uid);
                const lost = u.hp - (after ? after.hp : Math.min(0, u.hp));
                const at = center(`[data-u="${u.uid}"]`);
                if (!at) continue;
                if (after && after.hp < u.hp) { newPops.push({ id: fxId.current++, x: at.x, y: at.y, text: `-${u.hp - after.hp}`, color: '#EF4444' }); newHits.push(`u${u.uid}`); }
                if (!after) {
                    newPops.push({ id: fxId.current++, x: at.x, y: at.y, text: lost > 0 ? `-${lost}` : 'KO', color: '#EF4444' });
                    newGhosts.push({ id: fxId.current++, x: at.x, y: at.y, w: at.w, spec: u.card });
                }
            }
            const d = next.sides[s].hp - g.sides[s].hp;
            const at = center(`[data-leader="${s}"]`);
            if (d !== 0 && at) {
                newPops.push({ id: fxId.current++, x: at.x, y: at.y, text: d > 0 ? `+${d}` : `${d}`, color: d > 0 ? '#10B981' : '#EF4444' });
                if (d < 0) newHits.push(`L${s}`); else sfx('heal');
            }
        }
        if (newHits.some(h => h.startsWith('L'))) { setQuake(true); setTimeout(() => setQuake(false), 380); }
        if (newGhosts.length) setTimeout(() => sfx('die'), 120);

        if (demoToken.current !== tok) { busy.current = false; setLunge(null); return; }   // 途中でデモを止めた
        setLunge(null);
        gameRef.current = next;
        setGame(next);
        setPops(x => [...x, ...newPops]);
        setGhosts(x => [...x, ...newGhosts]);
        setHits(newHits);
        const ids = [...newPops, ...newGhosts].map(x => x.id);
        setTimeout(() => { setPops(x => x.filter(y => !ids.includes(y.id))); setGhosts(x => x.filter(y => !ids.includes(y.id))); setHits([]); }, 900);

        if (next.winner !== null) {
            await sleep(500);
            sfx(next.winner === 0 ? 'win' : 'lose');
            if (next.reading) { saveReadLog(readLog.current, next.winner === 0); setRite(null); }
            if (questRef.current) { try { localStorage.setItem('duel:quest:caught:v1', JSON.stringify({ key: questRef.current.foe.key, win: next.winner === 0, at: Date.now() })); } catch { /* 返せなくても対戦は終わる */ } }
            updateProg(pr => ({ ...pr, matches: (pr.matches || 0) + 1 }));
            if (next.winner === 0 && ladderRef.current) { const f = ladderRef.current; updateProg(pr => floorOf(pr) === f ? { ...pr, floor: Math.min(100, f + 1) } : pr);
                const e = epRef.current; const seenS = new Set(load<string[]>(STORY_SEEN_KEY, [])); const q = e && !DEEP ? STORY_SCENES.filter(sc => sc.id === `ep${e}-after` && !seenS.has(sc.id)) : []; if (q.length) window.setTimeout(() => { storyAfter.current = null; setStoryQ(q); }, 2800); }   // ボスに勝ったあとの会話   // 勝ったら、塔を1つのぼる
            if (rivalWords.current.size) {
                // 戦利品: 相手が使った、まだ手にしていない言葉。次にデッキへ入る
                const got = [...rivalWords.current];
                updateProg(pr => ({ ...pr, loot: [...got.filter(id => !owned(pr, id) && !pr.deck.includes(id)), ...(pr.loot || []).filter(id => !got.includes(id))].slice(0, 40) }));
            }
            if (next.winner === 0 && bossRef.current !== null) { const ch = bossRef.current; updateProg(pr => pr.bosses.includes(ch) ? pr : { ...pr, bosses: [...pr.bosses, ch] }); }
            if (pack && !demoOn.current) { countStep(next.winner === 0 ? 'win' : 'lose'); noteMatch(pack.id, next.winner === 0); if (next.winner === 0) missionAdd(pack.id, 'win'); }
            setRecord(r => { const n = { win: r.win + (next.winner === 0 ? 1 : 0), lose: r.lose + (next.winner === 1 ? 1 : 0) }; save(RECORD_KEY, n); return n; });
        } else if (a.type === 'end') {
            sfx(next.active === 0 ? 'turn' : 'end');
            showBanner(next.active === 0 ? 'YOUR TURN' : 'RIVAL TURN');
            await sleep(250);
        } else {
            await sleep(a.type === 'attack' ? 460 : 420);
        }
        busy.current = false;
        setTick(t => t + 1);
        const tu2 = tutorRef.current;
        if (tu2?.pending) { tu2.pending = false; tu2.onMatched?.(); }   // チュートリアル: 台本どおりの行動が終わった
    }, []);

    /** チュートリアルを始める(決まった山で、案内のとおりに自分で押していく) */
    const startTutor = () => {
        if (!pool || pool.length < 12) return;
        demoToken.current++;
        demoOn.current = true;                       // 相手の手は台本が動かす
        const g0 = tutorGame(pool);
        gameRef.current = g0;
        busy.current = false;
        bossRef.current = null; forcedArena.current = 0;
        seen.current = new Map(); setQuiz(null); setVerdict(null); setReview(false);
        setSel(null); setPops([]); setGhosts([]); setBursts([]); setDemo(null); setPtr(null);
        tutorRef.current = { expect: null, pending: false, onMatched: null };
        setTutor({ i: 0, ready: true });
        setGame(g0);
        save(DEMO_SEEN_KEY, 1);
    };
    const stopTutor = () => {
        save(TUTOR_DONE_KEY, 1); countStep('tutor_done');
        tutorRef.current = null;
        demoOn.current = false;
        setTutor(null); setSpot(null); setSel(null); setAim(null); setInspect(null);
        busy.current = false;
        gameRef.current = null;
        setGame(null);
    };
    /** 練習を終える(飛ばす)。旅から来た人は、そのまま旅の1戦へ */
    const endTutor = () => { const qr = questRef.current; stopTutor(); if (!qr?.tutor) return; qr.tutor = false; setTimeout(() => { rivalRef.current = null; epRef.current = null; begin(null, qr.lv || floorOf(prog)); }, 80); };
    const tutorNext = () => setTutor(t => t && t.ready && t.i + 1 < steps.length ? { i: t.i + 1, ready: false } : t);
    // 1つの段に入ったとき: 何を待つかを決める。相手の手は、少し間を置いてから台本が打つ
    const tutorI = tutor ? tutor.i : -1;
    useEffect(() => {
        const tu = tutorRef.current, st = steps[tutorI];
        if (!tu || !st) return;
        tu.pending = false;
        if (st.kind === 'do') {
            tu.expect = st.act!;
            tu.onMatched = () => setTutor(t => t && t.i + 1 < steps.length ? { i: t.i + 1, ready: false } : t);
            return;
        }
        tu.expect = null; tu.onMatched = null;
        if (st.kind === 'rival') {
            const id = setTimeout(() => {
                const cur = tutorRef.current;
                if (!cur) return;
                cur.expect = st.act!;
                cur.onMatched = () => { cur.expect = null; setTutor(t => t && { ...t, ready: true }); };
                perform(st.act!);
            }, 1200);
            return () => clearTimeout(id);
        }
        setTutor(t => t && !t.ready ? { ...t, ready: true } : t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tutorI]);
    // 対戦が閉じられたら(やめる を押した、など)、チュートリアルも閉じる
    const gameOn = !!game;
    useEffect(() => { if (!gameOn && tutorRef.current) { tutorRef.current = null; demoOn.current = false; setTutor(null); setSpot(null); } }, [gameOn]);

    const stopDemo = () => {
        demoToken.current++;
        demoOn.current = false;
        setDemo(null); setPtr(null); setAim(null); setSel(null);
        save(DEMO_SEEN_KEY, 1);
        busy.current = false;
        gameRef.current = null;
        setGame(null);
    };

    /** デモを最初から流す。途中で stopDemo されたら、次の一手の前でやめる */
    const stopTrailer = () => {
        if (!demoOn.current && !trailerOn) return;
        demoToken.current++;
        PACE = PACE_PLAY;
        parryRes.current?.(false);
        demoOn.current = false; busy.current = false;
        setPtr(null); setAim(null); setSel(null); setAwakenQ(null); setParry(null); setSlash(null);
        gameRef.current = null; setGame(null);
        const snap = trailerSnap.current; trailerSnap.current = null;
        if (snap) { updateProg(() => snap.prog); setRecord(snap.record); save(RECORD_KEY, snap.record); }   // 見せただけ。糸も戦績も、元に戻す
        setTrailerOn(false); setTrailerDone(true);
        countStep('trailer_done');
    };
    const runTrailer = async () => {
        if (!pool || pool.length < 40 || gameRef.current) { setTrailerDone(true); return; }
        const token = ++demoToken.current;
        const alive = () => demoToken.current === token;
        trailerSnap.current = { prog, record };
        PACE = 0.55;
        demoOn.current = true; busy.current = false;
        const g0 = trailerGame(pool);
        preArt([...g0.sides[0].field.map(u => u.card), ...g0.sides[1].field.map(u => u.card), ...g0.sides[0].hand, ...g0.sides[1].hand]);
        gameRef.current = g0;
        setSel(null); setPops([]); setGhosts([]); setBursts([]);
        setTrailerOn(true); setGame(g0);
        countStep('trailer');
        const point = async (sel: string, ms = 600) => { setPtr(center(sel)); await sleep(ms); };
        // 相手が札を出す → 「知ってる」で一撃(2回つづけて)
        const rivalPlayKnown = async () => {
            const done = perform({ type: 'play', idx: 0 });
            for (let i = 0; i < 40 && alive() && !parryRes.current; i++) await sleep(100);
            await sleep(900);
            if (!alive()) return;
            await point('[data-parry-choice="right"]', 450);
            parryRes.current?.(true);
            setPtr(null);
            await done;
        };
        const myAttack = async (a: number, t: number | null) => {
            await point(`[data-u="${a}"]`, 450);
            setSel(a);
            const to = center(t === null ? '[data-leader="1"]' : `[data-u="${t}"]`);
            setAim(to); setPtr(to);
            await sleep(520);
            await perform({ type: 'attack', a, t });
            setPtr(null); setAim(null); setSel(null);
        };
        try {
            await sleep(1300);
            if (!alive()) return; await rivalPlayKnown();
            if (!alive()) return; await sleep(250); await rivalPlayKnown();
            if (!alive()) return; await sleep(350);
            await perform({ type: 'attack', a: 4, t: null });          // 殴られて、体力が2に
            if (!alive()) return; await sleep(900);
            await perform({ type: 'end' });
            if (!alive()) return; await sleep(1500);
            await point('[data-hand="0"]', 600);
            await perform({ type: 'play', idx: 0 });                   // 速攻の札
            setPtr(null);
            if (!alive()) return; await sleep(700);
            const mine = gameRef.current?.sides[0].field || [];
            const nu = mine[mine.length - 1];
            if (nu) {
                await point(`[data-evolve="${nu.uid}"]`, 650);
                setPtr(null);
                openAwaken(nu.uid);                                    // 覚醒(正しい答えが自動で選ばれる)
                await sleep(3400 / PACE);                              // 覚醒の画面は、縮めない(1.5秒で答えが選ばれて、光る)
                if (!alive()) return;
                await myAttack(nu.uid, 3);                             // 守護を倒す
                if (!alive()) return; await sleep(1100);               // 「とどめを刺せる」
            }
            await myAttack(1, null);
            if (!alive()) return; await sleep(350);
            await myAttack(2, null);                                   // 勝ち
            if (!alive()) return; await sleep(2600);
        } catch { /* 途中で崩れても、物語へ進む */ }
        if (alive()) stopTrailer();
    };
    const runDemo = async () => {
        if (!pool || pool.length < 12) return;
        const token = ++demoToken.current;
        demoOn.current = true;
        const g0 = demoGame(pool);
        gameRef.current = g0;
        busy.current = false;
        setSel(null); setPops([]); setGhosts([]); setBursts([]);
        setGame(g0);
        const alive = () => demoToken.current === token;
        for (let i = 0; i < DEMO_STEPS.length; i++) {
            if (!alive()) return;
            const st = DEMO_STEPS[i];
            setDemo({ cap: st.cap, n: i + 1, total: DEMO_STEPS.length });
            await sleep(st.read ?? 2600);
            if (!alive()) return;
            const a = st.act;
            if (!a) continue;
            const g = gameRef.current;
            if (!g) return;
            if (g.active === 0) {
                // 自分の手は、カーソルが押す所まで動いてから当てる
                if (a.type === 'play') { setPtr(center(`[data-hand="${a.idx}"]`)); await sleep(750); }
                if (a.type === 'end') { setPtr(center('[data-act="end"]')); await sleep(750); }
                if (a.type === 'attack') {
                    setPtr(center(`[data-u="${a.a}"]`));
                    await sleep(650);
                    setSel(a.a);
                    const to = center(a.t === null ? '[data-leader="1"]' : `[data-u="${a.t}"]`);
                    setAim(to); setPtr(to);
                    await sleep(800);
                }
                if (!alive()) return;
            }
            await perform(a);
            setPtr(null);
            await sleep(500);
        }
        if (alive()) stopDemo();
    };

    // チュートリアル: いまの段で押す場所を測って、そこだけ照らす(動きが落ち着いたあとにもう一度測る)
    const inspectOn = !!inspect;
    useEffect(() => {
        const st = tutor ? steps[tutor.i] : null;
        if (!st) { setSpot(null); return; }
        const a = st.act;
        const sels = st.kind === 'say' ? (st.spot ? [st.spot] : [])
            : st.kind !== 'do' || !a ? []
                : a.type === 'play' ? [inspectOn ? '[data-act="inspect-play"]' : `[data-hand="${a.idx}"]`]
                    : a.type === 'end' ? ['[data-act="end"]']
                        : a.type === 'attack' ? [sel === a.a ? (a.t === null ? '[data-leader="1"]' : `[data-u="${a.t}"]`) : `[data-u="${a.a}"]`] : [];
        const calc = () => {
            const z = zoomRef.current;
            const rs = sels.flatMap(q => [...document.querySelectorAll(q)]).map(e => e.getBoundingClientRect()).filter(r => r.width > 0);
            if (!rs.length) { setSpot(null); return; }
            const x0 = Math.min(...rs.map(r => r.left)), y0 = Math.min(...rs.map(r => r.top)), x1 = Math.max(...rs.map(r => r.right)), y1 = Math.max(...rs.map(r => r.bottom));
            const n = { x: x0 / z, y: y0 / z, w: (x1 - x0) / z, h: (y1 - y0) / z };
            setSpot(o => o && Math.abs(o.x - n.x) < 1 && Math.abs(o.y - n.y) < 1 && Math.abs(o.w - n.w) < 1 && Math.abs(o.h - n.h) < 1 ? o : n);   // 変わっていなければ描き直さない
        };
        const t1 = setTimeout(calc, 60), t2 = setInterval(calc, 450);   // カードが動いている途中で測ることがあるので、測り直し続ける
        return () => { clearTimeout(t1); clearInterval(t2); };
    }, [tutor, steps, game, tick, sel, inspectOn, scr.w, scr.h]);

    // 初めて開いたときは、山が読めたらデモを流す
    useEffect(() => {
        if (!pool || pool.length < 12 || game || demoOn.current || guestRoom) return;
        if (pack && new URLSearchParams(window.location.search).get('from') === 'world') {
            // 中庭(3D)から戻ってきた: 取り戻した言葉を最初のデッキに入れて、遊び方へ
            const found = load<string[]>('duel:world:found:v1', []);
            if (found.length) {
                updateProg(pr => { const n = { ...pr, deck: [...found.filter(id => !owned(pr, id)), ...pr.deck.filter(id => !found.includes(id))].slice(0, DECK_SIZE) }; return { ...n, deck: fillDeck(n, pool) }; });
                save('duel:world:found:v1', []);
            }
            window.history.replaceState(null, '', window.location.pathname);
            if (!load<number>(DEMO_SEEN_KEY, 0)) { save(DEMO_SEEN_KEY, 1); startTutor(); }
            return;
        }
        if (load<number>(DEMO_SEEN_KEY, 0) || load<unknown>(ROOM_KEY, null)) return;
        if (pack) { setView('opening'); return; }   // 単語対戦: 物語の序 → 中庭(3D) → 遊び方 → 入門の儀
        save(DEMO_SEEN_KEY, 1);
        startTutor();   // 初めての人には、自分で押して覚えるチュートリアルから
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pool]);

    const leaveNet = () => { netRef.current = null; pending.current = null; applied.current = 0; setNet(null); save(ROOM_KEY, null); };

    const beginNet = (g: Game, code: string, role: 'host' | 'guest') => {
        netRef.current = { code, role };
        gameRef.current = g;
        busy.current = false;
        setSel(null); setPops([]); setGhosts([]); setBursts([]);
        setGame(g);
        setNet({ code, role, status: 'playing' });
        sfx('turn');
        showBanner(g.active === 0 ? 'YOUR TURN' : 'RIVAL TURN');
    };

    /** 部屋を作る(自分のデッキと、相手に渡すデッキを置く)。相手が入るのを待つ */
    // 中庭から来た: 山が読めたら、そのまま始める
    useEffect(() => {
        if (!fromWorld.current || !pool || pool.length < 40 || gameRef.current) return;
        fromWorld.current = false;
        start();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pool]);

    // open = だれでも入れる席(/battle)。最初の仕分けをしていない人でも座れる。相手は /duel-net/match が連れてくる
    const createPackRoom = async (open = false) => {
        if (!pack || !pool || (!open && !prog.placed) || DEEP) return;
        const seed = Math.floor(Math.random() * 1e9);
        const d0 = dealDecks(seed, null, floorOf(prog));
        const fair = (c: CardSpec) => { const sl = FRAME.find(x => x[0] === c.cost && x[3] === c.ability); return sl ? seat(c, sl) : c; };   // 相手の山札も、自分と同じ強さの枠に
        const deck = d0.mine.map(fair), guestDeck = d0.rival.map(fair);
        if (deck.length !== 20 || guestDeck.length !== 20) { setNet({ code: '', role: 'host', status: 'error', msg: LANG === 'ja' ? '札が20枚そろわなかった。' : 'Could not build two decks.' }); return; }
        try {
            const d = await (await fetch('/duel-net/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed, hostDeck: deck, guestDeck, open }) })).json();
            if (!d.success) throw new Error();
            countStep(open ? 'open_seat' : 'friend_room');
            pending.current = { seed, guestDeck };
            applied.current = 0;
            hostDeckRef.current = deck;
            save(ROOM_KEY, { code: d.code, seed, hostDeck: deck, guestDeck, at: Date.now() });
            setResume(null);
            setNet({ code: d.code, role: 'host', status: 'waiting' });
        } catch { setNet({ code: '', role: 'host', status: 'error', msg: LANG === 'ja' ? '部屋を作れなかった。少しおいて、もう一度。' : 'Could not create a room.' }); }
    };
    const createRoom = async () => {
        if (pack) { await createPackRoom(); return; }
        if (pack || !pool || pool.length < 40) return;
        const seed = Math.floor(Math.random() * 1e9);
        const { mine: deck, rival: guestDeck } = dealDecks(seed);
        try {
            const d = await (await fetch('/duel-net/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed, hostDeck: deck, guestDeck }) })).json();
            if (!d.success) throw new Error();
            pending.current = { seed, guestDeck };
            applied.current = 0;
            hostDeckRef.current = deck;
            save(ROOM_KEY, { code: d.code, seed, hostDeck: deck, guestDeck, at: Date.now() });
            setResume(null);
            setNet({ code: d.code, role: 'host', status: 'waiting' });
        } catch { setNet({ code: '', role: 'host', status: 'error', msg: 'Could not create a room.' }); }
    };

    // だれでも入れる席(/battle/seat): 札がそろったら席を作って待つ。待つあいだ、自分より先に待っていた人が見つかれば、そちらの席へ移る(2人が同時に待ち始めても会える)
    const seatMade = useRef(false);
    useEffect(() => {
        if (!openMatch || !pack || !pool || pool.length < 20 || seatMade.current || gameRef.current) return;
        seatMade.current = true;
        void createPackRoom(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openMatch, pool]);
    useEffect(() => {
        if (!openMatch || !net || net.role !== 'host' || net.status !== 'waiting' || !net.code) return;
        const code = net.code;
        const t = setInterval(async () => {
            try {
                const d = await (await fetch('/duel-net/match', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ before: code }) })).json();
                if (d.success && d.code && !gameRef.current) { clearInterval(t); save(ROOM_KEY, null); window.location.assign(`/english/duel/guest?room=${d.code}`); }
            } catch { /* 次の回でまた見る */ }
        }, 5000);
        const leave = () => { try { navigator.sendBeacon('/duel-net/match', new Blob([JSON.stringify({ op: 'close', code })], { type: 'application/json' })); } catch { /* 閉じるだけ */ } };
        window.addEventListener('pagehide', leave);
        return () => { clearInterval(t); window.removeEventListener('pagehide', leave); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openMatch, net?.code, net?.status, net?.role]);

    // 部屋を作った側が読み込み直したとき: 3時間以内の部屋が残っていれば、行動の列を当て直して続きに戻る
    useEffect(() => {
        if (guestRoom) return;
        const r = load<{ code: string; seed: number; hostDeck: CardSpec[]; guestDeck: CardSpec[]; at: number } | null>(ROOM_KEY, null);
        if (!r || Date.now() - r.at > 3 * 3600_000) return;
        // 勝手には戻らない。最初の画面に「対戦の続きに戻る」を出して、本人が押したら戻る
        // (終わらせずに閉じた部屋が残っていると、開くたびに最初の画面を飛ばして対戦が始まってしまっていた)
        fetch(`/duel-net/room?code=${r.code}`, { cache: 'no-store' }).then(x => x.json()).then(d => {
            if (!d.success || netRef.current || gameRef.current) return;
            let g: Game | null = null;
            if (d.joined) {
                g = newGame(r.hostDeck, r.guestDeck, r.seed);
                for (const a of d.actions as Action[]) g = apply(g, a);
                if (g.winner !== null) { save(ROOM_KEY, null); return; }
            }
            const resumed = g, count = d.joined ? (d.actions as Action[]).length : 0;
            setResume({
                code: r.code,
                go: () => {
                    setResume(null);
                    if (netRef.current || gameRef.current) return;
                    if (!resumed) { pending.current = { seed: r.seed, guestDeck: r.guestDeck }; hostDeckRef.current = r.hostDeck; applied.current = 0; setNet({ code: r.code, role: 'host', status: 'waiting' }); return; }
                    applied.current = count;
                    demoToken.current++; demoOn.current = false; setDemo(null);
                    beginNet(resumed, r.code, 'host');
                },
            });
        }).catch(() => { /* つながらなければ普通に始める */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 部屋を作った側: 相手が入るまで2秒おきに見る
    useEffect(() => {
        if (!net || net.role !== 'host' || net.status !== 'waiting') return;
        const t = setInterval(async () => {
            try {
                const d = await (await fetch(`/duel-net/room?code=${net.code}`, { cache: 'no-store' })).json();
                if (d.success && d.joined && pending.current) {
                    clearInterval(t);
                    beginNet(newGame(hostDeckRef.current || deck, pending.current.guestDeck, pending.current.seed), net.code, 'host');
                }
            } catch { /* 次の回でまた見る */ }
        }, 2000);
        return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [net?.code, net?.status, net?.role]);

    // 招待リンクで来た側: 部屋に入って、相手側から見た盤面で始める(途中から入り直しても、行動の列を当て直して追いつく)
    useEffect(() => {
        if (!guestRoom) return;
        const code = guestRoom.toUpperCase();
        setNet({ code, role: 'guest', status: 'waiting' });
        fetch('/duel-net/room', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'join', code }) })
            .then(r => r.json())
            .then(d => {
                if (!d.success) throw new Error();
                let g = flip(newGame(d.hostDeck as CardSpec[], d.guestDeck as CardSpec[], d.seed));
                for (const a of d.actions as Action[]) g = apply(g, a);
                applied.current = (d.actions as Action[]).length;
                beginNet(g, code, 'guest');
            })
            .catch(() => setNet({ code, role: 'guest', status: 'error', msg: 'This room does not exist. Ask for a new link.' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [guestRoom]);

    // 対戦中: 相手の手を1.2秒おきに取りに行って、演出つきで当てる
    useEffect(() => {
        if (!net || net.status !== 'playing') return;
        let stop = false, running = false;
        const t = setInterval(async () => {
            const g = gameRef.current;
            if (stop || running || busy.current || !g || g.winner !== null || g.active !== 1) return;
            running = true;
            try {
                const d = await (await fetch(`/duel-net/room?code=${net.code}&from=${applied.current}`, { cache: 'no-store' })).json();
                for (const a of (d.actions || []) as Action[]) {
                    if (stop) break;
                    await perform(a, true);
                }
            } catch { /* 次の回でまた取る */ }
            running = false;
        }, 1200);
        return () => { stop = true; clearInterval(t); };
    }, [net?.code, net?.status, perform]);  // eslint-disable-line react-hooks/exhaustive-deps

    // 相手の番: 1手ずつ進める(デモのあいだは台本が動かす)
    useEffect(() => {
        if (!game || game.winner !== null || game.active !== 1 || demoOn.current || netRef.current) return;
        const t = setTimeout(() => { const g = gameRef.current; if (g && g.active === 1 && !busy.current) perform(aiAction(g)); }, 620);
        return () => clearTimeout(t);
    }, [game, tick, perform]);
    // おまかせ: 自分の番を、CPU が1手ずつ進めて、番を終える。本人(2026-12-04)「シャドーバースでもいいけど、色んな工夫がいる。もっと簡単とか」
    useEffect(() => {
        if (!autoMe) return;
        if (!game || game.winner !== null || game.active !== 0 || demoOn.current || netRef.current) { setAutoMe(false); return; }
        const t = setTimeout(() => { const g = gameRef.current; if (g && g.active === 0 && !busy.current) perform(aiAction(g)); }, 520);
        return () => clearTimeout(t);
    }, [autoMe, game, tick, perform]);

    // ── 読解モード ──
    // 自分のターンの頭: 番の帯が流れたあとに Part 5 を1問(当てるとエナジーが増える)
    useEffect(() => {
        if (!reading || !bank || !game || rite || !canRead5(game) || demoOn.current || tutorRef.current) return;
        const t = setTimeout(() => {
            const g = gameRef.current;
            if (g && canRead5(g) && !busy.current && picker.current) setRite({ kind: 'p5', q: picker.current.p5() });
        }, 1150);
        return () => clearTimeout(t);
    }, [game, tick, rite, bank, reading]);
    // 対戦が閉じられたら、開いている問題も閉じる
    useEffect(() => { if (!game) { setRite(null); setReport(false); } }, [game]);
    const onRead5 = (q: P5, r: { ok: boolean; sec: number; gain: number }) => {
        readLog.current.push({ part: 5, key: q.k, qi: 0, ok: r.ok, sec: r.sec, tag: q.tag });
        setRite(null);
        perform({ type: 'read5', gain: r.gain });
    };
    const openAwaken = (uid: number) => {
        const g = gameRef.current, u = g?.sides[0].field.find(x => x.uid === uid);
        if (!g || !u || busy.current || g.active !== 0 || !canEvolve(g, u) || !u.card.word) return;
        setSel(null);
        setAwakenQ({ uid, spec: u.card, cloze: Math.random() < 0.5 ? clozeOf(u.card, poolRef.current || []) : null });   // 2回に1回は、英文の空所に入る語を選ぶ形
        sfx('select');
    };
    const onAwaken = (ok: boolean) => {
        const q = awakenQ; setAwakenQ(null);
        if (!q) return;
        if (pack && !demoOn.current) { countStep(ok ? 'awaken_ok' : 'awaken_miss'); if (ok) missionAdd(pack.id, 'awaken'); }
        perform({ type: 'evolve', uid: q.uid, ok });
    };
    const openEvolve = (uid: number) => {
        const g = gameRef.current, u = g?.sides[0].field.find(x => x.uid === uid);
        if (!g || !u || busy.current || g.active !== 0 || !canEvolve(g, u) || !picker.current) return;
        const { set, qi } = picker.current.p6();
        setSel(null); setAim(null);
        setRite({ kind: 'p6', set, qi, uid });
        sfx('select');
    };
    const onEvolve = (set: P6, qi: number, uid: number, r: { ok: boolean; sec: number }) => {
        readLog.current.push({ part: 6, key: set.k, qi, ok: r.ok, sec: r.sec, tag: set.q[qi].t });
        setRite(null);
        perform({ type: 'evolve', uid, ok: r.ok });
    };
    const openDoc = (uid: number) => {
        const g = gameRef.current;
        if (!g || busy.current || g.active !== 0 || g.winner !== null || !g.reading?.docs.some(d => d.uid === uid)) return;
        setSel(null); setAim(null);
        setRite({ kind: 'p7', doc: uid });
        sfx('draw');
    };
    const onDocAnswer = (doc: number, key: string, r: { qi: number; ok: boolean; sec: number; last: boolean }) => {
        readLog.current.push({ part: 7, key, qi: r.qi, ok: r.ok, sec: r.sec });
        if (r.last) setRite(null);   // 最後の1問(か爆発する1問)は、盤面に戻ってから当てる(砕ける・跳ね返る・爆発を見せる)
        if (r.last) setTimeout(() => perform({ type: 'readDoc', doc, q: r.qi, ok: r.ok }), 250);
        else perform({ type: 'readDoc', doc, q: r.qi, ok: r.ok });
    };

    const btn = (primary: boolean, disabled = false): React.CSSProperties => ({
        border: primary ? 'none' : '1px solid #D6D3D1', background: disabled ? '#E7E5E4' : primary ? 'linear-gradient(135deg, #F6C85F, #B8941E)' : '#fff',
        color: disabled ? '#A8A29E' : primary ? '#fff' : INK, fontWeight: 900, fontSize: vw < 560 ? 12 : 14, borderRadius: 12, padding: vw < 560 ? '9px 12px' : '11px 20px', cursor: disabled ? 'default' : 'pointer', letterSpacing: vw < 560 ? 0.5 : 1.5, whiteSpace: 'nowrap',
        boxShadow: primary && !disabled ? '0 6px 16px rgba(184,148,30,0.45)' : undefined,
    });
    const page: React.CSSProperties = { minHeight: '100vh', background: 'linear-gradient(180deg, #FFFBEB 0%, #ECFDF5 100%)', color: INK, padding: '16px 10px 60px', overflowX: 'hidden' };

    // ── だれでも入れる席で待つ側: 盤面が始まるまでは、これだけ ──
    if (!game && openMatch) {
        const code = net?.code || '';
        const link = code && typeof window !== 'undefined' ? `${window.location.origin}/english/duel/guest?room=${code}` : '';
        return (
            <div id="duel-root" data-open-seat={net?.status || 'making'} style={{ minHeight: '100vh', background: 'radial-gradient(120% 90% at 50% 0%, #1E3A5F 0%, #0B1220 60%, #05070C 100%)', color: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                <div style={{ textAlign: 'center', maxWidth: 420, width: '100%' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 5, color: '#7DD3FC' }}>WORD DUEL</div>
                    {net?.status === 'error' ? <div style={{ marginTop: 14, fontSize: 16, fontWeight: 800, color: '#FCA5A5' }}>{net.msg}</div> : (
                        <>
                            <div style={{ margin: '14px 0 6px', fontFamily: 'Georgia, serif', fontSize: 30, fontWeight: 900, letterSpacing: 2 }}>相手を待っています</div>
                            <div style={{ fontSize: 14, lineHeight: 1.9, color: 'rgba(248,250,252,0.78)' }}>だれかが「戦う」を押した瞬間に、始まる。<br />この画面は開いたままに。</div>
                            <div style={{ margin: '22px auto', width: 54, height: 54, borderRadius: '50%', border: '3px solid rgba(125,211,252,0.25)', borderTopColor: '#7DD3FC', animation: 'duel-open-spin 1s linear infinite' }} />
                            <style>{'@keyframes duel-open-spin{to{transform:rotate(360deg)}}'}</style>
                            {link && (
                                <div style={{ marginTop: 6, padding: '14px 14px 16px', borderRadius: 14, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(125,211,252,0.3)' }}>
                                    <div style={{ fontSize: 13, color: 'rgba(248,250,252,0.78)' }}>待たずに始めるなら、このリンクを友だちに送る。</div>
                                    <div data-open-link style={{ margin: '8px 0 10px', fontFamily: 'monospace', fontSize: 12, wordBreak: 'break-all', userSelect: 'all', color: '#E0F2FE' }}>{link}</div>
                                    <button data-act="open-copy" onClick={() => { navigator.clipboard?.writeText(link).catch(() => { /* 写せない端末 */ }); }} style={{ border: 'none', borderRadius: 10, padding: '10px 22px', fontWeight: 900, fontSize: 14, color: '#05070C', background: '#7DD3FC', cursor: 'pointer' }}>リンクをコピー</button>
                                </div>
                            )}
                        </>
                    )}
                    <a href="/battle/cards" style={{ display: 'inline-block', marginTop: 22, fontSize: 13, color: 'rgba(248,250,252,0.6)' }}>やめて戻る</a>
                </div>
            </div>
        );
    }

    // ── 招待リンクで来た相手: 盤面が始まるまでは、これだけ ──
    if (!game && guestRoom) {
        return (
            <div id="duel-root" style={{ ...page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', maxWidth: 420 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 3, color: '#B8941E' }}>CARD DUEL</div>
                    <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: 8, fontFamily: 'Georgia, serif', margin: '6px 0' }}>{(guestRoom || '').toUpperCase()}</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: net?.status === 'error' ? '#B91C1C' : SUB }}>{net?.status === 'error' ? net.msg : 'Joining the room...'}</div>
                </div>
            </div>
        );
    }

    // ── 最初の画面(本人 2026-11-27「初期画面もおかしい。もっと分かりやすく丁寧に。日本語と英語を切り替え。押したらカードが出る。デッキ構築は最初はいらない。全面的に刷新」)──
    // デッキは毎回こちらで組む(dealDecks)。画面は 入口(home) と カード一覧(cards) の2つ。どちらも画面全体を覆う。
    if (!game) {
        if (!mounted) return null;
        const t = TEXT[lang];
        const ready = !!pool && pool.length >= minPool && (!reading || !!bank);
        const narrow = scr.w < 760;
        LAZY_ART = view === 'cards' || view === 'story' || (view as string) === 'hall';
        const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
        const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(42,31,8,0.86), rgba(20,14,4,0.92))', border: '1.5px solid #D4AF37', boxShadow: '0 8px 24px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,242,168,0.25)', borderRadius: 12 };
        const menu: { key: string; icon: string; title: string; sub: string; on: () => void; main?: boolean; off?: boolean }[] = [
            ...(resume ? [{ key: 'resume', icon: 'M8 5v14l11-7z', title: lang === 'ja' ? '対戦の続きに戻る' : 'Resume match', sub: lang === 'ja' ? `友だちとの対戦が途中（部屋 ${resume.code}）` : `Your match with a friend is unfinished (room ${resume.code})`, on: resume.go }] : []),
            { key: 'duel', icon: 'M5 3l7 7 7-7 2 2-7 7 3 3-2 2-3-3-3 3-2-2 3-3-7-7z', title: pack ? (lang === 'ja' ? (DEEP ? `第${floorOf(prog)}戦に挑む` : jw('依頼を受ける')) : (DEEP ? `Duel ${floorOf(prog)}` : 'Take a job')) : t.play, sub: pack ? (lang === 'ja' ? jw(`相手は Lv ${floorOf(prog)}。終わったら、覚えた札を押して最終試験。正解すれば糸が1本通る。`) : `Rival Lv ${floorOf(prog)}. Afterwards, look back and evolve the words you learned. The third step makes a thread`) : t.playSub, on: start, main: true, off: !ready },
            ...(pack ? [] : [{ key: 'world', icon: 'M12 2l2.4 5.6L20 9l-4.2 3.9L17 19l-5-3-5 3 1.2-6.1L4 9l5.6-1.4z', title: t.walk, sub: t.walkSub, on: () => { window.location.href = '/english/duel/world'; } }]),
            { key: 'online', icon: 'M9 12a4 4 0 0 1 4-4h3a4 4 0 0 1 0 8h-1v-2h1a2 2 0 0 0 0-4h-3a2 2 0 0 0-2 2zm6 0a4 4 0 0 1-4 4H8a4 4 0 0 1 0-8h1v2H8a2 2 0 0 0 0 4h3a2 2 0 0 0 2-2z', title: t.online, sub: t.onlineSub, on: createRoom, off: !ready || !!pack },
            { key: 'demo', icon: 'M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zm16 0h-5a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h5z', title: t.how, sub: t.howSub, on: startTutor, off: !pool || pool.length < 12 },
            ...(pack && pool && !DEEP ? [{ key: 'zukan', icon: 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z', title: lang === 'ja' ? '図鑑' : 'Collection', sub: lang === 'ja' ? jw(`糸にした札 ${pool.filter(c => inHall(prog, c.id)).length} / ${pool.length} 枚。絵は、糸にした札だけ見られる。`) : `${pool.filter(c => inHall(prog, c.id)).length} / ${pool.length} cards. Art shows only for words you have threaded`, on: () => setView('zukan') }] : []),
            ...(pack ? [{ key: 'story', icon: 'M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.6 6.500 19.500l1-6.300L3 8.900 9 8z', title: lang === 'ja' ? '街と殿堂' : 'Journey & Hall', sub: lang === 'ja' ? jw('地区ごとの糸、いまのデッキ、殿堂入りした単語') : 'Chapters and bosses, your deck, mastered words', on: () => { setPlacedMsg(null); setView('story'); } }] : []),
            ...(pack && worldHref ? [{ key: 'court', icon: 'M12 3l9 6v2H3V9zm-7 9h2v6H5zm4 0h2v6H9zm4 0h2v6h-2zm4 0h2v6h-2zM3 19h18v2H3z', title: lang === 'ja' ? 'はじまりの中庭' : 'The First Court', sub: lang === 'ja' ? '声をたよりに歩いて、言葉を捕まえる（3D）' : 'Walk toward the voice and catch the word (3D)', on: () => { window.location.href = worldHref; } }] : []),
            ...(pack && !DEEP ? [{ key: 'quest', icon: 'M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', title: JN ? (lang === 'ja' ? '旅へ戻る' : 'Back to the journey') : MONSTER_GAME.name, sub: lang === 'ja' ? (JN ? `${JN.land}の野原へ。ここで覚えた言葉は、旅の記録にも入っている` : '別のゲーム。相棒と島を回り、151体を集める。覚えた語はここと同じ記録に入る') : 'Another game. Travel with a partner and collect 151 monsters. Same word record as here', on: () => { window.location.href = JN ? '/word-duel/quest?back=1' : MONSTER_GAME.home; } }] : []),
            ...(pack && !DEEP && lang === 'ja' ? [{ key: 'voice', icon: 'M4 4h16v12H8l-4 4zm4 5v2h8V9z', title: 'ひとこと感想', sub: '作った本人がぜんぶ読みます。名前もメールもいりません', on: () => { window.location.href = '/word-duel/feedback?from=town'; } }] : []),
            { key: 'guide', icon: 'M6 3h11a2 2 0 0 1 2 2v16l-3-2-3 2-3-2-3 2-3-2V5a2 2 0 0 1 2-2zm2 5v2h7V8zm0 4v2h7v-2z', title: t.guide, sub: t.guideSub, on: () => setView('guide') },
            { key: 'cards', icon: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5 5l-3 4 3 4 3-4z', title: t.cards, sub: t.cardsSub, on: () => setView('cards'), off: !pool || !pool.length },
        ];
        const langBtn = (
            <div style={{ ...plate, display: 'flex', padding: 3, borderRadius: 999 }}>
                {(['ja', 'en'] as const).map(l => (
                    <button key={l} data-lang={l} onClick={() => { setLang(l); save(LANG_KEY, l); }} style={{ border: 'none', cursor: 'pointer', borderRadius: 999, padding: '5px 14px', fontSize: 12, fontWeight: 900, letterSpacing: 1, background: lang === l ? gold : 'transparent', color: lang === l ? '#2A1F08' : '#FFF2A8' }}>{l === 'ja' ? '日本語' : 'English'}</button>
                ))}
            </div>
        );
        const shell = (children: React.ReactNode) => createPortal(
            <div id="duel-root" key={`menu-${view}`} style={{ position: 'fixed', left: 0, top: 0, width: '100vw', height: '100dvh', zIndex: 99999, overflowY: 'auto', overflowX: 'hidden', color: '#fff', fontFamily: 'inherit',
                background: `linear-gradient(180deg, rgba(14,10,4,0.72) 0%, rgba(14,10,4,0.5) 40%, rgba(14,10,4,0.86) 100%), ${ART.board ? `center / cover no-repeat url(${pic('board')})` : 'radial-gradient(ellipse at 50% 40%, #5B4513, #1C1407)'}` }}>
                <style>{CSS}</style>
                <style>{X_CSS}</style>
                {DEEP && <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 30%, rgba(159,18,57,0.42), rgba(20,0,8,0.78))', mixBlendMode: 'multiply' }} />}
                {children}
                {storyEl}
                {frayQ && pack && pool && <Fray cards={frayQ} lang={lang} art={c => artFor(c as CardSpec)} choices={c => choicesFor(c as CardSpec, pool)}
                    onResult={(id, ok, sec) => { const res = frayMark(pack.id, id, ok, sec); countStep(res === 'done' ? 'grad' : ok ? 'fray_ok' : 'fray_miss'); if (!ok) updateProg(pr => ({ ...pr, words: { ...pr.words, [id]: { seen: (pr.words[id]?.seen || 0) + 1, ok: [], miss: (pr.words[id]?.miss || 0) + 1 } }, loot: [...(pr.loot || []).filter(x => x !== id), id] })); return res; }}
                    onGo={() => { if (frayHome.current) { frayHome.current = false; setFrayQ(null); return; } fraySkip.current = true; setFrayQ(null); start(); }} />}
                {leap && pack && pool && <Leap cards={leap.cards} band={BANDS[leap.ch]} rest={leap.rest.length} need={LEAP_NEED} lang={lang} art={c => artFor(c as CardSpec)} choices={c => choicesFor(c as CardSpec, pool)}
                    onClose={() => setLeap(null)}
                    onDone={(okIds, missIds, pass) => {
                        // 通ったら、その帯の残りを丸ごと卒業(外した語だけ鞄へ)。届かなければ、当てた語は「知ってる」扱い(あとで1回だけ確かめる)、外した語は鞄へ
                        countStep(pass ? 'leap_pass' : 'leap_fail');
                        const grad = pass ? leap.rest.map(c => c.id).filter(id => !missIds.includes(id)) : [];
                        if (grad.length) frayGraduate(pack.id, grad);
                        updateProg(pr => {
                            const words = { ...pr.words };
                            for (const id of pass ? grad : okIds) words[id] = { seen: (words[id]?.seen || 0) + 1, ok: [pass ? 'j1' : 'c1'], miss: words[id]?.miss || 0 };
                            for (const id of missIds) words[id] = { seen: (words[id]?.seen || 0) + 1, ok: [], miss: (words[id]?.miss || 0) + 1 };
                            return { ...pr, words, loot: [...(pr.loot || []).filter(x => !missIds.includes(x)), ...missIds] };
                        });
                    }} />}
                {clearCh !== null && pack && pool && (() => {
                    const key = `duel:cleared:v1:${pack.id}`;
                    const chs = CHAPTERS.map((_, i) => i).filter(i => pool.some(c => chapterOf(c) === i));
                    const leftOf = (i: number) => pool.filter(c => chapterOf(c) === i && !inHall(prog, c.id)).length;
                    const nextCh = [...chs.filter(i => i > clearCh), ...chs.filter(i => i < clearCh).reverse()].find(i => leftOf(i) > 0);
                    const all = pool.filter(c => inHall(prog, c.id)).length;
                    const mark = () => save(key, [...new Set([...load<number[]>(key, []), clearCh])]);
                    return <DistrictClear lang={lang} name={JN ? J_LANDS[clearCh] : CHAPTERS[clearCh].name[0]} band={BANDS[clearCh]} count={pool.filter(c => chapterOf(c) === clearCh).length} total={pool.length} all={all} grand={nextCh === undefined}
                        sample={pool.filter(c => chapterOf(c) === clearCh).slice(0, 22)} art={c => artFor(c as CardSpec)}
                        next={nextCh === undefined ? null : { name: JN ? J_LANDS[nextCh] : CHAPTERS[nextCh].name[0], band: BANDS[nextCh], left: leftOf(nextCh) }}
                        onNext={() => { mark(); if (nextCh !== undefined) updateProg(pr => ({ ...pr, start: nextCh, floor: Math.max(pr.floor || 1, nextCh * 20 + 1) })); setClearCh(null); const sc = JN ? null : extScene(load<number[]>(key, []).length, 'start'); if (sc) { storyAfter.current = null; setStoryQ([sc]); } }}
                        onClose={() => { if (nextCh === undefined) mark(); clearShown.current = true; setClearCh(null); }} />;
                })()}
            </div>,
            document.body,
        );

        // ── カード一覧: 押すと、そのカードが大きく出る ──
        if (view === 'cards') {
            const list = [...(pool || [])].sort((x, y) => Number(!!ART[`card-${y.id}`]) - Number(!!ART[`card-${x.id}`]) || x.cost - y.cost || y.atk - x.atk);
            const cw = narrow ? Math.floor((scr.w - 16 * 2 - 26) / 2) : 170;
            const d = detail;
            return shell(
                <>
                    <div style={{ position: 'sticky', top: 0, zIndex: 5, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'linear-gradient(180deg, rgba(14,10,4,0.96), rgba(14,10,4,0.8))', borderBottom: '1.5px solid #D4AF37' }}>
                        <button data-act="back" onClick={() => setView('home')} style={{ ...plate, color: '#FFF2A8', fontWeight: 900, fontSize: 13, padding: '7px 16px', cursor: 'pointer' }}>‹ {t.back}</button>
                        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 20, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t.cards}</div>
                        <div style={{ fontSize: 12, color: '#D4AF37' }}>{list.length} {t.count}</div>
                        <div style={{ marginLeft: 'auto' }}>{langBtn}</div>
                    </div>
                    <div style={{ padding: '8px 16px 0', fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>{t.cardsHint}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '26px 22px', justifyContent: 'center', padding: '22px 16px 60px' }}>
                        {list.map(c => <Card key={c.id} spec={c} w={cw} onClick={() => setDetail(c)} />)}
                    </div>
                    {d && (
                        <div data-act="detail" onClick={() => setDetail(null)} style={{ position: 'fixed', inset: 0, zIndex: 20, background: 'rgba(8,6,2,0.86)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto' }}>
                            <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flexDirection: narrow ? 'column' : 'row', alignItems: 'center', gap: narrow ? 22 : 40, maxWidth: 940, animation: 'duel-fadeup .3s ease-out both' }}>
                                <div style={{ filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.7))' }}><Card spec={d} w={Math.round(Math.min(narrow ? scr.w * 0.72 : 380, (scr.h * (narrow ? 0.5 : 0.8)) * CW / CH))} /></div>
                                <div style={{ ...plate, padding: '18px 20px', width: narrow ? '100%' : 440, boxSizing: 'border-box' }}>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, borderBottom: '1px solid rgba(212,175,55,0.6)', paddingBottom: 8 }}>
                                        <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 22, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{d.no ? `No.${d.no}` : d.id.slice(0, 6)}</span>
                                        <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: '#D4AF37' }}>{elementLabel(d)} · {rankLabel(d) || 'NORMAL'}</span>
                                    </div>
                                    {d.word && (
                                        <div style={{ marginTop: 12 }}>
                                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 34, lineHeight: 1.1, color: '#FFF6C8' }}>{d.word}</div>
                                            <div style={{ marginTop: 4, fontSize: 17, fontWeight: 800, color: '#fff' }}>{d.ja}</div>
                                            {d.tone && <div style={{ marginTop: 10, display: 'inline-block', fontSize: 11, fontWeight: 800, letterSpacing: 1, color: '#2A1F08', background: '#F6C85F', borderRadius: 4, padding: '2px 8px' }}>{d.tone}</div>}
                                        </div>
                                    )}
                                    <div style={{ marginTop: d.word ? 8 : 12, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: d.word ? 19 : 21, lineHeight: 1.4, color: '#FFFDF2' }}>{d.text}</div>
                                    {d.lineJa && <div style={{ marginTop: 6, fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.85)' }}>{d.lineJa}</div>}
                                    <button data-act="listen" onClick={() => speakLine(d.text, d.id)} style={{ marginTop: 10, border: '1px solid #D4AF37', background: 'rgba(255,242,168,0.1)', color: '#FFF2A8', fontWeight: 800, fontSize: 13, borderRadius: 8, padding: '6px 16px', cursor: 'pointer' }}>▶ {VOICE[d.id] ? t.listenActed : t.listen}</button>
                                    <div style={{ display: 'flex', gap: 14, marginTop: 16 }}>
                                        {([[t.cost, d.cost, ['#6EE7B7', '#047857']], [t.atk, d.atk, ['#93C5FD', '#1D4ED8']], [t.hp, d.hp, ['#FCA5A5', '#B91C1C']]] as [string, number, [string, string]][]).map(([label, v, col]) => (
                                            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Gem value={v} color={col} size={38} /><span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)' }}>{label}</span></div>
                                        ))}
                                    </div>
                                    <div style={{ marginTop: 16, padding: '10px 12px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(212,175,55,0.35)' }}>
                                        <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{d.ability === 'NONE' ? t.noAbility : abilityName(d.ability)}</div>
                                        {d.ability !== 'NONE' && <div style={{ fontSize: 14, lineHeight: 1.6, color: '#fff', marginTop: 2 }}>{lang === 'ja' ? ABILITY_JA[d.ability] : ABILITY_TEXT[d.ability]}</div>}
                                    </div>
                                    {ART[`card-${d.id}`] && <div style={{ marginTop: 10, fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{t.style}: {d.style || styleOf(d.id)}</div>}
                                    <button onClick={() => setDetail(null)} style={{ marginTop: 16, width: '100%', border: 'none', background: gold, color: '#2A1F08', fontWeight: 900, fontSize: 15, letterSpacing: 2, borderRadius: 10, padding: '11px 0', cursor: 'pointer' }}>{t.close}</button>
                                </div>
                            </div>
                        </div>
                    )}
                </>,
            );
        }

        // ── 最初のテスト: どの章から始めるかを決める ──
        // ── 幕開け: 初めて開いた人に、物語の序。読み終えたら中庭(3D)へ ──
        if (view === 'opening' && pack && pool) {
            return shell(
                <Opening pool={pool} auto={trailerDone} onTrailer={runTrailer} onDone={() => { countStep('opening_done'); save(OPENING_KEY, 1); save(DEMO_SEEN_KEY, 1); setView('home'); openSort(); }} />,
            );
        }

        // ── 入門の儀: 物語の導入と、門番との一戦。越えた関の言葉を「掌握」にして、始める章を決める ──
        if (view === 'test' && pack && pool) {
            const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
            const below = sortDone ? pool.filter(c => chapterOf(c) < sortDone.lv && !owned(prog, c.id)).length : 0;   // 出発点より下の帯で、まだ糸になっていない言葉
            return shell(
                <div style={{ position: 'relative', minHeight: '100%' }}>
                    {!sortDone && (
                        <Sorter pool={pool} prog={prog} onClose={() => setView('home')}
                            onDone={(known, unknown, lv) => {
                                updateProg(pr => {
                                    const words = { ...pr.words };
                                    for (const id of known) words[id] = { seen: 1, ok: ['s1', 's2', 's3'], miss: 0 };
                                    for (const id of unknown) words[id] = { seen: 1, ok: [], miss: 0 };
                                    const n = { ...pr, words, placed: true, start: lv, deck: unknown.slice(0, DECK_SIZE) };
                                    return { ...n, deck: fillDeck(n, pool) };   // 残りの枠は、出発点の帯の言葉でこちらが詰める
                                });
                                playSfx('win');
                                setSortDone({ hall: known.length, deck: unknown.length, lv }); countStep('sort_done');
                            }} />
                    )}
                    {sortDone && (
                        <div data-act="sort-done" style={{ maxWidth: 600, margin: '0 auto', padding: '52px 18px', textAlign: 'center' }}>
                            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 6, color: '#F6C85F' }}>{J('鞄ができた', 'YOUR BAG IS PACKED')}</div>
                            <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: 'clamp(26px, 5.4vw, 44px)', lineHeight: 1.3, color: '#FFF6C8', textShadow: '0 0 26px rgba(246,200,95,0.7)', marginTop: 6 }}>{J(`出発点は「${CHAPTERS[sortDone.lv].name[0]}」`, `You start at ${CHAPTERS[sortDone.lv].name[1]}`)}</div>
                            <div style={{ marginTop: 10, fontSize: 16, lineHeight: 1.9, color: '#FFFDF2' }}>
                                {J(`鞄に20枚詰めた。知らなかった ${sortDone.deck} 枚と、同じくらいの難しさの言葉だ。`, `Twenty cards are in your bag: the ${sortDone.deck} you did not know, and words of about the same difficulty.`)}<br />
                                {sortDone.hall > 0 && J(`知っていた ${sortDone.hall} 語は、もう糸になった。`, `The ${sortDone.hall} you knew are already threads.`)}
                                {sortDone.bulk ? <><br />{J(`やさしい帯の ${sortDone.bulk} 語も、まとめて糸にした。`, `${sortDone.bulk} easier words were threaded in bulk.`)}</> : null}
                            </div>
                            <div data-act="sort-goal" style={{ marginTop: 14, fontSize: 16, fontWeight: 800, lineHeight: 1.8, color: '#F6C85F' }}>{J(`ゴールは、この地区の ${goalOf(pool, prog).G} 語。全部が糸になれば、物語は結末まで進む。`, `Your goal: the ${goalOf(pool, prog).G} words of this district. Thread them all and the story reaches its ending.`)}</div>
                            {below > 0 && <div style={{ marginTop: 14, fontSize: 14.5, lineHeight: 1.8, color: 'rgba(255,255,255,0.85)' }}>{J(`出発点よりやさしい言葉が ${below} 語ある。対戦のあとの「10連コンボ」で、絵を見ながら10枚ずつ片づけられる。`, `There are ${below} easier words below your starting point. Clear them ten at a time in the combo round after each duel.`)}</div>}
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 26 }}>
                                <button data-act="sort-start" onClick={() => { setView('home'); setTimeout(load<number>(TUTOR_DONE_KEY, 0) ? start : startTutor, 80); }} style={{ ...btn(true), fontSize: 18, padding: '14px 32px' }}>{load<number>(TUTOR_DONE_KEY, 0) ? J('最初の依頼へ', 'To the first job') : J('練習を1回だけ（1分）', 'One practice round (1 min)')}</button>
                                <button data-act="sort-home" onClick={() => setView('home')} style={{ ...btn(false), background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid #D4AF37', fontSize: 15, padding: '13px 22px' }}>{J('街へ戻る', 'Back to town')}</button>
                            </div>
                        </div>
                    )}
                </div>,
            );
        }

        // ── 冒険と殿堂: 勇者・章とボス・いまのデッキ・殿堂入りした単語 ──
        if (view === 'zukan' && pack && pool) {
            return shell(<Zukan pool={pool} hall={new Set(pool.filter(c => inHall(prog, c.id)).map(c => c.id))} names={CHAPTERS.map(c => c.name[lang === 'ja' ? 0 : 1])} bands={BANDS} mine={goalOf(pool, prog).ch}
                art={c => artFor(c as CardSpec)} artBig={c => artFor(c as CardSpec, true)} onBack={() => setView('home')} lang={lang} />);
        }
        if (view === 'story' && pack && pool) {
            const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
            const sec: React.CSSProperties = { ...plate, padding: narrow ? '14px 14px' : '18px 22px', marginTop: 16 };
            const hall = pool.filter(c => inHall(prog, c.id));
            const grasp = pool.filter(c => !inHall(prog, c.id) && prog.words[c.id]?.k);
            const ownN = hall.length + grasp.length;
            const deckIdsNow = fillDeck(prog, pool);
            const deckCards = deckIdsNow.map(id => pool.find(c => c.id === id)).filter(Boolean) as CardSpec[];
            const benchCards = pool.filter(c => !owned(prog, c.id) && !deckIdsNow.includes(c.id));
            const chs = [...new Set(pool.map(chapterOf))].sort((x, y) => x - y);
            const bar = (v: number, total: number, color = '#10B981') => <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}><div style={{ width: `${total ? (v / total) * 100 : 0}%`, height: '100%', background: color, transition: 'width .5s ease' }} /></div>;
            const sw = narrow ? Math.floor((scr.w - 32 - 28 - 3 * 12) / 4) : 104;
            const small = (c: CardSpec, onTap: (() => void) | undefined, tag: string, tagColor: string) => (
                <div key={c.id} onClick={onTap} style={{ position: 'relative', cursor: onTap ? 'pointer' : 'default' }}>
                    <Card spec={c} w={sw} noCost />
                    <span style={{ position: 'absolute', left: '50%', top: -8, transform: 'translateX(-50%)', fontSize: 10, fontWeight: 900, color: '#fff', background: tagColor, border: '1.5px solid #fff', borderRadius: 999, padding: '0 7px', whiteSpace: 'nowrap', lineHeight: 1.6 }}>{tag}</span>
                </div>
            );
            return shell(
                <>
                    <div style={{ position: 'sticky', top: 0, zIndex: 5, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'linear-gradient(180deg, rgba(14,10,4,0.96), rgba(14,10,4,0.8))', borderBottom: '1.5px solid #D4AF37' }}>
                        <button data-act="back" onClick={() => setView('home')} style={{ ...plate, color: '#FFF2A8', fontWeight: 900, fontSize: 13, padding: '7px 16px', cursor: 'pointer' }}>‹ {t.back}</button>
                        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 20, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{J('街と殿堂', 'Journey & Hall')}</div>
                        <div style={{ marginLeft: 'auto' }}>{langBtn}</div>
                    </div>
                    <div data-story style={{ maxWidth: 860, margin: '0 auto', padding: '4px 16px 70px' }}>
                        {placedMsg && (
                            <div style={{ ...sec, border: '2px solid #10B981' }}>
                                <div style={{ fontSize: 17, fontWeight: 900, color: '#6EE7B7' }}>{J(`入門の儀を終えた — ${placedMsg.n} 語のうち ${placedMsg.score} を見切った`, `Rite complete: ${placedMsg.score} of ${placedMsg.n}`)}</div>
                                <div style={{ fontSize: 15, lineHeight: 1.7, marginTop: 4 }}>{J(`あなたの階位は Lv ${rankOf(ownN)}。第${placedMsg.ch + 1}章「${CHAPTERS[placedMsg.ch].name[0]}」（${bandText(BANDS[placedMsg.ch])}）から塔をのぼる。門番に示した言葉は「掌握」へ、デッキはその先の言葉で組んだ。`, `You start at Chapter ${placedMsg.ch + 1}, ${CHAPTERS[placedMsg.ch].name[1]} (${bandText(BANDS[placedMsg.ch])}). Your deck is built from its words.`)}</div>
                            </div>
                        )}
                        {/* 勇者 */}
                        <div style={{ ...sec, display: 'flex', gap: 16, alignItems: 'center' }}>
                            {ART['leader-you'] && <div style={{ width: narrow ? 70 : 96, height: narrow ? 70 : 96, borderRadius: '50%', flexShrink: 0, backgroundImage: `url(${pic('leader-you')})`, backgroundSize: 'cover', border: '3px solid #F6C85F', boxShadow: '0 0 18px rgba(246,200,95,0.6)' }} />}
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                                    <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 26 : 34, color: '#FFF6C8' }}>Lv {rankOf(ownN)}</span>
                                    <span style={{ fontSize: 15, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '1px 12px' }}>{heroTitle(ownN, pool.length)}</span>
                                </div>
                                <div style={{ fontSize: 13, margin: '6px 0 4px', color: 'rgba(255,255,255,0.85)' }}>{J(`手にした言葉 ${ownN} /${pool.length}（掌握 ${grasp.length}・殿堂 ${hall.length}）。10語ごとに階位が1上がる。Lv 100 が TOEIC 990 の語彙。`, `${ownN} of ${pool.length} words won. Every ten words raise your rank. Lv 100 is TOEIC 990 vocabulary.`)}</div>
                                {bar(ownN, pool.length, '#F6C85F')}
                            </div>
                        </div>
                        {/* 決まり */}
                        <div style={sec}>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 19, color: '#FFF6C8', marginBottom: 6 }}>{J('進め方', 'How it works')}</div>
                            {[
                                J('デッキは、いま「修練」している言葉でできている。まだ手にしていない言葉ほど軽く、最初に出しやすい。', 'Your deck is made of the words you are forging now. The newer the word, the cheaper it is to play.'),
                                J('対戦が終わったら《最終試験》。覚えた札を押して、その場で意味を答える。', 'After a duel comes the final exam. Tap a card you have learned and answer its meaning on the spot.'),
                                J('正解した言葉は「殿堂」に入って糸になる。鞄から抜け、次の言葉が自動で入る。', 'Words you get right enter the Hall and become threads. They leave your bag and new words come in automatically.'),
                                J('外した言葉は鞄に残る。相手が出した言葉は、知っていれば「知ってる」で一撃。知らなければ次の鞄に入る。', 'Words you miss stay in your bag. When the rival plays a word you know, one tap knocks it out. If you do not know it, it joins your next bag.'),
                                J(`糸が増えると、次の話が進む。ゴールは地区「${CHAPTERS[goalOf(pool, prog).ch].name[0]}」の ${goalOf(pool, prog).G} 語。全部に糸が通れば結末へ。その先に全 ${pool.length} 語がある。`, `More threads open the next episode. There are ${pool.length} seams. Thread them all to clear the pack. Words you already know can be threaded in bulk by Sorting.`),
                            ].map((x, i) => <div key={i} style={{ fontSize: narrow ? 13.5 : 15, lineHeight: 1.8, color: '#FFFDF2' }}>{i + 1}. {x}</div>)}
                            {!prog.placed && <button data-act="take-test" onClick={() => openSort()} style={{ marginTop: 12, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 16, borderRadius: 10, padding: '11px 20px', cursor: 'pointer' }}>{J('空の鞄へ（10枚）', 'To the Empty Bag')}</button>}
                        </div>
                        {/* 章とボス */}
                        {chs.map(ch => {
                            const list = pool.filter(c => chapterOf(c) === ch);
                            const h = list.filter(c => owned(prog, c.id)).length;
                            const need = Math.ceil(list.length * BOSS_NEED);
                            const cleared = prog.bosses.includes(ch);
                            const open = cleared || ch < prog.start || h >= need;
                            return (
                                <div key={ch} data-chapter={ch} style={{ ...sec, border: ch === prog.start && prog.placed ? '2px solid #F6C85F' : sec.border }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                        <span style={{ fontSize: 12, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '1px 10px' }}>{J(`地区 ${ch + 1}`, `District ${ch + 1}`)}</span>
                                        <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 19 : 23, color: '#FFF6C8' }}>{CHAPTERS[ch].name[lang === 'ja' ? 0 : 1]}</span>
                                        <span style={{ fontSize: 12, fontWeight: 800, color: '#F6C85F' }}>{bandText(BANDS[ch])}</span>
                                        {ch === prog.start && prog.placed && <span style={{ fontSize: 11, fontWeight: 900, color: '#fff', background: '#047857', borderRadius: 4, padding: '1px 8px' }}>{J('ここから', 'START')}</span>}
                                        {cleared && <span style={{ fontSize: 11, fontWeight: 900, color: '#fff', background: '#B45309', borderRadius: 4, padding: '1px 8px' }}>{J('クリア', 'CLEARED')}</span>}
                                    </div>
                                    <div style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', margin: '4px 0 8px' }}>{CHAPTERS[ch].intro[lang === 'ja' ? 0 : 1]}</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ flex: 1 }}>{bar(h, list.length, '#F6C85F')}</div>
                                        <span style={{ fontSize: 13, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{J('殿堂', 'Hall')} {h} / {list.length}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
                                        {(() => { const seen = new Set(load<string[]>(STORY_SEEN_KEY, [])); const mine = ch === 0 ? STORY_SCENES.filter(sc => seen.has(sc.id)) : []; return mine.length ? <button data-act="story-replay" onClick={() => { storyAfter.current = null; setStoryQ(mine); }} style={{ border: '1px solid rgba(246,200,95,0.8)', background: 'rgba(246,200,95,0.12)', color: '#FFF6C8', fontWeight: 800, fontSize: 14, borderRadius: 10, padding: '9px 16px', cursor: 'pointer' }}>{J(`物語を読み返す（${mine.length}）`, `Replay story (${mine.length})`)}</button> : null; })()}
                                        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{h >= list.length ? J('この地区の継ぎ目は、全部縫えた。', 'Every seam in this district is sewn.') : J(`この地区の言葉 ${list.length} 語のうち、${h} 語が糸になった。`, `${h} of ${list.length} words here are threads.`)}</span>
                                    </div>
                                </div>
                            );
                        })}
                        {/* デッキ */}
                        <div style={sec}>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 19, color: '#FFF6C8' }}>{J(`修練 — いまのデッキ ${deckCards.length} 語`, `Forging — your deck of ${deckCards.length}`)}</div>
                            <div style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', margin: '4px 0 14px' }}>{J(`札の数字は、殿堂入りまでの正解数（${HALL_NEED} 回で殿堂入り）。${benchCards.length ? 'カードを押すと控えに回せる。' : ''}${deckCards.length < DECK_SIZE ? ' 20枚に足りない分は、対戦のときだけ殿堂の語で埋める。' : ''}`, `The tag shows correct answers so far (${HALL_NEED} to enter the Hall).`)}</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 12px', justifyContent: narrow ? 'center' : 'flex-start' }}>
                                {deckCards.map(c => small(c, benchCards.length ? () => updateProg(p => { const n = { ...p, bench: [...p.bench.filter(x => x !== c.id), c.id], deck: p.deck.filter(x => x !== c.id) }; return { ...n, deck: fillDeck(n, pool) }; }) : undefined, `${lang === 'ja' ? '進化の印' : 'MARK'} ${okCount(prog, c.id)}/${HALL_NEED}`, okCount(prog, c.id) ? '#047857' : '#57534E'))}
                            </div>
                            {benchCards.length > 0 && (
                                <>
                                    <div style={{ fontSize: 15, fontWeight: 900, color: '#FFF6C8', margin: '22px 0 4px' }}>{J(`未踏 — まだ手にしていない ${benchCards.length} 語`, `Uncharted — ${benchCards.length} words`)}</div>
                                    <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 14 }}>{J('押すとデッキに入る（デッキがいっぱいなら、先にデッキのカードを控えに回す）。', 'Tap to add to your deck (make room first if it is full).')}</div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 12px', justifyContent: narrow ? 'center' : 'flex-start' }}>
                                        {benchCards.slice(0, 24).map(c => small(c, deckIdsNow.length < DECK_SIZE || prog.bench.includes(c.id) ? () => updateProg(p => { if (fillDeck(p, pool).length >= DECK_SIZE) return p; const n = { ...p, bench: p.bench.filter(x => x !== c.id), deck: [...fillDeck(p, pool), c.id] }; return { ...n, deck: fillDeck(n, pool) }; }) : undefined, J('未踏', 'NEW'), '#57534E'))}
                                    </div>
                                </>
                            )}
                        </div>
                        {/* 掌握: 入門の儀で、最初から手の内にあると示した言葉。あやしいものは、押して修練に戻せる */}
                        {grasp.length > 0 && (
                            <div style={sec}>
                                <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 19, color: '#FFF6C8' }}>{J(`掌握 — 最初から手の内にあった ${grasp.length} 語`, `In hand — ${grasp.length} words you already had`)}</div>
                                <div style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)', margin: '4px 0 12px' }}>{J('最初から手の内にあった言葉。あやしいと思う言葉は、押すと「修練」に戻して鍛え直せる。', 'Words you already had. Tap any you are unsure of to send it back to forging.')}</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                    {grasp.map(c => <button key={c.id} onClick={() => updateProg(pr => { const n = { ...pr, words: { ...pr.words, [c.id]: { ...(pr.words[c.id] || { seen: 0, ok: [], miss: 0 }), k: false } }, loot: [c.id, ...(pr.loot || []).filter(x => x !== c.id)] }; return { ...n, deck: fillDeck(n, pool) }; })}
                                        style={{ border: '1px solid rgba(212,175,55,0.6)', background: 'rgba(255,255,255,0.05)', color: '#FFFDF2', borderRadius: 999, padding: '4px 12px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>{c.word}</button>)}
                                </div>
                            </div>
                        )}
                        {/* 殿堂 */}
                        <div style={{ ...sec, border: '2px solid #F6C85F', boxShadow: '0 0 26px rgba(246,200,95,0.35)' }}>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 22, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{J(`殿堂 — 覚えた ${hall.length} 語`, `The Hall — ${hall.length} words mastered`)}</div>
                            {hall.length === 0
                                ? <div style={{ fontSize: 14, lineHeight: 1.7, color: 'rgba(255,255,255,0.8)', marginTop: 6 }}>{J('まだ空。対戦して、確認テストに正解すると、ここに単語が並んでいく。', 'Empty for now. Duel, pass the checks, and words will line up here.')}</div>
                                : <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 12px', marginTop: 16, justifyContent: narrow ? 'center' : 'flex-start' }}>{hall.map(c => small(c, () => { setDetail(c); setView('cards'); }, J('殿堂入り', 'HALL'), '#B45309'))}</div>}
                        </div>
                    </div>
                </>,
            );
        }

        // ── ルールブック: 図つきで、順に読める(本人 2026-11-27「バトル説明も超丁寧に」)──
        if (view === 'guide') {
            const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
            const sample = (pool || []).find(c => c.ability === 'RUSH') || (pool || [])[0];
            const cw = narrow ? Math.min(220, scr.w - 130) : 250, chh = cw * CH / CW;
            const sec: React.CSSProperties = { ...plate, padding: narrow ? '16px 14px' : '20px 24px', marginTop: 16 };
            const para: React.CSSProperties = { fontSize: narrow ? 14 : 15.5, lineHeight: 1.85, color: '#FFFDF2', margin: '4px 0' };
            const mark: React.CSSProperties = { width: 24, height: 24, borderRadius: '50%', background: '#DC2626', border: '2px solid #fff', color: '#fff', fontWeight: 900, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.6)', flexShrink: 0 };
            const h2 = (n: number, text: string) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <span style={{ width: 32, height: 32, borderRadius: '50%', background: gold, color: '#2A1F08', fontWeight: 900, fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</span>
                    <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 20 : 25, color: '#FFF6C8' }}>{text}</span>
                </div>
            );
            const dot = (k: string, x: number, y: number) => <span key={k} style={{ ...mark, position: 'absolute', left: x, top: y, zIndex: 5 }}>{k}</span>;
            const row = (k: string, title: string, body: string) => (
                <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '9px 0' }}>
                    <span style={mark}>{k}</span>
                    <div style={{ ...para, margin: 0 }}><b style={{ color: '#F6C85F' }}>{title}</b>{J('　', ' — ')}{body}</div>
                </div>
            );
            const zone = (k: string, label: string, st: React.CSSProperties) => (
                <div key={k} style={{ position: 'absolute', border: '2px dashed rgba(255,242,168,0.8)', borderRadius: 10, background: 'rgba(255,242,168,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#fff', textAlign: 'center', lineHeight: 1.3, ...st }}>
                    <span style={{ ...mark, width: 22, height: 22, fontSize: 12 }}>{k}</span>{label}
                </div>
            );
            const unit = (label: string, atk: number, hp: number, dead?: boolean) => (
                <div style={{ textAlign: 'center', opacity: dead ? 0.45 : 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{label}</div>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center', padding: '8px 12px', borderRadius: 10, border: '1.5px solid #D4AF37', background: 'rgba(0,0,0,0.35)' }}>
                        <Gem value={atk} color={['#93C5FD', '#1D4ED8']} size={38} /><Gem value={hp} color={['#FCA5A5', '#B91C1C']} size={38} />
                    </div>
                    {dead && <div style={{ fontSize: 12, fontWeight: 900, color: '#FCA5A5', marginTop: 3 }}>{J('破壊', 'DESTROYED')}</div>}
                </div>
            );
            const mw = Math.min(scr.w - 60, 360);
            return shell(
                <>
                    <div style={{ position: 'sticky', top: 0, zIndex: 5, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'linear-gradient(180deg, rgba(14,10,4,0.96), rgba(14,10,4,0.8))', borderBottom: '1.5px solid #D4AF37' }}>
                        <button data-act="back" onClick={() => setView('home')} style={{ ...plate, color: '#FFF2A8', fontWeight: 900, fontSize: 13, padding: '7px 16px', cursor: 'pointer' }}>‹ {t.back}</button>
                        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 20, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t.guide}</div>
                        <div style={{ marginLeft: 'auto' }}>{langBtn}</div>
                    </div>
                    <div data-guide style={{ maxWidth: 860, margin: '0 auto', padding: '4px 16px 70px' }}>
                        <div style={sec}>
                            {h2(1, J('勝ち方', 'How to win'))}
                            <p style={para}>{J(`自分と相手に、それぞれ「リーダー」がいる。リーダーの体力は${START_HP}。`, `Each side has a leader with ${START_HP} health.`)}</p>
                            <p style={para}><b style={{ color: '#F6C85F' }}>{J('相手のリーダーの体力を0にしたら勝ち。', 'Bring the rival leader to 0 and you win.')}</b> {J('自分のリーダーが0になったら負け。', 'If your leader reaches 0, you lose.')}</p>
                            <p style={para}>{J('山札が尽きて、カードを引けなくなったときも負け。', 'You also lose if your deck runs out and you cannot draw.')}</p>
                        </div>

                        <div style={sec}>
                            {h2(2, J('カードの見方', 'Reading a card'))}
                            <div style={{ display: 'flex', flexDirection: narrow ? 'column' : 'row', gap: narrow ? 14 : 30, alignItems: narrow ? 'center' : 'flex-start' }}>
                                {sample && (
                                    <div style={{ position: 'relative', padding: 26, flexShrink: 0 }}>
                                        <Card spec={sample} w={cw} />
                                        {dot('1', 8, 8)}{dot('2', 8, 26 + chh - 6)}{dot('3', 26 + cw - 6, 26 + chh - 6)}{dot('4', 26 + cw / 2 - 12, 26 + chh * 0.6)}{dot('5', 26 + cw / 2 - 12, 26 + chh * 0.79)}{dot('6', 26 + cw - 6, 22)}
                                    </div>
                                )}
                                <div style={{ flex: 1 }}>
                                    {row('1', J('コスト（左上・緑）', 'Cost (top left, green)'), J('このカードを出すのに必要なエナジーの数。', 'The energy you need to play this card.'))}
                                    {row('2', J('攻撃（左下・青）', 'Attack (bottom left, blue)'), J('攻撃したとき、相手に与えるダメージの数。', 'The damage it deals when it attacks.'))}
                                    {row('3', J('体力（右下・赤）', 'Health (bottom right, red)'), J('ダメージを受けると減る。0になると破壊される。', 'Goes down when it takes damage. At 0 the unit is destroyed.'))}
                                    {row('4', pack ? J('単語と意味', 'Word and meaning') : J('英文', 'The line'), pack ? J('このカードで覚える語。出すと、この語の英文が声で流れ、語が金色に光る。', 'The word this card teaches. When played, a line using it is spoken and the word lights up.') : J('出すと、この英文が声で流れる。', 'When played, this line is spoken aloud.'))}
                                    {row('5', J('能力', 'Ability'), J('そのカードだけの特別な効果。能力が無いカードもあり、そのぶん数字が少し高い。', 'A special effect. Some cards have none, and get slightly higher numbers instead.'))}
                                    {row('6', pack ? J('品詞と点数帯（右上）', 'Part of speech and score band (top right)') : J('属性とランク（右上）', 'Element and rank (top right)'), pack ? J('動詞・名詞などの品詞と、その語がTOEICの何点あたりで必要か。', 'Verb, noun and so on, and the TOEIC score band the word belongs to.') : J('カードの種類を表す札。', 'Tags that show the kind of card.'))}
                                </div>
                            </div>
                        </div>

                        <div style={sec}>
                            {h2(3, J('画面の見方', 'The screen'))}
                            <div style={{ display: 'flex', flexDirection: narrow ? 'column' : 'row', gap: narrow ? 14 : 30, alignItems: narrow ? 'center' : 'flex-start' }}>
                                <div style={{ position: 'relative', width: mw, height: 400, flexShrink: 0, borderRadius: 14, border: '1.5px solid #D4AF37', background: 'radial-gradient(ellipse at 50% 45%, #3b3320, #17130a)' }}>
                                    {zone('A', J('相手のリーダー', 'Rival leader'), { left: '30%', width: '40%', top: 10, height: 50 })}
                                    {zone('B', J('相手の場', 'Rival field'), { left: '6%', width: '66%', top: 74, height: 76 })}
                                    <div style={{ position: 'absolute', left: '4%', right: '26%', top: 160, height: 2, background: 'linear-gradient(90deg, transparent, #FFF2A8, transparent)' }} />
                                    {zone('C', J('自分の場', 'Your field'), { left: '6%', width: '66%', top: 172, height: 76 })}
                                    {zone('D', J('自分のリーダー', 'Your leader'), { left: '30%', width: '40%', top: 260, height: 50 })}
                                    {zone('E', J('手札', 'Your hand'), { left: '6%', width: '88%', top: 322, height: 66 })}
                                    {zone('F', J('ターン終了', 'End turn'), { right: '3%', width: '20%', top: 128, height: 66, borderRadius: 40, flexDirection: 'column', gap: 2 })}
                                </div>
                                <div style={{ flex: 1 }}>
                                    {row('A', J('相手のリーダー', 'Rival leader'), J('赤い数字が体力。これを0にする。', 'The red number is its health. Bring it to 0.'))}
                                    {row('B', J('相手の場', 'Rival field'), J('相手が出したユニットが並ぶ。', 'Units the rival has played.'))}
                                    {row('C', J('自分の場', 'Your field'), J('自分が出したユニットが並ぶ。5体まで置ける。', 'Units you have played. Up to 5.'))}
                                    {row('D', J('自分のリーダー', 'Your leader'), J('これが0になると負け。', 'If this reaches 0, you lose.'))}
                                    {row('E', J('手札', 'Your hand'), J('緑に光っているカードが、いま出せるカード。8枚まで持てる。', 'Cards glowing green can be played now. You can hold up to 8.'))}
                                    {row('F', J('ターン終了ボタン', 'End turn button'), J('まわりの珠が、いま使えるエナジー。やることが終わったら押す。', 'The gems around it are your energy. Press it when you are done.'))}
                                </div>
                            </div>
                        </div>

                        <div style={sec}>
                            {h2(4, J('1ターンの流れ', 'One turn'))}
                            {([
                                [J('カードを1枚引く', 'Draw a card'), J('自分の番が来ると、自動で山札から1枚引く。', 'At the start of your turn you draw one card automatically.')],
                                [J('エナジーが増える', 'Energy grows'), J('使える数が1増えて、全部回復する。1ターン目は1、2ターン目は2、と増えて最大8。', 'Your energy limit rises by 1 and refills. 1 on turn one, 2 on turn two, up to 8.')],
                                [J('カードを出す', 'Play cards'), J('手札のカードを押して場に出す。エナジーが足りるかぎり何枚でも出せる。出したカードは「ユニット」になって場に残る。', 'Tap cards in your hand to play them, as many as your energy allows. A played card stays on the field as a unit.')],
                                [J('ユニットで攻撃する', 'Attack'), J('場のユニットを選び、攻撃する相手を押す。1体につき、1ターンに1回。', 'Tap one of your units, then tap a target. Each unit attacks once per turn.')],
                                [J('ターンを終える', 'End your turn'), J('「ターン終了」を押すと、相手の番になる。', 'Press End Turn and the rival takes a turn.')],
                            ] as [string, string][]).map(([a, b2], i) => row(String(i + 1), a, b2))}
                            <p style={{ ...para, marginTop: 10, color: 'rgba(255,255,255,0.78)' }}>{J('最初はあなたが先攻で、手札は4枚。相手は後攻のかわりに5枚持って始まり、最初のターンだけエナジーが2多い(先に動くほうが有利なので、その分の埋め合わせ)。', 'You go first with 4 cards. The rival goes second, starts with 5, and has 2 extra energy on its first turn only (to make up for moving second).')}</p>
                        </div>

                        <div style={sec}>
                            {h2(5, J('攻撃のルール', 'How attacks work'))}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: narrow ? 8 : 18, flexWrap: 'wrap', margin: '6px 0 12px' }}>
                                {unit(J('あなた', 'Yours'), 3, 4)}
                                <span style={{ fontSize: 13, fontWeight: 900, color: '#F6C85F' }}>{J('攻撃', 'attacks')} ▶</span>
                                {unit(J('相手', 'Rival'), 2, 3)}
                                <span style={{ fontSize: 22, color: '#F6C85F' }}>⇒</span>
                                {unit(J('あなた', 'Yours'), 3, 2)}
                                {unit(J('相手', 'Rival'), 2, 0, true)}
                            </div>
                            <p style={para}>{J('ユニットどうしがぶつかると、お互いの「攻撃」ぶん「体力」が減る。上の例では、あなたは 4 − 2 で 2 残り、相手は 3 − 3 で 0 になって破壊される。', 'When units fight, each loses health equal to the other\'s attack. Above, yours goes 4 − 2 = 2 and survives; the rival goes 3 − 3 = 0 and is destroyed.')}</p>
                            <p style={para}>{J('相手のリーダーを攻撃すると、攻撃ぶんリーダーの体力が減る。このとき、こちらは反撃を受けない。', 'Attack the rival leader and its health drops by your attack. Your unit is not hurt.')}</p>
                            <p style={para}>{J('出したばかりのユニットは、次の自分の番まで攻撃できない（「速攻」は例外）。', 'A unit cannot attack on the turn it is played (except with RUSH).')}</p>
                            <p style={para}>{J('相手の場に「守護」のユニットがいるあいだは、守護しか攻撃できない。リーダーにも届かない。', 'While the rival has a WARD unit, you can only attack that unit. The leader is out of reach.')}</p>
                            <p style={para}>{J('減った体力は、ターンが変わっても元に戻らない。', 'Lost health does not come back on later turns.')}</p>
                        </div>

                        <div style={sec}>
                            {h2(6, J('能力は5つ', 'The five abilities'))}
                            {(['RUSH', 'WARD', 'HEAL', 'INSIGHT', 'STRIKE'] as const).map(a => (
                                <div key={a} style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '9px 0' }}>
                                    <span style={{ minWidth: 86, textAlign: 'center', fontSize: 14, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '3px 10px', flexShrink: 0 }}>{abilityName(a)}</span>
                                    <span style={{ ...para, margin: 0 }}>{lang === 'ja' ? ABILITY_JA[a] : ABILITY_TEXT[a]}</span>
                                </div>
                            ))}
                        </div>

                        {pack && (
                            <div style={sec}>
                                {h2(7, J('単語カードの決まり', 'How word cards are built'))}
                                <p style={para}>{J('1枚のカードが1つの単語。出すと、その語の英文が声で流れる。対戦するたびに耳に入る。', 'One card is one word. Playing it speaks a line that uses the word, so you hear it again and again as you play.')}</p>
                                <p style={para}><b style={{ color: '#F6C85F' }}>{J('カードの右上に、TOEICの点数帯が書いてある。', 'The top right shows the TOEIC score band.')}</b> {J('500から900まで。章はこの点数帯で分かれ、最初のテストで始める章が決まる。', 'From 500 to 900. Chapters follow these bands, and the placement test picks where you start.')}</p>
                                <p style={para}><b style={{ color: '#C4B5FD' }}>{J('動詞のカードは「呪文」。', 'Verb cards are spells.')}</b> {J('出しても場に残らない。その場で効いて消える。場がいっぱいでも使える。攻撃と体力の数字は無く、効果がカードの下に書いてある。', 'They do not stay on the field: they take effect at once and are gone. You can cast them even with a full field. They have no attack or health; the effect is written at the bottom.')}</p>
                                <p style={para}>{J('呪文は6種類: 撃つ(ユニット1体にダメージ)、なぎ払う(相手のユニット全部にダメージ)、治す(自分のリーダーを回復)、引く(カードを引く)、励ます(味方全部を強くする)、止める(相手のユニットを凍らせるか、手札に戻す)。コストが重いほど強い。', 'Six kinds: Bolt (damage one unit), Sweep (damage every rival unit), Mend (heal your leader), Draw (draw cards), Rally (strengthen your units), Stall (freeze a rival unit or send it back). Heavier cost, stronger effect.')}</p>
                                <p style={para}>{J('相手が呪文を出したとき「知ってる」と答えれば、その呪文は打ち消される。', 'When the rival casts a spell, answering that you know the word cancels it.')}</p>
                                <p style={para}>{J('カードの色は品詞で決まる。炎=動詞、土=名詞、風=形容詞、雷=副詞、水=熟語。', 'The colour shows the part of speech: flame = verb, earth = noun, wind = adjective, thunder = adverb, water = phrase.')}</p>
                                <p style={para}>{J('対戦が終わると「出た単語」で、その対戦に出た語を見直せる。意味は隠してあるので、思い出してから押す。', 'After a duel, open the word list to review the words that appeared. Meanings are hidden until you tap.')}</p>
                            </div>
                        )}

                        <div style={sec}>
                            {h2(pack ? 8 : 7, J('勝つコツ', 'Tips'))}
                            {([
                                J('序盤はコストの軽いカードから出し、場にユニットを並べる。', 'Early on, play cheap cards and build a board.'),
                                J('体力の多いユニットで、相手の弱いユニットを攻撃する。こちらは生き残り、相手だけ倒せる。', 'Attack weak rival units with your sturdy ones: yours survive, theirs do not.'),
                                J('「守護」を出しておくと、相手はリーダーを攻撃できなくなる。', 'A WARD unit stops the rival from reaching your leader.'),
                                J('相手の場にユニットがいなければ、全員でリーダーを攻撃する。', 'If the rival field is empty, send everything at the leader.'),
                                J('エナジーは次のターンに持ち越せない。使い切るつもりで出そう。', 'Energy does not carry over. Try to spend it all.'),
                            ]).map((x, i) => <p key={i} style={para}>・{x}</p>)}
                        </div>

                        <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
                            <button data-act="guide-play" disabled={!ready} onClick={() => { setView('home'); start(); }} style={{ flex: 1, minWidth: 200, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 18, letterSpacing: 1, borderRadius: 12, padding: '14px 0', cursor: 'pointer' }}>{t.play}</button>
                            <button onClick={() => { setView('home'); runDemo(); }} style={{ ...plate, flex: 1, minWidth: 200, color: '#FFF6C8', fontWeight: 900, fontSize: 16, padding: '14px 0', cursor: 'pointer' }}>{J('動く説明を見る', 'Watch the demo')}</button>
                        </div>
                    </div>
                </>,
            );
        }

        // ── 単語パックの入口は、2Dの街。建物が行き先(本人 2026-11-30「なにをすればいいのかよくわからない。導線が命。2Dの昔のRPGみたいな町を」)──
        if (pack && pool && prog.placed && !DEEP && !(net && net.role === 'host' && net.status !== 'playing')) {
            const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
            const gl = goalOf(pool, prog);
            const allN = pool.filter(c => inHall(prog, c.id)).length;
            const tutDone = !!load<number>(TUTOR_DONE_KEY, 0);
            const dc = dailyPick(pool);
            const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
            const dailyNew = !!dc && load<{ day: string }>(`duel:daily:v1:${pack.id}`, { day: '' }).day !== today;
            const nextKey = tutDone && !(JN && JN.tier < 1) ? 'duel' : 'practice';
            const spots: TownSpot[] = [
                { key: 'duel', label: [JN ? '道場' : '依頼を受ける', JN ? 'Dojo' : 'Take a job'], on: start },
                { key: 'zukan', label: [JN ? '図鑑館' : '図鑑', 'Collection'], badge: String(allN), on: () => setView('zukan') },
                { key: 'daily', label: [JN ? '宿屋' : 'きょうの1枚', JN ? 'Inn' : "Today's card"], badge: dailyNew ? 'NEW' : undefined, on: () => setTownDaily(true) },
                { key: 'practice', label: [JN ? '稽古場' : '練習', 'Practice'], on: startTutor },
                { key: 'record', label: [JN ? '札入れ' : '物語と鞄', JN ? 'Card case' : 'Story & bag'], on: () => setView(JN ? 'cards' : 'story') },
                { key: 'guide', label: ['ルール', 'Rules'], on: () => setView('guide') },
            ];
            const banterN = STORY_BANTER.length ? ((prog.matches || 0) * 3 + allN) % STORY_BANTER.length : -1;
            const voice = !JN && banterN >= 0 ? STORY_BANTER[banterN] : null;   // 街の声は糸の物語の人たち。旅の人には、下でホサクが話す
            // 建物の中。家具3つ(左・中・右)が、それぞれ機能の入口(本人 2026-11-30「建物の中も。ちゃんと本格的な機能がないと、はりぼて」)
            const PLACE_NAME: Record<string, [string, string]> = JN ? { duel: ['道場', 'The Dojo'], zukan: ['図鑑館', 'The Library'], daily: ['宿屋', 'The Inn'], record: ['札入れの蔵', 'The Card Vault'], practice: ['ホサクの稽古場', "Hosaku's Yard"] } : { duel: ['依頼所', 'The Guild'], zukan: ['図鑑の館', 'The Library'], daily: ['印刷室', 'The Print Room'], record: ['物語と鞄の家', 'The Story House'], practice: ['練習場', 'The Yard'] };
            spots.forEach(sp => { sp.place = PLACE_NAME[sp.key]; });
            const bagCards = fillDeck(prog, pool).map(id => pool.find(c => c.id === id)).filter(Boolean) as CardSpec[];
            const hallIdsT = pool.filter(c => inHall(prog, c.id)).map(c => c.id);
            const frayIds = frayDue(pack.id, hallIdsT, 5);
            const freshN = pool.filter(c => !prog.words[c.id] && !owned(prog, c.id)).length;
            const openP = (kind: PanelKind, ja: string, en: string, note?: string) => setTownPanel({ kind, title: J(ja, en), note });
            const rooms: TownRooms = {
                duel: [
                    { key: 'board', label: [jw('きょうの依頼'), "Today's jobs"], on: () => openP('board', jw('きょうの依頼'), "Today's jobs") },
                    { key: 'duel', label: [jw('依頼を受ける'), 'Take a job'], badge: `Lv ${floorOf(prog)}`, on: start },
                    { key: 'ledger', label: ['戦績', 'Record'], on: () => openP('ledger', '戦績', 'Record') },
                ],
                zukan: [
                    { key: 'zukan', label: [JN ? 'カード図鑑' : '図鑑', 'Collection'], badge: String(allN), on: () => setView('zukan') },
                    JN ? { key: 'mondex', label: ['モンスター図鑑', 'Monsters'], badge: String(JN.party), on: () => { window.location.href = '/word-duel/quest?dex=1'; } } : { key: 'cards', label: ['カードの一覧', 'All cards'], on: () => setView('cards') },
                    { key: 'fray', label: [jw('ほつれ直し'), 'Mending'], badge: frayIds.length ? String(frayIds.length) : undefined, on: () => {
                        const due = frayIds.map(id => pool.find(c => c.id === id)).filter(Boolean) as CardSpec[];
                        if (due.length) { frayHome.current = true; setFrayQ(due); } else openP('note', jw('ほつれ直し'), 'Mending', J(jw('いま、ほつれている言葉はない。おぼえた言葉は、日がたつとここに出てくる。'), 'Nothing to mend right now. Learned words come back here as days pass.'));
                    } },
                ],
                daily: [
                    { key: 'days', label: ['来た日', 'Days'], on: () => openP('calendar', '来た日', 'Days played') },
                    { key: 'daily', label: ['きょうの1枚', "Today's card"], badge: dailyNew ? 'NEW' : undefined, on: () => setTownDaily(true) },
                    { key: 'pack', label: ['10連パック', '10-pack'], on: () => { if (freshN) setComboOn(true); else openP('note', '10連パック', '10-pack', J('まだ見ていない言葉は、もう残っていない。', 'No unseen words are left.')); } },
                ],
                record: [
                    JN ? { key: 'cards', label: ['カードの一覧', 'All cards'], on: () => setView('cards') } : { key: 'story', label: ['物語を読む', 'Read the story'], on: () => setView('story') },
                    { key: 'bag', label: ['鞄の中', 'Your bag'], badge: String(bagCards.length), on: () => openP('bag', '鞄の中', 'Your bag') },
                    JN ? { key: 'classic', label: ['もとの町の物語', 'The old town'], on: () => setView('story') } : { key: 'talk', label: ['ラジオ', 'Radio'], on: () => openP('talk', '街の声', 'Word around town') },
                ],
                practice: [
                    { key: 'drill', label: ['意味当て', 'Meanings'], on: () => openP('drill', '意味当て', 'Meanings') },
                    { key: 'practice', label: ['練習の対戦', 'Practice duel'], on: startTutor },
                    { key: 'ear', label: ['聞き取り', 'Listening'], on: () => openP('ear', '聞き取り', 'Listening') },
                ],
            };
            // 旅の人は、ジムのバッジで建物が開く(森: 道場・図鑑館・札入れ / 港: 宿屋 / 塔: 広場 / 峠: 飛び級)。稽古場とルールは最初から
            if (JN) {
                const need: Record<string, number> = { duel: 1, zukan: 1, record: 1, daily: 2 };
                spots.forEach(sp => { const n = need[sp.key]; if (!n || JN!.tier >= n) return; sp.badge = lang === 'ja' ? 'まだ' : 'LOCKED'; delete rooms[sp.key]; sp.on = () => openP('note', sp.label[0], sp.label[1], J(`${J_LANDS[n - 1]}のジムに勝つと、ここが開く。`, 'Win the gym to open this.')); });
            }
            const jnTalk = !JN ? '' : JN.tier < 1 ? 'まだ町は静かだ。はじまりの森のジムに勝ったら、また来なさい。道場と図鑑館と札入れが開く。' : JN.tier < 2 ? '道場と図鑑館と札入れが開いた。道場では、デッキの20枚で島の人と戦える。港町のジムに勝てば、宿屋も開く。' : JN.tier < 3 ? '宿屋が開いた。きょうの1枚、きょうの10問、聞き流し。時計塔のジムに勝てば、広場で友だちと戦える。' : JN.tier < 4 ? '広場が開いた。リンクを送れば、友だちと あなたの20枚で戦える。雪の峠のジムの先に、飛び級の試験がある。' : '飛び級の試験が受けられる。10問中9問で、その帯の言葉をまとめて卒業だ。町は、もう全部きみのものだ。';
            return shell(
                <div style={{ minHeight: '100%', padding: narrow ? '10px 10px 40px' : '16px 20px 50px' }}>
                    <Town spots={spots} rooms={rooms} next={nextKey} lang={lang}
                        top={(
                            <div style={{ marginBottom: 10 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                    <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: narrow ? 24 : 32, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.5))' }}>WORD DUEL</div>
                                    {JN && <span data-town-name style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: narrow ? 14 : 17, letterSpacing: 2, color: '#FFF6C8', border: '1px solid #D4AF37', borderRadius: 999, padding: '2px 12px', background: 'rgba(11,9,7,0.6)' }}>{J_TOWN}</span>}
                                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                        <button data-act="leave" onClick={() => { if (window.history.length > 1) window.history.back(); else window.location.assign('/english'); }} style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 11, padding: '5px 10px', cursor: 'pointer' }}>‹ {J('サイトへ', 'Site')}</button>
                                        <button data-act="lite" onClick={toggleLite} style={{ ...plate, color: lite ? '#A7F3D0' : '#FFF2A8', fontWeight: 800, fontSize: 11, padding: '5px 10px', cursor: 'pointer' }}>{J('データ節約', 'Data saver')} {lite ? J('入', 'ON') : J('切', 'OFF')}</button>
                                        {langBtn}
                                    </div>
                                </div>
                                <div data-town-goal style={{ ...plate, marginTop: 8, padding: narrow ? '8px 12px' : '10px 16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                                        <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '1px 9px' }}>{J('いまのゴール', 'GOAL')}</span>
                                        <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 17 : 20, color: '#FFF6C8' }}>{J(`「${JN ? J_LANDS[gl.ch] : CHAPTERS[gl.ch].name[0]}」の ${gl.G} 語を、全部おぼえる`, `Learn all ${gl.G} words of ${CHAPTERS[gl.ch].name[1]}`)}</span>
                                        <span style={{ marginLeft: 'auto', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 18 : 22, color: '#fff' }}>{gl.g} <span style={{ fontSize: 13, color: '#F6C85F' }}>/ {gl.G}</span></span>
                                    </div>
                                    <div style={{ height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.16)', overflow: 'hidden', marginTop: 6 }}><div style={{ width: `${(gl.g / gl.G) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #F6C85F, #FFF6C8)' }} /></div>
                                    {(() => { const ne = JN ? null : nextEpisode(gl.g, gl.G); return ne ? <div data-town-next style={{ fontSize: 13, fontWeight: 800, color: '#F6C85F', marginTop: 5 }}>{ne.left > 0 ? J(`あと ${ne.left} 語で、次の話「${ne.title.replace(/^第\d+話　/, '')}」`, `${ne.left} more words to the next episode`) : J(`次の依頼で、「${ne.title.replace(/^第\d+話　/, '')}」が始まる`, 'The next episode starts with your next job')}</div> : null; })()}
                                    {JN && <div data-town-journey style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 7, fontSize: 13, fontWeight: 800, color: '#F6C85F' }}>
                                        <span>{J(`旅は 第${JN.li + 1}章 ${JN.land}`, `Journey: chapter ${JN.li + 1}`)}</span>
                                        <span style={{ display: 'inline-flex', gap: 3, marginLeft: 4 }}>{J_BADGE.map((b, i) => <span key={b} style={{ width: 20, height: 20, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10.5, fontWeight: 900, fontFamily: 'Georgia, serif', background: JN!.badges.includes(500 + i * 100) ? 'radial-gradient(circle at 35% 30%, #FFF6C8, #D4AF37)' : 'rgba(255,255,255,0.12)', color: JN!.badges.includes(500 + i * 100) ? '#2A1F08' : 'rgba(255,255,255,0.4)' }}>{b}</span>)}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 700 }}>{J(`仲間 ${JN.party}体`, `${JN.party} monsters`)}</span>
                                    </div>}
                                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>{J(`ぜんぶで ${allN} / ${pool.length} 語。${record.win} 勝 ${record.lose} 敗。`, `${allN} / ${pool.length} in total. ${record.win} wins, ${record.lose} losses.`)}</div>
                                </div>
                            </div>
                        )}
                        under={(
                            <div style={{ marginTop: 12 }}>
                                {JN && <>
                                    <style>{'[data-act="duel"][data-jn] { margin-top: 10px; background: linear-gradient(180deg, #EFE4C2, #C9B782) !important; border-color: #8A6A1C !important; } [data-act="duel"][data-jn="lock"] { display: none !important; }'}</style>
                                    <a data-act="journey-back" href="/word-duel/quest?back=1" className="duel-menu" style={{ display: 'flex', width: '100%', boxSizing: 'border-box', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', textDecoration: 'none', padding: narrow ? '13px 16px' : '16px 22px', borderRadius: 14, background: 'linear-gradient(180deg, #F6C85F, #B8941E)', border: '2px solid #FFF6C8', boxShadow: '0 10px 28px rgba(0,0,0,0.55)' }}>
                                        <span style={{ fontSize: 11, fontWeight: 900, color: '#FFF6C8', background: '#2A1F08', borderRadius: 999, padding: '2px 10px', flexShrink: 0 }}>{J('つぎ', 'NEXT')}</span>
                                        <span style={{ flex: 1 }}>
                                            <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 21 : 26, color: '#2A1F08' }}>{J('旅へ戻る', 'Back to the journey')}</span>
                                            <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(42,31,8,0.85)' }}>{J(`第${JN.li + 1}章 ${JN.land}の野原へ。町の門から、つづきを歩く。`, 'Walk on from the town gate.')}</span>
                                        </span>
                                        <span style={{ fontSize: 24, color: '#2A1F08' }}>›</span>
                                    </a>
                                </>}
                                <button data-act="duel" data-jn={JN ? (JN.tier < 1 ? 'lock' : 'on') : undefined} onClick={tutDone ? start : startTutor} className="duel-menu" style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', padding: narrow ? '13px 16px' : '16px 22px', borderRadius: 14, background: 'linear-gradient(180deg, #F6C85F, #B8941E)', border: '2px solid #FFF6C8', boxShadow: '0 10px 28px rgba(0,0,0,0.55), 0 0 26px rgba(246,200,95,0.6)' }}>
                                    <span style={{ fontSize: 11, fontWeight: 900, color: '#FFF6C8', background: '#2A1F08', borderRadius: 999, padding: '2px 10px', flexShrink: 0 }}>{JN ? J('道場', 'DOJO') : J('つぎ', 'NEXT')}</span>
                                    <span style={{ flex: 1 }}>
                                        <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 21 : 26, color: '#2A1F08' }}>{tutDone ? J(jw('依頼を受ける'), 'Take a job') : J('練習を1回だけ（1分）', 'One practice round (1 min)')}</span>
                                        <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(42,31,8,0.85)' }}>{tutDone ? J(`相手は Lv ${floorOf(prog)}。知ってる言葉は一撃。知らない言葉は、戦いながらおぼえる。`, `Rival Lv ${floorOf(prog)}. Words you know fall in one hit.`) : J('光っている所を押すだけ。', 'Just press what glows.')}</span>
                                    </span>
                                    <span style={{ fontSize: 24, color: '#2A1F08' }}>›</span>
                                </button>
                                {(() => {
                                    const ch = leapBandOf(prog, pool); if (ch === null || (JN && JN.tier < 4)) return null;
                                    const rest = pool.filter(c => chapterOf(c) === ch && !owned(prog, c.id));
                                    return (
                                        <button data-act="leap-open" onClick={() => { countStep('leap_open'); const sh = [...rest].map(c => ({ c, r: Math.random() })).sort((x, y) => x.r - y.r).map(x => x.c); setLeap({ ch, cards: sh.slice(0, LEAP_Q), rest }); }} style={{ ...plate, display: 'flex', width: '100%', boxSizing: 'border-box', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', marginTop: 10, padding: narrow ? '11px 16px' : '13px 22px' }}>
                                            <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '2px 10px', flexShrink: 0 }}>{J('10問', '10 Q')}</span>
                                            <span style={{ flex: 1 }}>
                                                <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 18 : 21, color: '#FFF6C8' }}>{J('飛び級', 'Skip ahead')}</span>
                                                <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,0.75)' }}>{J(`${bandWords(BANDS[ch])}が ${rest.length} 語残っている。10問中9問当てたら、まとめて卒業。`, `${rest.length} words left in the ${BANDS[ch]} band. Get 9 of 10 and they all graduate.`)}</span>
                                            </span>
                                            <span style={{ fontSize: 22, color: '#F6C85F' }}>›</span>
                                        </button>
                                    );
                                })()}
                                {(() => {
                                    // 新しい像が棚に並んだときだけ出る知らせ。押すと棚へ行き、次からは出ない
                                    const FIG: [string, number, string, string][] = [['you', 0, 'あなたの像', 'Your figure'], ['gray', 10, 'グレイの像', 'Gray'], ['ink', 30, 'インクの像', 'Ink']];
                                    const n = pool.filter(c => inHall(prog, c.id)).length, got = FIG.filter(x => n >= x[1]).length, seen = load<number>('duel:figures:seen:v1', 0);
                                    if (got <= seen || LITE || JN) return null;
                                    const fig = FIG[got - 1];
                                    return (
                                        <a data-act="town-figure" href="/english/duel/figures" onClick={() => { save('duel:figures:seen:v1', got); countStep('town_figure'); }} style={{ ...plate, display: 'flex', width: '100%', boxSizing: 'border-box', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', marginTop: 10, padding: narrow ? '9px 16px' : '11px 22px', textDecoration: 'none', border: '2px solid #F6C85F', boxShadow: '0 0 18px rgba(246,200,95,0.45)' }}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={`/duel/3d/thumb-${fig[0]}.webp`} alt="" style={{ width: 38, height: 57, objectFit: 'cover', borderRadius: 7, flexShrink: 0, border: '1px solid rgba(255,255,255,0.4)' }} />
                                            <span style={{ flex: 1 }}>
                                                <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 17 : 20, color: '#FFF6C8' }}>{J(`${fig[2]}が、棚に並んだ`, `${fig[3]} is on the shelf`)}</span>
                                                <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,0.75)' }}>{J('3Dの像。指で回して眺められる。', 'A 3D figure you can turn around.')}</span>
                                            </span>
                                            <span style={{ fontSize: 22, color: '#F6C85F' }}>›</span>
                                        </a>
                                    );
                                })()}
                                {SIMPLE && (
                                    <a data-act="town-report" href="/word-duel/report" onClick={() => countStep('town_report')} style={{ ...plate, display: 'flex', width: '100%', boxSizing: 'border-box', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', marginTop: 10, padding: narrow ? '11px 16px' : '13px 22px', textDecoration: 'none' }}>
                                        <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '2px 10px', flexShrink: 0 }}>{J('きろく', 'LOG')}</span>
                                        <span style={{ flex: 1 }}>
                                            <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 18 : 21, color: '#FFF6C8' }}>{J('きろくを見る', 'Your record')}</span>
                                            <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,0.75)' }}>{J('おぼえた言葉と、まちがえた言葉。先生に送れる。', 'Words you know and words you missed. You can send it to your teacher.')}</span>
                                        </span>
                                        <span style={{ fontSize: 22, color: '#F6C85F' }}>›</span>
                                    </a>
                                )}
                                <a data-act="ten" href="/word-duel/10" onClick={() => countStep('town_ten')} style={{ ...plate, display: SIMPLE || (JN && JN.tier < 2) ? 'none' : 'flex', width: '100%', boxSizing: 'border-box', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', marginTop: 10, padding: narrow ? '11px 16px' : '13px 22px', textDecoration: 'none' }}>
                                    <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '2px 10px', flexShrink: 0 }}>{J('1分', '1 MIN')}</span>
                                    <span style={{ flex: 1 }}>
                                        <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 18 : 21, color: '#FFF6C8' }}>{J('きょうの10問', "Today's 10")}</span>
                                        <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,0.75)' }}>{J('きょうは全員、同じ10問。点を友だちに送って、勝ち負けをつける。', 'Everyone gets the same 10 today. Send your score to a friend.')}</span>
                                    </span>
                                    <span style={{ fontSize: 22, color: '#F6C85F' }}>›</span>
                                </a>
                                <a data-act="town-listen" href="/word-duel/listen" onClick={() => countStep('town_listen')} style={{ ...plate, display: SIMPLE || (JN && JN.tier < 2) ? 'none' : 'flex', width: '100%', boxSizing: 'border-box', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', marginTop: 10, padding: narrow ? '11px 16px' : '13px 22px', textDecoration: 'none' }}>
                                    <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '2px 10px', flexShrink: 0 }}>{J('耳', 'EAR')}</span>
                                    <span style={{ flex: 1 }}>
                                        <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 18 : 21, color: '#FFF6C8' }}>{J('聞き流し', 'Listen')}</span>
                                        <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,0.75)' }}>{J('いま鍛えている語だけを、流しっぱなしにする。10分・30分・60分。', 'Only the words you are training, on a loop. 10, 30 or 60 minutes.')}</span>
                                    </span>
                                    <span style={{ fontSize: 22, color: '#F6C85F' }}>›</span>
                                </a>
                                <button data-act="friend" onClick={createRoom} style={{ ...plate, display: JN && JN.tier < 3 ? 'none' : 'flex', width: '100%', alignItems: 'center', gap: 12, textAlign: 'left', cursor: 'pointer', marginTop: 10, padding: narrow ? '11px 16px' : '13px 22px' }}>
                                    <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '2px 10px', flexShrink: 0 }}>{J('2人で', 'VS')}</span>
                                    <span style={{ flex: 1 }}>
                                        <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 18 : 21, color: '#FFF6C8' }}>{J('友だちと対戦', 'Play a friend')}</span>
                                        <span style={{ display: 'block', fontSize: 12.5, color: 'rgba(255,255,255,0.75)' }}>{J('リンクを送るだけ。相手は登録も準備もいらない。あなたの鞄の20枚で戦う。', 'Just send a link. Your friend needs no sign-up.')}</span>
                                    </span>
                                    <span style={{ fontSize: 22, color: '#D4AF37' }}>›</span>
                                </button>
                                <Missions pack={pack.id} lang={lang} narrow={narrow} />
                                {JN && (
                                    <div data-town-guide style={{ ...plate, marginTop: 10, padding: '8px 12px', display: 'flex', gap: 10, alignItems: 'center' }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, border: '2px solid #D4AF37', background: '#1B1408 center 14% / cover no-repeat url(/quest/haru.webp)' }} />
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ fontSize: 11, fontWeight: 900, color: '#F6C85F' }}>ホサク</div>
                                            <div style={{ fontSize: narrow ? 13 : 14.5, lineHeight: 1.5, color: '#FFFDF2' }}>{jnTalk}</div>
                                        </div>
                                    </div>
                                )}
                                {voice && STORY_CAST[voice.w] && (
                                    <div data-town-voice style={{ ...plate, marginTop: 10, padding: '8px 12px', display: 'flex', gap: 10, alignItems: 'center' }}>
                                        <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, border: '2px solid #D4AF37', background: `#1B1408 center 14% / cover no-repeat url(/duel/story/${STORY_CAST[voice.w].art}.webp)` }} />
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ fontSize: 11, fontWeight: 900, color: '#F6C85F' }}>{STORY_CAST[voice.w].ja}</div>
                                            <div style={{ fontSize: narrow ? 13 : 14.5, lineHeight: 1.5, color: '#FFFDF2' }}>{voice.ja}</div>
                                        </div>
                                    </div>
                                )}
                                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 12, fontSize: 12.5 }}>
                                    {JN ? <button data-act="classic-on" onClick={() => { try { localStorage.setItem(J_CLASSIC, '1'); } catch { /* 同上 */ } setJn(null); }} style={{ border: 'none', background: 'transparent', color: '#D8CBA0', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>{J('もとの町で遊ぶ', 'Classic town')}</button>
                                        : jnHas ? <button data-act="classic-off" onClick={() => { try { localStorage.removeItem(J_CLASSIC); } catch { /* 同上 */ } setJn(readJourney()); }} style={{ border: 'none', background: 'transparent', color: '#F6C85F', fontWeight: 900, textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>{J('旅の町に戻す', 'Journey town')}</button> : null}
                                    <button data-act="cards" onClick={() => setView('cards')} style={{ border: 'none', background: 'transparent', color: '#D8CBA0', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>{J('カードの一覧', 'All cards')}</button>
                                    <a data-act="catch" href="/english/duel/catch" style={{ color: '#F6C85F', fontWeight: 900, textDecoration: 'underline' }}>{J('つかまえる(試作)', 'Catch words (beta)')}</a>
                                    <a data-act="story-all" href="/english/duel/story" style={{ color: '#D8CBA0', textDecoration: 'underline' }}>{J('物語を通しで見る', 'Watch the whole story')}</a>
                                    <a data-act="rush" href="/english/duel/rush" style={{ color: '#F6C85F', fontWeight: 900, textDecoration: 'underline' }}>{J('1分勝負(試作)', '60-second rush (beta)')}</a>
                                    {worldHref && <button onClick={() => { window.location.href = worldHref; }} style={{ border: 'none', background: 'transparent', color: '#D8CBA0', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>{J('はじまりの中庭(3D)', 'The First Court (3D)')}</button>}
                                    {!narrow && <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.5)' }}>{J('建物を押すと、中に入れる', 'Tap a building to go inside')}</span>}
                                </div>
                            </div>
                        )} />
                    {townPanel && (
                        <TownPanel kind={townPanel.kind} title={townPanel.title} note={townPanel.note} lang={lang} packId={pack.id} onClose={() => setTownPanel(null)}
                            stats={{ win: record.win, lose: record.lose, streak: streakOf(pack.id).cur, best: streakOf(pack.id).best, matches: prog.matches || 0, lv: floorOf(prog), hall: allN, total: pool.length }}
                            words={bagCards.map(c => ({ id: c.id, word: c.word || '', ja: c.ja || '', text: c.text, lineJa: c.lineJa }))}
                            choices={id => { const c = pool.find(x => x.id === id); return c ? choicesFor(c, pool) : []; }}
                            say={id => { const c = pool.find(x => x.id === id); if (c) speakWord(c); }}
                            talk={voice && STORY_CAST[voice.w] ? { name: lang === 'ja' ? STORY_CAST[voice.w].ja : (STORY_CAST[voice.w] as { en?: string }).en || STORY_CAST[voice.w].ja, art: `/duel/story/${STORY_CAST[voice.w].art}.webp`, text: lang === 'ja' ? voice.ja : voice.en || voice.ja } : undefined}>
                            <Missions pack={pack.id} lang={lang} narrow={narrow} />
                        </TownPanel>
                    )}
                    {comboOn && !game && (
                        <Combo pool={pool} prog={prog} onClose={() => { setComboOn(false); settleDeck(); }}
                            onKnow={c => updateProg(pr => ({ ...pr, words: { ...pr.words, [c.id]: { seen: 1, ok: ['c1'], miss: 0 } } }))}
                            onDont={c => updateProg(pr => ({ ...pr, words: { ...pr.words, [c.id]: { seen: 1, ok: [], miss: 0 } }, loot: [...(pr.loot || []).filter(x => x !== c.id), c.id] }))} />
                    )}
                    {townDaily && dc && (
                        <div data-act="town-daily" onClick={() => setTownDaily(false)} style={{ position: 'fixed', inset: 0, zIndex: 30, background: 'rgba(6,4,2,0.86)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
                            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 560 }}>
                                <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 20, color: '#FFF6C8', textAlign: 'center' }}>{J('印刷室', 'The Print Room')}</div>
                                <DailyCard pack={pack.id} card={dc} lang={lang} narrow={narrow} art={c => artFor(c as CardSpec)} inHall={inHall(prog, dc.id)}
                                    onKnow={() => { countStep('daily_know'); updateProg(pr => ({ ...pr, words: { ...pr.words, [dc.id]: { seen: (pr.words[dc.id]?.seen || 0) + 1, ok: ['d1'], miss: pr.words[dc.id]?.miss || 0 } }, deck: pr.deck.filter(x => x !== dc.id) })); }}
                                    onShare={typeof window !== 'undefined' && /toniolab\.com$/.test(window.location.hostname) ? () => { void shareCard(dc as XCard); } : undefined} />
                                <div style={{ textAlign: 'center', marginTop: 14 }}><button onClick={() => setTownDaily(false)} style={{ ...plate, color: '#FFF2A8', fontWeight: 900, fontSize: 15, padding: '10px 26px', cursor: 'pointer' }}>{J('街へ戻る', 'Back to town')}</button></div>
                            </div>
                        </div>
                    )}
                </div>,
            );
        }

        // ── 入口 ──
        const waiting = net && net.role === 'host' && net.status !== 'playing';
        const link = waiting ? `${window.location.origin}/english/duel/guest?room=${net.code}` : '';
        return shell(
            <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                {/* 右に大きく、自分のリーダーの絵 */}
                {ART['leader-you'] && <div style={{ position: 'absolute', right: narrow ? '-20%' : '2%', top: narrow ? 40 : '8%', width: narrow ? '90%' : '46%', aspectRatio: '1 / 1', backgroundImage: `url(${ART['leader-you']})`, backgroundSize: 'cover', borderRadius: '50%', opacity: narrow ? 0.4 : 0.95, maskImage: 'radial-gradient(circle, #000 52%, transparent 72%)', WebkitMaskImage: 'radial-gradient(circle, #000 52%, transparent 72%)', pointerEvents: 'none' }} />}
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px' }}>
                    <div style={{ ...plate, padding: '6px 14px', fontSize: 12, fontWeight: 800, letterSpacing: 1, color: '#FFF2A8' }}>{t.record} <b style={{ color: '#fff', fontSize: 15 }}>{record.win}</b> {t.win} <b style={{ color: '#fff', fontSize: 15 }}>{record.lose}</b> {t.lose}</div>
                    {pack && <button data-act="leave" onClick={() => { if (window.history.length > 1) window.history.back(); else window.location.assign('/english'); }} style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 12, padding: '6px 14px', cursor: 'pointer' }}>‹ {lang === 'ja' ? 'サイトへ戻る' : 'Back to site'}</button>}
                    <button data-act="lite" onClick={toggleLite} title={lang === 'ja' ? '曲を止め、絵を軽い版にして、通信量を抑える' : 'No music, lighter art, less data'} style={{ ...plate, marginLeft: 'auto', color: lite ? '#A7F3D0' : 'rgba(255,242,168,0.7)', borderColor: lite ? '#34D399' : '#D4AF37', fontWeight: 800, fontSize: 12, padding: '6px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>{lang === 'ja' ? `データ節約 ${lite ? '入' : '切'}` : `DATA SAVER ${lite ? 'ON' : 'OFF'}`}</button>
                    <div>{langBtn}</div>
                </div>

                <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: narrow ? '10px 18px 30px' : '0 6% 40px', maxWidth: 620 }}>
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 6, color: '#F6C85F' }}>{DEEP ? 'EIGODAMASHII · C2' : pack ? 'TONIO LAB' : reading ? 'TOEIC L&R · PART 5-7' : 'EIGODAMASHII'}</div>
                    <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: narrow ? Math.min(52, Math.floor(scr.w / 9.5)) : 84, lineHeight: 1, letterSpacing: 3, background: DEEP ? 'linear-gradient(180deg, #FFE4E6 0%, #FB7185 42%, #9F1239 56%, #FB7185 100%)' : gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: DEEP ? 'drop-shadow(0 4px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 30px rgba(225,29,72,0.7))' : 'drop-shadow(0 4px 0 rgba(0,0,0,0.5)) drop-shadow(0 0 26px rgba(246,200,95,0.55))' }}>{DEEP ? 'DEEP DUEL' : pack ? 'WORD DUEL' : reading ? 'READING DUEL' : 'CARD DUEL'}</div>
                    <div style={{ width: narrow ? 220 : 380, height: 2, margin: '12px 0 10px', background: 'linear-gradient(90deg, #FFF2A8, transparent)' }} />
                    {pack && <div style={{ display: 'inline-block', alignSelf: 'flex-start', marginBottom: 8, padding: '4px 12px', borderRadius: 999, border: '1px solid #F6C85F', background: 'rgba(20,14,4,0.7)', fontSize: 13, fontWeight: 900, letterSpacing: 1, color: '#FFF6C8' }}>{lang === 'ja' ? pack.titleJa : pack.title} · {pack.cards.filter(c => !c.extra).length} {lang === 'ja' ? '語' : 'words'}</div>}
                    <div style={{ fontSize: narrow ? 14 : 17, lineHeight: 1.7, color: '#FFFDF2', textShadow: '0 1px 3px #000', maxWidth: 480 }}>{DEEP ? (lang === 'ja' ? '日本語は出ない。英語の定義だけで戦う。似た語の定義4つから正しい1つを見切ろう。進化の印3つで殿堂入り。日本語が開くのは、そのあとだ。' : 'No Japanese. You fight with English definitions only. Pick the right one out of four near-identical definitions. Three marks put a word in the Hall, and only then does the Japanese open.') : pack ? (lang === 'ja' ? '1枚が1語のカードゲーム。出すたびに声が鳴り、英文の中でその語が光る。遊ぶうちに、よく出る単語が自然と残る。' : 'One card, one word. Every card you play is spoken aloud and the word lights up inside its line. Play, and the must-know work words stick.') : reading ? (lang === 'ja' ? '読む速さがそのまま力になる。英文を読み解いて力を呼び、相手の封書を破ろう。' : 'Your reading speed is your power. Read to summon it, and break the rival seals.') : t.pitch}</div>

                    {/* 読解モード: 3つの Part が、対戦の何になるか */}
                    {reading && (
                        <div data-reading-rules style={{ marginTop: 18, display: 'grid', gridTemplateColumns: narrow ? '1fr' : 'repeat(3, 1fr)', gap: 10 }}>
                            {([
                                [5, '#34D399', lang === 'ja' ? '詠唱' : 'Incantation', lang === 'ja' ? 'ターンの頭に短文の空所。速く当てるほどエナジーが湧く。' : 'A sentence blank each turn. Faster means more energy', lang === 'ja' ? '12秒で +2' : '+2 in 12s'],
                                [6, '#F6C85F', lang === 'ja' ? '覚醒' : 'Awakening', lang === 'ja' ? '長文の空所を解けば、ユニットが目覚める。' : 'Fill a passage blank to awaken a unit', '+2 / +2'],
                                [7, '#FB7185', lang === 'ja' ? '封書' : 'Sealed Letters', lang === 'ja' ? '相手の封書を読み解き、封印を破る。放っておけば呪いが発動。' : 'Read the rival letters and break the seals before they trigger', lang === 'ja' ? '解けば反撃' : 'Break to strike back'],
                            ] as const).map(([p, c, name, text, tag], i) => (
                                <div key={p} style={{ ...plate, position: 'relative', padding: narrow ? '10px 12px' : '14px 14px 12px', display: 'flex', flexDirection: narrow ? 'row' : 'column', gap: narrow ? 12 : 4, alignItems: narrow ? 'center' : 'flex-start', borderColor: c, boxShadow: `0 10px 24px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,242,168,0.18), 0 0 18px ${c}44`, animation: `duel-fadeup .5s ease-out ${0.1 + i * 0.08}s both` }}>
                                    <span style={{ position: 'relative', flexShrink: 0, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <span style={{ position: 'absolute', inset: 5, transform: 'rotate(45deg)', borderRadius: 3, border: '1.5px solid #FFF6C8', background: `radial-gradient(circle at 35% 30%, #fff, ${c} 45%, #2A1F08 130%)`, boxShadow: `0 0 12px ${c}` }} />
                                        <span style={{ position: 'relative', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 12, color: '#2A1F08' }}>{p}</span>
                                    </span>
                                    <span style={{ minWidth: 0 }}>
                                        <span style={{ display: 'block', fontSize: 9, fontWeight: 900, letterSpacing: 3, color: c }}>PART {p}</span>
                                        <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: narrow ? 19 : 24, lineHeight: 1.15, color: '#FFF6C8' }}>{name}</span>
                                        <span style={{ position: 'absolute', right: 8, top: 8, fontSize: 10, fontWeight: 900, letterSpacing: 1, color: '#2A1F08', background: c, borderRadius: 3, padding: '1px 6px', whiteSpace: 'nowrap' }}>{tag}</span>
                                        <span style={{ display: 'block', marginTop: 3, fontSize: 12, lineHeight: 1.55, color: 'rgba(255,253,242,0.8)' }}>{text}</span>
                                    </span>
                                </div>
                            ))}
                            {pool && !bank && <div style={{ fontSize: 12, color: '#FFF2A8' }}>{lang === 'ja' ? '問題を読み込み中...' : 'Loading questions...'}</div>}
                        </div>
                    )}

                    {/* 単語パック: 勇者のレベルと、次にやること */}
                    {pack && pool && (() => {
                        const hallN = pool.filter(c => owned(prog, c.id)).length;   // 手にした言葉(掌握と殿堂)
                        const chs = [...new Set(pool.map(chapterOf))].sort((x, y) => x - y);
                        const bossCh = chs.find(ch => !prog.bosses.includes(ch) && (ch < prog.start || pool.filter(c => chapterOf(c) === ch && owned(prog, c.id)).length >= Math.ceil(pool.filter(c => chapterOf(c) === ch).length * BOSS_NEED)));
                        const allDone = chs.every(ch => prog.bosses.includes(ch));
                        const todo = !prog.placed ? { text: lang === 'ja' ? '空の鞄に言葉を詰めてもらう。10枚見るだけで、あなたに合う20枚が決まる。' : 'Take the placement test (about 2 minutes).', on: () => openSort() }
                            : allDone ? { text: lang === 'ja' ? '全部の章をクリアした。残りの語を殿堂に入れよう。' : 'All chapters cleared. Fill the Hall.', on: start }
                                : { text: lang === 'ja' ? jw('依頼を受ける。終わったら、覚えた札を押して《最終試験》。') : 'Take a job, then look back and evolve the words you learned.', on: start };
                        return (
                            <div data-hero style={{ ...plate, marginTop: 16, padding: '12px 16px' }}>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                                    <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 24, color: '#FFF6C8' }}>{lang === 'ja' ? '階位' : 'Rank'} Lv {rankOf(hallN)}</span>
                                    <span style={{ fontSize: 13, fontWeight: 900, color: '#2A1F08', background: gold, borderRadius: 999, padding: '1px 10px' }}>{heroTitle(hallN, pool.length)}</span>
                                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>{lang === 'ja' ? `手にした言葉 ${hallN} /${pool.length}` : `${hallN} / ${pool.length} words won`}</span>
                                    <span style={{ fontSize: 13, fontWeight: 900, color: '#FDA4AF' }}>{lang === 'ja' ? jw(`依頼 ${floorOf(prog)}件目`) : `Job ${floorOf(prog)}`}</span>
                                </div>
                                <div style={{ height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.14)', overflow: 'hidden', margin: '7px 0 9px' }}><div style={{ width: `${(hallN / pool.length) * 100}%`, height: '100%', background: '#F6C85F' }} /></div>
                                <button data-act="todo" onClick={todo.on} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, textAlign: 'left', border: '1px solid #10B981', background: 'rgba(16,185,129,0.16)', color: '#fff', borderRadius: 8, padding: '8px 12px', cursor: 'pointer' }}>
                                    <span style={{ fontSize: 11, fontWeight: 900, color: '#fff', background: '#047857', borderRadius: 4, padding: '1px 7px', flexShrink: 0 }}>{lang === 'ja' ? '次にやること' : 'NEXT'}</span>
                                    <span style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.45 }}>{todo.text}</span>
                                    <span style={{ marginLeft: 'auto', fontSize: 18, color: '#6EE7B7' }}>›</span>
                                </button>
                            </div>
                        );
                    })()}
                    {pack && pool && prog.placed && !DEEP && (() => { const dc = dailyPick(pool); return dc ? <DailyCard pack={pack.id} card={dc} lang={lang} narrow={narrow} art={c => artFor(c as CardSpec)} inHall={inHall(prog, dc.id)}
                        onKnow={() => { countStep('daily_know'); updateProg(pr => ({ ...pr, words: { ...pr.words, [dc.id]: { seen: (pr.words[dc.id]?.seen || 0) + 1, ok: ['d1'], miss: pr.words[dc.id]?.miss || 0 } }, deck: pr.deck.filter(x => x !== dc.id) })); }}
                        onShare={typeof window !== 'undefined' && /toniolab\.com$/.test(window.location.hostname) ? () => { void shareCard(dc as XCard); } : undefined} /> : null; })()}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24 }}>
                        {menu.filter(m => !(pack && m.key === 'online') && !(reading && (m.key === 'online' || m.key === 'world'))).map(m => (
                            <button key={m.key} data-act={m.key} disabled={m.off} onClick={m.on} className="duel-menu" style={{ ...plate, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', cursor: m.off ? 'default' : 'pointer', opacity: m.off ? 0.5 : 1, padding: m.main ? '16px 18px' : '11px 18px',
                                ...(m.main ? { background: 'linear-gradient(180deg, #F6C85F, #B8941E)', border: '2px solid #FFF6C8', boxShadow: '0 10px 28px rgba(0,0,0,0.55), 0 0 26px rgba(246,200,95,0.6)' } : {}) }}>
                                <svg width={m.main ? 40 : 30} height={m.main ? 40 : 30} viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path d={m.icon} fill={m.main ? '#2A1F08' : '#F6C85F'} /></svg>
                                <span style={{ flex: 1 }}>
                                    <span style={{ display: 'block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: m.main ? 26 : 19, letterSpacing: 1, color: m.main ? '#2A1F08' : '#FFF6C8' }}>{m.title}</span>
                                    <span style={{ display: 'block', fontSize: 12, marginTop: 1, color: m.main ? 'rgba(42,31,8,0.85)' : 'rgba(255,255,255,0.72)' }}>{m.sub}</span>
                                </span>
                                <span style={{ fontSize: 22, color: m.main ? '#2A1F08' : '#D4AF37' }}>›</span>
                            </button>
                        ))}
                    </div>
                    {pool === null && <div style={{ marginTop: 14, fontSize: 13, color: '#FFF2A8' }}>{t.loading}</div>}
                    {pool && pool.length < minPool && <div style={{ marginTop: 14, fontSize: 13, color: '#FCA5A5' }}>{t.loadFail}</div>}
                </div>

                {/* 通信対戦の部屋を作ったあと: 招待リンク */}
                {waiting && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 20, background: 'rgba(8,6,2,0.84)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                        <div style={{ ...plate, padding: 22, maxWidth: 520, width: '100%', textAlign: 'center', boxSizing: 'border-box' }}>
                            {net.status === 'error' ? <div style={{ fontSize: 15, fontWeight: 800, color: '#FCA5A5' }}>{net.msg}</div> : (
                                <>
                                    <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 4, color: '#F6C85F' }}>{t.room}</div>
                                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 52, letterSpacing: 10, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{net.code}</div>
                                    <div style={{ fontSize: 13, lineHeight: 1.7, color: '#fff', margin: '4px 0 10px' }}>{t.roomHelp}</div>
                                    <div data-link style={{ fontFamily: 'monospace', fontSize: 13, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(212,175,55,0.6)', borderRadius: 8, padding: '9px 10px', wordBreak: 'break-all', userSelect: 'all', color: '#FFF6C8' }}>{link}</div>
                                    <div data-invite-qr style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                                        <div style={{ background: '#fff', padding: 8, borderRadius: 10, lineHeight: 0 }}><QRCodeSVG value={link} size={narrow ? 104 : 128} /></div>
                                        <div style={{ textAlign: 'left', fontSize: 13, lineHeight: 1.7, color: '#FFF6C8' }}>{LANG === 'ja' ? <>となりにいるなら、<br />相手のスマホで読ませる。</> : <>Sitting together?<br />Let them scan this.</>}</div>
                                    </div>
                                    <div style={{ marginTop: 12, fontSize: 14, fontWeight: 800, color: '#6EE7B7', animation: 'duel-chev 1.4s ease-in-out infinite' }}>{t.waiting}</div>
                                </>
                            )}
                            <div style={{ marginTop: 14, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                                {net.status !== 'error' && <a data-act="invite-line" href={`https://line.me/R/share?text=${encodeURIComponent((LANG === 'ja' ? 'WORD DUEL で対戦しよう。開くだけで始まる(登録なし)' : 'Play me at WORD DUEL. Just open the link.') + '\n' + link)}`} target="_blank" rel="noopener noreferrer" onClick={() => countStep('friend_line')} style={{ ...btn(true), background: '#06C755', color: '#fff', textDecoration: 'none', border: '2px solid rgba(255,255,255,0.4)' }}>{LANG === 'ja' ? 'LINEで送る' : 'Send on LINE'}</a>}
                                {net.status !== 'error' && typeof navigator !== 'undefined' && !!navigator.share && <button data-act="invite-sheet" style={btn(false)} onClick={() => { navigator.share({ text: LANG === 'ja' ? 'WORD DUEL で対戦しよう。開くだけで始まる(登録なし)' : 'Play me at WORD DUEL. Just open the link.', url: link }).then(() => countStep('friend_sheet')).catch(() => { /* やめた */ }); }}>{LANG === 'ja' ? 'ほかで送る' : 'Share'}</button>}
                                {net.status !== 'error' && <button style={btn(true)} onClick={() => { navigator.clipboard?.writeText(link).catch(() => { /* 写せない端末 */ }); }}>{t.copy}</button>}
                                <button style={btn(false)} onClick={leaveNet}>{t.cancel}</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>,
        );
    }

    // ── 対戦(画面全体を盤面にする)──
    const g = game;
    const me = g.sides[0], foe = g.sides[1];
    const myTurn = g.active === 0 && g.winner === null;
    const b = BT[lang];
    // 狭い画面(スマホなど)では、幅 760 の盤面を組んでから全体を縮めて収める。部品を1つずつ詰め直すより崩れない
    // 縦長の画面(スマホ)は専用の配置: 幅 480 で組む。駒は横5体が入る大きさ、END TURN は右下、手札は幅いっぱい
    const portrait = scr.w < 700 && scr.w < scr.h * 0.8;
    const zoom = Math.min(1, Math.max(0.2, (scr.w || 760) / (portrait ? 480 : 760)));   // 幅が一瞬 0 になっても割り算が壊れないように
    zoomRef.current = zoom;
    const SW = Math.round(scr.w / zoom), SH = Math.round(scr.h / zoom);
    const leaderS = portrait ? 84 : Math.round(Math.max(60, Math.min(SH * 0.125, SW * 0.11, 112)));
    const handW = portrait ? 100 : Math.round(Math.max(96, Math.min(SW / 9.5, SH * 0.2, 150)));
    const handH = Math.round(handW * CH / CW);
    const handPeek = handH + (portrait ? 8 : 12);                       // 画面の下から覗く高さ
    // 駒の大きさ。背の低い画面でも、自分の駒とその下の名前(2行)が、自分のリーダーに重ならない大きさまで(本人 2026-11-28「見切れてるのとかイージーミスはなしで」)
    const tokenW = portrait ? 84 : Math.round(Math.max(40, Math.min(SW / 9.2, (SH - handPeek - Math.min(SH * 0.125, 112) * 3.2) / 3.25, ((SH - handPeek) / 2 - leaderS * 1.25 - 6) / 1.82, 132)));
    const tokenH = Math.round(tokenW * 1.24);
    const peekW = Math.round(Math.max(110, Math.min(SW * 0.2, (SH * 0.5) * CW / CH, (SH - 16 - 190) * CW / CH, 330)));   // 左に出す拡大カードの幅
    const selUnit = sel !== null ? me.field.find(u => u.uid === sel) : undefined;
    const legal = myTurn && selUnit && canAttack(g, selUnit) ? targetsFor(g, selUnit) : { units: [] as number[], leader: false };
    const idle = myTurn && !me.hand.some((_, i) => canPlay(g, i)) && !me.field.some(u => canAttack(g, u)) && !g.reading?.docs.length && !me.field.some(u => canEvolve(g, u));
    const shown = preview || selUnit?.card || null;
    const midY = portrait ? Math.round((64 + leaderS + 34 + (SH - handPeek - 30 - leaderS - 10)) / 2) : Math.round((leaderS * 1.45 + (SH - handPeek - leaderS * 1.55)) / 2);                                        // 盤面の中心(手札の分だけ上に寄せる)
    const rowGap = Math.round(tokenH * (portrait ? 0.62 : 0.34));
    const AR = ARENAS[arena % ARENAS.length];
    const tall = portrait && !!ART[`${AR.img}-tall`];                 // スマホの縦長の画面には、縦長の絵を使う
    const boardKey = tall ? `${AR.img}-tall` : AR.img;
    const own = !!ART[boardKey];                                        // その舞台の絵が有るか(無ければ草原の絵で代わりをする)
    const aspect = tall ? 2 / 3 : 1.5;
    const bgCy = own ? (tall ? AR.tcy : AR.cy) : 0.5;
    // 絵の大きさ。絵の中の魔法陣を midY に置いたまま、画面を覆える大きさにする(魔法陣が絵の中心から外れている分だけ大きく)
    const bgH = Math.max(SW / aspect, 2 * Math.max(midY, SH - midY) * (1 / (1 - 2 * Math.abs(0.5 - bgCy)) + 0.03));
    const bgW = bgH * aspect;
    // 盤面の絵: 小さい版(幅 1280 / 縦長 900)で足りる画面ではそちら。大きな画面だけ元の絵
    const boardBig = scr.w * (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1) > 1600 && !lite;
    const boardSrc = pic(boardKey, boardBig) || pic('board', boardBig);
    const ringF = own ? (tall ? AR.tring : AR.ring) : null;
    const circ = ringF ? bgW * ringF * 0.86 : Math.min(SW * 0.6, SH * 0.82);   // 重ねる魔法陣の直径(絵に描かれた輪の少し内側)
    const sq = 1;
    const ringR = portrait ? 40 : Math.round(Math.max(40, Math.min(SH * 0.085, 66)));

    const row = (side: 0 | 1) => (
        <div style={{ position: 'absolute', left: 0, right: 0, top: side === 1 ? midY - rowGap / 2 - tokenH - 16 : midY + rowGap / 2, height: tokenH + 44, display: 'flex', gap: g.sides[side].field.length > 1 ? Math.max(0, Math.min(Math.round(tokenW * 0.3), Math.floor((SW - 16 - g.sides[side].field.length * tokenW) / (g.sides[side].field.length - 1)))) : 0, justifyContent: 'center', alignItems: 'flex-start' }}>
            {g.sides[side].field.map(u => {
                const mine = side === 0;
                const isTarget = !mine && legal.units.includes(u.uid);
                const ready = mine && myTurn && canAttack(g, u);
                const lg = lunge?.uid === u.uid ? lunge : null;
                return (
                    <div key={u.uid} style={{ position: 'relative', zIndex: lg ? 25 : 1, transform: lg ? `translate(${lg.dx}px, ${lg.dy}px) scale(1.15)` : 'none', transition: lg ? 'transform .2s cubic-bezier(.5,-0.3,.8,.6)' : 'transform .3s ease-out' }}>
                        {/* 読解モード: 進化できる駒の上に金の札。押すと Part 6 の1問 */}
                        {mine && myTurn && canEvolve(g, u) && !busy.current && (
                            // 覚醒の紋章: 駒の右肩に、金の菱形。押すと試練(Part 6)
                            <button data-evolve={u.uid} onClick={e => { e.stopPropagation(); if (g.reading) openEvolve(u.uid); else if (pack) openAwaken(u.uid); else perform({ type: 'evolve', uid: u.uid, ok: true }); }} title={b.evolve} style={{ position: 'absolute', left: Math.round(tokenW * 0.74), top: -Math.round(tokenW * 0.12), zIndex: 3, width: Math.round(tokenW * 0.46), height: Math.round(tokenW * 0.46), padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', animation: 'duel-pulse 1.2s ease-in-out infinite' }}>
                                <span style={{ position: 'absolute', inset: '14%', transform: 'rotate(45deg)', borderRadius: 4, border: '2px solid #FFF6C8', background: 'radial-gradient(circle at 35% 30%, #FFFBEB 0%, #F6C85F 40%, #8C6D0F 100%)', boxShadow: '0 0 16px 4px rgba(246,200,95,0.95), 0 3px 6px rgba(0,0,0,0.6)' }} />
                                <span style={{ position: 'relative', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: Math.max(10, Math.round(tokenW * (lang === 'ja' ? 0.14 : 0.09))), color: '#2A1F08', letterSpacing: lang === 'ja' ? 0 : 0.5, lineHeight: 1 }}>{b.evolve}</span>
                            </button>
                        )}
                        {u.evolved && <div style={{ position: 'absolute', left: '50%', top: tokenH * 0.5, width: tokenW * 1.5, height: tokenW * 1.5, transform: 'translate(-50%,-50%)', borderRadius: '50%', pointerEvents: 'none', background: 'radial-gradient(circle, rgba(253,230,138,0.55) 0%, rgba(246,200,95,0.18) 45%, transparent 70%)', animation: 'duel-breathe 2.2s ease-in-out infinite' }} />}
                        <div style={{ animation: hits.includes(`u${u.uid}`) ? 'duel-shake .4s ease' : 'duel-summon .5s ease-out', filter: u.evolved ? 'drop-shadow(0 0 8px rgba(253,230,138,1)) drop-shadow(0 0 3px #fff)' : undefined }}>
                            <Token spec={u.card} w={tokenW} atk={u.atk} hp={u.hp} attrs={{ 'data-u': u.uid, 'data-side': side }} onHover={setPreview}
                                fx={sel === u.uid ? 'chosen' : isTarget ? 'target' : ready ? 'ready' : mine && myTurn ? 'spent' : undefined}
                                onClick={mine && myTurn && canAttack(g, u) ? () => { if (sel !== u.uid) sfx('select'); setSel(sel === u.uid ? null : u.uid); }
                                    : isTarget && selUnit ? () => perform({ type: 'attack', a: selUnit.uid, t: u.uid }) : () => setInspect({ spec: u.card })} />
                        </div>
                        <div style={{ position: 'absolute', left: '50%', top: tokenH + Math.round(tokenW * 0.1), transform: 'translateX(-50%)', width: tokenW * 1.25, fontSize: Math.max(8, Math.round(tokenW * 0.095)), fontWeight: 800, lineHeight: 1.2, color: '#fff', textAlign: 'center', textShadow: '0 1px 2px #000, 0 0 6px rgba(0,0,0,0.9)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', pointerEvents: 'none' }}>{u.card.word ? <><span style={{ fontSize: '1.25em' }}>{u.card.word}</span><br />{u.card.ja}</> : u.card.text}</div>
                        <div style={{ position: 'absolute', left: '50%', top: tokenH / 2, width: tokenW * 1.3, height: tokenW * 1.3, borderRadius: '50%', border: '4px solid #fff', pointerEvents: 'none', opacity: 0, animation: 'duel-ring .6s ease-out' }} />
                    </div>
                );
            })}
        </div>
    );

    const handStep = me.hand.length > 1 ? Math.min(handW * 0.9, ((portrait ? SW - 24 : Math.min(SW * 0.74, SW - 2 * (ringR + 60))) - handW) / (me.hand.length - 1)) : 0;

    // 画面全体を覆う。親に transform があると fixed が親の大きさになるので、body の直下に出す
    return createPortal(
        <div id="duel-root" key="battle" onMouseMove={selUnit ? e => setAim({ x: e.clientX / zoom, y: e.clientY / zoom }) : undefined}
            onClick={handSel !== null ? e => { if (!(e.target as HTMLElement).closest('[data-hand]')) setHandSel(null); } : undefined}
            style={{ position: 'fixed', left: 0, top: 0, width: SW, height: SH, transform: zoom < 1 ? `scale(${zoom})` : undefined, transformOrigin: 'top left', zIndex: 99999, overflow: 'hidden', userSelect: 'none', fontFamily: 'inherit', animation: quake ? 'duel-quake .35s ease' : undefined,
            background: ART.board ? AR.base : [
                `radial-gradient(ellipse 58% 46% at 50% ${midY}px, rgba(255,246,214,0.95) 0%, rgba(255,232,170,0.5) 34%, rgba(255,232,170,0) 66%)`,
                `repeating-radial-gradient(circle at 50% ${midY}px, rgba(74,56,28,0) 0 ${Math.round(SH * 0.062)}px, rgba(74,56,28,0.42) ${Math.round(SH * 0.062)}px ${Math.round(SH * 0.062) + 2}px)`,
                `repeating-conic-gradient(from 3deg at 50% ${midY}px, rgba(74,56,28,0) 0deg 11.4deg, rgba(74,56,28,0.3) 11.4deg 12deg)`,
                `radial-gradient(ellipse at 50% ${midY}px, #E4D3A8 0%, #C4AD7C 38%, #96805A 70%, #5F5136 100%)`,
            ].join(', ') }}>
            <style>{CSS}</style>
            {/* 舞台の絵。絵に描かれた魔法陣の中心を、盤面の中心(midY)に合わせて置く(本人 2026-11-27「六芒星がずれてる」: 前は画面の中心に置いていて、上に寄せた盤面とずれていた)。ゆっくり寄っていく */}
            <div data-arena={AR.name} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', filter: AR.filter }}>
                {boardSrc && <div style={{ position: 'absolute', left: '50%', top: midY + (0.5 - bgCy) * bgH, width: bgW, height: bgH, background: `center / 100% 100% no-repeat url(${boardSrc})`, transform: 'translate(-50%,-50%)', transformOrigin: `50% ${bgCy * 100}%`, animation: 'duel-kenburns 36s ease-in-out infinite alternate' }} />}
                {/* 四隅の草木と、周りの暗さ */}
                <div style={{ position: 'absolute', inset: 0, background: [
                    ...(AR.corners ? [
                        'radial-gradient(ellipse 34% 30% at 0% 0%, rgba(22,101,52,0.85) 0%, rgba(22,101,52,0) 70%)',
                        'radial-gradient(ellipse 30% 28% at 100% 0%, rgba(21,128,61,0.8) 0%, rgba(21,128,61,0) 70%)',
                        'radial-gradient(ellipse 30% 30% at 0% 100%, rgba(20,83,45,0.85) 0%, rgba(20,83,45,0) 70%)',
                        'radial-gradient(ellipse 32% 30% at 100% 100%, rgba(22,101,52,0.85) 0%, rgba(22,101,52,0) 70%)',
                    ] : []),
                    'radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(24,18,8,0.62) 100%)',
                ].join(', ') }} />
            </div>
            {/* 舞台の色 */}
            {AR.tint && <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: AR.tint, mixBlendMode: AR.blend as React.CSSProperties['mixBlendMode'] }} />}
            {/* 流れる雲の影 */}
            {[0, 1, 2].map(i => (
                <div key={i} style={{ position: 'absolute', left: 0, top: `${[4, 38, 62][i]}%`, width: '55%', height: '46%', pointerEvents: 'none', background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(10,14,8,${AR.shade}) 0%, rgba(10,14,8,0) 70%)`, animation: `duel-cloud ${[58, 74, 66][i]}s linear ${[-12, -40, -55][i]}s infinite` }} />
            ))}
            {/* 上から差す光の筋。ゆっくり揺れる */}
            <div style={{ position: 'absolute', left: '50%', top: -SH * 0.55, width: SW * 1.7, height: SH * 2.1, marginLeft: -SW * 0.85, pointerEvents: 'none', mixBlendMode: 'screen', opacity: AR.rayOpacity,
                background: `repeating-conic-gradient(from 148deg at 34% 0%, ${AR.ray} 0deg 2.4deg, rgba(0,0,0,0) 2.4deg 9deg, ${AR.ray} 9deg 9.8deg, rgba(0,0,0,0) 9.8deg 15deg)`,
                maskImage: 'radial-gradient(ellipse 62% 62% at 34% 0%, #000 0%, transparent 74%)', WebkitMaskImage: 'radial-gradient(ellipse 62% 62% at 34% 0%, #000 0%, transparent 74%)', animation: 'duel-sway 13s ease-in-out infinite alternate' }} />
            {/* 相手側は赤く、自分側は緑に、うっすら染める */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(180deg, rgba(190,18,60,0.2) 0%, rgba(190,18,60,0) ${Math.round(midY * 0.9)}px, rgba(5,150,105,0) ${Math.round(midY * 1.1)}px, rgba(5,150,105,0.2) 100%)` }} />
            {/* 魔法陣の下の光。息をするように明滅する */}
            <div style={{ position: 'absolute', left: '50%', top: midY, width: circ * 1.15, height: circ * 1.15, transform: `translate(-50%,-50%) scaleY(${sq})`, borderRadius: '50%', pointerEvents: 'none', mixBlendMode: 'screen', background: `radial-gradient(circle, ${AR.glow}55 0%, ${AR.glow}22 38%, transparent 68%)`, animation: 'duel-breathe 5.5s ease-in-out infinite' }} />
            {/* 逆に回る内側の輪(12の菱) */}
            <svg viewBox="0 0 400 400" style={{ position: 'absolute', left: '50%', top: midY, width: circ * 0.78, height: circ * 0.78, ['--sq' as string]: sq, animation: 'duel-spin2 55s linear infinite reverse', opacity: 0.75, pointerEvents: 'none', filter: `drop-shadow(0 0 6px ${AR.glow})` } as React.CSSProperties}>
                <circle cx="200" cy="200" r="190" fill="none" stroke={AR.glow} strokeWidth="1.5" strokeDasharray="1 7" />
                {Array.from({ length: 12 }).map((_, i) => {
                    const a = (i / 12) * Math.PI * 2, x = 200 + Math.cos(a) * 170, y = 200 + Math.sin(a) * 170, k = i % 3 ? 7 : 12;
                    return <polygon key={i} points={`${x},${y - k} ${x + k * 0.6},${y} ${x},${y + k} ${x - k * 0.6},${y}`} fill={i % 3 ? 'none' : AR.glow} stroke="#fff" strokeWidth="1.2" transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />;
                })}
            </svg>
            {/* 中央の魔法陣 */}
            <svg viewBox="0 0 400 400" style={{ position: 'absolute', left: '50%', top: midY, width: circ, height: circ, ['--sq' as string]: sq, animation: 'duel-spin2 80s linear infinite', opacity: sq < 1 ? 0.5 : 0.7, pointerEvents: 'none', filter: `drop-shadow(0 0 8px ${AR.glow})` } as React.CSSProperties}>
                <circle cx="200" cy="200" r="192" fill="none" stroke="#FFF2A8" strokeWidth="3" />
                <circle cx="200" cy="200" r="178" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="2 8" />
                <circle cx="200" cy="200" r="120" fill="none" stroke="#FFF2A8" strokeWidth="2" />
                <circle cx="200" cy="200" r="60" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="10 6" />
                {Array.from({ length: 6 }).map((_, i) => {
                    const a = (i / 6) * Math.PI * 2 - Math.PI / 2, b = ((i + 2) / 6) * Math.PI * 2 - Math.PI / 2;
                    return <line key={i} x1={200 + Math.cos(a) * 178} y1={200 + Math.sin(a) * 178} x2={200 + Math.cos(b) * 178} y2={200 + Math.sin(b) * 178} stroke="#fff" strokeWidth="1.5" />;
                })}
                {Array.from({ length: 36 }).map((_, i) => {
                    const a = (i / 36) * Math.PI * 2;
                    return <line key={i} x1={200 + Math.cos(a) * 180} y1={200 + Math.sin(a) * 180} x2={200 + Math.cos(a) * (i % 3 ? 188 : 192)} y2={200 + Math.sin(a) * (i % 3 ? 188 : 192)} stroke="#FFF2A8" strokeWidth={i % 3 ? 1.5 : 3} />;
                })}
            </svg>
            {/* 中央の線。光が端から端へ走る */}
            <div style={{ position: 'absolute', left: '14%', right: '14%', top: midY - 1, height: 3, background: `linear-gradient(90deg, transparent, ${AR.line} 18%, #fff 50%, ${AR.line} 82%, transparent)`, boxShadow: `0 0 14px 2px ${AR.line}`, pointerEvents: 'none', overflow: 'visible' }}>
                <div style={{ position: 'absolute', top: -5, left: 0, width: '16%', height: 13, borderRadius: 8, background: 'radial-gradient(ellipse, #fff 0%, rgba(255,255,255,0) 70%)', animation: 'duel-shine 4.2s ease-in-out infinite' }} />
            </div>
            {/* 盤面で何かが起きるたびに、中心から波が広がる(出す・倒す・番が替わる・リーダーに当たる) */}
            <div key={`w${g.turn}-${g.active}-${me.field.length}-${foe.field.length}-${me.hp}-${foe.hp}`} style={{ position: 'absolute', left: '50%', top: midY, width: circ, height: circ, borderRadius: '50%', border: `3px solid ${AR.glow}`, boxShadow: `0 0 24px 4px ${AR.glow}, inset 0 0 24px 4px ${AR.glow}`, pointerEvents: 'none', opacity: 0, ['--sq' as string]: sq, animation: 'duel-wave 1.1s ease-out both' } as React.CSSProperties} />
            {/* 舞う粒: 舞台ごとに、花びら・火の粉・蛍・落ち葉・雪 */}
            <ArenaMotes arena={AR} w={SW} h={SH} />

            {/* 相手: 手札(左上)、リーダー(上の中央)、エナジー、枚数 */}
            <div style={{ position: 'absolute', left: 12, top: 10, display: 'flex' }}>
                {foe.hand.map((c, i) => <Card key={i} spec={c} w={Math.round(Math.max(28, Math.min(SW * 0.04, 46)))} back style={{ marginLeft: i ? -Math.round(Math.max(28, Math.min(SW * 0.04, 46)) * 0.42) : 0, filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.5))' }} />)}
            </div>
            <div style={{ position: 'absolute', left: '50%', top: portrait ? 64 : Math.round(leaderS * 0.16) + 6, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: portrait ? 26 : Math.round(leaderS * 0.5) }}>
                <Plaque style={{ padding: '4px 12px', textAlign: 'center', lineHeight: 1.1 }}>
                    <div style={{ fontSize: 9, letterSpacing: 2, color: '#6EE7B7' }}>{b.energy}</div>
                    <div style={{ fontSize: Math.max(16, leaderS * 0.24) }}>{foe.energy}<span style={{ fontSize: '0.6em', color: '#D4AF37' }}> / {Math.max(foe.energy, foe.energyMax)}</span></div>
                </Plaque>
                <Leader side={1} live={!questRef.current && !dojoRef.current && pack && !DEEP && rivalRef.current ? LIVE[rivalRef.current] : undefined} art={questRef.current ? questRef.current.foe.art : pack && !DEEP && rivalRef.current ? (dojoRef.current?.art || `/duel/story/${rivalRef.current}.webp`) : undefined} label={questRef.current ? questRef.current.foe.label : pack && !DEEP && rivalRef.current ? (dojoRef.current?.label || STORY_CAST[rivalRef.current]?.ja) : undefined} hp={foe.hp} size={leaderS} hit={hits.includes('L1')} target={legal.leader}
                    onClick={legal.leader && selUnit ? () => perform({ type: 'attack', a: selUnit.uid, t: null }) : undefined} />
                <Plaque style={{ padding: '4px 12px', fontSize: 11, lineHeight: 1.5, letterSpacing: 1, fontFamily: 'inherit' }}>
                    <div>{b.deck} <b style={{ color: '#fff' }}>{foe.deck.length}</b></div>
                    <div>{b.hand} <b style={{ color: '#fff' }}>{foe.hand.length}</b></div>
                    {questRef.current ? (questRef.current.flv ? <div style={{ color: '#FDA4AF' }}>Lv <b style={{ color: '#fff' }}>{questRef.current.flv}</b></div> : null) : ladderRef.current && <div style={{ color: '#FDA4AF' }}>Lv <b style={{ color: '#fff' }}>{ladderRef.current}</b></div>}   {/* 旅: 塔の階ではなく、封じたときと同じモンスターの Lv */}
                </Plaque>
            </div>

            {row(1)}
            {row(0)}
            {/* 読解モード: 相手が置いた文書(左上)。押すと読む */}
            {g.reading && g.reading.docs.length > 0 && (() => {
                const docW = portrait ? 66 : Math.round(Math.max(76, Math.min(tokenW * 0.95, 110)));
                return (
                    <div style={{ position: 'absolute', left: portrait ? 10 : 18, top: portrait ? 60 : Math.round(Math.max(28, Math.min(SW * 0.04, 46)) * 1.42) + 30, zIndex: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: Math.round(docW * 0.3) }}>
                        <Plaque style={{ padding: '2px 10px', fontSize: 9, letterSpacing: 2, color: '#FECDD3', borderColor: '#BE123C', background: 'linear-gradient(180deg, #4C0519, #22030B)' }}>{b.docs}</Plaque>
                        {g.reading.docs.map(d => (
                            <DocToken key={d.uid} doc={d} type={docSets.current.get(d.key)?.type || 'document'} w={docW} label={b.docRead} active={myTurn && !busy.current} attrs={{ 'data-doc': d.uid }} onClick={myTurn ? () => openDoc(d.uid) : undefined} />
                        ))}
                    </div>
                );
            })()}
            {docToast && (
                <div key={docToast.id} style={{ position: 'absolute', left: -40, right: -40, top: midY - 26, height: 52, zIndex: 31, pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'linear-gradient(90deg, transparent, rgba(76,5,25,0.92) 20%, rgba(136,19,55,0.95) 50%, rgba(76,5,25,0.92) 80%, transparent)', borderTop: '1.5px solid #F6C85F', borderBottom: '1.5px solid #F6C85F', boxShadow: '0 0 30px rgba(244,63,94,0.45)', animation: 'duel-banner 2.6s ease-in-out forwards' }}>
                    <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: portrait ? 14 : 19, letterSpacing: 3, color: '#FFF6C8', textShadow: '0 2px 0 rgba(0,0,0,0.5), 0 0 16px rgba(253,164,175,0.9)', whiteSpace: 'nowrap' }}>{docToast.text}</span>
                </div>
            )}
            {foe.field.length === 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: midY - rowGap / 2 - tokenH / 2 - 16, textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: 4, color: 'rgba(255,255,255,0.6)', textShadow: '0 1px 3px rgba(0,0,0,0.6)', pointerEvents: 'none' }}>{b.rivalField}</div>}
            {me.field.length === 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: midY + rowGap / 2 + tokenH / 2 - 8, textAlign: 'center', fontSize: 11, fontWeight: 800, letterSpacing: 4, color: 'rgba(255,255,255,0.6)', textShadow: '0 1px 3px rgba(0,0,0,0.6)', pointerEvents: 'none' }}>{b.yourField}</div>}

            {/* 右: END TURN。まわりの珠が自分のエナジー */}
            <div style={{ position: 'absolute', right: portrait ? ringR + 24 : ringR + 30, top: portrait ? SH - handPeek - 30 - leaderS / 2 : midY, width: 0, height: 0, zIndex: 6 }}>
                <div style={{ position: 'absolute', left: -(ringR + 16), top: -(ringR + 16), width: (ringR + 16) * 2, height: (ringR + 16) * 2, borderRadius: '50%', background: 'radial-gradient(circle, #2A1F08 0%, #4A3A14 70%, #2A1F08 100%)', border: '3px solid #D4AF37', boxShadow: '0 8px 22px rgba(0,0,0,0.6), inset 0 0 14px rgba(0,0,0,0.6)' }} />
                {Array.from({ length: ENERGY_MAX }).map((_, i) => {
                    const a = (i / ENERGY_MAX) * Math.PI * 2 - Math.PI / 2, on = i < me.energy, has = i < me.energyMax, o = Math.max(11, ringR * 0.23);
                    return <span key={`${i}-${on}`} style={{ position: 'absolute', left: Math.cos(a) * (ringR + 1) - o / 2, top: Math.sin(a) * (ringR + 1) - o / 2, width: o, height: o, borderRadius: '50%',
                        background: on ? 'radial-gradient(circle at 32% 28%, #fff, #6EE7B7 35%, #047857)' : has ? '#57534E' : '#1C1917', border: `1.5px solid ${has ? '#FFF2A8' : '#57534E'}`, boxShadow: on ? '0 0 9px 2px rgba(52,211,153,0.95)' : undefined, animation: on ? 'duel-orb .35s ease' : undefined }} />;
                })}
                {SIMPLE && myTurn && !tutor && (
                    <button data-act="auto-me" disabled={autoMe} onClick={() => { setAutoMe(true); countStep('auto_me'); }} style={{ position: 'absolute', left: -ringR * 0.95, top: -ringR * 1.42, width: ringR * 1.9, height: ringR * 0.58, borderRadius: 999, border: '2px solid #FFF2A8', background: autoMe ? 'rgba(87,83,78,0.9)' : 'linear-gradient(180deg, #34D399, #047857)', color: '#fff', fontWeight: 900, fontSize: Math.max(11, ringR * 0.24), cursor: autoMe ? 'default' : 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', padding: 0 }}>
                        {lang === 'ja' ? (autoMe ? 'うごいています' : 'おまかせ') : (autoMe ? 'Playing' : 'Auto')}
                    </button>
                )}
                <button data-act="end" disabled={!myTurn} onClick={() => perform({ type: 'end' })} style={{
                    position: 'absolute', left: -ringR * 0.72, top: -ringR * 0.72, width: ringR * 1.44, height: ringR * 1.44, borderRadius: '50%', border: '3px solid #FFF2A8', cursor: myTurn ? 'pointer' : 'default',
                    background: myTurn ? 'radial-gradient(circle at 35% 28%, #FFF2A8, #F6C85F 42%, #B8941E 100%)' : 'radial-gradient(circle at 35% 28%, #A8A29E, #57534E)',
                    color: '#fff', fontWeight: 900, fontSize: Math.max(9, ringR * 0.21), letterSpacing: 1, lineHeight: 1.1, textShadow: '0 1px 3px rgba(0,0,0,0.6)', fontFamily: 'Georgia, serif', padding: 0,
                    boxShadow: myTurn ? '0 0 20px 4px rgba(255,242,168,0.85), inset 0 -6px 12px rgba(0,0,0,0.25)' : 'inset 0 -6px 12px rgba(0,0,0,0.35)',
                    animation: idle ? 'duel-pulse 0.9s ease-in-out infinite' : undefined,
                }}>{myTurn ? <>{b.end1}<br />{b.end2}</> : <>{b.rv1}<br />{b.rv2}</>}</button>
                <Plaque style={{ position: 'absolute', left: -44, top: portrait ? -(ringR + 16) - 52 : ringR + 24, width: 88, textAlign: 'center', padding: '3px 0', lineHeight: 1.1 }}>
                    <div style={{ fontSize: 9, letterSpacing: 2, color: '#6EE7B7' }}>{b.energy}</div>
                    <div style={{ fontSize: 20 }}>{me.energy}<span style={{ fontSize: 12, color: '#D4AF37' }}> / {me.energyMax}</span></div>
                </Plaque>
            </div>

            {net && (
                <div style={{ position: 'absolute', left: '50%', top: 6, transform: 'translateX(-50%)', zIndex: 8, fontSize: 10, fontWeight: 900, letterSpacing: 3, color: '#FFF2A8', background: net.status === 'error' ? 'linear-gradient(180deg, #B91C1C, #7F1D1D)' : 'linear-gradient(180deg, #1D4ED8, #1E3A8A)', border: '2px solid #FFF2A8', borderRadius: 999, padding: '2px 14px', whiteSpace: 'nowrap' }}>
                    {net.status === 'error' ? net.msg : `ONLINE ${net.code}`}
                </div>
            )}
            {/* 右上: 音と戻る */}
            <div style={{ position: 'absolute', right: 10, top: 10, display: 'flex', gap: 6, zIndex: 8 }}>
                <Plaque style={{ padding: 0, borderColor: lite ? '#34D399' : undefined }}><button data-act="lite" onClick={toggleLite} style={{ background: 'none', border: 'none', color: lite ? '#A7F3D0' : '#FFF2A8', fontSize: 10, fontWeight: 800, letterSpacing: 1, padding: '5px 9px', cursor: 'pointer' }}>{lang === 'ja' ? `節約 ${lite ? '入' : '切'}` : `SAVER ${lite ? 'ON' : 'OFF'}`}</button></Plaque>
                <Plaque style={{ padding: 0 }}><button data-act="lang" onClick={() => { const l = lang === 'ja' ? 'en' : 'ja'; setLang(l); save(LANG_KEY, l); }} style={{ background: 'none', border: 'none', color: '#FFF2A8', fontSize: 10, fontWeight: 800, letterSpacing: 1, padding: '5px 9px', cursor: 'pointer' }}>{lang === 'ja' ? 'English' : '日本語'}</button></Plaque>
                <Plaque style={{ padding: 0 }}><button onClick={() => { soundRef.current = !sound; setSound(!sound); if (sound) { voiceEl?.pause(); try { window.speechSynthesis.cancel(); } catch { /* 無い端末 */ } } }} style={{ background: 'none', border: 'none', color: '#FFF2A8', fontSize: 10, fontWeight: 800, letterSpacing: 1, padding: '5px 9px', cursor: 'pointer' }}>{sound ? b.soundOn : b.soundOff}</button></Plaque>
                <Plaque style={{ padding: 0 }}><button onClick={() => { leaveNet(); gameRef.current = null; setGame(null); }} style={{ background: 'none', border: 'none', color: '#FFF2A8', fontSize: 10, fontWeight: 800, letterSpacing: 1, padding: '5px 9px', cursor: 'pointer' }}>{b.quit}</button></Plaque>
            </div>

            {/* 左: カードの拡大(マウスを乗せたか、選んだカード) */}
            {shown && !portrait && !inspect && !tutor && (
                // 画面の上下 8px の内側に必ず収める。前は盤面の中心に合わせていたので、背の低い画面でカードの上が切れた。カードの大きさは、下の英文の箱の分を引いた残りで決める
                <div data-act="peek" style={{ position: 'absolute', left: 12, top: 8, bottom: 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', zIndex: 9, pointerEvents: 'none', filter: 'drop-shadow(0 14px 26px rgba(0,0,0,0.6))' }}>
                    <Card spec={shown} w={peekW} />
                    {/* 単語カード: 英文と訳を、カードの下に出す */}
                    {shown.word && (
                        <div style={{ marginTop: 10, width: Math.max(peekW, Math.min(230, Math.round(SW * 0.24))), boxSizing: 'border-box', padding: '8px 10px', borderRadius: 10, background: 'rgba(10,8,30,0.86)', border: '1px solid rgba(246,200,95,0.7)' }}>
                            <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 14, lineHeight: 1.4, color: '#FFFDF2' }}>{shown.text}</div>
                            <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.5, color: 'rgba(255,255,255,0.88)' }}>{DEEP ? (inHall(prog, shown.id) ? `${shown.jaReal} — ${shown.lineJa}` : (lang === 'ja' ? '日本語は、殿堂入りすると開く。' : 'The Japanese unlocks in the Hall.')) : shown.lineJa}</div>
                        </div>
                    )}
                </div>
            )}

            {/* 自分: リーダー(手札の上)、枚数 */}
            <div style={{ position: 'absolute', left: '50%', bottom: portrait ? handPeek + 30 : handPeek + Math.round(leaderS * 0.3), transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: portrait ? 26 : Math.round(leaderS * 0.5), zIndex: 4 }}>
                <Plaque style={{ padding: '4px 12px', fontSize: 11, lineHeight: 1.5, letterSpacing: 1, fontFamily: 'inherit' }}>
                    <div>{b.deck} <b style={{ color: '#fff' }}>{me.deck.length}</b></div>
                    <div>{b.hand} <b style={{ color: '#fff' }}>{me.hand.length}</b></div>
                    {g.reading && <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{b.evoLeft} {Array.from({ length: 2 }).map((_, i) => <span key={i} style={{ width: 10, height: 10, transform: 'rotate(45deg)', border: '1.5px solid #FFF2A8', background: i < g.reading!.evo[0] ? 'linear-gradient(135deg, #FFF6C8, #D4AF37)' : '#3B2F16', boxShadow: i < g.reading!.evo[0] ? '0 0 6px rgba(246,200,95,0.9)' : undefined }} />)}</div>}
                </Plaque>
                <Leader side={0} live={questRef.current ? undefined : LIVE.you} art={questRef.current?.me.art} label={questRef.current?.me.label} hp={me.hp} size={leaderS} hit={hits.includes('L0')} target={false} />
                <Plaque style={{ padding: '4px 12px', fontSize: 11, lineHeight: 1.5, letterSpacing: 1, fontFamily: 'inherit', visibility: portrait ? 'hidden' : undefined }}>
                    <div>{b.turn} <b style={{ color: '#fff' }}>{g.turn}</b></div>
                    <div><b style={{ color: '#fff' }}>{record.win}</b> {b.win} · <b style={{ color: '#fff' }}>{record.lose}</b> {b.lose}</div>
                    {pack && pool && (() => { const gl = goalOf(pool, prog); const all = pool.filter(c => inHall(prog, c.id)).length; const done = gl.g >= gl.G; const n = done ? all : gl.g; return <div data-threads style={{ color: '#F6C85F' }}>{lang === 'ja' ? jw('糸') : 'Threads'} <b key={n} style={{ color: '#fff', display: 'inline-block', animation: 'duel-crest .5s cubic-bezier(.2,1.6,.4,1) both' }}>{n}</b> / {done ? pool.length : gl.G}</div>; })()}
                    {pack && g.surge && !tutor && (
                        <div data-awaken-left style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#F6C85F' }}>{lang === 'ja' ? '覚醒' : 'Awaken'} {Array.from({ length: Math.max(2, g.surge.pts[0]) }).map((_, i) => <span key={i} style={{ width: 10, height: 10, transform: 'rotate(45deg)', border: '1.5px solid #FFF6C8', background: i < g.surge!.pts[0] ? '#F6C85F' : 'transparent', display: 'inline-block', marginLeft: 3 }} />)}</div>
                    )}
                </Plaque>
            </div>

            {/* 自分の手札: カードを切らずに全部見せる(本人 2026-11-27「手札が下に見切れてる」)。PC は押すと出す、スマホは押すと全画面で見てから出す */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: handPeek, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', zIndex: 7, pointerEvents: 'none' }}>
                {me.hand.map((c, i) => {
                    const ok = myTurn && canPlay(g, i);
                    return (
                        <div key={c.id} style={{ marginLeft: i ? handStep - handW : 0, animation: 'duel-draw .45s ease-out both', position: 'relative', zIndex: i, pointerEvents: 'auto' }}>
                            <div className={portrait ? undefined : 'duel-hand-card'} style={{ position: 'relative', ['--lift' as string]: '-16px' } as React.CSSProperties}>
                                <Card spec={c} w={handW} attrs={{ 'data-hand': i }} fx={ok ? 'playable' : myTurn ? 'dim' : undefined} onHover={portrait ? undefined : setPreview}
                                    onClick={portrait ? () => setInspect({ spec: c, hand: i }) : ok ? () => perform({ type: 'play', idx: i }) : undefined} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* カードを大きく見る(スマホの手札、押しても何も起きない駒)。暗い幕の上に、画面いっぱいの1枚 */}
            {inspect && (
                <div data-act="inspect" onClick={() => setInspect(null)} style={{ position: 'absolute', inset: 0, zIndex: 75, background: 'rgba(10,8,30,0.78)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
                    <div style={{ animation: 'duel-win .28s ease-out both' }}>
                        <Card spec={inspect.spec} w={Math.round(Math.min(SW * 0.8, (SH * (inspect.spec.word ? 0.52 : 0.66)) * CW / CH, 440))} />
                    </div>
                    {inspect.spec.word && (
                        <div style={{ maxWidth: Math.min(SW * 0.9, 560), textAlign: 'center', marginTop: -6 }}>
                            <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 18, lineHeight: 1.4, color: '#FFFDF2', textShadow: '0 1px 3px #000' }}>{inspect.spec.text}</div>
                            <div style={{ marginTop: 4, fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.88)' }}>{inspect.spec.lineJa}</div>
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: 12 }} onClick={e => e.stopPropagation()}>
                        {inspect.hand !== undefined && (
                            <button data-act="inspect-play" disabled={!(myTurn && canPlay(g, inspect.hand))} onClick={() => { const i = inspect.hand!; setInspect(null); perform({ type: 'play', idx: i }); }}
                                style={{ ...btn(true, !(myTurn && canPlay(g, inspect.hand))), fontSize: 18, padding: '14px 34px' }}>{myTurn && canPlay(g, inspect.hand) ? b.play : myTurn ? b.noEnergy : b.notTurn}</button>
                        )}
                        <button onClick={() => setInspect(null)} style={{ ...btn(false), fontSize: 18, padding: '14px 28px' }}>{b.back}</button>
                    </div>
                </div>
            )}

            {/* 案内(左下) */}
            <Plaque style={{ display: demo || tutor || (shown && !portrait && !inspect) ? 'none' : undefined, position: 'absolute', ...(portrait ? { left: '50%', top: midY + rowGap / 2 + tokenH + 56, transform: 'translateX(-50%)', whiteSpace: 'nowrap', pointerEvents: 'none', opacity: 0.94 } : { left: 10, bottom: handPeek + 10, maxWidth: Math.min(280, SW * 0.3), whiteSpace: 'normal' as const }), padding: '6px 10px', fontSize: 11, fontWeight: 700, lineHeight: 1.45, fontFamily: 'inherit', zIndex: 4 }}>
                <div style={{ color: '#fff', fontSize: lang === 'ja' ? 12.5 : 11, whiteSpace: portrait && lang === 'ja' ? 'normal' : undefined, maxWidth: portrait ? SW - 150 : undefined }}>{(() => {
                    if (g.winner !== null) return b.hOver;
                    if (!myTurn) return b.hRival;
                    if (selUnit) return legal.leader ? b.hTarget : b.hWard;
                    if (idle) return b.hIdle;
                    const canP = me.hand.some((_, i) => canPlay(g, i)), canA = me.field.some(u => canAttack(g, u));
                    if (portrait) return canA ? b.hPhoneBoth : b.hPhonePlay;
                    return canP && canA ? b.hBoth : canP ? b.hPlay : b.hAttack;
                })()}</div>
                {!portrait && g.reading && myTurn && (g.reading.docs.length > 0 || me.field.some(u => canEvolve(g, u))) && (
                    <div style={{ marginTop: 4, color: g.reading.docs.length ? '#FECDD3' : '#FDE68A', fontSize: lang === 'ja' ? 12 : 11, whiteSpace: 'normal' }}>{g.reading.docs.length ? b.hDoc : b.hEvo}</div>
                )}
                {!portrait && lang === 'en' && <div style={{ color: '#D4AF37', fontWeight: 400, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.log[g.log.length - 1]}</div>}
            </Plaque>

            {/* チュートリアル: 押す場所を照らし、案内役が説明する */}
            {tutor && steps[tutor.i] && (() => {
                const st = steps[tutor.i];
                const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
                const lessonSteps = steps.filter(x => x.lesson === st.lesson);
                const inLesson = lessonSteps.indexOf(st) + 1;
                const isDo = st.kind === 'do';
                const text = lang === 'ja' ? (portrait && st.jaPhone ? st.jaPhone : st.ja) : st.en;
                const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
                if (st.kind === 'finish') {
                    return (
                        <div data-tutor="finish" style={{ position: 'absolute', inset: 0, zIndex: 86, background: 'rgba(8,6,2,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto' }}>
                            <div style={{ maxWidth: 560, width: '100%', textAlign: 'center', color: '#fff', animation: 'duel-fadeup .5s ease-out both' }}>
                                {ART['leader-you'] && <div style={{ width: 110, height: 110, margin: '0 auto', borderRadius: '50%', backgroundImage: `url(${pic('leader-you')})`, backgroundSize: 'cover', border: '4px solid #F6C85F', boxShadow: '0 0 30px rgba(246,200,95,0.8)' }} />}
                                <div style={{ marginTop: 12, fontSize: 13, fontWeight: 800, letterSpacing: 4, color: '#F6C85F' }}>{J('チュートリアル完了', 'TUTORIAL COMPLETE')}</div>
                                <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: Math.min(44, SW / 11), lineHeight: 1.2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{J('これで遊べます', 'You are ready')}</div>
                                <div style={{ marginTop: 14, textAlign: 'left', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(212,175,55,0.5)', borderRadius: 12, padding: '12px 16px', fontSize: 15, lineHeight: 1.9 }}>
                                    {[
                                        J('緑に光るカードを押して、場に出す。', 'Press a glowing card to play it.'),
                                        J('光っているユニットを選び、攻撃する相手を押す。', 'Press a glowing unit, then its target.'),
                                        J('「守護」がいたら、先にそれを倒す。', 'If there is a Ward, destroy it first.'),
                                        J('やることが終わったら「ターン終了」。', 'When you are done, End Turn.'),
                                        J('相手のリーダーの体力を0にしたら勝ち。', 'Bring the rival leader to 0 to win.'),
                                    ].map((x, i) => <div key={i}><b style={{ color: '#F6C85F' }}>{i + 1}.</b> {x}</div>)}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                                    {questRef.current?.tutor && <button data-act="tutor-quest" onClick={endTutor} style={{ border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 18, borderRadius: 12, padding: '14px 0', cursor: 'pointer' }}>{J(`${questRef.current.foe.label}との1戦へ`, 'To the real duel')}</button>}
                                    {!questRef.current?.tutor && pack && !prog.placed && <button data-act="tutor-rite" onClick={() => { stopTutor(); openSort(); }} style={{ border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 19, borderRadius: 12, padding: '14px 0', cursor: 'pointer' }}>{J('空の鞄へ — 10枚で、あなたに合う言葉を詰める', 'To the Empty Bag')}</button>}
                                    {!questRef.current?.tutor && (!pack || prog.placed) && <button data-act="tutor-play" onClick={() => { stopTutor(); setTimeout(start, 60); }} style={pack && !prog.placed ? { border: '1.5px solid #D4AF37', background: 'rgba(20,14,4,0.8)', color: '#FFF6C8', fontWeight: 900, fontSize: 15, borderRadius: 12, padding: '11px 0', cursor: 'pointer' } : { border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 19, borderRadius: 12, padding: '14px 0', cursor: 'pointer' }}>{pack ? J('最初の依頼へ', 'To the first job') : J('さっそく対戦する', 'Play a duel')}</button>}
                                    {!questRef.current?.tutor && <button onClick={() => { stopTutor(); setView('guide'); }} style={{ border: '1.5px solid #D4AF37', background: 'rgba(20,14,4,0.8)', color: '#FFF6C8', fontWeight: 900, fontSize: 15, borderRadius: 12, padding: '11px 0', cursor: 'pointer' }}>{J('ルールブックを読み返す', 'Read the rulebook')}</button>}
                                    <button onClick={startTutor} style={{ border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.75)', fontWeight: 700, fontSize: 13, padding: '6px 0', cursor: 'pointer', textDecoration: 'underline' }}>{J('チュートリアルをもう一度', 'Do the tutorial again')}</button>
                                </div>
                            </div>
                        </div>
                    );
                }
                return (
                    <>
                        {/* 照らす場所。まわりを暗くして、押す所だけ明るく残す */}
                        {spot && !busy.current && (
                            <div style={{ position: 'absolute', left: spot.x - 8, top: spot.y - 8, width: spot.w + 16, height: spot.h + 16, borderRadius: 16, zIndex: 58, pointerEvents: 'none', animation: 'duel-spot 1.3s ease-in-out infinite' }} />
                        )}
                        {spot && isDo && !busy.current && (
                            <div style={{ position: 'absolute', left: spot.x + spot.w / 2, top: spot.y > 70 ? spot.y - 50 : spot.y + spot.h + 14, zIndex: 82, pointerEvents: 'none', animation: 'duel-bob .9s ease-in-out infinite', display: 'flex', flexDirection: spot.y > 70 ? 'column' : 'column-reverse', alignItems: 'center' }}>
                                <span style={{ fontSize: 13, fontWeight: 900, color: '#2A1F08', background: gold, border: '2px solid #fff', borderRadius: 999, padding: '2px 12px', whiteSpace: 'nowrap', boxShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>{J('ここを押す', 'Press here')}</span>
                                <svg width="22" height="14" viewBox="0 0 22 14" style={{ transform: spot.y > 70 ? undefined : 'rotate(180deg)' }}><polygon points="0,0 22,0 11,14" fill="#F6C85F" stroke="#fff" strokeWidth="2" /></svg>
                            </div>
                        )}
                        {/* 上の帯: いまのレッスン */}
                        <div style={{ position: 'absolute', left: '50%', top: 10, transform: 'translateX(-50%)', zIndex: 83, display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#FFF2A8', background: 'linear-gradient(180deg, #065F46, #022C22)', border: '2px solid #FFF2A8', borderRadius: 999, padding: '3px 14px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', whiteSpace: 'nowrap' }}>
                            {J('チュートリアル', 'TUTORIAL')}
                            <span style={{ display: 'flex', gap: 4 }}>{TUTOR_LESSONS.map((_, i) => <span key={i} style={{ width: 9, height: 9, borderRadius: '50%', background: i < st.lesson ? '#34D399' : i === st.lesson ? '#FDE68A' : 'rgba(255,255,255,0.25)', border: i === st.lesson ? '1.5px solid #fff' : undefined }} />)}</span>
                        </div>
                        {/* 案内役の吹き出し */}
                        <div key={`${tutor.i}-${nudge}`} data-tutor={tutor.i} style={{ position: 'absolute', zIndex: 83, ...(portrait ? { left: 10, right: 10, ...(spot && spot.y + spot.h / 2 < SH * 0.5 ? { bottom: 12 } : { top: 44 }) } : { left: 12, top: 64, width: Math.min(430, SW * 0.33) }),   // スマホ: 照らしている場所と反対側に出す
                            background: 'linear-gradient(180deg, #FFFDF7, #FEF3C7)', border: '3px solid #D4AF37', borderRadius: 16, boxShadow: '0 14px 34px rgba(0,0,0,0.6), inset 0 0 0 1px #fff', padding: '12px 14px 12px', animation: nudge ? 'duel-nudge .4s ease' : 'duel-cap .35s ease-out' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                <div key={st.who || 'midori'} style={{ width: 62, height: 62, borderRadius: 12, flexShrink: 0, backgroundImage: `url(${st.face || `/duel/story/${st.who || 'midori'}.webp`})`, backgroundSize: 'cover', backgroundPosition: '50% 14%', border: '2px solid #D4AF37', boxShadow: '0 4px 10px rgba(0,0,0,0.35)', animation: 'duel-crest .35s cubic-bezier(.2,1.5,.4,1) both' }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1, color: '#8C6D0F' }}>{J(`練習 ${tutor.i + 1} /${steps.length}`, `PRACTICE ${tutor.i + 1} / ${steps.length}`)}　{TUTOR_LESSONS[st.lesson][lang === 'ja' ? 0 : 1]}</div>
                                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 18, color: INK, lineHeight: 1.2 }}>{st.name || STORY_CAST[st.who || 'midori']?.ja}</div>
                                </div>
                                {isDo && <span style={{ fontSize: 11, fontWeight: 900, color: '#fff', background: '#047857', borderRadius: 999, padding: '2px 10px', whiteSpace: 'nowrap' }}>{J('やってみよう', 'YOUR MOVE')}</span>}
                            </div>
                            <div style={{ height: 4, borderRadius: 2, background: '#E7E5E4', overflow: 'hidden', marginBottom: 8 }}><div style={{ width: `${((tutor.i + 1) / steps.length) * 100}%`, height: '100%', background: '#10B981', transition: 'width .4s ease' }} /></div>
                            <div style={{ fontSize: Math.max(15, Math.min(18, SW / 60)), fontWeight: 700, lineHeight: 1.65, color: INK }}>{text}</div>
                            {nudge > 0 && isDo && <div style={{ marginTop: 6, fontSize: 13, fontWeight: 800, color: '#B91C1C' }}>{J('いまは、光っている所を押そう。', 'For now, press the highlighted spot.')}</div>}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                                {!isDo && <button data-act="tutor-next" disabled={!tutor.ready} onClick={tutorNext} style={{ border: 'none', background: tutor.ready ? 'linear-gradient(135deg, #F6C85F, #B8941E)' : '#E7E5E4', color: tutor.ready ? '#fff' : '#A8A29E', fontWeight: 900, fontSize: 15, borderRadius: 10, padding: '9px 26px', cursor: tutor.ready ? 'pointer' : 'default', boxShadow: tutor.ready ? '0 6px 14px rgba(184,148,30,0.45)' : undefined }}>{tutor.ready ? J('次へ', 'Next') : J('相手の番...', 'Rival...')}</button>}
                                {isDo && <span style={{ fontSize: 13, fontWeight: 800, color: '#047857' }}>{J('光っている所を押すと、先へ進む。', 'Press the highlighted spot to continue.')}</span>}
                                <button data-act="tutor-skip" onClick={endTutor} style={{ marginLeft: 'auto', border: 'none', background: 'transparent', color: SUB, fontSize: 12, fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>{J('練習を飛ばす', 'Skip practice')}</button>
                            </div>
                        </div>
                    </>
                );
            })()}

            {/* デモ: 盤面は触れないようにして、説明の札を出す */}
            {demo && (
                <>
                    <div style={{ position: 'absolute', inset: 0, zIndex: 60 }} />
                    <div style={{ position: 'absolute', left: '50%', top: 10, transform: 'translateX(-50%)', zIndex: 81, fontSize: 11, fontWeight: 900, letterSpacing: 4, color: '#FFF2A8', background: 'linear-gradient(180deg, #9F1239, #4C0519)', border: '2px solid #FFF2A8', borderRadius: 999, padding: '3px 16px', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>{b.howto}</div>
                    <div key={demo.n} style={{ position: 'absolute', left: 12, bottom: portrait ? handPeek + 30 + leaderS + 40 : handPeek + 12, width: portrait ? SW - 24 : Math.min(440, SW * 0.44), zIndex: 81, background: 'linear-gradient(180deg, #FFFDF7, #FEF3C7)', border: '3px solid #D4AF37', borderRadius: 14, boxShadow: '0 12px 30px rgba(0,0,0,0.55), inset 0 0 0 1px #fff', padding: '12px 14px 10px', animation: 'duel-cap .35s ease-out' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                            <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 2, color: '#fff', background: '#B8941E', borderRadius: 999, padding: '1px 9px' }}>{demo.n} / {demo.total}</span>
                            <div style={{ flex: 1, height: 4, borderRadius: 2, background: '#E7E5E4', overflow: 'hidden' }}><div style={{ width: `${(demo.n / demo.total) * 100}%`, height: '100%', background: '#10B981', transition: 'width .4s ease' }} /></div>
                        </div>
                        <div style={{ fontSize: Math.max(15, Math.min(20, SW / 52)), fontWeight: 800, lineHeight: 1.4, color: INK }}>{lang === 'ja' ? DEMO_JA[demo.n - 1] : demo.cap}</div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                            <button data-act="demo-skip" onClick={stopDemo} style={{ ...btn(true), fontSize: 12, padding: '7px 16px' }}>{b.skip}</button>
                            <button onClick={runDemo} style={{ ...btn(false), fontSize: 12, padding: '7px 16px' }}>{b.restart}</button>
                        </div>
                    </div>
                </>
            )}

            {/* ターンの帯 */}
            {banner && (
                <div style={{ position: 'absolute', left: -60, right: -60, top: midY - 48, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 30,
                    background: banner.startsWith('YOUR') ? 'linear-gradient(90deg, transparent, rgba(4,120,87,0.94) 22%, rgba(4,120,87,0.94) 78%, transparent)' : 'linear-gradient(90deg, transparent, rgba(159,18,57,0.94) 22%, rgba(159,18,57,0.94) 78%, transparent)',
                    borderTop: '3px solid #FFF2A8', borderBottom: '3px solid #FFF2A8', animation: 'duel-banner 1.25s ease-in-out forwards' }}>
                    <span style={{ fontSize: Math.min(60, SW / 11), fontWeight: 900, letterSpacing: 12, color: '#fff', fontFamily: 'Georgia, serif', textShadow: '0 3px 0 rgba(0,0,0,0.4), 0 0 26px rgba(255,242,168,0.95)' }}>{banner.startsWith('YOUR') ? b.yourTurn : b.rivalTurn}</span>
                </div>
            )}

            {/* 決着。白く飛ばさず、盤面を暗く落として、上下の帯・光・1字ずつの題・数え上げる数字を順に出す(本人 2026-11-27「しょぼすぎ」で作り直し) */}
            {g.winner !== null && (() => {
                const win = g.winner === 0;
                const title = win ? 'VICTORY' : 'DEFEAT';
                const tone = win ? { a: '#FFF6C8', b: '#F6C85F', c: '#8C6D0F', glow: 'rgba(246,200,95,0.9)', veil: 'rgba(28,18,4,0.72)' } : { a: '#E5E7EB', b: '#94A3B8', c: '#334155', glow: 'rgba(148,163,184,0.7)', veil: 'rgba(8,12,24,0.8)' };
                const fs0 = Math.min(150, SW / 5.6);
                const Q = questRef.current;   // 旅(/word-duel/quest)から来た対戦: 顔はモンスター、町の話(依頼・最終試験・ホーム)は出さない
                const backTxt = Q ? (win ? (Q.kind && Q.kind !== 'wild' ? '旅に戻る' : `${Q.foe.label}をつかまえに行く`) : '野原へ戻る') : '';
                const tile = (label: string, value: number, suffix: string, delay: number) => (
                    <div style={{ minWidth: Math.min(170, SW / 3.6), padding: '10px 18px', textAlign: 'center', borderTop: `1px solid ${tone.b}`, borderBottom: `1px solid ${tone.b}`, background: 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))', animation: `duel-fadeup .6s ease-out ${delay}s both` }}>
                        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 4, color: tone.b }}>{label}</div>
                        <div style={{ fontSize: Math.min(40, SW / (suffix.length > 3 ? 22 : 14)), fontWeight: 900, fontFamily: 'Georgia, serif', color: '#fff', lineHeight: 1.15, whiteSpace: 'nowrap' }}><CountUp to={value} delay={delay * 1000 + 200} />{suffix}</div>
                    </div>
                );
                return (
                    <div data-result={title} style={{ position: 'absolute', inset: 0, zIndex: 40, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        background: `radial-gradient(ellipse 70% 60% at 50% 46%, rgba(0,0,0,0) 0%, ${tone.veil} 78%)`, backdropFilter: `blur(5px) saturate(${win ? 0.85 : 0.25}) brightness(0.62)`, WebkitBackdropFilter: `blur(5px) saturate(${win ? 0.85 : 0.25}) brightness(0.62)`, animation: 'duel-veil .7s ease-out both' }}>
                        {/* 上からの光 */}
                        <div style={{ position: 'absolute', left: '50%', top: '-60%', width: SW * 1.6, height: SH * 2, marginLeft: -SW * 0.8, pointerEvents: 'none', opacity: win ? 0.55 : 0.22, mixBlendMode: 'screen',
                            background: `repeating-conic-gradient(from 150deg at 50% 0%, ${tone.glow} 0deg 2.200deg, rgba(0,0,0,0) 2.200deg 7deg)`, maskImage: 'radial-gradient(ellipse 50% 60% at 50% 0%, #000 0%, transparent 72%)', WebkitMaskImage: 'radial-gradient(ellipse 50% 60% at 50% 0%, #000 0%, transparent 72%)', animation: 'duel-sway 9s ease-in-out infinite alternate' }} />
                        {/* 舞う粒(勝ちは金が昇る、負けは灰が降る) */}
                        {Array.from({ length: 44 }).map((_, i) => {
                            const x = (i * 61) % 100, size = 2 + (i % 4), dur = 4 + (i % 5), delay = -((i * 0.37) % 5);
                            return <span key={i} style={{ position: 'absolute', left: `${x}%`, [win ? 'bottom' : 'top']: -10, width: size, height: size, borderRadius: '50%', background: i % 3 ? tone.b : '#fff', boxShadow: `0 0 ${size * 3}px ${tone.glow}`, opacity: 0, pointerEvents: 'none',
                                ['--dx' as string]: `${((i * 29) % 80) - 40}px`, ['--dy' as string]: `${(win ? -1 : 1) * SH * 1.05}px`, animation: `duel-mote ${dur}s linear ${delay}s infinite` } as React.CSSProperties} />;
                        })}
                        {/* 映画の帯 */}
                        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SH * 0.1, background: '#07060C', animation: 'duel-bar-top .7s cubic-bezier(.2,.8,.2,1) both' }} />
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: SH * 0.1, background: '#07060C', animation: 'duel-bar-bottom .7s cubic-bezier(.2,.8,.2,1) both' }} />

                        {/* 勝った瞬間の決めポーズ(3D)。読み込めるまでは、下の顔の輪だけ */}
                        {win && pack && !LITE && !Q && (
                            <Figure3D file="/duel/3d/you.glb" pose="Victory_Cheer" spin={false} drag={false} stand={false} zoom={1.1}
                                style={{ width: Math.min(300, SW * 0.7), height: Math.min(330, SH * 0.36), marginBottom: -Math.min(10, SH * 0.012), pointerEvents: 'none', animation: 'duel-crest .9s cubic-bezier(.2,1.5,.4,1) .1s both' }} />
                        )}
                        {/* 勝った側の顔(3Dの像が出たら、こちらは引っこめる) */}
                        <style>{'[data-figure="ready"] ~ [data-crest] { display: none !important; }'}</style>
                        <div data-crest style={{ position: 'relative', width: Math.min(120, SH * 0.14), height: Math.min(120, SH * 0.14), borderRadius: '50%', padding: 4, background: `conic-gradient(${tone.c}, ${tone.a}, ${tone.b}, ${tone.c}, ${tone.a}, ${tone.b}, ${tone.c})`, boxShadow: `0 0 40px 6px ${tone.glow}`, animation: 'duel-crest .9s cubic-bezier(.2,1.5,.4,1) .25s both' }}>
                            <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: '#14101F' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                {Q ? <img src={win ? Q.me.art : Q.foe.art} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', background: 'radial-gradient(#3A2E12, #14101F 70%)' }} />
                                    : ART[win ? 'leader-you' : 'leader-rival'] && <img src={pic(win ? 'leader-you' : 'leader-rival')} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: win ? undefined : 'saturate(0.6)' }} />}
                            </div>
                        </div>

                        {/* 題: 1字ずつ */}
                        <div style={{ position: 'relative', marginTop: 10, display: 'flex', fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: fs0, lineHeight: 1, letterSpacing: fs0 * 0.06 }}>
                            {title.split('').map((ch, i) => (
                                <span key={i} style={{ display: 'inline-block', background: `linear-gradient(180deg, ${tone.a} 0%, ${tone.b} 46%, ${tone.c} 54%, ${tone.b} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: `drop-shadow(0 3px 0 rgba(0,0,0,0.55)) drop-shadow(0 0 22px ${tone.glow})`, animation: `duel-letter .7s cubic-bezier(.2,1.3,.3,1) ${0.55 + i * 0.07}s both` }}>{ch}</span>
                            ))}
                        </div>
                        <div style={{ position: 'relative', width: Math.min(560, SW * 0.7), height: 2, marginTop: 10, background: `linear-gradient(90deg, transparent, ${tone.a}, transparent)`, boxShadow: `0 0 12px ${tone.glow}`, animation: 'duel-line .8s ease-out 1.15s both' }} />
                        <div style={{ position: 'relative', marginTop: 8, fontSize: Math.max(11, Math.min(15, SW / 60)), fontWeight: 700, letterSpacing: 6, color: tone.a, animation: 'duel-fadeup .6s ease-out 1.3s both' }}>{win && ladderRef.current ? (lang === 'ja' ? jw(`依頼を果たした${!missRef.current && knowsRef.current >= 3 ? ' ― 全知' : me.hp <= 2 ? ' ― 紙一重' : knowsRef.current >= 8 ? ' ― 一刀両断' : ''}`) : `JOB DONE${!missRef.current && knowsRef.current >= 3 ? ' ― ALL KNOWN' : me.hp <= 2 ? ' ― BY A THREAD' : ''}`) : Q ? (win ? `${Q.foe.label}に勝った` : `${Q.me.label.replace(/ Lv\d+$/, '')}が倒れた`) : win ? b.winSub : b.loseSub}</div>

                        <div style={{ position: 'relative', display: 'flex', gap: Math.min(26, SW / 40), marginTop: 22 }}>
                            {tile(b.tLeader, me.hp, lang === 'ja' ? '' : ' HP', 1.5)}
                            {tile(b.tTurns, g.turn, '', 1.65)}
                            {tile(pack && win && streakOf(pack.id).cur >= 2 ? (lang === 'ja' ? `${streakOf(pack.id).cur} 連勝中` : `${streakOf(pack.id).cur}-WIN STREAK`) : b.tRecord, record.win, ` ${b.win} · ${record.lose} ${b.lose}`, 1.8)}
                        </div>
                        {pack && pool && !DEEP && !tutor && !trailerOn && !Q && (() => {
                            const gl = goalOf(pool, prog), ne = JN ? null : nextEpisode(gl.g, gl.G), leftAll = gl.G - gl.g;
                            return (
                                <div data-next-goal style={{ position: 'relative', marginTop: 16, width: 'min(92%, 460px)', padding: '10px 14px', borderRadius: 12, border: `1px solid ${tone.b}`, background: 'rgba(0,0,0,0.35)', textAlign: 'center', animation: 'duel-fadeup .6s ease-out 2s both' }}>
                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                                        <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 20, color: '#fff' }}>{gl.g} <span style={{ fontSize: 13, color: tone.b }}>/ {gl.G}</span></span>
                                        <span style={{ fontSize: 13.5, fontWeight: 800, color: '#FFF6C8' }}>{ne ? (ne.left > 0 ? (lang === 'ja' ? `あと ${ne.left} 語で「${ne.title.replace(/^第\d+話　/, '')}」` : `${ne.left} more to the next episode`) : (lang === 'ja' ? `次の依頼で「${ne.title.replace(/^第\d+話　/, '')}」が始まる` : 'The next episode starts with your next job')) : (lang === 'ja' ? (JN ? `${J_LANDS[gl.ch]}の言葉は、あと ${leftAll} 語` : `この地区は、あと ${leftAll} 語`) : `${leftAll} words left in this district`)}</span>
                                    </div>
                                    <div style={{ height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.16)', overflow: 'hidden', marginTop: 6 }}><div style={{ width: `${(gl.g / gl.G) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #F6C85F, #FFF6C8)' }} /></div>
                                </div>
                            );
                        })()}

                        <div style={{ position: 'relative', marginTop: 26, display: 'flex', gap: 12, alignItems: 'center', animation: 'duel-fadeup .6s ease-out 2.2s both' }}>
                            {net?.role === 'guest' ? <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{b.guestAgain}{pack && typeof window !== 'undefined' && /toniolab\.com$/.test(window.location.hostname) && <a data-act="guest-start" href="/english/duel" style={{ display: 'inline-block', marginLeft: 12, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 15, borderRadius: 10, padding: '8px 18px', textDecoration: 'none' }}>{LANG === 'ja' ? '自分でも始める(無料)' : 'Start your own (free)'}</a>}</span> : (
                                Q ? <>
                                    {seen.current.size > 0 && <button data-act="review" style={{ ...btn(false), background: 'rgba(255,255,255,0.08)', color: '#fff', border: `1px solid ${tone.b}` }} onClick={() => setReview(true)}>{b.words} · {seen.current.size}</button>}
                                    {!win && <button data-act="rematch" style={{ ...btn(false), background: 'rgba(255,255,255,0.08)', color: '#fff', border: `1px solid ${tone.b}` }} onClick={() => { window.location.href = `/english/duel?from=quest&wild=${Q.foe.key}`; }}>もう一度 挑む</button>}
                                    <a data-act="quest-back" href="/word-duel/quest?back=1" style={{ ...btn(true), fontSize: 16, padding: '13px 26px', textDecoration: 'none' }}>{backTxt}</a>
                                </> : <>
                                    <button style={{ ...btn(false), background: 'rgba(255,255,255,0.08)', color: '#fff', border: `1px solid ${tone.b}` }} onClick={() => { leaveNet(); gameRef.current = null; setGame(null); }}>{b.home}</button>
                                    {pack && !verdict && pool && fillDeck(prog, pool).length > 0 && <button data-act="check" style={{ ...btn(true), fontSize: 16, padding: '13px 26px' }} onClick={() => { setPicks([]); setFlips([]); setPromo(true); }}>{lang === 'ja' ? '最終試験へ' : 'ASCENSION'}</button>}
                                    {pack && seen.current.size > 0 && <button data-act="review" style={{ ...btn(false), background: 'rgba(255,255,255,0.08)', color: '#fff', border: `1px solid ${tone.b}` }} onClick={() => setReview(true)}>{b.words} · {seen.current.size}</button>}
                                    {g.reading && bank && readLog.current.length > 0 && <button data-act="report" style={{ ...btn(true), fontSize: 16, padding: '13px 26px', background: 'linear-gradient(135deg, #34D399, #047857)', boxShadow: '0 6px 16px rgba(4,120,87,0.5)' }} onClick={() => setReport(true)}>{b.report}</button>}
                                    {!net && <button data-act="rematch" style={{ ...btn(true), fontSize: 16, padding: '13px 34px' }} onClick={start}>{b.rematch}</button>}
                                </>
                            )}
                        </div>
                    </div>
                );
            })()}

            {/* この対戦で出た単語。意味は隠してあり、押すと出る(思い出せるかを自分で確かめる) */}
            {review && (
                <div data-act="review-list" style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(8,6,2,0.94)', overflowY: 'auto', padding: '18px 16px 40px' }}>
                    <div style={{ maxWidth: 760, margin: '0 auto' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 24, letterSpacing: 2, color: '#F6C85F' }}>{b.reviewTitle}</div>
                            <button onClick={() => setReview(false)} style={{ ...btn(false), marginLeft: 'auto' }}>{b.back}</button>
                        </div>
                        <div style={{ marginTop: 4, fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>{b.reviewHelp}</div>
                        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {[...seen.current.values()].map(c => (
                                <div key={c.id} onClick={() => setShownJa(x => ({ ...x, [c.id]: !x[c.id] }))} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 10, borderRadius: 12, cursor: 'pointer', background: 'linear-gradient(180deg, rgba(42,31,8,0.86), rgba(20,14,4,0.92))', border: '1.5px solid #D4AF37' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    {ART[`card-${c.id}`] && <img src={pic(`card-${c.id}`)} loading="lazy" decoding="async" alt="" style={{ width: 64, height: 90, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                                            <span style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 24, color: '#FFF6C8' }}>{c.word}</span>
                                            <span style={{ fontSize: 15, fontWeight: 800, color: shownJa[c.id] ? '#fff' : 'rgba(255,255,255,0.4)' }}>{shownJa[c.id] ? c.ja : b.tapMeaning}</span>
                                        </div>
                                        <div style={{ marginTop: 3, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 15, lineHeight: 1.4, color: '#FFFDF2' }}>{c.text}</div>
                                        {shownJa[c.id] && <div style={{ marginTop: 3, fontSize: 13, lineHeight: 1.5, color: 'rgba(255,255,255,0.85)' }}>{c.lineJa}</div>}
                                    </div>
                                    <button onClick={e => { e.stopPropagation(); speakLine(c.text, c.id); }} style={{ ...btn(false), flexShrink: 0 }}>▶</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* 対戦のあとの確認テスト */}
            {quiz && pool && (
                <Quiz title={lang === 'ja' ? '最終試験' : 'Final Exam'} sub={lang === 'ja' ? jw(`覚えたと言った言葉を確かめる（${quiz.length} 問）。通れば糸になる。外した言葉は鞄に残る。`) : `${quiz.length} words from this duel. ${HALL_NEED} correct answers on different days put a word in the Hall.`} cards={quiz} pool={pool} onClose={() => setQuiz(null)}
                    onDone={res => {
                        const before = prog;
                        const after = applyAnswers(before, res, pool, false);
                        updateProg(pr => applyAnswers(pr, res, pool, false));   // 空いた枠は、すぐには埋めない(迎える言葉を選ばせる)
                        setInvite([]);
                        setVerdict({ score: Object.values(res).filter(Boolean).length, n: quiz.length, fresh: quiz.filter(c => !inHall(before, c.id) && inHall(after, c.id)), boss: bossRef.current,
                            rb: rankOf(pool.filter(c => owned(before, c.id)).length), ra: rankOf(pool.filter(c => owned(after, c.id)).length) });
                        setQuiz(null);
                        if (quiz.some(c => !inHall(before, c.id) && inHall(after, c.id))) playSfx('win');
                    }} />
            )}
            {/* 見切り: 相手の言葉の意味を、声をたよりに選ぶ */}
            {parry && (parry.choices.length === 0 || (parry.check && parry.done !== undefined)) && (
                <div data-parry style={{ position: 'absolute', left: '50%', bottom: handPeek + 14, transform: 'translateX(-50%)', zIndex: 72, width: Math.min(SW - 20, 560), textAlign: 'center' }}>
                    {parry.done === undefined ? (
                        <>
                            <div style={{ fontSize: 14, fontWeight: 900, letterSpacing: 4, color: '#FFF2A8', textShadow: '0 1px 4px #000, 0 0 12px rgba(0,0,0,0.9)' }}>{lang === 'ja' ? 'この言葉、知ってる？' : 'Do you know this word?'}</div>
                            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 8 }}>
                                <button data-parry-choice="right" onClick={() => parryRes.current?.(true)} style={{ flex: 1, maxWidth: 250, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 20, letterSpacing: 2, borderRadius: 14, padding: '15px 0', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.6), 0 0 22px rgba(246,200,95,0.6)' }}>{lang === 'ja' ? '知ってる' : 'I know it'}<div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, marginTop: 2 }}>{lang === 'ja' ? jw('一撃で倒して、糸にする') : 'One hit. It becomes a thread'}</div></button>
                                <button data-parry-choice="wrong" onClick={() => parryRes.current?.(false)} style={{ flex: 1, maxWidth: 250, border: '2px solid rgba(255,255,255,0.6)', background: 'linear-gradient(180deg, rgba(42,31,8,0.96), rgba(20,14,4,0.98))', color: '#fff', fontWeight: 900, fontSize: 20, letterSpacing: 2, borderRadius: 14, padding: '15px 0', cursor: 'pointer', boxShadow: '0 8px 20px rgba(0,0,0,0.6)' }}>{lang === 'ja' ? '知らない' : 'I do not'}<div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, marginTop: 2, color: 'rgba(255,255,255,0.75)' }}>{lang === 'ja' ? '意味を見て、戦って覚える' : 'See the meaning and fight it'}</div></button>
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'inline-block', maxWidth: '100%', background: 'rgba(8,6,2,0.9)', border: `2px solid ${parry.done ? '#F6C85F' : 'rgba(255,255,255,0.6)'}`, borderRadius: 14, padding: '8px 20px', animation: 'duel-win .3s ease-out both' }}>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 22, letterSpacing: 2, color: parry.done ? '#FFF6C8' : '#fff' }}>{parry.done ? (lang === 'ja' ? jw('糸 +1') : '+1 thread') : parry.lied ? (lang === 'ja' ? `ちがう — ${parry.spec.word}` : `Not quite — ${parry.spec.word}`) : parry.spec.word}<span style={{ fontSize: 16, marginLeft: 10, color: parry.done ? '#F6C85F' : '#FDE68A' }}>{parry.done ? parry.spec.word : ''} = {parry.spec.ja}</span></div>
                            {parry.done && parry.spec.after && <div style={{ marginTop: 2, fontSize: 14, fontWeight: 700, lineHeight: 1.6, color: '#FFFDF2' }}>{parry.spec.after}</div>}
                        </div>
                    )}
                </div>
            )}
            {parry && parry.choices.length > 0 && !(parry.check && parry.done !== undefined) && (
                <div data-parry style={{ position: 'absolute', left: '50%', bottom: handPeek + 14, transform: 'translateX(-50%)', zIndex: 72, width: Math.min(SW - 20, 640), textAlign: 'center' }}>
                    {parry.done === undefined ? (
                        <>
                            <div style={{ display: 'inline-block', fontSize: parry.check ? 15 : 13, fontWeight: 900, letterSpacing: 4, color: '#FFF2A8', textShadow: '0 1px 4px #000, 0 0 12px rgba(0,0,0,0.9)', ...(parry.check ? { background: 'rgba(8,6,2,0.92)', border: '1px solid rgba(246,200,95,0.55)', borderRadius: 99, padding: '5px 18px' } : {}) }}>{parry.check ? (lang === 'ja' ? 'ほんとに？ 意味はどれ' : 'Sure? Pick the meaning') : (lang === 'ja' ? '見切れ — 攻撃を1削ぐ' : 'READ IT — cut 1 attack')}</div>
                            <div style={parry.check ? { display: 'flex', flexDirection: 'column', gap: 7, alignItems: 'center', marginTop: 6, padding: '10px 10px 12px', borderRadius: 16, background: 'rgba(8,6,2,0.82)', border: '1px solid rgba(246,200,95,0.55)' } : { display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 6 }}>
                                {parry.choices.map(x => <button key={x} data-parry-choice={x === parry.spec.ja ? 'right' : 'wrong'} onClick={() => parryRes.current?.(x === parry.spec.ja)} style={{ border: '2px solid #D4AF37', background: 'linear-gradient(180deg, rgba(42,31,8,0.95), rgba(20,14,4,0.97))', color: '#fff', fontWeight: 800, fontSize: parry.check ? 16 : 14, lineHeight: 1.35, borderRadius: 10, padding: parry.check ? '12px 14px' : '9px 14px', cursor: 'pointer', maxWidth: parry.check ? 360 : 300, width: parry.check ? '100%' : undefined, textAlign: parry.check ? 'center' : 'left' }}>{x}</button>)}
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'inline-block', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 24, letterSpacing: 3, color: parry.done ? '#6EE7B7' : '#FCA5A5', background: 'rgba(8,6,2,0.85)', border: `2px solid ${parry.done ? '#10B981' : '#EF4444'}`, borderRadius: 12, padding: '6px 22px', animation: 'duel-win .3s ease-out both' }}>{parry.done ? (lang === 'ja' ? '見切った — 攻撃 −1' : 'READ — attack −1') : (lang === 'ja' ? `見切れず — ${parry.spec.ja}` : `MISSED — ${parry.spec.ja}`)}</div>
                    )}
                </div>
            )}

            {/* 振り返り: 対戦のあと、使った言葉を自分で見直して、入ったと思う言葉を進化させる(本人 2026-11-29「テストもいいけど、対戦終わったあと、自分で振り返る時間とか作って進化させればよくね?」) */}
            {promo && pool && (() => {
                const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
                const ids = [...new Set([...fillDeck(prog, pool), ...Object.keys(examRes)])];   // 通った言葉も、この画面には残して見せる
                const cands = (ids.map(id => pool.find(c => c.id === id)).filter(Boolean) as CardSpec[]).sort((a, b) => Number(seen.current.has(b.id)) - Number(seen.current.has(a.id)));
                const cw = portrait ? Math.floor((SW - 28 - 2 * 10) / 3) : 132;
                const passed = Object.values(examRes).filter(Boolean).length;
                const answer = (x: string) => {
                    if (!exam || exam.picked) return;
                    const ok = x === exam.c.ja;
                    setExam({ ...exam, picked: x });
                    setExamRes(r => ({ ...r, [exam.c.id]: ok }));
                    updateProg(pr => applyAnswers(pr, { [exam.c.id]: ok }, pool, false));
                    playSfx(ok ? 'win' : 'end');
                    window.setTimeout(() => setExam(null), ok ? (exam.c.after ? 2600 : 1400) : 1900);
                };
                const close = () => { setPromo(false); setFlips([]); setExam(null); setExamRes({}); settleDeck(); if (!DEEP && pool.some(c => !prog.words[c.id] && !owned(prog, c.id))) setComboOn(true); };   // 続けて10連コンボ   // 空いた所には、次の言葉が自動で入る
                return (
                    <div data-promo style={{ position: 'absolute', inset: 0, zIndex: 87, background: 'radial-gradient(ellipse at 50% 0%, rgba(120,90,20,0.55), rgba(8,6,2,0.97) 60%)', overflowY: 'auto', color: '#fff' }}>
                        <div style={{ maxWidth: 900, margin: '0 auto', padding: '20px 14px 120px', textAlign: 'center' }}>
                            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 6, color: '#F6C85F' }}>{J('対戦を終えて', 'AFTER THE DUEL')}</div>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 'clamp(30px, 6vw, 48px)', lineHeight: 1.15, background: 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{J('最終試験', 'Final Exam')}</div>
                            <div style={{ marginTop: 8, fontSize: 15, lineHeight: 1.8, color: '#FFFDF2' }}>{J(jw('覚えた札を押す。その場で意味を答える。正解すれば糸になり、鞄には次の言葉が入る。'), 'Tap a card you have learned and answer its meaning on the spot. Get it right and it becomes a thread, and a new word enters your bag.')}</div>
                            {passed > 0 && <div style={{ display: 'inline-block', marginTop: 10, fontSize: 15, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', borderRadius: 999, padding: '3px 18px' }}>{J(jw(`糸 +${passed}`), `+${passed} threads`)}</div>}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '26px 12px', justifyContent: 'center', marginTop: 24 }}>
                                {cands.map(c => {
                                    const res = examRes[c.id];
                                    return (
                                        <div key={c.id} data-promo-card={c.id} style={{ position: 'relative', width: cw }}>
                                            <div onClick={() => { if (res === undefined && !exam) { setExam({ c, choices: choicesFor(c, pool) }); speakWord(c); playSfx('select'); } }} style={{ cursor: res === undefined ? 'pointer' : 'default', filter: res === true ? 'drop-shadow(0 0 16px rgba(246,200,95,0.95))' : res === false ? 'saturate(0.5) brightness(0.75)' : undefined }}>
                                                <Card spec={{ ...c, ja: res === undefined ? '？？？' : c.ja }} w={cw} noCost fx={res === true ? 'chosen' : undefined} />
                                            </div>
                                            {res !== undefined && <span style={{ position: 'absolute', left: '50%', top: -10, transform: 'translateX(-50%) rotate(-3deg)', fontSize: 11, fontWeight: 900, letterSpacing: 1, color: res ? '#2A1F08' : '#fff', background: res ? 'linear-gradient(180deg, #FFF6C8, #F6C85F)' : '#57534E', border: '1.5px solid #fff', borderRadius: 6, padding: '1px 9px', whiteSpace: 'nowrap' }}>{res ? J(jw('糸になった'), 'THREAD') : J('鞄に残る', 'STAYS')}</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <div style={{ position: 'sticky', bottom: 0, display: 'flex', gap: 10, justifyContent: 'center', alignItems: 'center', padding: '12px 14px', background: 'linear-gradient(180deg, rgba(8,6,2,0), rgba(8,6,2,0.96) 35%)' }}>
                            <button data-act="promo-go" onClick={close} style={{ ...btn(true), fontSize: 17, padding: '13px 34px' }}>{J('終わる', 'Done')}</button>
                        </div>
                        {exam && (
                            <div data-exam style={{ position: 'fixed', inset: 0, zIndex: 3, background: 'rgba(8,6,2,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                                <div style={{ width: 'min(520px, 100%)', textAlign: 'center' }}>
                                    <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 6, color: '#F6C85F' }}>{J('最終試験', 'FINAL EXAM')}</div>
                                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 'clamp(34px, 8vw, 54px)', color: '#FFF6C8', textShadow: '0 0 22px rgba(246,200,95,0.6)' }}>{exam.c.word}</div>
                                    <div style={{ marginTop: 2, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 15, lineHeight: 1.5, color: 'rgba(255,255,255,0.85)' }}>{exam.c.text}</div>
                                    <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
                                        {exam.choices.map(x => {
                                            const right = x === exam.c.ja, mine = exam.picked === x;
                                            return <button key={x} data-exam-choice={right ? 'right' : 'wrong'} onClick={() => answer(x)} style={{ border: exam.picked ? (right ? '2px solid #F6C85F' : mine ? '2px solid #EF4444' : '2px solid rgba(255,255,255,0.2)') : '2px solid #D4AF37', background: exam.picked && right ? 'linear-gradient(180deg, #F6C85F, #B8941E)' : 'linear-gradient(180deg, rgba(42,31,8,0.95), rgba(20,14,4,0.97))', color: exam.picked && right ? '#2A1F08' : '#fff', fontWeight: 800, fontSize: 17, lineHeight: 1.4, borderRadius: 12, padding: '13px 16px', cursor: exam.picked ? 'default' : 'pointer', textAlign: 'left', opacity: exam.picked && !right && !mine ? 0.5 : 1 }}>{x}</button>;
                                        })}
                                    </div>
                                    {exam.picked && (
                                        <div style={{ marginTop: 14, animation: 'duel-cine-line .5s ease both' }}>
                                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 24, color: exam.picked === exam.c.ja ? '#FFF6C8' : '#FCA5A5' }}>{exam.picked === exam.c.ja ? J(jw('糸 +1'), '+1 thread') : J('鞄に残る', 'It stays in your bag')}</div>
                                            {exam.picked === exam.c.ja && exam.c.after && <div style={{ marginTop: 4, fontSize: 15, fontWeight: 700, lineHeight: 1.7, color: '#FFFDF2' }}>{exam.c.after}</div>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })()}

            {pack && !tutor && myTurn && g.winner === null && !awakenQ && (() => {
                const lethal = !foe.field.some(u => u.card.ability === 'WARD') && me.field.filter(u => canAttack(g, u)).reduce((a, u) => a + u.atk, 0) >= foe.hp;
                const canAw = !!g.surge && me.field.some(u => canEvolve(g, u));
                if (!lethal && !canAw) return null;
                return (
                    <div data-battle-banner style={{ position: 'absolute', left: '50%', top: midY, transform: 'translate(-50%, -50%)', zIndex: 30, pointerEvents: 'none', display: 'flex', gap: 8, alignItems: 'center', whiteSpace: 'nowrap' }}>
                        {lethal && <div data-lethal style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: Math.round(Math.min(SW * 0.05, 24)), letterSpacing: 3, color: '#fff', background: 'linear-gradient(180deg, #E11D48, #9F1239)', border: '2px solid #FFF6C8', borderRadius: 999, padding: '3px 16px', boxShadow: '0 0 22px 4px rgba(225,29,72,0.8)', animation: 'duel-chev .7s ease-in-out infinite' }}>{lang === 'ja' ? 'とどめを刺せる' : 'LETHAL'}</div>}
                        {!lethal && canAw && <div data-awaken-hint style={{ fontWeight: 900, fontSize: Math.round(Math.min(SW * 0.036, 16)), color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #2A1F08', borderRadius: 999, padding: '2px 14px', boxShadow: '0 0 18px 3px rgba(246,200,95,0.8)', animation: 'duel-chev 1.1s ease-in-out infinite' }}>{lang === 'ja' ? `◆ を押すと覚醒(あと ${g.surge!.pts[0]} 回)` : `Tap ◆ to awaken (${g.surge!.pts[0]} left)`}</div>}
                    </div>
                );
            })()}
            {trailerOn && (
                <div data-act="trailer" style={{ position: 'absolute', inset: 0, zIndex: 300 }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '7%', background: 'linear-gradient(180deg, #000, rgba(0,0,0,0))', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '7%', background: 'linear-gradient(0deg, #000, rgba(0,0,0,0))', pointerEvents: 'none' }} />
                    <button data-act="trailer-skip" onClick={stopTrailer} style={{ position: 'absolute', right: 12, top: 10, border: '1px solid rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.55)', color: '#fff', fontWeight: 800, fontSize: 12, borderRadius: 999, padding: '6px 14px', cursor: 'pointer' }}>{lang === 'ja' ? '飛ばす' : 'Skip'}</button>
                </div>
            )}
            {awakenQ && pool && <Awaken auto={trailerOn} card={awakenQ.spec} cloze={trailerOn ? null : awakenQ.cloze} choices={choicesFor(awakenQ.spec, pool)} art={artFor(awakenQ.spec)} lang={lang} sfx={n => sfx(n as Parameters<typeof sfx>[0])} onDone={onAwaken} />}
            {/* 一撃: 知っている言葉を、金の線で斬る。続けて当てると数が上がる */}
            {slash && (
                <div key={slash.k} data-act="slash" style={{ position: 'absolute', inset: 0, zIndex: 80, pointerEvents: 'none', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 42%, rgba(255,246,200,0.55), rgba(255,246,200,0) 60%)', animation: 'duel-cine-flash .7s ease-out forwards' }} />
                    <div style={{ position: 'absolute', left: '-20%', top: '42%', width: '140%', height: 6, transform: 'rotate(-14deg)', transformOrigin: '50% 50%' }}>
                        <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, transparent, #FFF6C8 20%, #F6C85F 50%, #FFF6C8 80%, transparent)', boxShadow: '0 0 26px 8px rgba(246,200,95,0.9)', transformOrigin: '0 50%', animation: 'duel-slash-line .32s cubic-bezier(.3,0,.1,1) both' }} />
                    </div>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: '30%', textAlign: 'center', animation: 'duel-slash-text 1.3s ease-out both' }}>
                        <div style={{ fontFamily: 'Georgia, "Yu Mincho", serif', fontWeight: 900, fontSize: Math.round(Math.min(SW * 0.13, 86)), lineHeight: 1, color: '#FFF6C8', textShadow: '0 5px 0 #5B0F1F, 0 0 34px rgba(246,200,95,0.95)' }}>{lang === 'ja' ? '一撃' : 'ONE HIT'}</div>
                        <div style={{ marginTop: 6, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 900, fontSize: Math.round(Math.min(SW * 0.06, 34)), color: '#fff', textDecoration: 'line-through', textDecorationColor: '#F6C85F', textShadow: '0 2px 8px #000' }}>{slash.word}</div>
                        {slash.chain >= 2 && <div style={{ marginTop: 6, fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: Math.round(Math.min(SW * 0.08, 46)), color: '#F6C85F', textShadow: '0 3px 0 #2A1F08, 0 0 20px rgba(246,200,95,0.8)' }}>{slash.chain}{lang === 'ja' ? ' 連' : ' IN A ROW'}</div>}
                    </div>
                </div>
            )}
            {comboOn && pool && (
                <Combo pool={pool} prog={prog} onClose={() => { setComboOn(false); settleDeck(); }}
                    onKnow={c => updateProg(pr => ({ ...pr, words: { ...pr.words, [c.id]: { seen: 1, ok: ['c1'], miss: 0 } } }))}
                    onDont={c => updateProg(pr => ({ ...pr, words: { ...pr.words, [c.id]: { seen: 1, ok: [], miss: 0 } }, loot: [...(pr.loot || []).filter(x => x !== c.id), c.id] }))} />
            )}
            {/* その結果: 何問当たったか、殿堂入りした語 */}
            {verdict && (
                <div data-verdict style={{ position: 'absolute', inset: 0, zIndex: 88, background: 'rgba(8,6,2,0.95)', overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div style={{ maxWidth: 560, width: '100%', textAlign: 'center', color: '#fff' }}>
                        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 3, color: '#F6C85F' }}>{lang === 'ja' ? '最終試験の結果' : 'FINAL EXAM'}</div>
                        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 64, lineHeight: 1.1, color: '#FFF6C8' }}>{verdict.score} <span style={{ fontSize: 30, color: '#D4AF37' }}>/ {verdict.n}</span></div>
                        {verdict.fresh.length > 0 ? (
                            <>
                                {/* 殿堂入り: 上から光が差し、言葉が金に染まる */}
                                <div style={{ position: 'fixed', left: '50%', top: '-40%', width: '160vw', height: '180vh', marginLeft: '-80vw', pointerEvents: 'none', mixBlendMode: 'screen', opacity: 0.5, zIndex: -1,
                                    background: 'repeating-conic-gradient(from 150deg at 50% 0%, rgba(246,200,95,0.9) 0deg 2.2deg, rgba(0,0,0,0) 2.2deg 7deg)', maskImage: 'radial-gradient(ellipse 50% 60% at 50% 0%, #000 0%, transparent 72%)', WebkitMaskImage: 'radial-gradient(ellipse 50% 60% at 50% 0%, #000 0%, transparent 72%)', animation: 'duel-sway 9s ease-in-out infinite alternate' }} />
                                {verdict.ra > verdict.rb && (
                                    <div data-rankup style={{ marginTop: 10, animation: 'duel-crest .9s cubic-bezier(.2,1.5,.4,1) .3s both' }}>
                                        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 5, color: '#F6C85F' }}>{lang === 'ja' ? '階位が上がった' : 'RANK UP'}</div>
                                        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 46, lineHeight: 1.1, color: '#FFF6C8', textShadow: '0 0 26px rgba(246,200,95,0.9)' }}>Lv {verdict.rb} <span style={{ color: '#F6C85F' }}>→</span> Lv {verdict.ra}</div>
                                    </div>
                                )}
                                <div style={{ marginTop: 10, fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 30, color: '#F6C85F', textShadow: '0 0 20px rgba(246,200,95,0.8)' }}>{lang === 'ja' ? `殿堂入り ${verdict.fresh.length} 語` : `${verdict.fresh.length} into the Hall`}</div>
                                <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>{verdict.fresh.map((c, i) => <div key={c.id} style={{ position: 'relative', filter: 'drop-shadow(0 0 20px rgba(246,200,95,0.95))', animation: `duel-crest .8s cubic-bezier(.2,1.5,.4,1) ${0.5 + i * 0.25}s both` }}><Card spec={c} w={130} noCost fx="chosen" /><span style={{ position: 'absolute', left: '50%', top: -11, transform: 'translateX(-50%) rotate(-4deg)', fontSize: 12, fontWeight: 900, letterSpacing: 2, color: '#2A1F08', background: 'linear-gradient(180deg, #FFF6C8, #F6C85F)', border: '2px solid #fff', borderRadius: 6, padding: '1px 10px', whiteSpace: 'nowrap', boxShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>{lang === 'ja' ? '殿堂入り' : 'HALL'}</span></div>)}
                                    <div style={{ flexBasis: '100%' }} />
                                    {verdict.fresh.filter(c => c.after).map((c, i) => (
                                        <div key={`a${c.id}`} data-after={c.id} style={{ flexBasis: '100%', maxWidth: 560, margin: '0 auto', textAlign: 'left', padding: '10px 14px', borderRadius: 12, background: 'rgba(10,8,30,0.9)', border: '1px solid rgba(246,200,95,0.6)', animation: `duel-cine-line .9s ease ${1.2 + i * 0.5}s both` }}>
                                            <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{c.word} ・ {lang === 'ja' ? '後日談' : 'AFTERWARDS'}</div>
                                            <div style={{ fontSize: 16, lineHeight: 1.7, fontWeight: 700, color: '#FFFDF2' }}>{c.after}</div>
                                        </div>
                                    ))}</div>
                                <div style={{ marginTop: 12, fontSize: 14, lineHeight: 1.7 }}>{lang === 'ja' ? `手にした言葉が ${verdict.fresh.length} 語増えた。空いた枠には、次の言葉が入る。` : 'Your level went up. New words take the empty slots.'}</div>
                            </>
                        ) : (
                            <div style={{ marginTop: 12, fontSize: 15, lineHeight: 1.8 }}>{lang === 'ja' ? jw('通った言葉は糸になった。外した言葉は鞄に残る。空いた枠には、次の言葉がもう入っている。') : 'The words you passed are threads now. The ones you missed stay in your bag. New words have already filled the gaps.'}</div>
                        )}
                        {pool && verdict.fresh.length > 0 && (() => {
                            // 空いた枠に迎える言葉: 戦利品が先、そのあと次の未踏の言葉
                            const cur = prog.deck.filter(id => !owned(prog, id));
                            const lootAt = (c: CardSpec) => { const i = (prog.loot || []).indexOf(c.id); return i < 0 ? 999 : i; };
                            const opts = pool.filter(c => !owned(prog, c.id) && !cur.includes(c.id)).sort((x, y) => lootAt(x) - lootAt(y) || Math.abs(chapterOf(x) - prog.start) - Math.abs(chapterOf(y) - prog.start) || (x.no || 0) - (y.no || 0)).slice(0, 8);
                            const room = verdict.fresh.length;
                            if (opts.length >= 0) return null;   // 次の言葉は自動で鞄に入る(本人「次のは自動で入る」)。選ばせる画面は出さない
                            return (
                                <div data-invite style={{ marginTop: 16, padding: '12px 12px 14px', borderRadius: 12, border: '1.5px solid #D4AF37', background: 'rgba(255,255,255,0.05)' }}>
                                    <div style={{ fontSize: 15, fontWeight: 900, color: '#FFF6C8' }}>{lang === 'ja' ? `空いた枠に迎える言葉を選ぼう（${invite.length} /${room}）` : `Choose words for the open slots (${invite.length} / ${room})`}</div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 10 }}>
                                        {opts.map(c => {
                                            const on = invite.includes(c.id), isLoot = (prog.loot || []).includes(c.id);
                                            return <button key={c.id} data-invite-word={c.id} onClick={() => setInvite(x => x.includes(c.id) ? x.filter(y => y !== c.id) : x.length >= room ? x : [...x, c.id])} style={{ border: `2px solid ${on ? '#F6C85F' : 'rgba(212,175,55,0.5)'}`, background: on ? 'rgba(246,200,95,0.25)' : 'rgba(0,0,0,0.35)', color: '#fff', borderRadius: 10, padding: '7px 12px', cursor: 'pointer', textAlign: 'left' }}>
                                                <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 17, color: '#FFF6C8' }}>{c.word}</div>
                                                <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, color: isLoot ? '#FDA4AF' : '#D4AF37' }}>{isLoot ? (lang === 'ja' ? '戦利品' : 'SPOILS') : (lang === 'ja' ? '未踏' : 'NEW')} · {bandText(c.band || 500)}</div>
                                            </button>;
                                        })}
                                    </div>
                                    <div style={{ marginTop: 8, fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{lang === 'ja' ? '選ばなかった枠は、戦利品から順に入る。' : 'Unfilled slots take spoils first.'}</div>
                                </div>
                            );
                        })()}
                        {(prog.loot || []).length > 0 && <div style={{ marginTop: 12, fontSize: 14, lineHeight: 1.7, color: '#FDE68A' }}>{lang === 'ja' ? `戦利品: 相手が使った言葉のうち、まだ手にしていない ${(prog.loot || []).length} 語が、次のデッキに入る。` : `Spoils: ${(prog.loot || []).length} of the rival's words will enter your next decks.`}</div>}
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 22, flexWrap: 'wrap' }}>
                            <button onClick={() => { settleDeck(); setVerdict(null); leaveNet(); gameRef.current = null; setGame(null); setPlacedMsg(null); setView('story'); }} style={{ ...btn(false), background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid #D4AF37' }}>{lang === 'ja' ? '街と殿堂を見る' : 'Journey & Hall'}</button>
                            <button data-act="again" onClick={() => { settleDeck(); setTimeout(start, 60); }} style={{ ...btn(true), fontSize: 16, padding: '13px 30px' }}>{b.rematch}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* 読解モード: 問題の画面と、対戦のあとの成績 */}
            {rite?.kind === 'p5' && <Part5Rite key={rite.q.k} q={rite.q} ja={lang === 'ja'} turn={Math.ceil(g.turn / 2)} narrow={SW < 640} sfx={sfx} onDone={r => onRead5(rite.q, r)} />}
            {rite?.kind === 'p6' && (() => {
                const u = me.field.find(x => x.uid === rite.uid);
                if (!u) return null;
                return <Part6Rite key={`${rite.set.k}-${rite.qi}`} set={rite.set} qi={rite.qi} ja={lang === 'ja'} narrow={SW < 760} sfx={sfx}
                    unit={<Token spec={u.card} w={portrait ? 64 : 84} atk={u.atk} hp={u.hp} />} onCancel={() => setRite(null)} onDone={r => onEvolve(rite.set, rite.qi, rite.uid, r)} />;
            })()}
            {rite?.kind === 'p7' && (() => {
                const d = g.reading?.docs.find(x => x.uid === rite.doc), set = d && docSets.current.get(d.key);
                if (!d || !set) return null;
                return <Part7Reader set={set} doc={d} ja={lang === 'ja'} narrow={SW < 760} busy={busy.current} sfx={sfx} onClose={() => setRite(null)} onAnswer={r => onDocAnswer(d.uid, set.k, r)} />;
            })()}
            {report && bank && <ReadingReport log={readLog.current} bank={bank} ja={lang === 'ja'} onClose={() => setReport(false)} />}

            {/* 演出の層 */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 70 }}>
                {beams.length > 0 && (
                    <svg width={SW} height={SH} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
                        {beams.map(x => (
                            <g key={x.id}>
                                <line x1={x.x1} y1={x.y1} x2={x.x2} y2={x.y2} stroke={x.color} strokeWidth="16" strokeLinecap="round" opacity="0.35" style={{ filter: `drop-shadow(0 0 12px ${x.color})` }}>
                                    <animate attributeName="opacity" values="0;0.6;0" dur="0.85s" fill="freeze" />
                                </line>
                                <line x1={x.x1} y1={x.y1} x2={x.x2} y2={x.y2} stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeDasharray="40 2000">
                                    <animate attributeName="stroke-dashoffset" values={`0;${-Math.hypot(x.x2 - x.x1, x.y2 - x.y1)}`} dur="0.35s" fill="freeze" />
                                    <animate attributeName="opacity" values="1;1;0" dur="0.85s" fill="freeze" />
                                </line>
                            </g>
                        ))}
                    </svg>
                )}
                {selUnit && aim && (() => {
                    const from = center(`[data-u="${selUnit.uid}"]`);
                    if (!from) return null;
                    const dx = aim.x - from.x, dy = aim.y - from.y, len = Math.hypot(dx, dy);
                    if (len < tokenW * 0.6) return null;
                    // 弧: 中点を、進む向きの左へ持ち上げた2次曲線
                    const bow = Math.min(90, len * 0.22) * (dx >= 0 ? 1 : -1);
                    const cx = (from.x + aim.x) / 2 + (dy / len) * bow, cy = (from.y + aim.y) / 2 - (dx / len) * bow;
                    const n = Math.max(4, Math.round(len / 30));
                    const at = (t: number) => {
                        const u = 1 - t;
                        return { x: u * u * from.x + 2 * u * t * cx + t * t * aim.x, y: u * u * from.y + 2 * u * t * cy + t * t * aim.y,
                            a: Math.atan2(2 * u * (cy - from.y) + 2 * t * (aim.y - cy), 2 * u * (cx - from.x) + 2 * t * (aim.x - cx)) * 180 / Math.PI };
                    };
                    const tip = at(1);
                    return (
                        <svg width={SW} height={SH} style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.55))' }}>
                            {Array.from({ length: n }).map((_, i) => {
                                const t = 0.12 + (i / n) * 0.8, q = at(t), k = 0.7 + t * 0.9;
                                return <polygon key={i} points="-10,-11 5,0 -10,11 -4,0" transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${k})`}
                                    fill={`hsl(${Math.round(46 - t * 46)} 96% ${Math.round(66 - t * 12)}%)`} stroke="#fff" strokeWidth={1.2 / k} strokeLinejoin="round"
                                    style={{ animation: `duel-chev .9s ease-in-out ${i * 0.07}s infinite` }} />;
                            })}
                            <g transform={`translate(${tip.x} ${tip.y})`}>
                                <circle r="30" fill="rgba(239,68,68,0.18)" stroke="#fff" strokeWidth="2" />
                                <g>
                                    <circle r="23" fill="none" stroke="#EF4444" strokeWidth="4" strokeDasharray="18 18" />
                                    <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.4s" repeatCount="indefinite" />
                                </g>
                                <polygon points="-12,-13 16,0 -12,13 -5,0" fill="#EF4444" stroke="#fff" strokeWidth="2" strokeLinejoin="round" transform={`rotate(${tip.a})`} />
                            </g>
                        </svg>
                    );
                })()}
                {ptr && (
                    <div style={{ position: 'absolute', left: ptr.x, top: ptr.y, transition: 'left .55s cubic-bezier(.3,.8,.3,1), top .55s cubic-bezier(.3,.8,.3,1)', zIndex: 5 }}>
                        <div style={{ position: 'absolute', left: -30, top: -30, width: 60, height: 60, borderRadius: '50%', border: '3px solid #FFF2A8', animation: 'duel-ping 1s ease-out infinite' }} />
                        <svg width="46" height="46" viewBox="0 0 24 24" style={{ position: 'absolute', left: -6, top: -4, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.6))' }}>
                            <path d="M5 2l14 9-6 1.500 3.500 7-3 1.500-3.500-7-5 4z" fill="#fff" stroke="#1C1917" strokeWidth="1.500" strokeLinejoin="round" />
                        </svg>
                    </div>
                )}
                {reveal && (
                    <div key={reveal.id} style={{ position: 'absolute', left: '50%', top: midY, animation: `duel-reveal ${reveal.ms}ms ease-out forwards`, filter: `drop-shadow(0 0 30px ${reveal.side === 0 ? 'rgba(110,231,183,0.95)' : 'rgba(253,164,175,0.95)'}) drop-shadow(0 18px 30px rgba(0,0,0,0.6))` }}>
                        <Card spec={parry && parry.id === reveal.id && parry.done === undefined ? { ...reveal.spec, ja: '？？？' } : reveal.spec} chant w={Math.round(Math.max(190, Math.min(SW * 0.3, SH * 0.42, 320)))} />
                        {reveal.spec.lineJa && !(parry && parry.id === reveal.id && parry.done === undefined) && <div style={{ position: 'absolute', left: '50%', top: '100%', transform: 'translateX(-50%)', marginTop: 10, width: Math.min(SW * 0.86, 460), textAlign: 'center', fontSize: 15, fontWeight: 700, lineHeight: 1.5, color: '#fff', background: 'rgba(10,8,30,0.82)', border: '1px solid rgba(246,200,95,0.7)', borderRadius: 10, padding: '7px 12px' }}>{reveal.spec.lineJa}</div>}
                    </div>
                )}
                {ghosts.map(x => (
                    <div key={x.id} style={{ position: 'absolute', left: x.x - x.w / 2, top: x.y - (x.w * 1.24) / 2, animation: 'duel-die .7s ease-in forwards' }}>
                        <Token spec={x.spec} w={x.w} atk={x.spec.atk} hp={0} />
                    </div>
                ))}
                {bursts.map(b => (
                    <div key={b.id} style={{ position: 'absolute', left: b.x, top: b.y }}>
                        <div style={{ position: 'absolute', width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, #FDE68A 35%, rgba(251,146,60,0.6) 60%, transparent 72%)', animation: 'duel-flash .45s ease-out forwards' }} />
                        {Array.from({ length: 16 }).map((_, i) => {
                            const a = (i / 16) * Math.PI * 2 + b.id, d = 70 + ((i * 37) % 70);
                            return <span key={i} style={{ position: 'absolute', width: i % 3 ? 7 : 13, height: i % 3 ? 7 : 13, marginLeft: -4, marginTop: -4, borderRadius: i % 2 ? '50%' : 2, background: i % 2 ? '#fff' : b.color, boxShadow: '0 0 8px #FDE68A',
                                ['--dx' as string]: `${Math.cos(a) * d}px`, ['--dy' as string]: `${Math.sin(a) * d}px`, animation: 'duel-spark .55s ease-out forwards' } as React.CSSProperties} />;
                        })}
                    </div>
                ))}
                {pops.map(p => (
                    <div key={p.id} style={{ position: 'absolute', left: p.x, top: p.y, fontSize: Math.max(34, tokenW * 0.5), fontWeight: 900, fontFamily: 'Georgia, serif', color: p.color, WebkitTextStroke: '2px #fff', textShadow: '0 4px 10px rgba(0,0,0,0.6)', animation: 'duel-pop .9s ease-out forwards', whiteSpace: 'nowrap' }}>{p.text}</div>
                ))}
            </div>
            {/* クレイムのひとこと(塔の、物語の無い階の始まりに) */}
            {banter !== null && STORY_BANTER[banter] && !tutor && (
                <div data-act="banter" style={{ position: 'absolute', left: '50%', top: midY, transform: 'translate(-50%, -50%)', zIndex: 30, display: 'flex', alignItems: 'center', gap: 12, maxWidth: Math.min(560, SW * 0.86), pointerEvents: 'none', animation: 'duel-cine-line .6s ease both' }}>
                    <div style={{ flex: 'none', width: 64, height: 64, borderRadius: '50%', overflow: 'hidden', border: '2px solid #F6C85F', boxShadow: '0 0 18px rgba(246,200,95,0.7)', background: '#0B0920' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/duel/story/${STORY_BANTER[banter].w}.webp`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%' }} />
                    </div>
                    <div style={{ padding: '10px 16px', borderRadius: 14, background: 'rgba(10,8,30,0.92)', border: '1px solid rgba(246,200,95,0.7)', boxShadow: '0 10px 26px rgba(0,0,0,0.6)' }}>
                        <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{STORY_CAST[STORY_BANTER[banter].w]?.ja}</div>
                        <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.6, color: '#FFFDF2' }}>{STORY_BANTER[banter][lang]}</div>
                    </div>
                </div>
            )}
            {/* ボス戦の始まり: 対決の画面 */}
            {vs !== null && (
                <div data-act="vs" style={{ position: 'absolute', inset: 0, zIndex: 95, overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 50%, rgba(40,8,20,0.94), rgba(5,4,10,0.98))', pointerEvents: 'none', animation: `duel-vs-out ${vs === 4 ? 3.4 : 2.3}s ease forwards` }}>
                    <div style={{ position: 'absolute', left: '-6%', top: 0, bottom: 0, width: '54%', overflow: 'hidden', borderRight: '4px solid #F6C85F', animation: 'duel-vs-l .55s cubic-bezier(.2,.8,.2,1) both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={questRef.current?.me.art || JN?.leadArt || "/duel/story/you.webp"} alt="" style={{ width: '100%', height: '100%', objectFit: questRef.current || !JN?.leadArt ? 'cover' : 'contain', objectPosition: '50% 18%', transform: 'skewX(8deg) scale(1.15)' }} />
                    </div>
                    <div style={{ position: 'absolute', right: '-6%', top: 0, bottom: 0, width: '54%', overflow: 'hidden', borderLeft: '4px solid #E11D48', animation: 'duel-vs-r .55s cubic-bezier(.2,.8,.2,1) .12s both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={questRef.current?.foe.art || (rivalRef.current && dojoRef.current?.art) || `/duel/story/${rivalRef.current || 'boss'}.webp`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%', transform: 'skewX(8deg) scale(1.15)' }} />
                    </div>
                    <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                        <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: Math.round(Math.min(SW * 0.2, SH * 0.3)), lineHeight: 1, color: '#FFF6C8', textShadow: '0 6px 0 #5B0F1F, 0 0 40px rgba(246,200,95,0.9)', animation: 'duel-vs-mid .6s cubic-bezier(.2,1.4,.4,1) .45s both' }}>VS</div>
                    </div>
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: '9%', textAlign: 'center', animation: 'duel-cine-line .8s ease .9s both' }}>
                        <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 6, color: '#FDA4AF' }}>{vs === 4 ? (lang === 'ja' ? jw('最後の依頼') : 'THE LAST JOB') : epRef.current ? (lang === 'ja' ? `第${epRef.current}話` : `EPISODE ${epRef.current}`) : (lang === 'ja' ? jw(`依頼 ${ladderRef.current || 1}件目`) : `JOB ${ladderRef.current || 1}`)}</div>
                        <div style={{ fontFamily: 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif', fontWeight: 900, fontSize: Math.round(Math.min(SW * 0.07, 54)), letterSpacing: 6, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,0.7), 0 0 26px rgba(225,29,72,0.8)' }}>{(rivalRef.current && (dojoRef.current?.label || STORY_CAST[rivalRef.current]?.ja)) || (lang === 'ja' ? '編集長' : 'THE EDITOR')}</div>
                    </div>
                </div>
            )}
            {storyEl}
            {questRef.current?.shiny && <style>{'[data-leader="1"] img { filter: hue-rotate(150deg) saturate(1.5) brightness(1.08); }'}</style>}
            {questRef.current && game && game.winner !== null && (
                <a href="/word-duel/quest?back=1" style={{ position: 'fixed', left: '50%', top: 12, transform: 'translateX(-50%)', zIndex: 2147483000, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 18px 8px 8px', borderRadius: 999, border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 14, textDecoration: 'none', boxShadow: '0 8px 24px rgba(0,0,0,.6)', whiteSpace: 'nowrap' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={questRef.current.foe.art} alt="" style={{ width: 34, height: 34, objectFit: 'contain', background: 'rgba(255,255,255,.5)', borderRadius: '50%' }} />
                    {game.winner === 0 ? (questRef.current.kind && questRef.current.kind !== 'wild' ? '旅に戻る' : `${questRef.current.foe.label}をつかまえに行く`) : '野原へ戻る'}
                </a>
            )}
        </div>,
        document.body,
    );
}

// ── 最初の3戦(/word-duel/play)が、同じ札・駒・リーダーを使うための出口。中身はこのファイルのものをそのまま使う ──
export { Card as DuelCard, Token as DuelToken, Leader as DuelLeader, CSS as DUEL_CSS };
/** 絵の一覧(manifest)を読まずに、決まった絵だけ使えるようにする。key は card-<id> / leader-you など */
export function primeDuelArt(keys: string[]) {
    for (const k of keys) { if (!ART[k]) ART[k] = `/duel/art/${k}.webp`; if (!THUMB[k]) THUMB[k] = `/duel/art-s/${k}.webp`; }
}
