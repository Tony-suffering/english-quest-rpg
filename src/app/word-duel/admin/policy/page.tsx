'use client';
/** 開発室の最初のページ: 方針。なぜ分けるか、誰が何を決めるか、今どの段階か、最初の締切、決まり、調べた出どころ */
import Link from 'next/link';
import { DEPTS, POLICY } from '../studio';
import { GOLD, INK, LINE, SUB, countOf, useStore } from '../Shell';

const card: React.CSSProperties = { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '16px 18px', boxShadow: '0 4px 14px rgba(28,25,23,.04)' };
const h2: React.CSSProperties = { fontSize: 12, letterSpacing: 2, color: GOLD, fontWeight: 800, margin: '0 0 8px' };

export default function Page() {
    const { data, put, ready } = useStore();
    const total = DEPTS.reduce((a, x) => { const c = countOf(x, data); return { all: a.all + c.all, done: a.done + c.done, check: a.check + c.check, a: a.a + c.a }; }, { all: 0, done: 0, check: 0, a: 0 });
    return (
        <div style={{ maxWidth: 920, display: 'grid', gap: 14 }}>
            <header>
                <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, fontWeight: 800 }}>POLICY</div>
                <h1 style={{ fontSize: 26, fontWeight: 900, margin: '2px 0 6px', letterSpacing: 1 }}>方針</h1>
                <p style={{ margin: 0, color: '#44403c', lineHeight: 1.8, fontSize: 14.5 }}>{POLICY.why}</p>
            </header>

            <section style={{ ...card, borderColor: '#E9D58A', background: '#FFFDF5' }}>
                <div style={h2}>最初の締切</div>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 800, lineHeight: 1.7 }}>{POLICY.target}</p>
                <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 12, fontSize: 13, color: SUB }}>
                    <span>課題 <b style={{ color: INK, fontSize: 18 }}>{total.all}</b></span>
                    <span>締切に要る(優先度A・未完了) <b style={{ color: INK, fontSize: 18 }}>{total.a}</b></span>
                    <span>本人の確認待ち <b style={{ color: '#A16207', fontSize: 18 }}>{total.check}</b></span>
                    <span>完了 <b style={{ color: '#047857', fontSize: 18 }}>{total.done}</b></span>
                </div>
            </section>

            <section style={{ ...card, borderLeft: `6px solid ${GOLD}` }}>
                <div style={h2}>統括(Claude)からの報告</div>
                <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.8, whiteSpace: 'pre-wrap', color: data['r:chief'] ? INK : '#a8a29e' }}>{data['r:chief'] || 'まだ報告はありません。'}</p>
            </section>

            <section style={card}>
                <div style={h2}>総合ディレクターの方針(ここに書く)</div>
                <textarea key={ready ? 'r' : 'l'} defaultValue={data['m:director'] || ''} onBlur={e => put('m:director', e.target.value.trim())} placeholder="このゲームをどうしたいか。全部門が読む。書いて、枠の外を押すと保存される"
                    style={{ width: '100%', minHeight: 110, boxSizing: 'border-box', border: `1px solid ${LINE}`, borderRadius: 12, padding: '10px 12px', fontSize: 14.5, lineHeight: 1.7, fontFamily: 'inherit', color: INK, background: '#FAFAF9', resize: 'vertical' }} />
            </section>

            <section style={card}>
                <div style={h2}>誰が何をするか</div>
                <div style={{ display: 'grid', gap: 10 }}>
                    {POLICY.roles.map(([a, b]) => <div key={a} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 220px) minmax(0, 1fr)', gap: 12, fontSize: 14, lineHeight: 1.7 }}><b>{a}</b><span style={{ color: '#44403c' }}>{b}</span></div>)}
                </div>
                <p style={{ margin: '12px 0 0', fontSize: 13, color: SUB, lineHeight: 1.7 }}>席の中身はすべて AI(Claude)。人が100人いるわけではない。分ける目的は、課題を持ち場ごとに洗い出して、順番と責任を決めること。</p>
            </section>

            <section style={card}>
                <div style={h2}>工程(いまどこか)</div>
                <div style={{ display: 'grid', gap: 8 }}>
                    {POLICY.phases.map(([a, b, c], i) => {
                        const now = c.startsWith('いまここ');
                        return (
                            <div key={a} style={{ display: 'grid', gridTemplateColumns: '26px minmax(0, 1fr)', gap: 10, padding: '10px 12px', borderRadius: 12, border: `1px solid ${now ? '#E9D58A' : LINE}`, background: now ? '#FFFDF5' : '#fff' }}>
                                <span style={{ width: 24, height: 24, borderRadius: 99, background: now ? GOLD : '#E7E5E4', color: now ? '#fff' : SUB, display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 900 }}>{i + 1}</span>
                                <div><b style={{ fontSize: 14.5 }}>{a}</b><span style={{ marginLeft: 10, fontSize: 12.5, fontWeight: 800, color: now ? '#A16207' : SUB }}>{c}</span><div style={{ fontSize: 13.5, color: '#44403c', lineHeight: 1.7, marginTop: 2 }}>{b}</div></div>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section style={card}>
                <div style={h2}>回し方(1巡)</div>
                <div style={{ display: 'grid', gap: 8 }}>
                    {POLICY.loop.map(([a, b], i) => <div key={a} style={{ display: 'grid', gridTemplateColumns: '26px minmax(0, 150px) minmax(0, 1fr)', gap: 10, fontSize: 14, lineHeight: 1.7 }}><b style={{ color: GOLD }}>{i + 1}</b><b>{a}</b><span style={{ color: '#44403c' }}>{b}</span></div>)}
                </div>
            </section>

            <section style={card}>
                <div style={h2}>決まり</div>
                <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, fontSize: 14, lineHeight: 1.7, color: '#292524' }}>{POLICY.rules.map(r => <li key={r}>{r}</li>)}</ol>
            </section>

            <section style={card}>
                <div style={h2}>10部門と、最初の一手</div>
                <div style={{ display: 'grid', gap: 8 }}>
                    {DEPTS.map(x => { const c = countOf(x, data); return (
                        <Link key={x.id} href={`/word-duel/admin/d/${x.id}`} style={{ display: 'grid', gridTemplateColumns: '10px minmax(0, 1fr) auto', gap: 12, alignItems: 'center', padding: '10px 12px', borderRadius: 12, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK, background: '#fff' }}>
                            <span style={{ width: 10, height: 36, borderRadius: 4, background: x.color }} />
                            <div style={{ minWidth: 0 }}><b style={{ fontSize: 14.5 }}>{x.name}</b><div style={{ fontSize: 13, color: '#44403c', lineHeight: 1.6 }}>{x.first}</div></div>
                            <span style={{ fontSize: 12, color: SUB, whiteSpace: 'nowrap' }}>A {c.a} ・ 確認 {c.check} ・ {c.done}/{c.all}</span>
                        </Link>
                    ); })}
                </div>
            </section>

            <section style={card}>
                <div style={h2}>調べた出どころ</div>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4, fontSize: 13, lineHeight: 1.7 }}>
                    {POLICY.sources.map(([a, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer" style={{ color: '#1D4ED8' }}>{a}</a></li>)}
                </ul>
            </section>
        </div>
    );
}
