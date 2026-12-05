'use client';

import { useEffect, useState } from 'react';

/**
 * 最初の3戦で、どこで人が離れたかを見る画面。
 *   /word-duel/play/stats?k=<LIFE_ADMIN_TOKEN>
 * 数字は /duel-count から取る(段ごとの人数。1つの端末は1つの段を1回だけ送る)。
 */
const STEPS: [string, string][] = [
    ['mvp_open', 'リンクを開いた'],
    ['mvp_start', '「たたかう」を押した'],
    ['mvp_b1_win', '1戦目に勝った'],
    ['mvp_b2_start', '2戦目を始めた'],
    ['mvp_b2_win', '2戦目に勝った'],
    ['mvp_b3_start', '3戦目を始めた'],
    ['mvp_b3_help', '助っ人が来た'],
    ['mvp_b3_win', '3戦目に勝った'],
    ['mvp_more', '自分から「次の1戦」を押した'],
    ['mvp_b4_win', '4戦目に勝った'],
    ['mvp_more2', 'もう1回「次の1戦」を押した'],
];
const SIDE: [string, string][] = [['mvp_full', '本編へ進んだ'], ['mvp_share', '友だちに送るを押した']];
type Data = { ok: boolean; all?: Record<string, number>; days?: Record<string, Record<string, number>> };
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '-');

export default function PlayStats() {
    const [d, setD] = useState<Data | null>(null);
    const [day, setDay] = useState('all');
    useEffect(() => {
        const k = new URLSearchParams(window.location.search).get('k') || '';
        fetch(`/duel-count?k=${encodeURIComponent(k)}`, { cache: 'no-store' }).then(r => r.json()).then(setD).catch(() => setD({ ok: false }));
    }, []);
    if (!d) return <main style={{ padding: 24 }}>読み込み中</main>;
    if (!d.ok) return <main style={{ padding: 24 }}>見られません。アドレスの終わりに ?k= と合言葉を付けて開いてください。</main>;
    const days = Object.keys(d.days || {}).filter(x => Object.keys(d.days![x]).some(s => s.startsWith('mvp_'))).sort().reverse();
    const src = day === 'all' ? d.all || {} : d.days?.[day] || {};
    const n = (s: string) => src[s] || 0;
    const open = n('mvp_open');
    const th: React.CSSProperties = { textAlign: 'left', padding: '8px 10px', borderBottom: '2px solid #d6d3d1', fontSize: 13, color: '#57534e' };
    const td: React.CSSProperties = { padding: '9px 10px', borderBottom: '1px solid #e7e5e4', fontSize: 15 };
    const num: React.CSSProperties = { ...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums' };
    return (
        <main style={{ maxWidth: 760, margin: '0 auto', padding: '28px 16px 60px', color: '#1c1917', background: '#fff', minHeight: '100vh', fontFamily: '"Hiragino Sans", "Yu Gothic", system-ui, sans-serif' }}>
            <h1 style={{ fontSize: 22, margin: 0 }}>WORD DUEL 最初の3戦: どこで離れたか</h1>
            <p style={{ fontSize: 13, color: '#57534e', lineHeight: 1.7 }}>1つの端末が1つの段を送るのは1回だけ。手元の確認と、アドレスに ?me を付けて開いたときは数えない。</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0' }}>
                {['all', ...days].map(x => <button key={x} onClick={() => setDay(x)} style={{ border: '1px solid #a8a29e', background: day === x ? '#1c1917' : '#fff', color: day === x ? '#fff' : '#1c1917', borderRadius: 999, padding: '5px 12px', fontSize: 13, cursor: 'pointer' }}>{x === 'all' ? '全部' : x.slice(5)}</button>)}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={th}>段</th><th style={{ ...th, textAlign: 'right' }}>人数</th><th style={{ ...th, textAlign: 'right' }}>開いた人のうち</th><th style={{ ...th, textAlign: 'right' }}>前の段から</th><th style={th} /></tr></thead>
                <tbody>
                    {STEPS.map(([s, label], i) => {
                        const v = n(s), prev = i ? n(STEPS[i - 1][0]) : v;
                        const drop = i && prev ? 1 - v / prev : 0;
                        return (
                            <tr key={s}>
                                <td style={td}>{label}</td><td style={num}>{v}</td><td style={num}>{pct(v, open)}</td>
                                <td style={{ ...num, color: drop >= 0.3 ? '#b91c1c' : undefined, fontWeight: drop >= 0.3 ? 800 : 400 }}>{i ? pct(v, prev) : '-'}</td>
                                <td style={{ ...td, width: 150 }}><div style={{ height: 10, borderRadius: 5, background: '#D4AF37', width: `${open ? Math.max(1, (v / open) * 100) : 0}%` }} /></td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <p style={{ fontSize: 12, color: '#78716c' }}>赤い字 = 前の段から3割以上が離れた所。</p>

            <h2 style={{ fontSize: 17, marginTop: 30 }}>1戦にかかった時間と、はずした数(勝った人の平均)</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={th} /><th style={{ ...th, textAlign: 'right' }}>平均の秒</th><th style={{ ...th, textAlign: 'right' }}>はずした数の平均</th></tr></thead>
                <tbody>
                    {[1, 2, 3].map(b => { const w = n(`mvp_b${b}_win`); return <tr key={b}><td style={td}>{b}戦目</td><td style={num}>{w ? Math.round(n(`mvp_sec_b${b}`) / w) : '-'}</td><td style={num}>{w ? (n(`mvp_miss_b${b}`) / w).toFixed(1) : '-'}</td></tr>; })}
                </tbody>
            </table>

            <h2 style={{ fontSize: 17, marginTop: 30 }}>そのほか</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>{SIDE.map(([s, label]) => <tr key={s}><td style={td}>{label}</td><td style={num}>{n(s)}</td><td style={num}>{pct(n(s), open)}</td></tr>)}</tbody>
            </table>
        </main>
    );
}
