'use client';

import { track, countable } from '@/lib/duel-track';
import { FeedbackButton } from '../Feedback';
import { useEffect, useRef, useState } from 'react';
import type { CardSpec } from '@/lib/duel';
import { DuelCard, DuelToken, DuelLeader, DUEL_CSS, primeDuelArt } from '@/app/english/duel/DuelGame';
import { PackOpen } from '@/app/english/duel/DuelPack';

/**
 * WORD DUEL 最初の3戦の画面。札・場の駒・リーダー・パック開封は本編(DuelGame.tsx / DuelPack.tsx)の部品をそのまま使う。
 * 自前なのは、3戦の進み方と、意味を選ぶ板だけ。見た目を変えたいときは本編の部品を直す(ここに写しを作らない)。
 * 操作は「光っている札を押す → 意味を選ぶ」だけ。たたく相手は自動で決まる(相手の札が先、場が空なら本体)。
 * 説明は、必要になった瞬間に1行だけ出す。
 * 記録: 端末の中に duel:mvp:v1(どの段で何秒かかったか)。サーバーには段の名前だけ(mvp_*)。
 */
export type C = { id: string; word: string; ja: string; line: string; lineJa: string; band: number; choices: string[]; spec: CardSpec };
type Fixed = Record<'a' | 'b' | 'c' | 'e1' | 'e2' | 'e3' | 'boss1' | 'boss2' | 'helper', C>;
type Pop = { v: string; k: number };
type U = { uid: number; c: C; atk: number; hp: number; base: [number, number]; acted: boolean; anim?: string; pop?: Pop; helper?: boolean };
type H = { c: C; atk: number; hp: number };
type G = { n: number; mine: U[]; foes: U[]; hand: H[]; myHp: number; myMax: number; foeHp: number; foeMax: number; turn: number; busy: boolean; foeTurn: boolean; myPop?: Pop; foePop?: Pop; foeAnim?: string; myAnim?: string; helper: number; miss: number; t0: number; queue: H[]; okc: Record<string, number> };
/**
 * 端末に残す記録。3戦のあとの本編の芯(知らない言葉のデッキ → 当てて昇格 → 別の日に当てて卒業)もここ。
 *   w     = 言葉ごとの [当てた回数, 外した回数]
 *   deck  = いま回している、知らない言葉
 *   wait  = 昇格した言葉 [id, 昇格した日]。別の日にもう1回当てたら卒業(1回当てただけで外すと覚えが落ちる、という実験に合わせた)
 *   grad  = 卒業した言葉
 *   band  = 最初に外した言葉の点数帯(ここから言葉を足す)
 *   seen  = もう出した言葉
 */
type Save = { n: number; owned: string[]; log: [number, string][]; t0: number; w: Record<string, [number, number]>; deck: string[]; wait: [string, string][]; grad: string[]; band: number; seen: string[] };
type Sort = { c: C; order: string[]; pick?: string; shown: number; streak: number; band: number };
type Check = { list: C[]; i: number; order: string[]; pick?: string; got: number };
type Promo = { up: C[]; near: C[]; inc: C[] };

const KEY = 'duel:mvp:v1', SENT = 'duel:mvp:sent:v1';
const W = 390, HGT = 720;     // 縦長(スマホ)の舞台
const WW = 820, WH = 500;     // 横長(PC)の舞台: 左が盤面、右が案内と4択
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const BOARD = ['board-shrine', 'board-moon', 'board-volcano', 'board-ice', 'board-desert'];   // 縦長の絵がある舞台
const art = (id: string) => `/duel/art-s/card-${id}.webp`;
const wait = (ms: number) => new Promise<void>(r => window.setTimeout(r, ms));
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const DECK = 5;                                  // この入口で回すデッキの枚数(本編は20)
const PROG = 'duel:progress:v1:toeic-500';       // 本編の記録
const BANDS = [500, 600, 700, 800, 900];
/** きょうの日付。アドレスに ?tomorrow を付けると1日先(翌日の確かめを手元で見る用) */
const today = () => new Date(Date.now() + (/[?&]tomorrow(=|&|$)/.test(window.location.search) ? 864e5 : 0)).toLocaleDateString('sv');
const fresh = (): Save => ({ n: 1, owned: [], log: [], t0: Date.now(), w: {}, deck: [], wait: [], grad: [], band: 0, seen: [] });
const loadSave = (): Save => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s.n === 'number') return { ...fresh(), ...s }; } catch { /* 無ければ最初から */ } return fresh(); };

/** 段の名前を1つの端末から1回だけ送る。add は足す数(かかった秒など) */
function send(step: string, add = 1) {
    try {
        track('play', step);   // 1人ずつの足あと(管理画面 /word-duel/admin)
        if (!countable()) return;   // 手元・?me・作者の端末・機械のブラウザは数えない
        const sent: string[] = JSON.parse(localStorage.getItem(SENT) || '[]');
        if (sent.includes(step)) return;
        localStorage.setItem(SENT, JSON.stringify([...sent, step]));
        const body = JSON.stringify({ step, add: Math.max(1, Math.min(900, Math.round(add))) });
        if (navigator.sendBeacon) navigator.sendBeacon('/duel-count', new Blob([body], { type: 'application/json' }));
        else fetch('/duel-count', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => { /* 数えられなくても遊べる */ });
    } catch { /* 同上 */ }
}

const CSS = `
body > .particles-container, .particles-container { display: none !important; }
@keyframes mvp-pulse { 0%,100% { opacity: .35; transform: scale(1); } 50% { opacity: 1; transform: scale(1.06); } }
@keyframes mvp-up { 0%,100% { transform: translateY(0); } 45% { transform: translateY(-74px) scale(1.08); } }
@keyframes mvp-down { 0%,100% { transform: translateY(0); } 45% { transform: translateY(74px) scale(1.08); } }
@keyframes mvp-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(3px); } }
@keyframes mvp-die { to { opacity: 0; transform: scale(.6) rotate(14deg); } }
@keyframes mvp-in { from { opacity: 0; transform: translateY(-120px) scale(1.5); } to { opacity: 1; transform: none; } }
@keyframes mvp-pop { 0% { opacity: 0; transform: translateY(8px) scale(.6); } 20% { opacity: 1; transform: translateY(-6px) scale(1.25); } 100% { opacity: 0; transform: translateY(-46px) scale(1); } }
@keyframes mvp-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes mvp-sheet { from { transform: translateY(100%); } to { transform: none; } }
@keyframes mvp-flash { 0% { opacity: 0; } 15% { opacity: .9; } 100% { opacity: 0; } }
@keyframes mvp-banner { 0% { opacity: 0; transform: scaleX(.4); } 18% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; } }
@keyframes mvp-flip { 0% { transform: rotateY(90deg) scale(.8); } 100% { transform: none; } }
.mvp-btn { display: block; width: 100%; box-sizing: border-box; border: 2px solid rgba(212,175,55,.7); background: rgba(20,16,10,.92); color: #FFF8E2; font-weight: 800; font-size: 17px; border-radius: 12px; padding: 13px 12px; cursor: pointer; text-align: center; font-family: inherit; transition: transform .1s; }
.mvp-btn:active { transform: scale(.97); }
.mvp-cta { display: inline-block; border: 2px solid #FFF6C8; background: linear-gradient(180deg, #F6C85F, #B8941E); color: #2A1F08; font-weight: 900; font-size: 20px; letter-spacing: 2px; border-radius: 14px; padding: 15px 34px; text-decoration: none; box-shadow: 0 10px 30px rgba(0,0,0,.55); cursor: pointer; font-family: inherit; }
.mvp-cta:active { transform: scale(.97); }
.mvp-sub { display: inline-block; border: 2px solid rgba(212,175,55,.7); background: rgba(255,255,255,.06); color: #FFF6C8; font-weight: 800; font-size: 14px; border-radius: 12px; padding: 11px 16px; text-decoration: none; cursor: pointer; font-family: inherit; }
.mvp-mini { border: 1px solid rgba(255,246,200,.45); background: rgba(11,9,7,.6); color: #E8D9A8; font-size: 11px; font-weight: 700; border-radius: 999px; padding: 4px 10px; cursor: pointer; font-family: inherit; white-space: nowrap; flex: none; }
`;

/**
 * 札1枚。中身は本編の部品: 場に出ている札 = DuelToken(アーチ形の駒)、手札や見せる札 = DuelCard。
 * ここで足しているのは、動き(突進・ゆれ・消える)、ダメージの数字、駒の下の言葉だけ。
 */
function Card({ c, w, atk, hp, base, unit, hideJa, dim, glow, anim, pop, tag, onTap }: { c: C; w: number; atk?: number; hp?: number; base?: [number, number]; unit?: boolean; hideJa?: boolean; dim?: boolean; glow?: boolean; anim?: string; pop?: Pop; tag?: string; onTap?: () => void }) {
    const an = anim === 'up' ? 'mvp-up .46s ease-in-out' : anim === 'down' ? 'mvp-down .46s ease-in-out' : anim === 'hit' ? 'mvp-shake .3s' : anim === 'die' ? 'mvp-die .38s forwards' : anim === 'in' ? 'mvp-in .55s cubic-bezier(.2,1.3,.4,1)' : anim === 'flip' ? 'mvp-flip .45s ease-out' : undefined;
    // 3戦のあいだは、能力と呪文を使わない(数字は base = 出したときの値)
    const spec: CardSpec = { ...c.spec, ability: 'NONE', spell: undefined, atk: base?.[0] ?? atk ?? c.spec.atk, hp: base?.[1] ?? hp ?? c.spec.hp, ...(hideJa ? { ja: '' } : {}) };
    const z = anim === 'up' || anim === 'down' || anim === 'in' ? 5 : 1;
    if (!unit) return (
        <div onClick={onTap} data-card={c.id} style={{ position: 'relative', flex: 'none', cursor: onTap ? 'pointer' : 'default', animation: an, zIndex: z }}>
            <DuelCard spec={spec} w={w} noCost fx={glow ? 'playable' : dim ? 'dim' : undefined} />
        </div>
    );
    const th = Math.round(w * 1.24);
    return (
        <div onClick={onTap} data-card={c.id} style={{ position: 'relative', width: w, height: th + 34, flex: 'none', cursor: onTap ? 'pointer' : 'default', animation: an, zIndex: z }}>
            <DuelToken spec={spec} w={w} atk={atk ?? spec.atk} hp={hp ?? spec.hp} fx={glow ? 'ready' : dim ? 'spent' : undefined} />
            <div style={{ position: 'absolute', left: '50%', top: th + Math.round(w * 0.13), transform: 'translateX(-50%)', width: w * 1.4, textAlign: 'center', fontFamily: serif, fontStyle: 'italic', fontWeight: 800, fontSize: Math.max(10, Math.min(15, (w * 2.1) / c.word.length)), lineHeight: 1.1, color: '#fff', textShadow: '0 1px 2px #000, 0 0 6px rgba(0,0,0,.9)', whiteSpace: 'nowrap' }}>{c.word}</div>
            {tag && <div style={{ position: 'absolute', left: 0, right: 0, top: th * 0.4, textAlign: 'center', color: '#FFF8E2', fontSize: 11, fontWeight: 800, letterSpacing: 1, textShadow: '0 1px 4px #000' }}>{tag}</div>}
            {pop && <div key={pop.k} style={{ position: 'absolute', left: 0, right: 0, top: th * 0.26, textAlign: 'center', color: '#FF5A5A', fontWeight: 900, fontSize: 34, fontFamily: 'Arial Black, Arial, sans-serif', textShadow: '0 2px 0 #000, 0 0 12px rgba(0,0,0,.8)', animation: 'mvp-pop .9s forwards', pointerEvents: 'none', zIndex: 9 }}>{pop.v}</div>}
        </div>
    );
}

/** 本体(リーダー)。本編の DuelLeader(金の輪・体力の宝石・名札)に、ダメージの数字を重ねる */
function Leader({ side, name, hp, glow, anim, pop }: { side: 0 | 1; name: string; hp: number; glow?: boolean; anim?: string; pop?: Pop }) {
    return (
        <div style={{ position: 'relative', width: 52, height: 52, margin: '0 16px 12px 6px' }}>
            <DuelLeader side={side} hp={hp} size={52} hit={anim === 'hit'} target={!!glow} label={name} />
            {pop && <div key={pop.k} style={{ position: 'absolute', left: -20, right: -20, top: 4, textAlign: 'center', color: '#FF5A5A', fontWeight: 900, fontSize: 36, fontFamily: 'Arial Black, Arial, sans-serif', textShadow: '0 2px 0 #000', animation: 'mvp-pop .9s forwards', pointerEvents: 'none', zIndex: 9 }}>{pop.v}</div>}
        </div>
    );
}

export default function Play({ fixed: F, pool }: { fixed: Fixed; pool: C[] }) {
    primeDuelArt(['card-back', 'leader-you', 'leader-rival', ...Object.values(F).map(c => `card-${c.id}`), ...pool.map(c => `card-${c.id}`)]);
    const g = useRef<G>({ n: 1, mine: [], foes: [], hand: [], myHp: 0, myMax: 0, foeHp: 0, foeMax: 0, turn: 1, busy: false, foeTurn: false, helper: 0, miss: 0, t0: 0, queue: [], okc: {} });
    const [, bump] = useState(0);
    const re = () => bump(x => x + 1);
    const [view, setView] = useState<'title' | 'battle' | 'reward' | 'lost' | 'done' | 'log' | 'sort' | 'deck' | 'promo' | 'check'>('title');
    const [quiz, setQuiz] = useState<{ uid: number; order: string[] } | null>(null);
    const [ans, setAns] = useState<{ pick: string; ok: boolean } | null>(null);
    const [last, setLast] = useState<C | null>(null);
    const [banner, setBanner] = useState<{ t: string; k: number } | null>(null);
    const [reward, setReward] = useState<{ card: C | null; open: boolean; n: number }>({ card: null, open: false, n: 0 });
    const [flash, setFlash] = useState(0);
    const [scale, setScale] = useState(0);
    const [wide, setWide] = useState(false);
    const [tall, setTall] = useState(HGT);   // 舞台の高さ。縦に長い画面では下まで伸ばす
    const [sound, setSound] = useState(true);
    const [copied, setCopied] = useState(false);
    const [carried, setCarried] = useState(false);
    const [sort, setSort] = useState<Sort | null>(null);
    const [check, setCheck] = useState<Check | null>(null);
    const [promo, setPromo] = useState<Promo>({ up: [], near: [], inc: [] });
    const save = useRef<Save>(fresh());
    const alive = useRef(true);
    const uid = useRef(1);
    const soundRef = useRef(true);
    const all = useRef<Record<string, C>>({});

    const play = (src: string, vol = 0.6) => { if (!soundRef.current) return; try { const a = new Audio(src); a.volume = vol; a.play().catch(() => { /* 音が出せない端末 */ }); } catch { /* 同上 */ } };
    const sfx = (name: string, vol = 0.55) => play(`/duel/sfx/${name}.mp3`, vol);
    const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save.current)); } catch { /* 保存できなくても遊べる */ } };
    /** 端末の中の記録に1行足す(最初に開いてからの秒数つき) */
    const note = (s: string) => { const sv = save.current; sv.log.push([Math.round((Date.now() - sv.t0) / 100) / 10, s]); if (sv.log.length > 400) sv.log.shift(); persist(); };
    const say = (t: string) => setBanner({ t, k: Date.now() });
    const pop = (v: number): Pop => ({ v: String(v), k: Date.now() + Math.random() });
    const unit = (c: C, atk: number, hp: number): U => ({ uid: uid.current++, c, atk, hp, base: [atk, hp], acted: false });

    useEffect(() => {
        alive.current = true;
        for (const c of [...Object.values(F), ...pool]) all.current[c.id] = c;
        if (/[?&]reset(=|&|$)/.test(window.location.search)) { try { localStorage.removeItem(KEY); } catch { /* 消せなくても進める */ } }   // 次の人に渡すとき: アドレスに ?reset
        // 別のブラウザから持ってきた続き(アドレスの #s=…)。こちらの記録より進んでいれば、それを使う
        try {
            const m = window.location.hash.match(/s=([A-Za-z0-9_-]+)/);
            if (m) {
                const s = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')));
                const cur = loadSave();
                if (s && typeof s.n === 'number' && s.n >= cur.n) localStorage.setItem(KEY, JSON.stringify({ ...fresh(), ...s, log: cur.log, t0: cur.t0 }));
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        } catch { /* 読めないリンクは無視 */ }
        save.current = loadSave();
        // 別の日に戻ってきた: 昇格した言葉をもう1回たずねる。当てたら卒業
        const due = save.current.wait.filter(([id, d]) => d !== today() && all.current[id]).map(([id]) => all.current[id]);
        if (due.length) { send('mvp_back_d1'); setCheck({ list: due, i: 0, order: mix(due[0].choices), got: 0 }); setView('check'); }
        else if (save.current.n > 3) setView('done');
        send('mvp_open'); note('open');
        const fit = () => { const wd = window.innerWidth / window.innerHeight > 1.15; const sw = wd ? WW : W, sh = wd ? WH : HGT; const sc = Math.min(window.innerWidth / sw, window.innerHeight / sh); setWide(wd); setScale(sc); setTall(wd ? sh : Math.max(sh, Math.floor(window.innerHeight / sc))); };
        fit(); window.addEventListener('resize', fit);
        for (const s of [art(F.a.id), art(F.e1.id), '/duel/art-s/board-shrine-tall.webp', '/duel/art-s/leader-rival.webp', '/duel/art-s/leader-you.webp']) { const im = new Image(); im.src = s; }
        return () => { alive.current = false; window.removeEventListener('resize', fit); };
    }, []);   // eslint-disable-line react-hooks/exhaustive-deps

    const preload = (ids: string[]) => ids.forEach(id => { const im = new Image(); im.src = art(id); });
    const cardsOf = (ids: string[]) => ids.map(id => all.current[id]).filter(Boolean);
    const unseen = (band: number) => pool.filter(c => c.band === band && !save.current.seen.includes(c.id) && !save.current.deck.includes(c.id));
    /** まだ出していない言葉を1つ。その点数帯に無ければ近い帯から */
    const anyUnseen = (band: number) => { for (const b of [band, band + 100, band - 100, band + 200, band - 200, ...BANDS]) { const l = unseen(b); if (l.length) return l[0]; } return null; };
    /** デッキの空きを、次の言葉で埋める。入った言葉を返す */
    const refill = (): C[] => { const sv = save.current, inc: C[] = []; while (sv.deck.length < DECK) { const c = anyUnseen(sv.band || 500); if (!c) break; sv.deck.push(c.id); sv.seen.push(c.id); inc.push(c); } return inc; };
    /** 昇格と卒業の数だけ、自分の体力が増える */
    const bonus = () => Math.min(10, save.current.grad.length + save.current.wait.length);

    // ── 対戦の用意 ──
    const start = (n: number) => {
        const G = g.current;
        Object.assign(G, { n, mine: [], foes: [], hand: [], myHp: 0, myMax: 0, foeHp: 0, foeMax: 0, turn: 1, busy: false, foeTurn: false, helper: 0, miss: 0, t0: Date.now(), queue: [], okc: {}, myPop: undefined, foePop: undefined, foeAnim: undefined, myAnim: undefined });
        if (n === 1) { G.mine = [unit(F.a, 3, 4)]; G.foes = [unit(F.e1, 1, 3)]; preload([F.b.id]); }
        else if (n === 2) { G.hand = [{ c: F.a, atk: 3, hp: 4 }, { c: F.b, atk: 2, hp: 4 }]; G.foes = [unit(F.e1, 2, 3)]; G.foeHp = G.foeMax = 4; G.myHp = G.myMax = 10; G.queue = [{ c: F.e2, atk: 2, hp: 2 }, { c: F.e3, atk: 1, hp: 1 }]; preload([F.e2.id, F.e3.id, F.c.id]); }
        else if (n === 3) { G.hand = [{ c: F.a, atk: 3, hp: 4 }, { c: F.b, atk: 2, hp: 4 }, { c: F.c, atk: 2, hp: 3 }]; G.foes = [unit(F.boss1, 5, 9), unit(F.boss2, 4, 9)]; G.foeHp = G.foeMax = 20; G.myHp = G.myMax = 8; preload([F.helper.id]); }
        else {
            // 4戦目から: 手札は自分のデッキ(知らない言葉)。出したときに意味が1回見える
            const sv = save.current; refill(); persist();
            const mineC = mix(cardsOf(sv.deck)).slice(0, 3);
            G.hand = mineC.map((c, i) => ({ c, atk: i === 0 ? 3 : 2, hp: 4 }));
            const foesC = mix(pool.filter(c => !sv.deck.includes(c.id) && c.band <= (sv.band || 500))).slice(0, 6);
            G.foes = [unit(foesC[0], 2, 4)]; G.queue = foesC.slice(1).map(c => ({ c, atk: 2, hp: 3 }));
            G.foeHp = G.foeMax = 9; G.myHp = G.myMax = 10 + bonus(); preload(foesC.map(c => c.id));
        }
        setQuiz(null); setAns(null); setLast(null); setView('battle');
        note(`b${n} start`);
        if (n === 2 || n === 3) send(`mvp_b${n}_start`);
        if (n === 4) send('mvp_b4_start');
        say(n === 3 ? '強敵' : `${n}戦目`);
        sfx('turn', 0.4);
    };

    const win = async () => {
        const G = g.current, sv = save.current, n = G.n;
        const sec = Math.round((Date.now() - G.t0) / 1000);
        G.busy = true;
        note(`b${n} win ${sec}s miss${G.miss}`);
        if (n <= 3) { send(`mvp_b${n}_win`); send(`mvp_sec_b${n}`, sec); if (G.miss) send(`mvp_miss_b${n}`, G.miss); }
        else if (n === 4) send('mvp_b4_win');
        sv.n = Math.max(sv.n, n + 1);
        if (n > 3) {
            // この対戦で2回当てた言葉は昇格してデッキを出る。空いた所に次の言葉が入る
            const up = cardsOf(sv.deck.filter(id => (G.okc[id] || 0) >= 2));
            const near = cardsOf(sv.deck.filter(id => G.okc[id] === 1));
            sv.deck = sv.deck.filter(id => !up.some(c => c.id === id));
            for (const c of up) sv.wait.push([c.id, today()]);
            const inc = refill();
            persist(); if (up.length) send('mvp_promo');
            note(`promo ${up.map(c => c.word).join(',') || '-'} in ${inc.map(c => c.word).join(',') || '-'}`);
            say('勝ち'); sfx('win', 0.6);
            await wait(1100); if (!alive.current) return;
            setPromo({ up, near, inc }); setQuiz(null); setView('promo');
            return;
        }
        const got = n === 1 ? [F.a, F.b] : n === 2 ? [F.c] : [F.helper];
        for (const c of got) if (!sv.owned.includes(c.id)) sv.owned.push(c.id);
        persist();
        say('勝ち'); sfx('win', 0.6);
        await wait(1100); if (!alive.current) return;
        setReward({ card: got[got.length - 1] || null, open: n === 3, n });
        setQuiz(null); setView('reward');
    };
    const lose = async () => {
        note(`b${g.current.n} lose`); sfx('lose', 0.5); say('負け');
        await wait(1000); if (!alive.current) return;
        setView('lost');
    };

    // ── 殴る ──
    const hitUnit = async (t: U, d: number, side: 'foes' | 'mine') => {
        const G = g.current;
        t.hp = Math.max(0, t.hp - d); t.pop = pop(-d); t.anim = 'hit'; sfx('hit'); re();
        await wait(330);
        if (t.hp <= 0) { t.anim = 'die'; sfx('die', 0.5); re(); await wait(380); G[side] = G[side].filter(x => x !== t); }
        else t.anim = undefined;
        re();
    };
    const hitMe = async (d: number) => { const G = g.current; G.myHp = Math.max(0, G.myHp - d); G.myPop = pop(-d); G.myAnim = 'hit'; sfx('face', 0.6); re(); await wait(380); G.myAnim = undefined; re(); };

    const after = () => {
        const G = g.current;
        if ((G.foeMax === 0 && !G.foes.length) || (G.foeMax > 0 && G.foeHp <= 0)) { win(); return; }
        if (!G.hand.length && G.mine.every(u => u.acted)) foeTurn();
    };

    const strike = async (u: U) => {
        const G = g.current;
        G.busy = true; u.anim = 'up'; sfx('swing', 0.5); re();
        await wait(230); if (!alive.current) return;
        const t = G.foes[0];
        if (t) await hitUnit(t, u.atk, 'foes');
        else { G.foeHp = Math.max(0, G.foeHp - u.atk); G.foePop = pop(-u.atk); G.foeAnim = 'hit'; sfx('face', 0.7); re(); await wait(400); G.foeAnim = undefined; }
        u.anim = undefined; u.acted = true; G.busy = false; re();
        after();
    };

    /** 3戦目の助っ人: 相手の札を全部たおして、本体も0にする */
    const sweep = async (u: U) => {
        const G = g.current;
        G.busy = true; u.anim = 'up'; setFlash(Date.now()); sfx('strike', 0.7); re();
        await wait(320);
        for (const f of [...G.foes]) { f.hp = 0; f.pop = pop(-9); f.anim = 'die'; sfx('die', 0.5); re(); await wait(340); G.foes = G.foes.filter(x => x !== f); re(); }
        G.foePop = pop(-G.foeHp); G.foeHp = 0; G.foeAnim = 'hit'; setFlash(Date.now()); sfx('face', 0.8); re();
        await wait(700); if (!alive.current) return;
        u.anim = undefined; G.foeAnim = undefined; G.helper = 2; re();
        win();
    };

    const helperIn = async () => {
        const G = g.current;
        G.foes.forEach(f => { f.anim = undefined; });
        setFlash(Date.now()); sfx('ward', 0.7); say('まだ終わらない'); re();
        await wait(1200); if (!alive.current) return;
        const h = unit(F.helper, 9, 9); h.helper = true; h.anim = 'in';
        G.mine.forEach(u => { u.acted = true; });
        G.mine.push(h); G.helper = 1; G.foeTurn = false; G.busy = false; sfx('play', 0.7); re();
        send('mvp_b3_help'); note('b3 helper');
        await wait(600); h.anim = undefined; re();
    };

    // ── 相手の番 ──
    const foeTurn = async () => {
        const G = g.current;
        G.busy = true; G.foeTurn = true; say('相手の番'); re();
        await wait(850); if (!alive.current) return;
        const lunge = async (f: U, fn: () => Promise<void>) => { f.anim = 'down'; sfx('swing', 0.4); re(); await wait(230); await fn(); f.anim = undefined; re(); };
        if (G.n === 1) {
            const f = G.foes[0], m = G.mine[0];
            if (f && m) await lunge(f, () => hitUnit(m, f.atk, 'mine'));
            if (!G.mine.length) { lose(); return; }
        } else if (G.n === 3) {
            if (G.turn === 1) {
                const m = [...G.mine].sort((a, b) => b.atk - a.atk)[0];
                if (G.foes[0] && m) await lunge(G.foes[0], () => hitUnit(m, m.hp, 'mine'));
                const f2 = G.foes[1] || G.foes[0];
                if (f2) await lunge(f2, () => hitMe(4));
            } else {
                const f = G.foes[0];
                if (f) { f.anim = 'down'; sfx('swing', 0.5); re(); await wait(240); }
                helperIn(); return;
            }
        } else {
            for (const f of [...G.foes]) { await lunge(f, () => hitMe(f.atk)); if (G.myHp <= 0) { lose(); return; } }
            const cap = G.n === 2 ? 1 : 2;
            if (G.foes.length < cap) { const q = G.queue.shift() || (G.n === 2 ? { c: F.e3, atk: 1, hp: 1 } : null); if (q) { const nu = unit(q.c, q.atk, q.hp); nu.anim = 'in'; G.foes.push(nu); sfx('play', 0.5); re(); await wait(600); nu.anim = undefined; } }
        }
        if (!alive.current) return;
        if (!G.mine.length && !G.hand.length) { lose(); return; }
        G.mine.forEach(u => { u.acted = false; });
        G.turn++; G.foeTurn = false; G.busy = false; say('あなたの番'); sfx('turn', 0.35); re();
    };

    // ── 押す ──
    const playCard = (i: number) => {
        const G = g.current;
        if (G.busy || quiz) return;
        const h = G.hand[i]; if (!h) return;
        G.hand = G.hand.filter((_, j) => j !== i);
        const u = unit(h.c, h.atk, h.hp); u.anim = 'in'; G.mine.push(u);
        sfx('play', 0.6); note(`b${G.n} play ${h.c.word}`); re();
        if (G.n > 3) setLast(h.c);   // 知らない言葉は、答える前に意味を1回見せる
        window.setTimeout(() => { u.anim = undefined; re(); }, 560);
    };
    const tapUnit = (u: U) => {
        const G = g.current;
        if (G.busy || quiz || u.acted || view !== 'battle') return;
        setAns(null); setLast(null);
        setQuiz({ uid: u.uid, order: mix(u.c.choices) });
        sfx('select', 0.4);
        window.setTimeout(() => play(`/duel/voice/w-${u.c.id}.mp3?v=2`, 0.9), 200);
        note(`b${G.n} ask ${u.c.word}`);
    };
    const answer = async (x: string) => {
        const G = g.current;
        const u = G.mine.find(m => m.uid === quiz?.uid);
        if (!u || ans) return;
        const ok = x === u.c.ja;
        setAns({ pick: x, ok });
        note(`b${G.n} ${ok ? 'ok' : 'miss'} ${u.c.word}`);
        if (G.n <= 3) { const r = save.current.w[u.c.id] || [0, 0]; save.current.w[u.c.id] = ok ? [r[0] + 1, r[1]] : [r[0], r[1] + 1]; persist(); }
        else G.okc[u.c.id] = ok ? (G.okc[u.c.id] || 0) + 1 : -9;   // 外した対戦では昇格しない
        if (!ok) { G.miss++; sfx('hit', 0.5); return; }
        sfx('strike', 0.55);
        await wait(520); if (!alive.current) return;
        setQuiz(null); setAns(null); setLast(u.c);
        if (u.helper) sweep(u); else strike(u);
    };
    /** はずれたあとの「つぎへ」。助っ人だけは、当たるまでやり直せる */
    const afterMiss = () => {
        const G = g.current;
        const u = G.mine.find(m => m.uid === quiz?.uid);
        if (!u) { setQuiz(null); setAns(null); return; }
        if (u.helper) { setAns(null); setQuiz({ uid: u.uid, order: mix(u.c.choices) }); return; }
        setQuiz(null); setAns(null); setLast(u.c);
        u.acted = true; re();
        after();
    };

    // ── 3戦のあと: 知らない言葉でデッキを作る ──
    const sortNext = (band: number, shown: number, streak: number) => {
        const sv = save.current;
        const c = sv.deck.length >= DECK || shown >= 12 ? null : anyUnseen(band);
        if (!c) {
            if (!sv.band) sv.band = band;
            refill(); persist(); send('mvp_sort_done');
            note(`deck ${cardsOf(sv.deck).map(x => x.word).join(',')}`);
            setSort(null); setView('deck'); return;
        }
        preload([c.id]);
        setSort({ c, order: mix(c.choices), shown: shown + 1, streak, band });
        window.setTimeout(() => play(`/duel/voice/w-${c.id}.mp3?v=2`, 0.9), 250);
    };
    const beginSort = () => {
        const sv = save.current;
        if (!sv.deck.length && !sv.wait.length) {
            // 3戦で外した言葉はデッキへ。1回で当てた言葉は、もう昇格している
            for (const id of sv.owned) { const r = sv.w[id]; if (r && r[1] > 0) sv.deck.push(id); else if (r && r[0] > 0) sv.wait.push([id, today()]); }
        }
        note('sort'); setView('sort'); sortNext(500, 0, 0);
    };
    const sortStep = (s: Sort) => {
        const ok = s.pick === s.c.ja, streak = ok ? s.streak + 1 : 0, up = streak >= 2;   // 2枚つづけて当てたら、1つ上の点数帯へ
        sortNext(Math.min(900, s.band + (up ? 100 : 0)), s.shown, up ? 0 : streak);
    };
    const sortPick = (x: string) => {
        const sv = save.current, s = sort; if (!s || s.pick) return;
        const ok = x === s.c.ja;
        sv.seen.push(s.c.id);
        const r = sv.w[s.c.id] || [0, 0]; sv.w[s.c.id] = ok ? [r[0] + 1, r[1]] : [r[0], r[1] + 1];
        if (!ok) { sv.deck.push(s.c.id); if (!sv.band) sv.band = s.c.band; }
        persist(); note(`sort ${ok ? 'know' : 'new'} ${s.c.word}`); sfx(ok ? 'select' : 'play', 0.5);
        const picked = { ...s, pick: x };
        setSort(picked);
        if (ok) window.setTimeout(() => { if (alive.current) sortStep(picked); }, 650);
    };

    // ── 別の日: 昇格した言葉をもう1回。当てたら卒業、外したらデッキに戻る ──
    const checkPick = (x: string) => {
        const sv = save.current, k = check; if (!k || k.pick) return;
        const c = k.list[k.i], ok = x === c.ja;
        sv.wait = sv.wait.filter(([id]) => id !== c.id);
        if (ok) { sv.grad.push(c.id); sfx('win', 0.5); send('mvp_grad'); } else { sv.deck.unshift(c.id); sfx('hit', 0.5); }
        persist(); note(`check ${ok ? 'grad' : 'back'} ${c.word}`);
        setCheck({ ...k, pick: x, got: k.got + (ok ? 1 : 0) });
    };
    const checkNext = () => {
        const k = check; if (!k) return;
        if (k.i + 1 >= k.list.length) { setCheck(null); setView('done'); return; }
        const c = k.list[k.i + 1];
        setCheck({ ...k, i: k.i + 1, order: mix(c.choices), pick: undefined });
        window.setTimeout(() => play(`/duel/voice/w-${c.id}.mp3?v=2`, 0.9), 250);
    };

    /** 続きを別のブラウザへ持っていくリンク。X などのアプリの中で遊んだ記録は、ふだんのブラウザからは見えないので */
    const carry = async () => {
        const { n, owned: o, deck, wait: wt, grad, band, seen, w } = save.current;
        const s = btoa(JSON.stringify({ n, owned: o, deck, wait: wt, grad, band, seen, w })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        const url = `${window.location.origin}/word-duel/play?openExternalBrowser=1#s=${s}`;
        send('mvp_carry'); note('carry');
        try { await navigator.clipboard.writeText(url); setCarried(true); window.setTimeout(() => setCarried(false), 2600); } catch { window.prompt('このリンクを写す', url); }
    };
    /** 本編へ: デッキと卒業を本編の記録に書いてから行く。幕開けと練習は済んだ扱い */
    const toFull = () => {
        send('mvp_full'); note('full');
        try {
            const sv = save.current;
            const p = JSON.parse(localStorage.getItem(PROG) || 'null') || { words: {}, placed: false, start: 0, bosses: [], deck: [], bench: [], loot: [] };
            for (const id of sv.grad) { const o = p.words[id]; if (!o || !(o.ok || []).length) p.words[id] = { seen: (o?.seen || 0) + 1, ok: ['m0'], miss: o?.miss || 0 }; }
            const mine = [...sv.deck, ...sv.wait.map(([id]) => id)];
            p.deck = [...mine, ...(p.deck as string[]).filter(id => !mine.includes(id))].filter((id, i, a) => a.indexOf(id) === i && !sv.grad.includes(id)).slice(0, 20);
            if (!p.placed) { p.placed = true; p.start = Math.max(0, BANDS.indexOf(sv.band || 500)); }
            localStorage.setItem(PROG, JSON.stringify(p));
            localStorage.setItem('duel:demo:seen:v1', '1'); localStorage.setItem('duel:tutor:done:v1', '1');
        } catch { /* 書けなくても本編は開く */ }
        window.location.href = '/english/duel';
    };

    const more = () => { send(save.current.n >= 5 ? 'mvp_more2' : 'mvp_more'); note('more'); if (!save.current.deck.length) beginSort(); else start(Math.max(4, save.current.n)); };
    const share = async () => {
        send('mvp_share'); note('share');
        const url = 'https://www.toniolab.com/word-duel/play';
        try {
            if (navigator.share) await navigator.share({ title: 'WORD DUEL', text: '英単語の意味を当てると攻撃できるカードゲーム。3戦で5分。', url });
            else { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
        } catch { /* やめた */ }
    };
    const reset = () => { try { localStorage.removeItem(KEY); } catch { /* 消せなくても進める */ } save.current = fresh(); note('reset'); setQuiz(null); setView('title'); };
    const logText = () => save.current.log.map(([t, s], i, a) => `${String(t).padStart(6)}s  +${(t - (i ? a[i - 1][0] : 0)).toFixed(1).padStart(5)}  ${s}`).join('\n');

    // ── 描く ──
    const G = g.current;
    const myTurn = view === 'battle' && !G.busy && !G.foeTurn;
    const direct = myTurn && G.foeMax > 0 && !G.foes.length && G.foeHp > 0;
    const hint = view !== 'battle' || quiz ? '' : G.helper === 1 && !G.busy ? '助っ人が来た。押して答えれば、全部たおせる' : !myTurn ? '' : G.hand.length ? '手札を押して、場に出す' : direct ? '相手の場が空いた。本体を直接たたける' : '光っている札を押す';
    const qu = quiz ? G.mine.find(m => m.uid === quiz.uid) : null;
    const board = view === 'title' ? BOARD[0] : BOARD[(G.n - 1) % BOARD.length];
    const cw = 92;   // 場の駒の幅
    const sv = save.current;
    const rowCss: React.CSSProperties = { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', maxWidth: wide ? 640 : 350, padding: 4 };
    const mw = wide ? 50 : 58;   // 並べて見せる札の幅
    /** 言葉と4択。押した後は、正しい意味が緑、押した外れが赤 */
    const askBox = (c: C, order: string[], pick: string | undefined, on: (x: string) => void, dk: boolean) => (<>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10 }}>
            <div data-qword style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 30, fontWeight: 700, color: '#fff', lineHeight: 1.15 }}>{c.word}</div>
            <button className="mvp-mini" data-act="hear" onClick={() => play(`/duel/voice/w-${c.id}.mp3?v=2`, 0.9)}>聞く</button>
        </div>
        <div style={{ display: 'grid', gap: 7 }}>
            {order.map(x => {
                const right = pick && x === c.ja, wrong = pick && pick !== c.ja && x === pick;
                return <button key={x} className="mvp-btn" data-choice={x === c.ja ? 'ok' : 'ng'} onClick={() => on(x)} style={{ padding: '10px 12px', fontSize: 16, borderColor: right ? '#4ADE80' : wrong ? '#F87171' : undefined, background: right ? 'rgba(22,101,52,.9)' : wrong ? 'rgba(127,29,29,.9)' : undefined, opacity: pick && !right && !wrong ? 0.45 : 1 }}>{x}</button>;
            })}
            {dk && !pick && <button className="mvp-sub" data-choice="dk" onClick={() => on('?')}>知らない</button>}
        </div>
    </>);

    const sw = wide ? WW : W;
    const field: React.CSSProperties = wide ? { left: 165, width: 350 } : { left: 0, right: 0 };   // 札を並べる幅
    const overlay = (children: React.ReactNode, dark = 0.86, row = false) => (
        <div style={{ position: 'absolute', inset: 0, background: `rgba(11,9,7,${dark})`, display: 'flex', flexDirection: row ? 'row' : 'column', gap: row ? 44 : 0, alignItems: 'center', justifyContent: 'center', padding: 24, boxSizing: 'border-box', textAlign: 'center', zIndex: 30, animation: 'mvp-rise .35s ease-out' }}>{children}</div>
    );

    return (
        <div id="duel-mvp" style={{ position: 'fixed', inset: 0, background: '#0B0907', overflow: 'hidden', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Yu Gothic", system-ui, sans-serif', userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'manipulation' }}>
            <style>{DUEL_CSS}</style>
            <style>{CSS}</style>
            <div data-stage style={{ position: 'absolute', left: '50%', top: wide ? '50%' : 0, width: sw, height: tall, marginLeft: -sw / 2, marginTop: wide ? -(tall * (scale || 1)) / 2 : 0, transformOrigin: '50% 0', transform: `scale(${scale || 1})`, visibility: scale ? 'visible' : 'hidden', overflow: 'hidden', background: '#14100A' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/duel/art-s/${board}${wide ? '' : '-tall'}.webp`} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,9,7,.72), rgba(11,9,7,.25) 30%, rgba(11,9,7,.25) 62%, rgba(11,9,7,.82))' }} />

                {/* 相手 */}
                <div style={{ position: 'absolute', left: 14, top: 12, height: 64, display: 'flex', alignItems: 'center' }}>
                    {view !== 'title' && G.foeMax > 0
                        ? <Leader side={1} name={G.n === 3 ? '強敵' : '相手'} hp={G.foeHp} glow={direct} anim={G.foeAnim} pop={G.foePop} />
                        : view !== 'title' && <div style={{ fontFamily: serif, fontSize: 20, letterSpacing: 5, color: GOLD, fontWeight: 700 }}>WORD DUEL</div>}
                </div>
                <button className="mvp-mini" data-act="sound" style={{ position: 'absolute', right: 14, top: 30, zIndex: 31 }} onClick={() => { soundRef.current = !sound; setSound(!sound); }}>{sound ? '音 入' : '音 切'}</button>
                <div data-foes style={{ position: 'absolute', ...field, top: wide ? 16 : 96, height: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
                    {(view === 'title' ? [] : G.foes).map(u => <Card key={u.uid} unit c={u.c} w={cw} atk={u.atk} hp={u.hp} base={u.base} anim={u.anim} pop={u.pop} />)}
                </div>

                {/* まんなか: いまやること・さっきの言葉 */}
                <div data-side style={{ position: 'absolute', ...(wide ? { left: 532, right: 14, top: 64, bottom: 14 } : { left: 12, right: 12, top: 258, bottom: 330 }), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    {hint && <div data-hint key={hint} style={{ background: 'rgba(11,9,7,.88)', border: `1px solid ${GOLD}`, color: '#FFF6C8', fontWeight: 800, fontSize: 15, borderRadius: 999, padding: '8px 18px', animation: 'mvp-rise .3s ease-out' }}>{hint}</div>}
                    {last && view === 'battle' && !quiz && G.helper !== 1 && (
                        <div data-last onClick={() => play(`/duel/voice/${last.id}.mp3`, 0.9)} style={{ background: 'rgba(11,9,7,.78)', borderRadius: 12, padding: '8px 12px', maxWidth: 350, cursor: 'pointer' }}>
                            <div style={{ fontSize: 15, fontWeight: 800 }}><span style={{ fontFamily: serif, fontStyle: 'italic', color: GOLD }}>{last.word}</span>　{last.ja}</div>
                            <div style={{ fontSize: 12, color: '#F3EAD0', marginTop: 3, lineHeight: 1.45, fontFamily: serif }}>{last.line}</div>
                            <div style={{ fontSize: 11, color: '#B9AE8C', marginTop: 2, lineHeight: 1.45 }}>{last.lineJa}</div>
                        </div>
                    )}
                    {wide && view === 'battle' && G.hand.length > 0 && <div data-hand style={{ display: 'flex', gap: 14, marginTop: 10 }}>{G.hand.map((h, i) => <Card key={h.c.id} c={h.c} w={84} hideJa glow={myTurn && !quiz} onTap={() => playCard(i)} />)}</div>}
                </div>

                {/* 自分の場 */}
                <div data-mine style={{ position: 'absolute', ...field, bottom: wide ? 16 : 170, height: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
                    {(view === 'title' ? [] : G.mine).map(u => (
                        <Card key={u.uid} unit c={u.c} w={cw} atk={u.atk} hp={u.hp} base={u.base} anim={u.anim} pop={u.pop} dim={u.acted && !G.busy && view === 'battle'} tag={u.acted && !G.busy && view === 'battle' ? '行動ずみ' : undefined}
                            glow={myTurn && !u.acted && !quiz && !G.hand.length} onTap={view === 'battle' ? () => tapUnit(u) : undefined} />
                    ))}
                </div>

                {/* 自分の本体と手札 */}
                <div style={{ position: 'absolute', left: 14, right: wide ? undefined : 14, bottom: wide ? 30 : 14, height: wide ? 64 : 140, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {view !== 'title' && G.myMax > 0 ? <Leader side={0} name="あなた" hp={G.myHp} anim={G.myAnim} pop={G.myPop} /> : <div />}
                    <div data-hand={wide ? undefined : ''} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        {!wide && view === 'battle' && G.hand.map((h, i) => <Card key={h.c.id} c={h.c} w={84} hideJa glow={myTurn && !quiz} onTap={() => playCard(i)} />)}
                    </div>
                </div>

                {/* 番の帯 */}
                {banner && <div key={`b${banner.k}`} data-banner style={{ position: 'absolute', ...(wide ? { left: 120, width: 440 } : { left: 0, right: 0 }), top: wide ? 'calc(50% - 28px)' : 'calc((100% - 72px) / 2 - 28px)', padding: '12px 0', textAlign: 'center', background: 'linear-gradient(90deg, rgba(11,9,7,0), rgba(11,9,7,.94) 20%, rgba(11,9,7,.94) 80%, rgba(11,9,7,0))', color: GOLD, fontFamily: serif, fontWeight: 700, fontSize: 28, letterSpacing: 8, animation: 'mvp-banner 1.1s forwards', pointerEvents: 'none', zIndex: 20 }}>{banner.t}</div>}
                {flash > 0 && <div key={`f${flash}`} style={{ position: 'absolute', inset: 0, background: '#fff', animation: 'mvp-flash .6s forwards', pointerEvents: 'none', zIndex: 25 }} />}

                {/* 4択 */}
                {qu && quiz && view === 'battle' && (
                    <div data-quiz style={{ position: 'absolute', ...(wide ? { left: 526, right: 10, top: 58, borderRadius: 18, border: `2px solid ${GOLD}`, animation: 'mvp-rise .22s ease-out' } : { left: 0, right: 0, bottom: 0, borderTop: `2px solid ${GOLD}`, borderRadius: '18px 18px 0 0', animation: 'mvp-sheet .22s ease-out' }), background: 'linear-gradient(180deg, rgba(20,16,10,.97), rgba(11,9,7,.99))', padding: '14px 16px 18px', boxSizing: 'border-box', zIndex: 22 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={art(qu.c.id)} alt="" style={{ width: 46, height: 58, objectFit: 'cover', borderRadius: 6, border: '2px solid #FFF6C8', flex: 'none' }} />
                            <div style={{ flex: 1, textAlign: 'left' }}>
                                <div style={{ fontSize: 11, color: '#E8D9A8', fontWeight: 700 }}>{ans ? (ans.ok ? '当たり。攻撃' : 'はずれ。攻撃は空振り') : qu.helper ? '当てれば、全部たおせる' : '意味を当てると攻撃'}</div>
                                <div data-qword style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 30, fontWeight: 700, color: '#fff', lineHeight: 1.15 }}>{qu.c.word}</div>
                            </div>
                            <button className="mvp-mini" data-act="hear" onClick={() => play(`/duel/voice/w-${qu.c.id}.mp3?v=2`, 0.9)}>聞く</button>
                        </div>
                        <div style={{ display: 'grid', gap: 8 }}>
                            {quiz.order.map(x => {
                                const right = ans && x === qu.c.ja, wrong = ans && !ans.ok && x === ans.pick;
                                return <button key={x} className="mvp-btn" data-choice={x === qu.c.ja ? 'ok' : 'ng'} onClick={() => answer(x)} style={{ borderColor: right ? '#4ADE80' : wrong ? '#F87171' : undefined, background: right ? 'rgba(22,101,52,.9)' : wrong ? 'rgba(127,29,29,.9)' : undefined, opacity: ans && !right && !wrong ? 0.45 : 1 }}>{x}</button>;
                            })}
                        </div>
                        {ans && !ans.ok && <div style={{ marginTop: 12, textAlign: 'center' }}><button className="mvp-cta" data-act="after-miss" style={{ fontSize: 17, padding: '11px 30px' }} onClick={afterMiss}>{qu.helper ? 'もう一度' : 'つぎへ'}</button></div>}
                    </div>
                )}

                {/* 最初の画面 */}
                {view === 'title' && overlay(<>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: wide ? 0 : 26, height: 150 }}>
                        {[F.b, F.helper, F.a].map((c, i) => <div key={c.id} style={{ transform: `rotate(${(i - 1) * 11}deg) translateY(${i === 1 ? -10 : 8}px)`, margin: '0 -8px', zIndex: i === 1 ? 2 : 1 }}><Card c={c} w={i === 1 ? 108 : 94} hideJa /></div>)}
                    </div>
                    <div>
                    <div style={{ fontFamily: serif, fontSize: 46, letterSpacing: 6, color: GOLD, fontWeight: 700, lineHeight: 1.1, textShadow: '0 4px 18px rgba(0,0,0,.8)' }}>WORD<br />DUEL</div>
                    <div style={{ fontSize: 19, fontWeight: 900, marginTop: 18, lineHeight: 1.5 }}>遊ぶだけで、<br />TOEIC単語が身につく</div>
                    <div style={{ marginTop: 30 }}><button className="mvp-cta" data-act="start" onClick={() => { send('mvp_start'); note('start'); start(Math.min(3, Math.max(1, save.current.n))); }}>{save.current.n > 1 ? 'つづきから' : 'たたかう'}</button></div>
                    <div style={{ fontSize: 12, color: '#B9AE8C', marginTop: 18 }}>登録なし・無料・3戦で5分</div>
                    </div>
                </>, 0.62, wide)}

                {/* 勝ったあと */}
                {view === 'reward' && (reward.open || !reward.card) && overlay(<>
                    <div style={{ fontFamily: serif, fontSize: 34, letterSpacing: 8, color: GOLD, fontWeight: 700 }}>{reward.n === 3 ? '逆転' : '勝ち'}</div>
                    {reward.card && reward.open && (<>
                        <div style={{ margin: '16px 0 10px' }}><Card c={reward.card} w={150} anim="flip" /></div>
                        <div style={{ fontSize: 18, fontWeight: 900 }}><span style={{ fontFamily: serif, fontStyle: 'italic', color: GOLD }}>{reward.card.word}</span>　{reward.card.ja}</div>
                        <div data-gain style={{ fontSize: 14, color: '#FFF6C8', fontWeight: 800, marginTop: 10, lineHeight: 1.6 }}>
                            {reward.n === 1 ? '札を2枚、場に出せるようになった' : reward.n === 2 ? '札を3枚、場に出せるようになった' : '助っ人が仲間になった'}
                        </div>
                        <div style={{ marginTop: 22, display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                            {reward.n < 3 && <button className="mvp-cta" data-act="next" onClick={() => start(reward.n + 1)}>{reward.n + 1}戦目へ</button>}
                            {reward.n === 3 && <button className="mvp-cta" data-act="next" onClick={beginSort}>つぎへ</button>}

                        </div>
                    </>)}
                </>)}

                {/* (パックを開ける画面は、舞台の外に本編の PackOpen を出す) */}
                {view === 'lost' && overlay(<>
                    <div style={{ fontFamily: serif, fontSize: 34, letterSpacing: 8, color: '#FCA5A5', fontWeight: 700 }}>負け</div>
                    <div style={{ fontSize: 14, color: '#E8D9A8', margin: '14px 0 22px' }}>はずした言葉は、もう意味を見た。次は当たる</div>
                    <button className="mvp-cta" data-act="retry" onClick={() => { note('retry'); start(G.n); }}>もう一度</button>
                </>)}

                {/* 3戦のあと */}
                {/* 知らない言葉でデッキを作る */}
                {view === 'sort' && sort && overlay(<>
                    <div>
                        <div style={{ fontSize: 13, color: '#E8D9A8', fontWeight: 800 }}>知らない言葉だけが、あなたのデッキに入る</div>
                        <div data-deckn style={{ fontFamily: serif, fontSize: 22, color: GOLD, fontWeight: 700, margin: '4px 0 10px' }}>デッキ {sv.deck.length} / {DECK}</div>
                        <div style={{ display: 'flex', justifyContent: 'center' }}><Card key={sort.c.id} c={sort.c} w={wide ? 104 : 112} hideJa={!sort.pick} anim="flip" /></div>
                    </div>
                    <div style={{ width: wide ? 330 : '100%', maxWidth: 340, marginTop: wide ? 0 : 12 }}>
                        {askBox(sort.c, sort.order, sort.pick, sortPick, true)}
                        {sort.pick && sort.pick !== sort.c.ja && <div style={{ marginTop: 12 }}>
                            <div data-sort-msg style={{ fontSize: 14, fontWeight: 900, color: GOLD, marginBottom: 8 }}>デッキに入った</div>
                            <button className="mvp-cta" data-act="sort-next" style={{ fontSize: 17, padding: '11px 30px' }} onClick={() => sortStep(sort)}>つぎへ</button>
                        </div>}
                    </div>
                </>, 0.9, wide)}

                {/* できたデッキ */}
                {view === 'deck' && overlay(<>
                    <div style={{ fontFamily: serif, fontSize: 28, letterSpacing: 4, color: GOLD, fontWeight: 700 }}>あなたのデッキ</div>
                    <div style={{ fontSize: 13, color: '#E8D9A8', margin: '8px 0 12px' }}>対戦で2回当てた言葉は昇格して、次の言葉が入る</div>
                    <div data-deck style={rowCss}>{cardsOf(sv.deck).map(c => <Card key={c.id} c={c} w={wide ? 62 : 64} onTap={() => play(`/duel/voice/${c.id}.mp3`, 0.9)} />)}</div>
                    {sv.wait.length > 0 && <>
                        <div style={{ fontSize: 13, color: '#FFF6C8', fontWeight: 800, margin: '14px 0 4px' }}>もう昇格している {sv.wait.length}枚 ・ 体力 +{bonus()}</div>
                        <div data-wait style={rowCss}>{cardsOf(sv.wait.map(([id]) => id)).map(c => <Card key={c.id} c={c} w={wide ? 40 : 44} />)}</div>
                    </>}
                    <div style={{ marginTop: 18 }}><button className="mvp-cta" data-act="deck-go" onClick={() => start(Math.max(4, sv.n))}>この札でたたかう</button></div>
                </>, 0.9)}

                {/* 4戦目からの勝ち: 昇格と、次の言葉 */}
                {view === 'promo' && overlay(<>
                    <div style={{ fontFamily: serif, fontSize: 32, letterSpacing: 8, color: GOLD, fontWeight: 700 }}>{promo.up.length ? '昇格' : '勝ち'}</div>
                    {promo.up.length > 0 && <>
                        <div data-up style={{ ...rowCss, margin: '12px 0 6px' }}>{promo.up.map(c => <Card key={c.id} c={c} w={wide ? 78 : 92} anim="flip" />)}</div>
                        <div style={{ fontSize: 14, color: '#FFF6C8', fontWeight: 800 }}>明日もう1回当てたら、卒業</div>
                    </>}
                    {!promo.up.length && promo.near.length > 0 && <>
                        <div style={{ fontSize: 14, color: '#FFF6C8', fontWeight: 800, margin: '12px 0 6px' }}>あと1回当てたら昇格</div>
                        <div data-near style={rowCss}>{promo.near.map(c => <Card key={c.id} c={c} w={mw} />)}</div>
                    </>}
                    {promo.inc.length > 0 && <>
                        <div style={{ fontSize: 13, color: '#E8D9A8', fontWeight: 800, margin: '16px 0 6px' }}>次の言葉がデッキに入った</div>
                        <div data-inc style={rowCss}>{promo.inc.map(c => <Card key={c.id} c={c} w={wide ? 62 : 70} anim="in" />)}</div>
                    </>}
                    <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button className="mvp-cta" data-act="more" onClick={more}>次の1戦</button>
                        <button className="mvp-sub" data-act="end" onClick={() => setView('done')}>終わる</button>
                    </div>
                </>)}

                {/* 別の日に戻ってきた: もう1回当てたら卒業 */}
                {view === 'check' && check && overlay(<>
                    <div>
                        <div style={{ fontSize: 13, color: '#E8D9A8', fontWeight: 800 }}>{check.i + 1} / {check.list.length}　当てたら卒業</div>
                        <div data-checkmsg style={{ fontFamily: serif, fontSize: 24, color: check.pick && check.pick !== check.list[check.i].ja ? '#FCA5A5' : GOLD, fontWeight: 700, margin: '4px 0 10px', minHeight: 30 }}>{!check.pick ? '' : check.pick === check.list[check.i].ja ? `卒業 ${sv.grad.length} / 990` : 'デッキに戻った'}</div>
                        <div style={{ display: 'flex', justifyContent: 'center' }}><Card key={check.list[check.i].id} c={check.list[check.i]} w={wide ? 104 : 112} hideJa={!check.pick} anim="flip" /></div>
                    </div>
                    <div style={{ width: wide ? 330 : '100%', maxWidth: 340, marginTop: wide ? 0 : 12 }}>
                        {askBox(check.list[check.i], check.order, check.pick, checkPick, false)}
                        {check.pick && <div style={{ marginTop: 12 }}><button className="mvp-cta" data-act="check-next" style={{ fontSize: 17, padding: '11px 30px' }} onClick={checkNext}>つぎへ</button></div>}
                    </div>
                </>, 0.92, wide)}

                {/* いまの持ち物 */}
                {view === 'done' && overlay(<>
                    <div data-grad style={{ fontFamily: serif, fontSize: 30, letterSpacing: 3, color: GOLD, fontWeight: 700 }}>卒業 {sv.grad.length} / 990</div>
                    {sv.wait.length > 0 && <>
                        <div style={{ fontSize: 13, color: '#FFF6C8', fontWeight: 800, margin: '12px 0 4px' }}>明日もう1回当てたら、卒業 {sv.wait.length}枚</div>
                        <div data-wait style={rowCss}>{cardsOf(sv.wait.map(([id]) => id)).map(c => <Card key={c.id} c={c} w={mw} onTap={() => play(`/duel/voice/${c.id}.mp3`, 0.9)} />)}</div>
                    </>}
                    {sv.deck.length > 0 && <>
                        <div style={{ fontSize: 13, color: '#E8D9A8', fontWeight: 800, margin: '12px 0 4px' }}>あなたのデッキ {sv.deck.length}枚</div>
                        <div data-deck style={rowCss}>{cardsOf(sv.deck).map(c => <Card key={c.id} c={c} w={mw} onTap={() => play(`/duel/voice/${c.id}.mp3`, 0.9)} />)}</div>
                    </>}
                    <div style={{ marginTop: 16 }}><button className="mvp-cta" data-act="more" onClick={more}>次の1戦</button></div>
                    <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button className="mvp-sub" data-act="carry" onClick={carry}>{carried ? 'リンクを写した。ブラウザに貼る' : '続きを自分のブラウザで'}</button>
                        <button className="mvp-sub" data-act="full" onClick={toFull}>990枚の本編へ</button>
                        <button className="mvp-sub" data-act="share" onClick={share}>{copied ? 'リンクを写した' : '友だちに送る'}</button>
                    </div>
                    <div style={{ marginTop: 12 }}><button className="mvp-mini" data-act="log" onClick={() => setView('log')}>記録</button></div>
                    <div style={{ marginTop: 12, maxWidth: 320, marginInline: 'auto' }}><FeedbackButton area="play" /></div>
                </>, 0.9)}

                {/* 記録(試してもらうとき用) */}
                {view === 'log' && overlay(<>
                    <div style={{ fontSize: 15, fontWeight: 800, color: GOLD, marginBottom: 8 }}>この端末の記録</div>
                    <div style={{ fontSize: 11, color: '#B9AE8C', marginBottom: 8 }}>開いてからの秒 / 前の行からの秒 / 起きたこと</div>
                    <pre data-log style={{ width: '100%', height: wide ? 300 : 420, overflow: 'auto', textAlign: 'left', fontSize: 11, lineHeight: 1.5, background: 'rgba(255,255,255,.06)', borderRadius: 10, padding: 10, boxSizing: 'border-box', margin: 0, userSelect: 'text', WebkitUserSelect: 'text', color: '#F3EAD0' }}>{logText()}</pre>
                    <div style={{ marginTop: 14, display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button className="mvp-sub" data-act="copy-log" onClick={async () => { try { await navigator.clipboard.writeText(logText()); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { /* 写せない端末 */ } }}>{copied ? '写した' : '記録を写す'}</button>
                        <button className="mvp-sub" data-act="reset" onClick={reset}>最初からやり直す</button>
                        <button className="mvp-sub" data-act="back" onClick={() => setView(save.current.n > 3 ? 'done' : 'title')}>戻る</button>
                    </div>
                </>, 0.95)}
            </div>
            {view === 'reward' && reward.card && !reward.open && (
                <PackOpen count={1} tier={Math.max(0, Math.min(4, reward.card.band / 100 - 5))} back="/duel/art-s/card-back.webp" label={`TOEIC ${reward.card.band}`} lang="ja" heading={['勝ち。パックを1つ選ぶ', 'You won. Pick a pack']}
                    sfx={n => sfx(n, 0.6)} onOpen={() => { setReward(r => ({ ...r, open: true })); note('pack open'); }} />
            )}
        </div>
    );
}
