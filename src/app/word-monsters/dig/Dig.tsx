'use client';

/** 叫んで掘れの画面: はじめの画面 → 掘る → 結び。中身は engine.ts(遊びの説明もそこ) */
import { BACK } from '@/app/word-duel/backBtn';
import { useCallback, useEffect, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { earnStones } from '@/lib/gacha/store';
import { track } from '@/lib/duel-track';
import { snd, sndMute, sndWarm } from '../../word-duel/quest/FxSound';
import Shout from '../../word-duel/quest/Shout';
import { loadStars, markStar } from '../../word-duel/quest/wordStars';
import { micClose, micLive, micOpen, micRead, micWanted, setWanted } from '../../word-duel/quest/voiceMic';
import { Dig as Engine, LAYERS, LAYER_M, M, type Ev, type Pal, type W } from './engine';
import { CSS, GOLD, serif } from './digCss';

type DM = { id: string; type: string; line: number; stage: number; name: string; rarity: string; art: string | null };
const D = DEX as unknown as { types: Record<string, { color: string }>; mons: DM[] };
const pal = (m: DM): Pal => ({ id: m.id, name: m.name, img: m.art || `/monster/${m.id}.webp` });
const KEY = 'duel:dig:v1', SAVE = 'duel:quest:v1', PROG = 'duel:progress:v1:toeic-500', MUTE = 'duel:quest:mute:v1';
type Rec = { best: number; runs: number; got: string[]; miss: string[]; stoneDay?: number; stones?: number };
const NONE: Rec = { best: 0, runs: 0, got: [], miss: [] };
const loadRec = (): Rec => { try { return { ...NONE, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return NONE; } };
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
/** 掘って取れる石は 1日 80個まで(旅の石の値打ちを壊さない) */
const STONE_CAP = 80;
const BGM = ['battle-7', 'battle-3', 'battle-5', 'battle-4', 'battle-2', 'battle-6'];
const DIR: Record<string, [number, number]> = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], Space: [0, 0] };

/** 旅と同じ単語の記録に入れる(旅を始めている人だけ) */
function markProg(right: string[], wrong: string[]) {
    try {
        const p = JSON.parse(localStorage.getItem(PROG) || 'null'); if (!p) return;
        p.words = p.words || {}; const mark = `q${today()}`;
        for (const [ids, ok] of [[right, true], [wrong, false]] as const) for (const id of ids) {
            const o = p.words[id] || { seen: 0, ok: [], miss: 0 }; o.seen = (o.seen || 0) + 1;
            if (ok) o.ok = [...new Set([...(o.ok || []), mark])]; else o.miss = (o.miss || 0) + 1;
            o.last = ok ? 1 : 0; p.words[id] = o;
        }
        localStorage.setItem(PROG, JSON.stringify(p));
    } catch { /* 書けなくても遊べる */ }
}

export default function Dig() {
    const cv = useRef<HTMLCanvasElement>(null), eng = useRef<Engine | null>(null), raf = useRef(0);
    const depth = useRef<HTMLSpanElement>(null), bar = useRef<HTMLDivElement>(null), near = useRef<HTMLDivElement>(null), vbar = useRef<HTMLDivElement>(null);
    const [view, setView] = useState<'title' | 'play' | 'end'>('title'), [words, setWords] = useState<W[]>([]), [rec, setRec] = useState<Rec>(NONE);
    const [leads, setLeads] = useState<DM[]>([]), [me, setMe] = useState<DM | null>(null);
    const [target, setTarget] = useState<{ text: string; sub: string; n: number } | null>(null);
    const [charge, setCharge] = useState<{ w: W; combo: number; n: number } | null>(null);
    const [bad, setBad] = useState<{ w: W; n: number } | null>(null), [boom, setBoom] = useState<{ t: string; n: number } | null>(null);
    const [splash, setSplash] = useState<number | null>(null), [awake, setAwake] = useState(false), [pause, setPause] = useState(false);
    const [end, setEnd] = useState<{ m: number; best: boolean; got: W[]; miss: W[]; stones: number; perfects: number; seals: number } | null>(null);
    const [mic, setMic] = useState<'off' | 'ask' | 'on' | 'ng'>('off'), [mute, setMute] = useState(false), [copied, setCopied] = useState(false), [coach, setCoach] = useState(0), [fail, setFail] = useState(false);
    const music = useRef<HTMLAudioElement | null>(null), voice = useRef<HTMLAudioElement | null>(null), muteRef = useRef(false), pauseRef = useRef(false), booted = useRef(false);
    const timers = useRef<Record<string, number>>({}), vs = useRef({ k: 0, said: 0, quiet: 0, from: 0 }), stick = useRef<{ x: number; y: number; id: number } | null>(null), keys = useRef(new Set<string>());
    muteRef.current = mute; pauseRef.current = pause;
    const after = (k: string, f: () => void, ms: number) => { window.clearTimeout(timers.current[k]); timers.current[k] = window.setTimeout(f, ms); };

    const loadWords = useCallback(() => {
        setFail(false);
        fetch('/quest/words.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d: { words: W[] }) => setWords(d.words)).catch(() => setFail(true));
    }, []);
    useEffect(() => {
        setRec(loadRec()); loadWords();
        let party: string[] = [];
        try { party = JSON.parse(localStorage.getItem(SAVE) || '{}').party || []; setMute(localStorage.getItem(MUTE) === '1'); } catch { /* はじめての人 */ }
        booted.current = true;
        const own = party.map(id => D.mons.find(m => m.id === id)).filter(Boolean).slice(0, 12) as DM[], ls = own.length ? own : ['m001', 'm004', 'm007'].map(id => D.mons.find(m => m.id === id)!);
        setLeads(ls); setMe(ls[0]); track('quest', 'dig_open');
        const tm = timers.current;
        return () => {
            if (eng.current) eng.current.dead = true;
            cancelAnimationFrame(raf.current); micClose(); music.current?.pause(); voice.current?.pause(); Object.values(tm).forEach(t => window.clearTimeout(t));
            sndMute(() => { try { return localStorage.getItem(MUTE) === '1'; } catch { return false; } });
        };
    }, [loadWords]);
    useEffect(() => { sndMute(() => muteRef.current); if (music.current) music.current.muted = mute; if (voice.current) voice.current.muted = mute; }, [mute]);
    const flipMute = () => { const v = !mute; setMute(v); try { localStorage.setItem(MUTE, v ? '1' : '0'); } catch { /* 同上 */ } };

    const tune = (n: string, vol = .3) => {
        const a = music.current; if (!a) return; const src = `/duel/bgm/${n}.mp3`;
        if (!a.src.endsWith(src)) { a.src = src; a.loop = true; }
        a.volume = vol; a.playbackRate = 1; a.muted = muteRef.current; void a.play().catch(() => { /* 鳴らなくても遊べる */ });
    };
    const say = (id: string) => { const a = voice.current; if (!a) return; a.src = `/duel/voice/w-${id}.mp3?v=2`; a.muted = muteRef.current; void a.play().catch(() => { /* 文字はある */ }); };
    const turnMic = async () => {
        if (mic === 'on') { setWanted(false); micClose(); setMic('off'); return; }
        setMic('ask'); const ok = await micOpen(); setWanted(ok); setMic(ok ? 'on' : 'ng');
    };

    const finish = (e: Engine, m: number) => {
        const r = loadRec(), missIds = e.miss.map(w => w.i), clean = e.got.filter(w => !missIds.includes(w.i)), day = today();
        const used = r.stoneDay === day ? r.stones || 0 : 0, stones = Math.max(0, Math.min(STONE_CAP - used, e.got.length + Math.floor(e.gems / 10)));
        clean.forEach(w => markStar(w.i, true)); missIds.forEach(id => markStar(id, false)); markProg(clean.map(w => w.i), missIds); if (stones) earnStones(stones);
        const nr: Rec = {
            best: Math.max(r.best, m), runs: r.runs + 1, got: [...new Set([...r.got, ...e.got.map(w => w.i)])],
            miss: [...new Set([...missIds, ...r.miss.filter(id => !clean.some(w => w.i === id))])].slice(0, 80), stoneDay: day, stones: used + stones,
        };
        try { localStorage.setItem(KEY, JSON.stringify(nr)); } catch { /* 同上 */ }
        setRec(nr); setEnd({ m, best: m > r.best && r.runs > 0, got: [...new Set(clean)], miss: e.miss, stones, perfects: e.perfects, seals: e.got.length }); setView('end'); tune('home', .22);
        track('quest', `dig_end_${Math.min(900, Math.floor(m / 50) * 50)}`);
    };
    const on = (e: Ev) => {
        const E = eng.current;
        if (e.k === 'snd') snd(e.n, 0, { vol: e.vol, rate: e.rate });
        else if (e.k === 'say') say(e.id);
        else if (e.k === 'target') setTarget({ text: e.text, sub: e.sub, n: e.site.no });
        else if (e.k === 'right') {
            setBad(null); setCharge({ w: e.w, combo: e.combo, n: Date.now() });
            vs.current = { k: 0, said: 0, quiet: 0, from: performance.now() + 750 };   // お手本の声が終わってから聞く
            if (E) E.voiceK = micLive() ? () => vs.current.k : null;
            if (music.current) music.current.volume = .07;
        } else if (e.k === 'wrong') { setBad({ w: e.w, n: Date.now() }); after('bad', () => setBad(null), 3200); }
        else if (e.k === 'boom') {
            setCharge(null); setCoach(9); if (music.current) music.current.volume = .3;
            setBoom({ t: e.perfect ? 'PERFECT' : e.pow > .75 ? '大破壊' : e.pow > .4 ? '破壊' : 'ひび割れ', n: Date.now() }); after('boom', () => setBoom(null), 900);
        } else if (e.k === 'layer') { setSplash(e.n); tune(BGM[e.n]); after('splash', () => setSplash(null), 2400); if (e.n) track('quest', `dig_layer_${e.n}`); }
        else if (e.k === 'awake') { setAwake(e.on); if (music.current) music.current.playbackRate = e.on ? 1.18 : 1; }
        else if (e.k === 'best') { setBoom({ t: '自己最高', n: Date.now() }); after('boom', () => setBoom(null), 1200); }
        else if (e.k === 'end' && E) finish(E, e.m);
    };
    const onRef = useRef(on); onRef.current = on;

    const start = () => {
        if (!me || words.length < 100 || !cv.current) return;
        if (!music.current) { music.current = new Audio(); voice.current = new Audio(); }
        sndWarm(); tune(BGM[0]); if (micWanted() && mic === 'off') void turnMic();
        if (eng.current) eng.current.dead = true; cancelAnimationFrame(raf.current);
        const r = loadRec(), known = new Set([...r.got, ...Object.keys(loadStars())]);
        const crowd = D.mons.filter(m => m.stage === 1 && m.id !== me.id && m.rarity !== 'legend' && m.rarity !== 'myth').map(pal);
        // はじめの「target」は作っている最中に来る。画面の用意を先にすませておく
        setEnd(null); setCharge(null); setBad(null); setBoom(null); setAwake(false); setPause(false); setCopied(false); setCoach(r.runs < 5 ? 1 : 9); setView('play');
        keys.current.clear(); stick.current = null; track('quest', 'dig_start');
        const e = new Engine(cv.current, pal(me), words, crowd, { best: r.best, miss: r.miss, known }, ev => onRef.current(ev)); eng.current = e;
        if (process.env.NODE_ENV !== 'production') (window as unknown as { __dig: Engine }).__dig = e;
        let last = performance.now();
        const loop = (t: number) => {
            if (e.dead) return;
            const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t;
            if (!pauseRef.current) {
                if (micLive()) {
                    const now = micRead(dt), v = vs.current; if (vbar.current) vbar.current.style.transform = `scaleX(${Math.min(1, now.v / .12)})`;
                    if (e.state === 'charge' && t > v.from) { if (now.voice) { v.said += dt; v.quiet = 0; v.k = Math.min(1, v.k + dt / .42); } else if (v.said > .12) { v.quiet += dt; if (v.quiet > .3) e.voiceDone = true; } }
                }
                e.step(dt); e.draw();
                if (depth.current) depth.current.textContent = String(Math.max(0, Math.floor(e.y / M)));
                if (bar.current) bar.current.style.transform = `scaleX(${e.gauge / 100})`;
                if (near.current) near.current.style.opacity = String(e.state === 'play' ? Math.max(0, Math.min(1, 1 - (e.y - e.dread) / 300)) : 0);
            }
            raf.current = requestAnimationFrame(loop);
        };
        raf.current = requestAnimationFrame(loop);
    };

    // 指: 置いた所からの向きへ掘る。置くだけなら真下
    const down = (e: React.PointerEvent) => {
        if (stick.current || pause || view !== 'play') return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* もう離した指 */ }
        stick.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; const E = eng.current; if (!E) return; E.dx = E.dy = 0; E.press(true); setCoach(c => (c === 1 ? 2 : c));
    };
    const move = (e: React.PointerEvent) => {
        const s = stick.current, E = eng.current; if (!s || s.id !== e.pointerId || !E) return; const dx = e.clientX - s.x, dy = e.clientY - s.y, d = Math.hypot(dx, dy);
        E.dx = dx / 42; E.dy = dy / 42; if (d > 64) { s.x += dx / d * (d - 64); s.y += dy / d * (d - 64); }
    };
    const up = (e: React.PointerEvent) => { if (stick.current?.id !== e.pointerId) return; stick.current = null; eng.current?.press(false); };
    useEffect(() => {
        if (view !== 'play') return; const held = keys.current;
        const set = () => { const E = eng.current; if (!E || stick.current) return; let x = 0, y = 0; for (const k of held) { x += DIR[k][0]; y += DIR[k][1]; } E.dx = x; E.dy = y; const h = held.size > 0; if (h !== E.hold) E.press(h); };
        const kd = (e: KeyboardEvent) => { if (e.code === 'Escape') { setPause(p => !p); return; } if (!DIR[e.code] || pauseRef.current) return; e.preventDefault(); if (!e.repeat) { held.add(e.code); set(); setCoach(c => (c === 1 ? 2 : c)); } };
        const ku = (e: KeyboardEvent) => { if (held.delete(e.code)) set(); };
        const rs = () => eng.current?.resize(), hide = () => { if (document.hidden) { setPause(true); held.clear(); stick.current = null; eng.current?.press(false); } };
        window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('resize', rs); document.addEventListener('visibilitychange', hide);
        return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', rs); document.removeEventListener('visibilitychange', hide); };
    }, [view]);
    useEffect(() => { const a = music.current; if (!a) return; if (pause) a.pause(); else if (view !== 'title') void a.play().catch(() => { /* 同上 */ }); }, [pause, view]);
    const quit = () => { if (eng.current) eng.current.dead = true; cancelAnimationFrame(raf.current); setPause(false); music.current?.pause(); micClose(); setMic('off'); setView('title'); };
    const share = async () => {
        if (!end) return; const text = `英語を叫んで 地下${end.m}mまで掘った。封印 ${end.seals}枚\n`, url = 'https://www.toniolab.com/word-monsters/dig';
        try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + url); setCopied(true); } } catch { /* やめた */ }
    };
    const c = me ? D.types[me.type].color : GOLD, layer = LAYERS[Math.min(5, Math.floor((end?.m || 0) / LAYER_M))];

    return (
        <div className="dg" data-dig={view} data-own-sfx>
            <style>{CSS}</style>
            <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()} />
            {view === 'play' && <>
                <div ref={near} className="dg-near" />
                <div className="dg-top">
                    <div className="dg-row">
                        <div className="dg-depth"><span ref={depth}>0</span><small>m</small></div>
                        <div className={`dg-gauge${awake ? ' on' : ''}`}><div ref={bar} /><b>{awake ? '暴走' : '暴走まで'}</b></div>
                        <button onClick={flipMute}>{mute ? '音 OFF' : '音 ON'}</button>
                        <button data-dig-pause onClick={() => setPause(true)}>止める</button>
                    </div>
                    {target && !charge && (
                        <div key={target.n} data-dig-target className="dg-target">
                            <small>{target.sub ? '空いた所に入る英語を砕け' : 'この意味の英語を砕け'}</small>
                            <b style={{ fontSize: target.sub ? 17 : target.text.length > 13 ? 20 : 27, fontFamily: target.sub ? 'Georgia, serif' : serif }}>{target.text}</b>
                            {target.sub && <i>{target.sub}</i>}
                        </div>
                    )}
                    {bad && !charge && <div key={bad.n} data-dig-bad className="dg-bad"><b>{bad.w.w}</b> は「{bad.w.j}」</div>}
                </div>
                {charge && me && (
                    <div key={charge.n} className="dg-charge">
                        <Shout id={me.id} img={pal(me).img} word="" color={c} low />
                        <div className="dg-word" style={{ fontSize: `min(${Math.min(17, 100 / Math.max(5, charge.w.w.length))}vw, ${Math.min(104, 640 / Math.max(5, charge.w.w.length))}px)`, textShadow: `0 5px 0 #1A1206, 0 0 34px ${c}` }}>{charge.w.w.toUpperCase()}</div>
                        <div className="dg-ja">{charge.w.j}</div>
                        <div className="dg-how">{mic === 'on' ? '声に出して 叫べ' : '押してためて 輪が重なったら 離せ'}</div>
                        {mic === 'on' && <div className="dg-vbar"><div ref={vbar} /></div>}
                        {charge.combo > 1 && <div className="dg-combo">{charge.combo} 連続</div>}
                    </div>
                )}
                {boom && <div key={boom.n} className="dg-boom">{boom.t}</div>}
                {splash !== null && <div key={splash} className="dg-splash"><small>{LAYERS[splash].band ? `TOEIC ${LAYERS[splash].band}` : 'TOEIC 全範囲'}</small><b>{LAYERS[splash].name}</b></div>}
                {(coach === 1 || coach === 2) && !charge && <div className="dg-coach">{coach === 1 ? '指を置くと掘る。動かした方へ進む' : '上から静けさが来る。追いつかれる前に 正しい結晶を砕け'}<small>パソコンは 矢印キー</small></div>}
                {pause && (
                    <div className="dg-over"><div className="dg-card">
                        <h2>止めている</h2>
                        <button className="dg-go" data-dig-resume onClick={() => setPause(false)}>つづける</button>
                        <button className="dg-sub" onClick={() => void turnMic()}>{mic === 'on' ? 'マイク ON(押すと切る)' : mic === 'ng' ? 'マイクが使えない' : 'マイクで叫ぶ'}</button>
                        <button className="dg-sub" onClick={quit}>やめる</button>
                    </div></div>
                )}
            </>}
            {view === 'title' && (
                <div className="dg-title"><div className="dg-tin">
                    <small>WORD MONSTERS</small>
                    <h1><span>叫んで</span><span>掘れ</span></h1>
                    <p>英語を叫ぶと、地面が抜ける。</p>
                    {me && (
                        <div className="dg-pick">
                            {leads.map(m => (
                                <button key={m.id} aria-pressed={m.id === me.id} data-dig-lead={m.id} onClick={() => setMe(m)} style={{ borderColor: m.id === me.id ? '#FFF6C8' : 'transparent', background: m.id === me.id ? `${D.types[m.type].color}cc` : 'rgba(0,0,0,.4)' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={pal(m).img} alt={m.name} />
                                </button>
                            ))}
                        </div>
                    )}
                    {fail ? <button className="dg-go" onClick={loadWords}>読みこみ直す</button> : <button className="dg-go" data-dig-start disabled={words.length < 100 || !me} onClick={start}>{words.length < 100 ? '準備中' : '飛びこむ'}</button>}
                    <ol className="dg-rule" data-dig-rule><li>指を置いて 動かした方へ掘る</li><li>日本語に合う 英語の結晶を砕く</li><li>押してため、輪が重なったら 離す</li></ol>
                    <button className={`dg-mic ${mic}`} data-dig-mic={mic} onClick={() => void turnMic()}><b>{mic === 'on' ? 'マイク ON。自分の声で壊せる' : mic === 'ng' ? 'マイクが使えない。長押しで遊べる' : 'マイクを入れて 声で壊す'}</b><span>声は録らない・送らない</span></button>
                    <div className="dg-rec">{rec.best > 0 ? <>自己最高 <b>{rec.best}m</b> ・ 取り戻した言葉 <b>{rec.got.length}</b>/990</> : '地の底に 990の言葉が沈んでいる'}</div>
                    <a href="/word-duel/quest" style={{ ...BACK, margin: '10px auto 0' }}>← 旅へ</a>
                </div></div>
            )}
            {view === 'end' && end && (
                <div className="dg-over"><div className="dg-card" data-dig-end={end.m}>
                    <small style={{ color: layer.glow }}>{layer.name}</small>
                    <div className="dg-big">{end.m}<i>m</i></div>
                    {end.best && <div className="dg-new">自己最高</div>}
                    <div className="dg-rec">砕いた封印 <b>{end.seals}</b> ・ PERFECT <b>{end.perfects}</b> ・ 石 <b>+{end.stones}</b></div>
                    <button className="dg-go" data-dig-again onClick={start}>もっと掘る</button>
                    {end.miss.length > 0 && <div className="dg-list"><h3>次に潜ると また出る言葉</h3>{end.miss.map(w => <button key={w.i} onClick={() => say(w.i)}><b>{w.w}</b><span>{w.j}</span></button>)}</div>}
                    {end.got.length > 0 && <div className="dg-list ok"><h3>取り戻した言葉(押すと声)</h3>{end.got.map(w => <button key={w.i} onClick={() => say(w.i)}><b>{w.w}</b><span>{w.j}</span></button>)}</div>}
                    <div style={{ display: 'flex', gap: 8 }}><button className="dg-sub" onClick={() => void share()}>{copied ? 'コピーした' : '友だちに送る'}</button><button className="dg-sub" onClick={() => setView('title')}>相棒をかえる</button></div>
                </div></div>
            )}
        </div>
    );
}
