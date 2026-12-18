'use client';
/**
 * /score  TOEIC スコアメーター (2026-12-18)。
 * とにおラボの全部の遊び (旅・スロット・スタディモンスター・居酒屋TOEIC・模試) から集めた 1つの予想と、その伸び。
 * 中身は src/components/toeic/scoreMeter.ts。記録はこの端末の中だけ。
 */
import { useEffect, useMemo, useState } from 'react';
import { estimate, p3, thetaForTotal, wordItem, type Response } from '@/components/toeic/toeicIrt';
import { loadHistory, measure, record, bandOfId, type History, type Meter } from '@/components/toeic/scoreMeter';
import { TW_BANDS } from '@/data/english/toeic-bands';
import { addReal, loadAccuracy, loadReal, removeReal, setSharing, sharing, syncLater, type Accuracy, type RealScore } from '@/components/toeic/scoreSync';

const GOLD = '#F6C85F', INK = '#FFF8E2', SUB = '#C9BB94', DIM = '#8F8468', GREEN = '#4ADE80', RED = '#F87171';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const pos = (s: number) => `${Math.max(0, Math.min(100, ((s - 10) / 980) * 100))}%`;
const sign = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0');

const SOURCES: { k: keyof Meter['from']; name: string; href: string }[] = [
    { k: 'quest', name: '旅の戦い・釣り・呪文・掘る', href: '/word-duel/quest' },
    { k: 'journey', name: '旅の本編・走る・森・カード対戦', href: '/word-duel/quest' },
    { k: 'book', name: '旅の単語帳 (知ってる / 知らない)', href: '/word-duel/quest' },
    { k: 'spin', name: 'スロット', href: '/word-duel/spin' },
    { k: 'monster', name: 'スタディモンスター', href: '/study-monster' },
    { k: 'izakaya', name: '居酒屋TOEIC の単語', href: '/english/toeic/words' },
    { k: 'stuck', name: 'つまずき帳 (単語帳で引っかかった語)', href: '/word-monsters/stuck' },
];

export default function ScoreMeterPage() {
    const [m, setM] = useState<Meter | null>(null);
    const [h, setH] = useState<History>({ days: {} });
    useEffect(() => { const x = measure(); record(x); setM(x); setH(loadHistory()); }, []);

    const plan = useMemo(() => {
        if (!m) return null;
        const t730 = thetaForTotal(730);
        const ids: { id: string; b: number }[] = [];
        for (let n = 1; n <= TW_BANDS.length; n++) { const id = 'tw' + String(n).padStart(3, '0'), b = bandOfId(id); if (b) ids.push({ id, b }); }
        const to730 = ids.filter(w => !m.known.has(w.id) && p3(wordItem(w.b), t730) >= 0.7).sort((a, b) => a.b - b.b);
        const plus = to730.slice(0, 20).map(w => ({ item: wordItem(w.b), ok: true }) as Response);
        const gain = plus.length ? Math.max(0, estimate([...m.resp, ...plus]).total - m.total) : 0;
        return { left: to730.length, gain };
    }, [m]);

    const days = Object.keys(h.days).sort();
    const pts = days.slice(-30).map(d => ({ d, t: h.days[d] }));
    const prev = days.length >= 2 ? h.days[days[days.length - 2]] : undefined;

    return (
        <main style={{ minHeight: '100dvh', background: 'radial-gradient(120% 80% at 50% 0%, #2A2010 0%, #0B0907 60%)', color: INK, fontFamily: '"Zen Kaku Gothic New", "Noto Sans JP", sans-serif', padding: 'calc(env(safe-area-inset-top, 0px) + 22px) 18px 48px' }}>
            <div style={{ maxWidth: 520, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
                <header>
                    <div style={{ fontFamily: serif, fontSize: 10.5, letterSpacing: 4, color: SUB }}>TOEIC SCORE METER</div>
                    <h1 style={{ fontSize: 17, fontWeight: 900, marginTop: 6, letterSpacing: 1 }}>遊ぶたびに、測っている</h1>
                    <p style={{ fontSize: 11.5, color: DIM, marginTop: 4, lineHeight: 1.7 }}>旅で当てた言葉も、スロットも、模試の1問も、同じ物差しで1つの点にする。</p>
                </header>

                {!m ? null : m.thin ? (
                    <section style={card}>
                        <div style={{ fontSize: 12, color: SUB }}>TOEIC 予想 <span style={{ color: DIM }}>試作</span></div>
                        <div style={{ fontFamily: serif, fontSize: 44, fontWeight: 900, color: GOLD, lineHeight: 1.1 }}>—</div>
                        <p style={{ fontSize: 12.5, lineHeight: 1.75, color: '#E8D9A8', marginTop: 6 }}>まだ材料が足りない (いま {m.words + m.exam})。言葉を15個当てるか、模試を1回解くと出る。</p>
                        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                            <a href="/word-duel/quest" style={btnGold}>旅で言葉を当てる</a>
                            <a href="/english/scorepass/12" style={btnLine}>模試を1回解く</a>
                        </div>
                    </section>
                ) : (
                    <>
                        <section data-meter style={card}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                                <span style={{ fontSize: 10, letterSpacing: 3, color: SUB }}>TOEIC 予想<span style={{ letterSpacing: 0, marginLeft: 4, color: DIM }}>試作</span></span>
                                <span data-meter-total style={{ fontFamily: serif, fontSize: 52, fontWeight: 900, color: GOLD, lineHeight: 1 }}>{m.total}</span>
                                <span style={{ fontSize: 12, color: SUB }}>{m.totalLow}〜{m.totalHigh}</span>
                            </div>
                            <div style={{ position: 'relative', height: 10, borderRadius: 99, background: 'rgba(255,255,255,.08)', marginTop: 14 }}>
                                <span style={{ position: 'absolute', left: pos(m.totalLow), width: `calc(${pos(m.totalHigh)} - ${pos(m.totalLow)})`, top: 0, bottom: 0, borderRadius: 99, background: 'rgba(246,200,95,.35)' }} />
                                <span style={{ position: 'absolute', left: pos(m.total), top: -3, width: 3, height: 16, marginLeft: -1.5, borderRadius: 2, background: GOLD }} />
                                <span style={{ position: 'absolute', left: pos(730), top: -4, bottom: -4, width: 1, background: GREEN }} />
                                <span style={{ position: 'absolute', left: pos(730), top: 13, fontSize: 9, color: GREEN, transform: 'translateX(-50%)' }}>730</span>
                                <span style={{ position: 'absolute', left: 0, top: 13, fontSize: 9, color: DIM }}>10</span>
                                <span style={{ position: 'absolute', right: 0, top: 13, fontSize: 9, color: DIM }}>990</span>
                            </div>
                            <div style={{ display: 'flex', gap: 18, marginTop: 26, fontSize: 11.5, color: SUB }}>
                                {prev !== undefined && <span>前に測った日から <b style={{ fontFamily: serif, fontSize: 15, color: m.total - prev >= 0 ? GREEN : RED }}>{sign(m.total - prev)}</b></span>}
                                {h.first && <span>はじめ ({h.first.d.slice(5).replace('-', '/')}) から <b style={{ fontFamily: serif, fontSize: 15, color: m.total - h.first.t >= 0 ? GREEN : RED }}>{sign(m.total - h.first.t)}</b></span>}
                            </div>
                        </section>

                        {pts.length >= 2 && <Chart pts={pts} />}

                        {plan && (
                            <section style={card}>
                                <div style={kick}>次に伸ばす</div>
                                {m.total < 730
                                    ? <p style={body}>730 の人が知っている言葉で、まだ持っていないのが <b style={{ color: GOLD }}>{plan.left}語</b>。次の20語を覚えると、予想は <b style={{ color: GREEN }}>+{plan.gain}</b>。</p>
                                    : <p style={body}>730 を越えた。幅の下の端 ({m.totalLow}) も 730 を越えたら本物。</p>}
                                {m.exam === 0 && <p style={{ ...body, color: SUB, marginTop: 4 }}>模試を1回解くと、幅 ({m.totalHigh - m.totalLow}点) が一気に締まる。</p>}
                                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                                    <a href="/word-duel/quest" style={btnGold}>旅の単語帳でめくる</a>
                                    <a href="/english/scorepass/12" style={btnLine}>模試で確かめる</a>
                                </div>
                            </section>
                        )}

                        <section style={card}>
                            <div style={kick}>どこから測ったか</div>
                            <ul style={{ listStyle: 'none', margin: '6px 0 0', padding: 0 }}>
                                {SOURCES.filter(s => m.from[s.k] > 0).map(s => (
                                    <li key={s.k} style={row}><a href={s.href} style={{ color: INK, textDecoration: 'none' }}>{s.name}</a><span style={{ color: SUB }}>{m.from[s.k]}語</span></li>
                                ))}
                                {m.exam > 0 && <li style={row}><a href="/english/scorepass/12" style={{ color: INK, textDecoration: 'none' }}>模試の問題 (通しで解く・言葉喰い)</a><span style={{ color: SUB }}>{m.exam}問</span></li>}
                            </ul>
                            <p style={{ fontSize: 10.5, color: DIM, marginTop: 8, lineHeight: 1.7 }}>同じ言葉は、いちばん多く当てた記録で1つに数える。言葉は全部合わせても模試60問ぶんの重さまで。</p>
                        </section>
                    </>
                )}

                {m && <Truth m={m} />}

                <p style={{ fontSize: 10, color: DIM, lineHeight: 1.8 }}>
                    予想は項目反応理論 (1問ずつの難しさ・分ける力・当てずっぽうの率) で出した、とにおラボ独自の見積もり。いまの問題の難しさと換算表は、まだ本物の答えで測っていない見積もりなので「試作」と書いている。本物の点を入れた人が50人そろったら、ずれを測って直す。TOEIC は ETS の登録商標で、この予想は ETS が出したものではない。
                </p>
            </div>
        </main>
    );
}

function Chart({ pts }: { pts: { d: string; t: number }[] }) {
    const W = 480, H = 140, L = 34, R = 10, T = 12, B = 22;
    const lo = Math.min(...pts.map(p => p.t)) - 20, hi = Math.max(...pts.map(p => p.t)) + 20;
    const x = (i: number) => L + (i / Math.max(1, pts.length - 1)) * (W - L - R);
    const y = (t: number) => T + (1 - (t - lo) / Math.max(1, hi - lo)) * (H - T - B);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.t).toFixed(1)}`).join('');
    return (
        <section style={card}>
            <div style={kick}>伸び (測った日ごと)</div>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', marginTop: 6 }}>
                {[...new Set([lo + 20, hi - 20])].map(v => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.08)" /><text x={L - 6} y={y(v) + 4} fontSize="10" textAnchor="end" fill={DIM}>{Math.round(v)}</text></g>)}
                {730 > lo && 730 < hi && <line x1={L} x2={W - R} y1={y(730)} y2={y(730)} stroke={GREEN} strokeDasharray="4 4" />}
                <path d={d} fill="none" stroke={GOLD} strokeWidth={2.5} />
                {pts.map((p, i) => <circle key={p.d} cx={x(i)} cy={y(p.t)} r={i === pts.length - 1 ? 4 : 2.5} fill={GOLD} />)}
                <text x={L} y={H - 4} fontSize="10" fill={DIM}>{pts[0].d.slice(5).replace('-', '/')}</text>
                <text x={W - R} y={H - 4} fontSize="10" fill={DIM} textAnchor="end">{pts[pts.length - 1].d.slice(5).replace('-', '/')}</text>
            </svg>
        </section>
    );
}

const card: React.CSSProperties = { padding: '14px 15px 15px', borderRadius: 16, border: '1px solid rgba(246,200,95,.45)', background: 'linear-gradient(160deg, rgba(20,16,8,.92), rgba(40,30,10,.8))' };
const kick: React.CSSProperties = { fontSize: 10, letterSpacing: 3, color: SUB };
const body: React.CSSProperties = { fontSize: 12.5, lineHeight: 1.75, color: '#E8D9A8', marginTop: 6 };
const row: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', fontSize: 12.5, padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,.06)' };
const btnGold: React.CSSProperties = { flex: 1, padding: '9px 0', borderRadius: 10, background: 'linear-gradient(135deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 12.5, textAlign: 'center', textDecoration: 'none' };
const btnLine: React.CSSProperties = { flex: 1, padding: '9px 0', borderRadius: 10, border: '1px solid rgba(255,246,200,.3)', color: INK, fontWeight: 800, fontSize: 12.5, textAlign: 'center', textDecoration: 'none' };

/** 本物の点を入れる欄と、みんなの 予想と本物のずれ (2026-12-18) */
function Truth({ m }: { m: Meter }) {
    const [real, setReal] = useState<RealScore[]>([]), [acc, setAcc] = useState<Accuracy | null>(null), [share, setShare] = useState(true);
    const [month, setMonth] = useState(''), [l, setL] = useState(''), [r, setR] = useState(''), [total, setTotal] = useState(''), [err, setErr] = useState('');
    useEffect(() => { setReal(loadReal()); setShare(sharing()); loadAccuracy().then(setAcc); const d = new Date(); setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); }, []);
    const save = () => {
        const ln = l ? Number(l) : undefined, rn = r ? Number(r) : undefined;
        const tn = total ? Number(total) : ln !== undefined && rn !== undefined ? ln + rn : NaN;
        const ok5 = (n?: number, lo = 5, hi = 495) => n === undefined || (Number.isInteger(n) && n >= lo && n <= hi && n % 5 === 0);
        if (!/^\d{4}-\d{2}$/.test(month)) return setErr('受けた月を入れて');
        if (!ok5(ln) || !ok5(rn)) return setErr('L と R は 5〜495 の5点きざみ');
        if (!Number.isFinite(tn) || !ok5(tn, 10, 990)) return setErr('合計は 10〜990 の5点きざみ (L と R を入れれば合計は自動)');
        if (ln !== undefined && rn !== undefined && ln + rn !== tn) return setErr('L + R が合計と合わない');
        setErr(''); setReal(addReal({ month, total: tn, ...(ln !== undefined ? { l: ln } : {}), ...(rn !== undefined ? { r: rn } : {}) }, m)); setL(''); setR(''); setTotal('');
        syncLater(m, true);
    };
    const last = real[real.length - 1];
    const field: React.CSSProperties = { width: '100%', padding: '9px 10px', borderRadius: 9, border: '1px solid rgba(255,246,200,.25)', background: 'rgba(255,255,255,.05)', color: INK, fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' };
    return (
        <>
            <section data-real style={card}>
                <div style={kick}>本物の TOEIC の点</div>
                <p style={{ ...body, marginTop: 4 }}>受けたことがあれば入れてほしい。この予想と並べて、どれくらいずれるかを測る。予想を本物にする、いちばん大事な材料になる。</p>
                {last && (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginTop: 8, fontSize: 12, color: SUB }}>
                        <span>{last.month.replace('-', '年')}月</span>
                        <span>本物 <b style={{ fontFamily: serif, fontSize: 20, color: INK }}>{last.total}</b>{last.l !== undefined && <> (L{last.l} R{last.r})</>}</span>
                        {last.est !== undefined && <span>入れた時の予想 <b style={{ fontFamily: serif, fontSize: 16, color: GOLD }}>{last.est}</b> <b style={{ color: Math.abs(last.est - last.total) <= 50 ? GREEN : RED }}>{sign(last.est - last.total)}</b></span>}
                        <button onClick={() => setReal(removeReal(last.month))} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: DIM, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>消す</button>
                    </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr 1fr', gap: 6, marginTop: 10 }}>
                    <label style={{ fontSize: 10, color: DIM }}>受けた月<input data-real-month type="month" value={month} onChange={e => setMonth(e.target.value)} style={field} /></label>
                    <label style={{ fontSize: 10, color: DIM }}>L<input data-real-l inputMode="numeric" value={l} onChange={e => setL(e.target.value.replace(/\D/g, ''))} placeholder="350" style={field} /></label>
                    <label style={{ fontSize: 10, color: DIM }}>R<input data-real-r inputMode="numeric" value={r} onChange={e => setR(e.target.value.replace(/\D/g, ''))} placeholder="300" style={field} /></label>
                    <label style={{ fontSize: 10, color: DIM }}>合計<input data-real-total inputMode="numeric" value={total || (l && r ? String(Number(l) + Number(r)) : '')} onChange={e => setTotal(e.target.value.replace(/\D/g, ''))} placeholder="650" style={field} /></label>
                </div>
                {err && <div style={{ fontSize: 11.5, color: RED, marginTop: 6 }}>{err}</div>}
                <button data-real-save onClick={save} style={{ ...btnGold, display: 'block', width: '100%', border: 'none', marginTop: 10, cursor: 'pointer', fontFamily: 'inherit' }}>この点を入れる</button>
                <p style={{ fontSize: 10.5, color: DIM, marginTop: 6, lineHeight: 1.7 }}>L と R が分からなければ合計だけでいい。公開テストでも IP テストでもいい。</p>
            </section>

            <section data-accuracy style={card}>
                <div style={kick}>この予想は、どれくらい当たるか</div>
                {!acc ? <p style={body}>読みこみ中</p>
                    : acc.withReal >= 50 && acc.mae !== null
                        ? <p style={body}>本物の点を入れた {acc.withReal}人で、予想と本物の差は平均 <b style={{ color: GOLD }}>{acc.mae}点</b>。50点以内に入ったのは {acc.within50}%。{acc.bias !== null && acc.bias !== 0 && <>予想は平均で {Math.abs(acc.bias)}点 {acc.bias > 0 ? '高め' : '低め'}に出ている。</>}</p>
                        : <p style={body}>まだ測れていない。本物の点を入れてくれた人は <b style={{ color: GOLD }}>{acc.withReal}人</b> (50人そろったら、ずれを数えてここに出す)。{acc.withReal > 0 && acc.mae !== null && <>いまのところの差は平均 {acc.mae}点。</>}</p>}
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, fontSize: 11.5, color: SUB, cursor: 'pointer' }}>
                    <input data-share type="checkbox" checked={share} onChange={e => { setShare(e.target.checked); setSharing(e.target.checked); }} />
                    答えを名前なしで送って、予想を本物にするのに使う
                </label>
                <p style={{ fontSize: 10.5, color: DIM, marginTop: 4, lineHeight: 1.7 }}>送るのは、言葉と問題ごとの 当てた数・外した数、いまの予想、入れた本物の点だけ。名前・メールは送らない。外すと、この端末からは何も送らない。</p>
            </section>
        </>
    );
}
