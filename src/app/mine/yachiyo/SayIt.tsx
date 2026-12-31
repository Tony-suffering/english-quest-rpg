'use client';

import React, { useEffect, useRef, useState } from 'react';
import sayData from '@/data/english/mine/yachiyo-say.json';

// 式を英語で言う。文章題のあとに、計算そのものを英語の文に組み立てる。
// 札は「正しいかたまり」と「まぎらわしいかたまり」を混ぜて並べる。

type Say = (id: string, text: string) => Promise<void>;
type Item = { math: string; v: string; en: string; chunks: string[]; decoys: string[]; note: string };
type Ref = { sym: string; v: string; en: string; ja: string };
type Tile = { k: number; t: string };

const ITEMS: Record<string, Item> = sayData.items;
const REFS: Ref[] = sayData.ref;

const C = {
    paper: '#F6EFDD', card: '#FFFDF6', ink: '#2B2A25', sub: '#6B6658', faint: '#A39C88', line: '#E2D6B8',
    moss: '#55733F', mossSoft: '#E6EDD8', teal: '#1F5F5B', brick: '#B4472F', brickSoft: '#F7E3DB', mustard: '#C8921B', mustardSoft: '#FBEFC9',
};
const FONT = '"Hiragino Maru Gothic ProN","Yu Gothic UI","Noto Sans JP","Meiryo",sans-serif';
const EN = 'Georgia, "Times New Roman", serif';
const SHAKE_MS = 460;

const panel: React.CSSProperties = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 18, padding: 16, boxShadow: '0 6px 18px rgba(43,42,37,.06)', fontFamily: FONT, color: C.ink };
const label: React.CSSProperties = { fontSize: 11.5, letterSpacing: '0.22em', fontWeight: 800, color: C.moss };
const btn = (bg: string, fg = '#fff'): React.CSSProperties => ({ border: 'none', borderRadius: 999, padding: '12px 22px', background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 0 rgba(43,42,37,.16)' });
const tileBase: React.CSSProperties = { minHeight: 42, padding: '8px 14px', borderRadius: 14, fontFamily: EN, fontSize: 16.5, fontWeight: 700, lineHeight: 1.25, cursor: 'pointer', color: C.ink, WebkitTapHighlightColor: 'transparent' };

const KEYFRAMES = '@keyframes ysay-shake{0%,100%{transform:translateX(0)}18%{transform:translateX(-7px)}36%{transform:translateX(7px)}54%{transform:translateX(-5px)}72%{transform:translateX(5px)}90%{transform:translateX(-2px)}}';

function shuffled(item: Item): Tile[] {
    const all: Tile[] = [...item.chunks, ...item.decoys].map((t, k) => ({ k, t }));
    for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
}

function Ear({ color = C.teal, size = 26 }: { color?: string; size?: number }) {
    return (
        <span aria-hidden style={{ flex: '0 0 auto', width: size, height: size, borderRadius: '50%', background: color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width={size * 0.42} height={size * 0.42} viewBox="0 0 10 10"><path d="M2 1 L9 5 L2 9 Z" fill="#fff" /></svg>
        </span>
    );
}

function Builder({ item, say, onDone, head }: { item: Item; say: Say; onDone?: () => void; head: string[] }) {
    const [tiles] = useState<Tile[]>(() => shuffled(item));
    const [placed, setPlaced] = useState<number[]>([]);
    const [shake, setShake] = useState<number | null>(null);
    const [hint, setHint] = useState('');
    const [done, setDone] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    const text = (k: number) => tiles.find(t => t.k === k)?.t ?? '';
    const busy = shake !== null;

    const put = (k: number) => {
        if (done || busy || placed.includes(k)) return;
        setHint('');
        setPlaced(p => [...p, k]);
    };
    const take = (k: number) => {
        if (done || busy) return;
        setHint('');
        setPlaced(p => p.filter(x => x !== k));
    };

    const check = () => {
        if (done || busy || placed.length === 0) return;
        const bad = placed.findIndex((k, i) => text(k) !== item.chunks[i]);
        if (bad >= 0) {
            const k = placed[bad];
            setShake(k);
            setHint(bad < item.chunks.length ? `${bad + 1}番めの札を、もう一度えらんでみてください。` : '札が多いようです。1枚もどしました。');
            timer.current = setTimeout(() => { setPlaced(p => p.filter(x => x !== k)); setShake(null); }, SHAKE_MS);
            return;
        }
        if (placed.length < item.chunks.length) {
            setHint('ここまでは合っています。続きがあります。');
            return;
        }
        setDone(true);
        setHint('');
        void say(item.v, item.en);
        onDone?.();
    };

    const ready = placed.length > 0 && !done;

    return (
        <div style={{ ...panel, marginTop: 12, borderColor: done ? C.moss : C.line, background: done ? C.mossSoft : C.card }}>
            <style>{KEYFRAMES}</style>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div>
                    <div style={label}>{head[0]}</div>
                    <div style={{ marginTop: 3, fontSize: 16, fontWeight: 800 }}>{head[1]}</div>
                </div>
                <button onClick={() => { void say(item.v, item.en); }} aria-label="正しい文を聞く" style={{ ...btn(C.card, C.teal), padding: '8px 14px 8px 9px', fontSize: 14, border: `1px solid ${C.line}`, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Ear />聞く
                </button>
            </div>

            <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 14, background: C.mustardSoft, textAlign: 'center', fontFamily: EN, fontSize: 22, fontWeight: 700, letterSpacing: '0.02em', lineHeight: 1.5 }}>
                {item.math.split(', ').map(m => <div key={m}>{m}</div>)}
            </div>

            <div aria-label="組み立てた文" style={{ marginTop: 12, minHeight: 62, padding: 10, borderRadius: 14, border: `2px dashed ${done ? C.moss : C.line}`, background: '#fff', display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                {placed.length === 0 && <span style={{ fontSize: 13, color: C.faint, fontWeight: 700 }}>下の札を、言う順番に押してください。</span>}
                {placed.map(k => (
                    <button key={k} onClick={() => take(k)} disabled={done} style={{ ...tileBase, cursor: done ? 'default' : 'pointer', border: `2px solid ${shake === k ? C.brick : done ? C.moss : C.teal}`, background: shake === k ? C.brickSoft : done ? C.mossSoft : '#E3F0EE', animation: shake === k ? `ysay-shake ${SHAKE_MS}ms ease` : undefined }}>
                        {text(k)}
                    </button>
                ))}
            </div>

            {!done && (
                <>
                    <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {tiles.map(t => {
                            const used = placed.includes(t.k);
                            return (
                                <button key={t.k} onClick={() => put(t.k)} disabled={used} aria-hidden={used} style={{ ...tileBase, border: `2px solid ${C.line}`, background: C.card, boxShadow: used ? 'none' : '0 3px 0 rgba(43,42,37,.14)', opacity: used ? 0.22 : 1, cursor: used ? 'default' : 'pointer' }}>
                                    {t.t}
                                </button>
                            );
                        })}
                    </div>
                    <div aria-live="polite" style={{ marginTop: 10, minHeight: 20, fontSize: 13, fontWeight: 700, color: C.mustard }}>{hint}</div>
                    <button onClick={check} style={{ ...btn(ready ? C.teal : C.faint), marginTop: 6, width: '100%' }}>答え合わせ</button>
                </>
            )}

            {done && (
                <div style={{ marginTop: 12 }}>
                    <button onClick={() => { void say(item.v, item.en); }} style={{ border: 'none', background: 'transparent', padding: 0, textAlign: 'left', cursor: 'pointer', width: '100%', display: 'flex', gap: 10, alignItems: 'center' }}>
                        <Ear color={C.moss} size={30} />
                        <span style={{ fontFamily: EN, fontSize: 18, fontWeight: 700, color: C.ink, lineHeight: 1.45 }}>{item.en}</span>
                    </button>
                    <div style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.85 }}>{item.note}</div>
                </div>
            )}
        </div>
    );
}

export default function SayIt({ id, say, onDone, head = ['SAY THE MATH', '式を英語で言う'] }: { id: string; say: Say; onDone?: () => void; head?: string[] }) {
    const item = ITEMS[id];
    if (!item) return null;
    // key を付けて、問題が変わったら札も並べ直す。
    return <Builder key={id} item={item} say={say} onDone={onDone} head={head} />;
}

export function SayRef({ say }: { say: Say }) {
    return (
        <details style={{ ...panel, marginTop: 12, padding: '12px 16px' }}>
            <summary style={{ cursor: 'pointer', fontSize: 15, fontWeight: 800, minHeight: 28, lineHeight: '28px' }}>
                式の読み方 <span style={{ fontSize: 12, fontWeight: 700, color: C.sub }}>押すと声が出ます</span>
            </summary>
            <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {REFS.map(r => (
                    <button key={r.v} onClick={() => { void say(r.v, r.en); }} style={{ minHeight: 56, padding: '8px 10px', borderRadius: 14, border: `1px solid ${C.line}`, background: '#fff', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 9, fontFamily: FONT, color: C.ink }}>
                        <span style={{ flex: '0 0 auto', minWidth: 40, textAlign: 'center', fontFamily: EN, fontSize: r.sym.length > 2 ? 14 : 20, fontWeight: 700, color: C.brick }}>{r.sym}</span>
                        <span style={{ minWidth: 0 }}>
                            <span style={{ display: 'block', fontFamily: EN, fontSize: 14.5, fontWeight: 700, lineHeight: 1.25 }}>{r.en}</span>
                            <span style={{ display: 'block', marginTop: 2, fontSize: 11.5, color: C.sub }}>{r.ja}</span>
                        </span>
                    </button>
                ))}
            </div>
        </details>
    );
}
