'use client';
/**
 * とどめの一文(2026-12-22)。野生を追いつめたら、TOEIC Part 5 の本番の形が1問出る。
 * 空所に入る語を選ぶと、その語が文にはまり、そのまま とどめの呪文になる。外すと解説を読んでから 勝負が続く。
 */
import { useEffect, useRef, useState } from 'react';
import { logItem, measure, record } from '@/components/toeic/scoreMeter';
import { noteP5, type P5 } from './part5';

const GOLD = '#F6C85F', GREEN = '#4ADE80', RED = '#F87171';
const num = '"Arial Black", Arial, sans-serif', L = ['A', 'B', 'C', 'D'];
export const LAST_SEC = 30;   // 本番の Part 5 は 1問20秒が目安。はじめは少し長め

/** 点が動くところを見せる: 前の点から いまの点へ 数える */
export function ScoreMove({ from, to, size = 30 }: { from: number; to: number; size?: number }) {
    const [n, setN] = useState(from);
    useEffect(() => {
        if (from === to) { setN(to); return; }
        let raf = 0; const t0 = performance.now() + 350;
        const step = (t: number) => { const k = Math.max(0, Math.min(1, (t - t0) / 900)); setN(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
    }, [from, to]);
    return (
        <span data-score-move={`${from}-${to}`} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1, color: '#86EFAC' }}>TOEIC 予想</span>
            <b style={{ fontFamily: num, fontSize: size, lineHeight: 1, color: '#FFFFFF', textShadow: '0 0 14px rgba(74,222,128,.7)' }}>{n}</b>
            {to > from && <b style={{ fontFamily: num, fontSize: size * .55, color: GREEN }}>+{to - from}</b>}
        </span>
    );
}

const CSS = `
.ll { position: absolute; left: 0; right: 0; bottom: 0; z-index: 8; max-width: 520px; max-height: 74%; overflow-y: auto; margin: 0 auto; box-sizing: border-box; padding: 16px 16px calc(env(safe-area-inset-bottom) + 16px); border-radius: 20px 20px 0 0 }
.ll-s { margin: 8px 0 12px; font-family: Georgia, "Times New Roman", serif; font-size: 17px; line-height: 1.6 }
@media (min-width: 900px) {
  .ll { left: max(4vw, calc(50% - 590px)); right: auto; top: calc(50% + 20px); bottom: auto; translate: 0 -50%; width: min(520px, 46vw); max-height: 82vh; margin: 0; padding: 24px 24px 24px; border-radius: 18px; box-shadow: 0 20px 60px rgba(0,0,0,.55) !important }
  .ll-s { margin: 14px 0 20px; font-size: 21px }
  .ll [data-ll-c] { min-height: 58px !important; font-size: 17px !important }
}`;

export default function LastLine({ q, again, color, onDone }: { q: P5; again: boolean; color: string; onDone: (r: { ok: boolean; word: string; back: boolean }) => void }) {
    const [pick, setPick] = useState<number | null | undefined>(undefined);   // null = 時間切れ
    const [move, setMove] = useState<{ from: number; to: number; thin: boolean } | null>(null), back = useRef(false), gone = useRef(false);
    const done = pick !== undefined, ok = done && pick === q.a;
    const [a, b] = q.s.split(/-{3,}/);
    const go = (win: boolean) => { if (gone.current) return; gone.current = true; onDone({ ok: win, word: q.c[q.a], back: back.current }); };
    const choose = (i: number | null) => {
        if (done) return;
        const from = measure().total; logItem(q.k, q.p, i === q.a); back.current = noteP5(q.k, i === q.a);
        const m = measure(); record(m); setMove({ from, to: m.total, thin: m.thin }); setPick(i);
    };
    const ref = useRef(choose); ref.current = choose;
    useEffect(() => { if (done) return; let left = LAST_SEC * 10; const t = window.setInterval(() => { if (!document.hidden && --left <= 0) { window.clearInterval(t); ref.current(null); } }, 100); return () => window.clearInterval(t); }, [done]);
    return (
        <div className="ll" data-last-line={done ? (ok ? 'right' : 'wrong') : 'ask'} style={{ background: '#FBF6E9', color: '#2B2113', borderTop: `4px solid ${done ? (ok ? '#16A34A' : '#DC2626') : color}`, boxShadow: '0 -14px 40px rgba(0,0,0,.6)', animation: 'hu-word .35s cubic-bezier(.2,1.2,.4,1) both' }}>
            <style>{CSS}</style>
            {!done && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 4, background: 'rgba(43,33,19,.12)' }}><div style={{ height: '100%', background: '#B8941E', transformOrigin: '0 50%', animation: `hu-time ${LAST_SEC}s linear both`, animationPlayState: 'running' }} /></div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 11.5, fontWeight: 900, color: '#8A6A1C' }}>
                <span>{again ? '前に外した文が また来た' : 'とどめの一文'}</span><span>{done ? q.t : 'TOEIC Part 5'}</span>
            </div>
            <p className="ll-s">
                {a}<span data-gap style={{ display: 'inline-block', minWidth: 70, padding: '0 6px', borderBottom: `2px solid ${done ? '#16A34A' : '#8A6A1C'}`, textAlign: 'center', fontWeight: 800, color: '#15803D', lineHeight: 1.3, animation: done ? 'hu-word .35s cubic-bezier(.2,1.6,.4,1) both' : undefined }}>{done ? q.c[q.a] : ' '}</span>{b}
            </p>
            {!done && <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {q.c.map((c, i) => <button key={i} data-ll-c data-last-choice={process.env.NODE_ENV !== 'production' ? (i === q.a ? 'right' : 'wrong') : undefined} onClick={() => choose(i)} style={{ minHeight: 50, minWidth: 0, padding: '6px 10px', borderRadius: 12, border: '1.5px solid #CDB982', background: '#FFFFFF', color: '#2B2113', fontFamily: 'inherit', fontSize: 15, fontWeight: 800, textAlign: 'left', cursor: 'pointer', overflowWrap: 'anywhere' }}><span style={{ marginRight: 7, fontSize: 11.5, color: '#8A6A1C' }}>{L[i]}</span>{c}</button>)}
            </div>}
            {done && <>
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.6 }}>{q.jp}</div>
                {!ok && <div data-last-why style={{ marginTop: 10, padding: '10px 12px', borderRadius: 12, background: 'rgba(43,33,19,.06)', fontSize: 13, lineHeight: 1.7 }}>
                    {pick !== null && q.w[pick as number] && <div style={{ marginBottom: 6 }}><b style={{ color: '#B91C1C' }}>{q.c[pick as number]}</b> {q.w[pick as number]}</div>}
                    <div>{q.why}</div>
                </div>}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 12 }}>
                    {ok && move && !move.thin ? <span style={{ padding: '7px 12px', borderRadius: 12, background: '#0C3C22' }}><ScoreMove from={move.from} to={Math.max(move.from, move.to)} size={24} /></span>
                        : <span style={{ fontSize: 12.5, fontWeight: 800, lineHeight: 1.5, color: '#6B5215' }}>{ok ? '答えるほど TOEIC 予想が正確になる' : 'この文は あした以降に また来る'}</span>}
                    <button data-last-next onClick={() => go(ok)} style={{ flex: 'none', minHeight: 48, padding: '0 20px', borderRadius: 14, border: 'none', background: ok ? `linear-gradient(180deg, #FFE9A0, ${GOLD})` : '#2B2113', color: ok ? '#2A1F08' : '#FBF6E9', fontFamily: 'inherit', fontSize: 15, fontWeight: 900, cursor: 'pointer' }}>{ok ? 'とどめ' : 'もう一度 攻める'}</button>
                </div>
            </>}
        </div>
    );
}
/** 実力の表に入れる Part 5 の型ごとの成績 */
export function TypeTable({ rows, weak }: { rows: { t: string; ok: number; n: number }[]; weak: string }) {
    return (
        <div data-p5-types style={{ display: 'grid', gap: 7, marginTop: 8 }}>
            {rows.map(r => { const k = r.n ? r.ok / r.n : 0, w = r.t === weak; return (
                <div key={r.t} data-p5-type={r.t} style={{ display: 'grid', gridTemplateColumns: '112px minmax(0,1fr) 52px', gap: 8, alignItems: 'center', fontSize: 12.5, fontWeight: 800, color: w ? '#FCA5A5' : '#FFF8E2' }}>
                    <span>{r.t}</span>
                    <span style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}><span style={{ display: 'block', width: `${k * 100}%`, height: '100%', borderRadius: 99, background: w ? RED : k >= .8 ? GREEN : GOLD }} /></span>
                    <span style={{ textAlign: 'right', fontFamily: 'Arial, sans-serif', color: r.n ? undefined : '#7A705A' }}>{r.n ? `${r.ok}/${r.n}` : 'まだ'}</span>
                </div>); })}
        </div>
    );
}
