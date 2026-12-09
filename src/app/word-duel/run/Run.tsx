'use client';
/**
 * 言葉の塔(WORD DUEL のローグライク)。決まりは rules.ts。
 * 流れ: 階の入口(小・大・主の3戦と主の掟) → 戦い(手札から出す → 意味を当てる → 力 x 倍 を数える) → 勝てば報酬 → 店 → 次の戦い。
 * 外した単語は旅の記録(duel:progress:v1:toeic-500)に「外した」で残り、単語帳の復習に回る。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { playSfx, loadSfx, DuelCard, DUEL_CSS, primeDuelArt } from '@/app/english/duel/DuelGame';
import { wordSpec, type CardSpec } from '@/lib/duel';
import { burst, word as fxWord, shake } from '../quest/Fx';
import {
    type W, type Card, type Kind, type Owned, type Offer, type BossId, type Ctx, type Step,
    KINDS, KIND_ORDER, POS_NAME, POS_COLOR, charmOf, BOSSES, BOSS_IDS, FLOORS, STAGE_NAME,
    detect, kindBase, chipsOf, scoreHand, targetOf, prizeOf, stock, shuffle, pick,
    settle, STAMPS, STAMP_IDS, type StampId, TAGS, TAG_IDS, type TagId, ASC, CHARMS, EVENTS, EVENT_IDS, type EventId,
} from './rules';

const KEY = 'duel:run:v2';
const ASC_KEY = 'duel:run:asc:v1';
const BEST = 'duel:run:best:v1';
const PROG = 'duel:progress:v1:toeic-500';
const MUTE = 'duel:quest:mute:v1';
const GOLD = '#F6C85F', CHIP = '#3BA4F5', MULT = '#F0503C', INK = '#FFF6C8';
const serif = '"Noto Serif JP", "Yu Mincho", serif';
const MAX_CHARMS = 5;
const T = '/duel/tower/';
const BGS = [T + 'f1.webp', T + 'f1.webp', T + 'f1.webp', T + 'f2.webp', T + 'f2.webp', T + 'f2.webp', T + 'f3.webp', T + 'f3.webp'];
const icon = (id: string) => `${T}c/${id}.webp`;

type Mon = { id: string; name: string; art?: string; stage: number; rarity: string; type: string };
const MONS = (DEX as unknown as { mons: Mon[] }).mons;
const TYPES = (DEX as unknown as { types: Record<string, { ja: string; color: string }> }).types;
const monArt = (m: Mon) => m.art || `/monster/${m.id}.webp`;

type Save = {
    floor: number; stage: number; money: number; owned: Owned[]; lv: Record<Kind, number>;
    deck: W[]; streak: number; bosses: BossId[]; foes: string[]; missed: string[]; right: number; best: number; bestKind: Kind | null;
    shop: Offer[] | null; rerolls: number;
    asc: number; tags: TagId[]; sale: boolean; kindUse: Partial<Record<Kind, number>>;
};
const lv0 = (): Record<Kind, number> => Object.fromEntries(KIND_ORDER.map(k => [k, 1])) as Record<Kind, number>;

function newRun(all: W[], asc = 0): Save {
    const by = (b: number) => shuffle(all.filter(w => w.b === b));
    const deck = [...by(500).slice(0, 26), ...by(600).slice(0, 14)];
    const bosses = shuffle(BOSS_IDS);
    const foes: string[] = [];
    for (let f = 0; f < FLOORS; f++) {
        const s1 = MONS.filter(m => m.stage === 1 && m.rarity !== 'legend' && m.rarity !== 'myth');
        const s2 = MONS.filter(m => m.stage === 2);
        const s3 = MONS.filter(m => m.stage === 3 || m.rarity === 'legend' || m.rarity === 'myth');
        foes.push(pick(s1).id, pick(s2).id, pick(s3).id);
    }
    const tags = Array.from({ length: FLOORS * 2 }, () => pick(TAG_IDS));
    return { floor: 0, stage: 0, money: 4, owned: [], lv: lv0(), deck, streak: 0, bosses, foes, missed: [], right: 0, best: 0, bestKind: null, shop: null, rerolls: 0, asc, tags, sale: false, kindUse: {} };
}
const ADD_BAND = [600, 700, 700, 800, 800, 900, 900, 900];

function logWord(id: string, ok: boolean) {
    try {
        const p = JSON.parse(localStorage.getItem(PROG) || 'null') || { words: {} };
        p.words = p.words || {};
        const o = p.words[id] || { seen: 0, ok: [], miss: 0 };
        o.seen = (o.seen || 0) + 1;
        if (ok) { o.ok = [...new Set([...(o.ok || []), 'run'])]; o.last = 1; } else { o.miss = (o.miss || 0) + 1; o.last = 0; }
        p.words[id] = o;
        localStorage.setItem(PROG, JSON.stringify(p));
    } catch { /* 保存できない端末は、その場の遊びだけ */ }
}
const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : Math.round(n).toLocaleString());

type Phase = 'title' | 'gate' | 'play' | 'quiz' | 'count' | 'won' | 'event' | 'shop' | 'over' | 'clear';
type Quiz = { cards: Card[]; at: number; choices: string[]; t0: number; picked: string | null; ok: Set<string>; fast: Set<string>; misses: number; forgiven: boolean };

/** 札を本編のカードにするための数: [コスト, レベル, 能力, 品詞, 英文の型, 画風, 箱の中の番号] */
export type Meta = Record<string, [number, number, string, string, string, string, number]>;

export default function Run({ meta }: { meta: Meta }) {
    const [all, setAll] = useState<W[] | null>(null);
    const [save, setSave] = useState<Save | null>(null);
    const [phase, setPhase] = useState<Phase>('title');
    const [mute, setMute] = useState(false);
    const [best, setBest] = useState<{ floor: number; score: number } | null>(null);
    // 戦いの中
    const [pile, setPile] = useState<Card[]>([]);
    const [hand, setHand] = useState<Card[]>([]);
    const [sel, setSel] = useState<number[]>([]);
    const [hands, setHands] = useState(4);
    const [discs, setDiscs] = useState(3);
    const [dealt, setDealt] = useState(0);
    const [handNo, setHandNo] = useState(0);
    const [sortBy, setSortBy] = useState<'pos' | 'len'>('pos');
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [count, setCount] = useState<{ steps: Step[]; at: number; total: number; kind: Kind; ids: string[]; zero: boolean } | null>(null);
    const [pay, setPay] = useState<{ prize: number; interest: number; left: number; total: number } | null>(null);
    const [tip, setTip] = useState<string | null>(null);
    const [table, setTable] = useState(false);
    const [deckView, setDeckView] = useState<'see' | 'cut' | 'stamp' | 'send' | null>(null);
    const [ev, setEv] = useState<EventId | null>(null);
    /** 大将の戦利品: 5枚から2枚まで */
    const [spoils, setSpoils] = useState<W[] | null>(null);
    const [spoilSel, setSpoilSel] = useState<string[]>([]);
    const [pack, setPack] = useState<W[] | null>(null);
    const [discUsed, setDiscUsed] = useState(0);
    const [stampPick, setStampPick] = useState<{ k: number; stamp: StampId } | null>(null);
    const [opened, setOpened] = useState(0);
    const [ascPick, setAscPick] = useState(0);
    const [note, setNote] = useState<string | null>(null);
    /** 賭け: 全部当てれば この手 x2、1枚でも外せば 0。英語の自信がそのまま賭け金になる */
    const [bet, setBet] = useState(false);
    const uid = useRef(1);
    const root = useRef<HTMLDivElement>(null);
    const hpRef = useRef<HTMLDivElement>(null);
    const timer = useRef<number | null>(null);

    if (save) primeDuelArt(['card-back', ...save.deck.map(w => `card-${w.i}`)]);
    const sx = useCallback((n: string) => { if (!mute) playSfx(n); }, [mute]);

    useEffect(() => {
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: W[] }) => setAll(d.words)).catch(() => setAll([]));
        try {
            const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.deck) setSave({ ...s, lv: { ...lv0(), ...(s.lv || {}) } });   // 役が増えた(12/9)ので、古い記録に足りない役を Lv1 で埋める
            setBest(JSON.parse(localStorage.getItem(BEST) || 'null'));
            const op = +(localStorage.getItem(ASC_KEY) || 0); setOpened(op); setAscPick(op);
            setMute(localStorage.getItem(MUTE) === '1');
        } catch { /* 記録なし */ }
        const on = () => loadSfx(); window.addEventListener('pointerdown', on, { once: true });
        return () => { window.removeEventListener('pointerdown', on); if (timer.current) clearTimeout(timer.current); };
    }, []);
    const keep = (s: Save | null) => { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch { /* 同上 */ } };
    const put = (s: Save) => { setSave(s); keep(s); };

    const boss: BossId | null = save && save.stage === 2 ? save.bosses[save.floor % save.bosses.length] : null;
    const target = save ? targetOf(save.floor, save.stage, save.asc || 0) : 0;
    const foe = save ? MONS.find(m => m.id === save.foes[save.floor * 3 + save.stage]) || MONS[0] : MONS[0];
    const hs = save ? 8 + save.owned.reduce((s, o) => s + (charmOf(o.id).hs || 0), 0) - (boss === 'small' ? 2 : 0) : 8;
    const maxPlay = boss === 'four' ? 4 : 5;
    const [dmg, setDmg] = useState(0);
    const left = Math.max(0, target - dmg);

    /* ---------- 戦いの準備 ---------- */
    const beginFight = () => {
        if (!save) return;
        const deck = shuffle(save.deck).map(w => ({ ...w, uid: uid.current++ }));
        const h = save.owned.reduce((s, o) => s + (charmOf(o.id).hands || 0), 0) + 4 - ((save.asc || 0) >= 4 ? 1 : 0);
        const d = save.owned.reduce((s, o) => s + (charmOf(o.id).ds || 0), 0) + 3 - ((save.asc || 0) >= 2 ? 1 : 0);
        setHands(h); setDiscs(d); setDiscUsed(0); setNote(null); setHandNo(0); setDmg(0); setSel([]); setCount(null); setQuiz(null);
        setHand(deck.slice(0, hs)); setPile(deck.slice(hs)); setDealt(x => x + 1);
        setPhase('play'); sx('draw');
    };
    const sorted = useMemo(() => {
        const order = ['動', '名', '形', '副', '句'];
        const len = (c: Card) => c.w.replace(/[^A-Za-z]/g, '').length;
        return [...hand].sort(sortBy === 'pos' ? (a, b) => order.indexOf(a.p) - order.indexOf(b.p) || len(b) - len(a) : (a, b) => len(b) - len(a) || order.indexOf(a.p) - order.indexOf(b.p));
    }, [hand, sortBy]);
    const picked = hand.filter(c => sel.includes(c.uid));
    const pre = picked.length ? detect(picked) : null;
    const preBase = pre && save ? kindBase(pre.kind, save.lv[pre.kind]) : null;
    /** 出す前の見通し: 全部当てたときの点(当たりくじは数えない) */
    const preTotal = useMemo(() => {
        if (!pre || !save) return 0;
        const ok = new Set(pre.scored.map(c => c.uid + ''));
        const owned = save.owned.filter(o => o.id !== 'lucky');
        const r = scoreHand({ kind: pre.kind, played: picked, scored: pre.scored, ok, fast: new Set(), lastHand: hands === 1, money: save.money, streak: save.streak + pre.scored.length, misses: 0, discUsed, firstHand: handNo === 0 }, save.lv[pre.kind], owned, boss);
        return boss === 'first' && handNo === 0 ? 0 : r.total;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sel, save, hands, discUsed, handNo, boss]);

    const toggle = (c: Card) => {
        if (phase !== 'play') return;
        setSel(cur => {
            if (cur.includes(c.uid)) return cur.filter(x => x !== c.uid);
            if (cur.length >= maxPlay) { setTip(`出せるのは ${maxPlay}枚まで`); return cur; }
            return [...cur, c.uid];
        });
        sx(sel.includes(c.uid) ? 'click' : 'select');
    };
    const refill = (rest: Card[], p: Card[]) => {
        const need = Math.max(0, hs - rest.length);
        setHand([...rest, ...p.slice(0, need)]); setPile(p.slice(need));
    };
    const discard = () => {
        if (!save || !sel.length || discs <= 0 || phase !== 'play') return;
        const rest = hand.filter(c => !sel.includes(c.uid));
        refill(rest, pile); setSel([]); setDiscs(discs - 1); setDiscUsed(x => x + 1); sx('draw');
        if (save.owned.some(o => o.id === 'trash')) put({ ...save, owned: save.owned.map(o => (o.id === 'trash' ? { ...o, n: o.n + 1 } : o)) });
    };

    /* ---------- 出す → 意味を当てる ---------- */
    const makeChoices = (c: Card) => {
        const pool = (all || []).filter(w => w.j !== c.j);
        const same = shuffle(pool.filter(w => w.p === c.p)).slice(0, 3);
        const outs = same.length >= 3 ? same : [...same, ...shuffle(pool).slice(0, 3 - same.length)];
        return shuffle([c.j, ...outs.map(w => w.j)]);
    };
    const play = () => {
        if (!save || !picked.length || hands <= 0 || phase !== 'play') return;
        const { scored } = detect(picked);
        sx('play');
        setQuiz({ cards: scored, at: 0, choices: makeChoices(scored[0]), t0: Date.now(), picked: null, ok: new Set(), fast: new Set(), misses: 0, forgiven: false });
        setPhase('quiz');
    };
    const limit = boss === 'half' ? 3000 : 6000;
    const answer = (j: string | null) => {
        if (!quiz || quiz.picked !== null || !save) return;
        if (timer.current) { clearTimeout(timer.current); timer.current = null; }
        const c = quiz.cards[quiz.at];
        const right = j === c.j;
        const ok = new Set(quiz.ok), fast = new Set(quiz.fast);
        let misses = quiz.misses, forgiven = quiz.forgiven;
        logWord(c.i, right);
        let s = save;
        if (right) {
            ok.add(c.uid + ''); if (Date.now() - quiz.t0 < 2000) fast.add(c.i);
            s = { ...s, streak: s.streak + 1, right: s.right + 1 };
            sx('hit');
        } else {
            misses++;
            if (!forgiven && s.owned.some(o => o.id === 'safe')) { ok.add(c.uid + ''); forgiven = true; }
            s = { ...s, streak: 0, missed: [...new Set([...s.missed, c.i])] };
            sx('ward');
        }
        put(s);
        setQuiz({ ...quiz, picked: j ?? '', ok, fast, misses, forgiven });
        window.setTimeout(() => {
            const at = quiz.at + 1;
            if (at < quiz.cards.length) {
                setQuiz(q => q && ({ ...q, at, choices: makeChoices(q.cards[at]), t0: Date.now(), picked: null }));
            } else finishHand({ ok, fast, misses }, s);
        }, right ? 520 : 1100);
    };
    useEffect(() => {
        if (phase !== 'quiz' || !quiz || quiz.picked !== null) return;
        timer.current = window.setTimeout(() => answer(null), limit);
        return () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, quiz?.at, quiz?.picked]);

    const finishHand = (r: { ok: Set<string>; fast: Set<string>; misses: number }, s0: Save) => {
        const first = detect(picked);
        const fin = settle(first.scored, r.ok);
        const hitAny = fin.scored.some(c => r.ok.has(c.uid + ''));
        const played = picked.filter(c => r.ok.has(c.uid + '') || !first.scored.includes(c));
        const ctx: Ctx = { kind: fin.kind, played, scored: fin.scored, ok: r.ok, fast: r.fast, lastHand: hands === 1, money: s0.money, streak: s0.streak, misses: r.misses, discUsed, firstHand: handNo === 0 };
        const res = hitAny ? scoreHand(ctx, s0.lv[fin.kind], s0.owned, boss) : { steps: [{ who: '全部外した', c: 0, m: 0, kind: 'base' as const }], total: 0 };
        const zero = boss === 'first' && handNo === 0;
        // 印: 金は当てたら金 +2、硝子は 4回に1回 割れて山札から消える
        const hitCards = fin.scored.filter(c => r.ok.has(c.uid + ''));
        const gold = hitCards.filter(c => c.s === 'gold').length;
        const broke = hitCards.filter(c => c.s === 'glass' && Math.random() < .25);
        let s = { ...s0, money: s0.money + gold * 2, kindUse: { ...s0.kindUse, [first.kind]: (s0.kindUse[first.kind] || 0) + 1 } };
        if (broke.length) s = { ...s, deck: s.deck.filter(w => !broke.some(b => b.i === w.i)), owned: s.owned.map(o => (charmOf(o.id).grow === 'glass' ? { ...o, n: o.n + broke.length } : o)) };
        put(s);
        const msgs: string[] = [];
        if (fin.kind !== first.kind) msgs.push(hitAny ? `外した札が消えて ${KINDS[first.kind].name} → ${KINDS[fin.kind].name}` : '全部外した。この手は 0');
        if (gold) msgs.push(`金の印 金 +${gold * 2}`);
        if (broke.length) msgs.push(`硝子が割れた: ${broke.map(c => c.w).join('・')}`);
        setNote(msgs.join(' ・ ') || null);
        let steps = res.steps, total = res.total;
        if (bet) {
            const last = steps[steps.length - 1];
            if (r.misses === 0 && hitAny) { steps = [...steps, { who: '賭けに勝った', c: last.c, m: last.m * 2, at: 'x2', kind: 'charm' }]; total = total * 2; msgs.push('賭けに勝った。この手 x2'); }
            else { steps = [...steps, { who: '賭けに負けた', c: 0, m: 0, kind: 'miss' }]; total = 0; msgs.push('1枚外した。賭けに負けて この手は 0'); }
            setNote(msgs.join(' ・ ') || null); setBet(false);
        }
        setQuiz(null);
        setCount({ steps, at: 0, total: zero ? 0 : total, kind: fin.kind, ids: picked.map(c => c.uid + ''), zero });
        setPhase('count');
    };

    /* ---------- 数える ---------- */
    useEffect(() => {
        if (phase !== 'count' || !count) return;
        if (count.at < count.steps.length) {
            const st = count.steps[count.at];
            const ms = Math.max(110, 330 - count.at * 18);
            const t = window.setTimeout(() => {
                if (st.at) {
                    const el = document.querySelector(`[data-uid="${st.at}"], [data-charm="${st.at}"]`);
                    if (el) {
                        el.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-10px) scale(1.14)' }, { transform: 'translateY(0) scale(1)' }], { duration: 260 });
                        const r = el.getBoundingClientRect();
                        const prev = count.steps[count.at - 1];
                        const dc = prev ? st.c - prev.c : st.c, dm = prev ? st.m - prev.m : st.m;
                        const txt = st.kind === 'miss' ? '倍 半分' : dm ? `${st.m}倍` : `+${dc}力`;
                        fxWord(r.left + r.width / 2, r.top - 6, txt, dm ? '#FFE1DA' : '#DFF1FF', dm ? MULT : CHIP, .25);
                    }
                }
                sx(st.kind === 'charm' ? 'select' : st.kind === 'miss' ? 'ward' : 'hit');
                setCount(c => c && ({ ...c, at: c.at + 1 }));
            }, ms);
            return () => clearTimeout(t);
        }
        // 全部数えた → 敵に当てる
        const t = window.setTimeout(() => land(count.total, count.kind), 420);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, count?.at]);

    const land = (total: number, kind: Kind) => {
        if (!save) return;
        const nd = dmg + total;
        const share = total / Math.max(1, target - dmg);
        const big = share >= .5;
        if (hpRef.current) { burst(hpRef.current, share >= 1 ? 'fire' : big ? 'fire' : 'light', share >= 1 ? 2.2 : big ? 1.6 : .9, total ? fmt(total) : '0'); shake(root.current, share >= 1 ? 2.2 : big ? 1.4 : .6); }
        if (share >= 1 && root.current) root.current.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], { duration: 260, easing: 'ease-out' });
        sx(big ? 'strike' : 'swing');
        let s = save;
        if (total > s.best) s = { ...s, best: total, bestKind: kind };
        put(s);
        setDmg(nd);
        const rest = hand.filter(c => !sel.includes(c.uid));
        const h = hands - 1;
        setHands(h); setHandNo(n => n + 1); setSel([]);
        if (nd >= target) { window.setTimeout(() => { setCount(null); win(s, h); }, 1100); return; }
        window.setTimeout(() => {
            setCount(null);
            if (h <= 0) { lose(s); return; }
            refill(rest, pile); setPhase('play'); sx('draw');
        }, 700);
    };
    const win = (s: Save, handsLeft: number) => {
        sx('win');
        const cap = 5 + s.owned.reduce((a, o) => a + (charmOf(o.id).cap || 0), 0);
        const prize = prizeOf(s.stage), interest = Math.min(cap, Math.floor(s.money / 5));
        const total = prize + interest + handsLeft;
        setPay({ prize, interest, left: handsLeft, total });
        if (s.stage === 2 && s.floor + 1 < FLOORS) { setSpoils(shuffle((all || []).filter(w => w.b === ADD_BAND[s.floor] && !s.deck.some(d => d.i === w.i))).slice(0, 5)); setSpoilSel([]); }
        const owned = s.owned.map(o => (charmOf(o.id).grow === 'win' ? { ...o, n: o.n + 1 } : o));
        put({ ...s, owned, money: s.money + total });
        setPhase('won');
    };
    const record = (floor: number, score: number) => {
        const b = best && (best.floor > floor || (best.floor === floor && best.score >= score)) ? best : { floor, score };
        setBest(b); try { localStorage.setItem(BEST, JSON.stringify(b)); } catch { /* 同上 */ }
    };
    const lose = (s: Save) => { sx('lose'); record(s.floor + 1, s.best); keep(null); setPhase('over'); };

    /* ---------- 報酬 → 店 → 次 ---------- */
    const toShop = () => {
        if (!save) return;
        let s = save;
        const bossDown = s.stage === 2;
        if (bossDown) {
            const add = (spoils || []).filter(w => spoilSel.includes(w.i));
            s = { ...s, deck: [...s.deck, ...add] }; setSpoils(null);
            if (s.floor + 1 >= FLOORS) {
                record(FLOORS + 1, s.best); keep(null); setSave(s); setPhase('clear'); sx('win');
                const op = Math.min(ASC.length - 1, Math.max(opened, (s.asc || 0) + 1)); setOpened(op); setAscPick(op); try { localStorage.setItem(ASC_KEY, String(op)); } catch { /* 同上 */ }
                return;
            }
        }
        if (!bossDown && Math.random() < .5) { put(s); setEv(pick(EVENT_IDS)); setPhase('event'); sx('turn'); return; }
        openShop(s);
    };
    // 確かめ用(開発中だけ): 店を好きな品で開く
    useEffect(() => {
        if (process.env.NODE_ENV === 'production') return;
        (window as unknown as { __ev?: (e: EventId) => void }).__ev = (e: EventId) => { setEv(e); setPhase('event'); };
        (window as unknown as { __shop?: (o: Offer[]) => void }).__shop = (o: Offer[]) => { setSave(s => s ? { ...s, shop: o, rerolls: 0 } : s); setEv(null); setDeckView(null); setPhase('shop'); };
    });
    const openShop = (s0: Save) => {
        const s = { ...s0, shop: stock(s0.owned, s0.floor, s0.asc || 0, s0.sale), rerolls: 0, sale: false };
        setEv(null); setDeckView(null); put(s); setPhase('shop'); sx('turn');
    };
    /** 出来事の選択。a = 上の選択肢 */
    const evChoose = (a: boolean) => {
        if (!save || !ev) return;
        let s = save;
        if (!a) { if (ev === 'lost') s = { ...s, money: s.money + 5 }; else if (ev === 'mirror') s = { ...s, money: s.money + 3 }; else if (ev === 'ledger') { const k = pick(KIND_ORDER.filter(x => x !== 'one')); s = { ...s, lv: { ...s.lv, [k]: s.lv[k] + 2 } }; setTip(`${KINDS[k].name} が Lv${s.lv[k]} になった`); } openShop(s); return; }
        if (ev === 'boat') { setDeckView('send'); return; }
        if (ev === 'blank') { const n = Math.max(0, Math.min(3, s.deck.length - 20)); const gone = new Set(shuffle(s.deck).slice(0, n).map(w => w.i)); s = { ...s, money: s.money + 10, deck: s.deck.filter(w => !gone.has(w.i)) }; setTip(`札が ${n}枚 白紙に戻った`); sx('swing'); }
        if (ev === 'ledger') { const use = s.kindUse || {}; const k = (KIND_ORDER.filter(x => x !== 'one').sort((x, y) => (use[y] || 0) - (use[x] || 0))[0]) || 'pair'; s = { ...s, lv: { ...s.lv, [k]: s.lv[k] + 1 } }; setTip(`${KINDS[k].name} が Lv${s.lv[k]} になった`); sx('win'); }
        if (ev === 'lost') { const free = s.deck.filter(w => !w.s); const t = pick(free.length ? free : s.deck); const st = pick(STAMP_IDS); s = { ...s, deck: s.deck.map(w => (w.i === t.i ? { ...w, s: st } : w)) }; setTip(`${t.w} に ${STAMPS[st].name}`); sx('win'); }
        if (ev === 'mirror') {
            const src = s.deck.filter(w => w.s);
            if (!src.length) { setTip('印のある札がない。店で印を押してから'); return; }
            const from = pick(src), to = shuffle(s.deck.filter(w => !w.s)).slice(0, 2).map(w => w.i);
            s = { ...s, deck: s.deck.map(w => (to.includes(w.i) ? { ...w, s: from.s } : w)) }; setTip(`${STAMPS[from.s!].name} が ${to.length}枚に写った`); sx('win');
        }
        if (ev === 'tide') {
            if (s.money < 1) { setTip('沈める金がない'); return; }
            s = { ...s, money: 0, lv: Object.fromEntries(Object.entries(s.lv).map(([k, v]) => [k, v + 1])) as Save['lv'] }; setTip('すべての役が Lv+1'); sx('win');
        }
        if (ev === 'bell') {
            if (s.money < 5 || s.owned.length >= MAX_CHARMS) return;
            const c = pick(CHARMS.filter(x => !s.owned.some(o => o.id === x.id)));
            if (c) { s = { ...s, money: s.money - 5, owned: [...s.owned, { id: c.id, n: 0 }] }; setTip(`${c.name} が落ちてきた`); sx('win'); }
        }
        openShop(s);
    };
    const sendCard = (i: string) => {
        if (!save || save.deck.length <= 20) return;
        openShop({ ...save, money: save.money + 5, deck: save.deck.filter(w => w.i !== i) });
    };
    const nextFight = () => {
        if (!save) return;
        const st = save.stage + 1;
        const s = st > 2 ? { ...save, floor: save.floor + 1, stage: 0, shop: null } : { ...save, stage: st, shop: null };
        put(s); setPhase('gate'); sx('turn');
    };
    const buy = (k: number) => {
        if (!save?.shop) return;
        const o = save.shop[k];
        if (o.sold || save.money < o.price) { sx('ward'); return; }
        if (o.t === 'charm' && save.owned.length >= MAX_CHARMS) { setTip(`お守りは ${MAX_CHARMS}つまで。どれか売ってから`); return; }
        if (o.t === 'stamp') { setStampPick({ k, stamp: o.stamp }); setDeckView('stamp'); sx('select'); return; }
        const shop = save.shop.map((x, i) => (i === k ? { ...x, sold: true } : x));
        const s: Save = o.t === 'charm'
            ? { ...save, money: save.money - o.price, owned: [...save.owned, { id: o.id, n: 0 }], shop }
            : o.t === 'scroll' ? { ...save, money: save.money - o.price, lv: { ...save.lv, [o.kind]: save.lv[o.kind] + 1 }, shop } : save;
        put(s); sx('win');
        const el = document.querySelector(`[data-offer="${k}"]`); if (el) burst(el, 'light', .9);
    };
    const sell = (id: string) => {
        if (!save) return;
        const back = Math.max(1, Math.floor(charmOf(id).price / 2));
        put({ ...save, money: save.money + back, owned: save.owned.filter(o => o.id !== id) }); setTip(null); sx('click');
    };
    const reroll = () => {
        if (!save) return;
        const cost = 2 + save.rerolls;
        if (save.money < cost) { sx('ward'); return; }
        put({ ...save, money: save.money - cost, rerolls: save.rerolls + 1, shop: stock(save.owned, save.floor, save.asc || 0) }); sx('draw');
    };
    const cut = (i: string) => {
        if (!save || save.money < 2 || save.deck.length <= 20) return;
        put({ ...save, money: save.money - 2, deck: save.deck.filter(w => w.i !== i) }); setDeckView(null); sx('swing');
    };
    const applyStamp = (i: string) => {
        if (!save?.shop || !stampPick) return;
        const o = save.shop[stampPick.k];
        if (!o || o.sold || save.money < o.price) { setStampPick(null); setDeckView(null); return; }
        put({ ...save, money: save.money - o.price, deck: save.deck.map(w => (w.i === i ? { ...w, s: stampPick.stamp } : w)), shop: save.shop.map((x, n) => (n === stampPick.k ? { ...x, sold: true } : x)) });
        setStampPick(null); setDeckView(null); sx('win');
    };
    /** 小・大の戦いを飛ばす: 報酬の金は無し、代わりに しおり */
    const skipFight = () => {
        if (!save || save.stage >= 2) return;
        const tag = save.tags[save.floor * 2 + save.stage];
        let s: Save = { ...save, owned: save.owned.map(o => (charmOf(o.id).grow === 'skip' ? { ...o, n: o.n + 1 } : o)) };
        if (tag === 'money') s = { ...s, money: s.money + 8 };
        if (tag === 'scroll') { const fav = (Object.entries(s.kindUse).sort((a, b) => (b[1] || 0) - (a[1] || 0))[0]?.[0] as Kind) || 'pair'; s = { ...s, lv: { ...s.lv, [fav]: s.lv[fav] + 1 } }; }
        if (tag === 'stamp') { const two = shuffle(s.deck.filter(w => !w.s)).slice(0, 2).map(w => w.i); s = { ...s, deck: s.deck.map(w => (two.includes(w.i) ? { ...w, s: pick(STAMP_IDS) } : w)) }; }
        if (tag === 'charm' && s.owned.length < MAX_CHARMS) { const c = pick(CHARMS.filter(c => c.tier < 3 && !s.owned.some(o => o.id === c.id))); if (c) s = { ...s, owned: [...s.owned, { id: c.id, n: 0 }] }; }
        if (tag === 'sale') s = { ...s, sale: true };
        s = { ...s, stage: s.stage + 1 };
        put(s); sx('win'); setTip(`${TAGS[tag].name}: ${TAGS[tag].text}`);
    };
    const openPack = () => {
        if (!save || save.money < 3 || !all) return;
        const pos = pick(['動', '名', '形', '句']);
        const band = ADD_BAND[Math.max(0, save.floor - 1)];
        const c = shuffle(all.filter(w => w.p === pos && w.b <= band && !save.deck.some(d => d.i === w.i))).slice(0, 3);
        put({ ...save, money: save.money - 3 }); setPack(c); sx('draw');
    };
    const takePack = (w: W | null) => { if (save && w) put({ ...save, deck: [...save.deck, w] }); setPack(null); sx(w ? 'win' : 'click'); };

    const start = (fresh: boolean) => {
        if (!all?.length) return;
        if (fresh || !save) put(newRun(all, ascPick));
        setPhase('gate'); sx('turn');
    };

    /* ---------- 見た目 ---------- */
    const glass: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(14,10,6,.78), rgba(14,10,6,.58))', border: '1px solid rgba(246,200,95,.45)', borderRadius: 16, backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', boxShadow: '0 8px 24px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,246,200,.12)' };
        const chipBox = (v: number | string, c: string, c2: string, label = '') => (
        <span style={{ position: 'relative', minWidth: 104, display: 'inline-flex', flexDirection: 'column', alignItems: 'center', padding: '5px 14px 6px', borderRadius: 10, background: `radial-gradient(120% 90% at 50% 0%, ${c}38, rgba(10,7,4,.92) 62%)`, border: `1.5px solid ${c}`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.22), inset 0 0 0 3px rgba(0,0,0,.55), inset 0 0 0 4px ${c2}66, 0 0 22px ${c}40` }}>
            {label && <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 3, color: c, lineHeight: 1.2 }}>{label}</span>}
            <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 34, lineHeight: 1.05, letterSpacing: 1, color: '#FFFBEA', textShadow: `0 0 12px ${c}, 0 2px 0 rgba(0,0,0,.8)`, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
        </span>
    );
    const btn = (on: boolean, bg: string): React.CSSProperties => {
        const main = bg === GOLD, ink = bg.startsWith('#') ? bg : '#E8D9A8';
        return { minHeight: 50, padding: '0 16px', borderRadius: 12, fontWeight: 900, fontSize: 17, letterSpacing: 2, fontFamily: serif, cursor: on ? 'pointer' : 'default', transition: 'filter .15s, opacity .15s',
            border: on ? (main ? '1.5px solid #FFF1B8' : `1.5px solid ${ink}`) : '1px solid rgba(255,246,200,.14)',
            background: !on ? 'rgba(20,14,8,.6)' : main ? 'linear-gradient(180deg, #FDF0B8 0%, #E7C55A 42%, #B8891E 100%)' : `linear-gradient(180deg, ${ink}22, rgba(14,10,5,.94) 70%)`,
            color: !on ? 'rgba(255,246,200,.32)' : main ? '#2A1A04' : ink,
            textShadow: on && !main ? '0 1px 0 rgba(0,0,0,.8)' : 'none',
            boxShadow: !on ? 'none' : main ? 'inset 0 1px 0 rgba(255,255,255,.7), inset 0 -3px 0 rgba(90,60,6,.45), 0 4px 0 rgba(0,0,0,.5), 0 0 22px rgba(212,175,55,.45)' : `inset 0 1px 0 rgba(255,255,255,.14), 0 4px 0 rgba(0,0,0,.5), 0 0 12px ${ink}30` };
    };
    const blind = boss === 'blind';
    /** 本編と同じカード(990語ぶんの絵つき)。意味は問題になるので消す。能力・呪文の文字も消す(この遊びでは効かない) */
    const specOf = (c: W): CardSpec => {
        const m = meta[c.i];
        const base = wordSpec({ id: c.i, word: c.w, pos: m?.[3] || 'noun', ja: c.j, level: m?.[1] || 1, ability: m?.[2] || 'NONE', band: c.b, cost: m?.[0], tone: '', toneJa: m?.[4] || '', style: m?.[5] || '', line: c.l || c.w, lineJa: c.lj || '' }, m?.[6] || 0);
        return { ...base, ability: 'NONE', spell: undefined, ja: '', ...(blind ? { element: 'earth' } : {}) };
    };
    const cardView = (c: Card | W & { uid?: number }, on?: boolean, w = 84) => {
        const col = blind ? '#8A8A8A' : POS_COLOR[c.p];
        const len = c.w.replace(/[^A-Za-z]/g, '').length;
        const lit = count?.steps[Math.max(0, count.at - 1)]?.at === String((c as Card).uid);
        return (
            <div data-uid={(c as Card).uid} style={{ position: 'relative', width: w, transform: lit ? 'scale(1.08)' : 'none', transition: 'transform .12s' }}>
                <DuelCard spec={specOf(c)} w={w} noCost fx={lit || on ? 'chosen' : undefined} />
                {c.s && <img src={icon('st-' + c.s)} alt={STAMPS[c.s].name} title={STAMPS[c.s].text} style={{ position: 'absolute', left: -5, top: -5, width: Math.max(24, w * .36), height: Math.max(24, w * .36), borderRadius: '50%', objectFit: 'cover', border: `2px solid ${STAMPS[c.s].color}`, boxShadow: `0 0 10px ${STAMPS[c.s].color}`, zIndex: 4 }} />}
                <div style={{ position: 'absolute', left: '50%', bottom: -9, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 3, padding: '2px 6px', borderRadius: 99, whiteSpace: 'nowrap', background: 'rgba(12,8,4,.92)', border: `1px solid ${col}`, boxShadow: '0 2px 6px rgba(0,0,0,.6)', fontSize: Math.max(9.5, w * .12), fontWeight: 900, zIndex: 3 }}>
                    <span style={{ color: col }}>{blind ? '?' : c.p}</span>
                    <span style={{ color: '#E8D9A8' }}>{len}字</span>
                    <span style={{ color: '#7CC4FF' }}>+{chipsOf(c)}</span>
                </div>
            </div>
        );
    };
    const medal = (id: string, n: number, size = 46) => {
        const d = charmOf(id);
        const lit = count?.steps[Math.max(0, count.at - 1)]?.at === id;
        const ring = d.tier === 3 ? '#E879F9' : d.tier === 2 ? '#60A5FA' : GOLD;
        return (
            <button key={id} data-charm={id} onClick={() => setTip(tip === id ? null : id)} style={{ position: 'relative', width: size, height: size, borderRadius: '50%', border: `2px solid ${lit ? '#fff' : ring}`, background: `radial-gradient(circle at 38% 30%, ${ring}55, #1A1206 70%)`, boxShadow: lit ? `0 0 22px ${ring}` : `0 3px 8px rgba(0,0,0,.6), inset 0 0 10px ${ring}44`, padding: 0, overflow: 'visible', cursor: 'pointer', transform: lit ? 'scale(1.22)' : 'none', transition: 'transform .12s' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={icon(id)} alt={d.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block', transform: 'scale(1.18)', clipPath: 'circle(42%)' }} />
                {n > 0 && <span style={{ position: 'absolute', right: -4, bottom: -4, minWidth: 18, height: 18, borderRadius: 99, background: MULT, color: '#fff', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px' }}>{d.grow === 'win' ? n * 3 : n}</span>}
            </button>
        );
    };
    const tipBox = (sellable: boolean) => save && tip && save.owned.some(o => o.id === tip) && (
        <div style={{ ...glass, textAlign: 'center', fontSize: 13, padding: '8px 10px', marginTop: 6 }}>
            <b style={{ color: GOLD, fontFamily: serif }}>{charmOf(tip).name}</b> ・ {charmOf(tip).text}
            {sellable && <button onClick={() => sell(tip)} style={{ marginLeft: 8, minHeight: 32, padding: '0 10px', borderRadius: 8, border: `1px solid ${GOLD}`, background: 'none', color: GOLD, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>売る(金 {Math.max(1, Math.floor(charmOf(tip).price / 2))})</button>}
        </div>
    );
    const charmRow = (sellable: boolean) => save && (
        <div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', minHeight: 50 }}>
                {save.owned.map(o => medal(o.id, o.n, 52))}
                {!save.owned.length && <span style={{ fontSize: 12, color: '#CFC3A0' }}>お守りはまだ無い。勝って店で買う</span>}
                <span style={{ fontSize: 11, color: '#9A8F72', marginLeft: 4 }}>{save.owned.length}/{MAX_CHARMS}</span>
            </div>
            {tipBox(sellable)}
        </div>
    );
    const coin = (n: number) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 900, color: '#FDE68A', fontFamily: '"Arial Black", Arial, sans-serif' }}><span style={{ width: 16, height: 16, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF6C8, #D4AF37 55%, #8A6A1C)', boxShadow: '0 1px 2px rgba(0,0,0,.5)' }} />{n}</span>;
    const top = save && (
        <div style={{ ...glass, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 900, color: INK, padding: '6px 8px', borderRadius: 14 }}>
            <a href="/word-duel/quest" style={{ minHeight: 34, display: 'inline-flex', alignItems: 'center', padding: '0 10px', borderRadius: 10, border: '1px solid rgba(255,246,200,.3)', color: INK, textDecoration: 'none', fontSize: 12 }}>旅へ</a>
            <span style={{ fontFamily: serif, fontSize: 17, color: GOLD, letterSpacing: 1 }}>{save.floor + 1}階 <span style={{ fontSize: 13, color: save.stage === 2 ? '#FCA5A5' : INK }}>{STAGE_NAME[save.stage]}</span></span>
            <span style={{ display: 'flex', gap: 3, marginLeft: 6 }}>{Array.from({ length: FLOORS }).map((_, k) => <i key={k} style={{ width: 6, height: 6, borderRadius: 2, background: k < save.floor ? GOLD : k === save.floor ? '#fff' : 'rgba(255,246,200,.2)' }} />)}</span>
            <span style={{ marginLeft: 'auto' }}>{coin(save.money)}</span>
            <button onClick={() => { const m = !mute; setMute(m); try { localStorage.setItem(MUTE, m ? '1' : '0'); } catch { /* 同上 */ } }} style={{ minHeight: 34, padding: '0 8px', borderRadius: 10, border: '1px solid rgba(255,246,200,.3)', background: 'none', color: INK, fontSize: 11, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{mute ? '音 OFF' : '音 ON'}</button>
        </div>
    );
    const bg = !save || phase === 'title' ? T + 'title.webp' : phase === 'shop' ? T + 'shop.webp' : BGS[Math.min(BGS.length - 1, save.floor)];
const fightBg = phase === 'play' || phase === 'quiz' || phase === 'count';

    const wrap = (inner: React.ReactNode) => (
        <div ref={root} style={{ position: 'relative', minHeight: '100dvh', color: INK, fontFamily: '"Noto Sans JP", system-ui, sans-serif', overflowX: 'hidden', background: '#0B0907' }}>
            <style>{DUEL_CSS + CSS}</style>
            <div aria-hidden style={{ position: 'fixed', inset: 0, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center 30%', transform: 'scale(1.06)', filter: fightBg ? 'blur(7px) brightness(.5)' : 'none' }} />
            <div aria-hidden style={{ position: 'fixed', inset: 0, background: 'linear-gradient(180deg, rgba(8,6,4,.35) 0%, rgba(8,6,4,.15) 30%, rgba(8,6,4,.72) 62%, rgba(8,6,4,.94) 100%)' }} />
            <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto', padding: '8px 10px 18px', boxSizing: 'border-box' }}>{inner}</div>
            {table && save && (
                <div onClick={() => setTable(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
                    <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 480, maxHeight: '86vh', overflowY: 'auto', background: '#170F22', border: `2px solid ${GOLD}`, borderRadius: 16, padding: 14 }}>
                        <b style={{ fontFamily: serif, fontSize: 18 }}>役の表</b>
                        {[...KIND_ORDER].reverse().map(k => {
                            const b = kindBase(k, save.lv[k]);
                            return <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: '1px solid rgba(255,246,200,.12)' }}>
                                <div style={{ flex: 1 }}><b>{KINDS[k].name}</b> <span style={{ fontSize: 11, color: GOLD }}>Lv{save.lv[k]}</span><div style={{ fontSize: 11, color: '#CFC3A0' }}>{KINDS[k].how}</div></div>
                                <span style={{ color: CHIP, fontWeight: 900 }}>{b.c}</span>x<span style={{ color: MULT, fontWeight: 900 }}>{b.m}</span>
                            </div>;
                        })}
                        <div style={{ fontSize: 12, color: '#CFC3A0', marginTop: 8 }}>札のチップ = 文字数 + 帯(500点帯=1 〜 900点帯=5)。意味を当てた札だけが点になる。</div>
                        <button onClick={() => setTable(false)} style={{ ...btn(true, GOLD), width: '100%', marginTop: 10 }}>とじる</button>
                    </div>
                </div>
            )}
        </div>
    );

    if (!all) return wrap(<div style={{ padding: 40, textAlign: 'center' }}>読みこみ中</div>);
    if (!all.length) return wrap(<div style={{ padding: 40, textAlign: 'center' }}>単語が読みこめなかった。電波のいい所で開き直して</div>);

    /* ---------- 入口 ---------- */
    if (phase === 'title' || !save) {
        return wrap(
            <div style={{ textAlign: 'center', paddingTop: 24 }}>
                <div style={{ fontSize: 12, letterSpacing: 4, color: GOLD }}>WORD DUEL ・ TOWER</div>
                <h1 style={{ fontFamily: serif, fontSize: 40, margin: '6px 0 4px', letterSpacing: 6, textShadow: `0 0 24px ${GOLD}` }}>言葉の塔</h1>
                <div style={{ fontSize: 14, color: '#E8D9A8', lineHeight: 1.8 }}>英単語の札で役を作る。<br />意味を当てた札だけが力になる。<br />勝てば店。お守りを重ねて 8階の主まで。</div>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '22px 0 10px', flexWrap: 'wrap' }}>
                    {(['four', 'head', 'step'] as Kind[]).map(k => <div key={k} style={{ padding: '8px 10px', borderRadius: 12, background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,246,200,.2)', fontSize: 12 }}><b>{KINDS[k].name}</b><div style={{ color: '#CFC3A0', maxWidth: 140 }}>{KINDS[k].how}</div></div>)}
                </div>
                {best && <div style={{ fontSize: 13, color: GOLD, marginBottom: 10 }}>これまでの最高 ・ {best.floor > FLOORS ? '塔を登りきった' : `${best.floor}階`} ・ 1手の最高 {fmt(best.score)}</div>}
                {opened > 0 && <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                    {ASC.slice(0, opened + 1).map((a, i) => <button key={i} data-asc={i} onClick={() => setAscPick(i)} style={{ minHeight: 40, padding: '0 10px', borderRadius: 10, border: `2px solid ${ascPick === i ? GOLD : 'rgba(255,246,200,.2)'}`, background: ascPick === i ? 'rgba(246,200,95,.18)' : 'rgba(255,255,255,.04)', color: INK, fontWeight: 900, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>{a.name}</button>)}
                    <div style={{ width: '100%', fontSize: 12, color: '#CFC3A0' }}>{ASC[ascPick].name} ・ {ASC.slice(1, ascPick + 1).map(a => a.text.replace('さらに ', '')).join(' / ') || 'ふつう'}</div>
                </div>}
                <div style={{ display: 'grid', gap: 10, maxWidth: 320, margin: '0 auto' }}>
                    {save && <button data-run-cont onClick={() => start(false)} style={btn(true, GOLD)}>続きから({save.floor + 1}階 ・ {STAGE_NAME[save.stage]})</button>}
                    <button data-run-new onClick={() => start(true)} style={btn(true, save ? '#E8D9A8' : GOLD)}>{save ? '最初から登る' : '登る'}</button>
                    <a href="/word-duel/quest" style={{ color: '#CFC3A0', fontSize: 13, padding: 10 }}>旅にもどる</a>
                </div>
            </div>
        );
    }

    /* ---------- 階の入口 ---------- */
    if (phase === 'gate') {
        const fb = save.bosses[save.floor % save.bosses.length];
        return wrap(
            <div>
                {top}
                <div style={{ textAlign: 'center', margin: '14px 0 10px' }}>
                    <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD }}>FLOOR {save.floor + 1} / {FLOORS}</div>
                    <h2 style={{ fontFamily: serif, fontSize: 28, margin: '2px 0' }}>{save.floor + 1}階</h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    {[0, 1, 2].map(st => {
                        const m = MONS.find(x => x.id === save.foes[save.floor * 3 + st]) || MONS[0];
                        const now = st === save.stage, done = st < save.stage;
                        return (
                            <div key={st} style={{ borderRadius: 14, padding: 8, textAlign: 'center', background: now ? 'rgba(246,200,95,.14)' : 'rgba(255,255,255,.04)', border: `2px solid ${now ? GOLD : 'rgba(255,246,200,.15)'}`, opacity: done ? .4 : 1 }}>
                                <div style={{ fontSize: 12, fontWeight: 900, color: st === 2 ? '#F87171' : GOLD }}>{STAGE_NAME[st]}</div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={monArt(m)} alt="" style={{ width: '100%', aspectRatio: '1', objectFit: 'contain', filter: done ? 'grayscale(1)' : 'none' }} />
                                <div style={{ fontSize: 12, fontWeight: 800 }}>{m.name}</div>
                                <div style={{ fontSize: 11, color: '#CFC3A0' }}>体力 {fmt(targetOf(save.floor, st, save.asc || 0))}</div>
                                <div style={{ fontSize: 11, color: '#FDE68A' }}>報酬 金 {prizeOf(st)}</div>
                                {st < 2 && !done && <div style={{ fontSize: 10.5, color: '#C4B5FD', marginTop: 2 }}>飛ばすと {TAGS[save.tags[save.floor * 2 + st]].name}</div>}
                                {done && <div style={{ fontSize: 11, fontWeight: 900 }}>倒した</div>}
                            </div>
                        );
                    })}
                </div>
                <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 12, background: 'rgba(248,113,113,.12)', border: '1px solid rgba(248,113,113,.4)', fontSize: 13 }}>
                    <b style={{ color: '#FCA5A5' }}>大将の掟 ・ {BOSSES[fb].name}</b> ・ {BOSSES[fb].text}
                </div>
                <div style={{ marginTop: 12 }}>{charmRow(false)}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button onClick={() => setDeckView('see')} style={{ ...btn(true, '#E8D9A8'), flex: 1, fontSize: 14 }}>山札 {save.deck.length}枚</button>
                    <button onClick={() => setTable(true)} style={{ ...btn(true, '#E8D9A8'), flex: 1, fontSize: 14 }}>役の表</button>
                </div>
                <button data-run-fight onClick={beginFight} style={{ ...btn(true, GOLD), width: '100%', marginTop: 10, minHeight: 56, fontSize: 18 }}>{STAGE_NAME[save.stage]}に挑む</button>
                {save.stage < 2 && <button data-run-skip onClick={skipFight} style={{ ...btn(true, '#C4B5FD'), width: '100%', marginTop: 8, fontSize: 14, lineHeight: 1.35 }}>飛ばして {TAGS[save.tags[save.floor * 2 + save.stage]].name} をもらう<br /><span style={{ fontSize: 11, fontWeight: 700 }}>{TAGS[save.tags[save.floor * 2 + save.stage]].text}(報酬の金は無し)</span></button>}
                {tip && !save.owned.some(o => o.id === tip) && <div style={{ ...glass, marginTop: 8, padding: '8px 10px', fontSize: 13, textAlign: 'center', color: '#C4B5FD' }}>{tip}</div>}
                {deckView && <DeckSheet />}
            </div>
        );
    }

    /* ---------- 報酬 ---------- */
    if (phase === 'won' && pay) {
        return wrap(
            <div style={{ textAlign: 'center', paddingTop: 18 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={monArt(foe)} alt="" className="r-defeat" style={{ display: 'block', margin: '0 auto', width: 150, height: 150, objectFit: 'contain', filter: 'grayscale(.6) drop-shadow(0 8px 16px rgba(0,0,0,.7))' }} />
                <div style={{ fontSize: 12, letterSpacing: 6, color: GOLD, fontWeight: 900 }}>DEFEATED</div>
                <h2 className="r-total" style={{ fontFamily: serif, fontSize: 30, margin: '4px 0 14px', textShadow: `0 0 18px ${GOLD}, 0 2px 0 #000` }}>{foe.name}を倒した</h2>
                <div style={{ ...glass, maxWidth: 330, margin: '0 auto', textAlign: 'left', padding: '12px 16px', fontSize: 15, lineHeight: 2.1 }}>
                    <div className="r-pay" style={{ animationDelay: '.1s', display: 'flex' }}>{STAGE_NAME[save.stage]}の報酬<span style={{ marginLeft: 'auto' }}>{coin(pay.prize)}</span></div>
                    <div className="r-pay" style={{ animationDelay: '.35s', display: 'flex' }}>残った手 {pay.left}<span style={{ marginLeft: 'auto' }}>{coin(pay.left)}</span></div>
                    <div className="r-pay" style={{ animationDelay: '.6s', display: 'flex' }}>利子(金5ごとに1)<span style={{ marginLeft: 'auto' }}>{coin(pay.interest)}</span></div>
                    <div className="r-pay" style={{ animationDelay: '.85s', display: 'flex', borderTop: '1px solid rgba(246,200,95,.35)', fontWeight: 900, fontSize: 18 }}>合計<span style={{ marginLeft: 'auto', fontSize: 22 }}>{coin(pay.total)}</span></div>
                </div>
                <div aria-hidden style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
                    {Array.from({ length: 18 }).map((_, k) => <span key={k} className="r-coin" style={{ left: `${(k * 37) % 100}%`, animationDelay: `${(k % 6) * .12}s`, animationDuration: `${1.1 + (k % 4) * .2}s` }} />)}
                </div>
                {spoils && spoils.length > 0 && (
                    <div data-run-spoils style={{ marginTop: 14 }}>
                        <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 900, color: GOLD }}>大将の戦利品 ・ 2枚まで山札へ</div>
                        <div style={{ fontSize: 12, color: '#CFC3A0', margin: '2px 0 8px' }}>{ADD_BAND[save.floor]}点帯の単語。取らなければ、山札は薄いまま</div>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                            {spoils.map(w => { const on = spoilSel.includes(w.i); return (
                                <button key={w.i} data-spoil={w.i} data-on={on ? '1' : undefined} onClick={() => setSpoilSel(p => (on ? p.filter(x => x !== w.i) : p.length >= 2 ? [p[1], w.i] : [...p, w.i]))} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', transform: on ? 'translateY(-10px)' : 'none', transition: 'transform .15s', filter: on ? `drop-shadow(0 0 10px ${GOLD})` : 'brightness(.8)' }}>{cardView(w, on, 62)}</button>
                            ); })}
                        </div>
                    </div>
                )}
                <button data-run-shop onClick={toShop} data-pick={spoils ? spoilSel.length : undefined} style={{ ...btn(true, GOLD), width: '100%', maxWidth: 320, marginTop: 18, minHeight: 56 }}>{save.stage === 2 && save.floor + 1 >= FLOORS ? '塔の上へ' : '店へ'}</button>
            </div>
        );
    }

    /* ---------- 塔の出来事 ---------- */
    if (phase === 'event' && ev) {
        const E = EVENTS[ev];
        const aOff = (ev === 'bell' && (save.money < 5 || save.owned.length >= MAX_CHARMS)) || ((ev === 'boat' || ev === 'blank') && save.deck.length <= 20) || (ev === 'mirror' && !save.deck.some(w => w.s)) || (ev === 'tide' && save.money < 1);
        return wrap(
            <div data-run-event={ev} style={{ paddingTop: 30, maxWidth: 420, margin: '0 auto' }}>
                <div style={{ fontSize: 12, letterSpacing: 6, color: GOLD, fontWeight: 900, textAlign: 'center' }}>{save.floor + 1}階 ・ 書庫の踊り場</div>
                <h2 className="r-total" style={{ display: 'block', fontFamily: serif, fontSize: 30, margin: '6px 0 14px', textAlign: 'center', textShadow: `0 0 18px ${GOLD}, 0 2px 0 #000` }}>{E.title}</h2>
                <div style={{ ...glass, padding: '16px 18px', fontFamily: serif, fontSize: 16, lineHeight: 1.9 }}>{E.text}</div>
                <button data-ev-a disabled={aOff} onClick={() => evChoose(true)} style={{ ...btn(!aOff, GOLD), width: '100%', marginTop: 16, minHeight: 58 }}>{E.a}</button>
                <button data-ev-b onClick={() => evChoose(false)} style={{ ...btn(true, 'rgba(255,255,255,.08)'), width: '100%', marginTop: 10, minHeight: 52, color: INK }}>{E.b}</button>
                {aOff && <div style={{ fontSize: 12, color: '#CFC3A0', marginTop: 8, textAlign: 'center' }}>{ev === 'bell' ? (save.money < 5 ? '金が足りない' : `お守りは ${MAX_CHARMS}つまで`) : '山札は20枚より減らせない'}</div>}
                {deckView && <DeckSheet />}
            </div>
        );
    }

    /* ---------- 店 ---------- */
    if (phase === 'shop' && save.shop) {
        return wrap(
            <div>
                {top}
                <div style={{ textAlign: 'center', margin: '10px 0' }}>
                    <h2 style={{ fontFamily: serif, fontSize: 26, margin: 0, letterSpacing: 4 }}>店</h2>
                    <div style={{ fontSize: 12, color: '#CFC3A0' }}>お守りは {MAX_CHARMS}つまで。持っているお守りを押すと売れる</div>
                </div>
                {charmRow(true)}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
                    {save.shop.map((o, k) => {
                        const can = !o.sold && save.money >= o.price;
                        const d = o.t === 'charm' ? charmOf(o.id) : null;
                        if (o.t === 'stamp') {
                            const st = STAMPS[o.stamp];
                            return (
                                <button key={k} data-offer={k} onClick={() => buy(k)} disabled={o.sold} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', minHeight: 132, borderRadius: 16, padding: 10, boxShadow: '0 8px 20px rgba(0,0,0,.5)', cursor: o.sold ? 'default' : 'pointer', fontFamily: 'inherit', color: INK, opacity: o.sold ? .35 : 1, border: `2px solid ${st.color}`, background: 'linear-gradient(180deg, rgba(30,22,44,.88), rgba(14,10,22,.94))' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={icon('st-' + o.stamp)} alt='' className='r-float' style={{ width: 84, height: 84, display: 'block', margin: '0 auto 4px', borderRadius: '50%', clipPath: 'circle(44%)', transform: 'scale(1.15)', filter: `drop-shadow(0 0 12px ${st.color})` }} />
                                    <div style={{ fontSize: 10, fontWeight: 900, color: st.color }}>札の印</div>
                                    <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 900, margin: '2px 0' }}>{st.name}</div>
                                    <div style={{ fontSize: 12, color: '#E8D9A8', lineHeight: 1.4 }}>山札の札 1枚に押す。{st.text}</div>
                                    <div style={{ marginTop: 6, fontWeight: 900, color: !o.sold && save.money >= o.price ? '#FDE68A' : '#9A8F72' }}>{o.sold ? '押した' : `金 ${o.price}`}</div>
                                </button>
                            );
                        }
                        return (
                            <button key={k} data-offer={k} onClick={() => buy(k)} disabled={o.sold} style={{ textAlign: 'center', minHeight: 132, borderRadius: 16, padding: 10, backdropFilter: 'blur(4px)', boxShadow: '0 8px 20px rgba(0,0,0,.5)', cursor: o.sold ? 'default' : 'pointer', fontFamily: 'inherit', color: INK, opacity: o.sold ? .35 : 1, border: `2px solid ${d ? (d.tier === 3 ? '#E879F9' : d.tier === 2 ? '#60A5FA' : GOLD) : '#34D399'}`, background: d ? 'linear-gradient(180deg, rgba(42,31,12,.86), rgba(20,14,5,.92))' : 'linear-gradient(180deg, rgba(15,42,32,.86), rgba(7,20,15,.92))' }}>
                                {d ? <img src={icon(d.id)} alt='' className='r-float' style={{ width: 84, height: 84, display: 'block', margin: '0 auto 4px', borderRadius: '50%', clipPath: 'circle(44%)', transform: 'scale(1.15)', filter: `drop-shadow(0 0 12px ${d.tier === 3 ? '#E879F9' : d.tier === 2 ? '#60A5FA' : GOLD})` }} /> : <img src={T + 'c/scroll.webp'} alt='' className='r-float' style={{ width: 84, height: 84, display: 'block', margin: '0 auto 4px', borderRadius: '50%', clipPath: 'circle(44%)', transform: 'scale(1.15)', filter: 'drop-shadow(0 0 12px #34D399)' }} />}
                                <div style={{ fontSize: 10, fontWeight: 900, color: d ? GOLD : '#34D399' }}>{d ? 'お守り' : '役の巻物'}</div>
                                {d ? <div style={{ fontFamily: serif, fontSize: 17, fontWeight: 900, margin: '2px 0' }}>{d.name}</div> : (() => {
                                    // 12/10 長い役名(ストレートフラッシュ)が2行に割れていた。名前は1行、長さで字を詰める。Lv は名前の下の札に
                                    const kd = KINDS[o.t === 'scroll' ? o.kind : 'one'], len = Array.from(kd.name).length, lvNow = o.t === 'scroll' ? save.lv[o.kind] : 1;
                                    return <>
                                        <div style={{ fontFamily: serif, fontSize: len >= 9 ? 13 : len >= 7 ? 15 : 17, fontWeight: 900, margin: '2px 0', whiteSpace: 'nowrap', letterSpacing: len >= 9 ? -.5 : 0 }}>{kd.name}</div>
                                        <div style={{ display: 'inline-block', margin: '0 0 4px', padding: '1px 9px', borderRadius: 99, fontSize: 11, fontWeight: 900, color: '#062016', background: 'linear-gradient(180deg, #6EE7B7, #10B981)' }}>Lv {lvNow} → {lvNow + 1}</div>
                                        <div style={{ fontSize: 11, color: '#C9BB94', lineHeight: 1.35 }}>{kd.how}</div>
                                        <div style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 4, fontSize: 11.5, fontWeight: 900 }}>
                                            <span style={{ padding: '1px 7px', borderRadius: 6, border: '1px solid #7CC4FF', color: '#BFE3FF' }}>札の力 +{kd.up[0]}</span>
                                            <span style={{ padding: '1px 7px', borderRadius: 6, border: '1px solid #FF8A6B', color: '#FFC9B8' }}>倍率 +{kd.up[1]}</span>
                                        </div>
                                    </>;
                                })()}
                                {d && <div style={{ fontSize: 12, color: '#E8D9A8', lineHeight: 1.4 }}>{d.text}</div>}
                                <div style={{ marginTop: 'auto', paddingTop: 6, fontWeight: 900, color: can ? '#FDE68A' : '#9A8F72' }}>{o.sold ? '買った' : `金 ${o.price}`}</div>
                            </button>
                        );
                    })}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 10 }}>
                    <button onClick={reroll} style={{ ...btn(save.money >= 2 + save.rerolls, '#E8D9A8'), fontSize: 13, padding: '0 6px' }}>入れ替え<br />金 {2 + save.rerolls}</button>
                    <button onClick={openPack} style={{ ...btn(save.money >= 3, '#86EFAC'), fontSize: 13, padding: '0 6px' }}>単語の包み<br />金 3</button>
                    <button onClick={() => save.money >= 2 && save.deck.length > 20 && setDeckView('cut')} style={{ ...btn(save.money >= 2 && save.deck.length > 20, '#FCA5A5'), fontSize: 13, padding: '0 6px' }}>1枚抜く<br />金 2</button>
                </div>
                <div style={{ fontSize: 11, color: '#9A8F72', marginTop: 6, lineHeight: 1.6 }}>単語の包み = 同じ品詞の3枚から1枚を山札に足す。1枚抜く = 要らない札を山札から外す(品詞をそろえると役が出やすい)。</div>
                <button data-run-next onClick={nextFight} style={{ ...btn(true, GOLD), width: '100%', marginTop: 12, minHeight: 56, fontSize: 18 }}>次の戦いへ</button>
                {deckView && <DeckSheet />}
                {pack && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.8)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
                        <div style={{ width: '100%', maxWidth: 420, textAlign: 'center' }}>
                            <div style={{ fontFamily: serif, fontSize: 20, marginBottom: 10 }}>1枚えらんで山札へ</div>
                            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                                {pack.map(w => <button key={w.i} onClick={() => takePack(w)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', width: 110 }}>{cardView(w, false, 100)}<div style={{ fontSize: 12, color: '#E8D9A8', marginTop: 4 }}>{w.j}</div></button>)}
                            </div>
                            <button onClick={() => takePack(null)} style={{ ...btn(true, '#E8D9A8'), marginTop: 14 }}>どれも要らない</button>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    /* ---------- 終わり ---------- */
    if (phase === 'over' || phase === 'clear') {
        const miss = save.missed.map(i => all.find(w => w.i === i)).filter(Boolean) as W[];
        return wrap(
            <div style={{ textAlign: 'center', paddingTop: 24 }}>
                <div style={{ fontSize: 12, letterSpacing: 4, color: phase === 'clear' ? GOLD : '#F87171' }}>{phase === 'clear' ? 'TOWER CLEARED' : 'RUN OVER'}</div>
                <h2 style={{ fontFamily: serif, fontSize: 32, margin: '4px 0' }}>{phase === 'clear' ? '塔を登りきった' : `${save.floor + 1}階で力尽きた`}</h2>
                <div style={{ fontSize: 14, color: '#E8D9A8' }}>当てた単語 {save.right} ・ 1手の最高 {fmt(save.best)}{save.bestKind ? `(${KINDS[save.bestKind].name})` : ''}</div>
                {miss.length > 0 && (
                    <div style={{ textAlign: 'left', margin: '16px auto 0', maxWidth: 420, background: 'rgba(255,255,255,.05)', borderRadius: 14, padding: 12 }}>
                        <div style={{ fontWeight: 900, color: '#FCA5A5', marginBottom: 6 }}>外した単語 {miss.length}語(単語帳の復習に入った)</div>
                        {miss.map(w => <div key={w.i} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,246,200,.1)' }}><b style={{ fontFamily: serif, fontSize: 16 }}>{w.w}</b> <span style={{ color: '#E8D9A8' }}>{w.j}</span>{w.l && <div style={{ fontSize: 12, color: '#9A8F72' }}>{w.l}</div>}</div>)}
                    </div>
                )}
                <div style={{ display: 'grid', gap: 10, maxWidth: 320, margin: '18px auto 0' }}>
                    <button data-run-again onClick={() => { setSave(null); start(true); }} style={btn(true, GOLD)}>もう一度登る</button>
                    <a href="/word-duel/quest" style={{ color: '#CFC3A0', fontSize: 13, padding: 10 }}>旅にもどる</a>
                </div>
            </div>
        );
    }

    /* ---------- 戦い ---------- */
    const showC = count ? count.steps[Math.max(0, count.at - 1)] : null;
    const runTot = showC ? showC.c * showC.m : 0;
    const fire = count && !count.zero && runTot > 0 && runTot >= target - dmg ? Math.min(3, runTot / Math.max(1, target - dmg)) : 0;
    const el = TYPES[foe.type];
    const qc = quiz ? quiz.cards[quiz.at] : null;
    const n = sorted.length, cw = n > 8 ? 68 : 80;
    const hp = left / target;
    return wrap(
        <div>
            {top}
            {/* 舞台: 敵 */}
            <div style={{ position: 'relative', height: 'min(27vh, 230px)', minHeight: 180, marginTop: 6, borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(246,200,95,.5)', boxShadow: '0 10px 30px rgba(0,0,0,.6)', backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center 74%' }}>
                <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.25), transparent 35%, transparent 75%, rgba(0,0,0,.45))' }} />
                <div ref={hpRef} style={{ ...glass, position: 'absolute', left: '50%', top: 8, transform: 'translateX(-50%)', width: 'min(80%, 330px)', padding: '4px 12px 6px', zIndex: 2, borderColor: boss ? 'rgba(248,113,113,.7)' : 'rgba(246,200,95,.45)' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <b style={{ fontFamily: serif, fontSize: 16 }}>{foe.name}</b>
                        <span style={{ fontSize: 11, fontWeight: 800, color: el?.color }}>{el?.ja}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 900, fontFamily: '"Arial Black", Arial, sans-serif' }}>{fmt(left)}<span style={{ color: '#9A8F72' }}> / {fmt(target)}</span></span>
                    </div>
                    <div style={{ height: 9, borderRadius: 99, background: 'rgba(0,0,0,.6)', overflow: 'hidden', marginTop: 3, border: '1px solid rgba(255,255,255,.18)' }}>
                        <div style={{ width: `${hp * 100}%`, height: '100%', background: hp > .5 ? 'linear-gradient(90deg,#16A34A,#4ADE80)' : hp > .2 ? 'linear-gradient(90deg,#CA8A04,#FACC15)' : 'linear-gradient(90deg,#B91C1C,#F87171)', transition: 'width .7s cubic-bezier(.2,.8,.2,1)', boxShadow: 'inset 0 -3px 0 rgba(0,0,0,.25)' }} />
                    </div>
                </div>
                {boss && <div data-run-bossrule style={{ position: 'absolute', left: 8, right: 8, bottom: 6, zIndex: 2, textAlign: 'center', fontSize: 11, fontWeight: 800, color: '#FECACA', textShadow: '0 1px 2px #000, 0 0 6px #000' }}>{BOSSES[boss].name} ・ {BOSSES[boss].text}</div>}
                <div aria-hidden style={{ position: 'absolute', left: '50%', bottom: 8, width: 190, height: 34, marginLeft: -95, borderRadius: '50%', background: `radial-gradient(ellipse, ${el?.color || '#000'}66, rgba(0,0,0,.55) 45%, transparent 70%)` }} />
                <div aria-hidden className="r-aura" style={{ position: 'absolute', left: '50%', bottom: 20, width: 240, height: 240, marginLeft: -120, borderRadius: '50%', background: `radial-gradient(circle, ${el?.color || '#fff'}44, transparent 65%)` }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={foe.id + dealt} src={monArt(foe)} alt="" className={dmg >= target ? 'r-die' : 'r-foe'} style={{ position: 'absolute', left: 0, width: '100%', top: 54, height: `calc(100% - ${boss ? 76 : 62}px)`, objectFit: 'contain', zIndex: 1, filter: `drop-shadow(0 10px 18px rgba(0,0,0,.7)) drop-shadow(0 0 14px ${el?.color || '#000'}77)` }} />
                {save.owned.length > 0 && <div style={{ position: 'absolute', left: 8, bottom: 8, display: 'flex', flexDirection: 'column', gap: 6, zIndex: 2 }}>{save.owned.map(o => medal(o.id, o.n, 44))}</div>}
                <div style={{ position: 'absolute', right: 8, bottom: 8, display: 'grid', gap: 6, zIndex: 2, textAlign: 'center' }}>
                    <div style={{ ...glass, padding: '4px 10px', borderRadius: 12 }}><div style={{ fontSize: 10, color: '#BFD9FF' }}>手</div><b style={{ fontSize: 22, color: CHIP, fontFamily: '"Arial Black", Arial, sans-serif' }}>{hands}</b></div>
                    <div style={{ ...glass, padding: '4px 10px', borderRadius: 12 }}><div style={{ fontSize: 10, color: '#FFC9C0' }}>捨て</div><b style={{ fontSize: 22, color: MULT, fontFamily: '"Arial Black", Arial, sans-serif' }}>{discs}</b></div>
                </div>
            </div>
            {tipBox(false)}
            {/* 点の箱。数えている途中で倒せる点に届いたら炎が点く(超えた分だけ大きく) */}
            <div data-run-score style={{ ...glass, marginTop: 6, padding: '6px 10px 6px', textAlign: 'center', position: 'relative', overflow: 'visible', ...(fire > 0 ? { border: '1px solid #FB923C', boxShadow: `0 0 ${14 + fire * 10}px #F97316` } : {}) }}>
                {fire > 0 && <div aria-hidden data-run-fire={fire.toFixed(1)} className="r-fire" style={{ position: 'absolute', left: '8%', right: '8%', bottom: '38%', height: 34 + fire * 30, pointerEvents: 'none', zIndex: 0 }} />}
                <div style={{ fontSize: 15, fontWeight: 900, minHeight: 22, fontFamily: serif, letterSpacing: 1 }}>
                    {count ? <><span key={count.kind} className="r-total">{KINDS[count.kind].name}</span> <span style={{ color: GOLD, fontSize: 12 }}>Lv{save.lv[count.kind]}</span>{count.zero && <span style={{ color: '#FCA5A5', fontSize: 12 }}> ・ 最初の1手は数えない</span>}</>
                        : pre ? <><span key={pre.kind} className="r-total" style={{ color: pre.kind === 'one' ? INK : GOLD }}>{KINDS[pre.kind].name}</span> <span style={{ color: GOLD, fontSize: 12 }}>Lv{save.lv[pre.kind]}</span> <span style={{ fontSize: 11, color: '#CFC3A0', fontFamily: 'inherit' }}>{KINDS[pre.kind].how}</span></>
                            : <span style={{ color: '#CFC3A0', fontSize: 13, fontFamily: 'inherit' }}>札をえらぶ(最大 {maxPlay}枚)</span>}
                </div>
                {!count && pre && <div data-run-pre style={{ fontSize: 12, fontWeight: 900, color: (bet ? preTotal * 2 : preTotal) >= target - dmg ? '#86EFAC' : '#FDE68A', marginTop: 2 }}>全部当てれば {fmt(bet ? preTotal * 2 : preTotal)}{preTotal >= target - dmg ? ' ・ これで倒せる' : ` ・ あと ${fmt(Math.max(0, target - dmg))}`}</div>}
                {count && note && <div style={{ fontSize: 12, fontWeight: 900, color: '#FCA5A5', marginTop: 2 }}>{note}</div>}
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 6 }}>
                    {chipBox(showC ? showC.c : preBase ? preBase.c : 0, '#7CC4FF', '#1C6FD6', '札の力')}
                    <b style={{ fontSize: 26, color: GOLD, fontFamily: serif, textShadow: `0 0 10px ${GOLD}` }}>×</b>
                    {chipBox(showC ? showC.m : preBase ? preBase.m : 0, '#FF8A6B', '#C8261A', '倍率')}
                </div>
                {count && count.at >= count.steps.length && <div className="r-total r-roll" style={{ position: 'relative', zIndex: 1, fontSize: 34, color: GOLD, marginTop: 4, fontFamily: '"Arial Black", Arial, sans-serif', textShadow: `0 0 18px ${GOLD}, 0 3px 0 #6B4A0E` }}>{fmt(count.total)}</div>}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 4, fontSize: 11.5, fontWeight: 800, color: '#CFC3A0' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={T + 'back.webp'} alt='' style={{ width: 14, height: 21, borderRadius: 2 }} />山札 {pile.length}</span><span style={{ color: save.streak >= 5 ? GOLD : '#CFC3A0' }}>連続で当てた {save.streak}</span>
                </div>
            </div>
            {/* 手札: 2段 x 4枚。単語が切れないように重ねない */}
            <div key={dealt} style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.ceil(n / 2)}, ${cw}px)`, justifyContent: 'center', columnGap: 6, rowGap: 16, marginTop: 10 }}>
                {sorted.map((c, k) => {
                    const on = sel.includes(c.uid);
                    const dim = phase === 'count' && count && !count.ids.includes(c.uid + '');
                    const col = k % Math.ceil(n / 2), mid = (Math.ceil(n / 2) - 1) / 2;
                    return (
                        <button key={c.uid} data-card={c.uid} data-on={on ? '1' : undefined} onClick={() => toggle(c)} style={{ background: 'none', border: 'none', padding: 0, cursor: phase === 'play' ? 'pointer' : 'default', transform: `translateY(${on ? -16 : 0}px) rotate(${on ? 0 : (col - mid) * 2}deg)`, transition: 'transform .18s cubic-bezier(.2,.8,.2,1.3), opacity .2s', zIndex: on ? 2 : 1, opacity: dim ? .3 : 1 }}>
                            <div className="r-deal" style={{ animationDelay: `${k * 45}ms` }}>{cardView(c, on, cw)}</div>
                        </button>
                    );
                })}
            </div>
            {tip && !save.owned.some(o => o.id === tip) && <div onClick={() => setTip(null)} style={{ textAlign: 'center', fontSize: 13, color: '#FCA5A5', marginTop: 4 }}>{tip}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr .9fr 1.5fr', gap: 8, marginTop: 8 }}>
                <button data-run-discard onClick={discard} disabled={phase !== 'play' || !sel.length || discs <= 0} style={btn(phase === 'play' && !!sel.length && discs > 0, '#FF8A75')}>捨てる</button>
                <button data-run-bet onClick={() => setBet(v => !v)} disabled={phase !== 'play'} aria-pressed={bet} style={{ ...btn(phase === 'play', bet ? '#F97316' : 'rgba(255,255,255,.10)'), color: bet ? '#1A0B02' : '#FDE68A', border: bet ? '2px solid #FDE68A' : '1px dashed rgba(253,230,138,.6)', boxShadow: bet ? 'inset 0 1px 0 rgba(255,255,255,.6), 0 0 18px #F97316' : 'none', background: bet ? 'linear-gradient(180deg, #FDBA74, #EA580C)' : 'linear-gradient(180deg, rgba(249,115,22,.16), rgba(14,10,5,.94) 70%)', lineHeight: 1.15, padding: '0 6px' }}><span style={{ display: 'block', fontSize: 15 }}>{bet ? '賭けた' : '賭ける'}</span><span style={{ display: 'block', fontSize: 10, letterSpacing: 0, whiteSpace: 'nowrap', fontFamily: 'inherit' }}>全問 x2 / 外せば0</span></button>
                <button data-run-play onClick={play} disabled={phase !== 'play' || !sel.length} style={btn(phase === 'play' && !!sel.length, GOLD)}>出す{sel.length ? ` ${sel.length}枚` : ''}</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button onClick={() => setSortBy(sortBy === 'pos' ? 'len' : 'pos')} style={{ ...btn(true, '#E8D9A8'), flex: 1, minHeight: 38, fontSize: 13, letterSpacing: 0 }}>並び: {sortBy === 'pos' ? '品詞' : '文字数'}</button>
                <button onClick={() => setTable(true)} style={{ ...btn(true, '#E8D9A8'), flex: 1, minHeight: 38, fontSize: 13, letterSpacing: 0 }}>役の表</button>
            </div>
            {/* 意味を当てる */}
            {phase === 'quiz' && quiz && qc && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'radial-gradient(circle at 50% 35%, rgba(60,40,10,.82), rgba(6,4,2,.94) 70%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
                    <div style={{ width: '100%', maxWidth: 420, textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 6 }}>
                            {quiz.cards.map((c, k) => <i key={c.uid} style={{ width: 22, height: 6, borderRadius: 3, background: k < quiz.at ? (quiz.ok.has(c.uid + '') ? '#4ADE80' : '#F87171') : k === quiz.at ? GOLD : 'rgba(255,246,200,.2)' }} />)}
                        </div>
                        <div style={{ fontSize: 12, color: GOLD, letterSpacing: 2, fontWeight: 800 }}>意味を当てた札だけが力になる</div>
                        <div key={quiz.at} className="r-flip" style={{ margin: '12px auto', width: 150, filter: 'drop-shadow(0 0 30px rgba(246,200,95,.5))' }}>{cardView(qc, false, 150)}</div>
                        <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,.12)', overflow: 'hidden', margin: '0 auto 12px', maxWidth: 300 }}>
                            {quiz.picked === null && <div key={`${quiz.at}-t`} style={{ height: '100%', background: `linear-gradient(90deg, ${MULT}, ${GOLD})`, animation: `r-time ${limit}ms linear both` }} />}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            {quiz.choices.map(j => {
                                const done = quiz.picked !== null, right = j === qc.j, mine = j === quiz.picked;
                                return <button key={j} data-run-choice={process.env.NODE_ENV !== 'production' ? (right ? 'right' : 'wrong') : undefined} onClick={() => answer(j)} disabled={done} className={done && right ? 'r-total' : undefined} style={{ ...glass, minHeight: 66, borderRadius: 14, fontSize: 15, fontWeight: 800, fontFamily: 'inherit', cursor: done ? 'default' : 'pointer', color: '#fff', border: `2px solid ${done && right ? '#4ADE80' : done && mine ? '#F87171' : 'rgba(246,200,95,.45)'}`, background: done && right ? 'linear-gradient(180deg,#16A34A,#0E6B30)' : done && mine ? 'linear-gradient(180deg,#DC2626,#8A1515)' : glass.background, opacity: done && !right && !mine ? .4 : 1 }}>{j}</button>;
                            })}
                        </div>
                        {quiz.picked !== null && quiz.picked !== qc.j && <div style={{ marginTop: 10, fontSize: 14, color: '#FCA5A5', fontWeight: 800 }}>{qc.w} = {qc.j}{quiz.forgiven && quiz.ok.has(qc.uid + '') ? ' ・ 外し保険で数える' : ' ・ 力にならない'}</div>}
                        {quiz.picked !== null && quiz.picked === qc.j && <div className="r-total" style={{ marginTop: 10, fontSize: 22, fontWeight: 900, color: '#86EFAC', fontFamily: '"Arial Black", Arial, sans-serif' }}>+{chipsOf(qc)}{quiz.fast.has(qc.i) ? ' 早い' : ''}</div>}
                    </div>
                </div>
            )}
        </div>
    );

    function DeckSheet() {
        if (!save) return null;
        const cnt: Record<string, number> = {};
        save.deck.forEach(w => { cnt[w.p] = (cnt[w.p] || 0) + 1; });
        const order = ['動', '名', '形', '副', '句'];
        return (
            <div onClick={() => { setDeckView(null); setStampPick(null); }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.8)', zIndex: 55, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 560, maxHeight: '84vh', overflowY: 'auto', background: '#170F22', borderTop: `2px solid ${GOLD}`, borderRadius: '18px 18px 0 0', padding: 14, boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <b style={{ fontFamily: serif, fontSize: 18 }}>{deckView === 'cut' ? '抜く札をえらぶ(金 2)' : deckView === 'send' ? '舟に乗せる札をえらぶ' : deckView === 'stamp' && stampPick ? `${STAMPS[stampPick.stamp].name}を押す札をえらぶ` : `山札 ${save.deck.length}枚`}</b>
                        <button onClick={() => setDeckView(null)} style={{ marginLeft: 'auto', minHeight: 40, padding: '0 12px', borderRadius: 10, border: '1px solid rgba(255,246,200,.3)', background: 'none', color: INK, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>とじる</button>
                    </div>
                    {deckView === 'stamp' && stampPick && <div style={{ fontSize: 12, color: STAMPS[stampPick.stamp].color, fontWeight: 900, marginTop: 4 }}>{STAMPS[stampPick.stamp].text}(この挑戦の間ずっと)</div>}
                    <div style={{ display: 'flex', gap: 10, fontSize: 12, margin: '6px 0 10px', flexWrap: 'wrap' }}>
                        {order.filter(p => cnt[p]).map(p => <span key={p} style={{ color: POS_COLOR[p], fontWeight: 900 }}>{POS_NAME[p]} {cnt[p]}</span>)}
                    </div>
                    {order.map(p => (
                        <div key={p} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                            {save.deck.filter(w => w.p === p).map(w => (
                                <button key={w.i} data-deck-word={w.i} onClick={() => (deckView === 'cut' ? cut(w.i) : deckView === 'stamp' ? applyStamp(w.i) : deckView === 'send' ? sendCard(w.i) : undefined)} style={{ minHeight: 34, padding: '0 9px', borderRadius: 8, border: `1px solid ${POS_COLOR[p]}`, background: w.s ? `${STAMPS[w.s].color}33` : 'rgba(255,255,255,.04)', boxShadow: w.s ? `inset 0 0 0 2px ${STAMPS[w.s].color}` : 'none', color: INK, fontSize: 13, fontWeight: 700, cursor: deckView === 'cut' || deckView === 'stamp' ? 'pointer' : 'default', fontFamily: 'inherit' }}>{w.w}{w.s ? ` ・ ${STAMPS[w.s].name.replace('の印', '')}` : ''}</button>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        );
    }
}

const CSS = `
.r-fire { background: radial-gradient(ellipse at 50% 100%, rgba(255,240,180,.95) 0, rgba(251,146,60,.85) 30%, rgba(239,68,68,.55) 55%, transparent 72%); filter: blur(3px); transform-origin: 50% 100%; animation: r-fire .18s ease-in-out infinite alternate; mix-blend-mode: screen; }
@keyframes r-fire { from { transform: scaleY(1) scaleX(1); opacity: .85 } to { transform: scaleY(1.18) scaleX(.94); opacity: 1 } }
.r-roll { animation: r-roll .42s cubic-bezier(.34,1.56,.64,1) both; }
@keyframes r-roll { 0% { transform: translateY(18px) scale(.6); opacity: 0; filter: blur(4px) } 100% { transform: none; opacity: 1; filter: none } }
@keyframes r-deal { from { opacity: 0; transform: translateY(40px) rotate(-6deg) scale(.8); } to { opacity: 1; transform: none; } }
.r-deal { animation: r-deal .32s cubic-bezier(.2,.8,.2,1.2) both; }
@keyframes r-time { from { width: 100%; } to { width: 0%; } }
@keyframes r-flip { from { transform: rotateY(90deg) scale(.8); opacity: 0; } to { transform: none; opacity: 1; } }
.r-flip { animation: r-flip .28s cubic-bezier(.2,.8,.2,1.2) both; }
@keyframes r-total { 0% { transform: scale(.4); opacity: 0; } 60% { transform: scale(1.35); opacity: 1; } 100% { transform: scale(1); } }
.r-total { display: inline-block; animation: r-total .45s cubic-bezier(.2,.8,.2,1.2) both; }
@keyframes r-foe { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
.r-foe { animation: r-foe 2.4s ease-in-out infinite; }
@keyframes r-die { to { transform: scale(.2) rotate(30deg); opacity: 0; filter: brightness(3); } }
.r-die { animation: r-die .7s ease-in both; }
@keyframes r-aura { 0%, 100% { transform: scale(.92); opacity: .7; } 50% { transform: scale(1.08); opacity: 1; } }
@keyframes r-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }
.r-float { animation: r-float 2.2s ease-in-out infinite; }
.r-aura { animation: r-aura 2.6s ease-in-out infinite; }
@keyframes r-defeat { 0% { transform: scale(1.3); filter: brightness(3); } 100% { transform: scale(1); } }
.r-defeat { animation: r-defeat .6s ease-out both; }
@keyframes r-coin-f { 0% { transform: translateY(-40px) rotateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(105vh) rotateY(720deg); opacity: 1; } }
.r-coin { position: absolute; top: 0; width: 22px; height: 22px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFF6C8, #D4AF37 55%, #8A6A1C); box-shadow: 0 0 10px rgba(246,200,95,.7); animation: r-coin-f 1.3s ease-in both; }
@keyframes r-pay { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: none; } }
.r-pay { animation: r-pay .35s both; }
@media (prefers-reduced-motion: reduce) { .r-deal, .r-flip, .r-total, .r-foe, .r-pay { animation: none; } }
`;

