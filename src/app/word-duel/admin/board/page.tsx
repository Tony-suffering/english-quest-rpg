'use client';
/**
 * 全体の表。2026-12-11 に、本人が大事なところだけ確認できる並びに作り直した(中身は1つも消していない)。
 *   1. 見てほしいもの(desk.ts の LOOKS): 開く → よい / 直して。とにおラボと本人のサイトを同じ列に
 *   2. 決めてほしいこと(desk.ts の ASKS と、台帳の保留)
 *   3. 確認待ちの課題: 部門ごとにたたんで、その場で 完了 / 差し戻し
 *   4. 報告・進み・作業中・本人の指示・足した課題(前からあるもの。たたんである)
 */
import Link from 'next/link';
import { useState } from 'react';
import { DEPTS, STATUS } from '../studio';
import { HOLES } from '../now';
import { ASKS, DESK_DATE, LOOKS, SITE, type Site } from '../desk';
import { GOLD, INK, LINE, SUB, countOf, rowsOf, useStore } from '../Shell';

const card: React.CSSProperties = { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '14px 16px', boxShadow: '0 4px 14px rgba(28,25,23,.04)' };
const h2: React.CSSProperties = { fontSize: 12, letterSpacing: 2, color: GOLD, fontWeight: 800, margin: '0 0 8px' };
const btn = (on: boolean, c: string, bg: string): React.CSSProperties => ({ padding: '7px 14px', borderRadius: 99, border: `1.5px solid ${on ? c : LINE}`, background: on ? bg : '#fff', color: on ? c : '#57534e', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' });
const sum: React.CSSProperties = { cursor: 'pointer', fontSize: 13.5, fontWeight: 800, color: INK, padding: '2px 0' };

/** 一言を書く欄。打っている間は手元に持ち、離れたときに保存する */
function Note({ k, ph }: { k: string; ph: string }) {
    const { data, put } = useStore();
    const [v, setV] = useState<string | null>(null);
    return <textarea data-bd-note={k} value={v ?? data[k] ?? ''} onChange={e => setV(e.target.value)} onBlur={() => { if (v !== null && v !== (data[k] ?? '')) put(k, v.trim()); }} placeholder={ph} rows={2} style={{ width: '100%', boxSizing: 'border-box', marginTop: 8, padding: '8px 10px', borderRadius: 10, border: `1px solid ${LINE}`, fontSize: 13.5, lineHeight: 1.6, fontFamily: 'inherit', color: INK, resize: 'vertical' }} />;
}
const Tag = ({ site }: { site: Site }) => <span style={{ flex: 'none', padding: '1px 9px', borderRadius: 99, fontSize: 11, fontWeight: 800, color: '#fff', background: SITE[site].color }}>{SITE[site].name}</span>;

export default function Page() {
    const { data, put, ready } = useStore();
    const [site, setSite] = useState<Site | 'all'>('all');
    const all = DEPTS.flatMap(x => x.seats.flatMap(s => rowsOf(s, data).map(r => ({ dept: x, seat: s, r }))));
    const pick = <T extends { site: Site }>(xs: T[]) => xs.filter(x => site === 'all' || x.site === site);
    const looks = pick(LOOKS), asks = pick(ASKS);
    const todoLooks = looks.filter(x => !data[`v:${x.id}`]), seenLooks = looks.filter(x => data[`v:${x.id}`]);
    const openAsks = asks.filter(x => !data[`v:${x.id}`]), doneAsks = asks.filter(x => data[`v:${x.id}`]);
    const checks = all.filter(x => x.r.s === 'check'), holds = all.filter(x => x.r.s === 'hold'), doing = all.filter(x => x.r.s === 'doing');
    const holesA = HOLES.filter(h => h.rank === 'A').length;
    const notes = DEPTS.flatMap(x => x.seats.filter(s => data[`n:${s.id}`]).map(s => ({ dept: x, seat: s, n: data[`n:${s.id}`] })));
    const memos = DEPTS.filter(x => data[`m:${x.id}`]);

    const list = (rows: typeof all, empty: string, act = false) => rows.length ? (
        <div style={{ display: 'grid', gap: 6 }}>
            {rows.map(({ dept, seat, r }) => (
                <div key={r.id} data-bd-task={r.id} style={{ display: 'grid', gridTemplateColumns: '8px minmax(0, 1fr) auto', gap: 10, alignItems: 'center', padding: '7px 10px', borderRadius: 10, border: `1px solid ${LINE}` }}>
                    <span style={{ alignSelf: 'stretch', borderRadius: 4, background: dept.color }} />
                    <Link href={`/word-duel/admin/d/${dept.id}`} style={{ minWidth: 0, textDecoration: 'none', color: INK }}><div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>{r.t}</div><div style={{ fontSize: 11.5, color: SUB }}>{dept.name} ・ {seat.role} ・ 優先度{r.p} ・ {r.id}</div></Link>
                    {act && !r.added && <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <button data-bd-done={r.id} onClick={() => put(`s:${r.id}`, 'done')} style={btn(false, '#047857', '#D1FAE5')}>完了</button>
                        <button data-bd-back={r.id} onClick={() => put(`s:${r.id}`, 'todo')} style={btn(false, '#B91C1C', '#FEE2E2')}>差し戻し</button>
                    </span>}
                </div>
            ))}
        </div>
    ) : <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>{empty}</p>;

    const look = (x: (typeof LOOKS)[number]) => { const v = data[`v:${x.id}`]; return (
        <div key={x.id} data-bd-look={x.id} data-v={v || ''} style={{ padding: '12px 14px', borderRadius: 14, border: `1px solid ${v === 'ng' ? '#FECACA' : v === 'ok' ? '#A7F3D0' : '#E9D58A'}`, background: v ? '#fff' : '#FFFDF5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><Tag site={x.site} /><span style={{ fontSize: 11.5, color: SUB, fontWeight: 700 }}>{x.date}</span></div>
            <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.5, marginTop: 4 }}>{x.title}</div>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7, color: '#44403c' }}>{x.see.map((s, i) => <li key={i}>{s}</li>)}</ul>
            {x.not && <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.6, color: '#9A3412', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, padding: '5px 9px' }}><b>まだ確かめていない: </b>{x.not}</div>}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
                <a data-bd-open={x.id} href={SITE[x.site].base + x.path} target="_blank" rel="noreferrer" style={{ padding: '8px 18px', borderRadius: 99, background: 'linear-gradient(180deg, #E5C04A, #B8941E)', color: '#fff', fontWeight: 900, fontSize: 13.5, textDecoration: 'none', letterSpacing: 1 }}>開く</a>
                <button data-bd-ok={x.id} onClick={() => put(`v:${x.id}`, v === 'ok' ? '' : 'ok')} style={btn(v === 'ok', '#047857', '#D1FAE5')}>よい</button>
                <button data-bd-ng={x.id} onClick={() => put(`v:${x.id}`, v === 'ng' ? '' : 'ng')} style={btn(v === 'ng', '#B91C1C', '#FEE2E2')}>直して</button>
                <span style={{ fontSize: 11.5, color: SUB, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{SITE[x.site].base.replace('https://', '') || 'toniolab.com'}{x.path}</span>
            </div>
            <Note k={`v:${x.id}.note`} ph="一言(どこをどう直すか。書かなくてもよい)" />
        </div>
    ); };
    const ask = (x: (typeof ASKS)[number]) => { const v = data[`v:${x.id}`]; return (
        <div key={x.id} data-bd-ask={x.id} data-v={v || ''} style={{ padding: '12px 14px', borderRadius: 14, border: `1px solid ${v ? LINE : '#BFDBFE'}`, background: v ? '#fff' : '#F5F9FF' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Tag site={x.site} /><span style={{ fontSize: 11.5, color: SUB, fontWeight: 700 }}>{x.date}</span></div>
            <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.5, marginTop: 4 }}>{x.q}</div>
            <div style={{ fontSize: 13, lineHeight: 1.65, color: '#57534e', marginTop: 2 }}>{x.why}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>{x.choices.map(c => <button key={c} data-bd-choice={c} onClick={() => put(`v:${x.id}`, v === c ? '' : c)} style={btn(v === c, '#1D4ED8', '#DBEAFE')}>{c}</button>)}</div>
            <Note k={`v:${x.id}.note`} ph="一言(書かなくてもよい)" />
        </div>
    ); };
    const num = (n: number, label: string, href: string, hot: boolean) => (
        <a href={href} style={{ ...card, padding: '10px 12px', textDecoration: 'none', color: INK, borderColor: hot && n ? '#E9D58A' : LINE, background: hot && n ? '#FFFDF5' : '#fff' }}>
            <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1.1, color: n ? INK : '#a8a29e' }}>{n}</div>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: SUB, marginTop: 2 }}>{label}</div>
        </a>
    );

    return (
        <div style={{ maxWidth: 980, display: 'grid', gap: 14 }}>
            <header style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 12, letterSpacing: 3, color: GOLD, fontWeight: 800 }}>BOARD ・ {DESK_DATE} 時点</div>
                    <h1 style={{ fontSize: 26, fontWeight: 900, margin: '2px 0 0', letterSpacing: 1 }}>全体の表</h1>
                    <div style={{ fontSize: 13, color: SUB, marginTop: 2 }}>上から順に見れば済む。細かい台帳は下にたたんである。</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                    {(['all', 'tonio', 'mine'] as const).map(k => <button key={k} data-bd-site={k} onClick={() => setSite(k)} style={btn(site === k, GOLD, '#FEF9E7')}>{k === 'all' ? '両方' : SITE[k].name}</button>)}
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
                {num(todoLooks.length, '見てほしいもの', '#looks', true)}
                {num(openAsks.length + holds.length, '決めてほしいこと', '#asks', true)}
                {num(checks.length, '確認待ちの課題', '#checks', false)}
                {num(holesA, '残っている穴(A)', '/word-duel/admin', false)}
            </div>

            <section id="looks" style={{ ...card, borderLeft: `6px solid ${GOLD}` }}>
                <div style={h2}>1 ・ 見てほしいもの(開いて、よい か 直して を押す)</div>
                {!ready ? <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>読み込み中</p> : todoLooks.length ? <div style={{ display: 'grid', gap: 10 }}>{todoLooks.map(look)}</div> : <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>いま見てほしいものはありません。</p>}
                {seenLooks.length > 0 && <details style={{ marginTop: 10 }}><summary style={sum}>もう見たもの {seenLooks.length}件(よい {seenLooks.filter(x => data[`v:${x.id}`] === 'ok').length} ・ 直して {seenLooks.filter(x => data[`v:${x.id}`] === 'ng').length})</summary><div style={{ display: 'grid', gap: 10, marginTop: 8 }}>{seenLooks.map(look)}</div></details>}
            </section>

            <section id="asks" style={{ ...card, borderLeft: '6px solid #60A5FA' }}>
                <div style={h2}>2 ・ 決めてほしいこと(本人にしか決められない)</div>
                {openAsks.length || holds.length ? <div style={{ display: 'grid', gap: 10 }}>{openAsks.map(ask)}{holds.length > 0 && <div><div style={{ fontSize: 12, fontWeight: 800, color: SUB, margin: '2px 0 6px' }}>台帳の保留(判断・お金・耳が要る)</div>{list(holds, '')}</div>}</div> : <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>いま決めてほしいことはありません。</p>}
                {doneAsks.length > 0 && <details style={{ marginTop: 10 }}><summary style={sum}>決めたこと {doneAsks.length}件</summary><div style={{ display: 'grid', gap: 10, marginTop: 8 }}>{doneAsks.map(ask)}</div></details>}
            </section>

            <section id="checks" style={card}>
                <div style={h2}>3 ・ 確認待ちの課題 {checks.length}件(部門ごと。その場で 完了 か 差し戻し)</div>
                {checks.length ? <div style={{ display: 'grid', gap: 6 }}>
                    {DEPTS.map(x => { const rows = checks.filter(c => c.dept.id === x.id); return rows.length ? (
                        <details key={x.id} data-bd-dept={x.id}>
                            <summary style={sum}><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: x.color, marginRight: 8 }} />{x.name} <span style={{ color: '#A16207' }}>{rows.length}件</span></summary>
                            <div style={{ margin: '8px 0 6px' }}>{list(rows, '', true)}</div>
                        </details>
                    ) : null; })}
                </div> : <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>確認待ちはありません。</p>}
            </section>

            <section style={{ ...card, display: 'grid', gap: 8 }}>
                <div style={{ ...h2, margin: 0 }}>4 ・ 細かいもの(前からある中身。開けば全部ある)</div>
                <details>
                    <summary style={sum}>統括(Claude)からの報告{data['r:chief'] ? `: ${data['r:chief'].split('\n')[0].slice(0, 60)}` : ''}</summary>
                    <p style={{ margin: '8px 0', fontSize: 14.5, lineHeight: 1.8, whiteSpace: 'pre-wrap', color: data['r:chief'] ? INK : '#a8a29e' }}>{data['r:chief'] || 'まだ報告はありません。'}</p>
                </details>
                <details>
                    <summary style={sum}>部門の報告(1行ずつ)</summary>
                    <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                        {DEPTS.map(x => <Link key={x.id} href={`/word-duel/admin/d/${x.id}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 190px) minmax(0, 1fr)', gap: 12, fontSize: 13.5, lineHeight: 1.65, textDecoration: 'none', color: INK }}><b style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 99, background: x.color, flex: 'none' }} />{x.name}</b><span style={{ whiteSpace: 'pre-wrap', color: data[`r:${x.id}`] ? '#44403c' : '#a8a29e' }}>{data[`o:${x.id}`] && <span style={{ display: 'block', color: GOLD, fontWeight: 700 }}>指示: {data[`o:${x.id}`].split('\n')[0]}</span>}{data[`r:${x.id}`] ? data[`r:${x.id}`].split('\n')[0] : 'まだ動かしていない'}</span></Link>)}
                    </div>
                </details>
                <details>
                    <summary style={sum}>部門ごとの進み</summary>
                    <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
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
                </details>
                <details>
                    <summary style={sum}>作業中 {doing.length}件</summary>
                    <div style={{ marginTop: 8 }}>{list(doing, '作業中の課題はありません。')}</div>
                </details>
                <details>
                    <summary style={sum}>本人が書いた指示 {notes.length + memos.length}件</summary>
                    <div style={{ marginTop: 8 }}>
                        {notes.length || memos.length ? (
                            <div style={{ display: 'grid', gap: 6 }}>
                                {memos.map(x => <Link key={x.id} href={`/word-duel/admin/d/${x.id}`} style={{ padding: '7px 10px', borderRadius: 10, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK, fontSize: 14, lineHeight: 1.6 }}><b>{x.name} へ</b> {data[`m:${x.id}`]}</Link>)}
                                {notes.map(x => <Link key={x.seat.id} href={`/word-duel/admin/d/${x.dept.id}`} style={{ padding: '7px 10px', borderRadius: 10, border: `1px solid ${LINE}`, textDecoration: 'none', color: INK, fontSize: 14, lineHeight: 1.6 }}><b>{x.dept.name} ・ {x.seat.role} へ</b> {x.n}</Link>)}
                            </div>
                        ) : <p style={{ margin: 0, fontSize: 13.5, color: SUB }}>まだありません。部門のページで、席ごとに書けます。</p>}
                    </div>
                </details>
                <details>
                    <summary style={sum}>本人が足した課題 {all.filter(x => x.r.added).length}件</summary>
                    <div style={{ marginTop: 8 }}>{list(all.filter(x => x.r.added), 'まだありません。')}</div>
                </details>
            </section>
        </div>
    );
}
