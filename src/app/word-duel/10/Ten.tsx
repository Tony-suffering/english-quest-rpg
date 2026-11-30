'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { countStep } from '@/app/english/duel/DuelExtras';

/** きょうの10問の画面。問題は page.tsx が日付から作って渡してくる */
export type TenQ = { id: string; word: string; ja: string; line: string; lineJa: string; band: number; choices: string[] };
type Rec = { s: number; t: number; m: string };   // 正解数・かかった秒・1問ずつの当たり外れ('1'/'0')
const KEY = 'duel:ten:v1';
const LIMIT = 8;   // 1問の秒数
const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';

const loadAll = (): Record<string, Rec> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const saveRec = (d: string, r: Rec) => { try { const a = loadAll(); if (!a[d]) { a[d] = r; localStorage.setItem(KEY, JSON.stringify(a)); } } catch { /* 保存できなくても遊べる */ } };
const dayLabel = (d: string) => `${Number(d.slice(4, 6))}月${Number(d.slice(6, 8))}日`;
/** きょうまで何日つづけて解いたか */
const streak = (all: Record<string, Rec>, d: string) => {
    let n = 0; const t = new Date(Number(d.slice(0, 4)), Number(d.slice(4, 6)) - 1, Number(d.slice(6, 8)));
    for (;;) { const k = `${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}`; if (!all[k]) break; n++; t.setDate(t.getDate() - 1); }
    return n;
};
const play = (src: string, vol = 0.7) => { try { const a = new Audio(src); a.volume = vol; a.play().catch(() => { /* 音が出せない端末 */ }); return a; } catch { return null; } };

const CSS = `
@keyframes ten-in { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes ten-bar { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes ten-hit { 0% { transform: scale(1); } 30% { transform: scale(1.08); } 100% { transform: scale(1); } }
@keyframes ten-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-9px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(4px); } }
@keyframes ten-score { 0% { opacity: 0; transform: scale(2.4); } 60% { opacity: 1; transform: scale(.94); } 100% { transform: scale(1); } }
@keyframes ten-glow { from { opacity: .35; } to { opacity: .9; } }
.ten-btn { display: block; width: 100%; box-sizing: border-box; border: 2px solid rgba(212,175,55,.65); background: rgba(255,255,255,.06); color: #FFF8E2; font-weight: 800; font-size: 17px; border-radius: 12px; padding: 14px 12px; cursor: pointer; text-align: center; transition: transform .1s; font-family: inherit; }
.ten-btn:active { transform: scale(.97); }
.ten-cta { display: inline-block; border: 2px solid #FFF6C8; background: linear-gradient(180deg, #F6C85F, #B8941E); color: #2A1F08; font-weight: 900; font-size: 18px; letter-spacing: 1px; border-radius: 14px; padding: 15px 26px; text-decoration: none; box-shadow: 0 10px 30px rgba(0,0,0,.55); cursor: pointer; font-family: inherit; }
.ten-sub { display: inline-block; border: 2px solid rgba(212,175,55,.7); background: rgba(255,255,255,.06); color: #FFF6C8; font-weight: 800; font-size: 15px; border-radius: 12px; padding: 12px 18px; text-decoration: none; cursor: pointer; font-family: inherit; }
`;

export default function Ten({ d, isToday, qs, vs }: { d: string; isToday: boolean; qs: TenQ[]; vs: { s: number; t: number } | null }) {
    const [view, setView] = useState<'intro' | 'q' | 'done'>('intro');
    const [i, setI] = useState(0);
    const [pick, setPick] = useState<string | null | undefined>(undefined);   // undefined = まだ答えていない、null = 時間切れ
    const [marks, setMarks] = useState('');
    const [ms, setMs] = useState(0);
    const [rec, setRec] = useState<Rec | null>(null);   // この日の最初の記録(残るのはこれ)
    const [days, setDays] = useState(0);
    const [copied, setCopied] = useState(false);
    const [canShare, setCanShare] = useState(false);
    const [origin, setOrigin] = useState('https://www.toniolab.com');
    const t0 = useRef(0);
    const timer = useRef<number | null>(null);
    const voice = useRef<HTMLAudioElement | null>(null);
    const q = qs[i];

    useEffect(() => {
        const all = loadAll();
        if (all[d]) { setRec(all[d]); setDays(streak(all, d)); setView('done'); }
        setCanShare(typeof navigator !== 'undefined' && !!navigator.share);
        setOrigin(window.location.origin);
        countStep(vs ? 'ten_open_friend' : 'ten_open');
        qs.slice(0, 3).forEach(x => { const im = new Image(); im.src = `/duel/art-s/card-${x.id}.webp`; });
    }, []);   // eslint-disable-line react-hooks/exhaustive-deps

    const clear = () => { if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } };
    const ask = (n: number) => {
        clear(); voice.current?.pause();
        setI(n); setPick(undefined); t0.current = performance.now();
        timer.current = window.setTimeout(() => answer(null, n), LIMIT * 1000);
        const nx = qs[n + 1]; if (nx) { const im = new Image(); im.src = `/duel/art-s/card-${nx.id}.webp`; }
    };
    const answer = (x: string | null, n = i) => {
        clear();
        const ok = x === qs[n].ja;
        setMs(v => v + Math.min(LIMIT * 1000, performance.now() - t0.current));
        setMarks(m => m + (ok ? '1' : '0'));
        setPick(x);
        play(ok ? '/duel/sfx/strike.mp3' : '/duel/sfx/hit.mp3', 0.5);
        window.setTimeout(() => { voice.current = play(`/duel/voice/${qs[n].id}.mp3`, 0.9); }, 350);
    };
    const next = () => {
        if (i + 1 < qs.length) { ask(i + 1); return; }
        voice.current?.pause();
        const r: Rec = { s: [...marks].filter(c => c === '1').length, t: Math.max(1, Math.round(ms / 1000)), m: marks };
        saveRec(d, r);
        const all = loadAll();
        setRec(all[d] || r); setDays(streak(all, d)); setView('done');
        play('/duel/sfx/win.mp3', 0.6);
        countStep('ten_done');
    };
    const start = () => { setMarks(''); setMs(0); setView('q'); ask(0); countStep('ten_start'); };
    useEffect(() => () => { clear(); voice.current?.pause(); }, []);

    // ── 送るもの ──
    const url = rec ? `${origin}/word-duel/10?d=${d}&v=${rec.s}-${rec.t}` : '';
    const squares = rec ? [...rec.m].map(c => c === '1' ? '■' : '□').join('') : '';
    const text = rec ? `WORD DUEL きょうの10問(${dayLabel(d)})\n${squares} ${rec.s}/10・${rec.t}秒\n同じ10問、何問いける？` : '';
    const sent = (how: string) => countStep(`ten_share_${how}`);
    const shareSheet = async () => { try { await navigator.share({ text, url }); sent('sheet'); } catch { /* やめた */ } };
    const copy = async () => { try { await navigator.clipboard.writeText(`${text}\n${url}`); setCopied(true); sent('copy'); window.setTimeout(() => setCopied(false), 1800); } catch { /* 写せない端末 */ } };
    const result = useMemo(() => {
        if (!rec || !vs) return null;
        if (rec.s !== vs.s) return rec.s > vs.s ? 'win' : 'lose';
        if (rec.t !== vs.t) return rec.t < vs.t ? 'win' : 'lose';
        return 'draw';
    }, [rec, vs]);
    const missed = rec ? qs.filter((_, k) => rec.m[k] === '0') : [];

    const wrap: React.CSSProperties = { minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 12%, #3A2E12, #0B0907 72%)', color: '#FFF8E2', padding: '20px 16px 60px', textAlign: 'center', fontFamily: '"Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif', boxSizing: 'border-box' };
    const head = (
        <div>
            <a href="/word-duel" style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 4, color: GOLD, textDecoration: 'none' }}>WORD DUEL</a>
            <div style={{ fontSize: 12, letterSpacing: 3, color: '#BBA86A', marginTop: 2 }}>きょうの10問　{dayLabel(d)}</div>
        </div>
    );

    if (view === 'intro') return (
        <main style={wrap} data-ten="intro">
            <style>{CSS}</style>
            {head}
            <div style={{ maxWidth: 460, margin: '0 auto', animation: 'ten-in .5s ease both' }}>
                {vs ? (
                    <div data-ten-vs style={{ marginTop: 26, border: `2px solid ${GOLD}`, borderRadius: 16, padding: '18px 14px', background: 'rgba(246,200,95,.08)' }}>
                        <div style={{ fontSize: 13, letterSpacing: 3, color: GOLD, fontWeight: 800 }}>友だちからの挑戦状</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 54, lineHeight: 1.1, marginTop: 6, color: '#FFF6C8' }}>{vs.s}<span style={{ fontSize: 24 }}> / 10</span></div>
                        <div style={{ fontSize: 16, fontWeight: 800, marginTop: 2 }}>{vs.t}秒</div>
                        <div style={{ fontSize: 15, marginTop: 10, lineHeight: 1.7 }}>同じ10問を解いて、これを超えろ。</div>
                    </div>
                ) : (
                    <h1 style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(30px, 8vw, 44px)', lineHeight: 1.35, margin: '30px 0 0', color: '#FFF6C8' }}>きょうは全員、<br />同じ10問。</h1>
                )}
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
                    {qs.slice(0, 5).map((x, k) => <div key={x.id} style={{ width: '17%', aspectRatio: '150 / 208', borderRadius: 8, border: `2px solid ${GOLD}`, background: `#1B1408 center 30% / cover no-repeat url(/duel/art-s/card-${x.id}.webp)`, transform: `rotate(${(k - 2) * 5}deg) translateY(${Math.abs(k - 2) * 6}px)`, boxShadow: '0 8px 20px rgba(0,0,0,.6)' }} />)}
                </div>
                <div style={{ marginTop: 26, fontSize: 15, lineHeight: 1.9, color: '#E8D9A8' }}>英単語の意味を、4つから選ぶ。<br />1問{LIMIT}秒。やさしい語から、だんだん難しくなる。</div>
                <div style={{ marginTop: 24 }}><button data-act="ten-start" className="ten-cta" style={{ fontSize: 21, padding: '17px 54px' }} onClick={start}>はじめる</button></div>
                <div style={{ marginTop: 12, fontSize: 12.5, color: '#BBA86A' }}>登録なし・無料。音が出ます(札の台詞を読み上げる)。</div>
            </div>
        </main>
    );

    if (view === 'q' && q) {
        const answered = pick !== undefined;
        const ok = pick === q.ja;
        return (
            <main style={wrap} data-ten="q">
                <style>{CSS}</style>
                <div style={{ maxWidth: 460, margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, color: GOLD }}>{i + 1}<span style={{ fontSize: 13, color: '#BBA86A' }}> / 10</span></div>
                        <div style={{ flex: 1, display: 'flex', gap: 4 }}>
                            {qs.map((_, k) => <div key={k} style={{ flex: 1, height: 6, borderRadius: 3, background: k < marks.length ? (marks[k] === '1' ? '#34D399' : '#F87171') : k === i ? GOLD : 'rgba(255,255,255,.16)' }} />)}
                        </div>
                        <div style={{ fontSize: 12, color: '#BBA86A', fontWeight: 800 }}>{q.band}点帯</div>
                    </div>
                    <div key={q.id} style={{ animation: 'ten-in .32s ease both' }}>
                        <div style={{ margin: '14px auto 0', width: 'min(46vw, 200px)', aspectRatio: '150 / 208', borderRadius: 14, border: `3px solid ${answered ? (ok ? '#34D399' : '#F87171') : '#D4AF37'}`, background: `#1B1408 center 30% / cover no-repeat url(/duel/art-s/card-${q.id}.webp)`, boxShadow: '0 18px 44px rgba(0,0,0,.7)', animation: answered ? (ok ? 'ten-hit .35s ease' : 'ten-shake .4s ease') : undefined }} />
                        <div data-ten-word style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(30px, 9vw, 44px)', marginTop: 12, color: '#FFF6C8' }}>{q.word}</div>
                        {!answered && <div style={{ height: 5, borderRadius: 3, background: 'rgba(255,255,255,.14)', overflow: 'hidden', marginTop: 8 }}><div style={{ height: '100%', background: GOLD, transformOrigin: 'left', animation: `ten-bar ${LIMIT}s linear both` }} /></div>}
                        {answered && (
                            <div data-ten-line style={{ marginTop: 8, animation: 'ten-in .3s ease both' }}>
                                <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 3, color: ok ? '#6EE7B7' : '#FCA5A5' }}>{ok ? '正解' : pick === null ? '時間切れ' : 'はずれ'}</div>
                                <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 16, lineHeight: 1.55, marginTop: 6 }}>{q.line}</div>
                                <div style={{ fontSize: 13.5, lineHeight: 1.7, color: '#E8D9A8', marginTop: 4 }}>{q.lineJa}</div>
                            </div>
                        )}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginTop: 14 }}>
                            {q.choices.map(c => {
                                const right = answered && c === q.ja, wrong = answered && c === pick && !ok;
                                return <button key={c} data-ten-choice={c === q.ja ? 'right' : 'no'} className="ten-btn" disabled={answered} onClick={() => answer(c)} style={{ borderColor: right ? '#34D399' : wrong ? '#F87171' : undefined, background: right ? 'rgba(52,211,153,.22)' : wrong ? 'rgba(248,113,113,.2)' : undefined, opacity: answered && !right && !wrong ? 0.45 : 1 }}>{c}</button>;
                            })}
                        </div>
                        {answered && <div style={{ marginTop: 16 }}><button data-act="ten-next" className="ten-cta" style={{ padding: '13px 46px' }} onClick={next}>{i + 1 < qs.length ? 'つぎへ' : '結果を見る'}</button></div>}
                    </div>
                </div>
            </main>
        );
    }

    if (!rec) return <main style={wrap}><style>{CSS}</style>{head}</main>;
    const line = (bg: string) => ({ ...({ display: 'inline-block', borderRadius: 12, padding: '13px 20px', fontWeight: 900, fontSize: 16, textDecoration: 'none', color: '#fff', background: bg, border: '2px solid rgba(255,255,255,.35)' } as React.CSSProperties) });
    return (
        <main style={wrap} data-ten="done">
            <style>{CSS}</style>
            {head}
            <div style={{ maxWidth: 480, margin: '0 auto' }}>
                {result && (
                    <div data-ten-result={result} style={{ marginTop: 20, fontFamily: serif, fontWeight: 900, fontSize: 'clamp(34px, 10vw, 52px)', letterSpacing: 4, color: result === 'win' ? GOLD : result === 'lose' ? '#FCA5A5' : '#FFF6C8', textShadow: result === 'win' ? '0 0 40px rgba(246,200,95,.7)' : undefined, animation: 'ten-score .7s cubic-bezier(.2,.8,.2,1) both' }}>
                        {result === 'win' ? '勝ち' : result === 'lose' ? '負け' : '引き分け'}
                    </div>
                )}
                <div style={{ marginTop: result ? 4 : 22, animation: 'ten-score .7s cubic-bezier(.2,.8,.2,1) .1s both' }}>
                    <div data-ten-score style={{ fontFamily: serif, fontWeight: 900, fontSize: 84, lineHeight: 1, color: '#FFF6C8' }}>{rec.s}<span style={{ fontSize: 30 }}> / 10</span></div>
                    <div style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>{rec.t}秒</div>
                </div>
                <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 12 }}>
                    {[...rec.m].map((c, k) => <div key={k} style={{ width: 22, height: 22, borderRadius: 5, background: c === '1' ? '#34D399' : 'rgba(255,255,255,.14)', border: c === '1' ? 'none' : '1px solid rgba(255,255,255,.3)' }} />)}
                </div>
                {vs && <div style={{ marginTop: 12, fontSize: 15, color: '#E8D9A8' }}>友だち {vs.s} / 10・{vs.t}秒　　自分 {rec.s} / 10・{rec.t}秒</div>}
                {days >= 2 && <div style={{ marginTop: 8, fontSize: 14, fontWeight: 800, color: GOLD }}>{days}日つづけて解いた</div>}

                {/* 送る */}
                <div style={{ marginTop: 26, border: `2px solid ${GOLD}`, borderRadius: 16, padding: '18px 14px', background: 'rgba(246,200,95,.07)' }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 21, color: '#FFF6C8' }}>{result === 'win' ? '勝ったと送り返す' : result === 'lose' ? 'ほかの友だちで取り返す' : '友だちに挑戦状を送る'}</div>
                    <div style={{ fontSize: 13.5, color: '#E8D9A8', marginTop: 6, lineHeight: 1.7 }}>リンクを開くと、同じ10問がはじまる。相手も登録はいらない。</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9, justifyContent: 'center', marginTop: 14 }}>
                        <a data-act="ten-line" href={`https://line.me/R/share?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer" onClick={() => sent('line')} style={line('#06C755')}>LINEで送る</a>
                        {canShare && <button data-act="ten-sheet" className="ten-sub" onClick={shareSheet}>ほかのアプリで送る</button>}
                        <a data-act="ten-x" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" onClick={() => sent('x')} style={line('#111')}>Xに書く</a>
                        <button data-act="ten-copy" className="ten-sub" onClick={copy}>{copied ? '写した' : 'リンクを写す'}</button>
                    </div>
                    <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                        <div style={{ background: '#fff', padding: 8, borderRadius: 10, lineHeight: 0 }}><QRCodeSVG value={url} size={104} /></div>
                        <div style={{ textAlign: 'left', fontSize: 13.5, lineHeight: 1.7, color: '#E8D9A8' }}>となりの人には、<br />これを読ませる。</div>
                    </div>
                </div>

                {/* 外した語 */}
                {missed.length > 0 && (
                    <div style={{ marginTop: 24, textAlign: 'left' }}>
                        <div style={{ fontSize: 13, letterSpacing: 3, color: GOLD, fontWeight: 800, textAlign: 'center' }}>外した{missed.length}語</div>
                        {missed.map(x => (
                            <div key={x.id} style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 10, border: '1px solid rgba(212,175,55,.4)', borderRadius: 12, padding: 10, background: 'rgba(255,255,255,.04)' }}>
                                <div style={{ flex: '0 0 58px', aspectRatio: '150 / 208', borderRadius: 7, border: '2px solid #D4AF37', background: `#1B1408 center 30% / cover no-repeat url(/duel/art-s/card-${x.id}.webp)` }} />
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 19, color: '#FFF6C8' }}>{x.word}<span style={{ fontFamily: 'inherit', fontSize: 14, fontWeight: 800, marginLeft: 10, color: '#6EE7B7' }}>{x.ja}</span></div>
                                    <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8', marginTop: 2 }}>{x.lineJa}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 本編へ */}
                <div style={{ marginTop: 30 }}>
                    <div style={{ fontSize: 15, lineHeight: 1.8, color: '#FFF8E2' }}>この10枚をふくむ990枚で、<br />カード対戦ができる。友だちとも戦える。</div>
                    <div style={{ marginTop: 14 }}><a data-act="ten-game" href="/english/duel" className="ten-cta" onClick={() => countStep('ten_to_game')}>カード対戦をはじめる(無料)</a></div>
                    <div style={{ marginTop: 16, display: 'flex', gap: 18, justifyContent: 'center', fontSize: 14 }}>
                        <button data-act="ten-again" onClick={start} style={{ background: 'none', border: 'none', color: '#BBA86A', textDecoration: 'underline', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit' }}>もう一度解く(記録は最初の1回)</button>
                        <a href="/word-duel" style={{ color: '#BBA86A' }}>WORD DUEL とは</a>
                    </div>
                    {!isToday && <div style={{ marginTop: 14 }}><a href="/word-duel/10" className="ten-sub">きょうの10問へ</a></div>}
                    <div style={{ marginTop: 14, fontSize: 12.5, color: '#BBA86A' }}>あしたは、別の10問。</div>
                </div>
            </div>
        </main>
    );
}
