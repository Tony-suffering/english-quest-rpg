'use client';
/**
 * 言葉の札で 組む旅(試作)。/word-monsters/lab/deck
 * まだ使った事のない言葉は 白い紙の札(英単語だけ)。1回出して効き方を見ると「取り戻した言葉」になり、色と印と意味が付く(次の旅でも残る)。
 * 札を出すと その言葉の例文を 出した側の発言として大きく出す。相手も同じ言葉を使ってくる。
 * 札を押す = 出す。長押し = 例文と訳。
 */
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { burst, confetti, rim, shake, word, type FxEl } from '../../../word-duel/quest/Fx';
import { snd, sndMute, sndWarm } from '../../../word-duel/quest/FxSound';
import {
    CAT, DEFS, KIT, NODES, NODE_JA, RELIC, REST_HEAL, SKILLS, TOTAL, VOW, botMove, canPlay, canUp, cancelPend, catOf, chooseVow, costOf, descOf, endTurn, intentView, newRun, pickBack, pickCard, play, rest, simulate, swiftTurns, takeCard, takeRelic,
    type Card, type Cat, type Ev, type IntentFx, type Mon, type Run, type W,
} from './engine';
import { LINES } from './lines';
import { CSS, GOLD } from './deckCss';

const KEY = 'lab:deck:v1', DEV = process.env.NODE_ENV !== 'production';
const MONS = (DEX as unknown as { mons: Mon[]; types: Record<string, { color: string }> }).mons, TYPES = (DEX as unknown as { types: Record<string, { color: string }> }).types;
const artOf = (m: Mon) => m.art || `/monster/${m.id}.webp`;
const PARTNERS = [{ id: 'm001', ja: 'ヒノル', kit: KIT[0] }, { id: 'm004', ja: 'シズリム', kit: KIT[1] }, { id: 'm007', ja: 'メブリ', kit: KIT[2] }];
const PEL: FxEl[] = ['fire', 'water', 'grass'];
type Save = { runs: number; wins: number; best: number; fast: number; words: string[]; mute: boolean };
const ZERO: Save = { runs: 0, wins: 0, best: 0, fast: 0, words: [], mute: false };
/** 最初から手元にある2語。ほかの言葉は 使って効き方を見るまで 白い紙 */
const BASIC = ['damage', 'protect'];
const load = (): Save => { let s = { ...ZERO }; try { s = { ...ZERO, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* こわれた記録は 捨てて始める */ } return { ...s, words: [...new Set([...BASIC, ...s.words])] }; };
const store = (s: Save) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できなくても遊べる */ } };
/** 札に書く短い意味(最初の1つ) */
const shortJ = (j: string) => j.replace(/[（(][^）)]*[）)]/g, '').split(/[、,]/)[0].replace(/^〜[をにがで]?/, '').trim();
/** 例文の中の その言葉に色を付ける(活用した形も拾う) */
function hl(l: string, w: string): React.ReactNode {
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), parts = w.split(' '), stem = parts[0].length > 4 ? parts[0].replace(/[ey]$/, '') : parts[0];
    const m = l.match(new RegExp(`\\b${esc(w)}\\w*`, 'i')) || l.match(new RegExp(`\\b${esc(stem)}\\w*${parts.length > 1 ? esc(' ' + parts.slice(1).join(' ')) : ''}`, 'i'));
    if (!m || m.index == null) return l;
    return <>{l.slice(0, m.index)}<mark>{m[0]}</mark>{l.slice(m.index + m[0].length)}</>;
}

function Icon({ cat, size = 15 }: { cat: Cat; size?: number }) {
    const c = CAT[cat].color, p = { fill: 'none', stroke: c, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden>
            {cat === 'atk' && <><path d="M13.5 2.5 6 10l-1.5 1.5" {...p} /><path d="M3.5 9 7 12.5M4.6 11.4 2.5 13.5" {...p} /></>}
            {cat === 'def' && <path d="M8 1.8 13.2 3.6V8c0 3.3-5.2 6.2-5.2 6.2S2.8 11.3 2.8 8V3.6Z" {...p} />}
            {cat === 'time' && <><circle cx="8" cy="8" r="6" {...p} /><path d="M8 4.6V8l2.4 1.5" {...p} /></>}
            {cat === 'deny' && <><circle cx="8" cy="8" r="6" {...p} /><path d="M3.8 3.8l8.4 8.4" {...p} /></>}
            {cat === 'coin' && <><circle cx="8" cy="8" r="6" {...p} /><circle cx="8" cy="8" r="2.4" {...p} /></>}
            {cat === 'card' && <><rect x="4" y="2" width="8" height="12" rx="1.5" {...p} /><path d="M6.3 5.5h3.4M6.3 8h3.4" {...p} /></>}
            {cat === 'pow' && <path d="M8 2 13 8h-3v6H6V8H3Z" {...p} />}
        </svg>
    );
}
type Bubble = { w: string; text: string; k: number };

export default function Deck() {
    const R = useRef<Run | null>(null), [, bump] = useReducer((x: number) => x + 1, 0);
    const [words, setWords] = useState<W[] | null>(null), [partner, setPartner] = useState(0), [save, setSave] = useState<Save | null>(null);
    const [peek, setPeek] = useState<string | null>(null), [flash, setFlash] = useState<{ t: string; k: number } | null>(null), [fresh, setFresh] = useState<{ best?: boolean; fast?: boolean }>({});
    const [sayMe, setSayMe] = useState<Bubble | null>(null), [sayFoe, setSayFoe] = useState<Bubble | null>(null), [gain, setGain] = useState<{ ws: string[]; k: number } | null>(null);
    const root = useRef<HTMLDivElement>(null), foeEl = useRef<HTMLImageElement>(null), meEl = useRef<HTMLImageElement>(null), music = useRef<HTMLAudioElement | null>(null);
    const muteRef = useRef(false), held = useRef(false), timer = useRef(0), saved = useRef(false), S = useRef<Save>({ ...ZERO }), known = useRef(new Set<string>()), newly = useRef(new Set<string>()), dict = useRef(new Map<string, W>());

    const commit = useCallback((patch: Partial<Save>) => { S.current = { ...S.current, ...patch }; store(S.current); setSave(S.current); }, []);
    useEffect(() => {
        const s = load(); S.current = s; known.current = new Set(s.words); setSave(s); muteRef.current = s.mute; sndMute(() => muteRef.current);
        fetch('/quest/words.json').then(r => r.json()).then(d => { (d.words as W[]).forEach(w => { const o = LINES[w.w]; if (o) { w.l = o.l; w.lj = o.lj; } }); dict.current = new Map((d.words as W[]).map(w => [w.w, w])); setWords(d.words); }).catch(() => setWords([]));
        return () => { music.current?.pause(); window.clearTimeout(timer.current); };
    }, []);
    // 検査と調整の入口(開発時だけ)
    useEffect(() => {
        if (!DEV || !words) return;
        // 腕前ごとに「この言葉を知っているか」を 旅の間 覚えておく(知らない札は 当てずっぽうで出す)
        const mem = new Map<string, boolean>(); let memRun: Run | null = null;
        const knows = (w: string, skill?: string) => { if (!skill || !w || w[0] === '@' || w === 'damage' || w === 'protect') return true; if (memRun !== R.current) { mem.clear(); memRun = R.current; } let v = mem.get(w); if (v == null) { v = Math.random() < (SKILLS[skill]?.[words.find(x => x.w === w)?.b || 500] ?? 1); mem.set(w, v); } return v; };
        (window as unknown as { __deck: unknown }).__deck = {
            run: () => R.current,
            knows, move: (skill?: string) => R.current && R.current.phase === 'fight' ? botMove(R.current, w => knows(w, skill), Math.random) : null,
            sim: (n: number, skill: string, seed = 1, p?: number) => { const sk = SKILLS[skill]; let win = 0, turns = 0; const where = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const o = simulate(words, MONS, sk, seed + i * 7919, undefined, p); if (o.win) win++; else where[o.node]++; turns += o.turns; } return { win, n, turns: turns / n, where }; },
            skills: Object.keys(SKILLS), words: Object.keys(DEFS).filter(w => w[0] !== '@'),
            /** 絵を撮るために 手札に札を1枚足す */
            give: (w: string) => { const r = R.current; if (!r?.fight) return; r.fight.hand.push({ id: r.nid++, w, up: 0, g: 0 }); r.fight.en += 2; bump(); },
        };
    }, [words]);

    const run = R.current, f = run?.fight || null;
    const el = PEL[run?.partner ?? partner];
    const isKnown = (w: string) => known.current.has(w);

    const tune = useCallback((on: boolean) => {
        if (!on || muteRef.current) { music.current?.pause(); return; }
        if (!music.current) { music.current = new Audio('/duel/bgm/battle.mp3'); music.current.loop = true; music.current.volume = .3; }
        void music.current.play().catch(() => { /* 音が出せない時は 黙って進む */ });
    }, []);
    const toggleMute = () => { muteRef.current = !S.current.mute; commit({ mute: muteRef.current }); tune(!muteRef.current && !!R.current); };

    /** 相手の「次の手」の札が 割れる・ずれる・こちらへ飛ぶ・削れる */
    const ghost = useCallback((how: IntentFx, src: HTMLElement, r: DOMRect) => {
        const put = (clip?: string) => { const n = src.cloneNode(true) as HTMLElement; n.classList.add('dk-ghost'); n.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;box-sizing:border-box;animation:none;font-family:"Hiragino Sans","Noto Sans JP",sans-serif;${clip ? `clip-path:${clip};` : ''}`; document.body.appendChild(n); window.setTimeout(() => n.remove(), 1100); return n; };
        const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 }, o = { duration: 520, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' as const };
        if (how === 'break') {
            put('polygon(0 0, 54% 0, 44% 35%, 58% 62%, 46% 100%, 0 100%)').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-6px,0) rotate(-3deg)', opacity: 1, offset: .18 }, { transform: 'translate(-74px,90px) rotate(-34deg)', opacity: 0 }], o);
            put('polygon(54% 0, 100% 0, 100% 100%, 46% 100%, 58% 62%, 44% 35%)').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(6px,0) rotate(3deg)', opacity: 1, offset: .18 }, { transform: 'translate(80px,100px) rotate(38deg)', opacity: 0 }], o);
            burst(c, 'light', 2); snd('shatter'); shake(root.current, 2); rim('rgba(255,246,200,.6)', 300);
        } else if (how === 'shift') {
            put().animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-10px)', opacity: 1, offset: .2 }, { transform: 'translateX(190px) rotate(8deg)', opacity: 0 }], o); snd('whoosh'); shake(root.current, 1);
        } else if (how === 'steal') {
            const m = meEl.current?.getBoundingClientRect(), dx = m ? m.left + m.width / 2 - c.x : -120, dy = m ? m.top - c.y : 400;
            put().animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(0,10px) scale(1.3) rotate(-4deg)', opacity: 1, offset: .3 }, { transform: `translate(${dx * .5}px,${dy * .5}px) scale(1.05) rotate(-12deg)`, opacity: 1, offset: .65 }, { transform: `translate(${dx}px,${dy}px) scale(.45) rotate(-20deg)`, opacity: .3 }], { ...o, duration: 640, easing: 'ease-in' });
            snd('whoosh-l'); rim('rgba(255,246,200,.5)', 260); window.setTimeout(() => { if (meEl.current) burst(meEl.current, el, 2); snd('hit-2'); shake(root.current, 2); }, 600);
        } else {
            put().animate([{ transform: 'none', filter: 'none', opacity: 1 }, { transform: 'translateX(-9px)', filter: 'brightness(2.4) hue-rotate(-30deg)', offset: .15 }, { transform: 'translateX(8px)', offset: .3 }, { transform: 'translateX(-5px)', offset: .45 }, { transform: 'translateY(26px) scale(.8)', opacity: 0 }], { ...o, duration: 440 });
            burst({ x: c.x + r.width * .28, y: c.y }, 'fire', 1); snd('slash'); shake(root.current, 1);
        }
    }, [el]);

    /** 起きた事を 画面に出す */
    const show = useCallback((evs: Ev[]) => {
        let d = 0, lastBy = ''; const got: string[] = [];
        for (const e of evs) {
            const at = d;
            if (e.k === 'hit') {
                window.setTimeout(() => {
                    const t = foeEl.current; if (!t) return; const pw = e.n >= 16 ? 3 : e.n >= 9 ? 2 : 1, stop = pw >= 2 || e.dead ? 90 : 0;
                    burst(t, el, pw, e.n > 0 ? String(e.n) : undefined); snd(e.dead ? 'kill' : pw >= 3 ? 'crit' : `hit-${pw}`);
                    // 当たった瞬間に 白く止まってから のけぞる
                    t.animate([{ filter: 'brightness(4) saturate(0)', scale: '1.04', translate: '0 0' }, { filter: 'brightness(4) saturate(0)', scale: '1.04', translate: '0 0', offset: stop ? .3 : .05 }, { filter: 'brightness(1.8)', translate: '12px -8px', rotate: '4deg', offset: .5 }, { filter: 'brightness(1)', translate: '0 0', rotate: '0deg', scale: '1' }], { duration: 240 + stop * 1.4, easing: 'ease-out' });
                    if (pw >= 2 || e.dead) window.setTimeout(() => shake(root.current, e.dead ? 3 : pw), stop);
                    if (pw >= 3) rim(`${GOLD}88`, 320);
                    if (e.dead) { confetti(el, 26); rim(`${GOLD}aa`, 500); }
                }, at); d += 90;
            } else if (e.k === 'blk' || e.k === 'heal') {
                window.setTimeout(() => { const r = meEl.current?.getBoundingClientRect(); if (!r) return; word(r.left + 70, r.top + 6, `+${e.n}`, e.k === 'blk' ? '#BFE0FF' : '#CFF5BE', e.k === 'blk' ? '#1F6FD0' : '#2E8B3A', .6); snd(e.k === 'blk' ? 'buff' : 'heal', 0, { vol: .7 }); }, at); d += 60;
            } else if (e.k === 'hurt') {
                window.setTimeout(() => {
                    const r = meEl.current?.getBoundingClientRect(); if (!r) return;
                    foeEl.current?.animate([{ translate: '0 0', scale: '1' }, { translate: '0 34px', scale: '1.15', offset: .4 }, { translate: '0 0', scale: '1' }], { duration: 260, easing: 'ease-out' });
                    if (e.n > 0) { word(r.left + 90, r.top - 2, `-${e.n}`, '#FFC2B6', '#B91C1C', e.n >= 10 ? 1.6 : 1); rim('rgba(220,38,38,.75)', 460); shake(root.current, e.n >= 10 ? 2 : 1); snd(e.n >= 10 ? 'hit-3' : 'hit-2'); }
                    else if (e.blocked > 0) { word(r.left + 110, r.top - 6, '0', '#BFE0FF', '#1F6FD0', 1.4); rim('rgba(90,169,242,.55)', 360); snd('tick'); }
                }, at + 120); d += 160;
            } else if (e.k === 'foeBlk' || e.k === 'foeHeal') {
                window.setTimeout(() => { const r = foeEl.current?.getBoundingClientRect(); if (!r) return; word(r.left + r.width / 2, r.top + r.height * .3, `+${e.n}`, e.k === 'foeBlk' ? '#BFE0FF' : '#CFF5BE', e.k === 'foeBlk' ? '#1F6FD0' : '#2E8B3A', .8); snd('buff', 0, { vol: .6 }); }, at + 100);
            } else if (e.k === 'fizz') snd('weak', at);
            else if (e.k === 'vowBroken') { window.setTimeout(() => { rim('rgba(185,140,245,.9)', 700); snd('shatter'); setFlash({ t: '誓いを破った', k: Date.now() }); }, at); }
            else if (e.k === 'draw') snd('pop', at, { vol: .5 });
            else if (e.k === 'won') snd('level', at + 250);
            else if (e.k === 'dead') snd('debuff', at + 200);
            else if (e.k === 'say' && e.s.w && dict.current.has(e.s.w)) {
                const b = { w: e.s.w, text: e.s.text, k: Date.now() + Math.random() };
                if (e.s.by === 'foe') { setSayFoe(b); lastBy = 'foe'; } else if (e.s.by === 'me') { setSayMe(b); lastBy = 'me'; }
                if (e.s.by !== 'sys' && !known.current.has(e.s.w)) { known.current.add(e.s.w); newly.current.add(e.s.w); got.push(e.s.w); }
            }
        }
        // 発言は 1つずつ見せる(相手が話したら こちらの前の発言は消す)
        if (lastBy === 'foe') setSayMe(null); else if (lastBy === 'me') setSayFoe(null);
        // 初めて効き方を見た言葉 = 取り戻した言葉。その場で残す
        if (got.length) { commit({ words: [...known.current] }); setGain({ ws: got.slice(-2), k: Date.now() }); snd('chime', 280); window.setTimeout(() => snd('shatter', 0, { vol: .5 }), 260); }
    }, [el, commit]);

    /** 旅が終わったら 記録を書く */
    useEffect(() => {
        if (!run || !save || saved.current || (run.phase !== 'win' && run.phase !== 'lose')) return;
        saved.current = true; tune(false);
        const win = run.phase === 'win', reach = win ? 6 : run.node, s = S.current;
        const fr = { best: reach > s.best, fast: win && (!s.fast || run.turns < s.fast) };
        setFresh(fr); commit({ runs: s.runs + 1, wins: s.wins + (win ? 1 : 0), best: fr.best ? reach : s.best, fast: fr.fast ? run.turns : s.fast });
        if (win) { confetti(el, 50); snd('evolve'); }
    });

    const start = (p: number) => {
        if (!words || !words.length) return;
        saved.current = false; newly.current = new Set(); setFresh({}); setPeek(null); setSayMe(null); setSayFoe(null); setGain(null);
        R.current = newRun(words, MONS, p, (Date.now() ^ (Math.random() * 1e9)) >>> 0);
        sndWarm(); tune(true); snd('click'); bump();
    };
    const act = (fn: () => Ev[] | void) => {
        const r = R.current; if (!r) return;
        const src = document.querySelector('[data-intent-first]') as HTMLElement | null, rect = src?.getBoundingClientRect(), copy = src?.cloneNode(true) as HTMLElement | undefined;
        const evs = fn();
        if (evs) { show(evs); const fx = evs.find(e => e.k === 'intent'); if (fx && fx.k === 'intent' && copy && rect) ghost(fx.how, copy, rect); }
        bump();
    };
    const tapCard = (c: Card) => {
        if (held.current) { held.current = false; return; }
        const r = R.current; if (!r || !r.fight) return;
        if (r.fight.pend === c.id) { cancelPend(r); bump(); return; }
        if (r.fight.pend == null && !canPlay(r, c)) { snd('tick'); return; }
        snd('click', 0, { vol: .6 }); act(() => play(r, c.id));
    };
    /** 長押しで 例文と訳 */
    const press = (w: string) => ({
        onPointerDown: () => { held.current = false; window.clearTimeout(timer.current); timer.current = window.setTimeout(() => { held.current = true; setPeek(w); }, 420); },
        onPointerUp: () => window.clearTimeout(timer.current), onPointerLeave: () => window.clearTimeout(timer.current), onPointerCancel: () => window.clearTimeout(timer.current),
        onContextMenu: (e: React.MouseEvent) => { e.preventDefault(); window.clearTimeout(timer.current); held.current = true; setPeek(w); window.setTimeout(() => { held.current = false; }, 0); },
    });

    const cardFace = (c: Card, cls: string, onClick: () => void, extra: Record<string, string | number | undefined> = {}) => {
        const k = costOf(c, R.current?.phase === 'fight' ? f : null), big = cls.includes('big');
        if (c.ally) {
            const m = MONS.find(x => x.id === c.ally?.id);
            return (
                <button key={c.id} className={`dk-card ally ${cls}`} onClick={onClick} data-card={c.id} data-word="@ally" {...extra} {...press(c.ally.sig)}>
                    <span className="c">{k}</span>{m && <img src={artOf(m)} alt="" />}<span className="w">{c.ally.name}</span>
                </button>
            );
        }
        const w = dict.current.get(c.w), got = isKnown(c.w), cat = DEFS[c.w].cat;
        return (
            <button key={c.id} className={`dk-card ${got ? 'got' : 'paper'} ${cls}`} style={got ? { ['--k' as string]: CAT[cat].color } : undefined} onClick={onClick} data-card={c.id} data-word={c.w} data-known={got ? 1 : 0} {...extra} {...press(c.w)}>
                <span className="c">{k < 0 ? 'X' : k}</span>
                {c.up > 0 && <span className="u">{'★'.repeat(c.up)}</span>}
                {got && w && <span className="j">{shortJ(w.j)}</span>}
                {big && <span className="band">{w?.b}点級</span>}
                <span className="w" style={{ fontSize: Math.min(big ? 17 : 13.5, (big ? 94 : 65) / (Math.max(...c.w.split(' ').map(x => x.length)) * .6)) }}>{c.w}</span>
                {got && <span className="k"><Icon cat={cat} size={big ? 20 : 15} /></span>}
            </button>
        );
    };
    const count = (
        <div className="dk-count" data-count={save?.words.length || 0}>
            <span>取り戻した言葉 </span><b>{save?.words.length || 0}</b><span> / {TOTAL}</span>
            <div><i style={{ width: `${Math.max(.5, (save?.words.length || 0) / TOTAL * 100)}%` }} /></div>
        </div>
    );
    const bubble = (b: Bubble | null, mine: boolean, who: string) => {
        const w = b ? dict.current.get(b.w) : null; if (!b || !w) return null;
        return (
            <div key={b.k} className={`dk-say ${mine ? 'me' : 'foe'}`} style={{ ['--k' as string]: CAT[catOf(b.w)].color }} data-say={mine ? 'me' : 'foe'}>
                <div className="who">{who}</div>
                <div className="en">{hl(w.l || w.w, w.w)}</div>
                <div className="ja">{w.lj}</div>
                <div className="fx">{b.text}</div>
            </div>
        );
    };

    const top = run && (
        <div className="dk-top">
            <div className="dk-path">{NODES.map((n, i) => <i key={i} className={i < run.node || run.phase === 'win' ? 'done' : i === run.node ? 'now' : ''}>{NODE_JA[n]}</i>)}</div>
            <button onClick={toggleMute}>{save?.mute ? '音 入' : '音 切'}</button>
        </div>
    );
    const own = run && (
        <p className="dk-own">体力 {run.hp}/{run.max} ・ 札 {run.deck.length}枚{run.relics.length ? <> ・ 持ち物 {run.relics.map(r => RELIC[r].ja).join('、')}</> : null}</p>
    );
    const peekW = peek ? dict.current.get(peek) : null;
    const peekBox = peekW && (
        <div className="dk-peek" onClick={() => { setPeek(null); held.current = false; }} data-peek={peekW.w}>
            <div style={{ ['--k' as string]: CAT[catOf(peekW.w)].color }}>
                <h3>{isKnown(peekW.w) && <Icon cat={catOf(peekW.w)} size={22} />}{peekW.w}</h3>
                <small>{peekW.b}点級 ・ {peekW.p}{isKnown(peekW.w) ? ` ・ ${peekW.j}` : ' ・ まだ取り戻していない言葉'}</small>
                <p className="l dk-say-en">{hl(peekW.l || '', peekW.w)}</p>
                <p className="lj">{peekW.lj}</p>
                {isKnown(peekW.w) && <p className="last">{descOf(peekW.w)}</p>}
                <div className="x">どこかを押すと 閉じる</div>
            </div>
        </div>
    );
    const gainBox = gain && (
        <div key={gain.k} className="dk-gain" data-gain={gain.ws.join(',')}>
            {gain.ws.map(w => { const x = dict.current.get(w); return (
                <div key={w} style={{ ['--k' as string]: CAT[catOf(w)].color }}>
                    <div className="in"><small>取り戻した</small><Icon cat={catOf(w)} size={24} /><b>{w}</b><i>{x ? shortJ(x.j) : ''}</i><em>{known.current.size} / {TOTAL}</em></div>
                    <div className="pa l">{w}</div><div className="pa r">{w}</div>
                </div>
            ); })}
        </div>
    );

    let body: React.ReactNode;
    if (!run) {
        body = (
            <div className="dk-page mid" data-deck="title">
                <div className="dk-kick">WORD MONSTERS 試作</div>
                <h1>言葉の札で<br />組む旅</h1>
                <p className="dk-lead">世界から 言葉が消えた。<br />白い札を出して 何が起きるか見れば、<br />その言葉は 戻ってくる。</p>
                <div className="dk-row3">
                    {PARTNERS.map((p, i) => { const m = MONS.find(x => x.id === p.id) as Mon; return (
                        <button key={p.id} className={`dk-ptn${partner === i ? ' on' : ''}`} onClick={() => { setPartner(i); snd('click'); }} data-partner={i}>
                            <img src={artOf(m)} alt="" /><b>{p.ja}</b><span>{p.kit.map(w => <span key={w}>{w}</span>)}</span>
                        </button>
                    ); })}
                </div>
                <button className="dk-go" onClick={() => start(partner)} disabled={!words} data-start>{words ? '旅に出る' : '読みこみ中'}</button>
                {count}
                {save && save.runs > 0 && <p className="dk-own">旅 {save.runs}回 ・ ぬしを倒した {save.wins}回{save.fast ? ` ・ 最短 ${save.fast}ターン` : ''}</p>}
            </div>
        );
    } else if (run.phase === 'vow' && run.next) {
        const foe = run.next, ws = [...new Set(foe.pat.map(x => x.w))];
        body = (
            <div className="dk-page" data-deck="vow">
                <div className="dk-next">
                    <img src={artOf(foe.mon)} alt="" />
                    <div>
                        <b>{foe.mon.name}</b><small>{NODE_JA[NODES[run.node]]} ・ 体力 {foe.hp} ・ この相手が使う言葉</small>
                        <div className="ws">{ws.map(w => <span key={w} className={isKnown(w) ? '' : 'p'} {...press(w)}>{isKnown(w) && <Icon cat={catOf(w)} size={12} />}{w}</span>)}</div>
                    </div>
                </div>
                <h2>誓いを立てる</h2>
                <p className="dk-lead">縛りを1つ背負うと 力がもらえる。破ると 本当に失う。</p>
                {run.vows.map((v, i) => (
                    <button key={v} className="dk-opt" onClick={() => { snd('ok'); act(() => chooseVow(run, i)); }} data-vow={v}>
                        <b>{VOW[v].ja}</b><span>縛り: {VOW[v].d}{v === 'swift' ? `(${swiftTurns(foe.tier)}ターン)` : ''}</span><span className="g">力: {VOW[v].g}</span>{VOW[v].lose && <span className="r">{VOW[v].lose}</span>}
                    </button>
                ))}
                <button className="dk-sub" onClick={() => { snd('click'); act(() => chooseVow(run, -1)); }} data-vow="none">誓わずに戦う</button>
                {own}
            </div>
        );
    } else if (run.phase === 'fight' && f) {
        const foe = f.foe, debt = foe.debts.reduce((s, d) => s + d.n, 0), myDebt = f.debts.reduce((s, d) => s + d.n, 0), anyPlay = f.hand.some(c => canPlay(run, c));
        const last = run.log[run.log.length - 1], pendCard = f.pend != null ? f.hand.find(c => c.id === f.pend) : null, big = foe.tier >= 2;
        body = (
            <>
                <div className={`dk-foe${big ? ' big' : ''}${foe.tier >= 3 ? ' boss' : ''}`} style={{ ['--t' as string]: TYPES[foe.mon.type]?.color || GOLD }} data-deck="fight" data-turn={f.turn} data-foe-hp={foe.hp} data-hp={run.hp} data-en={f.en}>
                    <img ref={foeEl} className={`dk-mon${foe.hp <= 0 ? ' dead' : ''}`} src={artOf(foe.mon)} alt="" />
                    <div className="dk-intent">
                        {Array.from({ length: f.see }).map((_, i) => { const v = intentView(run, i), got = !v.w || isKnown(v.w), x = v.w ? dict.current.get(v.w) : null; return (
                            <div key={i} className={`dk-it${i === 0 ? ' first' : ''}${v.off ? ' off' : ''}${got ? '' : ' paper'}`} data-intent={v.w || 'idle'} {...(i === 0 ? { 'data-intent-first': 1 } : {})} {...(v.w ? press(v.w) : {})}>
                                {v.w && got ? <Icon cat={v.cat} size={i === 0 ? 17 : 12} /> : null}
                                <div>{i === 0 && <small>相手の次の手</small>}<b>{v.w || '…'}</b>{got && v.num && <em> {v.n}{v.x > 1 ? `x${v.x}` : ''}</em>}{i === 0 && got && x && <u>{shortJ(x.j)}</u>}</div>
                            </div>
                        ); })}
                    </div>
                    {bubble(sayFoe, false, foe.mon.name)}
                    {bubble(sayMe, true, PARTNERS[run.partner].ja)}
                    <div className="dk-fbar">
                        <div className="dk-fname">{foe.mon.name}
                            <div className="dk-chips">
                                {foe.blk > 0 && <span className="dk-chip blk">守り {foe.blk}</span>}
                                {foe.twice && <span className="dk-chip bad">次の手 2倍</span>}
                                {foe.plus !== 0 && <span className={`dk-chip ${foe.plus > 0 ? 'bad' : 'good'}`}>攻撃 {foe.plus > 0 ? '+' : ''}{foe.plus}</span>}
                                {foe.esc > 0 && <span className="dk-chip bad">毎ターン 攻撃 +{foe.esc}</span>}
                                {debt > 0 && <span className="dk-chip good">借り {debt}(あと{Math.min(...foe.debts.map(d => d.t))})</span>}
                                {foe.interest && <span className="dk-chip good">利子</span>}
                                {foe.vul > 0 && <span className="dk-chip good">壊れやすい {foe.vul}</span>}
                                {foe.dot > 0 && <span className="dk-chip good">悪化 {foe.dot}</span>}
                                {foe.m.sub > 0 && <span className="dk-chip good">次の攻撃 -{foe.m.sub}</span>}
                                {foe.m.half && <span className="dk-chip good">次の攻撃 半分</span>}
                                {foe.m.divert && <span className="dk-chip good">そらす</span>}
                                {foe.m.noAtk && <span className="dk-chip good">攻撃 禁止</span>}
                            </div>
                        </div>
                        <div className="dk-hp"><div style={{ transform: `scaleX(${foe.hp / foe.max})` }} /><b>{foe.hp} / {foe.max}</b></div>
                    </div>
                    {gainBox}
                    {pendCard && <div className="dk-pendmsg" style={{ bottom: 8 }}><span>どの札に使うか 手札から1枚 えらぶ</span></div>}
                </div>
                <div className="dk-log" data-log>
                    {last ? <p className={last.by}>{last.by === 'foe' && <i>相手 </i>}{last.w && <><b>{last.w}</b> = {last.j}。</>}{last.text}</p> : <p>札を押すと 出せる。長押しで 例文と訳。</p>}
                </div>
                <div className="dk-me">
                    <img ref={meEl} src={artOf(MONS.find(x => x.id === PARTNERS[run.partner].id) as Mon)} alt="" />
                    <div>
                        <div className="dk-hp me"><div style={{ transform: `scaleX(${run.hp / run.max})` }} /><b>{run.hp} / {run.max}</b></div>
                        <div className="dk-chips">
                            {f.blk > 0 && <span className="dk-chip blk" data-blk={f.blk}>守り {f.blk}</span>}
                            {f.vow && <span className={`dk-chip vow${f.broken ? ' x' : ''}`}>{VOW[f.vow].ja}</span>}
                            {f.guard > 0 && <span className="dk-chip good">保証 {f.guard}</span>}
                            {f.plus > 0 && <span className="dk-chip good">傷 +{f.plus}</span>}
                            {f.esc > 0 && <span className="dk-chip good">毎ターン +{f.esc}</span>}
                            {(f.interim || f.pledge) && <span className="dk-chip good">傷 {f.interim && f.pledge ? 4 : 2}倍</span>}
                            {f.dbl > 0 && <span className="dk-chip good">次の札 2回</span>}
                            {f.withhold && <span className="dk-chip good">次の札は保留</span>}
                            {f.delayed.length > 0 && <span className="dk-chip good">次のターンに効く {f.delayed.length}</span>}
                            {f.withstand && <span className="dk-chip good">耐える</span>}
                            {f.defer && <span className="dk-chip good">傷は先送り</span>}
                            {f.dl > 0 && <span className="dk-chip vow">締め切り あと{f.dl}</span>}
                            {f.half && <span className="dk-chip bad">傷 半分</span>}
                            {myDebt > 0 && <span className="dk-chip bad">借り {myDebt}(あと{Math.min(...f.debts.map(d => d.t))})</span>}
                            {f.dot > 0 && <span className="dk-chip bad">悪化 {f.dot}</span>}
                            {f.fCancel && <span className="dk-chip bad">最初の札は不発</span>}
                            {f.fPost && <span className="dk-chip bad">最初の札は延期</span>}
                            {f.sur && f.played === 0 && <span className="dk-chip bad">最初の札 気力+1</span>}
                            {f.noAtk && <span className="dk-chip bad">攻の札 禁止</span>}
                            {f.cap > 0 && <span className="dk-chip bad">札は{f.cap}枚まで</span>}
                            {run.relics.map(r => <span key={r} className="dk-chip">{RELIC[r].ja}</span>)}
                        </div>
                    </div>
                </div>
                <div className="dk-ctl">
                    <div className="dk-en"><b className={f.en ? '' : 'zero'} data-energy={f.en}>{f.en}</b>気力</div>
                    <div className="dk-pile">山 {f.draw.length} ・ 捨て {f.disc.length + f.used.length}{f.exh.length ? ` ・ 使い切り ${f.exh.length}` : ''}<br />{f.turn}ターンめ</div>
                    <button className={`dk-end${anyPlay ? '' : ' go'}`} onClick={() => { snd('whoosh', 0, { vol: .5 }); act(() => endTurn(run)); }} data-end>ターンを終える</button>
                </div>
                <div className="dk-hand" data-hand>
                    {f.hand.map(c => cardFace(c, f.pend === c.id ? 'pend' : f.pend != null ? (canUp(c) ? 'tgt' : 'no') : canPlay(run, c) ? '' : 'no', () => tapCard(c)))}
                </div>
            </>
        );
    } else if (run.phase === 'reward') {
        body = (
            <div className="dk-page mid" data-deck="reward">
                <div className="dk-kick">倒した</div>
                <h2>札を {run.picks > 1 ? `${run.picks}枚` : '1枚'} 選ぶ</h2>
                <p className="dk-lead">白い札は まだ取り戻していない言葉。<br />長押しで 例文が読める。</p>
                <div className="dk-row3">{run.offer.map((c, i) => cardFace(c, 'big', () => { if (held.current) { held.current = false; return; } snd('chime'); act(() => takeCard(run, i)); }, { 'data-offer': i }))}</div>
                <button className="dk-sub" onClick={() => { snd('click'); act(() => takeCard(run, -1)); }} data-skip>取らずに進む</button>
                {own}
            </div>
        );
    } else if (run.phase === 'relic') {
        body = (
            <div className="dk-page mid" data-deck="relic">
                <div className="dk-kick">{NODES[run.node] === 'elite' ? '強敵のごほうび' : 'ごほうび'}</div>
                <h2>持ち物を 1つ 選ぶ</h2>
                <p className="dk-lead">旅の間 ずっと効く。いまの札と 組み合わせて選ぶ。</p>
                {run.relicOffer.map((r, i) => <button key={r} className="dk-opt" onClick={() => { snd('chime'); act(() => takeRelic(run, i)); }} data-relic={r}><b>{RELIC[r].ja}</b><span>{RELIC[r].d}</span></button>)}
                <div className="dk-grid">{run.deck.map(c => cardFace(c, 'small', () => { held.current = false; }))}</div>
                {own}
            </div>
        );
    } else if (run.phase === 'rest') {
        body = (
            <div className="dk-page mid" data-deck="rest">
                <div className="dk-kick">泉</div>
                <h2>ぬしの前に 1つだけ</h2>
                <p className="dk-lead">体力 {run.hp} / {run.max}</p>
                <button className="dk-opt" onClick={() => { snd('heal'); act(() => rest(run, 'heal')); }} data-rest="heal"><b>休む</b><span>体力 +{REST_HEAL}</span></button>
                <button className="dk-opt" onClick={() => { snd('click'); act(() => rest(run, 'up')); }} data-rest="up"><b>みがく</b><span>札を1枚 選んで 1段強くする(数字が1.5倍、数字の無い札は 気力 -1)</span></button>
                <button className="dk-opt" onClick={() => { snd('click'); act(() => rest(run, 'cut')); }} data-rest="cut"><b>手放す</b><span>札を1枚 選んで 山から外す(強い札が 早く回って来る)</span></button>
            </div>
        );
    } else if (run.phase === 'pick') {
        body = (
            <div className="dk-page" data-deck="pick">
                <div className="dk-kick">泉</div>
                <h2>{run.pickMode === 'up' ? 'みがく札を選ぶ' : '手放す札を選ぶ'}</h2>
                <div className="dk-grid">{run.deck.map(c => cardFace(c, `small${run.pickMode === 'up' && !canUp(c) ? ' no' : ''}`, () => { if (held.current) { held.current = false; return; } snd('ok'); act(() => pickCard(run, c.id)); }))}</div>
                <button className="dk-sub" onClick={() => act(() => pickBack(run))}>もどる</button>
            </div>
        );
    } else {
        const win = run.phase === 'win', ws = Object.keys(run.book).filter(w => dict.current.has(w)), reach = win ? 6 : run.node, fresh2 = ws.filter(w => newly.current.has(w));
        body = (
            <div className="dk-page" data-deck={run.phase} data-words={ws.length} data-new={fresh2.length}>
                <div className="dk-kick">{win ? 'ぬしを倒した' : `${NODE_JA[NODES[run.node]]}で 倒れた`}</div>
                <h1>{win ? '言葉は 戻った' : 'もう一度'}</h1>
                <div className="dk-nums">
                    <div><em>{fresh2.length ? '新しく' : ''}</em><b>+{fresh2.length}</b><span>取り戻した言葉</span></div>
                    <div><em>{fresh.best ? '記録' : ''}</em><b>{reach}/6</b><span>進んだ場所</span></div>
                    <div><em>{fresh.fast ? '最短' : ''}</em><b>{run.turns}</b><span>ターン</span></div>
                    <div><em /><b>{run.kept}</b><span>守った誓い</span></div>
                </div>
                {count}
                <button className="dk-go" onClick={() => start(run.partner)} data-again>もう1回 旅に出る</button>
                <button className="dk-sub" onClick={() => { R.current = null; tune(false); bump(); }} data-change>相棒を変える</button>
                <p className="dk-hint">この旅で 効き方を見た言葉。次の旅では 色と意味が付いている。</p>
                <ul className="dk-book">{[...fresh2, ...ws.filter(w => !newly.current.has(w))].map(w => <li key={w}><b>{w}</b> = <i>{run.dict[w]?.j}</i>{newly.current.has(w) && <u>新</u>}<br />{descOf(w)}</li>)}</ul>
            </div>
        );
    }

    return (
        <div className="dk" ref={root} data-fx-root>
            <style>{CSS}</style>
            <div className="dk-col">
                {top}
                {body}
                {flash && <div key={flash.k} className="dk-flash">{flash.t}</div>}
                {peekBox}
            </div>
        </div>
    );
}
