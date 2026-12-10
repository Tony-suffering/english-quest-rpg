'use client';
/** 開発室の最初のページ: 現在地。何がどこにあるか、最近なにが入ったか、なにが残っているか を1枚で見る。中身は now.ts */
import Link from 'next/link';
import { DEPTS } from './studio';
import { DECIDED, DESIGN, HOLES, LANDED, NOW_DATE, PLACES, type Place } from './now';
import { GOLD, INK, LINE, SUB, countOf, useStore } from './Shell';

const card: React.CSSProperties = { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '16px 18px', boxShadow: '0 4px 14px rgba(28,25,23,.04)' };
const h2: React.CSSProperties = { fontSize: 12, letterSpacing: 2, color: GOLD, fontWeight: 800, margin: '0 0 10px' };
const STATE: Record<Place['state'], { t: string; c: string; bg: string }> = {
    live: { t: '表から入れる', c: '#047857', bg: '#ECFDF5' },
    side: { t: '奥にある', c: '#A16207', bg: '#FEFCE8' },
    proto: { t: '試作', c: '#B91C1C', bg: '#FEF2F2' },
    dev: { t: '開発者用', c: '#57534e', bg: '#F5F5F4' },
};
const RANK: Record<string, { c: string; bg: string }> = { A: { c: '#B91C1C', bg: '#FEF2F2' }, B: { c: '#A16207', bg: '#FEFCE8' }, C: { c: '#57534e', bg: '#F5F5F4' } };
const chip = (t: string, c: string, bg: string): React.ReactNode => <span style={{ flex: 'none', fontSize: 11.5, fontWeight: 800, color: c, background: bg, borderRadius: 99, padding: '2px 9px', whiteSpace: 'nowrap' }}>{t}</span>;

export default function Page() {
    const { data } = useStore();
    const total = DEPTS.reduce((a, x) => { const c = countOf(x, data); return { all: a.all + c.all, done: a.done + c.done, check: a.check + c.check }; }, { all: 0, done: 0, check: 0 });
    const holesA = HOLES.filter(x => x.rank === 'A').length;
    const places = PLACES.reduce((a, g) => a + g.rows.length, 0);
    return (
        <div style={{ maxWidth: 980, display: 'grid', gap: 14 }}>
            <header>
                <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, fontWeight: 800 }}>NOW ・ {NOW_DATE}</div>
                <h1 style={{ fontSize: 26, fontWeight: 900, margin: '2px 0 6px', letterSpacing: 1 }}>現在地</h1>
                <p style={{ margin: 0, color: '#44403c', lineHeight: 1.8, fontSize: 14.5 }}>何がどこにあって、最近なにが入り、なにが残っているか。毎日見るのはこの1枚。</p>
            </header>

            <section style={{ ...card, borderColor: '#E9D58A', background: '#FFFDF5' }}>
                <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', fontSize: 13, color: SUB }}>
                    <span>ページ <b style={{ color: INK, fontSize: 20 }}>{places}</b></span>
                    <span>残っている穴 <b style={{ color: INK, fontSize: 20 }}>{HOLES.length}</b></span>
                    <span>うち A <b style={{ color: '#B91C1C', fontSize: 20 }}>{holesA}</b></span>
                    <span>確認待ち <b style={{ color: '#A16207', fontSize: 20 }}>{total.check}</b></span>
                    <span>完了 <b style={{ color: '#047857', fontSize: 20 }}>{total.done}</b> / {total.all}</span>
                </div>
                <ul style={{ margin: '12px 0 0', paddingLeft: 18, display: 'grid', gap: 4, fontSize: 14, lineHeight: 1.7, color: '#292524' }}>{DECIDED.map(x => <li key={x}>{x}</li>)}</ul>
            </section>

            <section style={{ ...card, borderLeft: `6px solid ${GOLD}` }}>
                <div style={h2}>根本の設計(12/10 決めた) ・ ローグライク x RPG ・ 手本は Hades</div>
                <div style={{ display: 'grid', gap: 8 }}>
                    {DESIGN.map(x => (
                        <div key={x.head} data-design style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 190px) minmax(0, 1fr)', gap: 12, fontSize: 14, lineHeight: 1.7 }}>
                            <b>{x.head}</b><span style={{ color: '#292524' }}>{x.body}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section style={card}>
                <div style={h2}>残っている穴(A から作る)</div>
                <div style={{ display: 'grid', gap: 6 }}>
                    {(['A', 'B', 'C'] as const).flatMap(r => HOLES.filter(x => x.rank === r)).map(x => (
                        <div key={x.where + x.what} data-hole={x.rank} style={{ display: 'grid', gridTemplateColumns: '28px minmax(0, 130px) minmax(0, 1fr)', gap: 10, alignItems: 'baseline', padding: '8px 10px', borderRadius: 10, border: `1px solid ${LINE}`, fontSize: 14, lineHeight: 1.65 }}>
                            <b style={{ color: RANK[x.rank].c, background: RANK[x.rank].bg, borderRadius: 6, textAlign: 'center', fontSize: 12.5, padding: '1px 0' }}>{x.rank}</b>
                            <b style={{ fontSize: 13.5 }}>{x.where}</b>
                            <span style={{ color: '#292524' }}>{x.what}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section style={card}>
                <div style={h2}>遊びと入口の地図</div>
                <div style={{ display: 'grid', gap: 16 }}>
                    {PLACES.map(g => (
                        <div key={g.group}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 6 }}><b style={{ fontSize: 15.5 }}>{g.group}</b><span style={{ fontSize: 12.5, color: SUB }}>{g.lead}</span></div>
                            <div style={{ display: 'grid', gap: 6 }}>
                                {g.rows.map(p => (
                                    <div key={p.path} data-place={p.path} style={{ padding: '9px 12px', borderRadius: 12, border: `1px solid ${LINE}`, background: p.state === 'live' ? '#fff' : '#FAFAF9' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                            <b style={{ fontSize: 14.5 }}>{p.name}</b>
                                            {p.path.includes('…') ? <code style={{ fontSize: 12.5, color: SUB }}>{p.path}</code> : <a href={p.path} target="_blank" rel="noreferrer" style={{ fontSize: 12.5, color: '#1D4ED8', fontFamily: 'ui-monospace, Menlo, monospace' }}>{p.path}</a>}
                                            <span style={{ flex: 1 }} />
                                            {p.note && chip(p.note, '#B91C1C', '#FEF2F2')}
                                            {chip(STATE[p.state].t, STATE[p.state].c, STATE[p.state].bg)}
                                        </div>
                                        <div style={{ marginTop: 3, fontSize: 13.5, lineHeight: 1.65, color: '#292524' }}>{p.what}</div>
                                        <div style={{ marginTop: 1, fontSize: 12.5, color: SUB }}>入口: {p.from}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section style={card}>
                <div style={h2}>この2日で本番に入ったもの(12/9 〜 12/10)</div>
                <div style={{ display: 'grid', gap: 12 }}>
                    {LANDED.map(g => (
                        <div key={g.where}>
                            <b style={{ fontSize: 14.5 }}>{g.where}</b>
                            <ul style={{ margin: '4px 0 0', paddingLeft: 18, display: 'grid', gap: 2, fontSize: 13.5, lineHeight: 1.7, color: '#292524' }}>{g.items.map(x => <li key={x}>{x}</li>)}</ul>
                        </div>
                    ))}
                </div>
            </section>

            <section style={card}>
                <div style={h2}>奥の台帳</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 13.5 }}>
                    {[['/word-duel/admin/board', `全体の表(確認待ち ${total.check})`], ['/word-duel/admin/policy', '方針と決まり'], ...DEPTS.map(x => [`/word-duel/admin/d/${x.id}`, x.name])].map(([h, t]) => (
                        <Link key={h} href={h} style={{ padding: '6px 12px', borderRadius: 99, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK, background: '#fff', fontWeight: 700 }}>{t}</Link>
                    ))}
                </div>
            </section>
        </div>
    );
}
