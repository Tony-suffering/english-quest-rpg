'use client';

/**
 * WORD DUEL つかまえる(試作)の画面。決まりは page.tsx の頭に。
 *   - 街の絵(public/duel/town/town.webp)の上に、言葉が6つ出ている。札の裏が浮いていて、点数帯で光の色がちがう
 *   - 押すと出会う: 札の絵と言葉が出て、声が鳴る。意味を選ぶ(500〜700 は3択、800・900 は4択)。当たればつかまる。外すと逃げる
 *   - 逃げた言葉は、次の入れ替わりで先頭に出る(もう1回会える)
 *   - 入れ替わりは1時間ごと。待てないときは「もっと探す」(1日3回)
 *   - 図鑑: 990枚。会っていない言葉は影。つかまえた言葉は絵が出て、押すと英文と訳
 *   - 記録: つかまえた言葉は duel:progress:v1:<箱> の words に書く(本体の図鑑・対戦と同じ)。この画面だけの記録(逃げた言葉・探した回数)は duel:catch:v1:<箱>
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type CatchWord = { id: string; w: string; ja: string; b: number; p: string; l: string; lj: string };
type Stat = { seen: number; ok: string[]; miss: number; k?: boolean };
type Prog = { words: Record<string, Stat>; [k: string]: unknown };
type Side = { fled: string[]; day: string; more: number; done: string[]; slot: string; key: string; ids: string[] };   // key・ids = いま出ている6つ(つかまえても、残りが入れ替わらないように覚えておく)

const BANDS = [500, 600, 700, 800, 900];
const WEIGHT = [40, 27, 18, 10, 5];                      // 出やすさ。上の点数帯ほど、めったに出ない
const GLOW = ['#A7F3D0', '#93C5FD', '#C4B5FD', '#F6C85F', '#FB7185'];
const RARE = ['', '', '', 'めずらしい', 'とてもめずらしい'];
const PER = 6, MORE_MAX = 3;
// 言葉が出る場所(街の絵のドット。1536×1024)
const SPOTS: [number, number][] = [[765, 690], [600, 520], [935, 520], [765, 400], [400, 440], [1130, 440], [905, 760], [1100, 870], [585, 935], [455, 960], [300, 420], [1230, 420], [660, 610], [880, 610], [765, 950]];
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const gold = 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)';
const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(42,31,8,0.92), rgba(20,14,4,0.96))', border: '1.5px solid #D4AF37', borderRadius: 14 };

const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pad = (n: number) => String(n).padStart(2, '0');
const dayOf = (d = new Date()) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const slotOf = (d = new Date()) => `${dayOf(d)}${pad(d.getHours())}`;
const readJson = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const writeJson = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 保存できない端末 */ } };

const CSS = `
@keyframes ct-float { 0%, 100% { transform: translate(-50%, -100%) translateY(0); } 50% { transform: translate(-50%, -100%) translateY(-7px); } }
@keyframes ct-pop { 0% { transform: translate(-50%, -100%) scale(.3); } 70% { transform: translate(-50%, -100%) scale(1.12); } 100% { transform: translate(-50%, -100%) scale(1); } }
@keyframes ct-in { 0% { transform: translateY(16px) scale(.96); } 100% { transform: none; } }
@keyframes ct-got { 0% { transform: scale(1); } 30% { transform: scale(1.12) rotate(-3deg); } 60% { transform: scale(.96) rotate(2deg); } 100% { transform: scale(1); } }
@keyframes ct-run { 0% { transform: translateX(0) rotate(0); opacity: 1; } 100% { transform: translateX(120%) rotate(18deg); opacity: 0; } }
@keyframes ct-ring { 0% { opacity: .9; transform: scale(.6); } 100% { opacity: 0; transform: scale(1.9); } }
.ct-btn:active { transform: translateY(2px) scale(.985); }
`;

export default function Catch({ pack, words }: { pack: string; words: CatchWord[] }) {
    const [on, setOn] = useState(false);
    const [prog, setProg] = useState<Prog>({ words: {} });
    const [side, setSide] = useState<Side>({ fled: [], day: '', more: 0, done: [], slot: '', key: '', ids: [] });
    const [now, setNow] = useState(() => new Date());
    const [meet, setMeet] = useState<{ w: CatchWord; opts: string[]; res?: 'got' | 'fled'; pick?: string } | null>(null);
    const [zukan, setZukan] = useState(false);
    const [band, setBand] = useState(0);
    const [detail, setDetail] = useState<CatchWord | null>(null);
    const [sound, setSound] = useState(true);
    const voice = useRef<HTMLAudioElement | null>(null);
    const pk = `duel:progress:v1:${pack}`, sk = `duel:catch:v1:${pack}`;
    const byId = useMemo(() => new Map(words.map(w => [w.id, w])), [words]);

    useEffect(() => {
        setOn(true);
        setProg(readJson<Prog>(pk, { words: {} }));
        setSide({ fled: [], day: '', more: 0, done: [], slot: '', key: '', ids: [], ...readJson<Partial<Side>>(sk, {}) });
        try { setSound(localStorage.getItem('duel:catch:sound') !== '0'); } catch { /* 保存できない端末 */ }
        const iv = window.setInterval(() => setNow(new Date()), 1000);
        return () => { window.clearInterval(iv); voice.current?.pause(); };
    }, [pk, sk]);

    const has = useCallback((id: string) => { const s = prog.words?.[id]; return !!s && ((s.ok?.length || 0) >= 1 || !!s.k); }, [prog]);
    const gotN = useMemo(() => words.filter(w => has(w.id)).length, [words, has]);
    const slot = slotOf(now), day = dayOf(now);
    const more = side.day === day ? side.more : 0;
    const doneNow = side.slot === slot ? side.done : [];

    // いま出ている言葉。入れ替わり(日付・時刻・探した回数)ごとに1回だけ決めて、覚えておく。逃げた言葉が先、あとは点数帯の出やすさで引く
    const key = `${slot}-${more}`;
    useEffect(() => {
        if (!on || side.key === key) return;
        const r = rngOf(Number(slot) * 7 + more * 131);
        const free = words.filter(w => !has(w.id));
        const out: CatchWord[] = [];
        for (const id of side.fled) { const w = byId.get(id); if (w && !has(id) && out.length < 2) out.push(w); }
        let guard = 0;
        while (out.length < PER && out.length < free.length && guard++ < 400) {
            let x = r() * 100, bi = 0; for (; bi < 4; bi++) { x -= WEIGHT[bi]; if (x < 0) break; }
            const pool = free.filter(w => w.b === BANDS[bi] && !out.includes(w));
            const from = pool.length ? pool : free.filter(w => !out.includes(w));
            if (!from.length) break;
            out.push(from[Math.floor(r() * from.length)]);
        }
        setSide(s0 => { const n0: Side = { ...s0, key, ids: out.map(w => w.id), day, more, slot, done: [] }; writeJson(sk, n0); return n0; });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [on, key]);
    const spawns = useMemo(() => {
        if (side.key !== key) return [] as { w: CatchWord; at: [number, number] }[];
        const r = rngOf(Number(slot) * 13 + more * 17);
        const spots = [...SPOTS].map(sp => ({ sp, k: r() })).sort((x, y) => x.k - y.k).map(x => x.sp);
        return side.ids.map(id => byId.get(id)).filter((w): w is CatchWord => !!w).map((w, i) => ({ w, at: spots[i % spots.length] }));
    }, [side.key, side.ids, key, slot, more, byId]);
    const live = spawns.filter(s => !doneNow.includes(s.w.id) && !has(s.w.id));

    const sfx = (name: string, vol = 0.5) => { if (!sound) return; try { const a = new Audio(`/duel/sfx/${name}.mp3`); a.volume = vol; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ } };
    const say = (id: string) => { if (!sound) return; try { voice.current?.pause(); const a = new Audio(`/duel/voice/w-${id}.mp3`); voice.current = a; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ } };
    const saveSide = (fn: (s: Side) => Side) => setSide(s => { const base: Side = { ...s, day, more: s.day === day ? s.more : 0, slot, done: s.slot === slot ? s.done : [] }; const n = fn(base); writeJson(sk, n); return n; });

    const open = (w: CatchWord) => {
        const r = rngOf(Number(slot) + w.id.length * 97 + w.b), n = w.b >= 800 ? 3 : 2;
        const same = words.filter(x => x.id !== w.id && x.ja !== w.ja && x.b === w.b && x.p === w.p);
        const pool = same.length >= n ? same : words.filter(x => x.id !== w.id && x.ja !== w.ja);
        const others: string[] = []; let guard = 0;
        while (others.length < n && guard++ < 200) { const c = pool[Math.floor(r() * pool.length)].ja; if (!others.includes(c)) others.push(c); }
        const opts = [w.ja, ...others].map(x => ({ x, k: r() })).sort((a, b) => a.k - b.k).map(o => o.x);
        setMeet({ w, opts }); say(w.id);
    };
    const answer = (pick: string) => {
        if (!meet || meet.res) return;
        const ok = pick === meet.w.ja, id = meet.w.id;
        if (ok) {
            // 本体と同じ記録に書く(読み直してから足す。ほかの値は触らない)
            const fresh = readJson<Prog>(pk, { words: {} }); const old = fresh.words?.[id];
            const next: Prog = { ...fresh, words: { ...(fresh.words || {}), [id]: { seen: (old?.seen || 0) + 1, ok: ['c1'], miss: old?.miss || 0, ...(old?.k ? { k: true } : {}) } } };
            writeJson(pk, next); setProg(next);
            saveSide(s => ({ ...s, fled: s.fled.filter(x => x !== id), done: [...s.done, id] }));
            sfx('strike', 0.55); sfx('win', 0.35);
        } else {
            saveSide(s => ({ ...s, fled: [...s.fled.filter(x => x !== id), id].slice(-12), done: [...s.done, id] }));
            sfx('end', 0.5);
        }
        setMeet({ ...meet, res: ok ? 'got' : 'fled', pick });
    };
    const toggleSound = () => { const v = !sound; setSound(v); try { localStorage.setItem('duel:catch:sound', v ? '1' : '0'); } catch { /* 同上 */ } if (!v) voice.current?.pause(); };

    if (!on) return null;
    const left = 3600 - (now.getMinutes() * 60 + now.getSeconds());
    const bandIdx = (w: CatchWord) => Math.max(0, BANDS.indexOf(w.b));
    const big: React.CSSProperties = { border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontFamily: serif, fontWeight: 900, borderRadius: 14, cursor: 'pointer', boxShadow: '0 10px 28px rgba(0,0,0,0.55)' };
    const face = (w: CatchWord, shown: boolean): React.CSSProperties => ({ borderRadius: 12, border: `3px solid ${GLOW[bandIdx(w)]}`, boxShadow: `0 0 26px 4px ${GLOW[bandIdx(w)]}88, 0 14px 30px rgba(0,0,0,0.6)`, background: shown ? `#1B1408 center / cover no-repeat url(/duel/art-s/card-${w.id}.webp)` : '#14101F' });

    return createPortal(
        <div id="duel-catch" style={{ position: 'fixed', inset: 0, zIndex: 99999, overflowY: 'auto', color: '#fff', background: 'radial-gradient(ellipse at 50% 0%, #4a3812 0%, #1c1407 50%, #0c0803 100%)' }}>
            <style>{CSS}</style>
            <div style={{ maxWidth: 980, margin: '0 auto', padding: '10px 12px 60px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <a href="/english/duel" style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 12, padding: '6px 12px', textDecoration: 'none' }}>‹ WORD DUEL</a>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 2, background: gold, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>つかまえる</div>
                    <span style={{ fontSize: 10, fontWeight: 900, color: '#2A1F08', background: '#F6C85F', borderRadius: 999, padding: '1px 8px' }}>試作</span>
                    <button onClick={toggleSound} style={{ ...plate, marginLeft: 'auto', color: sound ? '#A7F3D0' : 'rgba(255,242,168,0.7)', fontWeight: 800, fontSize: 12, padding: '6px 12px', cursor: 'pointer' }}>{sound ? '音 入' : '音 切'}</button>
                    <button data-catch-zukan onClick={() => setZukan(true)} style={{ ...plate, color: '#FFF6C8', fontWeight: 900, fontSize: 13, padding: '6px 14px', cursor: 'pointer' }}>図鑑 <b style={{ fontFamily: serif, fontSize: 17 }}>{gotN}</b> / {words.length}</button>
                </div>

                {/* 街。言葉が出ている */}
                <div data-catch-map style={{ position: 'relative', marginTop: 10, width: '100%', aspectRatio: '1536 / 1024', borderRadius: 14, overflow: 'hidden', border: '3px solid #D4AF37', boxShadow: '0 16px 40px rgba(0,0,0,0.6)', background: '#17110d center / cover no-repeat url(/duel/town/town.webp)' }}>
                    {live.map((s, i) => (
                        <button key={`${slot}-${more}-${s.w.id}`} data-catch-spawn={s.w.id} data-band={s.w.b} onClick={() => open(s.w)} aria-label="言葉"
                            style={{ position: 'absolute', left: `${(s.at[0] / 1536) * 100}%`, top: `${(s.at[1] / 1024) * 100}%`, width: 'clamp(40px, 7%, 72px)', aspectRatio: '3 / 4', padding: 0, border: 'none', background: 'transparent', cursor: 'pointer', transform: 'translate(-50%, -100%)', animation: `ct-pop .45s ease-out ${i * 0.08}s both, ct-float ${2.2 + (i % 3) * 0.4}s ease-in-out ${0.5 + i * 0.1}s infinite` }}>
                            <span style={{ position: 'absolute', inset: '-30%', borderRadius: '50%', border: `2px solid ${GLOW[bandIdx(s.w)]}`, animation: 'ct-ring 1.8s ease-out infinite', pointerEvents: 'none' }} />
                            <span style={{ position: 'absolute', inset: 0, borderRadius: 7, border: `2px solid ${GLOW[bandIdx(s.w)]}`, boxShadow: `0 0 16px 3px ${GLOW[bandIdx(s.w)]}, 0 6px 10px rgba(0,0,0,0.6)`, background: 'linear-gradient(160deg, #1f5a45, #0d2a22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(14px, 2.2vw, 22px)', color: GLOW[bandIdx(s.w)] }}>?</span>
                        </button>
                    ))}
                    {!live.length && (
                        <div data-catch-empty style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(8,6,2,0.55)' }}>
                            <div style={{ ...plate, padding: '14px 22px', textAlign: 'center' }}>
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, color: '#FFF6C8' }}>いまは、もういない</div>
                                <div style={{ fontSize: 13, color: '#D8CBA0', marginTop: 4 }}>次の言葉が出るまで、あと {pad(Math.floor(left / 60))}:{pad(left % 60)}</div>
                            </div>
                        </div>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                    <div style={{ fontSize: 13, color: '#D8CBA0' }}>街に <b style={{ color: '#FFF6C8' }}>{live.length}</b> つ出ている。押して、意味が分かればつかまる。入れ替わりまで {pad(Math.floor(left / 60))}:{pad(left % 60)}。</div>
                    <button data-catch-more disabled={more >= MORE_MAX} onClick={() => { saveSide(s => ({ ...s, more: s.more + 1 })); sfx('draw', 0.5); }} style={{ ...plate, marginLeft: 'auto', color: more >= MORE_MAX ? 'rgba(255,255,255,0.35)' : '#FFF2A8', fontWeight: 900, fontSize: 14, padding: '8px 16px', cursor: more >= MORE_MAX ? 'default' : 'pointer' }}>もっと探す（きょう あと {MORE_MAX - more} 回）</button>
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                    {BANDS.map((b, i) => <span key={b}><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: GLOW[i], marginRight: 4, verticalAlign: 'middle' }} />{b}{RARE[i] ? `（${RARE[i]}）` : ''}</span>)}
                </div>
            </div>

            {/* 出会い */}
            {meet && (
                <div data-catch-meet={meet.w.id} style={{ position: 'fixed', inset: 0, zIndex: 20, background: 'rgba(6,4,2,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12, overflowY: 'auto' }}>
                    <div style={{ width: '100%', maxWidth: 480, textAlign: 'center', animation: 'ct-in .3s ease-out both' }}>
                        {RARE[bandIdx(meet.w)] && <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 3, color: GLOW[bandIdx(meet.w)] }}>{RARE[bandIdx(meet.w)]}言葉</div>}
                        <div style={{ position: 'relative', width: 'min(52vw, 220px)', aspectRatio: '3 / 4', margin: '6px auto 0', animation: meet.res === 'got' ? 'ct-got .5s ease-out' : meet.res === 'fled' ? 'ct-run .6s ease-in .5s forwards' : undefined }}>
                            <div style={{ position: 'absolute', inset: 0, ...face(meet.w, true), filter: meet.res === 'fled' ? 'grayscale(.8) brightness(.7)' : undefined }} />
                            <span style={{ position: 'absolute', left: 6, top: 6, fontSize: 11, fontWeight: 900, color: '#2A1F08', background: GLOW[bandIdx(meet.w)], borderRadius: 999, padding: '0 8px' }}>{meet.w.b}</span>
                        </div>
                        <div data-catch-word style={{ marginTop: 10, fontFamily: serif, fontWeight: 900, fontSize: 'clamp(30px, 9vw, 44px)', lineHeight: 1.1, color: '#FFF6C8', textShadow: '0 3px 0 rgba(0,0,0,0.6)' }}>{meet.w.w}</div>
                        {!meet.res ? (
                            <>
                                <button onClick={() => say(meet.w.id)} style={{ marginTop: 6, border: '1.5px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 800, fontSize: 13, borderRadius: 999, padding: '4px 16px', cursor: 'pointer' }}>もう1回聞く</button>
                                <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
                                    {meet.opts.map(o => <button key={o} className="ct-btn" data-catch-opt={o === meet.w.ja ? 'right' : 'wrong'} onClick={() => answer(o)} style={{ minHeight: 56, padding: '10px 14px', borderRadius: 14, cursor: 'pointer', color: '#FFFDF2', fontSize: 17, fontWeight: 900, border: '2px solid #D4AF37', background: 'linear-gradient(180deg, rgba(60,44,12,0.96), rgba(24,17,5,0.98))', transition: 'transform .06s ease' }}>{o}</button>)}
                                </div>
                                <button data-catch-leave onClick={() => setMeet(null)} style={{ marginTop: 12, border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.55)', textDecoration: 'underline', fontSize: 13, cursor: 'pointer' }}>やめて戻る</button>
                            </>
                        ) : (
                            <div data-catch-result={meet.res} style={{ marginTop: 8, animation: 'ct-in .3s ease-out .15s both' }}>
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 28, letterSpacing: 4, color: meet.res === 'got' ? '#FFF6C8' : '#FB7185' }}>{meet.res === 'got' ? 'つかまえた' : '逃げた'}</div>
                                <div style={{ fontSize: 18, fontWeight: 900, color: '#6EE7B7', marginTop: 2 }}>＝ {meet.w.ja}</div>
                                <div style={{ ...plate, marginTop: 10, padding: '10px 14px', textAlign: 'left' }}>
                                    <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 15.5, lineHeight: 1.6, color: '#FFFDF2' }}>{meet.w.l}</div>
                                    <div style={{ fontSize: 13.5, lineHeight: 1.6, color: '#D8CBA0', marginTop: 4 }}>{meet.w.lj}</div>
                                </div>
                                <div style={{ fontSize: 13, color: '#D8CBA0', marginTop: 8 }}>{meet.res === 'got' ? `図鑑 ${gotN} / ${words.length}` : '次の入れ替わりで、また出てくる。'}</div>
                                <button data-catch-next className="ct-btn" onClick={() => setMeet(null)} style={{ ...big, marginTop: 10, width: '100%', fontSize: 22, padding: '13px 0', letterSpacing: 3 }}>街へ戻る</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 図鑑 */}
            {zukan && (
                <div data-catch-book style={{ position: 'fixed', inset: 0, zIndex: 30, background: 'rgba(6,4,2,0.96)', overflowY: 'auto' }}>
                    <div style={{ maxWidth: 980, margin: '0 auto', padding: '12px 12px 60px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <button data-catch-book-close onClick={() => { setZukan(false); setDetail(null); }} style={{ ...plate, color: '#FFF2A8', fontWeight: 800, fontSize: 13, padding: '6px 14px', cursor: 'pointer' }}>‹ 街へ</button>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 3, color: '#FFF6C8' }}>図鑑</div>
                            <div style={{ marginLeft: 'auto', fontFamily: serif, fontWeight: 900, fontSize: 20, color: '#fff' }}>{gotN} <span style={{ fontSize: 13, color: '#F6C85F' }}>/ {words.length}</span></div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                            {BANDS.map((b, i) => { const all = words.filter(w => w.b === b), n = all.filter(w => has(w.id)).length;
                                return <button key={b} onClick={() => setBand(i)} style={{ border: `1.5px solid ${GLOW[i]}`, background: band === i ? GLOW[i] : 'transparent', color: band === i ? '#14101F' : GLOW[i], fontWeight: 900, fontSize: 13, borderRadius: 999, padding: '5px 12px', cursor: 'pointer' }}>{b}　{n} / {all.length}</button>; })}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(74px, 1fr))', gap: 6, marginTop: 12 }}>
                            {words.filter(w => w.b === BANDS[band]).map((w, i) => has(w.id) ? (
                                <button key={w.id} data-book-got={w.id} onClick={() => { setDetail(w); say(w.id); }} style={{ position: 'relative', aspectRatio: '3 / 4', padding: 0, borderRadius: 8, border: `2px solid ${GLOW[band]}`, background: `#1B1408 center / cover no-repeat url(/duel/art-s/card-${w.id}.webp)`, cursor: 'pointer', overflow: 'hidden' }}>
                                    <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '8px 2px 2px', background: 'linear-gradient(180deg, transparent, rgba(8,6,2,0.92))', fontFamily: serif, fontStyle: 'italic', fontWeight: 900, fontSize: 10.5, color: '#FFF6C8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.w}</span>
                                </button>
                            ) : (
                                <div key={w.id} style={{ aspectRatio: '3 / 4', borderRadius: 8, border: '1px solid rgba(255,255,255,0.14)', background: 'linear-gradient(160deg, #1a1626, #0d0b14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontSize: 12, color: 'rgba(255,255,255,0.28)' }}>{i + 1}</div>
                            ))}
                        </div>
                    </div>
                    {detail && (
                        <div data-book-detail onClick={() => setDetail(null)} style={{ position: 'fixed', inset: 0, zIndex: 31, background: 'rgba(6,4,2,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 }}>
                            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 420, textAlign: 'center' }}>
                                <div style={{ width: 'min(56vw, 240px)', aspectRatio: '3 / 4', margin: '0 auto', ...face(detail, true) }} />
                                <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 900, fontSize: 34, color: '#FFF6C8' }}>{detail.w}</div>
                                <div style={{ fontSize: 17, fontWeight: 900, color: '#6EE7B7' }}>{detail.ja}</div>
                                <div style={{ ...plate, marginTop: 10, padding: '10px 14px', textAlign: 'left' }}>
                                    <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 15.5, lineHeight: 1.6, color: '#FFFDF2' }}>{detail.l}</div>
                                    <div style={{ fontSize: 13.5, lineHeight: 1.6, color: '#D8CBA0', marginTop: 4 }}>{detail.lj}</div>
                                </div>
                                <button onClick={() => setDetail(null)} style={{ ...plate, marginTop: 12, color: '#FFF2A8', fontWeight: 900, fontSize: 15, padding: '9px 26px', cursor: 'pointer' }}>閉じる</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>,
        document.body,
    );
}
