/**
 * 予想を本物にするための記録 (2026-12-18)。
 * 本人「てきとーに作ってもいみないよ？」→「作って」
 *
 * いまの予想は、問題の難しさも換算表も見積もり (仮置き)。本物にする道は2つだけ:
 *   1. 答えを名前なしで集めて、問題の難しさを本物の答えから測り直す
 *   2. 本物の TOEIC の点を入れてもらい、予想と並べて ずれを数える
 * ここは端末側。送り先は /toeic-data (route.ts、D1 の表 toeic_snap)。
 *
 * 送るもの: 端末の番号 (足あとと同じ乱数)、言葉と模試の問題ごとの 当てた数・外した数、いまの予想、入れてくれた本物の点、つまずき帳に打った語。
 * 送らないもの: 名前・メール・IP。
 * 送らない時: とにおラボ以外 / 機械で動かしているブラウザ / 本人が「送らない」にした端末 (toeic:share:v1 = '0')。
 * 作者の端末 (duel:owner:v1) は送るが、印 own=1 を付ける (作者の本物の点も1人分のデータなので捨てない)。
 */
import { loadFormResults } from './toeicIrt';
import { loadItems, tally, type Meter } from './scoreMeter';

const VIDK = 'duel:vid:v1', SHARE = 'toeic:share:v1', REAL = 'toeic:real:v1', LAST = 'toeic:sync:last:v1';
const GAP = 90_000;   // 送るのは 90秒に1回まで

export interface RealScore { month: string; l?: number; r?: number; total: number; at: number; est?: number; estLow?: number; estHigh?: number }

const vid = (): string => {
    let v = localStorage.getItem(VIDK);
    if (!v || !/^[a-z0-9]{6,16}$/.test(v)) { v = Math.random().toString(36).slice(2, 10).padEnd(8, '0'); localStorage.setItem(VIDK, v); }
    return v;
};
export const sharing = (): boolean => { try { return localStorage.getItem(SHARE) !== '0'; } catch { return false; } };
export const setSharing = (on: boolean) => { try { localStorage.setItem(SHARE, on ? '1' : '0'); } catch { /* */ } };
export const loadReal = (): RealScore[] => { try { const v = JSON.parse(localStorage.getItem(REAL) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

/** 本物の点を残す。入れた時の予想も一緒に残す (あとで「その時の予想」と比べるため) */
export function addReal(r: Omit<RealScore, 'at' | 'est' | 'estLow' | 'estHigh'>, m: Meter | null): RealScore[] {
    const row: RealScore = { ...r, at: Date.now(), ...(m && !m.thin ? { est: m.total, estLow: m.totalLow, estHigh: m.totalHigh } : {}) };
    const list = [...loadReal().filter(x => x.month !== r.month), row].sort((a, b) => a.month.localeCompare(b.month)).slice(-12);
    try { localStorage.setItem(REAL, JSON.stringify(list)); } catch { /* */ }
    return list;
}
export function removeReal(month: string): RealScore[] {
    const list = loadReal().filter(x => x.month !== month);
    try { localStorage.setItem(REAL, JSON.stringify(list)); } catch { /* */ }
    return list;
}

function allowed(): boolean {
    try {
        if (!/toniolab\.com$/.test(location.hostname)) return false;
        if (navigator.webdriver) return false;
        return sharing();
    } catch { return false; }
}

/** いまの記録を1つにまとめる */
function snapshot(m: Meter) {
    const words: Record<string, [number, number, number]> = {};
    for (const [id, t] of tally().map) if (t.hit || t.miss || t.self !== undefined) words[id] = [t.hit, t.miss, t.self === undefined ? -1 : t.self];
    const items: Record<string, [number, number]> = {};
    for (const [k, [ok, miss]] of Object.entries(loadItems())) items[k] = [ok, miss];
    const forms = loadFormResults().map(f => ({ form: f.form, day: f.day, a: Object.entries(f.answers).map(([no, ok]) => `${no}${ok ? '+' : '-'}`).join(',') }));
    let own = 0; try { own = localStorage.getItem('duel:owner:v1') === '1' ? 1 : 0; } catch { /* */ }
    // つまずき帳に打った語 (とにおラボに無い語を足すため。語 → 旅の id、無ければ '')
    const stuck: Record<string, string> = {};
    try { const w = JSON.parse(localStorage.getItem('toeic:stuck:v1') || '{}').w || {}; for (const [k, e] of Object.entries(w).slice(0, 300)) stuck[k] = (e as { id?: string }).id || ''; } catch { /* */ }
    return { v: vid(), own, stuck, est: { total: m.total, theta: Math.round(m.theta * 1000) / 1000, sd: Math.round(m.sd * 1000) / 1000, low: m.totalLow, high: m.totalHigh, thin: m.thin ? 1 : 0 }, words, items, forms, real: loadReal() };
}

/** 記録が変わったら呼ぶ。90秒に1回までまとめて送る (間に合わなかった分は、画面を離れるときに送る) */
let pending: Meter | null = null, timer: ReturnType<typeof setTimeout> | null = null, wired = false;
export function syncLater(m: Meter, now = false) {
    if (typeof window === 'undefined' || !allowed()) return;
    pending = m;
    if (!wired) { wired = true; window.addEventListener('pagehide', () => flush(true)); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(true); }); }
    let last = 0; try { last = Number(localStorage.getItem(LAST) || 0); } catch { /* */ }
    const wait = now ? 0 : Math.max(0, last + GAP - Date.now());
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => flush(false), wait);
}
function flush(leaving: boolean) {
    if (!pending || !allowed()) return;
    const body = JSON.stringify(snapshot(pending)); pending = null;
    if (timer) { clearTimeout(timer); timer = null; }
    try { localStorage.setItem(LAST, String(Date.now())); } catch { /* */ }
    try {
        if (leaving && navigator.sendBeacon) navigator.sendBeacon('/toeic-data', new Blob([body], { type: 'application/json' }));
        else void fetch('/toeic-data', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: body.length < 60_000 }).catch(() => { /* 届かなくても遊べる */ });
    } catch { /* */ }
}

/** みんなの 予想と本物の ずれ (/toeic-data の GET) */
export interface Accuracy { people: number; withReal: number; mae: number | null; bias: number | null; within50: number | null }
export async function loadAccuracy(): Promise<Accuracy | null> {
    try { const r = await fetch('/toeic-data', { cache: 'no-store' }); const j = await r.json(); return j.ok ? j.acc as Accuracy : null; } catch { return null; }
}
