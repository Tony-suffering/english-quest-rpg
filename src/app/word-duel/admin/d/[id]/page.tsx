'use client';
/**
 * 1部門のページ。取りまとめ役の方針、最初の一手、10席。席ごとに 担当範囲・現状(事実)・課題。
 * 本人ができること: 課題の状態と優先度を変える、席に指示を書く、課題を足す、部門へのメモを書く、部門の内容をまとめて写す(AI に貼る用)。
 */
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { DEPTS, STATUS, STATUS_ORDER, type Pri, type Status, type Task } from '../../studio';
import { GOLD, INK, LINE, SUB, rowsOf, useStore, countOf, type Row } from '../../Shell';
import { CHECKS } from '../../checks';

const PRI: Record<Pri, { c: string; bg: string }> = { A: { c: '#B91C1C', bg: '#FEE2E2' }, B: { c: '#92400E', bg: '#FEF3C7' }, C: { c: '#57534e', bg: '#F5F5F4' } };
const ta: React.CSSProperties = { width: '100%', boxSizing: 'border-box', border: `1px solid ${LINE}`, borderRadius: 10, padding: '8px 10px', fontSize: 14, lineHeight: 1.65, fontFamily: 'inherit', color: INK, background: '#FAFAF9', resize: 'vertical' };

export default function Page() {
    const id = String(useParams<{ id: string }>()?.id || '');
    const dept = DEPTS.find(x => x.id === id);
    const { data, put, ready } = useStore();
    const [show, setShow] = useState<'all' | 'A' | 'check' | 'open'>('all');
    const [draft, setDraft] = useState<Record<string, string>>({});
    const [copied, setCopied] = useState(false);
    if (!dept) return <p style={{ color: SUB }}>この部門は見つかりません。</p>;
    const c = countOf(dept, data);

    const setRow = (seatId: string, r: Row, patch: Partial<Task>) => {
        if (!r.added) { if (patch.s) put(`s:${r.id}`, patch.s); if (patch.p) put(`p:${r.id}`, patch.p); return; }
        let more: Task[] = [];
        try { more = JSON.parse(data[`a:${seatId}`] || '[]') as Task[]; } catch { /* 壊れていたら空から */ }
        more[r.i] = { ...more[r.i], ...patch };
        put(`a:${seatId}`, JSON.stringify(more));
    };
    const addTask = (seatId: string) => {
        const t = (draft[seatId] || '').trim(); if (!t) return;
        let more: Task[] = [];
        try { more = JSON.parse(data[`a:${seatId}`] || '[]') as Task[]; } catch { /* 壊れていたら空から */ }
        put(`a:${seatId}`, JSON.stringify([...more, { t, p: 'A', s: 'todo' }]));
        setDraft(d => ({ ...d, [seatId]: '' }));
    };
    const dropTask = (seatId: string, r: Row) => {
        let more: Task[] = [];
        try { more = JSON.parse(data[`a:${seatId}`] || '[]') as Task[]; } catch { /* 壊れていたら空から */ }
        more.splice(r.i, 1); put(`a:${seatId}`, more.length ? JSON.stringify(more) : '');
    };
    const copy = async () => {
        const L: string[] = [`# ${dept.name}`, `部門へのメモ: ${data[`m:${dept.id}`] || '(なし)'}`, ''];
        for (const s of dept.seats) {
            L.push(`## ${s.id} ${s.role}`); if (data[`n:${s.id}`]) L.push(`指示: ${data[`n:${s.id}`]}`);
            for (const r of rowsOf(s, data)) L.push(`- [${STATUS[r.s].name}][${r.p}] ${r.id} ${r.t}${r.added ? '(本人が足した)' : ''}`);
            L.push('');
        }
        try { await navigator.clipboard.writeText(L.join('\n')); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { /* 写せない端末では何もしない */ }
    };
    const pass = (r: Row) => show === 'all' || (show === 'A' && r.p === 'A' && r.s !== 'done') || (show === 'check' && r.s === 'check') || (show === 'open' && r.s !== 'done' && r.s !== 'hold');
    const tab = (k: typeof show, t: string) => <button key={k} onClick={() => setShow(k)} style={{ border: `1px solid ${show === k ? GOLD : LINE}`, background: show === k ? '#FEF9E7' : '#fff', color: INK, borderRadius: 99, padding: '5px 12px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{t}</button>;

    return (
        <div style={{ maxWidth: 980, display: 'grid', gap: 14 }}>
            <header style={{ background: '#fff', border: `1px solid ${LINE}`, borderLeft: `6px solid ${dept.color}`, borderRadius: 16, padding: '16px 18px' }}>
                <div style={{ fontSize: 12, color: SUB, fontWeight: 800, letterSpacing: 1 }}>{dept.lead}</div>
                <h1 style={{ fontSize: 24, fontWeight: 900, margin: '2px 0 8px' }}>{dept.name}</h1>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.75, fontWeight: 700 }}>{dept.mission}</p>
                <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.7, color: '#44403c' }}><b style={{ color: GOLD }}>最初の一手</b> {dept.first}</p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10, fontSize: 12.5, color: SUB }}>
                    <span>課題 <b style={{ color: INK }}>{c.all}</b></span><span>優先度A・未完了 <b style={{ color: '#B91C1C' }}>{c.a}</b></span><span>確認待ち <b style={{ color: '#A16207' }}>{c.check}</b></span><span>作業中 <b style={{ color: '#1D4ED8' }}>{c.doing}</b></span><span>保留 <b>{c.hold}</b></span><span>完了 <b style={{ color: '#047857' }}>{c.done}</b></span>
                </div>
                {data[`o:${dept.id}`] && <div style={{ marginTop: 12, background: '#FFFDF5', border: '1px solid #E9D58A', borderRadius: 10, padding: '8px 10px' }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: GOLD, marginBottom: 4 }}>統括(Claude)から、この部門への指示</div>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.75, whiteSpace: 'pre-wrap', color: INK }}>{data[`o:${dept.id}`]}</p>
                </div>}
                <div style={{ marginTop: 12, background: '#FAFAF9', border: `1px solid ${LINE}`, borderRadius: 10, padding: '8px 10px' }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: dept.color, marginBottom: 4 }}>{dept.lead}からの報告</div>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.75, whiteSpace: 'pre-wrap', color: data[`r:${dept.id}`] ? INK : '#a8a29e' }}>{data[`r:${dept.id}`] || 'まだ報告はありません。この部門はまだ動かしていません。'}</p>
                </div>
                <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: GOLD, marginBottom: 4 }}>総合ディレクターから、この部門へ</div>
                    <textarea key={ready ? 'r' : 'l'} defaultValue={data[`m:${dept.id}`] || ''} onBlur={e => put(`m:${dept.id}`, e.target.value.trim())} placeholder="この部門に言いたいこと。書いて、枠の外を押すと保存される" style={{ ...ta, minHeight: 64 }} />
                </div>
            </header>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {tab('all', '全部')}{tab('open', '残っているもの')}{tab('A', '優先度Aだけ')}{tab('check', '確認待ちだけ')}
                <button onClick={copy} style={{ marginLeft: 'auto', border: `1px solid ${LINE}`, background: '#fff', color: INK, borderRadius: 10, padding: '6px 12px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{copied ? '写した' : 'この部門を文で写す'}</button>
            </div>

            {dept.seats.map((s, si) => {
                const rows = rowsOf(s, data), vis = rows.filter(pass);
                if (show !== 'all' && !vis.length) return null;
                return (
                    <section key={s.id} data-seat={s.id} style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '14px 16px', boxShadow: '0 4px 14px rgba(28,25,23,.04)' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 12, fontWeight: 900, color: '#fff', background: dept.color, borderRadius: 6, padding: '2px 7px' }}>{si + 1}</span>
                            <h2 style={{ fontSize: 17, fontWeight: 900, margin: 0 }}>{s.role}</h2>
                            <span style={{ fontSize: 13, color: SUB }}>{s.scope}</span>
                        </div>
                        <p style={{ margin: '8px 0 10px', fontSize: 13.5, lineHeight: 1.7, color: '#44403c', background: '#FAFAF9', border: `1px solid ${LINE}`, borderRadius: 10, padding: '8px 10px' }}><b style={{ color: INK }}>現状</b> {s.now}</p>
                        <div style={{ display: 'grid', gap: 6 }}>
                            {vis.map(r => (
                                <div key={r.id} data-task={r.id} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: 10, alignItems: 'start', padding: '8px 10px', borderRadius: 10, border: `1px solid ${r.s === 'check' ? '#E9D58A' : LINE}`, background: r.s === 'done' ? '#F7FDF9' : r.s === 'check' ? '#FFFDF5' : '#fff' }}>
                                    <button onClick={() => setRow(s.id, r, { p: r.p === 'A' ? 'B' : r.p === 'B' ? 'C' : 'A' })} title="押すと優先度が変わる" style={{ border: 0, borderRadius: 6, width: 26, height: 24, fontSize: 12.5, fontWeight: 900, cursor: 'pointer', color: PRI[r.p].c, background: PRI[r.p].bg, fontFamily: 'inherit' }}>{r.p}</button>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontSize: 14.5, lineHeight: 1.6, fontWeight: 600, color: r.s === 'done' ? SUB : INK, textDecoration: r.s === 'done' ? 'line-through' : 'none' }}>{r.t}{r.added && <span style={{ marginLeft: 6, fontSize: 11, color: GOLD, fontWeight: 800 }}>本人が足した</span>}</div>
                                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6, alignItems: 'center' }}>
                                            {STATUS_ORDER.map(k => { const on = r.s === k; return <button key={k} onClick={() => setRow(s.id, r, { s: k as Status })} style={{ border: `1px solid ${on ? STATUS[k].c : LINE}`, background: on ? STATUS[k].bg : '#fff', color: on ? STATUS[k].c : '#a8a29e', borderRadius: 99, padding: '2px 9px', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{STATUS[k].name}</button>; })}
                                            <span style={{ fontSize: 11, color: '#a8a29e', marginLeft: 4 }}>{r.id}</span>
                                            {r.added && <button onClick={() => dropTask(s.id, r)} style={{ border: 0, background: 'transparent', color: '#B91C1C', fontSize: 11.5, cursor: 'pointer', fontFamily: 'inherit' }}>消す</button>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                            <input value={draft[s.id] || ''} onChange={e => setDraft(d => ({ ...d, [s.id]: e.target.value }))} onKeyDown={e => { if (e.key === 'Enter') addTask(s.id); }} placeholder="この席に課題を足す" style={{ flex: 1, minWidth: 0, border: `1px solid ${LINE}`, borderRadius: 10, padding: '7px 10px', fontSize: 14, fontFamily: 'inherit', background: '#FAFAF9', color: INK }} />
                            <button onClick={() => addTask(s.id)} style={{ border: `1px solid ${GOLD}`, background: '#FEF9E7', color: INK, borderRadius: 10, padding: '6px 14px', fontSize: 13, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>足す</button>
                        </div>
                        {(CHECKS[s.id] || []).length > 0 && (() => { const ck = CHECKS[s.id]; const st = (i: number) => data[`k:${s.id}:${i}`] || ''; const ok = ck.filter((_, i) => st(i) === 'ok').length, ng = ck.filter((_, i) => st(i) === 'ng').length; return (
                            <details data-checks={s.id} style={{ marginTop: 10, border: `1px solid ${LINE}`, borderRadius: 10, padding: '6px 10px', background: '#FCFCFB' }}>
                                <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 800, color: INK, padding: '4px 0' }}>王道の確認 {ck.length}項目 <span style={{ color: '#047857' }}>通った {ok}</span> ・ <span style={{ color: '#B91C1C' }}>だめ {ng}</span> ・ <span style={{ color: SUB }}>未 {ck.length - ok - ng}</span></summary>
                                <div style={{ display: 'grid', gap: 5, marginTop: 6 }}>
                                    {ck.map((x, i) => { const v = st(i); return (
                                        <div key={i} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr) auto', gap: 8, alignItems: 'start', fontSize: 13, lineHeight: 1.55, padding: '5px 0', borderTop: i ? `1px dashed ${LINE}` : 0 }}>
                                            <span style={{ fontSize: 11.5, fontWeight: 900, color: PRI[x.p].c, background: PRI[x.p].bg, borderRadius: 5, padding: '1px 6px' }}>{x.p}</span>
                                            <div><div style={{ fontWeight: 600, color: v === 'ok' ? SUB : INK }}>{x.t}</div><div style={{ fontSize: 11.5, color: SUB }}>確かめ方: {x.how}</div></div>
                                            <div style={{ display: 'flex', gap: 4 }}>{([['ok', '通った', '#047857', '#ECFDF5'], ['ng', 'だめ', '#B91C1C', '#FEE2E2']] as const).map(([k, t, c, bg]) => <button key={k} onClick={() => put(`k:${s.id}:${i}`, v === k ? '' : k)} style={{ border: `1px solid ${v === k ? c : LINE}`, background: v === k ? bg : '#fff', color: v === k ? c : '#a8a29e', borderRadius: 99, padding: '2px 8px', fontSize: 11.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>{t}</button>)}</div>
                                        </div>); })}
                                </div>
                            </details>); })()}
                        <div style={{ marginTop: 8 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: GOLD, marginBottom: 4 }}>この席への指示</div>
                            <textarea key={ready ? 'r' : 'l'} defaultValue={data[`n:${s.id}`] || ''} onBlur={e => put(`n:${s.id}`, e.target.value.trim())} placeholder="だめな所、こうしてほしい、を書く。枠の外を押すと保存される" style={{ ...ta, minHeight: 48 }} />
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
