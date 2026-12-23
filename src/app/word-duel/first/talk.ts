/**
 * 1本道の登場人物の声(2026-12-23)。scripts/duel-rail-voice.mjs が作る。無い行は 文字だけで進む。
 * 音を切っている人(duel:quest:mute:v1)には鳴らさない。鳴っている間は曲を下げる。
 */
import SECS from './voices.json';
import { duck } from './tune';

const S = SECS as Record<string, number>;
let a: HTMLAudioElement | null = null;
const muted = () => { try { return localStorage.getItem('duel:quest:mute:v1') === '1'; } catch { return false; } };
const src = (k: string) => `/duel/rail/voice/${k}.mp3`;
/** この行の声の長さ(ミリ秒)。無ければ 0 */
export const talkMs = (k: string) => muted() ? 0 : (S[k] || 0) * 1000;
export const hush = () => { if (!a) return; a.onended = null; a.pause(); a = null; duck(false); };
export const talk = (k: string) => {
    hush(); if (!S[k] || muted()) return;
    const v = new Audio(src(k)); v.volume = .95; a = v; duck(true); v.onended = () => { if (a === v) { a = null; duck(false); } }; v.play().catch(() => { if (a === v) hush(); });
};
/** 先に読んでおく(話の頭が遅れないように) */
export const talkWarm = (ks: string[]) => { if (!muted()) ks.filter(k => S[k]).forEach(k => { void fetch(src(k)).catch(() => { /* 鳴らす時に もう一度読む */ }); }); };
