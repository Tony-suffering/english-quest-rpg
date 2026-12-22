/**
 * とどめの一文(2026-12-22)。模試 11〜23 の Part 5(390問) を、野生との勝負のとどめに1問だけ出す。
 * 本人「中身があってトーイック対策にならないと絶対うれない」。前は旅の野生が、単語の意味しか聞いていなかった。
 *   - 問題は 言葉喰い と同じ public/duel/eater/p5.json。答えは toeic:items:v1 に残り、TOEIC 予想が動く
 *   - いまの実力でいちばん測れる問題を、当たっていない型(品詞・前置詞…)を多めに選ぶ
 *   - 外した文は、日をまたいで もう一度出る。当てたら「取り返した文」
 */
import { p3, type Item } from '@/components/toeic/toeicIrt';
import { loadItems, measure } from '@/components/toeic/scoreMeter';

export type P5 = { k: string; s: string; c: string[]; a: number; t: string; p: [number, number, number]; jp: string; why: string; cj: string[]; w: string[] };
/** seen = 最後に出た日 / miss = 外した日(取り返すと消える) */
export type P5Log = { seen: Record<string, number>; miss: Record<string, number>; back: number };

const KEY = 'duel:quest:p5:v1', EATER = 'duel:eater:v1';
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const read = <T,>(k: string, d: T): T => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return d; } };
export const loadP5 = () => read<P5Log>(KEY, { seen: {}, miss: {}, back: 0 });

let cache: Promise<P5[]> | null = null;
export const fetchP5 = (): Promise<P5[]> => {
    cache ??= fetch('/duel/eater/p5.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d: { q: P5[] }) => d.q);
    return cache.catch(e => { cache = null; throw e; });
};

/** 型ごとの成績。言葉喰いで解いた分も入る。少ない順ではなく p5.json の問題数が多い順 */
export type TypeRow = { t: string; ok: number; n: number };
export function typeRows(qs: P5[]): TypeRow[] {
    const log = loadItems(), m = new Map<string, TypeRow & { all: number }>();
    for (const q of qs) {
        const r = m.get(q.t) || { t: q.t, ok: 0, n: 0, all: 0 }; r.all++;
        const l = log[q.k]; if (l) { r.ok += l[0]; r.n += l[0] + l[1]; }
        m.set(q.t, r);
    }
    return [...m.values()].sort((a, b) => b.all - a.all);
}
/** いちばん弱い型(3問以上解いて、正解が8割に届かない物の中から)。無ければ '' */
export const weakest = (rows: TypeRow[]) => rows.filter(r => r.n >= 3 && r.ok / r.n < .8).sort((a, b) => a.ok / a.n - b.ok / b.n)[0]?.t || '';

/** 次の一文。again = 前に外した文 */
export function pickP5(qs: P5[], rnd: () => number = Math.random): { q: P5; again: boolean } | null {
    if (!qs.length) return null;
    const d = today(), log = loadP5(), eater = read<{ seen: Record<string, number> }>(EATER, { seen: {} }).seen;
    const due = qs.filter(q => log.miss[q.k] !== undefined && log.miss[q.k] < d);
    if (due.length && rnd() < .5) return { q: due[Math.floor(rnd() * due.length)], again: true };
    const last = (q: P5) => Math.max(log.seen[q.k] || 0, eater[q.k] || 0);
    let pool = qs.filter(q => d - last(q) >= 14 && log.miss[q.k] === undefined);
    if (pool.length < 8) pool = [...qs].sort((a, b) => last(a) - last(b)).slice(0, 40);
    const th = measure().theta, rate = new Map(typeRows(qs).map(r => [r.t, (r.ok + 1) / (r.n + 2)]));   // 解いていない型は 5割と見る
    const info = (q: P5) => { const [a, , c] = q.p as Item, P = p3(q.p, th), D = 1.7 * a; return D * D * ((P - c) ** 2 / (1 - c) ** 2) * ((1 - P) / P); };
    const top = pool.map(q => ({ q, i: info(q) * (1.6 - (rate.get(q.t) || .5)) })).sort((x, y) => y.i - x.i).slice(0, 14);
    return { q: top[Math.floor(rnd() * top.length)].q, again: false };
}

/** 結果を残す。返すのは、前に外した文を取り返したかどうか */
export function noteP5(k: string, ok: boolean): boolean {
    const l = loadP5(), had = l.miss[k] !== undefined;
    l.seen[k] = today();
    if (ok) { if (had) { delete l.miss[k]; l.back++; } } else l.miss[k] = today();
    try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* 書けなくても続く */ }
    return ok && had;
}
