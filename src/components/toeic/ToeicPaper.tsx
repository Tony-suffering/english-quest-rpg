'use client';

/**
 * 問題用紙の部品。画面(ToeicBooklet)と印刷(toeic/print)の両方がこれを使う。
 *
 * 寸法は本番形式の問題冊子の実物から測った:
 *   - 書体は Helvetica 系のサンセリフ1種。設問番号だけ太字
 *   - 番号の右に本文、選択肢は本文の頭に揃えて (A)-(D) を縦に4行
 *   - Directions は細い罫の枠の中。PART の見出しも同じ枠に入る
 *   - Part 6 は本文を枠で囲み、行間を広く取り、空所の真下に設問番号を置く
 *   - 右ページの下に GO ON TO THE NEXT PAGE、小口にテスト番号のタブ
 *
 * 大きさはすべて em。呼ぶ側が font-size を決める (印刷 11pt / 画面 15px 前後)。
 * こうしておくと、画面と紙で組み方がずれない。
 */

import { createContext, Fragment, useContext, type CSSProperties, type ReactNode } from 'react';

export const PAPER_FONT = 'Arial, Helvetica, "Helvetica Neue", "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif';
export const PAPER_INK = '#111111';
export const PAPER_LINE_HEIGHT = 1.36;

/**
 * 漫画版(manga/MangaMosi)が、文書の中に絵・顔・印を差しこむための口。
 * 冊子と印刷では包まないので null のまま = 見た目は何も変わらない。
 */
export interface DocDecoValue {
    /** 段落・発言・表のすぐ後ろに入れる物。text はその段落の頭からの文 */
    after?: (text: string) => ReactNode;
    /** 名前の横に出す顔 */
    face?: (name: string) => ReactNode;
    /** 印を引く文 */
    marks?: string[];
    /** Part 6 の空所に入った語と、いま解いている番号 */
    fill?: Record<number, string>;
    now?: number;
}
export const DocDeco = createContext<DocDecoValue | null>(null);
/** 印のついた文。render は印の外と中の両方にかける */
export function Marked({ text, render = t => t }: { text: string; render?: (t: string) => ReactNode }) {
    const marks = (useContext(DocDeco)?.marks || []).filter(m => m.length > 3 && text.includes(m));
    if (!marks.length) return <>{render(text)}</>;
    const esc = marks.sort((a, b) => b.length - a.length).map(m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return <>{text.split(new RegExp(`(${esc.join('|')})`)).map((t, i) => i % 2 ? <mark key={i} data-evidence>{render(t)}</mark> : <Fragment key={i}>{render(t)}</Fragment>)}</>;
}
export function DocAfter({ text }: { text: string }) { return <>{useContext(DocDeco)?.after?.(text)}</>; }
export function DocFace({ name }: { name: string }) { return <>{useContext(DocDeco)?.face?.(name)}</>; }

const GREEN = '#10B981';
const RED = '#DC2626';

/** 設問番号の欄の幅。3桁 + ピリオド + 余白 */
const NO_W = '2.75em';
const LABEL_W = '2.2em';

export interface PaperPick {
    /** 受験者が選んだ記号 */
    picked?: string;
    /** 正解。mark が true のときだけ色が付く */
    answer?: string;
    mark?: boolean;
    /** 渡すと選択肢が押せるようになる (画面用)。紙では渡さない */
    onPick?: (label: string) => void;
    /** 指で押す画面用に行を太らせる */
    roomy?: boolean;
}

/** 本文中の空所 ------- を行末で割らせない */
export function paperStem(text: string): ReactNode {
    const parts = text.split(/(-{5,})/);
    if (parts.length === 1) return text;
    return parts.map((p, i) => /^-{5,}$/.test(p)
        ? <span key={i} style={{ whiteSpace: 'nowrap', letterSpacing: '0.02em' }}>-------</span>
        : <span key={i}>{p}</span>);
}

export function PaperChoices({ choices, picked, answer, mark, onPick, roomy }: {
    choices: { label: string; text: string }[];
} & PaperPick) {
    return (
        <div>
            {choices.map(c => {
                const chosen = picked === c.label;
                const right = !!mark && answer === c.label;
                const wrong = !!mark && chosen && !right;
                const tone = right ? GREEN : wrong ? RED : PAPER_INK;
                const filled = chosen || right;
                const inner = (
                    <>
                        <span style={{ flexShrink: 0, width: LABEL_W }}>
                            {/* 選んだ記号はマークシートのように塗る */}
                            <span style={{
                                display: 'inline-block', borderRadius: '0.8em', padding: '0 0.14em', marginLeft: '-0.14em',
                                background: filled ? tone : 'transparent', color: filled ? '#fff' : PAPER_INK,
                                fontWeight: filled ? 700 : 400,
                            }}>({c.label})</span>
                        </span>
                        <span style={{ color: right || wrong ? tone : PAPER_INK, fontWeight: right ? 700 : 400 }}>{c.text}</span>
                    </>
                );
                const row: CSSProperties = {
                    display: 'flex', alignItems: 'flex-start', width: '100%', textAlign: 'left',
                    font: 'inherit', lineHeight: 'inherit', color: PAPER_INK,
                    padding: roomy ? '0.42em 0.2em' : '0 0.2em', margin: '0 -0.2em',
                };
                if (!onPick) return <div key={c.label} style={row}>{inner}</div>;
                return (
                    <button key={c.label} type="button" className="paper-choice" onClick={() => onPick(c.label)}
                        style={{ ...row, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: '0.3em' }}>
                        {inner}
                    </button>
                );
            })}
        </div>
    );
}

/**
 * 設問1問。番号の右に本文、その下に選択肢。
 * text を渡さないと番号の横からすぐ選択肢が始まる (Part 6 の組み方)。
 */
export function PaperQ({ no, text, anchorId, anchorTop, gap = '1.7em', children }: {
    no: number;
    text?: ReactNode;
    anchorId?: string;
    anchorTop?: string;
    /** 次の設問までの空き */
    gap?: string;
    children?: ReactNode;
}) {
    return (
        <div style={{ display: 'flex', alignItems: 'flex-start', paddingBottom: gap }}>
            <span id={anchorId} style={{ flexShrink: 0, width: NO_W, fontWeight: 700, scrollMarginTop: anchorTop }}>{no}.</span>
            <div style={{ flex: 1, minWidth: 0 }}>
                {text != null && <div style={{ marginBottom: '0.12em' }}>{text}</div>}
                {children}
            </div>
        </div>
    );
}

/** PART の見出しと Directions を入れる枠。セクションの冒頭では上に説明文も同じ枠に入る */
export function PaperPartBox({ id, anchorTop, section, part, directions }: {
    id?: string;
    anchorTop?: string;
    section?: { title: string; paras: string[] };
    part: string;
    directions: string;
}) {
    return (
        <div id={id} style={{ border: `1px solid ${PAPER_INK}`, padding: '0.85em 1em 0.9em', scrollMarginTop: anchorTop }}>
            {section && (
                <div style={{ marginBottom: '1.1em' }}>
                    <div style={{ fontWeight: 700, letterSpacing: '0.02em', marginBottom: '0.35em' }}>{section.title}</div>
                    {section.paras.map((p, i) => (
                        <p key={i} style={{ margin: i === 0 ? 0 : '0.7em 0 0', fontSize: '0.93em' }}>{p}</p>
                    ))}
                </div>
            )}
            <div style={{ fontWeight: 700, letterSpacing: '0.02em', marginBottom: '0.3em' }}>{part}</div>
            <p style={{ margin: 0, fontSize: '0.93em' }}><b>Directions:</b> {directions}</p>
        </div>
    );
}

/** "Questions 131-134 refer to the following e-mail." 番号の部分だけ太字 */
export function PaperSetIntro({ text }: { text: string }) {
    const m = text.match(/^(Questions?\s+\d+(?:\s*[-–]\s*\d+)?)(.*)$/);
    return (
        <div style={{ padding: '0.2em 0 0.55em' }}>
            {m ? <><b>{m[1]}</b>{m[2]}</> : <b>{text}</b>}
        </div>
    );
}

/** To:/From:/Date:/Subject: の行を本文から切り出す */
export function splitPaperHeader(body: string): { fields: string[]; rest: string } {
    const lines = body.split('\n');
    const fields: string[] = [];
    let i = 0;
    for (; i < lines.length; i++) {
        if (/^(To|From|Cc|Date|Subject|Re|Sent)\s*:/i.test(lines[i])) { fields.push(lines[i]); continue; }
        if (lines[i].trim() === '' && fields.length > 0) { i++; break; }
        break;
    }
    if (fields.length < 2) return { fields: [], rest: body };
    return { fields, rest: lines.slice(i).join('\n') };
}

/**
 * Part 6 の本文。枠で囲み、行間を広く取る。
 * 空所 §131§ は ------- にして、真下に設問番号を太字で置く。
 */
export function PaperP6Passage({ passage }: { passage: string }) {
    const { fields, rest } = splitPaperHeader(passage);
    const deco = useContext(DocDeco);
    const paras = rest.split(/\n\s*\n/).filter(p => p.trim() !== '');
    return (
        <div style={{ border: `1px solid ${PAPER_INK}`, padding: '0.9em 1.1em 1.3em', overflowWrap: 'anywhere' }}>
            {fields.length > 0 && (
                <div style={{ marginBottom: '0.9em' }}>
                    {fields.map((f, i) => <div key={i}><DocFace name={f} /><Marked text={f} /></div>)}
                </div>
            )}
            {paras.map((para, pi) => {
                // 本文は普通の行送り。空所のある行だけ、下に番号の分の空きができる
                // (空所を inline-block にして下に余白を持たせると、その行の行送りだけが広がる)。
                // 全行を2.5倍にしていた頃はスマホで縦に間延びした (2026-12-03)
                return (
                <Fragment key={pi}><p style={{ margin: pi === 0 ? 0 : '0.75em 0 0', lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                    {para.split(/§(\d+)§/).map((s, i) => i % 2 === 1 ? deco?.fill?.[+s] ? <mark key={i} data-fill>{deco.fill[+s]}</mark> : (
                        <span key={i} data-blank={deco?.now === +s ? 'now' : undefined} style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', margin: '0 0.15em', lineHeight: 1, paddingBottom: '1.05em' }}>
                            -------
                            <b style={{ position: 'absolute', left: '50%', top: '1.02em', transform: 'translateX(-50%)', lineHeight: 1, fontSize: '0.92em' }}>{s}.</b>
                        </span>
                    ) : <Marked key={i} text={s} />)}
                </p><DocAfter text={para} /></Fragment>
                );
            })}
        </div>
    );
}

/** 右ページの下に出る送り。矢印は罫と三角で描く (印刷で svg が消される環境があるため) */
export function PaperGoOn() {
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45em' }}>
            <span style={{ fontWeight: 700, fontStyle: 'italic', fontSize: '0.86em', letterSpacing: '0.03em', transform: 'scaleX(0.9)', transformOrigin: 'right center', whiteSpace: 'nowrap' }}>
                GO ON TO THE NEXT PAGE
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                <span style={{ width: '1.5em', height: '0.2em', background: PAPER_INK }} />
                <span style={{ width: 0, height: 0, borderTop: '0.42em solid transparent', borderBottom: '0.42em solid transparent', borderLeft: `0.75em solid ${PAPER_INK}` }} />
            </span>
        </span>
    );
}

/** 小口の黒いタブ。縦書きでテスト番号を入れる */
export function PaperSideTab({ label, side, style }: { label: string; side: 'left' | 'right'; style?: CSSProperties }) {
    return (
        <div style={{
            position: 'absolute', [side]: 0, background: PAPER_INK, color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact', ...style,
        } as CSSProperties}>
            <span style={{ writingMode: 'vertical-rl', fontWeight: 700, letterSpacing: '0.12em', fontSize: '0.95em' }}>{label}</span>
        </div>
    );
}
