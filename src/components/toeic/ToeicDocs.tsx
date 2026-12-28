'use client';

/**
 * Part 7 の文書。種類ごとに本番の冊子と同じ「着せ方」で描く。
 * 画面(ToeicBooklet)と印刷(toeic/print)の両方がこれを使う。
 *
 * 実物から拾った決まり:
 *   e-mail        灰色の枠。To/From/Date/Subject は灰色のラベルと白い欄。本文は明朝系
 *   Web page      上に丸い URL 欄とタブ。灰色の枠
 *   text message  端末の枠の中に吹き出し。名前 (時刻) が太字
 *   online chat   窓枠の中に「名前 [時刻]」と発言が続く
 *   article       枠なし・明朝系・2段組み・見出しは中央太字
 *   memo          細罫の中に MEMO の黒札
 *   letter/notice 細罫・明朝系
 *   form/schedule 罫線の表
 *
 * 大きさはすべて em。呼ぶ側が font-size を決める。
 */

import { Fragment, useContext, type CSSProperties, type ReactNode } from 'react';
import './toeic-hand.css';
import type { Passage } from '@/data/english/toeic-types';
import { DocAfter, DocDeco, DocFace, Marked, PAPER_FONT, PAPER_INK as INK } from './ToeicPaper';

/** カードの手書き部分。印刷の言葉 (店・会社) と書いた人の言葉を見分けるのも問題のうちなので、字の形を分ける */
// とにおラボ版: next/font/google がビルドで落ちるので CSS で読み込む (src/app/mine/fonts.ts と同じ理由)
const hand = { className: 'toeic-hand' };

const SERIF = '"Times New Roman", Times, "Hiragino Mincho ProN", "Yu Mincho", serif';
const MONO = '"Courier New", ui-monospace, Consolas, monospace';
const GREY = '#B4B4B4';
const EDGE = '#333333';
const EXACT: CSSProperties = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' };

export type DocKind = 'email' | 'text' | 'chat' | 'web' | 'article' | 'memo' | 'form' | 'schedule' | 'notice' | 'invitation' | 'flyer' | 'card' | 'letter' | 'plain';

export function docKind(type?: string): DocKind {
    const t = (type || '').toLowerCase();
    if (t.includes('mail')) return 'email';
    if (t.includes('text')) return 'text';
    if (t.includes('chat')) return 'chat';
    if (t.includes('web')) return 'web';
    if (t.includes('article') || t.includes('press') || t.includes('news')) return 'article';
    if (t.includes('memo')) return 'memo';
    if (t.includes('schedule') || t.includes('agenda') || t.includes('itinerary')) return 'schedule';
    // 公式の装い: 招待状 = 二重の飾り枠と四隅の菱形 / 広告・チラシ = 単線の箱 / コメントカード = 押しピン2本と巻いた角
    if (t.includes('invitation')) return 'invitation';
    if (t.includes('advertisement') || t.includes('flyer') || t.includes('brochure')) return 'flyer';
    if (/(comment|response|feedback|post)\s*card|^card$/.test(t)) return 'card';
    if (t.includes('form') || t.includes('receipt') || t.includes('invoice') || t.includes('survey') || t.includes('card') || t.includes('coupon')) return 'form';
    if (t.includes('sign') || t.includes('notice') || t.includes('flyer') || t.includes('advertisement') || t.includes('invitation') || t.includes('announcement')) return 'notice';
    if (t.includes('letter')) return 'letter';
    return 'plain';
}

/**
 * 文書ごとの種類。データに type が無い回 (01-04) は、セットの導入文
 * "Questions 186-190 refer to the following e-mail, Web page, and receipt." から割り当てる。
 * 複数形 ("Web pages and text message") は足りない数だけ同じ種類を並べる。
 */
export function inferDocTypes(intro: string, passages: Passage[], fallback?: string): string[] {
    if (passages.every(p => p.type)) return passages.map(p => p.type as string);
    const m = intro.match(/following\s+(.+?)\.?\s*$/i);
    const names = m ? m[1].split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).map(s => s.trim()).filter(Boolean) : [];
    const out: string[] = [];
    const spare = passages.length - names.length;
    names.forEach(n => {
        const plural = /s$/i.test(n) && !/(news|press|address)$/i.test(n);
        const one = plural ? n.replace(/s$/i, '') : n;
        out.push(one);
        if (plural) for (let i = 0; i < Math.max(1, spare); i++) if (out.length < passages.length) out.push(one);
    });
    return passages.map((p, i) => p.type || out[i] || fallback || 'plain');
}

// ---------------------------------------------------------------------------
// 本文
// ---------------------------------------------------------------------------

function checks(text: string): ReactNode {
    const parts = text.split(/(\[X\]|\[ \])/);
    if (parts.length === 1) return text;
    return parts.map((p, i) => p === '[X]' || p === '[ ]' ? (
        <span key={i} style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '0.85em', height: '0.85em',
            margin: '0 0.15em', verticalAlign: '-0.08em', border: `1px solid ${INK}`, fontSize: '0.95em', lineHeight: 1, fontFamily: PAPER_FONT,
        }}>{p === '[X]' ? 'X' : ''}</span>
    ) : <span key={i}>{p}</span>);
}

const isPipeRow = (line: string) => (line.match(/\|/g) || []).length >= 2;
const splitPipe = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim());
const isSepRow = (cells: string[]) => cells.every(c => c === '' || /^:?-{2,}:?$/.test(c));
const looksAligned = (text: string) => /^\s*[-.]{4,}\s*$/m.test(text) || text.split('\n').filter(l => /\S( {2,}|\.{4,})\S/.test(l)).length >= 2;

/**
 * 空白や点線で桁を揃えた行 (時刻表・明細)。等幅で流すと長い行が枠からはみ出して切れるので、
 * 罫のない表に組み直す。金額の列は右揃え、横線だけの行は罫線にする。
 */
function Aligned({ text }: { text: string }) {
    const lines = text.replace(/^\n+|\n+$/g, '').split('\n');
    const rows = lines.map(l => /^\s*[-=.]{4,}\s*$/.test(l) ? null : l.trim() === '' ? [] : l.trim().split(/ {2,}| ?\.{4,} ?/));
    const cols = Math.max(1, ...rows.map(r => r ? r.length : 0));
    if (cols > 5) {
        return <div style={{ whiteSpace: 'pre-wrap', fontFamily: MONO, fontSize: '0.82em', lineHeight: 1.45, textAlign: 'left' }}>{lines.join('\n')}</div>;
    }
    const money = (c: string) => /^(?:[£$€]|GBP|USD|EUR|CAD|AUD)?\s?-?[\d,]+(?:\.\d+)?%?$/.test(c.trim());
    return (
        <table style={{ borderCollapse: 'collapse', width: '100%', margin: '0.35em 0', textAlign: 'left' }}>
            <tbody>
                {rows.map((r, ri) => r === null ? (
                    <tr key={ri}><td colSpan={cols} style={{ padding: '0.25em 0' }}><div style={{ borderTop: `1px solid ${INK}` }} /></td></tr>
                ) : r.length === 0 ? (
                    <tr key={ri}><td colSpan={cols} style={{ height: '0.6em' }} /></tr>
                ) : (
                    <tr key={ri}>
                        {r.map((c, ci) => {
                            const last = ci === r.length - 1;
                            return (
                                <td key={ci} colSpan={last ? cols - ci : 1} style={{
                                    padding: `0.08em ${last ? 0 : '1.1em'} 0.08em 0`, verticalAlign: 'top',
                                    textAlign: ci > 0 && last && money(c) ? 'right' : 'left',
                                    whiteSpace: !last && c.length < 18 ? 'nowrap' : 'normal',
                                }}>{checks(c)}</td>
                            );
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/**
 * 地の文。空行で段落に割る。| の行は罫線の表、桁を空白で揃えた行は等幅、
 * 全部大文字の行は小見出しとして太字にする。
 */
function Body({ text, font = SERIF, center }: { text: string; font?: string; center?: boolean }) {
    const marks = useContext(DocDeco)?.marks;
    const lines = text.split('\n');
    const blocks: ({ t: 'table'; rows: string[][] } | { t: 'text'; text: string })[] = [];
    let i = 0;
    while (i < lines.length) {
        if (isPipeRow(lines[i])) {
            const rows: string[][] = [];
            while (i < lines.length && isPipeRow(lines[i])) { rows.push(splitPipe(lines[i])); i++; }
            blocks.push({ t: 'table', rows: rows.filter(r => !isSepRow(r)) });
        } else {
            const buf: string[] = [];
            while (i < lines.length && !isPipeRow(lines[i])) { buf.push(lines[i]); i++; }
            blocks.push({ t: 'text', text: buf.join('\n') });
        }
    }
    return (
        <div style={{ fontFamily: font, lineHeight: 1.36, color: INK, textAlign: center ? 'center' : 'left' }}>
            {blocks.map((b, bi) => {
                if (b.t === 'table') {
                    // 金額・日付のような短い列は折り返さない (スマホ幅で "$160.0 / 0" と割れていた)。
                    // 折り返すのは長い文の列だけ
                    const short = b.rows[0].map((_, ci) => b.rows.every(r => (r[ci] ?? '').length <= 14));
                    return (
                        // 列が多くて画面に入らない表だけは、ページごとではなく表の中で横に送る
                        <Fragment key={bi}><div style={{ overflowX: 'auto', margin: '0.6em 0' }}>
                            <table style={{ borderCollapse: 'collapse', fontSize: '0.95em', width: '100%', overflowWrap: 'normal' }}>
                                <tbody>
                                    {b.rows.map((r, ri) => (
                                        <tr key={ri} data-evidence={marks?.some(m => m.includes(r.join(' | '))) || undefined}>
                                            {r.map((c, ci) => (
                                                <td key={ci} style={{ border: `1px solid ${EDGE}`, padding: '0.18em 0.5em', fontWeight: ri === 0 ? 700 : 400, verticalAlign: 'top', textAlign: 'left', whiteSpace: short[ci] ? 'nowrap' : undefined }}><Marked text={c} render={checks} /></td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div><DocAfter text={`TABLE ${b.rows[0].join(' | ')}`} /></Fragment>
                    );
                }
                if (b.text.trim() === '') return null;
                if (looksAligned(b.text)) return <Aligned key={bi} text={b.text} />;
                return b.text.split(/\n\s*\n/).filter(p => p.trim() !== '').map((p, pi) => {
                    const caps = !p.includes('\n') && p.length < 60 && /[A-Z]{3}/.test(p) && p === p.toUpperCase();
                    return (
                        <Fragment key={`${bi}-${pi}`}><p style={{ margin: bi === 0 && pi === 0 ? 0 : '0.75em 0 0', whiteSpace: 'pre-line', fontWeight: caps ? 700 : 400 }}>
                            <Marked text={p.replace(/^\n+/, '')} render={checks} />
                        </p><DocAfter text={p} /></Fragment>
                    );
                });
            })}
        </div>
    );
}

const Title = ({ text, font = SERIF, align = 'center' }: { text?: string; font?: string; align?: 'center' | 'left' }) => text ? (
    <div style={{ fontFamily: font, fontWeight: 700, fontSize: '1.08em', textAlign: align, whiteSpace: 'pre-line', marginBottom: '0.6em', lineHeight: 1.25 }}>{text}</div>
) : null;

// ---------------------------------------------------------------------------
// 枠
// ---------------------------------------------------------------------------

/** 細罫1本の枠。手紙・告知・表 */
const Thin = ({ children, pad = '0.9em 1.15em' }: { children: ReactNode; pad?: string }) => (
    <div style={{ border: `1px solid ${INK}`, background: '#fff', padding: pad, overflowWrap: 'anywhere' }}>{children}</div>
);

/** 灰色の窓枠。メール・Web・チャット。上に bar (件名欄やURL欄) を載せられる */
const Window = ({ bar, children, scroll = true }: { bar?: ReactNode; children: ReactNode; scroll?: boolean }) => (
    <div style={{ border: `1px solid ${EDGE}`, background: GREY, padding: '0.38em', overflowWrap: 'anywhere', ...EXACT }}>
        {bar}
        <div style={{ display: 'flex', border: `1px solid ${EDGE}`, background: '#fff' }}>
            <div style={{ flex: 1, minWidth: 0, padding: '0.75em 1em 0.9em' }}>{children}</div>
            {/* 右端のスクロールバー。飾りだが、これが無いと「画面の中の文書」に見えない */}
            {scroll && (
                <div style={{ flexShrink: 0, width: '0.7em', borderLeft: `1px solid ${EDGE}`, background: '#E4E4E4', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center', padding: '0.15em 0', ...EXACT }}>
                    <span style={{ width: 0, height: 0, borderLeft: '0.22em solid transparent', borderRight: '0.22em solid transparent', borderBottom: `0.3em solid ${EDGE}` }} />
                    <span style={{ width: 0, height: 0, borderLeft: '0.22em solid transparent', borderRight: '0.22em solid transparent', borderTop: `0.3em solid ${EDGE}` }} />
                </div>
            )}
        </div>
    </div>
);

// ---------------------------------------------------------------------------
// 種類ごと
// ---------------------------------------------------------------------------

function splitHeader(body: string): { fields: [string, string][]; rest: string } {
    const lines = body.split('\n');
    const fields: [string, string][] = [];
    let i = 0;
    for (; i < lines.length; i++) {
        const m = lines[i].match(/^(To|From|Cc|Date|Sent|Subject|Re|Attachment)\s*:\s*(.*)$/i);
        if (m) { fields.push([m[1], m[2]]); continue; }
        if (lines[i].trim() === '' && fields.length > 0) { i++; break; }
        break;
    }
    if (fields.length < 2) return { fields: [], rest: body };
    return { fields, rest: lines.slice(i).join('\n') };
}

function EmailDoc({ p }: { p: Passage }) {
    const { fields, rest } = splitHeader(p.body);
    const bar = fields.length > 0 ? (
        <div style={{ marginBottom: '0.38em' }}>
            {fields.map(([k, v], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'stretch', gap: '0.5em', marginTop: i === 0 ? 0 : '0.16em' }}>
                    <span style={{ flexShrink: 0, width: '5.6em', fontFamily: PAPER_FONT, fontWeight: 700, fontSize: '0.88em', padding: '0.05em 0.4em', background: '#D6D6D6', border: `1px solid ${EDGE}`, ...EXACT }}>{k}:</span>
                    <span style={{ flex: 1, minWidth: 0, fontFamily: SERIF, padding: '0.05em 0.5em', background: '#fff', border: `1px solid ${EDGE}`, wordBreak: 'break-word' }}><DocFace name={v} /><Marked text={v} /></span>
                </div>
            ))}
        </div>
    ) : undefined;
    return <Window bar={bar}><Body text={rest} /></Window>;
}

function WebDoc({ p }: { p: Passage }) {
    let url = '';
    let tabs: string[] = [];
    let heading = p.heading;
    // 見出しに "www.example.org/page Home | Fees | Contact" と入っている回がある。URL欄とタブに振り分ける
    const hm = (p.heading || '').match(/^((?:https?:\/\/|www\.)\S+)\s*(.*)$/);
    if (hm) {
        url = hm[1];
        if (hm[2].includes('|')) { tabs = hm[2].split('|').map(s => s.trim()).filter(Boolean); heading = undefined; }
        else heading = hm[2] || undefined;
    }
    const rest: string[] = [];
    const lines = p.body.split('\n');
    // 「|」で始まる行が2行以上続くのは本文の表。1行目の見出しをタブに取り違えない
    const isRow = (l?: string) => !!l && l.trim().startsWith('|');
    for (const [li, line] of lines.entries()) {
        const t = line.trim();
        if (!url && /^(https?:\/\/|www\.)\S+$/.test(t)) { url = t; continue; }
        if (tabs.length === 0 && !(isRow(line) && (isRow(lines[li + 1]) || isRow(lines[li - 1]))) && (/^\[ .+ \]/.test(t) || (t.includes('|') && t.length < 90 && !/\d{1,2}:\d{2}/.test(t) && !/\d/.test(t) && t.split('|').length >= 3))) {
            tabs = t.includes('[') ? (t.match(/\[\s*([^\]]+?)\s*\]/g) || []).map(s => s.replace(/[\[\]]/g, '').trim()) : t.split('|').map(s => s.trim()).filter(Boolean);
            continue;
        }
        rest.push(line);
    }
    const bar = (
        <div style={{ marginBottom: '0.38em' }}>
            <div style={{ fontFamily: PAPER_FONT, fontSize: '0.86em', background: '#fff', border: `1px solid ${EDGE}`, borderRadius: '1em', padding: '0.08em 0.9em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {url || 'https://www.example.com'}
            </div>
            {tabs.length > 0 && (
                <div style={{ display: 'flex', marginTop: '0.38em', background: '#fff', border: `1px solid ${EDGE}` }}>
                    {tabs.map((tab, i) => (
                        <span key={i} style={{
                            flex: 1, textAlign: 'center', fontFamily: PAPER_FONT, fontSize: '0.88em', padding: '0.12em 0.3em',
                            fontWeight: i === 1 || tabs.length === 1 ? 700 : 400,
                            borderLeft: i === 0 ? 'none' : `1px solid ${EDGE}`,
                        }}>{tab}</span>
                    ))}
                </div>
            )}
        </div>
    );
    return (
        <Window bar={bar}>
            <Title text={heading} align="left" />
            <Body text={rest.join('\n').trim()} />
        </Window>
    );
}

/** "名前 (7:42 A.M.) 本文" / "名前 [7:42 A.M.]: 本文" を割る */
function splitTurns(body: string): { name?: string; time?: string; text: string }[] {
    return body.split(/\n\s*\n|\n(?=[^\n]{1,40}[\(\[]\d{1,2}:\d{2})/).filter(b => b.trim() !== '').map(block => {
        const m = block.trim().match(/^(.+?)\s*[\(\[](\d{1,2}:\d{2}\s*[AP]\.?M\.?)[\)\]]\s*:?\s*([\s\S]*)$/);
        return m ? { name: m[1].trim(), time: m[2], text: m[3].trim() } : { text: block.trim() };
    });
}

/** テキストメッセージ: 端末の枠の中に吹き出し */
function TextDoc({ p }: { p: Passage }) {
    const turns = splitTurns(p.body);
    return (
        <div style={{ maxWidth: '27em', margin: '0 auto', border: `0.35em solid #4A4A4A`, borderRadius: '1.5em', background: '#8E8E8E', padding: '0.5em 0.6em 0.6em', fontFamily: PAPER_FONT, ...EXACT }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.3em', padding: '0 0.6em 0.4em' }}>
                {[0, 1].map(i => <span key={i} style={{ width: '0.45em', height: '0.45em', borderRadius: '50%', background: '#2A2A2A', ...EXACT }} />)}
            </div>
            {turns.map((t, i) => (
                <div key={i} style={{ background: '#fff', border: `1px solid ${EDGE}`, borderRadius: '0.55em', padding: '0.22em 0.7em 0.3em', marginTop: i === 0 ? 0 : '0.32em', lineHeight: 1.3 }}>
                    {t.name && <div style={{ fontWeight: 700 }}><DocFace name={t.name} />{t.name} ({t.time})</div>}
                    <div style={{ whiteSpace: 'pre-line' }}><Marked text={t.text} /></div><DocAfter text={t.text} />
                </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.55em' }}>
                <span style={{ width: '2.4em', height: '0.3em', borderRadius: '0.3em', background: '#D0D0D0', ...EXACT }} />
            </div>
        </div>
    );
}

/** オンラインチャット: 窓枠の中に発言が続く */
function ChatDoc({ p }: { p: Passage }) {
    const turns = splitTurns(p.body);
    return (
        <Window>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.2em', marginBottom: '0.7em' }}>
                {[0, 1].map(i => (
                    <span key={i} style={{ width: '1.25em', height: '1.25em', borderRadius: '50%', border: `1.5px solid ${INK}`, display: 'inline-flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden' }}>
                        <span style={{ width: '0.75em', height: '0.5em', borderRadius: '50% 50% 0 0', background: INK, ...EXACT }} />
                    </span>
                ))}
            </div>
            <div style={{ fontFamily: PAPER_FONT, lineHeight: 1.33 }}>
                {turns.map((t, i) => (
                    <div key={i} style={{ marginTop: i === 0 ? 0 : '0.7em' }}>
                        {t.name && <div style={{ fontWeight: 700 }}><DocFace name={t.name} />{t.name} [{t.time}]</div>}
                        <div style={{ whiteSpace: 'pre-line' }}><Marked text={t.text} /></div><DocAfter text={t.text} />
                    </div>
                ))}
            </div>
        </Window>
    );
}

/** 記事: 枠なし・明朝系・2段。幅が足りなければ1段に落ちる */
function ArticleDoc({ p }: { p: Passage }) {
    const paras = p.body.split(/\n\s*\n/).filter(s => s.trim() !== '');
    return (
        // 公式の記事は枠なし・薄い灰色の地
        <div style={{ padding: '0.7em 0.9em 0.8em', background: '#F1F1F1', ...EXACT }}>
            <Title text={p.heading} />
            <div style={{ columns: '2 15em', columnGap: '1.6em', fontFamily: SERIF, lineHeight: 1.33, textAlign: 'justify', color: INK }}>
                {paras.map((s, i) => (
                    <Fragment key={i}><p style={{ margin: 0, textIndent: i === 0 ? 0 : '1.4em', whiteSpace: 'pre-line' }}><Marked text={s} /></p><DocAfter text={s} /></Fragment>
                ))}
            </div>
        </div>
    );
}

function MemoDoc({ p }: { p: Passage }) {
    const { fields, rest } = splitHeader(p.body);
    return (
        <Thin>
            <div style={{ display: 'inline-block', background: INK, color: '#fff', fontFamily: PAPER_FONT, fontWeight: 700, letterSpacing: '0.06em', padding: '0.08em 0.55em', marginBottom: '0.7em', ...EXACT }}>MEMO</div>
            {p.heading && !/^memo/i.test(p.heading) && <Title text={p.heading} align="left" />}
            {fields.length > 0 && (
                <div style={{ fontFamily: SERIF, lineHeight: 1.36, marginBottom: '0.8em' }}>
                    {fields.map(([k, v], i) => (
                        <div key={i} style={{ display: 'flex', gap: '0.6em' }}><span style={{ flexShrink: 0, minWidth: '3.6em' }}>{k}:</span><span><DocFace name={v} /><Marked text={v} /></span></div>
                    ))}
                </div>
            )}
            <Body text={rest} />
        </Thin>
    );
}

/** 告知・チラシ: 二重の細罫。見出しは中央 */
function NoticeDoc({ p }: { p: Passage }) {
    return (
        <div style={{ border: `1px solid ${INK}`, padding: '0.22em', background: '#fff' }}>
            <div style={{ border: `1px solid ${INK}`, padding: '0.85em 1.1em', overflowWrap: 'anywhere' }}>
                <Title text={p.heading} font={PAPER_FONT} />
                <Body text={p.body} font={PAPER_FONT} />
            </div>
        </div>
    );
}


/** 招待状: 二重の飾り枠、四隅に菱形の飾り、中央揃えの明朝 (公式 161-163) */
function InvitationDoc({ p }: { p: Passage }) {
    const Corner = ({ pos }: { pos: CSSProperties }) => (
        <svg viewBox="0 0 20 20" width="18" height="18" style={{ position: 'absolute', background: '#fff', ...pos }}>
            <path d="M10 1 L19 10 L10 19 L1 10 Z" fill="none" stroke={INK} strokeWidth="1.3" />
            <path d="M10 5.5 L14.5 10 L10 14.5 L5.5 10 Z" fill={INK} />
        </svg>
    );
    return (
        <div style={{ position: 'relative', border: `4px double ${INK}`, padding: '0.3em', background: '#fff' }}>
            <div style={{ border: `1px solid ${INK}`, padding: '1.1em 1.6em 1.2em', overflowWrap: 'anywhere' }}>
                {p.heading && <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '1.12em', textAlign: 'center', whiteSpace: 'pre-line', marginBottom: '0.7em', lineHeight: 1.3 }}>{p.heading}</div>}
                <Body text={p.body} />
            </div>
            <Corner pos={{ left: '-9px', top: '-9px' }} />
            <Corner pos={{ right: '-9px', top: '-9px' }} />
            <Corner pos={{ left: '-9px', bottom: '-9px' }} />
            <Corner pos={{ right: '-9px', bottom: '-9px' }} />
        </div>
    );
}

/** 広告・チラシ: 単線の箱、店名は黒地に白抜きの帯、本文はサンセリフ */
function FlyerDoc({ p }: { p: Passage }) {
    return (
        <div style={{ border: `1.5px solid ${INK}`, background: '#fff', overflowWrap: 'anywhere' }}>
            {p.heading && <div style={{ background: INK, color: '#fff', fontFamily: PAPER_FONT, fontWeight: 700, fontSize: '1.15em', letterSpacing: '0.03em', textAlign: 'center', padding: '0.35em 0.8em', whiteSpace: 'pre-line', ...EXACT }}>{p.heading}</div>}
            <div style={{ padding: '0.85em 1.15em' }}><Body text={p.body} font={PAPER_FONT} /></div>
        </div>
    );
}

/** コメントカード: 上に押しピン2本、右下の角が巻いている (公式 147-148) */
function CardDoc({ p }: { p: Passage }) {
    const Pin = ({ left }: { left: string }) => (
        <svg viewBox="0 0 24 24" width="20" height="20" style={{ position: 'absolute', top: '-10px', left }}>
            <circle cx="12" cy="9" r="7" fill="#555" stroke={INK} strokeWidth="1" />
            <ellipse cx="9.5" cy="6.5" rx="2.2" ry="1.4" fill="#fff" opacity="0.7" />
            <line x1="12" y1="16" x2="12" y2="23" stroke={INK} strokeWidth="1.4" />
        </svg>
    );
    return (
        <div style={{ position: 'relative', margin: '0.6em 0.2em 0.2em' }}>
            <div style={{ border: `1px solid ${INK}`, background: '#fff', padding: '1.1em 1.2em 1.3em', clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0 100%)', overflowWrap: 'anywhere', ...EXACT }}>
                <Title text={p.heading} font={PAPER_FONT} align="left" />
                {p.body.split(/\n\s*\n/).map((block, bi) => (
                    <div key={bi} style={{ marginTop: bi === 0 ? 0 : '0.7em', lineHeight: 1.4, color: INK }}>
                        {block.split('\n').map((line, li) => {
                            const m = bi === 0 ? line.match(/^([A-Z][A-Za-z ]{1,20}:)\s*(.*)$/) : null;
                            return (
                                <div key={li}>
                                    {m && <span style={{ fontFamily: PAPER_FONT, fontWeight: 700 }}>{m[1]} </span>}
                                    <span className={hand.className} style={{ fontSize: '1.12em' }}>{m ? m[2] : line}</span>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
            {/* 巻いた角 */}
            <svg viewBox="0 0 22 22" width="22" height="22" style={{ position: 'absolute', right: 0, bottom: 0 }}>
                <path d="M0 22 L22 0 L22 0 Q8 4 0 22 Z" fill="#DDD" stroke={INK} strokeWidth="1" />
                <path d="M0 22 L22 0" stroke={INK} strokeWidth="1" />
            </svg>
            <Pin left="18%" />
            <Pin left="calc(82% - 20px)" />
        </div>
    );
}

function FormDoc({ p }: { p: Passage }) {
    return (
        <Thin>
            {p.heading && <div style={{ fontFamily: PAPER_FONT, fontWeight: 700, fontSize: '1.08em', textAlign: 'center', borderBottom: `1.5px solid ${INK}`, paddingBottom: '0.4em', marginBottom: '0.65em', whiteSpace: 'pre-line' }}>{p.heading}</div>}
            <Body text={p.body} font={PAPER_FONT} />
        </Thin>
    );
}

export default function ToeicDoc({ p, type }: { p: Passage; type?: string }) {
    const kind = docKind(type || p.type);
    switch (kind) {
        case 'email': return <EmailDoc p={p} />;
        case 'web': return <WebDoc p={p} />;
        case 'text': return <TextDoc p={p} />;
        case 'chat': return <ChatDoc p={p} />;
        case 'article': return <ArticleDoc p={p} />;
        case 'memo': return <MemoDoc p={p} />;
        case 'notice': return <NoticeDoc p={p} />;
        case 'invitation': return <InvitationDoc p={p} />;
        case 'flyer': return <FlyerDoc p={p} />;
        case 'card': return <CardDoc p={p} />;
        case 'form':
        case 'schedule': return <FormDoc p={p} />;
        default: return <Thin><Title text={p.heading} /><Body text={p.body} /></Thin>;
    }
}
