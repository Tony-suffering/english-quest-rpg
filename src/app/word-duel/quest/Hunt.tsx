'use client';

import { BACK } from '@/app/word-duel/backBtn';
import Shout from './Shout';
import Smash, { type SmashResult } from './Smash';
import { micClose } from './voiceMic';
import { lineOf, type Mood } from './voice';
import LastLine, { ScoreMove } from './LastLine';
import { fetchP5, pickP5, type P5 } from './part5';
import { measure } from '@/components/toeic/scoreMeter';
import { useEffect, useRef, useState } from 'react';
import { strike, burst, confetti, fxEl, rim, shake, levelFx } from './Fx';
import type { SkQ } from './Skirmish';
import { loadStars, markStar, starsIn, starCount, STAR_MAX } from './wordStars';
import { BETS, PLAYS_KEY, TURNS, huntPlays, damage, firstTiers, nextTier, type Tier } from './huntRules';
import Fit from '../Fit';

/**
 * 駆け引き: 野生との勝負(2026-12-12 本人「なんかつまんないんだよなあ まだまだ」)。
 * 前の一騎(Skirmish.tsx)は、出された単語の意味を3択で2問当てるだけで、決めることも失うものも無かった。仲間を集めても戦いに出なかった。
 *   1. 隊の3体が言葉を1枚ずつ持つ。難しい言葉ほど威力が大きい。どれで攻めるかを選ぶ
 *   2. 3手で倒せないと逃げられる。外した子はこの勝負では倒れる
 *   3. 手を余らせて倒すと、仲間にするか、もう1語に賭けるかを選べる。当てれば石と色違いの抽選、外すと逃げられる
 * 前の一騎は消していない(名無しの子と、メニューの切りかえで使う)。数字は huntRules.ts。
 */
export type HuntUnit = { id: string; name: string; img: string; el: string; color: string; lv: number; edge: number; shiny?: boolean };
/** dug = とどめで岩を割って出てきた石 */
export type HuntExtra = { stones: number; shiny: boolean; dug?: number };
type Seat = { tier: Tier; q: SkQ; down: boolean };
type Ask = { seat: number | null; q: SkQ; pw: number };   // seat が null = 賭けの1語

const GOLD = '#F6C85F';
/** 速さと連(2026-12-18 本人「俺は直しを望んでない。面白さを望んでいる」): 知っている言葉は1秒で答えが出て、あとは演出を見るだけだった。
 *  会心 = 言葉が出てから CRIT_MS 以内に当てると 威力 1.5倍。連 = 当て続けた数。勝負をまたいで積み上がり、外すと 0 に戻る。5連ごとに石 */
const CRIT_MS = 2000, CHAIN_KEY = 'duel:quest:chain:v1', CHAIN_STONES = 2;
const loadChain = (): { n: number; best: number } => { try { const v = JSON.parse(localStorage.getItem(CHAIN_KEY) || '{}'); return { n: Number(v.n) || 0, best: Number(v.best) || 0 }; } catch { return { n: 0, best: 0 }; } };
const saveChain = (c: { n: number; best: number }) => { try { localStorage.setItem(CHAIN_KEY, JSON.stringify(c)); } catch { /* 書けなくても続く */ } };
/** 外した文を取り返した時の石 / 一文を外した時に戻る体力 */
const BACK_STONES = 5, LINE_BACK = 40;
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const num = '"Arial Black", Arial, sans-serif';
const SHINY = 'hue-rotate(150deg) saturate(1.5) brightness(1.08)';

/** はじめの5回は、選ぶ画面の1行で 決まりを1つずつ教える(2026-12 の通し見で「数字の意味」「星3つの意味」が伝わっていなかった) */
const HOWTO = [`数字は威力。${TURNS}手で 相手の体力を 0にしろ`, '意味が分かる言葉を選べ。当てると 威力の分だけ削れる', '外すと その子は倒れる。迷ったら 分かる言葉', '当てた言葉に 星がつく。別の日に当てると 星が増える', '星が増えるほど 威力が上がる。星3つで いちばん強い'];
/** 負けた時の経験。当てた言葉の分だけ増える(勝ちの30は こえない) */
export const lossXp = (right: number) => 10 + 5 * Math.min(3, right);

export default function Hunt({ mon, team, hp0, draw, bg, onDone, say, sfx, plus = 0, seek, hot, skip }: {
    /** 英語をとばす */ skip?: boolean;
    /** 連の熱で 言葉が上がっている帯(600〜900)。この土地の帯のままなら 無し */
    hot?: number;
    /** さがしている言葉(止まった物を動かす言葉)。手に出たら 印をつける */
    seek?: string;
    /** 追い風の笛: 手数を足す */
    plus?: number;
    mon: { name: string; img: string; el: string; color: string; lv: number; shiny?: boolean; had: boolean; trait?: string };
    team: HuntUnit[];
    hp0: number;
    draw: (tier: Tier) => SkQ;
    bg: string;
    onDone: (win: boolean, qs: SkQ[], right: string[], wrong: string[], extra: HuntExtra) => void;
    say: (id: string) => void;
    sfx: (n: string) => void;
}) {
    // はじめの2回は20秒。何をする画面か分かる前に時間切れにしない
    const [plays] = useState(huntPlays);
    useEffect(() => { try { localStorage.setItem(PLAYS_KEY, String(plays + 1)); } catch { /* 書けなくても続く */ } }, [plays]);
    const limit = plays < 2 ? 20000 : 7000;
    const [seats, setSeats] = useState<Seat[]>(() => firstTiers(team.length).map(tier => ({ tier, q: draw(tier), down: false })));
    const [hp, setHp] = useState(hp0);
    // 言葉の星: 覚えた言葉ほど強い。この勝負で増えた・落ちた星は 結びの画面に並べる
    const [stars, setStars] = useState(loadStars);
    const [grew, setGrew] = useState<{ w: string; from: number; to: number }[]>([]);
    const star = (id: string, w: string, ok: boolean) => { const ch = markStar(id, ok); if (ch.to !== ch.from) { setStars(loadStars()); setGrew(g => [...g.filter(x => x.w !== w), { w, ...ch }]); } return ch; };
    const [turns, setTurns] = useState(TURNS + plus);
    const [ask, setAsk] = useState<Ask | null>(null);
    const [pick, setPick] = useState<string | null | undefined>(undefined);   // undefined = まだ / null = 時間切れ
    const [phase, setPhase] = useState<'choose' | 'ask' | 'last' | 'bet' | 'end'>('choose');
    const [bet, setBet] = useState(0);           // 当てた賭けの数
    const [stones, setStones] = useState(0);
    const [shiny, setShiny] = useState(!!mon.shiny);
    const [end, setEnd] = useState<{ win: boolean; t: string; s: string } | null>(null);
    const used = useRef<SkQ[]>([]), right = useRef<string[]>([]), wrong = useRef<string[]>([]);
    const done = useRef(false), locked = useRef(false), timers = useRef<number[]>([]), clock = useRef<number | null>(null);
    const monRef = useRef<HTMLImageElement | null>(null), meRef = useRef<HTMLImageElement | null>(null), rootRef = useRef<HTMLDivElement | null>(null);
    const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
    const [chain, setChain] = useState(loadChain), askAt = useRef(0), bonus = useRef(0);
    const [flash, setFlash] = useState<{ k: number; t: string; s: string; bad?: boolean } | null>(null);
    const pop = (t: string, s: string, bad = false) => { const k = Date.now(); setFlash({ k, t, s, bad }); later(() => setFlash(f => (f && f.k === k ? null : f)), 1100); };
    /** 当てた・外したを 連に入れる。返すのは 新しい連の数 */
    const chainUp = (ok: boolean) => {
        const c = loadChain();
        if (!ok) { if (c.n >= 3) pop(`${c.n}連 が切れた`, c.n >= c.best ? 'いままでで いちばん長かった' : `最高は ${c.best}連`, true); const n = { n: 0, best: c.best }; saveChain(n); setChain(n); return 0; }
        const n = { n: c.n + 1, best: Math.max(c.best, c.n + 1) }; saveChain(n); setChain(n);
        if (n.n % 5 === 0) { bonus.current += CHAIN_STONES; later(() => { pop(`${n.n}連`, `ことだま +${CHAIN_STONES}`); sfx('heal'); }, 500); }
        return n.n;
    };
    useEffect(() => { const t = timers.current; return () => { t.forEach(x => window.clearTimeout(x)); if (clock.current) window.clearTimeout(clock.current); }; }, []);

    const finish = (win: boolean, t: string, s: string, extra: HuntExtra, ms: number) => {
        if (done.current) return; done.current = true;
        { const m = measure(); if (!m.thin && !score0.thin && m.total > score0.total) setScore1(m.total); }
        setPhase('end'); setEnd({ win, t, s });
        sfx(win ? 'win' : 'end');
        later(() => onDone(win, used.current, right.current, wrong.current, { ...extra, stones: extra.stones + bonus.current, dug: dug.current }), ms);
    };
    useEffect(() => { if (skip && !done.current) finish(true, '勝利', '', { stones: 0, shiny }, 900); }, [skip]);   // eslint-disable-line react-hooks/exhaustive-deps
    const open = (a: Ask) => { if (locked.current) return; locked.current = true; used.current.push(a.q); setAsk(a); setPick(undefined); setPhase('ask'); askAt.current = performance.now() + 250; };
    const choose = (k: number) => { const s = seats[k], u = team[k]; if (phase !== 'choose' || s.down) return; speak(u.id, 'pick'); open({ seat: k, q: s.q, pw: damage(s.tier, u.edge, u.lv, mon.lv, starsIn(stars, s.q.id)) }); };
    const gamble = () => { if (phase !== 'bet') return; sfx('ward'); open({ seat: null, q: draw(2), pw: BETS[bet].stones }); };
    const take = () => {
        if (phase !== 'bet') return;
        const m = monRef.current; if (m) burst(m, fxEl(team[0].el), 3);
        finish(true, '勝利', stones ? `ことだま +${stones} を持ち帰る` : mon.had ? '隊のみんなに経験' : '白い札を かざす', { stones, shiny }, 900);
    };

    /** とどめの一語: 覚えた英語を 自分の声(か長押し)で言って、相手を閉じこめた岩ごと割る(2026-12-17)。1つの勝負に1回だけ */
    const [fin, setFin] = useState<{ word: string; color: string; go: (r: SmashResult) => void } | null>(null), dug = useRef(0);
    useEffect(() => () => micClose(), []);
    /** とどめの一文(2026-12-22): 追いつめたら TOEIC Part 5 が1問。はじめの2回は、勝負の形を覚えるまで出さない。1つの勝負に1回だけ */
    const p5 = useRef<P5[]>([]), lined = useRef(plays < 2);
    const [last, setLast] = useState<{ q: P5; again: boolean; color: string; on: (r: { ok: boolean; word: string; back: boolean }) => void } | null>(null);
    const [score0] = useState(() => measure()), [score1, setScore1] = useState<number | null>(null);
    useEffect(() => { if (!lined.current) fetchP5().then(q => { p5.current = q; }).catch(() => { /* 取れなければ 前の形のまま とどめへ */ }); }, []);
    const [shout, setShout] = useState<{ id: string; img: string; word: string; color: string; stars: number; k: number } | null>(null);
    const [line, setLine] = useState(''); const lineN = useRef(Math.floor(Math.random() * 9));
    const speak = (id: string, m: Mood) => setLine(lineOf(id, m, lineN.current++));
    const answer = (c: string | null) => {
        if (!ask || pick !== undefined || done.current) return;
        if (clock.current) { window.clearTimeout(clock.current); clock.current = null; }
        setPick(c);
        const ok = c === ask.q.ja;
        (ok ? right : wrong).current.push(ask.q.id);
        const ch = star(ask.q.id, ask.q.word, ok);
        const fast = ok && performance.now() - askAt.current <= CRIT_MS, cn = chainUp(ok);
        const unit = team[ask.seat ?? 0], root = rootRef.current;
        speak(unit.id, ok ? (ch.to >= STAR_MAX && ch.to > ch.from ? 'max' : ch.to > ch.from ? 'star' : 'hit') : ch.to < ch.from ? 'fall' : 'miss');

        // ── 賭けの1語 ──
        if (ask.seat === null) {
            const b = BETS[bet];
            if (!ok) {
                sfx('die'); rim('#EF4444', 700); shake(root, 2);
                later(() => finish(false, '逃げられた', stones ? `ことだま ${stones}こも いっしょに消えた` : `${mon.name}は 草むらへ消えた`, { stones: 0, shiny: false }, 1500), 1700);
                return;
            }
            const st = stones + b.stones, hit = !shiny && Math.random() < b.shiny, left = turns - 1;
            sfx('strike'); setStones(st); setTurns(left); setBet(bet + 1);
            if (monRef.current) burst(monRef.current, 'light', 3, `ことだま +${b.stones}`);
            if (hit) later(() => { setShiny(true); if (left > 0 && bet + 1 < BETS.length) sfx('win');   /* このあと すぐ結びで鳴る時は ここでは鳴らさない(勝ちの音が2回 続いていた) */ if (monRef.current) { levelFx(monRef.current); burst(monRef.current, 'spirit', 3, '色が変わった'); } confetti('spirit', 40); }, 900);
            later(() => {
                locked.current = false;
                if (left > 0 && bet + 1 < BETS.length) { setAsk(null); setPhase('bet'); }
                else finish(true, '賭けに勝った', `ことだま +${st}${hit || (shiny && !mon.shiny) ? ' ・ 色違い' : ''}`, { stones: st, shiny: shiny || hit }, 1200);
            }, hit ? 2500 : 1300);
            return;
        }

        // ── ふつうの攻め ──
        const seat = ask.seat, left = turns - 1;
        setTurns(left);
        if (ok) {
            const pw = fast ? Math.round(ask.pw * 1.5) : ask.pw;
            const now = Math.max(0, hp - pw);
            if (fast) rim(GOLD, 500);   // 会心の字は 当たった数字のほうに出す(まんなかにも出すと 技の絵・数字・字の3つが重なって読めなかった)
            if (now <= 0) {
                const smash = (word: string) => {
                    setPhase('ask');
                    setFin({ word, color: unit.color, go: r => {
                        setFin(null); setHp(0); dug.current += r.dug; locked.current = false;
                        if (left > 0 && plays >= 5) { setAsk(null); setPhase('bet'); return; }   // 2026-12-25 本人「これが いみふ」: 賭けは 5戦めから。それまでは そのまま仲間になる
                        finish(true, '勝利', mon.had ? '隊のみんなに経験' : '白い札を かざす', { stones: 0, shiny }, 900);
                    } });
                };
                const line = lined.current ? null : pickP5(p5.current);
                if (!line) { smash(ask.q.word); return; }
                lined.current = true;   // 音は 当たる瞬間に strike() が鳴らす(押した時に先に鳴らさない)
                strike(meRef.current, monRef.current, fxEl(unit.el), { power: 3, text: fast ? `会心 ${pw}` : String(pw), root });
                later(() => setHp(1), 420);
                const seat = ask.seat;
                later(() => { setPhase('last'); setLast({ ...line, color: unit.color, on: r => {
                    setLast(null);
                    if (r.ok) { if (r.back) { bonus.current += BACK_STONES; pop('取り返した', `ことだま +${BACK_STONES}`); } smash(r.word); return; }
                    // 外した: 相手が息を吹き返す。手が残っていなければ 1手だけ足す(ここで負けにはしない)
                    sfx('die'); setHp(Math.min(hp0, LINE_BACK)); if (left <= 0) setTurns(1);
                    pop('息を吹き返した', `体力 ${Math.min(hp0, LINE_BACK)}`, true);
                    locked.current = false;
                    setSeats(a => a.map((s, k) => { if (k !== seat) return s; const tier = nextTier(a.filter((x, j) => j !== seat && !x.down).map(x => x.tier)); return { tier, q: draw(tier), down: false }; }));
                    setAsk(null); setPhase('choose');
                } }); }, 1000);
                return;
            }
            setShout({ id: unit.id, img: unit.img, word: ask.q.word, color: unit.color, stars: ch.to, k: Date.now() }); later(() => setShout(null), 820);   // 当てた英語を その子が叫ぶ
            strike(meRef.current, monRef.current, fxEl(unit.el), { power: fast || ask.pw >= 75 ? 3 : ask.pw >= 50 ? 2 : 1, text: fast ? `会心 ${pw}` : String(pw), root });   // ゆれは 当たった時の1回だけ
            if (ch.to > ch.from) later(() => { if (meRef.current) burst(meRef.current, 'light', ch.to >= STAR_MAX ? 3 : 2, ch.to >= STAR_MAX ? '極めた' : `星 ${ch.to}`); if (ch.to >= STAR_MAX) sfx('win'); }, 650);
            later(() => setHp(now), 420);
            later(() => {
                locked.current = false;
                if (left <= 0) { finish(false, now <= 25 ? '惜しい' : '逃げられた', `体力 のこり ${now}。${mon.name}は 草むらへ消えた`, { stones: 0, shiny: false }, 1400); return; }
                setSeats(a => a.map((s, k) => { if (k !== seat) return s; const tier = nextTier(a.filter((x, j) => j !== seat && !x.down).map(x => x.tier)); return { tier, q: draw(tier), down: false }; }));
                setAsk(null); setPhase('choose');
            }, cn >= 3 ? 820 : 1000);   // 連が続いている時は 間をつめる
        } else {
            strike(monRef.current, meRef.current, fxEl(mon.el), { power: 2, text: ch.to < ch.from ? '星 -1' : c === null ? '時間切れ' : 'ちがう', hurt: true, root });
            const alive = seats.filter((s, k) => k !== seat && !s.down).length;
            setSeats(a => a.map((s, k) => (k === seat ? { ...s, down: true } : s)));
            later(() => {
                locked.current = false;
                if (left <= 0 || alive === 0) { finish(false, hp <= 25 ? '惜しい' : '逃げられた', `体力 のこり ${hp}。${mon.name}は 草むらへ消えた`, { stones: 0, shiny: false }, 1400); return; }
                setAsk(null); setPhase('choose');
            }, 2100);
        }
    };
    // 言葉を選んだら声と時間。画面を離れている間は時間切れにしない
    const answerRef = useRef(answer); answerRef.current = answer;
    useEffect(() => {
        if (!ask) return;
        const v = window.setTimeout(() => say(ask.q.id), 200);
        const tmo = () => { if (document.hidden) { clock.current = window.setTimeout(tmo, limit); return; } answerRef.current(null); };
        clock.current = window.setTimeout(tmo, limit + 250);
        return () => { window.clearTimeout(v); if (clock.current) window.clearTimeout(clock.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ask]);

    const answered = pick !== undefined, ok = answered && pick === ask?.q.ja;
    const q = ask?.q, me = team[ask?.seat ?? Math.max(0, seats.findIndex(s => !s.down))], isBet = !!ask && ask.seat === null;
    const monF = `${shiny ? SHINY + ' ' : ''}drop-shadow(0 10px 18px rgba(0,0,0,.7))`;
    return (
        <Fit h={560} z={115}>
        <div data-skirmish data-hunt={phase} style={{ position: 'fixed', inset: 0, zIndex: 115, overflow: 'hidden', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', animation: 'hu-in .25s ease-out both' }}>
            <style>{CSS}</style>
            {fin && <Smash word={fin.word} color={fin.color} foe={mon.img} gems={2} sfx={n => sfx(n === 'win' ? 'ward' : n) /* 勝ちの音は 結びの1回だけ */} onDone={fin.go} />}
            {last && <LastLine key={last.q.k} q={last.q} again={last.again} color={last.color} onDone={last.on} />}
            {shout && <Shout key={shout.k} id={shout.id} img={shout.img} word={shout.word} color={shout.color} stars={shout.stars} low />}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: '50% 38%' }} />
            <div className="hu-shade" />
            {(phase === 'bet' || isBet) && <div className="hu-red" />}

            {flash && <div key={flash.k} data-hunt-flash={flash.t} style={{ position: 'absolute', left: 0, right: 0, top: 'calc(env(safe-area-inset-top) + 58px)', zIndex: 6, textAlign: 'center', pointerEvents: 'none', animation: 'hu-flash 1.1s ease-out both' }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, letterSpacing: 4, color: flash.bad ? '#FCA5A5' : '#FFF6C8', WebkitTextStroke: '1px #1C1917', textShadow: flash.bad ? '0 3px 0 #000' : `0 0 26px ${GOLD}, 0 3px 0 #000` }}>{flash.t}</div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#FFF8E2', textShadow: '0 1px 6px #000' }}>{flash.s}</div>
            </div>}
            <div ref={rootRef} className="hu-root">
                <div className="hu-top">
                    <button data-sk-flee data-own-sfx disabled={phase !== 'choose'} onClick={() => finish(false, '逃げた', `${mon.name}は 草むらへ消えた`, { stones: 0, shiny: false }, 900)} style={{ ...BACK, visibility: phase === 'choose' ? 'visible' : 'hidden' }}>逃げる</button>
                    <div data-hunt-chain={chain.n} key={`c${chain.n}`} style={{ display: 'flex', alignItems: 'baseline', gap: 4, padding: '4px 12px', borderRadius: 99, visibility: chain.n || hot || chain.best ? 'visible' : 'hidden', background: chain.n >= 5 ? 'linear-gradient(180deg, #F97316, #B91C1C)' : 'rgba(11,9,7,.7)', border: `1.5px solid ${chain.n >= 5 ? '#FDE68A' : chain.n >= 1 ? GOLD : 'rgba(255,246,200,.25)'}`, boxShadow: chain.n >= 5 ? '0 0 16px rgba(249,115,22,.8)' : 'none', animation: chain.n ? 'hu-chain .35s cubic-bezier(.2,1.6,.4,1) both' : undefined }}>
                        <b style={{ fontFamily: num, fontSize: 15 + Math.min(9, chain.n), lineHeight: 1, color: chain.n ? '#FFF8E2' : '#8d7f5d' }}>{chain.n}</b><span style={{ fontSize: 11.5, fontWeight: 900, color: chain.n >= 5 ? '#FFF8E2' : '#E8D9A8' }}>連</span>
                        {hot ? <span data-hunt-hot={hot} style={{ fontSize: 10.5, fontWeight: 900, color: '#FFF6C8', marginLeft: 3 }}>言葉 {hot}点級</span> : chain.best > chain.n && <span style={{ fontSize: 10, fontWeight: 800, color: '#C9BB94', marginLeft: 2 }}>最高 {chain.best}</span>}
                    </div>
                    <div data-hunt-turns={turns} style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '6px 12px', borderRadius: 99, background: 'rgba(11,9,7,.7)' }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: turns === 1 ? '#FCA5A5' : '#E8D9A8' }}>あと{turns}手</span>
                        {Array.from({ length: TURNS + plus }, (_, k) => <span key={k} style={{ width: 14, height: 14, borderRadius: '50%', border: `2px solid ${turns === 1 ? '#EF4444' : GOLD}`, background: k < turns ? (turns === 1 ? '#EF4444' : GOLD) : 'transparent', transition: 'all .25s' }} />)}
                    </div>
                </div>

                {/* 野生 */}
                <div className="hu-foe">
                    <div style={{ animation: end ? (end.win ? 'hu-down .8s ease-in both' : 'hu-away .9s ease-in both') : phase === 'bet' ? 'hu-dizzy 1.4s ease-in-out infinite' : 'hu-float 3s ease-in-out infinite' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img ref={monRef} data-hunt-mon src={mon.img} alt="" className="hu-mon" style={{ display: 'block', objectFit: 'contain', filter: monF, transition: 'filter .7s' }} />
                    </div>
                    <div className="hu-hp" style={{ marginTop: 6, padding: '6px 12px 8px', borderRadius: 14, background: 'rgba(11,9,7,.82)', border: `1px solid ${mon.color}` }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, fontSize: 13, fontWeight: 800 }}>
                            <span>{shiny ? <span style={{ color: GOLD }}>色違いの</span> : null}{mon.name}</span><span style={{ color: mon.color }}>{mon.el}</span><span style={{ fontSize: 11, color: '#C9BB94' }}>Lv {mon.lv}</span>
                            <span style={{ marginLeft: 'auto', fontSize: 11, color: '#C9BB94' }}>体力</span><span data-hunt-hp={hp} style={{ fontFamily: num, fontSize: 17 }}>{hp}</span>
                        </div>
                        <div style={{ height: 9, marginTop: 4, borderRadius: 9, background: 'rgba(255,255,255,.16)', overflow: 'hidden' }}><div style={{ height: '100%', width: `${hp / hp0 * 100}%`, borderRadius: 9, background: hp / hp0 > .5 ? '#4ADE80' : hp / hp0 > .25 ? GOLD : '#EF4444', transition: 'width .45s cubic-bezier(.2,.8,.2,1), background .3s' }} /></div>
                    </div>
                </div>

                <div className="hu-low">
                    {/* 選ぶ: 3体が言葉を1枚ずつ持つ */}
                    {phase === 'choose' && <>
                        <div style={{ textAlign: 'center', fontSize: 14, fontWeight: 900, marginBottom: 10, textShadow: '0 1px 4px #000' }}>{hot ? `連の熱で 言葉が ${hot}点級に上がった。外すと戻る` : plus ? '追い風の笛が鳴った。手が1つ多い' : plays < 5 ? HOWTO[plays] : seats.some(x => !x.down && starsIn(stars, x.q.id) > 0) ? '星のついた言葉は 君の武器。当てるほど強くなる' : 'どの言葉で攻める？'}</div>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                            {team.map((u, k) => {
                                const s = seats[k], sn = starsIn(stars, s.q.id), pw = damage(s.tier, u.edge, u.lv, mon.lv, sn), kill = !s.down && pw >= hp;
                                return (
                                    <button key={u.id} data-hunt-seat={k} data-tier={s.tier} data-word={s.q.id} data-stars={sn} disabled={s.down} onClick={() => choose(k)} className="hu-card" style={{ ['--c' as string]: u.color, borderColor: kill || sn >= STAR_MAX ? '#FFF6C8' : u.color, boxShadow: kill ? `0 0 22px ${GOLD}` : sn >= STAR_MAX ? `0 0 16px ${GOLD}, inset 0 0 18px rgba(246,200,95,.35)` : undefined, animationDelay: `${k * .06}s`, position: 'relative' }}>
                                        {seek === s.q.id && <span data-hunt-seek style={{ position: 'absolute', left: '50%', top: -11, transform: 'translateX(-50%)', whiteSpace: 'nowrap', padding: '2px 8px', borderRadius: 99, background: GOLD, color: '#1a1206', fontSize: 10, fontWeight: 900, letterSpacing: .5, boxShadow: `0 0 10px ${GOLD}` }}>さがしている言葉</span>}
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={u.img} alt={u.name} style={{ width: '100%', height: 'min(88px, 11vh)', objectFit: 'contain', transform: 'scaleX(-1)', filter: u.shiny ? SHINY : undefined }} className="hu-my" />
                                        <span key={s.q.id} className="hu-word" style={{ fontSize: `min(${s.q.word.length > 12 ? 13 : s.q.word.length > 9 ? 15 : 18}px, ${(40 / Math.max(...s.q.word.split(' ').map(x => x.length))).toFixed(2)}vw)`, color: sn >= STAR_MAX ? '#FFF6C8' : undefined, textShadow: sn >= STAR_MAX ? `0 0 10px ${GOLD}` : undefined }}>{s.q.word}</span>
                                        {!!s.q.band && <span data-word-band={s.q.band} style={{ fontSize: 10.5, fontWeight: 800, color: s.q.band >= 800 ? '#FCA5A5' : '#C9BB94' }}>{s.q.band}点の語</span>}
                                        <span aria-label={`星 ${sn}`} style={{ display: 'flex', justifyContent: 'center', gap: 3, height: 9 }}>{sn > 0 && Array.from({ length: STAR_MAX }, (_, i) => <i key={i} style={{ width: 8, height: 8, transform: 'rotate(45deg)', borderRadius: 1.5, background: i < sn ? GOLD : 'rgba(255,255,255,.18)', boxShadow: i < sn ? `0 0 6px ${GOLD}` : 'none' }} />)}</span>
                                        <span style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 4 }}><i style={{ fontStyle: 'normal', fontSize: 11, fontWeight: 800, color: '#C9BB94' }}>威力</i><b style={{ fontFamily: num, fontSize: 25, lineHeight: 1, color: s.tier === 2 ? '#FCA5A5' : s.tier === 1 ? GOLD : '#FFF8E2' }}>{pw}</b></span>
                                        <span style={{ fontSize: 11, fontWeight: 800, minHeight: 16, color: s.down ? '#FCA5A5' : u.edge > 0 ? '#86EFAC' : u.edge < 0 ? '#FCA5A5' : '#C9BB94' }}>{s.down ? '倒れた' : kill ? <span style={{ color: '#FFF6C8' }}>とどめ</span> : u.edge > 0 ? '有利' : u.edge < 0 ? '不利' : u.name}</span>
                                    </button>);
                            })}
                            {team.length < 3 && Array.from({ length: 3 - team.length }, (_, k) => <div key={`e${k}`} className="hu-card hu-empty"><span>次の仲間の席</span></div>)}
                        </div>
                    </>}

                    {/* 答える */}
                    {(phase === 'ask' || phase === 'last') && q && (
                        <div style={{ position: 'relative', visibility: phase === 'last' ? 'hidden' : undefined, animation: 'hu-word .28s cubic-bezier(.2,1.3,.4,1) both' }}>
                            {line && !isBet && <div key={line} data-hunt-line className="hu-line" style={{ borderColor: me.color }}><b style={{ color: me.color }}>{me.name}</b>{line}</div>}
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, minHeight: 84, padding: '8px 12px 12px', borderRadius: 16, background: 'linear-gradient(180deg, rgba(34,26,10,.96), rgba(14,11,5,.97))', border: `2px solid ${isBet ? '#EF4444' : me.color}`, animation: !answered && !isBet ? `hu-critglow ${CRIT_MS}ms linear .25s both` : undefined }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img ref={meRef} src={me.img} alt="" style={{ width: 62, height: 62, objectFit: 'contain', transform: 'scaleX(-1)', flex: 'none', filter: me.shiny ? SHINY : undefined }} />
                                <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
                                    <button data-sk-word onClick={() => say(q.id)} style={{ display: 'block', width: '100%', border: 'none', background: 'none', color: '#FFFDF2', fontFamily: serif, fontWeight: 900, fontSize: q.word.length > 14 ? 24 : q.word.length > 10 ? 29 : 35, cursor: 'pointer', padding: 0 }}>{q.word}</button>
                                    {/* 外した時の正しい訳は すぐ下の緑の札にある。ここでも言うと 低い画面で その札が下へはみ出す */}
                                    {answered && (ok || pick === null) && <div style={{ fontSize: 13.5, fontWeight: 800, color: ok ? '#86EFAC' : '#FCA5A5' }}>{ok ? q.ja : '時間切れ'}</div>}
                                    {answered && !ok && q.line && <div style={{ fontSize: 12, lineHeight: 1.45, color: '#E8D9A8' }}>{q.line}</div>}
                                </div>
                                <div style={{ flex: 'none', minWidth: 46, textAlign: 'center', fontFamily: num, fontSize: isBet ? 15 : 25, color: isBet ? '#FCA5A5' : GOLD }}>{isBet ? `ことだま+${ask.pw}` : ask.pw}</div>
                                <div style={{ position: 'absolute', left: 14, right: 14, bottom: 5, height: 4, borderRadius: 2, background: 'rgba(255,246,200,.15)', overflow: 'hidden' }}>{!answered && <div style={{ height: '100%', background: isBet ? '#EF4444' : GOLD, transformOrigin: '0 50%', animation: `hu-time ${limit}ms linear .25s both` }} />}</div>
                                {!answered && !isBet && <span style={{ position: 'absolute', right: 12, top: -11, whiteSpace: 'nowrap', padding: '2px 9px', borderRadius: 99, background: GOLD, color: '#1a1206', fontSize: 11, fontWeight: 900, letterSpacing: 1, boxShadow: `0 0 10px ${GOLD}`, pointerEvents: 'none', animation: `hu-critgo .2s linear ${CRIT_MS + 250}ms both` }}>いま当てると 会心</span>}
                                {!answered && !isBet && <div data-hunt-crit style={{ position: 'absolute', right: 14, bottom: 3, width: `calc((100% - 28px) * ${CRIT_MS / limit})`, height: 8, borderRadius: 3, border: '1.5px solid #FFF6C8', boxShadow: `0 0 8px ${GOLD}`, pointerEvents: 'none', animation: `hu-critgo .2s linear ${CRIT_MS + 250}ms both` }}></div>}
                            </div>
                            <div style={{ display: 'grid', gap: 7, marginTop: 9 }}>
                                {/* 外した時は例文が出て札が高くなるので、正解と選んだ物だけ残す(低い画面で下がはみ出さないように) */}
                                {q.choices.filter(c => !answered || ok || c === q.ja || c === pick).map(c => {
                                    const isRight = c === q.ja, mine = pick === c;
                                    const st: React.CSSProperties = !answered ? { borderColor: 'rgba(246,200,95,.75)', background: 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98))' }
                                        : isRight ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, rgba(21,128,61,.95), rgba(6,60,26,.98))' }
                                            : mine ? { borderColor: '#EF4444', background: 'linear-gradient(180deg, rgba(153,27,27,.95), rgba(69,10,10,.98))' } : { borderColor: 'rgba(255,246,200,.2)', background: 'rgba(20,14,4,.7)', opacity: .5 };
                                    return <button key={c} data-sk-choice={process.env.NODE_ENV !== 'production' ? (isRight ? 'right' : 'wrong') : undefined /* 正解の印は検査用。本番では出さない */} data-own-sfx disabled={answered} onClick={() => answer(c)} style={{ border: '2px solid', borderRadius: 13, minHeight: 46, padding: '6px 12px', color: '#fff', fontSize: 15.5, fontWeight: 800, lineHeight: 1.3, cursor: answered ? 'default' : 'pointer', fontFamily: 'inherit', ...st }}>{c}</button>;
                                })}
                            </div>
                        </div>
                    )}

                    {/* 手を余らせて倒した: 仲間にするか、賭けるか */}
                    {phase === 'bet' && (
                        <div data-hunt-bet={bet} style={{ textAlign: 'center', animation: 'hu-word .35s cubic-bezier(.2,1.3,.4,1) both' }}>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 1, whiteSpace: 'nowrap', textShadow: '0 2px 8px #000' }}>{bet ? 'もう1語 いくか？' : '追いつめた。ここで やめるか？'}</div>
                            {stones > 0 && <div style={{ marginTop: 2, fontSize: 14, fontWeight: 900, color: GOLD }}>いま ことだま +{stones}</div>}
                            <button data-hunt-gamble data-own-sfx onClick={gamble} className="hu-bet">
                                <span style={{ fontFamily: serif, fontSize: 19, fontWeight: 900, letterSpacing: 2 }}>もう1問、難しい言葉に いどむ</span>
                                <span style={{ fontSize: 13, fontWeight: 800 }}>当たり: ことだま +{BETS[bet].stones}{shiny ? '' : ` ・ ${Math.round(BETS[bet].shiny * 100)}%で 色違い(色を抜かれなかった子)`}</span>
                                <span style={{ fontSize: 13, fontWeight: 800, color: '#FECACA' }}>はずれ: {mon.had ? 'ことだまも経験も消える' : `${mon.name}に 逃げられる`}</span>
                            </button>
                            <button data-hunt-take data-own-sfx onClick={take} className="hu-take">{mon.had ? 'ここで勝つ' : '仲間にする'}</button>
                        </div>
                    )}

                    {phase === 'end' && end && (
                        <div style={{ textAlign: 'center', paddingTop: 26, animation: 'hu-word .35s cubic-bezier(.2,1.4,.4,1) both' }}>
                            <div data-hunt-end={end.win ? 'win' : 'lose'} style={{ fontFamily: serif, fontWeight: 900, fontSize: 34, letterSpacing: 5, color: end.win ? '#FFF6C8' : '#E8D9A8', textShadow: end.win ? `0 0 24px ${GOLD}, 0 2px 0 #000` : '0 2px 0 #000' }}>{end.t}</div>
                            <div style={{ marginTop: 6, fontSize: 14, fontWeight: 800, color: '#E8D9A8' }}>{end.s}</div>
                            {!end.win && right.current.length > 0 && <div data-hunt-kept style={{ marginTop: 8, fontSize: 13.5, fontWeight: 900, color: GOLD }}>当てた言葉は残る ・ 経験 +{lossXp(new Set(right.current).size)}</div>}
                            {score1 !== null && <div style={{ marginTop: 12 }}><ScoreMove from={score0.total} to={score1} /></div>}
                            {grew.length > 0 && (
                                <div data-hunt-stars style={{ display: 'inline-grid', gap: 4, marginTop: 12, padding: '8px 14px', borderRadius: 14, background: 'rgba(11,9,7,.78)', border: '1px solid rgba(246,200,95,.5)', textAlign: 'left' }}>
                                    {grew.slice(-4).map(g => (
                                        <div key={g.w} data-star-word={g.to} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 900, color: g.to > g.from ? '#FFF8E2' : '#FCA5A5' }}>
                                            <span style={{ display: 'flex', gap: 3 }}>{Array.from({ length: STAR_MAX }, (_, i) => <i key={i} style={{ width: 9, height: 9, transform: 'rotate(45deg)', borderRadius: 1.5, background: i < g.to ? GOLD : 'rgba(255,255,255,.18)', boxShadow: i < g.to ? `0 0 6px ${GOLD}` : 'none' }} />)}</span>
                                            <span style={{ fontFamily: serif, fontSize: 16 }}>{g.w}</span>
                                            <span style={{ fontSize: 11.5, color: g.to > g.from ? GOLD : '#FCA5A5' }}>{g.to < g.from ? '星が落ちた' : g.to >= STAR_MAX ? '極めた。いちばん強い' : g.to === 1 ? '覚えた。あした当てると 星2つ' : 'あした当てると 極まる'}</span>
                                        </div>
                                    ))}
                                    <div style={{ fontSize: 11, color: '#C9BB94' }}>星つきの言葉 {starCount(stars).any} ・ 極めた言葉 {starCount(stars).full}</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
        </Fit>
    );
}

const CSS = `
.hu-line { position: absolute; left: 8px; bottom: 100%; z-index: 2; pointer-events: none; display: inline-flex; align-items: baseline; gap: 8px; max-width: calc(100% - 16px); margin: 0 0 6px; white-space: nowrap; padding: 5px 12px 6px; border-radius: 13px 13px 13px 3px; border: 1.5px solid; background: rgba(11,9,7,.92); font-size: 14px; font-weight: 900; line-height: 1.3; animation: hu-word .25s cubic-bezier(.2,1.5,.4,1) both; }
.hu-line b { font-size: 10.5px; letter-spacing: 1px; flex: none; }
.hu-root { position: relative; max-width: 460px; height: 100%; margin: 0 auto; padding: calc(env(safe-area-inset-top) + 10px) 14px calc(env(safe-area-inset-bottom) + 14px); box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden }
.hu-low { flex: none; height: 268px }
.hu-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(8,6,2,.5), rgba(8,6,2,0) 14%, rgba(8,6,2,0) 44%, rgba(8,6,2,.85) 72%, rgba(8,6,2,.95)) }
.hu-red { position: absolute; inset: 0; background: radial-gradient(circle at 50% 30%, transparent 30%, rgba(48,6,10,.6) 92%); animation: hu-in .5s both }
.hu-top { display: flex; align-items: center; justify-content: space-between; flex: none }
.hu-foe { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center }
.hu-mon { width: min(230px, 26vh); height: min(230px, 26vh) }
.hu-hp { width: min(300px, 80%) }
.hu-card { flex: 1 1 0; min-width: 0; max-width: 144px; height: 226px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; padding: 8px 5px 8px; border: 2px solid var(--c); border-radius: 14px; color: #FFF8E2; background: linear-gradient(180deg, color-mix(in srgb, var(--c) 48%, #14100a), #14100a 62%); cursor: pointer; font-family: inherit; text-align: center; animation: hu-word .3s cubic-bezier(.2,1.3,.4,1) both; transition: translate .15s }
.hu-card:hover:not(:disabled) { translate: 0 -5px }
.hu-card:active:not(:disabled) { translate: 0 2px }
.hu-card:disabled { filter: grayscale(1) brightness(.55); cursor: default }
.hu-card.hu-empty { --c: rgba(255,246,200,.3); border-style: dashed; background: rgba(11,9,7,.45); justify-content: center; font-size: 12px; font-weight: 800; color: #C9BB94; cursor: default }
.hu-word { font-family: Georgia, serif; font-weight: 900; line-height: 1.15; min-height: 38px; display: flex; align-items: center; justify-content: center; overflow-wrap: anywhere; animation: hu-word .3s both }
.hu-bet { display: grid; gap: 3px; width: 100%; margin-top: 10px; padding: 12px; border-radius: 16px; border: 1.5px solid #E5797B; color: #FFF8E2; background: linear-gradient(180deg, rgba(92,18,22,.94), rgba(34,8,10,.96)); box-shadow: inset 0 1px 0 rgba(255,210,200,.22), 0 6px 18px rgba(0,0,0,.45); cursor: pointer; font-family: inherit }
.hu-bet:hover { border-color: #FCA5A5 }
.hu-take { width: 100%; min-height: 54px; margin-top: 10px; border-radius: 16px; border: 2px solid #FFF6C8; background: linear-gradient(180deg, #FFE9A8, ${GOLD}); color: #2A1A02; font-weight: 900; font-size: 18px; letter-spacing: 3px; cursor: pointer; font-family: inherit }
@media (max-height: 640px) { .hu-low { height: 250px } .hu-card { height: 208px } }
/* 相手を上に寄せる。真ん中だと 体力の札に 相棒の一言が重なった(スマホの縦並びだけ。PC の2列では 一言は左の列にある) */
@media (max-height: 640px) and (max-width: 899px) { .hu-foe { justify-content: flex-start; padding-top: 2px } }
/* PC: 左に自分の札と問題、右に相手を大きく。スマホの縦並びを真ん中に置いただけで、相手と問題が離れ、問題は下に張りついていた(2026-12-22 本人「レイアウト」) */
@media (min-width: 900px) {
  .hu-root { max-width: min(1180px, 92vw); padding: 22px 0 26px; display: grid; grid-template-columns: minmax(0, 520px) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); column-gap: 40px }
  .hu-top { grid-column: 1 / -1 }
  .hu-low { grid-column: 1; grid-row: 2; align-self: center; height: auto; min-height: 350px }
  .hu-foe { grid-column: 2; grid-row: 2 }
  .hu-low { animation: hu-side .45s .12s cubic-bezier(.2,.9,.3,1) both }
  .hu-mon { width: min(440px, 56vh, 36vw); height: min(440px, 56vh, 36vw) }
  .hu-hp { width: min(360px, 90%) }
  .hu-card { height: 290px; max-width: 170px; padding: 12px 8px }
  .hu-my { height: 120px !important }
  .hu-shade { background: linear-gradient(90deg, rgba(8,6,2,.82), rgba(8,6,2,.62) 34%, rgba(8,6,2,0) 62%), linear-gradient(180deg, rgba(8,6,2,.35), rgba(8,6,2,0) 16%, rgba(8,6,2,0) 70%, rgba(8,6,2,.5)) }
  .hu-red { background: radial-gradient(circle at 72% 45%, transparent 30%, rgba(48,6,10,.6) 92%) }
  .hu-low [data-sk-choice] { min-height: 56px !important; font-size: 17px !important }
}
/* 相手は Encounter.tsx が立ち位置(.hu-mon)を測って運ぶ。ここで .hu-foe を動かすと測りがずれる */

@keyframes hu-side { from { opacity: 0; transform: translateX(-60px) } to { opacity: 1; transform: none } }
@keyframes hu-chain { from { scale: 1.5 } to { scale: 1 } }
@keyframes hu-flash { 0% { opacity: 0; scale: .5 } 14% { opacity: 1; scale: 1.15 } 28% { scale: 1 } 75% { opacity: 1 } 100% { opacity: 0; translate: 0 -24px } }
@keyframes hu-critglow { 0%,92% { box-shadow: 0 0 26px rgba(246,200,95,.95), inset 0 0 22px rgba(246,200,95,.28) } 100% { box-shadow: none } }
@keyframes hu-critgo { to { opacity: 0 } }
@keyframes hu-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes hu-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes hu-dizzy { 0%,100% { transform: rotate(-4deg) translateY(4px) } 50% { transform: rotate(4deg) translateY(4px) } }
@keyframes hu-down { to { transform: translateY(20px) scale(.84); opacity: .5 } }
@keyframes hu-away { to { transform: translate(150px, -40px) scale(.45); opacity: 0 } }
@keyframes hu-word { from { opacity: 0; transform: translateY(14px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes hu-time { from { transform: scaleX(1) } to { transform: scaleX(0) } }
@keyframes hu-pulse { 0%,100% { box-shadow: 0 0 10px rgba(239,68,68,.4) } 50% { box-shadow: 0 0 28px rgba(239,68,68,.95) } }
`;
