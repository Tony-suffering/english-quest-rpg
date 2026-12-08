'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { playSfx, loadSfx } from '@/app/english/duel/DuelGame';
import { track } from '@/lib/duel-track';
import { burst, confetti, word as fxWord, rim, shake, fxEl } from '../quest/Fx';

/**
 * 単語スロット。1問 = 1回転。
 *   当てる → 3つの窓がまわる → そろえば大当たり(そのモンスターが手に入る) → 確変(8回、当たりやすい)
 *   2つそろうとリーチ(3つ目がゆっくり止まる)
 *   外す → まわらない。その語は3問あとに「リベンジ」で戻る。リベンジを当てるとリーチ確定(外した語がいちばん熱い)
 *   天井: 30回まわして大当たりが無ければ、次は確定。残りの回数は上にいつも出す
 * 記録は端末の中(duel:spin:v1)。
 */
type W = { i: string; w: string; j: string; b: number; p: string; l: string; lj: string };
type M = { id: string; name: string; type: string; rarity: string; art: string | null };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: M[] };
const MONS = D.mons;
const img = (m: M) => m.art || `/monster/${m.id}.webp`;
const RANK: Record<string, { ja: string; w: number; c: string }> = {
    common: { ja: 'ノーマル', w: 52, c: '#C9BB94' }, uncommon: { ja: 'レア', w: 33, c: '#5CC8F5' }, rare: { ja: '激レア', w: 10, c: '#C084FC' },
    partner: { ja: '相棒', w: 4, c: '#F6C85F' }, legend: { ja: '伝説', w: .9, c: '#FB7185' }, myth: { ja: '幻', w: .1, c: '#FFFFFF' },
};
const BANDS = [500, 600, 700, 800, 900];
const KEY = 'duel:spin:v1';
const CEIL = 30, FEVER = 8;
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
type Save = { band: number; coins: number; mons: Record<string, number>; pity: number; spins: number; jack: number; best: number; ok: Record<string, number> };
const fresh = (): Save => ({ band: 600, coins: 0, mons: {}, pity: 0, spins: 0, jack: 0, best: 0, ok: {} });
const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function prize(fever: boolean): M {
    const pool = MONS.map(m => ({ m, w: (RANK[m.rarity]?.w ?? 1) * (fever && ['rare', 'partner', 'legend', 'myth'].includes(m.rarity) ? 2.5 : 1) / Math.max(1, MONS.filter(x => x.rarity === m.rarity).length) }));
    let t = Math.random() * pool.reduce((s, p) => s + p.w, 0);
    for (const p of pool) { t -= p.w; if (t <= 0) return p.m; }
    return pool[0].m;
}
type Q = { w: W; choices: string[]; hot: boolean };
type Res = { kind: 'jack' | 'reach' | 'miss'; reels: [M, M, M] };

export default function Spin() {
    const [words, setWords] = useState<W[] | null>(null);
    const [save, setSave] = useState<Save>(fresh);
    const [ready, setReady] = useState(false);
    const [q, setQ] = useState<Q | null>(null);
    const [pick, setPick] = useState<string | null>(null);
    const [phase, setPhase] = useState<'ask' | 'wrong' | 'spin' | 'reach' | 'jack'>('ask');
    const [reels, setReels] = useState<M[]>(() => [MONS[0], MONS[3], MONS[6]]);
    const [stopped, setStopped] = useState([true, true, true]);
    const [combo, setCombo] = useState(0);
    const [fever, setFever] = useState(0);
    const [got, setGot] = useState<{ m: M; isNew: boolean; n: number } | null>(null);
    const [mute, setMute] = useState(false);
    const [book, setBook] = useState(false);
    const turn = useRef(0);
    const revenge = useRef<{ id: string; due: number }[]>([]);
    const recent = useRef<string[]>([]);
    const timers = useRef<number[]>([]);
    const reelBox = useRef<HTMLDivElement | null>(null);
    const root = useRef<HTMLDivElement | null>(null);
    const sx = useCallback((n: string) => { if (!mute) playSfx(n); }, [mute]);

    useEffect(() => {
        try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) setSave({ ...fresh(), ...s }); setMute(localStorage.getItem('duel:quest:mute:v1') === '1'); } catch { /* 記録なしで始める */ }
        setReady(true); track('spin', 's_open');
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: W[] }) => setWords(d.words)).catch(() => setWords([]));
        const on = () => loadSfx(); window.addEventListener('pointerdown', on, { once: true });
        return () => { timers.current.forEach(t => { window.clearTimeout(t); window.clearInterval(t); }); };
    }, []);
    const persist = (n: Save) => { setSave(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 保存できなくても続く */ } };
    const later = (f: () => void, ms: number) => { const t = window.setTimeout(f, ms); timers.current.push(t); return t; };

    const pool = useMemo(() => (words || []).filter(w => w.b === save.band), [words, save.band]);
    const ask = useCallback(() => {
        if (!pool.length) return;
        turn.current += 1;
        const due = revenge.current.find(r => r.due <= turn.current);
        let w: W | undefined; let hot = false;
        if (due) { w = pool.find(x => x.i === due.id) || (words || []).find(x => x.i === due.id); revenge.current = revenge.current.filter(r => r !== due); hot = !!w; }
        if (!w) { const c = pool.filter(x => !recent.current.includes(x.i)); w = rnd(c.length ? c : pool); }
        recent.current = [...recent.current, w.i].slice(-24);
        const same = pool.filter(x => x.i !== w!.i && x.j !== w!.j && x.p === w!.p), any = pool.filter(x => x.i !== w!.i && x.j !== w!.j);
        const others = shuffle(same.length >= 2 ? same : any).slice(0, 2).map(x => x.j);
        setQ({ w, choices: shuffle([w.j, ...others]), hot }); setPick(null); setPhase('ask');
    }, [pool, words]);
    useEffect(() => { if (ready && pool.length && !q) ask(); }, [ready, pool, q, ask]);
    // 帯を変えたら出し直す
    const setBand = (b: number) => { if (phase !== 'ask' || pick) return; persist({ ...save, band: b }); revenge.current = []; setQ(null); };

    const spin = (hot: boolean, nCombo: number, wid: string) => {
        const inFever = fever > 0;
        const forced = save.pity + 1 >= CEIL;
        const jack = forced || (hot ? Math.random() < .5 : Math.random() < (inFever ? .36 : .05 + Math.min(nCombo, 10) * .012));
        const reach = jack || hot || Math.random() < (inFever ? .3 : .14);
        const a = prize(inFever);
        let c = a; if (!jack) { do { c = rnd(MONS); } while (c.id === a.id); }
        let b = a; if (!reach) { do { b = rnd(MONS); } while (b.id === a.id); }
        const res: Res = { kind: jack ? 'jack' : reach ? 'reach' : 'miss', reels: [a, b, c] };
        setPhase('spin'); setStopped([false, false, false]); sx('draw');
        const roll = window.setInterval(() => setReels(r => r.map((m, i) => (stoppedRef.current[i] ? m : rnd(MONS)))), 70);
        timers.current.push(roll);
        const stop = (i: number) => { stoppedRef.current[i] = true; setStopped([...stoppedRef.current]); setReels(r => r.map((m, k) => (k === i ? res.reels[i] : m))); sx('click'); };
        stoppedRef.current = [false, false, false];
        later(() => stop(0), 420);
        later(() => {
            stop(1);
            if (reach) { setPhase('reach'); sx('ward'); rim('rgba(246,200,95,.8)', 700); }
        }, 800);
        later(() => {
            stop(2); window.clearInterval(roll);
            const pity = jack ? 0 : save.pity + 1;
            const have = save.mons[a.id] || 0;
            const n: Save = { ...save, spins: save.spins + 1, pity, coins: save.coins + (jack ? 50 : 1 + Math.min(nCombo, 9)), jack: save.jack + (jack ? 1 : 0), best: Math.max(save.best, nCombo), mons: jack ? { ...save.mons, [a.id]: have + 1 } : save.mons, ok: { ...save.ok, [wid]: (save.ok[wid] || 0) + 1 } };
            persist(n);
            if (jack) {
                setPhase('jack'); setGot({ m: a, isNew: !have, n: have + 1 }); sx('win'); track('spin', 's_jack');
                const el = fxEl(a.type);
                if (reelBox.current) burst(reelBox.current, el, 3, '大当たり');
                confetti(el, 60); shake(root.current, 3);
                setFever(f => (f > 0 ? f + 3 : FEVER));
            } else {
                if (reach && reelBox.current) { fxWord(reelBox.current.getBoundingClientRect().left + reelBox.current.offsetWidth / 2, reelBox.current.getBoundingClientRect().top - 6, 'おしい', '#E8D9A8', '#5A4A20', 1); sx('die'); }
                if (inFever) setFever(f => Math.max(0, f - 1));
                later(ask, reach ? 950 : 420);
            }
        }, reach ? 2700 : 1180);
    };
    const stoppedRef = useRef([true, true, true]);

    const answer = (c: string) => {
        if (!q || pick || phase !== 'ask') return;
        setPick(c);
        if (c === q.w.j) {
            const n = combo + 1; setCombo(n); sx('hit');
            if (save.spins === 0) track('spin', 's_first');
            later(() => spin(q.hot, n, q.w.i), 260);
        } else {
            setCombo(0); sx('die'); setPhase('wrong'); rim('rgba(220,38,38,.6)', 420);
            revenge.current = [...revenge.current.filter(r => r.id !== q.w.i), { id: q.w.i, due: turn.current + 3 }];
        }
    };
    const next = () => { setGot(null); ask(); };

    const owned = Object.keys(save.mons).length;
    const left = Math.max(1, CEIL - save.pity);
    const feverOn = fever > 0;
    const reachOn = phase === 'reach';
    return (
        <div ref={root} style={{ minHeight: '100vh', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', background: feverOn ? 'radial-gradient(ellipse at 50% 0%, #7A2A0A 0%, #2A0E05 55%, #0B0503 100%)' : 'radial-gradient(ellipse at 50% 0%, #2B2140 0%, #14101F 55%, #08060C 100%)', transition: 'background .6s', overflow: 'hidden', position: 'relative' }}>
            <style>{CSS}</style>
            {feverOn && <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'repeating-conic-gradient(from 0deg at 50% 22%, rgba(246,200,95,.10) 0 8deg, transparent 8deg 16deg)', animation: 'sp-turn 14s linear infinite', pointerEvents: 'none' }} />}
            <div style={{ position: 'relative', maxWidth: 460, margin: '0 auto', padding: '10px 14px 26px', boxSizing: 'border-box' }}>
                {/* 上: 帯・図鑑・音 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ display: 'flex', gap: 4, flex: 1, minWidth: 0 }}>
                        {BANDS.map(b => <button key={b} onClick={() => setBand(b)} style={{ flex: 1, minWidth: 0, border: `1px solid ${b === save.band ? GOLD : 'rgba(255,246,200,.25)'}`, background: b === save.band ? 'rgba(246,200,95,.22)' : 'rgba(0,0,0,.35)', color: b === save.band ? GOLD : '#C9BB94', borderRadius: 99, padding: '5px 0', fontSize: 12, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>{b}</button>)}
                    </div>
                    <button data-book onClick={() => setBook(true)} style={chip}>図鑑 {owned}/{MONS.length}</button>
                    <button onClick={() => { const m = !mute; setMute(m); try { localStorage.setItem('duel:quest:mute:v1', m ? '1' : '0'); } catch { /* 同上 */ } }} style={chip}>{mute ? '音 OFF' : '音 ON'}</button>
                </div>

                {/* 天井と確変 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0 8px' }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, color: '#E8D9A8', marginBottom: 3 }}>
                            <span>{feverOn ? <b style={{ color: '#FFD76A' }}>確変中 あと {fever}回</b> : `${save.spins}回まわした ・ 大当たり ${save.jack}`}</span>
                            <span data-ceil>確定まで あと <b style={{ color: GOLD, fontSize: 13 }}>{left}</b></span>
                        </div>
                        <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,246,200,.12)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${(save.pity / CEIL) * 100}%`, background: 'linear-gradient(90deg, #8A6A1C, #F6C85F, #FFF6C8)', transition: 'width .4s', boxShadow: `0 0 10px ${GOLD}` }} />
                        </div>
                    </div>
                    <div data-combo style={{ flex: 'none', minWidth: 62, textAlign: 'center', padding: '3px 8px', borderRadius: 10, border: `1px solid ${combo >= 3 ? '#FB923C' : 'rgba(255,246,200,.25)'}`, background: combo >= 3 ? 'rgba(251,146,60,.2)' : 'rgba(0,0,0,.35)' }}>
                        <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 18, lineHeight: 1, color: combo >= 3 ? '#FDBA74' : '#FFF8E2' }}>{combo}</div>
                        <div style={{ fontSize: 9.5, fontWeight: 800, color: '#C9BB94' }}>連続</div>
                    </div>
                </div>

                {/* 窓が3つ */}
                <div ref={reelBox} data-reels style={{ position: 'relative', display: 'flex', gap: 8, padding: 10, borderRadius: 20, background: 'linear-gradient(180deg, #3A2A10, #1A1206)', border: `3px solid ${reachOn || phase === 'jack' ? '#FFF6C8' : GOLD}`, boxShadow: reachOn ? `0 0 40px ${GOLD}, inset 0 0 30px rgba(246,200,95,.35)` : '0 14px 40px rgba(0,0,0,.6), inset 0 0 20px rgba(0,0,0,.6)', animation: reachOn ? 'sp-beat .5s ease-in-out infinite' : undefined }}>
                    {reels.map((m, i) => {
                        const on = stopped[i], lit = (reachOn && i < 2) || phase === 'jack';
                        return (
                            <div key={i} data-reel={i} style={{ flex: 1, aspectRatio: '1 / 1.08', borderRadius: 14, overflow: 'hidden', position: 'relative', background: lit ? 'radial-gradient(circle at 50% 40%, #FFF6C8, #F6C85F 55%, #8A6A1C)' : 'radial-gradient(circle at 50% 35%, #FFFDF2, #E9DCB8 70%, #C9B98A)', border: `2px solid ${lit ? '#fff' : '#5A4310'}`, boxShadow: 'inset 0 6px 14px rgba(0,0,0,.35), inset 0 -6px 14px rgba(0,0,0,.25)' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={img(m)} alt="" style={{ position: 'absolute', inset: '6%', width: '88%', height: '88%', objectFit: 'contain', filter: on ? 'drop-shadow(0 4px 6px rgba(0,0,0,.45))' : 'blur(2.5px)', transform: on ? 'none' : 'translateY(6%) scaleY(1.18)', animation: on ? 'sp-land .28s cubic-bezier(.2,1.6,.4,1)' : undefined }} key={on ? `s${m.id}${i}` : `r${i}`} />
                            </div>
                        );
                    })}
                    {reachOn && <div style={{ position: 'absolute', left: 0, right: 0, top: -17, textAlign: 'center', pointerEvents: 'none' }}><span style={{ display: 'inline-block', padding: '2px 18px', borderRadius: 99, background: '#B91C1C', color: '#fff', border: '2px solid #FFF6C8', fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 6, animation: 'sp-beat .5s ease-in-out infinite', boxShadow: '0 0 20px #EF4444' }}>リーチ</span></div>}
                </div>

                {/* 単語と3択 */}
                {q && phase !== 'jack' && (
                    <div key={q.w.i + turn.current} style={{ marginTop: 14, animation: 'sp-in .25s ease-out both', opacity: phase === 'spin' || phase === 'reach' ? .45 : 1, transition: 'opacity .2s' }}>
                        <div style={{ textAlign: 'center', padding: '12px 12px 12px', borderRadius: 16, background: q.hot ? 'linear-gradient(180deg, rgba(127,29,29,.9), rgba(40,8,8,.95))' : 'rgba(11,9,7,.72)', border: `2px solid ${q.hot ? '#FCA5A5' : 'rgba(246,200,95,.7)'}` }}>
                            <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 3, color: q.hot ? '#FECACA' : GOLD }}>{q.hot ? 'リベンジ ・ 当てればリーチ確定' : feverOn ? '確変中 ・ 当てれば3回に1回は大当たり' : '当てると、まわる'}</div>
                            <div data-word style={{ fontFamily: serif, fontWeight: 900, fontSize: q.w.w.length > 13 ? 30 : 40, lineHeight: 1.15, margin: '4px 0 0', color: '#FFFDF2' }}>{q.w.w}</div>
                            {phase === 'wrong' && <div style={{ marginTop: 6 }}>
                                <div style={{ fontSize: 16, fontWeight: 900, color: '#FCA5A5' }}>{q.w.j}</div>
                                <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#E8D9A8', marginTop: 4 }}>{q.w.l}<br /><span style={{ color: '#C9BB94' }}>{q.w.lj}</span></div>
                                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#FECACA', marginTop: 6 }}>この語は 3問あとに戻ってくる。当てればリーチ確定</div>
                            </div>}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                            {q.choices.map(c => {
                                const right = c === q.w.j, mine = pick === c;
                                const st: React.CSSProperties = !pick ? { borderColor: 'rgba(246,200,95,.75)', background: 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98))' }
                                    : right ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, rgba(21,128,61,.95), rgba(6,60,26,.98))' }
                                        : mine ? { borderColor: '#EF4444', background: 'linear-gradient(180deg, rgba(153,27,27,.95), rgba(69,10,10,.98))' } : { borderColor: 'rgba(255,246,200,.2)', background: 'rgba(20,14,4,.7)', opacity: .5 };
                                return <button key={c} data-choice={right ? 'right' : 'wrong'} disabled={!!pick} onClick={() => answer(c)} style={{ border: '2px solid', borderRadius: 14, padding: '14px 12px', color: '#fff', fontSize: 17, fontWeight: 800, lineHeight: 1.35, cursor: pick ? 'default' : 'pointer', fontFamily: 'inherit', ...st }}>{c}</button>;
                            })}
                        </div>
                        {phase === 'wrong' && <button data-next onClick={ask} style={{ ...cta, marginTop: 10 }}>つぎの語へ</button>}
                    </div>
                )}

                {/* 大当たり */}
                {phase === 'jack' && got && (
                    <div data-jack style={{ marginTop: 14, textAlign: 'center', padding: '16px 14px 16px', borderRadius: 18, background: 'linear-gradient(180deg, rgba(58,42,16,.96), rgba(20,14,4,.98))', border: `2px solid ${RANK[got.m.rarity]?.c || GOLD}`, boxShadow: `0 0 40px ${RANK[got.m.rarity]?.c || GOLD}66`, animation: 'sp-in .35s cubic-bezier(.2,1.4,.4,1) both' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, letterSpacing: 8, color: '#FFF6C8', textShadow: `0 0 24px ${GOLD}` }}>大当たり</div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img(got.m)} alt="" style={{ width: 150, height: 150, objectFit: 'contain', margin: '4px auto 0', display: 'block', filter: `drop-shadow(0 0 22px ${RANK[got.m.rarity]?.c || GOLD})`, animation: 'sp-float 2.4s ease-in-out infinite' }} />
                        <div style={{ display: 'inline-block', marginTop: 2, padding: '1px 12px', borderRadius: 99, background: RANK[got.m.rarity]?.c || GOLD, color: '#1A1206', fontSize: 11.5, fontWeight: 900 }}>{RANK[got.m.rarity]?.ja}{got.isNew ? ' ・ はじめて' : ` ・ ${got.n}体目`}</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, margin: '4px 0 2px' }}>{got.m.name}</div>
                        <div style={{ fontSize: 12.5, color: '#FFD76A', fontWeight: 800, marginBottom: 10 }}>確変に入った ・ あと {fever}回、当たりやすい</div>
                        <button data-next onClick={next} style={cta}>つづける</button>
                    </div>
                )}
                {!q && <p style={{ textAlign: 'center', marginTop: 40, color: '#C9BB94' }}>読みこんでいる</p>}
                <p style={{ fontSize: 10, color: 'rgba(255,246,200,.4)', lineHeight: 1.6, margin: '22px 0 0', textAlign: 'center' }}>お金はかからない。問題はすべて自作。TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.</p>
            </div>

            {/* 図鑑 */}
            {book && (
                <div onClick={() => setBook(false)} style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(5,4,8,.9)', overflowY: 'auto', padding: '16px 12px 30px' }}>
                    <div style={{ maxWidth: 460, margin: '0 auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                            <b style={{ fontFamily: serif, fontSize: 20 }}>図鑑 {owned} / {MONS.length}</b>
                            <span style={{ fontSize: 12, color: '#C9BB94' }}>押すと閉じる</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
                            {MONS.map(m => { const n = save.mons[m.id] || 0; return (
                                <div key={m.id} style={{ aspectRatio: '1', borderRadius: 9, background: n ? 'rgba(255,246,200,.1)' : 'rgba(255,255,255,.04)', border: `1px solid ${n ? RANK[m.rarity]?.c || GOLD : 'rgba(255,255,255,.08)'}`, position: 'relative', overflow: 'hidden' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={img(m)} alt="" loading="lazy" style={{ position: 'absolute', inset: '6%', width: '88%', height: '88%', objectFit: 'contain', filter: n ? undefined : 'brightness(0) opacity(.35)' }} />
                                    {n > 1 && <span style={{ position: 'absolute', right: 2, bottom: 1, fontSize: 9.5, fontWeight: 900, color: GOLD }}>x{n}</span>}
                                </div>
                            ); })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const chip: React.CSSProperties = { flex: 'none', border: '1px solid rgba(255,246,200,.3)', background: 'rgba(0,0,0,.4)', color: '#E8D9A8', borderRadius: 99, padding: '5px 10px', fontSize: 11, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' };
const cta: React.CSSProperties = { display: 'block', width: '100%', border: '2px solid #FFF6C8', borderRadius: 16, padding: '14px 12px', background: 'linear-gradient(180deg, #F6C85F, #B8841E)', color: '#2A1F08', fontSize: 17, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' };
const CSS = `
@keyframes sp-in { from { opacity: 0; transform: translateY(12px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes sp-land { 0% { transform: translateY(-22%) scale(1.1); } 100% { transform: none; } }
@keyframes sp-beat { 0%,100% { transform: scale(1); } 50% { transform: scale(1.035); } }
@keyframes sp-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes sp-turn { to { transform: rotate(360deg); } }
`;
