'use client';
/**
 * 旅の最初の力だめし(2026-12-27 本人「最初に確認して王城までの難易度をきめるんでしょ？」)。
 * やさしい言葉から始めて、2つ外したら終わり。決まりは checkRules.ts、点数ごとの検証は scripts/duel-check-sim.mts。
 * 時間の制限は無い。「知らない」を押せるので、当てずっぽうで上の帯へ行きにくい
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { answerCheck, ASK, BANDS, newCheck, planBand } from './checkRules';

type W = { i: string; w: string; j: string; b: number; p: string };
const GOLD = '#F6C85F', serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', num = 'Arial Black, Arial, sans-serif';
const LANDS = ['森', '港町', '時計塔', '雪の峠', '王城'];
const mix = <T,>(a: T[]) => a.map(x => ({ x, r: Math.random() })).sort((u, v) => u.r - v.r).map(u => u.x);
const btn: React.CSSProperties = { width: '100%', minHeight: 56, padding: '8px 14px', borderRadius: 14, fontFamily: 'inherit', fontSize: 16, fontWeight: 900, cursor: 'pointer', boxSizing: 'border-box' };

export default function Check({ words, wrongOf, again, say, sfx, onDone, onSkip }: {
    words: W[]; wrongOf: (x: W) => string[]; /** 決め直しの時 */ again: boolean; say: (id: string) => void; sfx: (n: string) => void;
    onDone: (level: number, right: string[], wrong: string[]) => void; onSkip: () => void;
}) {
    const [c, setC] = useState(newCheck), [ph, setPh] = useState<'in' | 'ask' | 'end'>('in'), [pick, setPick] = useState<string | null>(null);
    const right = useRef<string[]>([]), wrong = useRef<string[]>([]), timer = useRef(0);
    const deck = useMemo(() => Object.fromEntries(BANDS.map(b => [b, mix(words.filter(x => x.b === b && x.w.length <= 14)).slice(0, ASK)])) as Record<number, W[]>, [words]);
    const x = deck[c.band][c.ok + c.ng], choices = useMemo(() => (x ? mix([x.j, ...wrongOf(x).slice(0, 2)]) : []), [x]);   // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => () => window.clearTimeout(timer.current), []);
    useEffect(() => { if (ph === 'ask' && x) say(x.i); }, [ph, x]);   // eslint-disable-line react-hooks/exhaustive-deps
    const tap = (j: string) => {
        if (pick !== null || !x) return;
        const ok = j === x.j; setPick(j); sfx(ok ? 'hit' : 'click'); (ok ? right : wrong).current.push(x.i);
        timer.current = window.setTimeout(() => { const n = answerCheck(c, ok); setC(n); setPick(null); if (n.result !== undefined) { setPh('end'); sfx('win'); } }, ok ? 550 : 1500);
    };
    return (
        <div data-check={ph} data-check-band={c.band} data-check-word={x?.i} role="dialog" aria-label="力だめし" style={{ position: 'fixed', inset: 0, zIndex: 900, overflow: 'auto', background: 'linear-gradient(rgba(11,9,7,.78), rgba(11,9,7,.94)), url(/study-monster/battle.webp) 50% 40% / cover', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Yu Gothic", "Noto Sans JP", sans-serif', display: 'flex' }}>
            <div style={{ margin: 'auto', width: 'min(400px, 100%)', boxSizing: 'border-box', padding: '24px 20px calc(env(safe-area-inset-bottom) + 24px)', textAlign: 'center' }}>
                {ph === 'in' && <>
                    <h2 style={{ margin: 0, fontFamily: serif, fontSize: 34, letterSpacing: 4 }}>力だめし</h2>
                    <p style={{ margin: '14px 0 22px', fontSize: 15.5, fontWeight: 800, lineHeight: 1.8 }}>英語の意味を答えろ。<br />ここで、王城までの言葉の難しさが決まる。<br /><span style={{ color: '#C9BB94', fontSize: 13 }}>1〜2分。時間の制限は無い。迷ったら「知らない」</span></p>
                    <button data-check-go onClick={() => { sfx('select'); setPh('ask'); }} style={{ ...btn, minHeight: 62, border: 'none', background: `linear-gradient(180deg, #FFE9A0, ${GOLD} 55%, #C8962E)`, color: '#2A1F08', fontSize: 20, letterSpacing: 3 }}>はじめる</button>
                    <button data-check-skip onClick={onSkip} style={{ ...btn, marginTop: 8, border: 'none', background: 'none', color: '#E8D9A8', fontSize: 13.5, fontWeight: 800 }}>{again ? 'やめる' : 'いまは とばす(メニューから いつでも)'}</button>
                </>}
                {ph === 'ask' && x && <>
                    <div style={{ fontSize: 13, fontWeight: 900, color: GOLD }}>{c.band}点の語</div>
                    <button key={x.i} onClick={() => say(x.i)} style={{ display: 'block', width: '100%', margin: '14px 0 24px', padding: 0, border: 'none', background: 'none', color: '#fff', fontFamily: serif, fontWeight: 900, fontSize: x.w.length > 11 ? 34 : 44, cursor: 'pointer' }}>{x.w}</button>
                    <div style={{ display: 'grid', gap: 9 }}>
                        {choices.map(j => { const hit = pick !== null && j === x.j, bad = pick === j && j !== x.j; return <button key={j} data-check-choice={j === x.j ? 'right' : 'wrong'} onClick={() => tap(j)} style={{ ...btn, border: `2px solid ${hit ? '#22C55E' : bad ? '#EF4444' : 'rgba(246,200,95,.6)'}`, background: hit ? 'rgba(22,101,52,.9)' : bad ? 'rgba(127,29,29,.9)' : 'rgba(20,16,8,.85)', color: '#FFF8E2' }}>{j}</button>; })}
                        <button data-check-choice="none" onClick={() => tap('')} style={{ ...btn, minHeight: 48, border: '1px solid rgba(255,246,200,.3)', background: 'none', color: '#E8D9A8', fontSize: 14.5 }}>知らない</button>
                    </div>
                </>}
                {ph === 'end' && c.result !== undefined && <>
                    <div style={{ fontSize: 14, fontWeight: 900, color: '#E8D9A8' }}>出発点</div>
                    <div data-check-result={c.result} style={{ fontFamily: num, fontSize: 68, lineHeight: 1.1, color: GOLD }}>{c.result}<span style={{ fontSize: 20 }}>点の語</span></div>
                    <div style={{ margin: '16px 0 22px', display: 'grid', gap: 6 }}>
                        {LANDS.map((n, i) => <div key={n} data-check-plan={planBand(c.result!, 500 + i * 100)} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 16px', borderRadius: 12, background: 'rgba(20,16,8,.8)', border: '1px solid rgba(246,200,95,.35)', fontSize: 15, fontWeight: 900 }}><span>{n}</span><span style={{ color: GOLD }}>{planBand(c.result!, 500 + i * 100)}点の語</span></div>)}
                    </div>
                    <button data-check-done onClick={() => onDone(c.result!, right.current, wrong.current)} style={{ ...btn, minHeight: 62, border: 'none', background: `linear-gradient(180deg, #FFE9A0, ${GOLD} 55%, #C8962E)`, color: '#2A1F08', fontSize: 20, letterSpacing: 3 }}>この難しさで行く</button>
                </>}
            </div>
        </div>
    );
}
