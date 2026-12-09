'use client';
/**
 * 単語の検査(開発室 絵と音と言葉 > 日本語の質・英語の質、2026-12-09)。
 * 1) 訳と例文: scripts/duel-words-review.mjs が別のAI(GPT-5.5)に点数帯1つぶんを見せた結果と、統括が1件ずつ決めた「直した・残した」
 * 2) 選択肢のかぶり: scripts/duel-word-clash.mjs が作った src/data/duel-word-clash.json。同じ問題に並ぶと両方が正解に読める組
 * かぶりの表を旅の問題で使うのは Quest.tsx(本体の担当)。このページに、足す2行を書いておく。
 */
import { useEffect, useState } from 'react';
import CLASH from '@/data/duel-word-clash.json';
import R500 from '@/data/duel-words-review-500.json';
import R600 from '@/data/duel-words-review-600.json';
import R700 from '@/data/duel-words-review-700.json';
import R800 from '@/data/duel-words-review-800.json';
import R900 from '@/data/duel-words-review-900.json';
import { INK, LINE, SUB } from '../Shell';

type Card = { id: string; word: string; ja: string; band: number; line: string; lineJa: string };
type W = { i: string; w: string; j: string; b: number; l: string; lj: string };
type Row = { id: string; kind: string; now: string; fix: string; why: string; decision: 'fixed' | 'kept'; note: string };
type Rev = { made: string; model: string; band: number; n: number; rows: Row[]; pairs: { a: string; b: string; why: string }[] };
const REVIEWS: Rev[] = [R500, R600, R700, R800, R900] as unknown as Rev[];
const CL = CLASH as unknown as Record<string, string[]>;
const KIND: Record<string, string> = { ja_wrong: '訳がちがう', ja_missing: 'よく出る意味が無い', ja_stiff: '訳がかたい', line_unnatural: '例文が不自然', lineja_mismatch: '例文の訳がずれている' };
const BANDS = [500, 600, 700, 800, 900];
const pairsOf = (BY: Record<string, Card>, b: number) => {
    const seen = new Set<string>(), out: [Card, Card][] = [];
    for (const [a, xs] of Object.entries(CL)) for (const x of xs) { const k = [a, x].sort().join(); if (seen.has(k) || BY[a]?.band !== b) continue; seen.add(k); if (BY[a] && BY[x]) out.push([BY[a], BY[x]]); }
    return out;
};
const card: React.CSSProperties = { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '14px 16px' };

export default function Page() {
    /** 旅と同じ軽い表(990語)を開いたときに読む。元データ(2万5千行)はページに入れない */
    const [BY, setBY] = useState<Record<string, Card>>({});
    useEffect(() => {
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: W[] }) => setBY(Object.fromEntries(d.words.map(x => [x.i, { id: x.i, word: x.w, ja: x.j, band: x.b, line: x.l, lineJa: x.lj }]))))
            .catch(() => { /* 読めなければ語の名前が出ないだけ */ });
    }, []);
    const total = BANDS.reduce((a, b) => a + pairsOf(BY, b).length, 0);
    return (
        <div style={{ maxWidth: 980, display: 'grid', gap: 14 }}>
            <header style={{ ...card, borderLeft: '6px solid #BE123C' }}>
                <div style={{ fontSize: 12, color: SUB, fontWeight: 800, letterSpacing: 1 }}>絵と音と言葉 ・ 日本語の質と英語の質</div>
                <h1 style={{ fontSize: 24, fontWeight: 900, margin: '2px 0 8px' }}>単語の検査</h1>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.75, color: '#44403c' }}>
                    990語の訳と例文を点数帯ごとに別のAIに見せて、まちがい・不自然な所を1件ずつ直すか決めた。もう1つは、問題の4択に「両方が正解に読める2語」が並ばないための、かぶりの表。
                </p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10, fontSize: 12.5, color: SUB }}>
                    {REVIEWS.map(r => <span key={r.band}>{r.band}点 {r.n}語を見た: 直した <b style={{ color: '#047857' }}>{r.rows.filter(x => x.decision === 'fixed').length}</b> ・ 残した <b style={{ color: INK }}>{r.rows.filter(x => x.decision === 'kept').length}</b></span>)}
                    <span>まだ見ていない帯 <b style={{ color: INK }}>{BANDS.filter(b => !REVIEWS.some(r => r.band === b)).join('・') || 'なし'}</b></span>
                    <span>かぶりの組 <b style={{ color: '#B91C1C' }}>{total}</b></span>
                </div>
            </header>

            {REVIEWS.map(r => (
                <section key={r.band} style={card}>
                    <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 4px' }}>{r.band}点の訳と例文</h2>
                    <p style={{ margin: '0 0 10px', fontSize: 12.5, color: SUB }}>{r.made} に {r.model} が {r.n}語を見て、{r.rows.length}件を挙げた。好みの言い換えは出させていない。</p>
                    <div style={{ display: 'grid', gap: 8 }}>
                        {r.rows.map((x, i) => { const c = BY[x.id]; const fixed = x.decision === 'fixed'; return (
                            <div key={i} data-review={x.id} style={{ border: `1px solid ${fixed ? '#A7F3D0' : LINE}`, background: fixed ? '#F7FDF9' : '#FAFAF9', borderRadius: 12, padding: '10px 12px', display: 'grid', gap: 4 }}>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                                    <b style={{ fontSize: 15, fontFamily: 'Georgia, serif' }}>{c?.word || x.id}</b>
                                    <span style={{ fontSize: 12, color: SUB }}>{KIND[x.kind] || x.kind}</span>
                                    <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 900, color: fixed ? '#047857' : '#57534e' }}>{fixed ? '直した' : '残した'}</span>
                                </div>
                                <div style={{ fontSize: 13, lineHeight: 1.65 }}><span style={{ color: SUB }}>前</span> {x.now}</div>
                                {fixed && <div style={{ fontSize: 13, lineHeight: 1.65 }}><span style={{ color: '#047857' }}>今</span> {x.kind === 'line_unnatural' ? c?.line : x.kind === 'lineja_mismatch' ? c?.lineJa : c?.ja}</div>}
                                <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#44403c' }}>AI: {x.why}<br />統括: {x.note}</div>
                            </div>); })}
                    </div>
                </section>
            ))}

            <section style={card}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 4px' }}>選択肢のかぶり</h2>
                <p style={{ margin: '0 0 8px', fontSize: 13, lineHeight: 1.7, color: '#44403c' }}>
                    いまの問題は、外れを「同じ点数帯・ちがう訳の語」から選ぶ。訳の文字がちがっても、意味が同じなら両方が正解に見える(例: 「請求書」と出て invoice と bill が並ぶ)。
                    下の組は、機械(訳の言葉が重なる組)と別のAI(5帯すべて)で拾った。外れの候補は1帯に190語以上あるので、多めに外しても問題は作れる。
                </p>
                <div style={{ fontSize: 13, lineHeight: 1.7, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '8px 10px', marginBottom: 10 }}>
                    <b style={{ color: '#92400E' }}>旅で使うには(Quest.tsx の担当へ)</b> 外れを選ぶ2か所(戦いの問題と試験の問題、<code>const pool = words.filter(y =&gt; y.b === x.b …</code>)に <code>&amp;&amp; !CLASH[x.i]?.includes(y.i)</code> を足し、<code>import CLASH from &apos;@/data/duel-word-clash.json&apos;</code>(型は Record&lt;string, string[]&gt;)。まだ入れていない。
                </div>
                {BANDS.map(b => { const ps = pairsOf(BY, b); return (
                    <details key={b} style={{ borderTop: `1px solid ${LINE}`, padding: '6px 0' }}>
                        <summary style={{ cursor: 'pointer', fontSize: 14, fontWeight: 800, padding: '4px 0' }}>{b}点 {ps.length}組</summary>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 4, marginTop: 4 }}>
                            {ps.map(([a, x]) => <div key={a.id + x.id} style={{ fontSize: 12.5, lineHeight: 1.55, padding: '4px 8px', background: '#FAFAF9', borderRadius: 8 }}><b>{a.word}</b> {a.ja} <span style={{ color: SUB }}>/</span> <b>{x.word}</b> {x.ja}</div>)}
                        </div>
                    </details>); })}
            </section>
            <p style={{ margin: 0, fontSize: 11.5, color: '#a8a29e', lineHeight: 1.6 }}>見直すときは node scripts/duel-words-review.mjs --band 500 → node scripts/duel-word-clash.mjs。直した語は node scripts/monster-dex/words-pack.mjs で旅の表(public/quest/words.json)も作り直す。英文を直したら public/duel/voice/(語のid).mp3 を消して node scripts/duel-word-generate.mjs --pack toeic --no-art で声も作り直す。</p>
        </div>
    );
}
