'use client';
/**
 * 旅の「いまの実力」。野原の上の帯に TOEIC の予想を出し、押すと この表が開く。
 * 本人 2026-12-18「トーイックの点数を上げるストーリーなんだよ？ 自分の今のレベルがわからないとだめ。
 *   なにをどうすれば何点換算になるとか、見た目のいいグラフで示してあげないと」
 * 数字は全部 scoreMeter.ts(サイト全体で同じ予想)。ここは見せ方だけ。
 */
import { useEffect, useMemo, useState } from 'react';
import { bandOfId, loadHistory, measure, record, signature, type Meter } from '@/components/toeic/scoreMeter';
import { estimate, wordItem, type Response } from '@/components/toeic/toeicIrt';
import { TW_BANDS } from '@/data/english/toeic-bands';
import { NORMS } from './wordStars';
import { TypeTable } from './LastLine';
import { fetchP5, loadP5, typeRows, weakest, type P5 } from './part5';

const GOLD = '#F6C85F', GREEN = '#4ADE80';
const BANDS = [500, 600, 700, 800, 900];
const LAND: Record<number, string> = { 500: 'はじまりの森', 600: '港町', 700: '時計塔', 800: '雪の峠', 900: '王城' };
const TOTAL: Record<number, number> = (() => { const o: Record<number, number> = {}; for (const c of TW_BANDS) { const b = +c * 100; if (b >= 500) o[b] = (o[b] || 0) + 1; } return o; })();

export interface Live { m: Meter; delta: number; sinceFirst: number }
/** いまの予想。記録が変わったら(数秒おきに見て)測り直す */
export function useMeter(): Live | null {
    const [live, setLive] = useState<Live | null>(null);
    useEffect(() => {
        let sig = '';
        const run = () => { const s = signature(); if (s === sig) return; sig = s; const m = measure(); const r = record(m); setLive(v => ({ m, delta: v && !v.m.thin && !m.thin ? m.total - v.m.total || v.delta : r.delta, sinceFirst: r.sinceFirst })); };
        run(); const t = window.setInterval(run, 2500);
        return () => window.clearInterval(t);
    }, []);
    return live;
}

const x = (s: number) => Math.max(0, Math.min(100, ((s - 10) / 980) * 100));

export function ScoreSheet({ onFog, live, land, start, onClose, onWords, got, norm, today, onNorm }: { /** 霧の七主の表へ */ onFog: () => void; live: Live; land: number; /** はじめの判定で出た出発点 */ start: number; onClose: () => void; onWords: () => void; /** 取り戻した言葉の数 / 1日のノルマ / きょうの分 */ got: number; norm: number; today: number; onNorm: (n: number) => void }) {
    const { m } = live;
    // Part 5 の型ごとの成績と、まだ取り返していない文
    const [p5, setP5] = useState<P5[]>([]);
    useEffect(() => { fetchP5().then(setP5).catch(() => { /* 取れなければ この段は出ない */ }); }, []);
    const rows = useMemo(() => typeRows(p5), [p5, m]), weak = weakest(rows), lost = useMemo(() => { const l = loadP5(); return p5.filter(q => l.miss[q.k] !== undefined); }, [p5, m]);   // eslint-disable-line react-hooks/exhaustive-deps
    const hist = useMemo(() => { const h = loadHistory(); return Object.keys(h.days).sort().slice(-14).map(d => ({ d, t: h.days[d] })); }, []);
    const have = useMemo(() => { const o: Record<number, number> = {}; for (const id of m.known) { const b = bandOfId(id); if (b) o[b] = (o[b] || 0) + 1; } return o; }, [m]);
    // 何をすると何点か: その土地の言葉を あと10語 取り戻したとき
    const plans = useMemo(() => BANDS.map(b => {
        const left = (TOTAL[b] || 0) - (have[b] || 0), n = Math.min(10, left);
        const plus = Array.from({ length: n }, () => ({ item: wordItem(b), ok: true }) as Response);
        return { b, n, left, gain: n ? Math.max(0, estimate([...m.resp, ...plus]).total - m.total) : 0 };
    }), [m, have]);
    const best = Math.max(1, ...plans.map(p => p.gain));
    const nextGoal = [470, 600, 730, 860, 990].find(g => g > m.total) || 990;
    const lo = hist.length ? Math.min(...hist.map(h => h.t)) - 10 : 0, hi = hist.length ? Math.max(...hist.map(h => h.t)) + 10 : 1;
    const pt = (i: number, t: number) => `${hist.length > 1 ? (i / (hist.length - 1)) * 280 + 10 : 150},${70 - ((t - lo) / Math.max(1, hi - lo)) * 56}`;
    return (
        <div data-score-sheet onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 140, background: 'rgba(5,4,2,.82)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', animation: 'q-fade .2s both' }}>
            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 560, maxHeight: '94dvh', overflow: 'auto', padding: '16px 16px 20px', borderRadius: '20px 20px 0 0', border: `1.5px solid ${GOLD}`, borderBottom: 'none', background: 'linear-gradient(180deg, #1F1708, #0B0907)', color: '#FFF8E2', animation: 'q-in .3s both' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 3, color: GOLD }}>いまの実力</span>
                    <button data-score-close onClick={onClose} style={{ minHeight: 40, padding: '0 16px', borderRadius: 12, border: '1px solid rgba(255,246,200,.3)', background: 'none', color: '#FFF6C8', fontFamily: 'inherit', fontWeight: 800, cursor: 'pointer' }}>とじる</button>
                </div>
                {/* 点 */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 2 }}>
                    <span style={{ fontSize: 13, fontWeight: 900, color: '#C9BB94' }}>TOEIC 予想</span>
                    <span data-score-total style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 58, lineHeight: 1, color: GOLD, textShadow: '0 0 24px rgba(246,200,95,.5)' }}>{m.thin ? start : m.total}</span>
                    {!m.thin && <span style={{ fontSize: 13, color: '#C9BB94' }}>点 ({m.totalLow}〜{m.totalHigh})</span>}
                    {!m.thin && live.sinceFirst > 0 && <span style={{ marginLeft: 'auto', padding: '3px 10px', borderRadius: 99, background: 'rgba(74,222,128,.16)', border: `1px solid ${GREEN}`, color: GREEN, fontWeight: 900, fontSize: 13 }}>はじめから +{live.sinceFirst}</span>}
                </div>
                <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8', marginTop: 4 }}>{m.thin ? `いまは はじめの判定の点。あと ${Math.max(1, 15 - m.words - m.exam)}語 答えると、1点きざみの予想に変わる。` : `答えた言葉 ${m.words}語${m.exam ? ` と 模試 ${m.exam}問` : ''} から出した見積もり。答えるほど 幅がせまくなる。`}</div>
                {/* 目盛り: 5つの土地と いまの位置 */}
                <div style={{ position: 'relative', height: 62, marginTop: 14 }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 22, height: 14, borderRadius: 99, background: 'linear-gradient(90deg, #3B2F12, #6B5215 50%, #B8941E)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,.7)' }} />
                    {!m.thin && <div style={{ position: 'absolute', left: `${x(m.totalLow)}%`, width: `${x(m.totalHigh) - x(m.totalLow)}%`, top: 22, height: 14, borderRadius: 99, background: 'rgba(255,255,255,.35)' }} />}
                    {BANDS.map(b => <div key={b} style={{ position: 'absolute', left: `${x(b)}%`, top: 16, transform: 'translateX(-50%)', textAlign: 'center' }}><div style={{ width: 2, height: 26, margin: '0 auto', background: b === land ? GOLD : 'rgba(255,246,200,.45)' }} /><div style={{ fontSize: 10, fontWeight: 900, color: b === land ? GOLD : '#C9BB94', whiteSpace: 'nowrap', marginTop: 2 }}>{b}{b === land && <><br /><span style={{ fontWeight: 700, fontSize: 9 }}>いまの土地</span></>}</div></div>)}
                    {!m.thin && <div data-score-pin style={{ position: 'absolute', left: `${x(m.total)}%`, top: 0, transform: 'translateX(-50%)', textAlign: 'center', transition: 'left .8s cubic-bezier(.2,.9,.3,1)' }}><div style={{ padding: '1px 8px', borderRadius: 99, background: GOLD, color: '#2A1F08', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 12 }}>{m.total}</div><div style={{ width: 4, height: 24, margin: '0 auto', borderRadius: 2, background: '#FFFFFF', boxShadow: `0 0 8px ${GOLD}` }} /></div>}
                </div>
                {!m.thin && <div style={{ marginTop: 26, fontSize: 13.5, fontWeight: 800, color: '#FFF6C8' }}>次の目標 <b style={{ color: GOLD, fontSize: 17 }}>{nextGoal}</b> まで あと <b style={{ color: '#FFFFFF', fontSize: 17 }}>{nextGoal - m.total}</b> 点</div>}
                {/* 何をすると何点 */}
                <div style={{ marginTop: 16, fontSize: 11, fontWeight: 900, letterSpacing: 3, color: GOLD }}>これをやると、これだけ上がる</div>
                <div style={{ display: 'grid', gap: 7, marginTop: 8 }}>
                    {plans.map(p => (
                        <div key={p.b} data-score-plan={p.b} style={{ display: 'grid', gridTemplateColumns: '108px minmax(0,1fr) 62px', gap: 8, alignItems: 'center', padding: '7px 10px', borderRadius: 12, background: p.b === land ? 'rgba(246,200,95,.14)' : 'rgba(255,255,255,.05)', border: `1px solid ${p.b === land ? GOLD : 'rgba(255,246,200,.14)'}` }}>
                            <div style={{ lineHeight: 1.3 }}><div style={{ fontSize: 12.5, fontWeight: 900 }}>{LAND[p.b]}</div><div style={{ fontSize: 10.5, color: '#C9BB94' }}>{p.left ? `言葉を あと${p.n}語` : '全部 取り戻した'}</div></div>
                            <div>
                                <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}><div style={{ width: `${m.thin ? 0 : (p.gain / best) * 100}%`, height: '100%', borderRadius: 99, background: `linear-gradient(90deg, #15803D, ${GREEN})`, transition: 'width .8s' }} /></div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}><div style={{ flex: 1, height: 4, borderRadius: 99, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}><div style={{ width: `${((have[p.b] || 0) / (TOTAL[p.b] || 1)) * 100}%`, height: '100%', background: GOLD }} /></div><span style={{ fontSize: 9.5, color: '#C9BB94', whiteSpace: 'nowrap' }}>{have[p.b] || 0} / {TOTAL[p.b] || 0}語</span></div>
                            </div>
                            <div style={{ textAlign: 'right', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 18, color: p.gain ? GREEN : '#7A705A' }}>{m.thin ? '?' : `+${p.gain}`}<span style={{ fontSize: 10, fontFamily: 'inherit' }}>点</span></div>
                        </div>
                    ))}
                </div>
                <div style={{ fontSize: 11.5, lineHeight: 1.6, color: '#C9BB94', marginTop: 6 }}>見積もりの数字。答えた数が少ないうちは 大きく動く。上の土地の言葉ほど 1語が重い。外した言葉を 当て直しても上がる。模試(SCOREPASS)を解くと いちばん正確になる。</div>
                {p5.length > 0 && <>
                    <div style={{ marginTop: 16, fontSize: 11, fontWeight: 900, letterSpacing: 3, color: GOLD }}>Part 5 の型</div>
                    <TypeTable rows={rows} weak={weak} />
                    <div style={{ fontSize: 11.5, lineHeight: 1.6, color: '#C9BB94', marginTop: 6 }}>{weak ? `いまの弱点は「${weak}」。野生のとどめに 多めに出る。` : '野生を追いつめると、とどめに Part 5 が1問出る。'}</div>
                    <button data-fog-open onClick={onFog} style={{ width: '100%', minHeight: 50, marginTop: 10, borderRadius: 14, border: '1.5px solid #C4B5FD', background: 'linear-gradient(180deg, rgba(76,29,149,.7), rgba(20,14,38,.9))', color: '#FFF8E2', fontFamily: 'inherit', fontWeight: 900, fontSize: 14.5, letterSpacing: 1, cursor: 'pointer' }}>型ごとの「見る所」を 霧の七主から うばう</button>
                    {lost.length > 0 && <details data-p5-lost={lost.length} style={{ marginTop: 8, padding: '10px 12px', borderRadius: 12, background: 'rgba(255,255,255,.05)' }}>
                        <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 900 }}>まだ取り返していない文 {lost.length}</summary>
                        {lost.slice(0, 12).map(q => <div key={q.k} style={{ marginTop: 10, fontSize: 13, lineHeight: 1.6 }}><div style={{ fontFamily: 'Georgia, serif', fontSize: 14.5 }}>{q.s.split(/-{3,}/)[0]}<b style={{ color: GREEN }}>{q.c[q.a]}</b>{q.s.split(/-{3,}/)[1]}</div><div style={{ color: '#C9BB94' }}>{q.jp}</div></div>)}
                    </details>}
                </>}
                {/* ノルマ */}
                <div style={{ marginTop: 16, fontSize: 11, fontWeight: 900, letterSpacing: 3, color: GOLD }}>1日のノルマ(新しく取り戻す言葉)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7, marginTop: 8 }}>
                    {NORMS.map(n => { const on = n === norm, days = Math.ceil(Math.max(0, 990 - got) / n); return (
                        <button key={n} data-norm={n} onClick={() => onNorm(n)} style={{ minHeight: 64, padding: '6px 4px', borderRadius: 12, border: `1.5px solid ${on ? GOLD : 'rgba(255,246,200,.2)'}`, background: on ? 'rgba(246,200,95,.18)' : 'rgba(255,255,255,.04)', color: '#FFF8E2', fontFamily: 'inherit', cursor: 'pointer', lineHeight: 1.35 }}>
                            <div style={{ fontSize: 10.5, color: '#C9BB94' }}>{n === 5 ? 'のんびり' : n === 10 ? 'ふつう' : '本気'}</div>
                            <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 20, color: on ? GOLD : '#FFF8E2' }}>{n}<span style={{ fontSize: 11 }}>語</span></div>
                            <div style={{ fontSize: 10.5, color: on ? '#FFF6C8' : '#C9BB94' }}>990 まで {days}日</div>
                        </button>
                    ); })}
                </div>
                <div data-norm-today style={{ fontSize: 12.5, lineHeight: 1.6, color: '#E8D9A8', marginTop: 6 }}>きょうは {today} / {norm}語。取り戻した言葉は 次の日からまた出て、日をまたいで3回当てると 自分の言葉(星3つ)になる。990 ぜんぶ星3つで、語彙は満点の水準。</div>
                {/* 伸び */}
                <div style={{ marginTop: 16, fontSize: 11, fontWeight: 900, letterSpacing: 3, color: GOLD }}>毎日の伸び</div>
                {hist.length > 1 ? (
                    <svg data-score-hist viewBox="0 0 300 84" style={{ width: '100%', marginTop: 6, borderRadius: 12, background: 'rgba(255,255,255,.04)' }}>
                        <polyline points={hist.map((h, i) => pt(i, h.t)).join(' ')} fill="none" stroke={GOLD} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                        {hist.map((h, i) => { const [px, py] = pt(i, h.t).split(',').map(Number); return <g key={h.d}><circle cx={px} cy={py} r={i === hist.length - 1 ? 4 : 2.5} fill={i === hist.length - 1 ? '#FFFFFF' : GOLD} />{(i === 0 || i === hist.length - 1) && <text x={px} y={py - 7} textAnchor={i === 0 ? 'start' : 'end'} fontSize="10" fontWeight="900" fill="#FFF8E2">{h.t}</text>}</g>; })}
                        <text x="10" y="81" fontSize="8" fill="#9C9072">{hist[0].d.slice(5)}</text><text x="290" y="81" textAnchor="end" fontSize="8" fill="#9C9072">{hist[hist.length - 1].d.slice(5)}</text>
                    </svg>
                ) : <div style={{ marginTop: 6, padding: '12px 14px', borderRadius: 12, background: 'rgba(255,255,255,.04)', fontSize: 12.5, color: '#E8D9A8' }}>きょうが1日め。あした また来ると、ここに線が伸びる。</div>}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
                    <button data-score-words onClick={onWords} style={{ minHeight: 50, borderRadius: 14, border: 'none', background: 'linear-gradient(180deg, #FFE9A0, #F6C85F)', color: '#2A1F08', fontFamily: 'inherit', fontWeight: 900, fontSize: 14, cursor: 'pointer' }}>ことば帳を開く</button>
                    <a href="/score" target="_blank" rel="noreferrer" style={{ minHeight: 50, display: 'grid', placeItems: 'center', borderRadius: 14, border: `1px solid ${GOLD}`, color: GOLD, fontWeight: 900, fontSize: 14, textDecoration: 'none' }}>くわしい内わけ</a>
                </div>
            </div>
        </div>
    );
}
