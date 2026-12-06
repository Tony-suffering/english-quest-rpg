'use client';

import { useEffect, useState } from 'react';

/**
 * WORD DUEL を一か所で見る(作者用)。入口はばらばらでも、ここを開けば全部わかる。
 *   /word-duel/admin?k=<LIFE_ADMIN_TOKEN>
 * 数字は /duel-count(段ごとの人数。1つの端末は1つの段を1回だけ送る。名前やメールは受け取らない)。
 * 遊んだ記録そのものは各端末の中だけにあり、ここからは見えない。
 */
type Data = { ok: boolean; all?: Record<string, number>; days?: Record<string, Record<string, number>> };
type Row = [string, string];
const DOORS: { name: string; href: string; who: string; what: string }[] = [
    { name: '最初の3戦', href: '/word-duel/play', who: 'note や X から来た、通りすがりの人', what: '1回押せば対戦。3戦でつかむ。終わると本編(町)へ' },
    { name: '旅(モンスター)', href: '/word-duel/quest', who: '集めたい・進みたい人', what: '相棒 → 判定 → 野原・ジム・バッジ・王城の大試験。戦いは本編のカード対戦。Part 1〜7 が旅の中に' },
    { name: '本編(町)', href: '/english/duel', who: '腰を据えてやる人', what: '990枚・殿堂(糸)・塔・物語・友だち対戦。旅への扉もある' },
    { name: '公式サイト', href: '/word-duel/official', who: '名前で調べて来た人', what: '世界観とお知らせ。お知らせは duel-news.ts に1行' },
];
const PLAY: Row[] = [['mvp_open', 'リンクを開いた'], ['mvp_start', '「たたかう」を押した'], ['mvp_b1_win', '1戦目に勝った'], ['mvp_b2_win', '2戦目に勝った'], ['mvp_b3_win', '3戦目に勝った'], ['mvp_more', '自分から次の1戦'], ['mvp_full', '本編へ進んだ']];
const QUEST: Row[] = [['q_open', '旅を開いた'], ['q_pick', '相棒を選んだ'], ['q_judge', '判定の1戦を終えた'], ['q_field', '野原に出た'], ['q_fight', '野生に挑んだ'], ['q_catch', '1体封じた'], ['q_catch5', '仲間が6体に'], ['q_fight_gym', 'ジムに挑んだ'], ['q_badge500', '森のバッジ'], ['q_badge600', '港町のバッジ'], ['q_badge700', '時計塔のバッジ'], ['q_badge800', '雪の峠のバッジ'], ['q_badge900', '王城のバッジ'], ['q_win_boss', '団長に勝った']];
const QSIDE: Row[] = [['q_how', 'あそびかたを開いた'], ['q_words', 'ことば帳を開いた'], ['q_movie', '主題歌の映像'], ['q_share', '封じた子を見せた'], ['q_town', '町へ行った']];
const MAIN: Row[] = [['open', '本編を開いた'], ['opening_done', '幕開けを見終えた'], ['tutor_done', '練習を終えた'], ['sort_done', '仕分けを終えた'], ['begin', '対戦を始めた'], ['match_start', '対戦が始まった'], ['day2', '別の日にも来た'], ['district_clear', '地区を1つ終えた']];
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '-');

export default function Admin() {
    const [d, setD] = useState<Data | null>(null);
    const [k, setK] = useState('');
    const [day, setDay] = useState('all');
    useEffect(() => {
        const key = new URLSearchParams(window.location.search).get('k') || '';
        setK(key);
        fetch(`/duel-count?k=${encodeURIComponent(key)}`, { cache: 'no-store' }).then(r => r.json()).then(setD).catch(() => setD({ ok: false }));
    }, []);
    const box: React.CSSProperties = { background: '#fff', border: '1px solid #e7e5e4', borderRadius: 14, padding: '14px 16px', marginBottom: 16 };
    const h2: React.CSSProperties = { fontSize: 16, margin: '0 0 10px', color: '#1c1917' };
    const kq = k ? `?k=${encodeURIComponent(k)}` : '';
    const src = !d?.ok ? {} : day === 'all' ? d.all || {} : d.days?.[day] || {};
    const n = (s: string) => src[s] || 0;
    const days = d?.ok ? Object.keys(d.days || {}).sort().reverse() : [];
    const funnel = (rows: Row[]) => {
        const top = n(rows[0][0]);
        return (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <tbody>
                    {rows.map(([s, t], i) => (
                        <tr key={s} style={{ borderTop: '1px solid #f5f5f4' }}>
                            <td style={{ padding: '6px 4px', color: '#44403c' }}>{t}</td>
                            <td style={{ padding: '6px 4px', textAlign: 'right', fontWeight: 800 }}>{n(s)}</td>
                            <td style={{ padding: '6px 4px', textAlign: 'right', color: '#78716c', width: 60 }}>{i ? pct(n(s), top) : ''}</td>
                            <td style={{ padding: '6px 4px', width: '38%' }}><div style={{ height: 8, borderRadius: 99, background: '#f5f5f4', overflow: 'hidden' }}><div style={{ width: top ? `${Math.min(100, (n(s) / top) * 100)}%` : 0, height: '100%', background: '#D4AF37' }} /></div></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    };
    return (
        <main style={{ background: '#fafaf9', minHeight: '100vh', padding: '20px 14px 40px', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', color: '#292524' }}>
            <div style={{ maxWidth: 760, margin: '0 auto' }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 3, color: '#B8941E' }}>WORD DUEL ・ ADMIN</div>
                <h1 style={{ fontSize: 24, margin: '4px 0 4px' }}>全部をここで見る</h1>
                <p style={{ fontSize: 12.5, color: '#78716c', margin: '0 0 16px' }}>入口は4つ。戦いは全部、本編のカード対戦。覚えた語の記録は1つで、本編が正(旅はデッキを上書きしない)。</p>

                <section style={box}>
                    <h2 style={h2}>入口</h2>
                    {DOORS.map(x => (
                        <div key={x.href} style={{ padding: '8px 0', borderTop: '1px solid #f5f5f4' }}>
                            <a href={x.href} target="_blank" rel="noopener" style={{ fontWeight: 800, color: '#1c1917' }}>{x.name}</a> <span style={{ fontSize: 11.5, color: '#a8a29e' }}>{x.href}</span>
                            <div style={{ fontSize: 12.5, color: '#57534e' }}>{x.who} ・ {x.what}</div>
                        </div>
                    ))}
                </section>

                <section style={box}>
                    <h2 style={h2}>開発者用</h2>
                    <div style={{ display: 'grid', gap: 6, fontSize: 13.5 }}>
                        <a href={`/word-duel/quest/dex${kq}`} target="_blank" rel="noopener">図鑑ぜんぶ(151体、封じていなくても見える)</a>
                        <a href={`/word-duel/play/stats${kq}`} target="_blank" rel="noopener">最初の3戦の細かい数字(段ごと・日ごと)</a>
                        <a href="/word-duel/quest?me" target="_blank" rel="noopener">旅を数えずに遊ぶ(?me)</a>
                        <a href="/word-duel/quest?me&shiny" target="_blank" rel="noopener">旅: 野原の1体を必ず色違いに(?shiny)</a>
                        <a href="/word-duel/quest?me&reset" target="_blank" rel="noopener">旅を最初からやり直す(この端末の旅の記録を消す)</a>
                        <a href="/word-duel/play?me" target="_blank" rel="noopener">最初の3戦を数えずに遊ぶ(?me)</a>
                    </div>
                </section>

                {!d && <p>読み込み中</p>}
                {d && !d.ok && <p style={box}>数字は見られません。アドレスの終わりに ?k= と合言葉を付けて開いてください。上の入口と道具はそのまま使えます。</p>}
                {d?.ok && <>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                        {['all', ...days.slice(0, 14)].map(x => <button key={x} onClick={() => setDay(x)} style={{ padding: '4px 10px', borderRadius: 99, border: `1px solid ${x === day ? '#D4AF37' : '#e7e5e4'}`, background: x === day ? '#FEF3C7' : '#fff', fontSize: 12, cursor: 'pointer' }}>{x === 'all' ? 'ぜんぶ' : x.slice(5)}</button>)}
                    </div>
                    <section style={box}><h2 style={h2}>最初の3戦</h2>{funnel(PLAY)}</section>
                    <section style={box}><h2 style={h2}>旅</h2>{funnel(QUEST)}<div style={{ marginTop: 10 }}>{funnel(QSIDE.map(([s, t]) => [s, t] as Row))}</div></section>
                    <section style={box}><h2 style={h2}>本編(町)</h2>{funnel(MAIN)}</section>
                </>}
            </div>
        </main>
    );
}
