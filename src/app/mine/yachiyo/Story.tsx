'use client';

// Yachiyoさんが note に書いてきた年月を、1話ずつ漫画で読む。語りは本人の言葉。
// 各話の終わりに、その話の中の英語か数学を1つ、自分で解く。
import React, { useEffect, useRef, useState } from 'react';
import RAW from '@/data/english/mine/yachiyo-story.json';
import MAIN from '@/data/english/mine/yachiyo.json';
import SayIt from './SayIt';

type Say = (id: string, text: string) => Promise<void>;
type Line = { who: string; name?: string; ja: string; en?: string; v?: string };
type Panel = { img: string; cap: string[]; lines: Line[]; note?: string };
type Task = { kind: string; id?: string };
type Chapter = { id: string; date: string; title: string; en: string; panels: Panel[]; lead: string; tasks: Task[]; after: string };
type Word = { id: string; title: string; en: string; answer: number; units: string[]; unit: string; say: string; ja: string };
type Unit = { en: string; sym: string };

const CH = (RAW as unknown as { chapters: Chapter[] }).chapters;
const WORDS = (MAIN as unknown as { math: { word: Word[]; units: Record<string, Unit> } }).math;

const C = {
    paper: '#F6EFDD', card: '#FFFDF6', ink: '#2B2A25', sub: '#6B6658', faint: '#A39C88', line: '#E2D6B8',
    moss: '#55733F', mossSoft: '#E6EDD8', teal: '#1F5F5B', brick: '#B4472F', brickSoft: '#F7E3DB', mustard: '#C8921B', mustardSoft: '#FBEFC9',
};
const FONT = '"Hiragino Maru Gothic ProN", "Yu Gothic UI", "Noto Sans JP", "Meiryo", sans-serif';
const EN = 'Georgia, "Times New Roman", serif';
const plain: React.CSSProperties = { border: 'none', background: 'transparent', padding: 0, cursor: 'pointer', fontFamily: FONT, color: C.ink };
const pill = (bg: string, fg = '#fff'): React.CSSProperties => ({ border: 'none', borderRadius: 999, padding: '13px 24px', background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: 15.5, cursor: 'pointer', boxShadow: '0 4px 0 rgba(43,42,37,.18)' });

// 画面に入ったコマから順に浮かび上がる。
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const [on, setOn] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (typeof IntersectionObserver === 'undefined') { setOn(true); return; }
        const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setOn(true); io.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return <div ref={ref} style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(22px)', transition: `opacity .6s ease ${delay}ms, transform .6s ease ${delay}ms` }}>{children}</div>;
}

function Bubble({ l, say }: { l: Line; say: Say }) {
    const me = l.who === 'y';
    const can = !!(l.en && l.v);
    const body = (
        <div style={{ position: 'relative', background: '#fff', border: `2.5px solid ${C.ink}`, borderRadius: 22, padding: l.en ? '10px 16px 9px' : '11px 16px', maxWidth: '84%', boxShadow: '3px 4px 0 rgba(43,42,37,.16)', textAlign: 'left' }}>
            <span aria-hidden style={{ position: 'absolute', top: -11, [me ? 'right' : 'left']: 30, width: 18, height: 18, background: '#fff', borderLeft: `2.5px solid ${C.ink}`, borderTop: `2.5px solid ${C.ink}`, transform: 'rotate(45deg)' } as React.CSSProperties} />
            {l.name && <div style={{ fontSize: 10.5, fontWeight: 800, color: C.faint, marginBottom: 2 }}>{l.name}</div>}
            {l.en && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 17.5, lineHeight: 1.35, color: C.ink }}>{l.en}{can && <span style={{ marginLeft: 8, fontFamily: FONT, fontSize: 11, color: C.teal, fontWeight: 800 }}>聞く</span>}</div>}
            <div style={{ fontSize: l.en ? 12.5 : 16.5, fontWeight: l.en ? 500 : 800, lineHeight: 1.6, color: l.en ? C.sub : C.ink, marginTop: l.en ? 2 : 0 }}>{l.ja}</div>
        </div>
    );
    return (
        <div style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', marginTop: 12, padding: '0 6px' }}>
            {can ? <button className="y-tap" onClick={() => say(l.v as string, l.en as string)} style={{ ...plain, display: 'contents' }}>{body}</button> : body}
        </div>
    );
}

function PanelView({ p, base, say, first }: { p: Panel; base: string; say: Say; first: boolean }) {
    return (
        <Reveal>
            <div style={{ marginTop: first ? 18 : 40 }}>
                <div style={{ position: 'relative', margin: '0 -16px' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`${base}/art/${p.img}.webp`} alt="" loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: '3 / 2', objectFit: 'cover', borderTop: `3px solid ${C.ink}`, borderBottom: `3px solid ${C.ink}`, background: C.mossSoft }} />
                </div>
                {p.cap.length > 0 && (
                    <div style={{ position: 'relative', margin: '-16px 0 0 0', display: 'grid', gap: 6, justifyItems: 'start' }}>
                        {p.cap.map((c, i) => (
                            <div key={i} style={{ background: C.card, border: `2px solid ${C.ink}`, padding: '7px 12px', fontSize: 14, lineHeight: 1.7, fontWeight: 700, color: C.ink, maxWidth: '94%', boxShadow: '3px 3px 0 rgba(43,42,37,.14)', marginLeft: i * 10 }}>{c}</div>
                        ))}
                    </div>
                )}
                {p.lines.map((l, i) => <Bubble key={i} l={l} say={say} />)}
                {p.note && <p style={{ margin: '18px 8px 0', textAlign: 'center', fontSize: 14.5, lineHeight: 1.9, fontWeight: 700, color: C.brick }}>{p.note}</p>}
            </div>
        </Reveal>
    );
}

// 文章題を1問、数字と単位で答える。
function Ask({ id, say, onDone }: { id: string; say: Say; onDone: () => void }) {
    const q = WORDS.word.find(w => w.id === id);
    const [num, setNum] = useState('');
    const [unit, setUnit] = useState('');
    const [res, setRes] = useState<null | { n: boolean; u: boolean }>(null);
    if (!q) return null;
    const ok = !!res && res.n && res.u;
    const check = () => {
        if (!num || !unit) return;
        const r = { n: Math.abs(parseFloat(num) - q.answer) < 1e-9, u: unit === q.unit };
        setRes(r);
        if (r.n && r.u) { onDone(); say(`${q.id}_s`, q.say); }
    };
    return (
        <div style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 20, padding: 16, boxShadow: '0 6px 18px rgba(43,42,37,.06)' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ flex: 1, fontFamily: EN, fontSize: 18, fontWeight: 700, lineHeight: 1.5 }}>{q.en}</div>
                <button className="y-tap" onClick={() => say(q.id, q.en)} style={{ ...pill(C.teal), padding: '8px 14px', fontSize: 13 }}>聞く</button>
            </div>
            <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
                <input value={num} onChange={e => { setNum(e.target.value.replace(/[^0-9.]/g, '')); setRes(null); }} inputMode="decimal" placeholder="数字" aria-label="答えの数字" disabled={ok}
                    style={{ width: 120, fontFamily: EN, fontSize: 26, fontWeight: 700, textAlign: 'center', padding: '8px 6px', borderRadius: 14, border: `2.5px solid ${res && !res.n ? C.brick : C.ink}`, background: '#fff', color: C.ink, outline: 'none' }} />
                <div style={{ fontFamily: EN, fontSize: 16, fontWeight: 700, color: unit ? C.teal : C.faint }}>{unit ? WORDS.units[unit].en : 'unit'}</div>
            </div>
            <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {q.units.map(u => (
                    <button key={u} className="y-tap" disabled={ok} onClick={() => { setUnit(u); setRes(null); }} style={{ border: `2px solid ${unit === u ? (res && !res.u ? C.brick : C.teal) : C.line}`, background: unit === u ? '#E3F0EE' : C.card, color: C.ink, borderRadius: 999, padding: '9px 14px', fontFamily: EN, fontSize: 14.5, fontWeight: 700, cursor: 'pointer' }}>
                        {WORDS.units[u].en}{WORDS.units[u].sym ? <span style={{ marginLeft: 6, fontFamily: FONT, fontSize: 11.5, color: C.sub, fontWeight: 500 }}>{WORDS.units[u].sym}</span> : null}
                    </button>
                ))}
            </div>
            {!ok && <button className="y-tap" onClick={check} style={{ ...pill(num && unit ? C.brick : C.faint), marginTop: 14, width: '100%' }}>答える</button>}
            {res && !ok && (
                <div className="y-in" style={{ marginTop: 12, background: C.brickSoft, borderRadius: 14, padding: '10px 14px', fontSize: 13.5, lineHeight: 1.75 }}>
                    {res.n ? '数字は合っています。単位だけ、もう一度見てください。' : res.u ? '単位は合っています。数字を、もう一度計算してみてください。' : '数字も単位も、もう一度見てみてください。'}
                </div>
            )}
            {ok && (
                <div className="y-in" style={{ marginTop: 12, background: C.mossSoft, borderRadius: 14, padding: '12px 14px' }}>
                    <div style={{ fontFamily: EN, fontSize: 17, fontWeight: 700, lineHeight: 1.4 }}>{q.say}</div>
                    <div style={{ marginTop: 6, fontSize: 13.5, lineHeight: 1.8 }}>{q.ja}</div>
                </div>
            )}
            {ok && <div style={{ marginTop: 12 }}><SayIt id={q.id} say={say} /></div>}
        </div>
    );
}

export function StoryCovers({ base, done, open }: { base: string; done: Record<string, boolean>; open: (id: string) => void }) {
    const next = CH.find(c => !done[c.id]) ?? CH[0];
    const tail = [...CH].reverse().find(c => c.id !== next.id) as Chapter;
    return (
        <div className="y-covers" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {CH.map((c, i) => {
                const big = c.id === next.id;
                const wide = c.id === tail.id;
                return (
                    <button key={c.id} className={big ? 'y-tap y-big' : wide ? 'y-tap y-last' : 'y-tap'} onClick={() => open(c.id)} style={{ ...plain, position: 'relative', gridColumn: big || wide ? '1 / -1' : 'auto', aspectRatio: big ? '3 / 2' : wide ? '16 / 7' : '1 / 1', overflow: 'hidden', border: `3px solid ${C.ink}`, borderRadius: 4, boxShadow: '4px 5px 0 rgba(43,42,37,.18)', background: C.mossSoft, order: big ? -1 : i }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`${base}/art/${c.panels[c.id === 'c10' ? 2 : 2].img}.webp`} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: done[c.id] || big ? 'none' : 'saturate(.55)' }} />
                        <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(43,42,37,0) 40%, rgba(43,42,37,.78) 100%)' }} />
                        <span style={{ position: 'absolute', left: 8, top: 8, background: C.card, border: `2px solid ${C.ink}`, padding: '2px 8px', fontSize: 11, fontWeight: 800 }}>{big && !done[c.id] ? 'つづきを読む' : `第${i + 1}話`}{done[c.id] ? '　読了' : ''}</span>
                        <span style={{ position: 'absolute', left: 10, right: 10, bottom: 8, textAlign: 'left', color: '#fff' }}>
                            <span style={{ display: 'block', fontSize: 11, fontWeight: 700, opacity: .9 }}>{c.date}</span>
                            <span style={{ display: 'block', fontSize: big ? 22 : 15.5, fontWeight: 900, lineHeight: 1.3, textShadow: '0 2px 8px rgba(0,0,0,.5)' }}>{c.title}</span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

export const STORY_COUNT = CH.length;

export default function Story({ id, base, say, done, onDone, back, go, tram }: { id: string; base: string; say: Say; done: Record<string, boolean>; onDone: (id: string) => void; back: () => void; go: (id: string) => void; tram: () => void }) {
    const ix = Math.max(0, CH.findIndex(c => c.id === id));
    const c = CH[ix];
    const next = CH[ix + 1];
    const [got, setGot] = useState<Record<number, boolean>>({});
    useEffect(() => { setGot({}); window.scrollTo(0, 0); }, [id]);
    const need = c.tasks.map((t, i) => (t.kind === 'tram' ? true : !!got[i]));
    const all = need.every(Boolean);
    useEffect(() => { if (all && !done[c.id]) onDone(c.id); }, [all, c.id, done, onDone]);
    const mark = (i: number) => setGot(g => (g[i] ? g : { ...g, [i]: true }));
    return (
        <div className="y-story" style={{ fontFamily: FONT, color: C.ink, paddingBottom: 24 }}>
            <div style={{ paddingTop: 16 }}>
                <button onClick={back} className="y-tap" style={{ ...plain, color: C.sub, fontWeight: 800, fontSize: 13.5, padding: '6px 0' }}>← 目次へ</button>
            </div>
            <div style={{ marginTop: 10, textAlign: 'center' }}>
                <div style={{ fontFamily: EN, fontSize: 11.5, letterSpacing: '0.2em', color: C.moss, fontWeight: 700 }}>EPISODE {ix + 1} / {c.en}</div>
                <div style={{ marginTop: 6, fontSize: 13, fontWeight: 700, color: C.sub }}>{c.date}</div>
                <h2 style={{ margin: '2px 0 0', fontSize: 30, fontWeight: 900, lineHeight: 1.3 }}>{c.title}</h2>
            </div>
            {c.panels.map((p, i) => <PanelView key={`${c.id}-${i}`} p={p} base={base} say={say} first={i === 0} />)}

            <Reveal>
                <div style={{ marginTop: 44, textAlign: 'center' }}>
                    <div style={{ display: 'inline-block', background: C.ink, color: '#fff', padding: '6px 16px', fontSize: 13, fontWeight: 800, letterSpacing: '0.08em' }}>ここからは、Yachiyoさんの番です</div>
                    <p style={{ margin: '12px 4px 0', fontSize: 14.5, lineHeight: 1.85, fontWeight: 700 }}>{c.lead}</p>
                </div>
                <div style={{ marginTop: 14, display: 'grid', gap: 14 }}>
                    {c.tasks.map((t, i) => {
                        if (t.kind === 'word' && t.id) return <Ask key={`${c.id}-${i}`} id={t.id} say={say} onDone={() => mark(i)} />;
                        if (t.kind === 'say' && t.id) return <SayIt key={`${c.id}-${i}`} id={t.id} say={say} onDone={() => mark(i)} head={t.id.startsWith('k6') ? ['SAY THE MATH', '式を英語で言う'] : t.id.startsWith('o') ? ['IN OTHER WORDS', 'つまり、で言いかえる'] : ['SAY IT IN ENGLISH', 'この一言を英語で']} />;
                        if (t.kind === 'tram') return (
                            <button key={`${c.id}-${i}`} className="y-tap" onClick={tram} style={{ ...plain, position: 'relative', aspectRatio: '3 / 2', overflow: 'hidden', border: `3px solid ${C.ink}`, borderRadius: 4, boxShadow: '4px 5px 0 rgba(43,42,37,.18)' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`${base}/art/tram.webp`} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                                <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(43,42,37,.05) 35%, rgba(43,42,37,.8) 100%)' }} />
                                <span style={{ position: 'absolute', left: 14, right: 14, bottom: 14, color: '#fff', textAlign: 'left' }}>
                                    <span style={{ display: 'block', fontFamily: EN, fontSize: 12, letterSpacing: '0.16em', fontWeight: 700 }}>ONE MORE TIME</span>
                                    <span style={{ display: 'block', fontSize: 22, fontWeight: 900 }}>あの電車に、もう一度乗る</span>
                                    <span style={{ display: 'inline-block', marginTop: 8, background: C.mustard, borderRadius: 999, padding: '8px 18px', fontSize: 14.5, fontWeight: 800 }}>乗る</span>
                                </span>
                            </button>
                        );
                        return null;
                    })}
                </div>
            </Reveal>

            {all && (
                <div className="y-in" style={{ marginTop: 36, textAlign: 'center' }}>
                    <div style={{ display: 'inline-block', background: C.card, border: `2px solid ${C.ink}`, padding: '12px 16px', fontSize: 15, lineHeight: 1.9, fontWeight: 700, boxShadow: '4px 4px 0 rgba(43,42,37,.14)', textAlign: 'left' }}>{c.after}</div>
                    <div style={{ marginTop: 22, display: 'flex', gap: 10 }}>
                        <button className="y-tap" onClick={back} style={{ ...pill(C.card, C.ink), flex: 1, border: `1px solid ${C.line}` }}>目次へ</button>
                        {next && <button className="y-tap" onClick={() => go(next.id)} style={{ ...pill(C.brick), flex: 2 }}>第{ix + 2}話へ</button>}
                    </div>
                </div>
            )}
        </div>
    );
}
