'use client';

/**
 * WORD DUEL 1分勝負(試作)の画面。決まりは page.tsx の頭に。
 *   - 言葉の札が奥から迫ってくる。下の2つの意味のどちらかを押す(← → でも)。当たれば斬れる
 *   - 点 = 100 × 倍率 × 速さ(早いほど高い)。4枚つづけて当てるごとに倍率 +1(5倍まで)
 *   - 外す・間に合わない = 残り時間 −4秒、倍率は1に戻る。正しい意味を見せて、その言葉は3枚あとにもう1回来る(ここで覚える)
 *   - 当てるたびに、札が来る時間が3%ずつ短くなる(4.2秒 → 最短1.5秒)
 *   - 記録は端末の中だけ(duel:rush:v1)。iwasaki とトニオラボで同じファイルを置く
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type RushQ = { id: string; word: string; ja: string; wrong: string; band: number; left: boolean };
type Rec = { best: number; day: string; dayBest: number; plays: number };
type Miss = { id: string; word: string; ja: string };

const TOTAL = 60, PENALTY = 4, T0 = 4.2, TMIN = 1.5;
const KEY = 'duel:rush:v1';
const load = (): Rec => { try { return { best: 0, day: '', dayBest: 0, plays: 0, ...(JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<Rec>) }; } catch { return { best: 0, day: '', dayBest: 0, plays: 0 }; } };
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';

const CSS = `
@keyframes rush-in { 0% { transform: translate(-50%, 0) scale(.34); opacity: .55; } 12% { opacity: 1; } 100% { transform: translate(-50%, var(--d)) scale(1); opacity: 1; } }
@keyframes rush-danger { 0%, 62% { opacity: 0; } 100% { opacity: .85; } }
@keyframes rush-cut-l { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 100% { transform: translate(-70%, 30%) rotate(-24deg); opacity: 0; } }
@keyframes rush-cut-r { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 100% { transform: translate(70%, 30%) rotate(24deg); opacity: 0; } }
@keyframes rush-slash { 0% { transform: translate(-50%, -50%) rotate(-28deg) scaleX(0); opacity: 1; } 45% { transform: translate(-50%, -50%) rotate(-28deg) scaleX(1); opacity: 1; } 100% { transform: translate(-50%, -50%) rotate(-28deg) scaleX(1.1); opacity: 0; } }
@keyframes rush-pop { 0% { transform: translate(-50%, 0) scale(.6); opacity: 0; } 25% { transform: translate(-50%, -14px) scale(1.15); opacity: 1; } 100% { transform: translate(-50%, -64px) scale(1); opacity: 0; } }
@keyframes rush-shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-9px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(4px); } }
@keyframes rush-bump { 0% { transform: scale(1); } 35% { transform: scale(1.28); } 100% { transform: scale(1); } }
@keyframes rush-up { 0% { opacity: 0; transform: translateY(14px); } 100% { opacity: 1; transform: none; } }
.rush-btn:active { transform: translateY(2px) scale(.985); }
`;

export default function Rush({ day, qs }: { day: string; qs: RushQ[] }) {
    const [on, setOn] = useState(false);                       // 画面に出せる(ブラウザ側で動き出した)
    const [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
    const [rec, setRec] = useState<Rec>({ best: 0, day: '', dayBest: 0, plays: 0 });
    const [sound, setSound] = useState(true);
    const [n, setN] = useState(0);                             // 何枚目か(札の動きを作り直す鍵)
    const [cur, setCur] = useState<RushQ | null>(null);
    const [score, setScore] = useState(0);
    const [combo, setCombo] = useState(0);
    const [left, setLeft] = useState(TOTAL);
    const [fx, setFx] = useState<{ kind: 'hit' | 'miss'; text: string; k: number; p: number } | null>(null);   // p = 答えたとき、札がどこまで来ていたか(0〜1)
    const [laneH, setLaneH] = useState(300);
    const [res, setRes] = useState<{ score: number; hit: number; miss: number; max: number; prevBest: number; missed: Miss[] } | null>(null);
    const [shown, setShown] = useState(0);                     // 結果の数字を数え上げる
    const [copied, setCopied] = useState(false);
    const lane = useRef<HTMLDivElement>(null);
    const g = useRef({ queue: [] as RushQ[], qi: 0, score: 0, combo: 0, max: 0, hit: 0, miss: 0, end: 0, born: 0, T: T0, lock: false, missed: [] as Miss[], again: new Set<string>() });
    const timers = useRef<number[]>([]);
    const raf = useRef(0);
    const soundRef = useRef(sound); soundRef.current = sound;
    const voice = useRef<HTMLAudioElement | null>(null);

    useEffect(() => { setOn(true); setRec(load()); try { setSound(localStorage.getItem('duel:rush:sound') !== '0'); } catch { /* 保存できない端末 */ } }, []);
    useEffect(() => { const el = lane.current; if (!el) return; const read = () => setLaneH(el.clientHeight); read(); const ro = new ResizeObserver(read); ro.observe(el); return () => ro.disconnect(); }, [on, phase]);
    useEffect(() => () => { timers.current.forEach(t => window.clearTimeout(t)); cancelAnimationFrame(raf.current); voice.current?.pause(); }, []);

    const sfx = (name: string, vol = 0.5) => { if (!soundRef.current) return; try { const a = new Audio(`/duel/sfx/${name}.mp3`); a.volume = vol; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ } };
    const say = (id: string) => { if (!soundRef.current) return; try { voice.current?.pause(); const a = new Audio(`/duel/voice/w-${id}.mp3?v=2`); voice.current = a; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ } };
    const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

    const finish = useCallback(() => {
        const s = g.current; cancelAnimationFrame(raf.current); s.lock = true; setCur(null);
        const old = load(), prevBest = old.best;
        const next: Rec = { best: Math.max(old.best, s.score), day, dayBest: Math.max(old.day === day ? old.dayBest : 0, s.score), plays: old.plays + 1 };
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* 保存できない端末 */ }
        setRec(next); setRes({ score: s.score, hit: s.hit, miss: s.miss, max: s.max, prevBest, missed: s.missed }); setShown(0); setPhase('over');
        if (soundRef.current) { try { const a = new Audio(`/duel/sfx/${s.score > prevBest && s.score > 0 ? 'win' : 'end'}.mp3`); a.volume = 0.5; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ } }
    }, [day]);

    const deal = useCallback(() => {
        const s = g.current; if (s.end - performance.now() <= 0) { finish(); return; }
        const q = s.queue[s.qi % s.queue.length]; s.qi += 1; s.born = performance.now(); s.lock = false;
        setCur(q); setN(k => k + 1); say(q.id);
    }, [finish]);    

    const start = () => {
        timers.current.forEach(t => window.clearTimeout(t)); timers.current = [];
        g.current = { queue: [...qs], qi: 0, score: 0, combo: 0, max: 0, hit: 0, miss: 0, end: performance.now() + TOTAL * 1000, born: 0, T: T0, lock: false, missed: [], again: new Set() };
        setScore(0); setCombo(0); setLeft(TOTAL); setFx(null); setRes(null); setCopied(false); setPhase('play');
        sfx('turn', 0.4);
        const tick = () => { const rem = Math.max(0, (g.current.end - performance.now()) / 1000); setLeft(rem); if (rem <= 0) { finish(); return; } raf.current = requestAnimationFrame(tick); };
        cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(tick);
        later(deal, 350);
    };

    /** 答える。pick = 選んだ意味(間に合わなかったら null) */
    const answer = useCallback((pick: string | null) => {
        const s = g.current; if (s.lock || !cur || phase !== 'play') return;
        s.lock = true;
        const used = (performance.now() - s.born) / 1000, frac = Math.max(0, 1 - used / s.T);
        if (pick === cur.ja) {
            const mult = Math.min(5, 1 + Math.floor(s.combo / 4)), pts = Math.round(100 * mult * (0.5 + 0.5 * frac) / 10) * 10;
            s.combo += 1; s.max = Math.max(s.max, s.combo); s.hit += 1; s.score += pts; s.T = Math.max(TMIN, s.T * 0.97);
            setScore(s.score); setCombo(s.combo); setFx({ kind: 'hit', text: `+${pts}`, k: s.qi, p: 1 - frac });
            sfx('strike', 0.55);
            later(deal, 230);
        } else {
            s.combo = 0; s.miss += 1; s.end -= PENALTY * 1000;
            if (!s.missed.some(m => m.id === cur.id)) s.missed.push({ id: cur.id, word: cur.word, ja: cur.ja });
            if (!s.again.has(cur.id)) { s.again.add(cur.id); s.queue.splice(Math.min(s.queue.length, s.qi + 3), 0, { ...cur, left: !cur.left }); }   // 3枚あとに、もう1回
            setCombo(0); setFx({ kind: 'miss', text: `−${PENALTY}秒`, k: s.qi, p: 1 - frac });
            sfx('hit', 0.6);
            later(deal, 1100);
        }
    }, [cur, phase, deal]);    

    // ← → / A D で選ぶ。Enter・スペースで始める・もう1回
    const keyRef = useRef<(e: KeyboardEvent) => void>(() => { /* 下で入れる */ });
    keyRef.current = (e: KeyboardEvent) => {
            if (phase === 'play' && cur) {
                const l = e.key === 'ArrowLeft' || e.key === 'a' || e.key === '1', r = e.key === 'ArrowRight' || e.key === 'd' || e.key === '2';
                if (l || r) { e.preventDefault(); answer(l === cur.left ? cur.ja : cur.wrong); }
            } else if (phase !== 'play' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); start(); }
    };
    useEffect(() => { const h = (e: KeyboardEvent) => keyRef.current(e); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);

    // 結果の点を数え上げる
    useEffect(() => {
        if (phase !== 'over' || !res) return;
        const t0 = performance.now(); let id = 0;
        const step = () => { const k = Math.min(1, (performance.now() - t0) / 900); setShown(Math.round(res.score * (1 - Math.pow(1 - k, 3)))); if (k < 1) id = requestAnimationFrame(step); };
        id = requestAnimationFrame(step);
        return () => cancelAnimationFrame(id);
    }, [phase, res]);

    const share = async () => {
        if (!res) return;
        const url = `${window.location.origin}/english/duel/rush`, text = `WORD DUEL 1分勝負 ${res.score}点(${res.hit}枚斬り・最大${res.max}連)。きょうの並びは全員同じ。`;
        try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch { return; }
        try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); } catch { /* 写せない端末 */ }
    };
    const toggleSound = () => { const v = !sound; setSound(v); try { localStorage.setItem('duel:rush:sound', v ? '1' : '0'); } catch { /* 保存できない端末 */ } if (!v) voice.current?.pause(); };

    if (!on) return null;
    const mult = Math.min(5, 1 + Math.floor(combo / 4)), low = left <= 10;
    const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(42,31,8,0.92), rgba(20,14,4,0.96))', border: '1.5px solid #D4AF37', borderRadius: 14 };
    const big: React.CSSProperties = { border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontFamily: serif, fontWeight: 900, borderRadius: 14, cursor: 'pointer', boxShadow: '0 10px 28px rgba(0,0,0,0.55), 0 0 26px rgba(246,200,95,0.5)' };
    const choice = (text: string) => (
        <button key={`${n}-${text}`} className="rush-btn" data-rush-choice={text === cur?.ja ? 'right' : 'wrong'} onClick={() => answer(text)} style={{ flex: 1, minHeight: 78, padding: '10px 12px', borderRadius: 16, cursor: 'pointer', color: '#FFFDF2', fontSize: 'clamp(16px, 4.6vw, 21px)', fontWeight: 900, lineHeight: 1.3, border: '2px solid #D4AF37', background: 'linear-gradient(180deg, rgba(60,44,12,0.96), rgba(24,17,5,0.98))', boxShadow: '0 8px 20px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,242,168,0.16)', transition: 'transform .06s ease' }}>{text}</button>
    );

    return createPortal(
        <div id="duel-rush" data-rush={phase} style={{ position: 'fixed', inset: 0, zIndex: 99999, overflow: 'hidden', color: '#fff', background: 'radial-gradient(ellipse at 50% 18%, #4a3812 0%, #1c1407 55%, #0c0803 100%)', display: 'flex', justifyContent: 'center' }}>
            <style>{CSS}</style>
            <div style={{ width: '100%', maxWidth: 560, height: '100%', display: 'flex', flexDirection: 'column', padding: '10px 14px 14px', boxSizing: 'border-box' }}>
                {/* 上の帯 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <a href="/english/duel" style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 12, padding: '6px 12px', textDecoration: 'none' }}>‹ WORD DUEL</a>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>1分勝負</div>
                    <span style={{ fontSize: 10, fontWeight: 900, color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '1px 8px' }}>試作</span>
                    <button onClick={toggleSound} style={{ ...plate, marginLeft: 'auto', color: sound ? '#A7F3D0' : 'rgba(255,242,168,0.7)', fontWeight: 800, fontSize: 12, padding: '6px 12px', cursor: 'pointer' }}>{sound ? '音 入' : '音 切'}</button>
                </div>

                {phase === 'ready' && (
                    <div data-rush-ready style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16, animation: 'rush-up .4s ease-out both' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(44px, 13vw, 72px)', lineHeight: 1, letterSpacing: 3, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 4px 0 rgba(0,0,0,0.5))' }}>60</div>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, color: '#FFF6C8', marginTop: 4 }}>秒で、何枚斬れるか</div>
                        </div>
                        <div style={{ ...plate, padding: '14px 18px', fontSize: 16, lineHeight: 1.9, color: '#FFFDF2' }}>
                            <div>言葉が1枚ずつ来る。</div>
                            <div>下の2つから、意味を選ぶ。</div>
                            <div>速いほど点が高い。外すと <b style={{ color: '#FB7185' }}>−{PENALTY}秒</b>。</div>
                        </div>
                        <button data-rush-start className="rush-btn" onClick={start} style={{ ...big, fontSize: 28, padding: '18px 0', letterSpacing: 4 }}>はじめる</button>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, fontSize: 13, color: '#D8CBA0' }}>
                            <span>自己ベスト <b style={{ color: '#FFF6C8', fontFamily: serif, fontSize: 18 }}>{rec.best}</b></span>
                            <span>きょう <b style={{ color: '#FFF6C8', fontFamily: serif, fontSize: 18 }}>{rec.day === day ? rec.dayBest : 0}</b></span>
                        </div>
                        <div style={{ textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>きょうの並びは全員同じ。キーボードは ← →。</div>
                    </div>
                )}

                {phase === 'play' && (
                    <>
                        {/* 残り時間・点・倍率 */}
                        <div style={{ marginTop: 10 }}>
                            <div style={{ height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}><div data-rush-time style={{ width: `${(left / TOTAL) * 100}%`, height: '100%', background: low ? 'linear-gradient(90deg, #E11D48, #FB7185)' : 'linear-gradient(90deg, #F6C85F, #FFF6C8)' }} /></div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6 }}>
                                <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, color: low ? '#FB7185' : '#FFF6C8', minWidth: 46 }}>{Math.ceil(left)}<span style={{ fontSize: 12 }}>秒</span></span>
                                <span data-rush-score key={`sc${score}`} style={{ flex: 1, textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 38, lineHeight: 1, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.5)', animation: score ? 'rush-bump .22s ease-out' : undefined }}>{score}</span>
                                <span key={`m${mult}`} style={{ minWidth: 46, textAlign: 'right', fontFamily: serif, fontWeight: 900, fontSize: mult > 1 ? 24 : 18, color: mult > 1 ? '#F6C85F' : 'rgba(255,255,255,0.45)', animation: mult > 1 ? 'rush-bump .3s ease-out' : undefined }}>×{mult}</span>
                            </div>
                        </div>
                        {/* 札が迫ってくる道 */}
                        <div ref={lane} style={{ position: 'relative', flex: 1, minHeight: 160, marginTop: 4, overflow: 'hidden', borderRadius: 16 }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,246,200,0.06) 0%, rgba(255,246,200,0) 55%)', clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)' }} />
                            {cur && (
                                <div key={n} data-rush-card={cur.id} onAnimationEnd={e => { if (e.animationName === 'rush-in') answer(null); }}
                                    style={{ position: 'absolute', left: '50%', top: 0, width: 'min(46vw, 210px)', aspectRatio: '3 / 4', ['--d' as string]: `${Math.max(0, laneH - Math.min(typeof window !== 'undefined' ? window.innerWidth * 0.46 : 210, 210) * 4 / 3 - 6)}px`, transformOrigin: '50% 0', animation: fx && fx.k === g.current.qi ? undefined : `rush-in ${g.current.T}s linear forwards`, transform: fx && fx.k === g.current.qi ? `translate(-50%, calc(var(--d) * ${fx.p})) scale(${0.34 + 0.66 * fx.p})` : undefined }}>
                                    {fx && fx.k === g.current.qi && fx.kind === 'hit' ? (
                                        <>
                                            <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 100% 0, 0 100%)', animation: 'rush-cut-l .26s ease-out forwards' }}><CardFace q={cur} /></div>
                                            <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(100% 0, 100% 100%, 0 100%)', animation: 'rush-cut-r .26s ease-out forwards' }}><CardFace q={cur} /></div>
                                            <div style={{ position: 'absolute', left: '50%', top: '50%', width: '170%', height: 6, borderRadius: 3, background: 'linear-gradient(90deg, transparent, #fff, #FFF6C8, transparent)', boxShadow: '0 0 18px #FFF6C8', animation: 'rush-slash .26s ease-out forwards' }} />
                                        </>
                                    ) : <div style={{ position: 'absolute', inset: 0, animation: fx && fx.k === g.current.qi && fx.kind === 'miss' ? 'rush-shake .32s ease' : undefined }}><CardFace q={cur} miss={!!fx && fx.k === g.current.qi && fx.kind === 'miss'} /></div>}
                                    {!(fx && fx.k === g.current.qi) && <div style={{ position: 'absolute', inset: -4, borderRadius: 16, boxShadow: '0 0 0 3px #E11D48, 0 0 26px 6px rgba(225,29,72,0.8)', animation: `rush-danger ${g.current.T}s linear forwards`, pointerEvents: 'none' }} />}
                                </div>
                            )}
                            {fx?.kind === 'miss' && fx.k === g.current.qi && <div key={`red${fx.k}`} style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 60%, rgba(225,29,72,0.45), transparent 70%)', animation: 'rush-pop 1s ease-out forwards', transformOrigin: '0 0', left: '50%', width: '100%', pointerEvents: 'none' }} />}
                            {fx && <div key={`fx${fx.k}${fx.kind}`} style={{ position: 'absolute', left: '50%', top: '34%', fontFamily: serif, fontWeight: 900, fontSize: 40, color: fx.kind === 'hit' ? '#FFF6C8' : '#FB7185', textShadow: '0 3px 0 rgba(0,0,0,0.6), 0 0 18px rgba(246,200,95,0.6)', animation: 'rush-pop .7s ease-out forwards', pointerEvents: 'none', whiteSpace: 'nowrap' }}>{fx.text}</div>}
                            {combo >= 2 && <div key={`c${combo}`} style={{ position: 'absolute', right: 6, top: 6, fontFamily: serif, fontWeight: 900, fontSize: 22, color: '#F6C85F', textShadow: '0 2px 0 #000', animation: 'rush-bump .25s ease-out' }}>{combo}連</div>}
                        </div>
                        {/* いまの言葉と、2つの意味 */}
                        <div style={{ textAlign: 'center', minHeight: 64, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                            <div data-rush-word style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(30px, 9vw, 46px)', lineHeight: 1.05, letterSpacing: 1, color: '#FFF6C8', textShadow: '0 3px 0 rgba(0,0,0,0.6)' }}>{cur?.word || ''}</div>
                            {fx?.kind === 'miss' && cur && fx.k === g.current.qi && <div data-rush-reveal style={{ fontSize: 17, fontWeight: 900, color: '#6EE7B7', marginTop: 2 }}>＝ {cur.ja}</div>}
                        </div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 6, opacity: fx?.kind === 'miss' && fx.k === g.current.qi ? 0.35 : 1 }}>
                            {cur ? (cur.left ? [cur.ja, cur.wrong] : [cur.wrong, cur.ja]).map(choice) : <div style={{ minHeight: 78 }} />}
                        </div>
                    </>
                )}

                {phase === 'over' && res && (
                    <div data-rush-over style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 14, animation: 'rush-up .4s ease-out both' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 4, color: '#F6C85F' }}>{res.score > res.prevBest && res.score > 0 ? '自己ベスト更新' : 'おわり'}</div>
                            <div data-rush-final style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(56px, 17vw, 92px)', lineHeight: 1, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 4px 0 rgba(0,0,0,0.5))' }}>{shown}</div>
                            <div data-rush-gap style={{ fontSize: 15, fontWeight: 900, color: '#FFFDF2', marginTop: 4 }}>{res.score > res.prevBest ? (res.prevBest ? `前の自己ベストより +${res.score - res.prevBest}` : 'これが最初の記録') : `自己ベストまで、あと ${res.prevBest - res.score + 10} 点`}</div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                            {([['斬った', res.hit, '枚'], ['外した', res.miss, '枚'], ['最大', res.max, '連']] as [string, number, string][]).map(([k, v, u]) => (
                                <div key={k} style={{ ...plate, padding: '8px 10px', textAlign: 'center' }}><div style={{ fontSize: 12, color: '#D8CBA0', fontWeight: 800 }}>{k}</div><div style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, color: '#FFF6C8' }}>{v}<span style={{ fontSize: 12, color: '#F6C85F', marginLeft: 3 }}>{u}</span></div></div>
                            ))}
                        </div>
                        <button data-rush-again className="rush-btn" onClick={start} style={{ ...big, fontSize: 26, padding: '16px 0', letterSpacing: 4 }}>もう1回</button>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button onClick={share} style={{ ...plate, flex: 1, color: '#FFF2A8', fontWeight: 900, fontSize: 15, padding: '12px 0', cursor: 'pointer' }}>{copied ? '写した' : '点を友だちに送る'}</button>
                            <a href="/english/duel" style={{ ...plate, flex: 1, color: '#FFF2A8', fontWeight: 900, fontSize: 15, padding: '12px 0', textAlign: 'center', textDecoration: 'none' }}>カード対戦へ</a>
                        </div>
                        {res.missed.length > 0 && (
                            <div style={{ ...plate, padding: '10px 12px' }}>
                                <div style={{ fontSize: 12, fontWeight: 900, color: '#F6C85F', marginBottom: 4 }}>外した言葉(押すと聞ける)</div>
                                {res.missed.map(m => (
                                    <button key={m.id} data-rush-missed onClick={() => say(m.id)} style={{ display: 'flex', width: '100%', gap: 10, alignItems: 'baseline', textAlign: 'left', padding: '7px 10px', marginTop: 4, borderRadius: 8, border: '1px solid rgba(212,175,55,0.4)', background: 'rgba(255,246,200,0.05)', color: '#fff', cursor: 'pointer' }}>
                                        <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, color: '#FFF6C8' }}>{m.word}</span><span style={{ fontSize: 14 }}>{m.ja}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>,
        document.body,
    );
}

/** 札の表。絵は軽い版(public/duel/art-s) */
function CardFace({ q, miss }: { q: RushQ; miss?: boolean }) {
    return (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 12, overflow: 'hidden', border: `3px solid ${miss ? '#E11D48' : '#D4AF37'}`, boxShadow: '0 14px 30px rgba(0,0,0,0.65), inset 0 0 0 1px rgba(255,246,200,0.4)', background: `#1B1408 center / cover no-repeat url(/duel/art-s/card-${q.id}.webp)`, filter: miss ? 'grayscale(.7) brightness(.7)' : undefined }}>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '14px 6px 6px', background: 'linear-gradient(180deg, transparent, rgba(8,6,2,0.9))', textAlign: 'center', fontFamily: serif, fontStyle: 'italic', fontWeight: 900, fontSize: 'clamp(13px, 3.8vw, 18px)', color: '#FFF6C8' }}>{q.word}</div>
            <div style={{ position: 'absolute', left: 6, top: 6, fontSize: 10, fontWeight: 900, color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '0 7px' }}>{q.band}</div>
        </div>
    );
}
