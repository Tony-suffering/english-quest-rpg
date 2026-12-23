/**
 * 言葉の星: 覚えた言葉が、自分の武器になる(2026-12-13)。
 * 本番を新しい人として遊んで分かったこと: 勝負では「知っている言葉」がいちばん弱く、覚えたことが強さになっていなかった。
 *   - 勝負で当てた言葉に 星が1つ。別の日にもう一度当てると 2つめ、3つめ(1日に増えるのは1つ)
 *   - 星の数だけ、その言葉の一撃が強い。星3つ = 極めた言葉。知らない難しい言葉より強い
 *   - 星のついた言葉を外すと、星が1つ落ちる(忘れたら弱くなる)
 * 記録は この端末の中(単語帳の記録とは別。単語帳を開いたことが無い人でも効く)。
 */
const KEY = 'duel:quest:stars:v1';
export const STAR_MAX = 3;
/** 星の数ごとの、言葉の強さ(huntRules の POWER と比べて大きいほうを使う)。難しい言葉(80)より 極めた言葉(85)が上 */
export const STAR_POWER = [34, 46, 62, 85];
export type Stars = Record<string, number[]>;   // 言葉の id → 当てた日(古い順、最大3つ)
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
export const loadStars = (): Stars => { try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return s && typeof s === 'object' ? s : {}; } catch { return {}; } };
const save = (s: Stars) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 書けなくても続く */ } };
export const starsIn = (s: Stars, id: string) => Math.min(STAR_MAX, (s[id] || []).length);
/** 当てた / 外した を記録して、星がどう変わったかを返す */
export const markStar = (id: string, ok: boolean, log = true): { from: number; to: number } => {
    if (log) logResp(id, ok); else if (ok) { try { const q = JSON.parse(localStorage.getItem('duel:quest:quick:v1') || '[]') as string[]; if (!q.includes(id)) localStorage.setItem('duel:quest:quick:v1', JSON.stringify([...q, id])); } catch { /* 書けなくても続く */ } }   // log = false: 2択の連打(first/Rush)は まぐれが多いので TOEIC の予想に入れない
    const s = loadStars(), d = s[id] || [], from = Math.min(STAR_MAX, d.length);
    if (ok) { if (d.length < STAR_MAX && d[d.length - 1] !== today()) s[id] = [...d, today()]; else return { from, to: from }; }
    else { if (!d.length) return { from, to: from }; s[id] = d.slice(0, -1); if (!s[id].length) delete s[id]; }
    save(s);
    return { from, to: Math.min(STAR_MAX, (s[id] || []).length) };
};
/** 星つきの数と、極めた数 */
/** きょう はじめて取り戻した言葉の数(1日のノルマの数え方) */
export const newToday = (s: Stars = loadStars()) => Object.values(s).filter(d => d.length > 0 && d[0] === today()).length;
/** 1日のノルマ(新しく取り戻す言葉の数)。人によって変える: 5 / 10 / 20 */
const NORM = 'duel:quest:norm:v1';
export const NORMS = [5, 10, 20] as const;
export const loadNorm = (): number => { try { const n = Number(localStorage.getItem(NORM)); return (NORMS as readonly number[]).includes(n) ? n : 10; } catch { return 10; } };
export const saveNorm = (n: number) => { try { localStorage.setItem(NORM, String(n)); } catch { /* 書けなくても続く */ } };
/** 星がまだ育つ言葉か(1〜2個で、きょうはまだ当てていない) */
export const canGrow = (s: Stars, id: string) => { const d = s[id] || []; return d.length > 0 && d.length < STAR_MAX && d[d.length - 1] !== today(); };
export const starCount = (s: Stars = loadStars()) => { const v = Object.values(s); return { any: v.length, full: v.filter(d => d.length >= STAR_MAX).length }; };
/** きょう星を増やせる言葉の数(星が3つ未満で、最後に当てたのが きょうではない)。次の日に来た人への声かけに使う */
export const growable = (s: Stars = loadStars()) => Object.values(s).filter(d => d.length > 0 && d.length < STAR_MAX && d[d.length - 1] !== today()).length;
/** 声かけは 1日1回 */
export const greetOnce = (): boolean => { try { const K = 'duel:quest:stargreet:v1', t = String(today()); if (localStorage.getItem(K) === t) return false; localStorage.setItem(K, t); return true; } catch { return false; } };

/** 戦いの1問ずつの結果 (当てた数・外した数)。TOEIC の予想スコア (forecast.ts) の材料 */
const RESP_KEY = 'duel:quest:resp:v1';
type Log = Record<string, [ok: number, miss: number]>;
export const loadResp = (): Log => { try { const v = JSON.parse(localStorage.getItem(RESP_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };

export const logResp = (id: string, ok: boolean) => {
    try { const l = loadResp(), r = l[id] || [0, 0]; r[ok ? 0 : 1] = Math.min(9, r[ok ? 0 : 1] + 1); l[id] = r; localStorage.setItem(RESP_KEY, JSON.stringify(l)); } catch { /* 書けなくても遊べる */ }
};

