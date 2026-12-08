'use client';
/** 全体の表。部門ごとの進み、本人の確認待ち、判断待ち(保留)、本人が指示を書いた席、本人が足した課題を1枚で見る */
import Link from 'next/link';
import { DEPTS, STATUS } from '../studio';
import { GOLD, INK, LINE, SUB, countOf, rowsOf, useStore } from '../Shell';

const card: React.CSSProperties = { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '14px 16px', boxShadow: '0 4px 14px rgba(28,25,23,.04)' };
const h2: React.CSSProperties = { fontSize: 12, letterSpacing: 2, color: GOLD, fontWeight: 800, margin: '0 0 8px' };

export default function Page() {
    const { data } = useStore();
    const all = DEPTS.flatMap(x => x.seats.flatMap(s => rowsOf(s, data).map(r => ({ dept: x, seat: s, r }))));
    const list = (rows: typeof all, empty: string) => rows.length ? (
        <div style={{ display: 'grid', gap: 6 }}>
            {rows.map(({ dept, seat, r }) => (
                <Link key={r.id} href={`/word-duel/admin/d/${dept.id}`} style={{ display: 'grid', gridTemplateColumns: '8px minmax(0, 1fr)', gap: 10, padding: '7px 10px', borderRadius: 10, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK }}>
                    <span style={{ borderRadius: 4, background: dept.color }} />
                    <div style={{ minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>{r.t}</div><div style={{ fontSize: 11.5, color: SUB }}>{dept.name} ・ {seat.role} ・ 優先度{r.p} ・ {r.id}</div></div>
                </Link>
            ))}
        </div>
    ) : <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>{empty}</p>;
    const notes = DEPTS.flatMap(x => x.seats.filter(s => data[`n:${s.id}`]).map(s => ({ dept: x, seat: s, n: data[`n:${s.id}`] })));
    const memos = DEPTS.filter(x => data[`m:${x.id}`]);

    return (
        <div style={{ maxWidth: 980, display: 'grid', gap: 14 }}>
            <header>
                <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, fontWeight: 800 }}>BOARD</div>
                <h1 style={{ fontSize: 26, fontWeight: 900, margin: '2px 0 0', letterSpacing: 1 }}>全体の表</h1>
            </header>
            <section style={card}>
                <div style={h2}>部門ごとの進み</div>
                <div style={{ display: 'grid', gap: 8 }}>
                    {DEPTS.map(x => { const c = countOf(x, data), pc = (n: number) => `${(n / Math.max(1, c.all)) * 100}%`; return (
                        <Link key={x.id} href={`/word-duel/admin/d/${x.id}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 190px) minmax(0, 1fr) auto', gap: 12, alignItems: 'center', textDecoration: 'none', color: INK }}>
                            <b style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 99, background: x.color }} />{x.name}</b>
                            <div style={{ height: 12, borderRadius: 99, background: '#F5F5F4', overflow: 'hidden', display: 'flex' }}>
                                <span style={{ width: pc(c.done), background: '#34D399' }} /><span style={{ width: pc(c.check), background: '#FBBF24' }} /><span style={{ width: pc(c.doing), background: '#60A5FA' }} /><span style={{ width: pc(c.hold), background: '#D6D3D1' }} />
                            </div>
                            <span style={{ fontSize: 12, color: SUB, whiteSpace: 'nowrap' }}>A {c.a} ・ 確認 {c.check} ・ {c.done}/{c.all}</span>
                        </Link>
                    ); })}
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10, fontSize: 11.5, color: SUB }}>
                    {(['done', 'check', 'doing', 'hold'] as const).map(k => <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: { done: '#34D399', check: '#FBBF24', doing: '#60A5FA', hold: '#D6D3D1' }[k] }} />{STATUS[k].name}</span>)}
                </div>
            </section>
            <section style={{ ...card, borderLeft: `6px solid ${GOLD}` }}>
                <div style={h2}>統括(Claude)からの報告</div>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.8, whiteSpace: 'pre-wrap', color: data['r:chief'] ? INK : '#a8a29e' }}>{data['r:chief'] || 'まだ報告はありません。'}</p>
                <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
                    {DEPTS.map(x => <Link key={x.id} href={`/word-duel/admin/d/${x.id}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 190px) minmax(0, 1fr)', gap: 12, fontSize: 13.5, lineHeight: 1.65, textDecoration: 'none', color: INK }}><b style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 99, background: x.color, flex: 'none' }} />{x.name}</b><span style={{ whiteSpace: 'pre-wrap', color: data[`r:${x.id}`] ? '#44403c' : '#a8a29e' }}>{data[`o:${x.id}`] && <span style={{ display: 'block', color: GOLD, fontWeight: 700 }}>指示: {data[`o:${x.id}`].split('\n')[0]}</span>}{data[`r:${x.id}`] ? data[`r:${x.id}`].split('\n')[0] : 'まだ動かしていない'}</span></Link>)}
                </div>
            </section>
            <section style={{ ...card, borderColor: '#E9D58A', background: '#FFFDF5' }}>
                <div style={h2}>本人の確認待ち(見て・聞いて、良ければ完了、だめなら指示)</div>
                {list(all.filter(x => x.r.s === 'check'), '確認待ちはありません。')}
            </section>
            <section style={card}>
                <div style={h2}>作業中</div>
                {list(all.filter(x => x.r.s === 'doing'), '作業中の課題はありません。')}
            </section>
            <section style={card}>
                <div style={h2}>保留(本人の判断・お金・耳が要る)</div>
                {list(all.filter(x => x.r.s === 'hold'), '保留はありません。')}
            </section>
            <section style={card}>
                <div style={h2}>本人が書いた指示</div>
                {notes.length || memos.length ? (
                    <div style={{ display: 'grid', gap: 6 }}>
                        {memos.map(x => <Link key={x.id} href={`/word-duel/admin/d/${x.id}`} style={{ padding: '7px 10px', borderRadius: 10, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK, fontSize: 14, lineHeight: 1.6 }}><b>{x.name} へ</b> {data[`m:${x.id}`]}</Link>)}
                        {notes.map(x => <Link key={x.seat.id} href={`/word-duel/admin/d/${x.dept.id}`} style={{ padding: '7px 10px', borderRadius: 10, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK, fontSize: 14, lineHeight: 1.6 }}><b>{x.dept.name} ・ {x.seat.role} へ</b> {x.n}</Link>)}
                    </div>
                ) : <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>まだありません。部門のページで、席ごとに書けます。</p>}
            </section>
            <section style={card}>
                <div style={h2}>本人が足した課題</div>
                {list(all.filter(x => x.r.added), 'まだありません。')}
            </section>
        </div>
    );
}
