'use client';
/**
 * 用語の表(開発室 導線 > 言葉づかいの統一 の席、2026-12-09)。
 * 表の中身は src/data/duel-terms.ts、出てくる回数は scripts/duel-terms-count.mjs が数えた src/data/duel-terms-count.json。
 * 別のAI(GPT-5.5)の意見は scripts/duel-terms-review.mjs が src/data/duel-terms-review.json に置く。下書きは書きかえず、意見を横に並べるだけ。
 * 本人が押す判断は /duel-studio に w:<用語> で残る(ok = 採用 / ng = やめる)。ひとことは w:<用語>.note。
 * 画面の言葉の置き換えはここではしない。採用になった行を Quest.tsx を持つ人がまとめて直す。
 */
import { useState } from 'react';
import { TERMS } from '@/data/duel-terms';
import COUNT from '@/data/duel-terms-count.json';
import REVIEW from '@/data/duel-terms-review.json';
import { GOLD, INK, LINE, SUB, useStore } from '../Shell';

const C = COUNT as unknown as { made: string; files: string[]; counts: Record<string, Record<string, number>> };
type Rev = { id: string; verdict: 'ok' | 'alt' | 'keep'; word?: string; why: string; answer?: string };
const R = REVIEW as unknown as { made: string; model: string; rows: Rev[] };
const REV = Object.fromEntries(R.rows.map(x => [x.id, x]));
const VERDICT = { ok: ['案のままでよい', '#047857', '#ECFDF5'], alt: ['別の言葉がよい', '#92400E', '#FFFBEB'], keep: ['いまの言葉のほうがよい', '#1D4ED8', '#EFF6FF'] } as const;
const total = (w: string) => Object.values(C.counts[w.replace('○○', '')] || {}).reduce((a, b) => a + b, 0);
const where = (w: string) => Object.entries(C.counts[w.replace('○○', '')] || {}).map(([f, n]) => `${f} ${n}`).join('、');

export default function Page() {
    const { data, put, ready } = useStore();
    const [copied, setCopied] = useState(false);
    const v = (id: string) => data[`w:${id}`] || '';
    const agree = R.rows.filter(x => x.verdict === 'ok').length;
    const ok = TERMS.filter(t => v(t.id) === 'ok').length, ng = TERMS.filter(t => v(t.id) === 'ng').length;

    const copy = async () => {
        const L = ['# WORD DUEL 用語の表(開発室 /word-duel/admin/words)', ''];
        for (const t of TERMS) {
            const st = v(t.id) === 'ok' ? '採用' : v(t.id) === 'ng' ? 'やめる' : '未定';
            const r = REV[t.id];
            L.push(`- [${st}] ${t.what}: 使う「${t.use.join('・')}」${t.avoid.length ? ` / 使わない「${t.avoid.join('・')}」` : ''}${r ? ` / 別のAI: ${VERDICT[r.verdict]?.[0] || r.verdict}${r.word ? `「${r.word}」` : ''}` : ''}${data[`w:${t.id}.note`] ? ` / 本人: ${data[`w:${t.id}.note`]}` : ''}`);
        }
        try { await navigator.clipboard.writeText(L.join('\n')); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { /* 写せない端末では何もしない */ }
    };
    const word = (w: string, kind: 'use' | 'avoid') => {
        const n = total(w);
        return (
            <span key={w} title={where(w) || '旅の中には出ていない'} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4, border: `1px solid ${kind === 'use' ? '#A7F3D0' : '#FECACA'}`, background: kind === 'use' ? '#ECFDF5' : '#FEF2F2', color: kind === 'use' ? '#065F46' : '#991B1B', borderRadius: 8, padding: '3px 8px', fontSize: 14.5, fontWeight: 800, textDecoration: kind === 'avoid' ? 'line-through' : 'none' }}>
                {w}<span style={{ fontSize: 11, fontWeight: 700, color: SUB, textDecoration: 'none' }}>{n}回</span>
            </span>
        );
    };

    return (
        <div style={{ maxWidth: 980, display: 'grid', gap: 14 }}>
            <header style={{ background: '#fff', border: `1px solid ${LINE}`, borderLeft: '6px solid #0EA5E9', borderRadius: 16, padding: '16px 18px' }}>
                <div style={{ fontSize: 12, color: SUB, fontWeight: 800, letterSpacing: 1 }}>導線 ・ 言葉づかいの統一</div>
                <h1 style={{ fontSize: 24, fontWeight: 900, margin: '2px 0 8px' }}>用語の表</h1>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.75, color: '#44403c' }}>
                    同じ意味で呼び名がゆれている言葉と、説明なしで出る言葉を、1つにそろえる表。<b style={{ color: '#065F46' }}>緑</b>が使う言葉、<b style={{ color: '#991B1B' }}>赤</b>が使わない言葉。横の数は、いま旅に出ている回数。行ごとに 採用・やめる を押す。採用になった行から画面の言葉を直す。
                </p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10, fontSize: 12.5, color: SUB }}>
                    <span>行 <b style={{ color: INK }}>{TERMS.length}</b></span>
                    <span>採用 <b style={{ color: '#047857' }}>{ok}</b></span>
                    <span>やめる <b style={{ color: '#B91C1C' }}>{ng}</b></span>
                    <span>未定 <b style={{ color: INK }}>{TERMS.length - ok - ng}</b></span>
                    <span>別のAIが案のままでよいとした行 <b style={{ color: INK }}>{agree}</b> / {R.rows.length}</span>
                </div>
                <p style={{ margin: '8px 0 0', fontSize: 11.5, color: '#a8a29e', lineHeight: 1.6 }}>
                    下書きは {R.made} に別のAI({R.model})へ通した。意見は各行の青・緑・黄の枠。数えた日 {C.made}、数えた所: {C.files.join('・')}(コメントは除く。画面に出ない文字列も数に入る、だいたいの数)。数え直すときは node scripts/duel-terms-count.mjs
                </p>
            </header>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={copy} style={{ border: `1px solid ${LINE}`, background: '#fff', color: INK, borderRadius: 10, padding: '6px 12px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', minHeight: 32 }}>{copied ? '写した' : '表を文で写す'}</button>
            </div>

            {TERMS.map(t => {
                const st = v(t.id);
                return (
                    <section key={t.id} data-term={t.id} style={{ background: st === 'ok' ? '#F7FDF9' : '#fff', border: `1px solid ${st === 'ok' ? '#A7F3D0' : st === 'ng' ? '#FECACA' : LINE}`, borderRadius: 16, padding: '14px 16px', display: 'grid', gap: 8 }}>
                        <div style={{ fontSize: 13, color: SUB, fontWeight: 700 }}>{t.what}</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                            {t.use.map(w => word(w, 'use'))}
                            {t.avoid.length > 0 && <span style={{ color: '#a8a29e', fontSize: 13, margin: '0 2px' }}>←</span>}
                            {t.avoid.map(w => word(w, 'avoid'))}
                        </div>
                        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: '#44403c' }}>{t.why}</p>
                        {REV[t.id] && (() => { const r = REV[t.id], [vl, vc, vb] = VERDICT[r.verdict] || VERDICT.ok; return (
                            <div style={{ fontSize: 13, lineHeight: 1.7, color: '#44403c', background: vb, border: `1px solid ${LINE}`, borderRadius: 10, padding: '6px 10px' }}>
                                <b style={{ color: vc }}>別のAI: {vl}{r.word ? `「${r.word}」` : ''}</b> {r.why}{r.answer && <><br /><b style={{ color: vc }}>問いへの答え</b> {r.answer}</>}
                            </div>); })()}
                        {t.ask && <p style={{ margin: 0, fontSize: 13, lineHeight: 1.7, color: '#92400E', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '6px 10px' }}><b>決めてほしい</b> {t.ask}</p>}
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                            {([['ok', '採用', '#047857', '#ECFDF5'], ['ng', 'やめる', '#B91C1C', '#FEE2E2']] as const).map(([k, l, c, bg]) => <button key={k} onClick={() => put(`w:${t.id}`, st === k ? '' : k)} style={{ border: `1px solid ${st === k ? c : LINE}`, background: st === k ? bg : '#fff', color: st === k ? c : '#a8a29e', borderRadius: 99, padding: '4px 14px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', minHeight: 32 }}>{l}</button>)}
                            <input key={ready ? 'r' : 'l'} defaultValue={data[`w:${t.id}.note`] || ''} onBlur={e => put(`w:${t.id}.note`, e.target.value.trim())} placeholder="ひとこと(別の言葉がいい、など)。枠の外を押すと保存" style={{ flex: 1, minWidth: 180, border: `1px solid ${LINE}`, borderRadius: 10, padding: '6px 10px', fontSize: 13.5, fontFamily: 'inherit', background: '#FAFAF9', color: INK }} />
                        </div>
                    </section>
                );
            })}
            <p style={{ fontSize: 12, color: GOLD, fontWeight: 700, margin: 0 }}>行を足すときは src/data/duel-terms.ts の末尾に。</p>
        </div>
    );
}
