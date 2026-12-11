/**
 * ガチャの頭脳(抽選・天井・記録)。React に依存しない。画面は結果(Pull)と演出の筋書き(Plan)を読むだけ
 *
 *   draw(save, mons, 1 | 10)  石を払って引く。10連の10枠目はレア以上。いちばんいい子は最後に並べる
 *   exchange(save, mons, id)  印が CEILING たまったら、好きな子1体と交換
 *   lies(pulls)               台がうそをついていないかを調べる(検査と試し引きの台で使う)
 */
import { makeRng, pick, type Rng } from './rng';
import {
    CEILING, COST, DROP, FINAL_TIER, FREEZE, FREEZE_FLOOR, PICKUP, RARITIES, RATE, SHAKES_MAX, SHAKES_MIN, STAR_MAX, TEN_FLOOR, TIER_FLOOR, TIER_JA, rank,
    type Rarity, type Tier,
} from './table';

export type Mon = { id: string; no: number; name: string; rarity: Rarity; type: string; img: string; land?: number };
/** 演出の筋書き。start で光り始め、揺れ(ひび)ごとに steps の色になる。最後が final */
export type Plan = { start: Tier; steps: Tier[]; final: Tier; freeze: boolean };
export type Pull = {
    mon: Mon; plan: Plan;
    /** 図鑑に入った(はじめての子) */
    isNew: boolean;
    /** 引いたあとの持っている数と星 */
    copies: number; stars: number; starUp: boolean;
    /** 10連の確定枠から出た子 */
    sure: boolean;
    /** 呼んだ祭壇の土地の子 */
    up?: boolean;
};
export type Save = {
    v: 1; seed: number;
    stones: number; marks: number; pulls: number;
    /** id → 持っている数 */
    got: Record<string, number>;
    /** 図鑑に入った順 */
    dex: string[];
};
/** 試し引きの台で演出を指定するためのもの。指定しても約束(下限)は破れない。破る指定は無視する */
export type Force = { rarity?: Rarity; mon?: string; final?: Tier; start?: Tier; freeze?: boolean };

export const starsOf = (copies: number) => Math.min(STAR_MAX, Math.max(0, copies));
export function freshSave(seed = 20261210, stones = 0): Save {
    return { v: 1, seed: seed >>> 0, stones, marks: 0, pulls: 0, got: {}, dex: [] };
}
export function loadSave(raw: unknown): Save | null {
    const s = raw as Partial<Save> | null;
    if (!s || s.v !== 1 || typeof s.seed !== 'number' || typeof s.stones !== 'number' || typeof s.marks !== 'number' || !s.got || !Array.isArray(s.dex)) return null;
    return { v: 1, seed: s.seed >>> 0, stones: s.stones, marks: s.marks, pulls: s.pulls ?? 0, got: { ...s.got }, dex: [...s.dex] };
}

const RARITY_W = RARITIES.map(r => [r, RATE[r]] as const);
const TEN_W = RARITY_W.filter(([r]) => rank(r) >= rank(TEN_FLOOR));
const okTier = (t: Tier, r: Rarity) => rank(TIER_FLOOR[t]) <= rank(r);

/** 珍しさから演出の筋書きを作る */
export function planFor(rarity: Rarity, g: Rng, f: Force = {}): Plan {
    let final = pick(g.r(), FINAL_TIER[rarity]);
    if (f.final && okTier(f.final, rarity)) final = f.final;
    let drop = pick(g.r(), DROP);
    if (final === 6) drop = Math.max(1, drop); // 虹は最後に来る
    let start = Math.max(1, final - drop) as Tier;
    if (f.start && f.start <= final && f.start < 6) start = f.start;
    // 途中の色は半分の確率で寄り道する(1段ずつ上がる / 一気に上がる)
    const ups: Tier[] = [];
    for (let t = start + 1; t < final; t++) if (g.r() < 0.5) ups.push(t as Tier);
    if (final > start) ups.push(final);
    const n = Math.max(ups.length, final <= 1 ? SHAKES_MIN : SHAKES_MIN + Math.floor(g.r() * (SHAKES_MAX - SHAKES_MIN + 1)));
    // 昇格がどの揺れで起きるか。最後の昇格は 6割で最後の揺れに置く(いちばん引っぱる)
    const slots = Array.from({ length: n }, (_, i) => i);
    const at: number[] = [];
    if (ups.length && g.r() < 0.6) { at.push(n - 1); slots.pop(); }
    while (at.length < ups.length) at.push(slots.splice(Math.floor(g.r() * slots.length), 1)[0]);
    at.sort((a, b) => a - b);
    const steps: Tier[] = []; let cur = start, k = 0;
    for (let i = 0; i < n; i++) { if (at[k] === i) cur = ups[k++]; steps.push(cur); }
    let freeze = g.r() < FREEZE[rarity];
    if (f.freeze !== undefined) freeze = f.freeze && rank(rarity) >= rank(FREEZE_FLOOR);
    return { start, steps, final, freeze };
}

function monOf(mons: Mon[], rarity: Rarity, g: Rng, land?: number): Mon {
    const pool = mons.filter(m => m.rarity === rarity);
    if (land) {
        const here = pool.filter(m => m.land === land);
        if (here.length && g.r() < PICKUP) return here[Math.floor(g.r() * here.length)];
    }
    return pool[Math.floor(g.r() * pool.length)] ?? mons[0];
}
function rollOne(mons: Mon[], g: Rng, w: readonly (readonly [Rarity, number])[], f?: Force, land?: number): { mon: Mon; plan: Plan } {
    const fm = f?.mon ? mons.find(m => m.id === f.mon) : undefined;
    const rarity = fm?.rarity ?? f?.rarity ?? pick(g.r(), w);
    const mon = fm ?? monOf(mons, rarity, g, land);
    return { mon, plan: planFor(mon.rarity, g, f) };
}
/** よい順(珍しさ → 光の色) */
const score = (x: { mon: Mon; plan: Plan }) => rank(x.mon.rarity) * 10 + x.plan.final;

/** 持ち物に足して、はじめてか・星が上がったかを決める。known = ほかで仲間にした子(旅の仲間)。図鑑にはもういるので NEW にしない */
function give(save: Save, x: { mon: Mon; plan: Plan }, sure: boolean, known: readonly string[] = []): Pull {
    const before = save.got[x.mon.id] ?? 0, copies = before + 1;
    save.got[x.mon.id] = copies;
    if (before === 0) save.dex.push(x.mon.id);
    return { mon: x.mon, plan: x.plan, isNew: before === 0 && !known.includes(x.mon.id), copies, stars: starsOf(copies), starUp: before > 0 && copies <= STAR_MAX, sure };
}

export type DrawResult = { ok: true; save: Save; pulls: Pull[] } | { ok: false; save: Save; reason: 'stones' };
/**
 * 引く。count = 1 か 10。free = 石を払わない(検査用)
 * force は 1回なら その1回に、10連なら いちばんいい枠(最後に出る子)に効く
 */
export function draw(prev: Save, mons: Mon[], count: 1 | 10, opt: { force?: Force; free?: boolean; known?: readonly string[]; /** 呼ぶ祭壇の土地(その土地の子が出やすい) */ land?: number } = {}): DrawResult {
    const cost = count === 10 ? COST.ten : COST.one;
    if (!opt.free && prev.stones < cost) return { ok: false, save: prev, reason: 'stones' };
    const save: Save = { ...prev, got: { ...prev.got }, dex: [...prev.dex] };
    const g = makeRng(save.seed);
    const raw: { mon: Mon; plan: Plan; sure: boolean }[] = [];
    const L = opt.land;
    if (count === 1) raw.push({ ...rollOne(mons, g, RARITY_W, opt.force, L), sure: false });
    else {
        for (let i = 0; i < 9; i++) raw.push({ ...rollOne(mons, g, RARITY_W, undefined, L), sure: false });
        // 確定枠への指定がレアより下なら、指定を捨てる(確定の約束が先)
        const tf = opt.force && rank((opt.force.mon ? mons.find(m => m.id === opt.force?.mon)?.rarity : opt.force.rarity) ?? TEN_FLOOR) < rank(TEN_FLOOR) ? undefined : opt.force;
        raw.push({ ...rollOne(mons, g, TEN_W, tf, L), sure: true });
        if (tf) {
            // 指定した子がいちばんいい枠になるように、ほかの枠を指定より上にしない
            const cap = score(raw[9]);
            for (let i = 0; i < 9; i++) while (score(raw[i]) > cap) raw[i] = { ...rollOne(mons, g, RARITY_W, undefined, L), sure: false };
        }
        // いちばんいい子を最後に(同じなら後ろのほうを)
        let best = 0; for (let i = 1; i < 10; i++) if (score(raw[i]) >= score(raw[best])) best = i;
        const [b] = raw.splice(best, 1); raw.push(b);
    }
    const pulls = raw.map(x => ({ ...give(save, x, x.sure, opt.known), up: !!L && x.mon.land === L }));
    save.seed = g.seed();
    if (!opt.free) save.stones -= cost;
    save.pulls += count;
    save.marks += count;
    return { ok: true, save, pulls };
}

export type ExchangeResult = { ok: true; save: Save; pull: Pull } | { ok: false; save: Save; reason: 'marks' | 'mon' };
/** 天井: 印を CEILING 使って、好きな子1体。演出はその子の珍しさで出せるいちばん上の色 */
export function exchange(prev: Save, mons: Mon[], id: string, known: readonly string[] = []): ExchangeResult {
    if (prev.marks < CEILING) return { ok: false, save: prev, reason: 'marks' };
    const mon = mons.find(m => m.id === id);
    if (!mon) return { ok: false, save: prev, reason: 'mon' };
    const save: Save = { ...prev, got: { ...prev.got }, dex: [...prev.dex], marks: prev.marks - CEILING };
    const g = makeRng(save.seed);
    const top = Math.max(...FINAL_TIER[mon.rarity].map(([t]) => t)) as Tier;
    const plan = planFor(mon.rarity, g, { final: top });
    save.seed = g.seed();
    return { ok: true, save, pull: give(save, { mon, plan }, false, known) };
}

export const addStones = (s: Save, n: number): Save => ({ ...s, stones: Math.max(0, s.stones + Math.round(n)) });

/**
 * うその検査。1つでも見つかったら台が約束を破っている
 *   - 最後の光の色の下限より下の子が出た
 *   - 光が下がった / 虹で始まった / 筋書きの最後が final でない
 *   - 暗転したのに伝説より下
 *   - 10連にレア以上がいない / いちばんいい子が最後でない
 *   - はじめての印・星が持ち物と合わない
 */
export function lies(pulls: Pull[], ten: boolean): string[] {
    const out: string[] = [];
    for (const p of pulls) {
        const { plan: pl, mon } = p, who = `${mon.id}(${mon.rarity})`;
        if (!okTier(pl.final, mon.rarity)) out.push(`${who} が ${TIER_JA[pl.final]} で出た`);
        if (pl.start > pl.final) out.push(`${who} 光が下がった`);
        if (pl.start === 6) out.push(`${who} 虹で始まった`);
        let cur = pl.start;
        for (const t of pl.steps) { if (t < cur) out.push(`${who} 途中で色が下がった`); cur = t; }
        if (pl.steps[pl.steps.length - 1] !== pl.final) out.push(`${who} 筋書きの最後が最後の色と違う`);
        if (pl.freeze && rank(mon.rarity) < rank(FREEZE_FLOOR)) out.push(`${who} 暗転したのに伝説より下`);
        if (p.stars !== starsOf(p.copies)) out.push(`${who} 星が数と合わない`);
        if (p.isNew && p.copies !== 1) out.push(`${who} はじめての印が数と合わない`);
    }
    if (ten) {
        if (pulls.length !== 10) out.push('10連なのに10体でない');
        if (!pulls.some(p => rank(p.mon.rarity) >= rank(TEN_FLOOR))) out.push('10連にレア以上がいない');
        const last = score(pulls[pulls.length - 1]);
        if (pulls.some(p => score(p) > last)) out.push('いちばんいい子が最後でない');
    }
    return out;
}

/** 図鑑(monster-dex-lite.json)から引ける子の一覧を作る */
export function monsFromDex(dex: { mons: { no: number; id: string; name: string; rarity: string; type: string; art: string | null }[] }): Mon[] {
    return dex.mons.filter(m => (RARITIES as readonly string[]).includes(m.rarity))
        .map(m => ({ id: m.id, no: m.no, name: m.name, rarity: m.rarity as Rarity, type: m.type, img: m.art || `/monster/${m.id}.webp`, land: (m as { land?: number }).land }));
}
