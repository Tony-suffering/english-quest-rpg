/**
 * 解説ビュー -- 市販の解答・解説編と同じ誌面で出す。
 *
 * 誌面の決まり (解説編の実物から):
 *  - 本文は左に英語、右に和訳。根拠の箇所に青い丸番号を打ち、解説がその番号を引く
 *  - 設問は左に 英語の設問+選択肢、その下に小さく和訳。正解の選択肢は英日とも青
 *  - 右に灰色の箱。「正解」の青い札と記号、そのあと正解の根拠 (青)、続けて誤答ごとの外し方 (黒)
 *  - 設問のあいだは破線。セットの最後に青枠の語注
 *
 * 丸番号は英日で同じ番号が同じ内容を指す。押すと対応箇所が光る。
 */
'use client';

import { useState } from 'react';
import type { BridgeItem, Choice, Gloss, QExplain, SetExplain } from '@/data/english/toeic-types';
import { PAPER_FONT } from './ToeicPaper';

const GOLD = '#D4AF37';
const DEEPGOLD = '#9A7B16';
const GREEN = '#10B981';
const INK = '#111111';
const SUB = '#57534E';
const LINE = '#E7E5E4';
/** 解説編の青。見出し・正解・根拠の色 */
export const EX_BLUE = '#1368B8';
/** 解説の箱の灰色 */
const EX_GREY = '#DFE0E2';
const NO_BG = '#D5DEE6';
const EXACT = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } as const;

const MARK_RE = /(【\d+】)/g;

/** 【n】を青い丸番号にして描く。押すと同じ番号を光らせる */
function Marked({ text, active, onPick }: { text: string; active: number | null; onPick: (n: number) => void }) {
    return (
        <span style={{ whiteSpace: 'pre-wrap' }}>
            {text.split(MARK_RE).map((part, i) => {
                const m = part.match(/^【(\d+)】$/);
                if (!m) return <span key={i}>{part}</span>;
                const n = Number(m[1]);
                const on = active === n;
                return (
                    <button
                        key={i}
                        onClick={() => onPick(n)}
                        title={`根拠 ${n} を照合`}
                        style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '1.25em', height: '1.25em', borderRadius: '50%', margin: '0 0.15em',
                            border: 'none', background: EX_BLUE, color: '#fff',
                            boxShadow: on ? `0 0 0 2px #fff, 0 0 0 4px ${GOLD}` : 'none',
                            fontFamily: PAPER_FONT, fontSize: '0.74em', fontWeight: 700, cursor: 'pointer',
                            verticalAlign: '0.08em', padding: 0, lineHeight: 1, flexShrink: 0, ...EXACT,
                        }}
                    >{n}</button>
                );
            })}
        </span>
    );
}

/** 「正解」の青い札 + 記号の白い箱。箱の中の文が札を回り込む */
export function AnswerBadge({ answer }: { answer: string }) {
    return (
        <span style={{ float: 'left', display: 'inline-flex', alignItems: 'stretch', margin: '0.1em 0.7em 0.15em 0', border: `2px solid ${EX_BLUE}`, lineHeight: 1, ...EXACT }}>
            <span style={{ background: EX_BLUE, color: '#fff', fontSize: '0.86em', fontWeight: 700, padding: '0.45em 0.4em', display: 'inline-flex', alignItems: 'center', ...EXACT }}>正解</span>
            <span style={{ background: '#fff', color: EX_BLUE, fontFamily: PAPER_FONT, fontSize: '1.3em', fontWeight: 700, padding: '0.12em 0.32em', display: 'inline-flex', alignItems: 'center' }}>{answer}</span>
        </span>
    );
}

/** 灰色の解説の箱 */
export function ExplainBox({ answer, children }: { answer: string; children: React.ReactNode }) {
    return (
        <div style={{ background: EX_GREY, padding: '0.7em 0.9em 0.75em', fontSize: '0.86em', lineHeight: 1.65, color: INK, overflow: 'hidden', ...EXACT }}>
            <AnswerBadge answer={answer} />
            {children}
        </div>
    );
}

/** 解説データが無い回の、一言の解説。箱の形は同じ */
export function NoteBox({ answer, note, tag }: { answer: string; note?: string; tag?: string }) {
    if (!note) return null;
    return (
        <div style={{ marginTop: '0.6em' }}>
            <ExplainBox answer={answer}>
                {tag && <span style={{ color: EX_BLUE, fontWeight: 700 }}>[{tag}] </span>}
                <span style={{ color: EX_BLUE }}>{note}</span>
            </ExplainBox>
        </div>
    );
}

export function GlossBox({ gloss }: { gloss: Gloss[] }) {
    if (!gloss?.length) return null;
    return (
        <div style={{ border: `1.5px solid ${EX_BLUE}`, background: '#fff', padding: '0.6em 0.9em', marginTop: '1em' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.15em 1.4em', fontSize: '0.84em', lineHeight: 1.7 }}>
                {gloss.map((g, i) => (
                    <span key={i} style={{ color: INK }}>
                        <span style={{ color: EX_BLUE, fontFamily: PAPER_FONT }}>{g.w}</span>
                        <span style={{ marginLeft: '0.7em' }}>{g.m}</span>
                        {g.star && <span style={{ marginLeft: '0.4em' }}>★{g.star}</span>}
                    </span>
                ))}
            </div>
        </div>
    );
}

/**
 * つながらない語。
 *
 * 語注(GlossBox)と並べない。あれは「知らない語を引く」ための一覧で、
 * こちらは「知っている語で読み違えた」ことに気づかせるための対比なので、
 * 直訳 → 実際 を横並びにして、間違いのほうを先に見せる。
 */
export function BridgeBox({ items, isMobile }: { items?: BridgeItem[]; isMobile: boolean }) {
    if (!items?.length) return null;
    return (
        <div style={{
            border: `1px solid ${GOLD}`, background: '#FFFCF2', borderRadius: '10px',
            padding: '11px 14px 12px', marginTop: '12px',
        }}>
            <div style={{ fontSize: '10px', fontWeight: 800, color: DEEPGOLD, letterSpacing: '1px', marginBottom: '9px' }}>
                つながらない語 ・ 単語は簡単なのに意味が通らないところ
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {items.map((it, i) => (
                    <div key={i} style={{ borderTop: i === 0 ? 'none' : `1px dotted ${LINE}`, paddingTop: i === 0 ? 0 : '10px' }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: INK, marginBottom: '4px' }}>
                            {it.en}
                        </div>
                        <div style={{
                            display: isMobile ? 'block' : 'grid', gridTemplateColumns: '1fr 1fr', gap: isMobile ? '4px' : '12px',
                            fontSize: '12px', lineHeight: 1.6,
                        }}>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <span style={{ flexShrink: 0, fontSize: '10px', fontWeight: 800, color: '#B45309', background: '#FEF3C7', borderRadius: '4px', padding: '1px 6px', height: 'fit-content', marginTop: '2px' }}>直訳</span>
                                <span style={{ color: SUB, textDecoration: 'line-through', textDecorationColor: '#D6A76F' }}>{it.lit}</span>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <span style={{ flexShrink: 0, fontSize: '10px', fontWeight: 800, color: '#fff', background: GREEN, borderRadius: '4px', padding: '1px 6px', height: 'fit-content', marginTop: '2px' }}>実際</span>
                                <span style={{ color: INK, fontWeight: 600 }}>{it.real}</span>
                            </div>
                        </div>
                        <div style={{ fontSize: '11.5px', lineHeight: 1.75, color: SUB, marginTop: '5px' }}>{it.why}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/** 設問1問ぶんの解説。左に英語と和訳、右に灰色の箱 */
export function QView({ q, choices, answer, question, active = null, onPick = () => { }, isMobile }: {
    q: QExplain; choices: Choice[]; answer: string; question?: string;
    active?: number | null; onPick?: (n: number) => void; isMobile: boolean;
}) {
    const jpOf = (label: string) => q.choices.find(c => c.label === label)?.jp || '';
    const whyOf = (label: string) => q.choices.find(c => c.label === label)?.why;
    const indent = '2.6em';

    return (
        <div style={{ borderTop: '1px dashed #8A8A8A', paddingTop: '1em', marginTop: '1em', fontFamily: PAPER_FONT, color: INK }}>
            <div style={{ display: isMobile ? 'block' : 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1.6em', alignItems: 'start' }}>
                {/* 左: 英語の設問と選択肢、その下に和訳 */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55em' }}>
                        <span style={{
                            flexShrink: 0, minWidth: '2.05em', textAlign: 'center', background: NO_BG, fontWeight: 700,
                            padding: '0.02em 0.25em', lineHeight: 1.35, ...EXACT,
                        }}>{q.no}</span>
                        {question && <span style={{ lineHeight: 1.4 }}>{question}</span>}
                    </div>
                    <div style={{ paddingLeft: indent, marginTop: question ? '0.2em' : '-1.35em' }}>
                        {choices.map(c => (
                            <div key={c.label} style={{ display: 'flex', gap: '0.45em', lineHeight: 1.45, color: c.label === answer ? EX_BLUE : INK }}>
                                <span style={{ flexShrink: 0 }}>({c.label})</span>
                                <span>{c.text}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{ paddingLeft: indent, marginTop: '0.75em', fontSize: '0.82em', lineHeight: 1.55 }}>
                        {q.questionJp && <div style={{ marginLeft: '-1em', marginBottom: '0.15em' }}>{q.questionJp}</div>}
                        {choices.map(c => (
                            <div key={c.label} style={{ display: 'flex', gap: '0.55em', color: c.label === answer ? EX_BLUE : INK }}>
                                <span style={{ flexShrink: 0, fontFamily: PAPER_FONT }}>({c.label})</span>
                                <span>{jpOf(c.label)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 右: 灰色の箱。正解の根拠 (青) → 誤答の外し方 (黒) */}
                <div style={{ marginTop: isMobile ? '0.8em' : 0 }}>
                    <ExplainBox answer={answer}>
                        <span style={{ color: EX_BLUE }}><Marked text={q.correct} active={active} onPick={onPick} /></span>
                        {choices.filter(c => c.label !== answer).map(c => {
                            const why = whyOf(c.label);
                            if (!why) return null;
                            return (
                                <div key={c.label} style={{ clear: 'none' }}>
                                    <span style={{ fontFamily: PAPER_FONT }}>({c.label})</span> <Marked text={why} active={active} onPick={onPick} />
                                </div>
                            );
                        })}
                    </ExplainBox>
                </div>
            </div>
        </div>
    );
}

/**
 * セット1つぶんの解説。
 * questionsMeta で問題本体 (設問文・選択肢・正解) を渡す。解説データは本体を持たない。
 */
export default function ToeicExplainView({ set, meta, isMobile }: {
    set: SetExplain;
    meta: { no: number; question?: string; choices: Choice[]; answer: string }[];
    isMobile: boolean;
}) {
    const [active, setActive] = useState<number | null>(null);
    const pick = (n: number) => setActive(v => (v === n ? null : n));
    const byNo = new Map(meta.map(m => [m.no, m]));

    return (
        <div style={{ fontFamily: PAPER_FONT, color: INK }}>
            {/* 本文: 左に英語、右に和訳 */}
            {set.bodyEn && set.bodyJp && (
                <div style={{
                    display: isMobile ? 'block' : 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1.6em',
                    borderTop: `2px solid ${EX_BLUE}`, paddingTop: '0.8em',
                }}>
                    <div style={{ lineHeight: 1.5 }}>
                        <Marked text={set.bodyEn} active={active} onPick={pick} />
                    </div>
                    <div style={{ fontSize: '0.84em', lineHeight: 1.75, marginTop: isMobile ? '0.9em' : 0 }}>
                        <Marked text={set.bodyJp} active={active} onPick={pick} />
                    </div>
                </div>
            )}

            {set.questions.map(q => {
                const m = byNo.get(q.no);
                if (!m) return null;
                return (
                    <QView key={q.no} q={q} choices={m.choices} answer={m.answer} question={m.question}
                        active={active} onPick={pick} isMobile={isMobile} />
                );
            })}

            <GlossBox gloss={set.gloss} />
        </div>
    );
}
