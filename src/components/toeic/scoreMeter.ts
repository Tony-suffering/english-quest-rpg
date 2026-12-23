/**
 * TOEIC スコアメーター (2026-12-18)。
 * 本人「自分のスコアを常に測定して、想定スコアだせるとたのしいよね？数字が伸びるのがたのしいんでしょ？俺のアプリとかポケモンのやつとか全部つながっているんだよ？」
 *
 * とにおラボの中で英語の言葉に答える場所は、全部この端末の記録 (localStorage) に残っている。
 * それを1つの物差し (項目反応理論の実力 θ) に集めて、いつでも同じ予想スコアを出す。
 *   - 旅 (WORD MONSTERS) の戦い・釣り・呪文・掘る        duel:quest:resp:v1 / duel:quest:stars:v1
 *   - 旅の本編・走る・森・カード対戦・つかまえる         duel:progress:v1:toeic-500
 *   - 単語帳の 知ってる/知らない (自己申告)               duel:book:v1
 *   - スロット                                             duel:spin:v1
 *   - スタディモンスター                                   stmon:v1
 *   - 居酒屋TOEIC の単語 (言葉の文字で帯を引く)          izakaya_toeic_vocab_deck / toeic-words-learned
 *   - SCOREPASS の模試 (1問ずつの難しさ)                  toeic:responses:v1
 *   - 言葉喰い (/word-monsters/eater、模試の Part 5 を1問ずつ) toeic:items:v1
 *   - つまずき帳 (/word-monsters/stuck、単語帳で引っかかった語)  toeic:stuck:v1
 * 毎日の予想を toeic:meter:v1 に残す。伸びを見せるため。
 */
import { estimate, formResponses, loadFormResults, wordItem, type Estimate, type FormResult, type Item, type Response } from './toeicIrt';
import { TW_BANDS, WORD_BANDS } from '@/data/english/toeic-bands';

const read = <T,>(k: string, d: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? d; } catch { return d; } };

/** tw### の帯 (500〜900)。無ければ 0 */
export const bandOfId = (id: string): number => { const m = /^tw(\d+)$/.exec(id); if (!m) return 0; const d = +TW_BANDS[+m[1] - 1]; return d >= 5 ? d * 100 : 0; };
let wordMap: Map<string, { b: number; id: string }> | null = null;
/** 英語の言葉 → 帯と 旅の言葉の id (WORD_BANDS は tw001 から順に並んでいる)。無ければ undefined */
export const lookupWord = (w: string) => {
    if (!wordMap) { wordMap = new Map(); WORD_BANDS.split('|').forEach((s, n) => { const i = s.lastIndexOf(':'); wordMap!.set(s.slice(0, i), { b: +s.slice(i + 1) * 100, id: 'tw' + String(n + 1).padStart(3, '0') }); }); }
    return wordMap.get(w.toLowerCase().trim());
};

type Tally = { band: number; hit: number; miss: number; self?: 0 | 1 };
export interface Sources { quest: number; journey: number; book: number; spin: number; monster: number; izakaya: number; stuck: number }
export interface Meter extends Estimate {
    words: number;           // 材料になった言葉の数
    exam: number;            // 材料になった模試の問題の数
    from: Sources;           // どこから何語
    known: Set<string>;      // 当てた or 知ってる と言った言葉の id
    thin: boolean;           // 材料が少なくて、まだ見積もりと言えない
    resp: Response[];        // 計算に使った答え (伸びの計算用)
}

/** 端末の記録を全部集めて、言葉ごとに 当てた/外した を数える */
export function tally(): { map: Map<string, Tally>; from: Sources } {
    const map = new Map<string, Tally>(), from: Sources = { quest: 0, journey: 0, book: 0, spin: 0, monster: 0, izakaya: 0, stuck: 0 };
    const get = (key: string, band: number) => { let t = map.get(key); if (!t) { t = { band, hit: 0, miss: 0 }; map.set(key, t); } return t; };
    const byId = (id: string, src: keyof Sources, hit: number, miss: number) => {
        const b = bandOfId(id); if (!b || (hit <= 0 && miss <= 0)) return;
        const t = get(id, b); t.hit = Math.max(t.hit, hit); t.miss = Math.max(t.miss, miss); from[src]++;
    };
    // 旅の戦い (1問ずつ)
    const resp = read<Record<string, [number, number]>>('duel:quest:resp:v1', {});
    for (const [id, [ok, miss]] of Object.entries(resp)) byId(id, 'quest', ok, miss);
    const stars = read<Record<string, number[]>>('duel:quest:stars:v1', {});
    // 最初の頁の2択の連打で付いた星は まぐれが多いので数えない。旅でもう一度答えたら(resp に出たら)数える
    const quick = new Set(read<string[]>('duel:quest:quick:v1', []));
    for (const [id, d] of Object.entries(stars)) if (!quick.has(id) || resp[id]) byId(id, 'quest', (d || []).length, 0);
    // 旅の本編・走る・森・カード対戦 (ok は当てた対戦の印、miss は外した回数)
    const prog = read<{ words?: Record<string, { ok?: string[]; miss?: number; k?: boolean }> }>('duel:progress:v1:toeic-500', {});
    for (const [id, w] of Object.entries(prog.words || {})) {
        const ok = (w.ok || []).length, miss = w.miss || 0;
        if (ok || miss) byId(id, 'journey', ok, miss);
        else if (w.k) { const b = bandOfId(id); if (b) { const t = get(id, b); if (t.self === undefined) t.self = 1; from.journey++; } }
    }
    // スロット (当てた数だけ)
    const spin = read<{ ok?: Record<string, number> }>('duel:spin:v1', {});
    for (const [id, n] of Object.entries(spin.ok || {})) byId(id, 'spin', n, 0);
    // スタディモンスター [正解, 不正解, 最後の日, 当てた日の数]
    const st = read<{ words?: Record<string, number[]> }>('stmon:v1', {});
    for (const [id, w] of Object.entries(st.words || {})) byId(id, 'monster', w?.[0] || 0, w?.[1] || 0);
    // 単語帳の自己申告
    const book = read<{ m?: Record<string, 0 | 1> }>('duel:book:v1', {});
    for (const [id, v] of Object.entries(book.m || {})) { const b = bandOfId(id); if (!b) continue; const t = get(id, b); if (t.self === undefined) t.self = v; from.book++; }
    // 居酒屋TOEIC (言葉の文字で引く。旅の言葉と同じなら同じ札に足す)
    const deck = read<{ word: string; masteryLevel: number; correctStreak: number; reviewCount?: number }[]>('izakaya_toeic_vocab_deck', []);
    for (const d of Array.isArray(deck) ? deck : []) {
        const f = lookupWord(d.word || ''); if (!f) continue;
        const t = get(f.id, f.b);
        if (d.masteryLevel >= 2 || d.correctStreak > 0) t.hit = Math.max(t.hit, Math.min(3, d.masteryLevel || 1));
        else if ((d.reviewCount || 0) > 0) t.miss = Math.max(t.miss, 1);
        else continue;
        from.izakaya++;
    }
    const learned = read<Record<string, boolean>>('toeic-words-learned', {});
    for (const [k, v] of Object.entries(learned)) {
        if (!v) continue; const f = lookupWord(k.slice(k.indexOf('-') + 1)); if (!f) continue;
        const t = get(f.id, f.b); if (t.self === undefined) t.self = 1; from.izakaya++;
    }
    // つまずき帳 (引っかかったと打った語。出し直しで当てた/外した。まだ出し直していない語は「知らない」と言ったのと同じ)
    const stuck = read<{ w?: Record<string, { id?: string; ok?: number; miss?: number }> }>('toeic:stuck:v1', {});
    for (const v of Object.values(stuck.w || {})) {
        if (!v?.id) continue;
        if (v.ok || v.miss) byId(v.id, 'stuck', v.ok || 0, v.miss || 0);
        else { const b = bandOfId(v.id); if (!b) continue; const t = get(v.id, b); if (t.self === undefined) t.self = 0; from.stuck++; }
    }
    return { map, from };
}

/** いまの予想。どの画面からでも同じ数字が出る */
export function measure(): Meter {
    const { map, from } = tally();
    const resp: Response[] = [], known = new Set<string>();
    let words = 0;
    for (const [key, t] of map) {
        const item = wordItem(t.band);
        if (t.hit) resp.push({ item, ok: true, w: Math.min(3, t.hit) });
        if (t.miss) resp.push({ item, ok: false, w: Math.min(3, t.miss) });
        if (!t.hit && !t.miss && t.self !== undefined) resp.push({ item, ok: t.self === 1, w: 0.4 });
        if (t.hit || t.miss || t.self !== undefined) words++;
        if (t.hit || t.self === 1) known.add(key);
    }
    // 言葉は互いに似ているので、何語答えても 模試60問ぶんより重くしない
    const sumW = resp.reduce((n, r) => n + (r.w ?? 1), 0);
    if (sumW > 60) for (const r of resp) r.w = (r.w ?? 1) * 60 / sumW;
    const forms = loadFormResults();
    const exam = [...formResponses(forms), ...itemResponses(forms)];
    const all = [...resp, ...exam];
    const e = estimate(all);
    return { ...e, words, exam: exam.length, from, known, thin: words + exam.length < 15, resp: all };
}

// ---- 模試の問題を1問ずつ (言葉喰い) ----
const ITEMS = 'toeic:items:v1';
/** k = "12-101" (回-問題番号) → [当てた数, 外した数, a, b, c] */
export type ItemLog = Record<string, [number, number, number, number, number]>;
export const loadItems = (): ItemLog => read<ItemLog>(ITEMS, {});
export function logItem(k: string, p: Item, ok: boolean) {
    try { const l = loadItems(), r = l[k] || [0, 0, p[0], p[1], p[2]]; r[ok ? 0 : 1] = Math.min(9, r[ok ? 0 : 1] + 1); l[k] = r; localStorage.setItem(ITEMS, JSON.stringify(l)); } catch { /* 書けなくても遊べる */ }
}
/** 1問ずつ解いた模試の問題。同じ問題を模試の通しで解いていたら、そっちを使う (二重に数えない) */
function itemResponses(forms: FormResult[]): Response[] {
    const done = new Set<string>();
    for (const f of forms) { const n = f.form.replace(/^toeic-test-/, ''); for (const no of Object.keys(f.answers || {})) done.add(`${n}-${no}`); }
    const out: Response[] = [];
    for (const [k, [ok, miss, a, b, c]] of Object.entries(loadItems())) {
        if (done.has(k)) continue;
        // 同じ問題を何度も当てても、2回ぶんまで (2回目からは答えを覚えているだけかもしれない)
        if (ok) out.push({ item: [a, b, c], ok: true, w: Math.min(2, ok) * 0.75 });
        if (miss) out.push({ item: [a, b, c], ok: false, w: Math.min(2, miss) });
    }
    return out;
}

// ---- 伸びの記録 ----
const HIST = 'toeic:meter:v1';
export interface History { first?: { d: string; t: number }; days: Record<string, number>; last?: number }
const dayKey = (t = Date.now()) => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
export const loadHistory = (): History => { const h = read<History>(HIST, { days: {} }); if (!h.days) h.days = {}; return h; };
/** いまの予想を きょうの欄に書く。前回からの差を返す (初めては 0) */
export function record(m: Meter): { delta: number; today: number; sinceFirst: number; yesterday?: number } {
    const h = loadHistory(), d = dayKey();
    if (m.thin) return { delta: 0, today: m.total, sinceFirst: 0 };
    const prev = h.last;
    if (!h.first) h.first = { d, t: m.total };
    h.days[d] = m.total; h.last = m.total;
    const ks = Object.keys(h.days).sort(); if (ks.length > 400) for (const k of ks.slice(0, ks.length - 400)) delete h.days[k];
    try { localStorage.setItem(HIST, JSON.stringify(h)); } catch { /* 書けなくても出す */ }
    const before = Object.keys(h.days).sort().filter(k => k < d).pop();
    return { delta: prev === undefined ? 0 : m.total - prev, today: m.total, sinceFirst: m.total - h.first.t, yesterday: before ? h.days[before] : undefined };
}

/** 記録の鍵が変わったかを安く見る (同じタブの書き込みは storage イベントが来ないので、これを数秒おきに見る) */
const KEYS = ['toeic:stuck:v1', 'toeic:items:v1', 'duel:quest:resp:v1', 'duel:quest:stars:v1', 'duel:progress:v1:toeic-500', 'duel:spin:v1', 'stmon:v1', 'duel:book:v1', 'izakaya_toeic_vocab_deck', 'toeic-words-learned', 'toeic:responses:v1'];
export const signature = (): string => { try { return KEYS.map(k => (localStorage.getItem(k) || '').length).join('.'); } catch { return ''; } };
