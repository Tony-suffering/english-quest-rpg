'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { track } from '@/lib/duel-track';
import { setBgm } from '@/app/english/duel/DuelGame';
import { ambient, burst, cast, confetti, encounter, evolveFx, fxEl, grandEntry, levelFx, rim, shake, summon, vanish, victory } from '../quest/Fx';
import { snd, sndWarm } from '../quest/FxSound';
import { markStar } from '../quest/wordStars';
import { farFrom } from '../quest/wordNear';

/**
 * 最初の90秒(2026-12-23)。本人「初期離脱を防ぐために ふんだんに演出とか レベルアップとか ゲットとか 言葉ゲットとかを ちょー速攻で大量に」。
 * 1版め(First.tsx)は 3問で仲間1体・言葉3つ。ここは 休みなく: 仲間3体 → 空から紙の竜 → 全員やられる → 名前を呼ぶと進化 → 8連打 → 大技。
 * 出る所は 1版めと同じ記録(duel:quest:v1)。1版めは /word-duel/first?old に残してある。
 * 竜(フダノヅチ)は 旅のおわりで 団長ムクサが連れてくる本人。ここで落とす まっ白な1枚は、ホサクが言えなかった 990番目の言葉。
 */
type El = 'fire' | 'water' | 'grass';
type Word = { i: string; w: string; j: string; b: number; p?: string };
type Foe = { id: string; key: string; hp: number; max: number; out?: boolean };
type Q = { x: Word; c: string[]; n: number };
type Mon = { id: string; name: string; type: string; art?: string };

const M = Object.fromEntries((DEX as unknown as { mons: Mon[] }).mons.map(m => [m.id, m]));
const img = (id: string) => M[id]?.art || `/monster/${id}.webp`, el = (id: string) => fxEl(M[id]?.type), nameOf = (id: string) => M[id]?.name || '';
const GOLD = '#F6C85F', serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', impact = '"Arial Black", Impact, Arial, sans-serif';
const KEY = 'duel:quest:v1', MUTE = 'duel:quest:mute:v1', BOSS = 'm150';
const LEAD: Record<El, { a: string; b: string; c: string; d: string; kind: string; hi: string; down: string; back: string; end: string }> = {
    fire: { a: 'm001', b: 'm002', c: '#EF4444', d: '#450A0A', kind: '炎', hi: 'よっしゃ、行くぞ！', down: 'まだだ。……呼んでくれ。オレの名前。', back: '聞こえた！　全部、叩き返す！', end: 'オレたち、強いな。' },
    water: { a: 'm004', b: 'm005', c: '#3B82F6', d: '#0B1E4A', kind: '水', hi: '……よろしく。', down: '……呼んで。わたしの名前。', back: '聞こえた。言葉を、ちょうだい。', end: 'あなたの言葉、きれいだった。' },
    grass: { a: 'm007', b: 'm008', c: '#22C55E', d: '#052E16', kind: '草', hi: 'いっしょに がんばろ！', down: 'ねえ……なまえ、よんで。', back: 'きこえたよ！　ことば、いっぱい ちょうだい！', end: 'この言葉、だいじにするね。' },
};
const HUE: Record<string, string> = { fire: '#EF4444', water: '#3B82F6', grass: '#22C55E', thunder: '#EAB308', dark: '#8B5CF6', sky: '#93C5FD' };
/** 1〜3語め。多くの人が知っている言葉。最初の1発は 当てさせる */
const EASY = 'schedule cancel customer discount document package request employee hire interview vacation reserve deliver repair'.split(' ');
/** 8連打。知っていそうな言葉と、模試でよく会う言葉を まぜる */
const FAST = 'submit confirm deadline available purchase budget contract supply equipment increase delay arrive prepare reduce replace permission lobby insurance colleague attend salary survey launch approve damage policy register urgent'.split(' ');
const LOST = ['deliver', 'repair', 'promise', 'open', 'thanks', 'tomorrow', 'friend', 'home', 'listen', 'start'];
const RUSH = 8;
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const muted = () => { try { return localStorage.getItem(MUTE) === '1'; } catch { return false; } };
const fc = (s: string) => { try { track('quest', s); } catch { /* 送れなくても遊べる */ } };
let voice: HTMLAudioElement | null = null;
const say = (id: string) => { if (muted()) return; try { voice?.pause(); voice = new Audio(`/duel/voice/${id}.mp3`); voice.play().catch(() => { /* 文字はある */ }); } catch { /* 同上 */ } };
const xpAt = (lv: number) => (lv - 1) * (lv - 1) * 12;
const short = (j: string) => j.split(/[、（(]/)[0];

export default function Rush() {
    const [ph, setPh] = useState<'tale' | 'pick' | 'play' | 'end'>('tale');
    const [kind, setKind] = useState<El | null>(null);
    const [has, setHas] = useState(false);
    const [allies, setAllies] = useState<string[]>([]), [foes, setFoes] = useState<Foe[]>([]);
    const [q, setQ] = useState<Q | null>(null), [pick, setPick] = useState<string | null>(null);
    const [lv, setLv] = useState(1), [got, setGot] = useState<Word[]>([]), [combo, setCombo] = useState(0);
    const [line, setLine] = useState<{ who: string; t: string } | null>(null);
    const [card, setCard] = useState<string | null>(null), [up, setUp] = useState(0), [storm, setStorm] = useState(false), [down, setDown] = useState(false), [call, setCall] = useState(false);
    const [evo, setEvo] = useState<0 | 1 | 2>(0), [blank, setBlank] = useState(false), [fly, setFly] = useState<{ w: Word; k: number } | null>(null), [skip, setSkip] = useState(false);
    const root = useRef<HTMLDivElement | null>(null), alive = useRef(true), words = useRef<Word[]>([]), used = useRef(new Set<string>()), again = useRef<Word[]>([]);
    const answer = useRef<((c: string) => void) | null>(null), called = useRef<(() => void) | null>(null), auto = useRef(false), gotRef = useRef<Word[]>([]), missed = useRef<string[]>([]), t0 = useRef(0), tune = useRef('home');
    const $ = (s: string) => root.current?.querySelector(s) || null;
    const wait = (ms: number) => new Promise<void>((ok, no) => window.setTimeout(() => alive.current ? ok() : no(new Error('left')), ms));
    const music = (n: string) => { tune.current = n; if (!muted()) setBgm(n); };

    useEffect(() => {
        alive.current = true; fc('f_open'); try { setHas(!!localStorage.getItem(KEY)); } catch { /* 無い */ }
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: Word[] }) => { words.current = d.words; }).catch(() => { /* 押したあとに待つ */ });
        const on = () => { sndWarm(); if (!muted()) setBgm(tune.current); };
        window.addEventListener('pointerdown', on); window.addEventListener('keydown', on);
        const air = window.setInterval(() => ambient('leaf'), 420);
        return () => { alive.current = false; window.removeEventListener('pointerdown', on); window.removeEventListener('keydown', on); setBgm(null); window.clearInterval(air); };
    }, []);
    // 絵は 使う前に読んでおく(登場の瞬間に 空の箱が見えないように)
    useEffect(() => { (ph === 'pick' ? ['m010', 'm013', 'm016', BOSS] : kind ? [LEAD[kind].b] : []).forEach(k => { const i = new Image(); i.src = img(k); }); if (kind) { const i = new Image(); i.src = `/duel/first/cut-${LEAD[kind].b}.webp`; } }, [ph, kind]);

    const draw = (list: string[], back: boolean): Word => {
        const b = back && again.current.length ? again.current.shift() : undefined; if (b) return b;
        const all = words.current, set = new Set(list), a = all.filter(x => set.has(x.w) && !used.current.has(x.i)), x = mix(a.length ? a : all.filter(y => y.b === 500 && !used.current.has(y.i)))[0]; used.current.add(x.i); return x;
    };
    /** 1問。当てるまで 次の言葉を出しつづけ、当てた言葉を返す */
    const ask = async (list: string[], n: number, slow: boolean): Promise<Word> => {
        for (; ;) {
            const x = draw(list, n >= 3), same = words.current.filter(y => y.b === x.b && (!x.p || y.p === x.p)), w = farFrom(x, mix(same), 1)[0] as Word;
            setPick(null); setQ({ x, c: mix([short(x.j), short(w.j)]), n }); say(x.i);
            const c = auto.current ? short(x.j) : await new Promise<string>(r => { answer.current = r; }); answer.current = null; if (!alive.current) throw new Error('left');
            setPick(c);
            if (c === short(x.j)) {
                if (!auto.current) { markStar(x.i, true, false); gotRef.current = [...gotRef.current, x]; setGot(gotRef.current); }
                setFly({ w: x, k: Date.now() }); snd('chime', 0, { rate: 1 + Math.min(8, n) * .05 }); return x;
            }
            fc('f_miss'); missed.current.push(x.i); again.current.push(x); setCombo(0); snd('weak'); shake(root.current, 1); rim('rgba(220,38,38,.6)', 360); await wait(1050);
        }
    };
    const level = async (n: number) => { setLv(n); setUp(n); snd('level'); levelFx($('[data-ally="0"]')); await wait(620); setUp(0); };
    /** なかまになる: 絵を画面いっぱいに見せて、列に入る */
    const join = async (id: string) => {
        const f = $(`[data-foe="${id}"]`); vanish(f, el(id)); setFoes(a => a.filter(x => x.id !== id)); await wait(180);
        setCard(id); snd('summon'); rim(HUE[M[id].type] || GOLD, 700); window.setTimeout(() => { const c = $('[data-card-img]'); if (c) burst(c, el(id), 3); }, 120);
        await wait(1150); setCard(null); setAllies(a => [...a, id]); await wait(90); const me = root.current?.querySelector(`[data-mon="${id}"]`) || null; summon(me, el(id));
    };
    /** 列の全員で撃つ。先頭の一撃に その英語が出る */
    const volley = (foe: string, w: Word, team: string[], kill: boolean) => {
        const to = $(`[data-foe="${foe}"]`); let t = 0;
        team.slice(1).forEach((id, i) => window.setTimeout(() => { if (alive.current) cast('rush', root.current?.querySelector(`[data-mon="${id}"]`) || null, to, el(id), { mon: id, root: root.current, power: 1 }); }, 60 + i * 110));
        t = cast('type', $('[data-ally="0"]'), to, el(team[0]), { mon: team[0], tier: 1, power: kill ? 3 : 2, text: w.w.toUpperCase(), crit: kill, root: root.current });
        return Math.max(t, 60 + team.length * 110) + 260;
    };
    const run = async (e: El) => {
        const L = LEAD[e]; let team = [L.a];
        while (!words.current.length) await wait(120);
        const meet = async (ids: string[]) => { const t = encounter(el(ids[0])); await wait(Math.min(620, t || 400)); setFoes(ids.map(id => ({ id, key: id, hp: 1, max: 1 }))); snd('stomp'); await wait(420); };
        const beat = async (id: string, n: number) => {
            const x = await ask(EASY, n, true); fc(`f_hit${n + 1}`); setLine(null); await wait(volley(id, x, team, true)); setQ(null); await join(id); team = [...team, id];
        };
        setAllies(team); setLine({ who: L.a, t: L.hi }); await wait(900);
        await meet(['m010']); await beat('m010', 0); await level(2);
        await meet(['m013', 'm016']); setLine({ who: 'm010', t: 'つぎ、2体いっぺんに 来た！' });
        await beat('m013', 1); await level(3); await beat('m016', 2); await level(4); fc('f_team');
        // 空から紙
        setLine(null); await wait(260); setStorm(true); music('battle-5'); snd('wind'); snd('rumble', 300); shake(root.current, 1); await wait(1500);
        setFoes([{ id: BOSS, key: BOSS, hp: RUSH, max: RUSH }]); await wait(60); const g = grandEntry($(`[data-foe="${BOSS}"]`), 'dark', root.current); await wait(Math.max(1200, Math.min(2200, g || 0)));
        setLine({ who: 'm013', t: 'あいつだ。言葉を ぜんぶ 食ったやつ。' }); await wait(1700); setLine(null);
        const hit = cast('big', $(`[data-foe="${BOSS}"]`), $('[data-ally="0"]'), 'dark', { mon: BOSS, name: nameOf(BOSS), img: img(BOSS), power: 3, hurt: true, root: root.current }); await wait(hit + 120); setDown(true); snd('shatter'); shake(root.current, 3); await wait(1100);
        setLine({ who: L.a, t: L.down }); await wait(500); setCall(true); fc('f_down');
        if (!auto.current) await new Promise<void>(r => { called.current = r; }); called.current = null; if (!alive.current) return;
        setCall(false); setLine(null); snd('charge'); fc('f_call'); setEvo(1); await wait(90); evolveFx($('[data-evo-img]'), fxEl(L.kind)); await wait(1660); setEvo(2); setLv(5); team = [L.b, ...team.slice(1)]; setAllies(team); setDown(false); confetti(fxEl(L.kind), 60); fc('f_evo'); await wait(2300); setEvo(0);
        music('battle-7'); setLine({ who: L.b, t: L.back }); await wait(1300); setLine(null);
        // 8連打。撃つのを待たずに 次の言葉が来る
        for (let n = 0; n < RUSH; n++) {
            const x = await ask(FAST, 3 + n, false); setCombo(k => k + 1);
            const left = RUSH - n - 1; if (left > 0) { setFoes(a => a.map(f => ({ ...f, hp: left }))); volley(BOSS, x, team, false); await wait(430); }
            else { setQ(null); setLine(null); await wait(200); const t = cast('big', $('[data-ally="0"]'), $(`[data-foe="${BOSS}"]`), fxEl(L.kind), { mon: L.b, name: nameOf(L.b), img: img(L.b), power: 3, tier: 3, crit: true, kill: true, text: x.w.toUpperCase(), root: root.current }); await wait(t + 200); setFoes(a => a.map(f => ({ ...f, hp: 0 }))); await wait(1100); vanish($(`[data-foe="${BOSS}"]`), 'light'); setFoes([]); }
        }
        setCombo(0); setStorm(false); music('victory'); fc('f_win'); confetti('light', 90); await wait(700); await level(6);
        setBlank(true); snd('spirit-cast'); await wait(3600); setBlank(false);
        const ok = gotRef.current.map(x => x.i), rest = team.slice(1);
        try {
            if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ el: e, start: 500, ok, miss: missed.current.filter(x => !ok.includes(x)), at: Date.now(), party: team, land: 500, badges: [], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { [L.b]: xpAt(6), ...Object.fromEntries(rest.map(k => [k, xpAt(4)])) }, wlv: 1 + Math.floor(ok.length / 10), gift: 2, day: 0, full: true }));
        } catch { /* 書けなくても 旅の側で作り直せる */ }
        setPh('end'); setLine({ who: L.b, t: L.end }); snd('ok'); window.setTimeout(() => { const a = $('[data-ally="0"]'); if (a) victory(a, fxEl(L.kind), true); }, 500); fc(`f_sec_${Math.min(300, Math.round((Date.now() - t0.current) / 30000) * 30)}`);
    };
    const choose = (e: El) => { if (kind) return; t0.current = Date.now(); setKind(e); setPh('play'); snd('summon'); rim(LEAD[e].c, 600); music('battle'); fc(`f_pick_${e}`); run(e).catch(() => { /* 途中で離れた */ }); };
    const tap = useCallback((c: string) => { const f = answer.current; answer.current = null; f?.(c); }, []);
    useEffect(() => {   // PC: ← → か 1 2 で答える
        const k = (ev: KeyboardEvent) => { if (!q || pick) return; const i = ev.key === 'ArrowLeft' || ev.key === '1' ? 0 : ev.key === 'ArrowRight' || ev.key === '2' ? 1 : -1; if (i >= 0) { ev.preventDefault(); tap(q.c[i]); } };
        window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
    }, [q, pick, tap]);
    const L = kind ? LEAD[kind] : null, wl = 1 + Math.floor(got.length / 10);

    return (
        <div ref={root} data-rush={ph} data-fx-root style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#07050C', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', userSelect: 'none' }}>
            <style>{CSS}</style>
            <div className="r-bg" style={{ filter: ph === 'tale' ? 'brightness(.3) saturate(.5)' : storm ? 'brightness(.42) saturate(.35) hue-rotate(20deg)' : 'none' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,.35), transparent 22%, transparent 52%, rgba(7,5,12,.82) 84%, #07050C)' }} />
            {(storm || ph === 'tale') && <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{Array.from({ length: 22 }, (_, i) => <i key={i} className="r-paper" style={{ left: `${(i * 37) % 100}%`, width: 12 + (i * 7) % 20, animationDuration: `${3 + (i * 13) % 5}s`, animationDelay: `${-((i * 17) % 60) / 10}s` }} />)}</div>}

            {ph === 'tale' && (
                <button data-rush-tale onClick={() => { snd('ok'); fc('f_tale_done'); setPh('pick'); }} style={{ position: 'absolute', inset: 0, width: '100%', border: 0, padding: 0, background: 'none', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer' }}>
                    {LOST.map((w, i) => <span key={w} className="r-lost" style={{ left: `${[12, 58, 30, 72, 8, 44, 66, 20, 50, 80][i]}%`, top: `${[14, 10, 24, 28, 72, 80, 70, 62, 18, 84][i]}%`, animationDelay: `${.35 + i * .19}s` }}>{w}</span>)}
                    <span style={{ position: 'absolute', left: 0, right: 0, top: '38%', fontFamily: serif, fontWeight: 900, fontSize: 'min(7.6vw, 46px)', letterSpacing: 3, lineHeight: 1.7, textShadow: '0 4px 24px #000' }}>
                        <span style={{ display: 'block', animation: 'r-up .8s 1.5s both' }}>世界から、言葉が消えた。</span>
                        <span style={{ display: 'block', color: '#FFE9A0', animation: 'r-up .8s 2.4s both' }}>取り戻しに行こう。</span>
                    </span>
                    <span style={{ position: 'absolute', left: 0, right: 0, bottom: 'calc(env(safe-area-inset-bottom) + 34px)', fontSize: 14, fontWeight: 900, letterSpacing: 3, color: '#FFF6C8', animation: 'r-blink 1.4s 2.6s infinite both' }}>さわって はじめる</span>
                </button>
            )}
            {ph === 'pick' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: 'rgba(7,5,12,.42)' }}>
                    <h1 style={{ flex: 'none', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'min(7.8vw, 42px)', letterSpacing: 2, lineHeight: 1.4, margin: 'calc(env(safe-area-inset-top) + 13vh) 0 0', textShadow: '0 3px 18px #000', animation: 'r-up .5s both' }}>きみを 待ってた。</h1>
                    <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'min(2.4vw, 22px)', padding: '0 min(3vw, 20px)' }}>
                        {(Object.keys(LEAD) as El[]).map((e, k) => <button key={e} data-rush-pick={e} onClick={() => choose(e)} className="r-pick" style={{ ['--c' as string]: LEAD[e].c, ['--d' as string]: LEAD[e].d, animationDelay: `${k * .1}s` }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img(LEAD[e].a)} alt="" style={{ width: '100%', height: 'min(30vh, 260px)', objectFit: 'contain', filter: `drop-shadow(0 10px 18px ${LEAD[e].c}88)`, animation: `r-float 2.4s ${k * .35}s ease-in-out infinite` }} />
                            <b style={{ fontFamily: serif, fontSize: 'min(5.6vw, 25px)', letterSpacing: 2 }}>{nameOf(LEAD[e].a)}</b><span style={{ fontSize: 12, fontWeight: 900, color: LEAD[e].c }}>{LEAD[e].kind}</span>
                        </button>)}
                    </div>
                    <div style={{ flex: 'none', textAlign: 'center', paddingBottom: 'calc(env(safe-area-inset-bottom) + 44px)', fontSize: 14, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8', animation: 'r-blink 1.4s infinite' }}>相棒を 1体 さわる</div>
                </div>
            )}
            {ph !== 'play' && ph !== 'end' && has && <a href="/word-duel/quest?back" className="r-link">つづきから</a>}

            {L && (ph === 'play' || ph === 'end') && <>
                {/* 上: Lv と 言葉。増えるたびに跳ねる */}
                {ph === 'play' && <div style={{ position: 'absolute', zIndex: 5, left: 14, right: 14, top: 'calc(env(safe-area-inset-top) + 10px)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', pointerEvents: 'none' }}>
                    <div key={`l${lv}`} data-rush-lv={lv} className="r-num"><small>Lv</small>{lv}</div>
                    <div key={`w${got.length}`} data-rush-words={got.length} className="r-num"><small>言葉</small>{got.length}</div>
                </div>}
                {/* 相手 */}
                <div style={{ position: 'absolute', left: 0, right: 0, top: '9%', height: '39%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4vw' }}>
                    {foes.map(f => <div key={f.key} style={{ position: 'relative', height: f.id === BOSS ? '112%' : '62%', maxWidth: foes.length > 1 ? '42vw' : '88vw', animation: 'r-drop .42s cubic-bezier(.2,1.4,.4,1) both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img data-foe={f.id} src={img(f.id)} alt="" style={{ height: '100%', maxWidth: '100%', objectFit: 'contain', animation: 'r-float 3s ease-in-out infinite', filter: f.id === BOSS ? 'drop-shadow(0 0 26px rgba(200,170,255,.65)) brightness(1.25)' : 'drop-shadow(0 12px 10px rgba(0,0,0,.5))' }} />
                        {f.max > 1 && ph === 'play' && !down && lv >= 5 && <div data-rush-hp={f.hp} style={{ position: 'absolute', left: '50%', bottom: -14, transform: 'translateX(-50%)', width: 'min(300px, 66vw)', height: 12, borderRadius: 99, background: 'rgba(0,0,0,.65)', border: '1px solid rgba(255,246,200,.5)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', width: `${f.hp / f.max * 100}%`, background: 'linear-gradient(90deg, #F43F5E, #FB923C)', transition: 'width .3s .25s' }} /></div>}
                    </div>)}
                </div>
                {/* なかまの列。先頭が大きい */}
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: ph === 'end' ? '46%' : 'calc(env(safe-area-inset-bottom) + 218px)', height: '21%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 'min(1.6vw, 18px)', transition: 'bottom .6s cubic-bezier(.2,.9,.2,1)', opacity: evo ? 0 : 1 }}>
                    {allies.map((id, i) => <div key={i ? id : 'lead'} data-ally={i} data-mon={id} style={{ order: i === 0 ? 1 : i === 1 ? 0 : i, height: i ? '62%' : '100%', maxWidth: i ? '19vw' : '34vw', animation: 'r-in .35s cubic-bezier(.2,1.5,.4,1) both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img(id)} alt="" style={{ height: '100%', maxWidth: '100%', objectFit: 'contain', objectPosition: '50% 100%', transition: 'transform .5s, filter .5s', transform: down ? 'translateY(12%) rotate(14deg)' : undefined, filter: down ? 'grayscale(1) brightness(.6)' : `drop-shadow(0 6px 10px ${HUE[M[id].type] || GOLD}aa)`, animation: down ? undefined : `r-float 2.2s ${i * .3}s ease-in-out infinite` }} />
                    </div>)}
                </div>
                {/* 下: 言葉 */}
                {ph === 'play' && <div style={{ position: 'absolute', zIndex: 6, left: 0, right: 0, bottom: 'calc(env(safe-area-inset-bottom) + 14px)', height: 196, padding: '0 12px', maxWidth: 620, margin: '0 auto', boxSizing: 'border-box' }}>
                    {q && !evo && !card && <div key={q.x.i + q.n} data-rush-q={q.x.i} style={{ animation: 'r-in .16s ease-out both' }}>
                        <button onClick={() => say(q.x.i)} style={{ display: 'block', width: '100%', height: 84, border: 0, background: 'none', color: '#FFFDF2', fontFamily: serif, fontWeight: 900, fontSize: q.x.w.length > 9 ? 42 : 52, letterSpacing: 1, textShadow: `0 0 26px ${L.c}, 0 4px 0 #000, 0 0 5px #000`, cursor: 'pointer' }}>{q.x.w}</button>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{q.c.map(c => { const right = c === short(q.x.j), on = pick !== null;
                            return <button key={c} data-rush-choice={process.env.NODE_ENV !== 'production' ? (right ? 'right' : 'wrong') : undefined /* 検査用。本番では出さない */} disabled={on} onClick={() => tap(c)} className="r-choice" style={on ? right ? { background: 'linear-gradient(180deg, #22C55E, #0B6B30)', borderColor: '#BBF7D0', transform: 'scale(1.04)' } : { opacity: pick === c ? .75 : .3, background: '#3B1016' } : undefined}>{c}</button>; })}</div>
                    </div>}
                    {call && <button data-rush-call onClick={() => called.current?.()} className="r-call" style={{ ['--c' as string]: L.c }}>「{nameOf(L.a)}！」</button>}
                </div>}
                {line && !card && !evo && <div data-rush-line className="r-line" style={{ bottom: ph === 'end' ? '40%' : call || !q ? 'calc(env(safe-area-inset-bottom) + 150px)' : 'calc(env(safe-area-inset-bottom) + 46%)' }}><b style={{ color: HUE[M[line.who].type] || GOLD }}>{nameOf(line.who)}</b>{line.t}</div>}
                {combo > 1 && q && <div key={combo} data-rush-combo={combo} className="r-combo">{combo}<small>連続</small></div>}
                {fly && <div key={fly.k} className="r-fly"><b>{fly.w.w}</b><span>{short(fly.w.j)}</span></div>}
                {up > 0 && <div key={up} className="r-up"><small>LEVEL UP</small>{up}</div>}
                {/* なかまになった */}
                {card && <div data-rush-card={card} className="r-card" style={{ ['--c' as string]: HUE[M[card].type] || GOLD }}>
                    <i className="r-rays" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img data-card-img src={img(card)} alt="" />
                    <b>{nameOf(card)}</b><span>なかまに なった！</span>
                </div>}
                {/* 進化 */}
                {evo > 0 && <div data-rush-evo={evo} style={{ position: 'absolute', inset: 0, zIndex: 20, background: '#07050C' }}>
                    {evo === 2 && <div className="r-cut" style={{ backgroundImage: `url(/duel/first/cut-${L.b}.webp)` }} />}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img data-evo-img src={img(evo === 2 ? L.b : L.a)} alt="" style={{ position: 'absolute', left: '50%', top: '42%', width: 'min(74vw, 46vh)', height: 'min(74vw, 46vh)', objectFit: 'contain', transform: 'translate(-50%,-50%)', opacity: evo === 2 ? 0 : 1, filter: `brightness(0) invert(1) drop-shadow(0 0 30px ${L.c})`, animation: 'r-shiver .12s linear infinite' }} />
                    {evo === 2 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: '12%', textAlign: 'center', fontFamily: serif, fontWeight: 900, textShadow: '0 4px 0 #000, 0 0 30px #000', animation: 'r-slam .45s .15s cubic-bezier(.2,1.3,.4,1) both' }}><span style={{ display: 'block', fontSize: 20, letterSpacing: 6 }}>進化</span><b style={{ fontSize: 'min(15vw, 92px)', letterSpacing: 4, color: '#FFF6C8' }}>{nameOf(L.b)}</b></div>}
                </div>}
                {/* 落ちてきた1枚 */}
                {blank && <div data-rush-blank style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'rgba(7,5,12,.72)', animation: 'r-fade .4s both' }}><i className="r-sheet" /><div style={{ position: 'absolute', left: 0, right: 0, top: '66%', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'min(5.6vw, 28px)', lineHeight: 1.8, letterSpacing: 2 }}><span style={{ display: 'block', animation: 'r-up .6s .9s both' }}>竜が 1枚だけ、落としていった。</span><span style={{ display: 'block', color: '#FFE9A0', animation: 'r-up .6s 1.9s both' }}>まっ白で、読めない。</span></div></div>}
                {ph === 'end' && <div data-rush-end style={{ position: 'absolute', zIndex: 8, left: 0, right: 0, bottom: 0, maxWidth: 520, margin: '0 auto', padding: '0 18px calc(env(safe-area-inset-bottom) + 18px)', textAlign: 'center', animation: 'r-up .5s .3s both' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 34, margin: '0 0 12px' }}>
                        {[['なかま', allies.length], ['言葉', got.length], ['ことばLv', wl]].map(([k, v], i) => <div key={k} style={{ animation: `r-slam .4s ${.5 + i * .22}s cubic-bezier(.2,1.3,.4,1) both` }}><b style={{ display: 'block', fontFamily: impact, fontSize: 46, lineHeight: 1, color: '#FFF6C8', textShadow: `0 0 20px ${GOLD}` }}>{v}</b><span style={{ fontSize: 12.5, fontWeight: 800, color: '#E8D9A8' }}>{k}</span></div>)}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 12px', maxHeight: 84, overflow: 'hidden', marginBottom: 14 }}>{got.map((w, i) => <span key={w.i} style={{ fontFamily: serif, fontSize: 15, fontWeight: 900, animation: `r-in .3s ${1.1 + i * .07}s both` }}>{w.w}<i style={{ fontStyle: 'normal', fontSize: 11, color: '#C9BB94', marginLeft: 4 }}>{short(w.j)}</i></span>)}</div>
                    <button data-rush-go onClick={() => { fc('f_go'); window.location.href = '/word-duel/quest?back'; }} className="r-cta">旅に出る</button>
                </div>}
                {ph === 'play' && !skip && <button data-rush-skip onClick={() => { auto.current = true; setSkip(true); answer.current?.(q ? short(q.x.j) : ''); called.current?.(); }} className="r-link" style={{ top: 'calc(env(safe-area-inset-top) + 74px)' }}>英語をとばす</button>}
            </>}
        </div>
    );
}

const CSS = `
.r-bg { position: absolute; inset: -3%; background: center 46% / cover url(/study-monster/battle.webp); transition: filter 1s; }
@keyframes r-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes r-in { from { opacity: 0; transform: translateY(14px) scale(.92); } to { opacity: 1; transform: none; } }
@keyframes r-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes r-blink { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
@keyframes r-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -7px; } }
@keyframes r-drop { from { opacity: 0; transform: translateY(-70px) scale(.6); } to { opacity: 1; transform: none; } }
@keyframes r-slam { from { opacity: 0; transform: scale(2.4); } to { opacity: 1; transform: none; } }
@keyframes r-shiver { 0% { margin-left: -3px; } 50% { margin-left: 3px; margin-top: -2px; } }
@keyframes r-lost { 0% { opacity: 1; color: #FFF6C8; filter: none; } 30% { color: #fff; filter: brightness(3); } 100% { opacity: 0; transform: translateY(46px) rotate(9deg); filter: blur(5px); } }
.r-lost { position: absolute; font-family: ${serif}; font-weight: 900; font-size: min(6vw, 34px); text-shadow: 0 0 20px ${GOLD}; animation: r-lost 1.1s ease-in both; }
@keyframes r-paper { from { transform: translateY(-12vh) rotate(0) rotateX(0); } to { transform: translateY(112vh) rotate(260deg) rotateX(540deg); } }
.r-paper { position: absolute; top: 0; aspect-ratio: 3 / 4; background: linear-gradient(135deg, #fff, #CFCADB); opacity: .75; animation: r-paper linear infinite; }
.r-pick { flex: 1 1 0; min-width: 0; max-width: 230px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 12px 4px 14px; border-radius: 22px; border: 2px solid var(--c); background: linear-gradient(180deg, color-mix(in srgb, var(--c) 30%, transparent), color-mix(in srgb, var(--d) 90%, transparent)); color: #FFF8E2; font-family: inherit; cursor: pointer; animation: r-in .5s cubic-bezier(.2,1.4,.4,1) both; transition: box-shadow .2s, translate .2s; }
.r-pick:hover, .r-pick:active { translate: 0 -6px; box-shadow: 0 0 40px var(--c); }
.r-link { position: absolute; z-index: 30; right: 6px; top: calc(env(safe-area-inset-top) + 6px); min-height: 44px; padding: 0 12px; display: inline-flex; align-items: center; border: 0; background: none; color: #FFF8E2; font: 700 13px inherit; font-family: inherit; font-size: 13px; font-weight: 700; text-decoration: none; text-shadow: 0 1px 6px #000, 0 0 3px #000; cursor: pointer; }
.r-num { font-family: ${impact}; font-size: 40px; line-height: 1; color: #FFF6C8; text-shadow: 0 3px 0 #000, 0 0 18px rgba(246,200,95,.7); animation: r-slam .3s cubic-bezier(.2,1.3,.4,1) both; }
.r-num small { font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; font-size: 14px; font-weight: 900; margin-right: 6px; }
.r-choice { min-height: 88px; padding: 6px 10px; border-radius: 18px; border: 2px solid rgba(246,200,95,.85); background: linear-gradient(180deg, #3A2B0C, #150F04); color: #fff; font-family: inherit; font-size: 20px; font-weight: 900; cursor: pointer; transition: transform .1s; }
.r-choice:active:not(:disabled) { transform: scale(.95); }
@keyframes r-pulse { 0%, 100% { transform: scale(1); box-shadow: 0 0 24px var(--c); } 50% { transform: scale(1.04); box-shadow: 0 0 60px var(--c); } }
.r-call { position: absolute; left: 12px; right: 12px; bottom: 34px; min-height: 92px; border-radius: 22px; border: 2px solid #fff; background: var(--c); color: #fff; font-family: ${serif}; font-size: 34px; font-weight: 900; letter-spacing: 2px; cursor: pointer; animation: r-pulse 1s ease-in-out infinite; }
.r-line { position: absolute; z-index: 7; left: 50%; transform: translateX(-50%); width: max-content; max-width: min(92vw, 560px); padding: 9px 18px 11px; border-radius: 16px; background: rgba(11,9,7,.92); border: 1px solid rgba(255,246,200,.4); font-size: 17px; font-weight: 800; line-height: 1.5; animation: r-fade .2s both; }
.r-line b { display: block; font-size: 11.5px; letter-spacing: 1px; }
@keyframes r-combo { 0% { opacity: 0; transform: rotate(-8deg) scale(2.6); } 25% { opacity: 1; transform: rotate(-8deg) scale(1); } 100% { opacity: 1; transform: rotate(-8deg); } }
.r-combo { position: absolute; z-index: 5; left: 5vw; top: 46%; font-family: ${impact}; font-size: min(17vw, 100px); line-height: 1; color: #FFE9A0; -webkit-text-stroke: 3px #7A2E08; paint-order: stroke fill; text-shadow: 0 0 30px #F97316; pointer-events: none; animation: r-combo .3s both; }
.r-combo small { font-size: .28em; margin-left: 4px; -webkit-text-stroke: 0; color: #fff; }
@keyframes r-fly { 0% { opacity: 0; transform: translate(-50%, 0) scale(.6); } 22%, 45% { opacity: 1; transform: translate(-50%, -40px) scale(1.12); } 100% { opacity: 0; transform: translate(34vw, -66vh) scale(.3); } }
.r-fly { position: absolute; z-index: 9; left: 50%; bottom: 220px; display: flex; gap: 10px; align-items: baseline; padding: 6px 18px; border-radius: 10px; background: linear-gradient(180deg, #FFFDF2, #F3E3B0); color: #2A1F08; box-shadow: 0 0 34px ${GOLD}; pointer-events: none; white-space: nowrap; animation: r-fly .95s cubic-bezier(.5,0,.6,1) both; }
.r-fly b { font-family: ${serif}; font-size: 23px; } .r-fly span { font-size: 13px; font-weight: 800; }
@keyframes r-lvup { 0% { opacity: 0; transform: translate(-50%, -50%) scale(3); } 24%, 78% { opacity: 1; transform: translate(-50%, -50%); } 100% { opacity: 0; transform: translate(-50%, -80%); } }
.r-up { position: absolute; z-index: 12; left: 50%; top: 40%; font-family: ${impact}; font-size: min(34vw, 200px); line-height: .9; text-align: center; color: #FFF6C8; -webkit-text-stroke: 4px #7A5A14; paint-order: stroke fill; text-shadow: 0 0 50px ${GOLD}; pointer-events: none; animation: r-lvup .66s both; }
.r-up small { display: block; font-size: .2em; letter-spacing: 3px; -webkit-text-stroke: 0; color: #fff; text-shadow: 0 3px 0 #000; }
.r-card { position: absolute; inset: 0; z-index: 18; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; background: radial-gradient(circle at 50% 42%, var(--c), #07050C 76%); animation: r-fade .12s both; }
.r-card img { position: relative; width: min(66vw, 44vh); height: min(66vw, 44vh); object-fit: contain; filter: drop-shadow(0 0 30px #fff); animation: r-slam .32s cubic-bezier(.2,1.3,.4,1) both; }
.r-card b { position: relative; font-family: ${serif}; font-size: min(14vw, 76px); letter-spacing: 4px; text-shadow: 0 4px 0 #000, 0 0 30px var(--c); animation: r-slam .3s .1s both; }
.r-card span { position: relative; font-size: 19px; font-weight: 900; letter-spacing: 2px; text-shadow: 0 2px 6px #000; animation: r-up .3s .25s both; }
@keyframes r-spin { to { transform: rotate(360deg); } }
.r-rays { position: absolute; left: 50%; top: 42%; width: 200vmax; height: 200vmax; margin: -100vmax; background: repeating-conic-gradient(rgba(255,255,255,.17) 0 9deg, transparent 9deg 18deg); animation: r-spin 16s linear infinite; }
@keyframes r-cut { from { transform: scale(1.4); filter: brightness(3); } to { transform: scale(1.02); filter: none; } }
.r-cut { position: absolute; inset: 0; background-size: cover; background-position: 62% 40%; animation: r-cut 2.2s cubic-bezier(.1,.9,.2,1) both; }
.r-cut::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(7,5,12,.88)); }
@keyframes r-sheet { 0% { transform: translate(-50%, -80vh) rotate(-30deg) rotateX(60deg); } 100% { transform: translate(-50%, -50%) rotate(-5deg); } }
.r-sheet { position: absolute; left: 50%; top: 40%; width: min(38vw, 180px); aspect-ratio: 3 / 4; background: linear-gradient(135deg, #fff, #E6E1EE); box-shadow: 0 0 80px rgba(255,255,255,.65); animation: r-sheet 1.1s cubic-bezier(.2,.7,.2,1) both; }
.r-cta { display: block; width: 100%; min-height: 64px; border: 0; border-radius: 18px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 21px; font-weight: 900; letter-spacing: 3px; cursor: pointer; box-shadow: 0 5px 0 #7A5A14, 0 0 26px rgba(246,200,95,.5); }
.r-cta:active { transform: translateY(3px); }
@media (max-height: 700px) { .r-choice { min-height: 74px; } }
`;
