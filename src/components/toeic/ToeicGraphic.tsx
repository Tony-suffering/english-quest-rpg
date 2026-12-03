/**
 * Part 3/4 の図表問題 (Look at the graphic.) の図を描く。
 * 画面版 (ToeicBooklet) と印刷版 (toeic/print) の両方から使う。
 *
 * 見た目は公式の問題冊子の実物 (TEST 1 / TEST 2 の Part 3・4) に合わせる:
 *  - 表: 外枠は太い黒線、中は細い黒線。角は丸めない。題は表の一番上の行に太字・中央。
 *    見出し行は太字だけで色を塗らない。文字は本文と同じサンセリフで左寄せ
 *  - 棒グラフ: 枠1本の箱。題は中央太字。横の目盛り線を全幅に引き、棒は黒の塗り
 *  - 線画 (map): 二重枠の箱
 *  - 「Look at the graphic.」のような添え書きは付けない (設問文に書いてある)
 *
 * 印刷で消えないこと: SVG に明示サイズを与え、色は print-color-adjust: exact で焼く。
 * (globals.css の会社ページ用ルールが印刷時に svg を全部消すため、呼び出し側で
 *  .sheet svg { display:block !important } を当てている)
 */
import type { Graphic } from '@/data/english/toeic-types';
import { PAPER_FONT, PAPER_INK as INK } from './ToeicPaper';

const EXACT = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } as const;
const OUTER = `2px solid ${INK}`;
const INNER = `1px solid ${INK}`;

function TableChart({ g, wide }: { g: Extract<Graphic, { kind: 'table' }>; wide?: boolean }) {
    const cols = Math.max(g.headers?.length || 0, ...g.rows.map((r) => r.length));
    const cell = { borderBottom: INNER, borderRight: INNER, padding: '0.12em 0.45em', textAlign: 'left' as const, whiteSpace: 'nowrap' as const, lineHeight: 1.3 };
    return (
        <table style={{ borderCollapse: 'collapse', border: OUTER, fontFamily: PAPER_FONT, fontSize: '1em', color: INK, background: '#fff', width: wide ? '100%' : undefined }}>
            <tbody>
                {g.title && (
                    <tr>
                        <td colSpan={cols} style={{ ...cell, fontWeight: 700, textAlign: 'center', padding: '0.18em 0.6em', whiteSpace: 'normal' }}>{g.title}</td>
                    </tr>
                )}
                {g.headers && g.headers.length > 0 && (
                    <tr>
                        {g.headers.map((h, i) => <td key={i} style={{ ...cell, fontWeight: 700 }}>{h}</td>)}
                    </tr>
                )}
                {g.rows.map((r, i) => (
                    <tr key={i}>
                        {r.map((c, j) => <td key={j} style={cell}>{c}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

type TableG = Extract<Graphic, { kind: 'table' }>;
/** 公式の絵の題は太い明朝系 (Inventory Chart / Orientation Sessions / GREAT FOOD Magazine's) */
const SERIF = 'Georgia, "Times New Roman", "Hiragino Mincho ProN", serif';
const withUnit = (v: string, unit?: string) => (unit ? `${v} ${unit}` : v);
const restOf = (r: string[]) => (/^\d+$/.test(r[0]?.trim() ?? '') ? r.slice(1) : r);

/**
 * 見取り図: 中央の廊下 (note) をはさんで上下2列に区画が並び、扉は廊下側。
 * 寸法 ("10 x 20 feet") があれば区画の形に、無ければ値 (席数など) の大きさで幅を変える
 */
function PlanChart({ g }: { g: TableG }) {
    const dims = g.rows.map((r) => {
        const m = r[0].match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)/i);
        return m ? [Number(m[1]), Number(m[2])] as const : null;
    });
    const nums = g.rows.map((r) => Number(String(r[1] ?? '').replace(/[^\d.]/g, '')) || 1);
    const maxN = Math.max(...nums);
    const boxes = g.rows.map((_, i) => {
        const d = dims[i];
        if (d) return { w: 64 + d[0] * 6, h: 46 + d[1] * 3.4 };
        return { w: 92 + (nums[i] / maxN) * 50, h: 74 };
    });
    const half = Math.ceil(boxes.length / 2);
    const rowsIdx = [boxes.map((_, i) => i).slice(0, half), boxes.map((_, i) => i).slice(half)];
    const rowW = rowsIdx.map((ix) => ix.reduce((a, i) => a + boxes[i].w, 0));
    const rowH = rowsIdx.map((ix) => Math.max(...ix.map((i) => boxes[i].h)));
    let pad = 12; const top = g.title ? 34 : 10, hall = 30, wall = 2.6;
    const innerW = Math.max(...rowW);
    // 題が収まる幅を確保する (明朝14の1字 ≒ 7.4)
    const W = Math.max(innerW + pad * 2, (g.title?.length ?? 0) * 7.4 + 24);
    pad = (W - innerW) / 2;
    const hallY = top + rowH[0];                 // 廊下の上辺
    const H = hallY + hall + rowH[1] + 12;
    const door = 16;
    return (
        <div style={{ border: INNER, background: '#fff' }}>
            <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', fontFamily: 'Arial, Helvetica, sans-serif' }}>
                <defs>
                    <pattern id="plan-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                        <line x1="0" y1="0" x2="0" y2="5" stroke={INK} strokeWidth="0.6" />
                    </pattern>
                </defs>
                {g.title && <text x={W / 2} y={22} textAnchor="middle" fontSize="14" fontWeight="700" fontFamily={SERIF} fill={INK}>{g.title}</text>}
                {/* 建物の外壁 (区画の無いところは斜線 = 壁の中) */}
                <rect x={pad} y={top} width={innerW} height={rowH[0] + hall + rowH[1]} fill="url(#plan-hatch)" stroke={INK} strokeWidth={wall} />
                <rect x={pad} y={hallY} width={innerW} height={hall} fill="#fff" stroke="none" />
                {rowsIdx.map((ix, ri) => {
                    let x = pad + (innerW - rowW[ri]) / 2;
                    return ix.map((i) => {
                        const b = boxes[i], r = g.rows[i];
                        const bx = x; x += b.w;
                        const by = ri === 0 ? hallY - b.h : hallY + hall;
                        const wallY = ri === 0 ? hallY : hallY + hall;   // 廊下側の壁
                        const cy = by + b.h / 2;
                        return (
                            <g key={i}>
                                <rect x={bx} y={by} width={b.w} height={b.h} fill="#fff" stroke={INK} strokeWidth="1.5" />
                                {/* 扉: 廊下側の壁に切れ目と、廊下へ開く扉板 */}
                                {/* 扉は中央 (廊下の文字) から遠い側に付ける */}
                                {(() => {
                                    const dx = bx + b.w / 2 < W / 2 ? bx + 6 : bx + b.w - 6 - door;
                                    const hinge = bx + b.w / 2 < W / 2 ? dx : dx + door;
                                    return (
                                        <>
                                            <line x1={dx} y1={wallY} x2={dx + door} y2={wallY} stroke="#fff" strokeWidth="2.4" />
                                            <line x1={hinge} y1={wallY} x2={hinge} y2={wallY + (ri === 0 ? door * 0.8 : -door * 0.8)} stroke={INK} strokeWidth="0.9" />
                                        </>
                                    );
                                })()}
                                <text x={bx + b.w / 2} y={cy - 2} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>{r[0]}</text>
                                {r[1] && <text x={bx + b.w / 2} y={cy + 13} textAnchor="middle" fontSize="11.5" fill={INK}>{withUnit(r[1], g.unit)}</text>}
                            </g>
                        );
                    });
                })}
                {g.note && <text x={W / 2} y={hallY + hall / 2 + 4.5} textAnchor="middle" fontSize="11" letterSpacing="2.5" fill={INK}>{g.note}</text>}
            </svg>
        </div>
    );
}

/**
 * 流れ図: 見出し (Step 1 / 時刻) を矢印でつなぎ、中身は楕円 (公式の Inventory Chart)。
 * 4段階なら2つずつ、5段階以上なら3つずつ折り返す。各段は幅を等分して段の幅に収める
 */
function FlowChart({ g }: { g: TableG }) {
    const per = g.rows.length <= 4 ? 2 : 3;
    const rows: string[][][] = [];
    for (let i = 0; i < g.rows.length; i += per) rows.push(g.rows.slice(i, i + per));
    const Arrow = () => (
        <svg viewBox="0 0 40 16" width="30" height="12" style={{ display: 'block' }}>
            <path d="M0 5 H26 V0 L40 8 L26 16 V11 H0 Z" fill={INK} />
        </svg>
    );
    return (
        <div style={{ border: `2px solid ${INK}`, background: '#fff', padding: '0.5em 0.6em 0.8em' }}>
            {g.title && <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '1.2em', textAlign: 'center', marginBottom: '0.4em' }}>{g.title}</div>}
            {rows.map((row, ri) => (
                <div key={ri} style={{ display: 'flex', alignItems: 'flex-start', marginTop: ri ? '0.6em' : 0 }}>
                    {row.map((r, i) => (
                        <div key={i} style={{ display: 'contents' }}>
                            <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ fontFamily: SERIF, fontWeight: 700 }}>{r[0]}</div>
                                <div style={{ marginTop: '0.25em', border: `1.3px solid ${INK}`, borderRadius: '50%', minHeight: '2.7em', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '0.9em', lineHeight: 1.1, padding: '0.3em 0.6em' }}>{r[1]}</div>
                            </div>
                            {i < row.length - 1 && <div style={{ flexShrink: 0, padding: '0.25em 0.35em 0' }}><Arrow /></div>}
                        </div>
                    ))}
                    {/* 最後の行が短いときも幅をそろえる */}
                    {row.length < per && Array.from({ length: per - row.length }).map((_, k) => (
                        <div key={'pad' + k} style={{ display: 'contents' }}>
                            <div style={{ flexShrink: 0, width: '30px', padding: '0 0.35em', boxSizing: 'content-box' }} />
                            <div style={{ flex: '1 1 0' }} />
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

/** 雑誌のページ: 下にもう1枚紙が重なり、題は太字の下線、番号は丸囲み (公式の GREAT FOOD Magazine's) */
function RankedPage({ g }: { g: TableG }) {
    return (
        <div style={{ position: 'relative', paddingRight: '6px', paddingBottom: '6px' }}>
            <div style={{ position: 'absolute', left: '6px', top: '6px', right: 0, bottom: 0, border: `1.3px solid ${INK}`, background: '#fff', borderBottomRightRadius: '4px' }} />
            <div style={{ position: 'relative', border: `1.6px solid ${INK}`, background: '#fff', padding: '0.6em 0.9em 0.9em', borderBottomRightRadius: '14px 8px' }}>
                {g.title && <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '1.15em', textDecoration: 'underline', textUnderlineOffset: '3px', lineHeight: 1.25, marginBottom: '0.55em' }}>{g.title}</div>}
                {g.rows.map((r, i) => {
                    const rank = /^\d+$/.test(r[0]?.trim() ?? '') ? r[0].trim() : String(i + 1);
                    return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.45em', marginTop: i ? '0.5em' : 0 }}>
                            <span style={{ flexShrink: 0, width: '1.35em', height: '1.35em', border: `1.3px solid ${INK}`, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85em', fontWeight: 700 }}>{rank}</span>
                            <span>{restOf(r).join('—')}</span>
                        </div>
                    );
                })}
                {g.note && <div style={{ marginTop: '0.6em', fontSize: '0.85em', fontStyle: 'italic' }}>{g.note}</div>}
            </div>
        </div>
    );
}

/** モニター画面の申込フォーム: 太い縁 + 台、ラジオボタンの丸い枠 (公式の Orientation Sessions) */
function ScreenForm({ g }: { g: TableG }) {
    const BEZEL = '#3a3a3a';
    return (
        <div>
            <div style={{ border: `7px solid ${BEZEL}`, borderRadius: '6px', background: '#fff', padding: '0.5em 0.8em 0.7em', ...EXACT }}>
                {g.title && <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '1.12em', lineHeight: 1.2 }}>{g.title}</div>}
                {g.headers?.[0] && <div style={{ fontFamily: SERIF, fontSize: '0.92em', marginBottom: '0.35em' }}>{g.headers[0]}</div>}
                {g.rows.map((r, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4em', marginTop: '0.3em' }}>
                        <span style={{ flexShrink: 0, width: '0.85em', height: '0.85em', borderRadius: '50%', border: `1px solid ${INK}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ width: '0.4em', height: '0.4em', borderRadius: '50%', background: INK, ...EXACT }} />
                        </span>
                        <span style={{ border: `1px solid ${INK}`, borderRadius: '999px', padding: '0 0.7em', fontFamily: SERIF, fontSize: '0.95em' }}>{restOf(r).join(' — ')}</span>
                    </div>
                ))}
                {g.note && <div style={{ fontFamily: SERIF, fontSize: '0.9em', marginTop: '0.55em', lineHeight: 1.2 }}>{g.note}</div>}
            </div>
            <div style={{ width: '22%', height: '10px', margin: '0 auto', background: BEZEL, ...EXACT }} />
            <div style={{ width: '40%', height: '5px', margin: '0 auto', background: BEZEL, borderRadius: '2px', ...EXACT }} />
        </div>
    );
}

function BarChart({ g }: { g: Extract<Graphic, { kind: 'bar' }> }) {
    const W = 300, H = 210, left = 34, right = 10, top = 34, bottom = 40;
    const plotW = W - left - right, plotH = H - top - bottom;
    const ticks: number[] = [];
    for (let v = g.min; v <= g.max + 1e-9; v += g.step) ticks.push(Math.round(v * 100) / 100);
    const y = (v: number) => top + plotH - ((v - g.min) / (g.max - g.min)) * plotH;
    const slot = plotW / g.bars.length;
    return (
        <div style={{ border: INNER, padding: '0.3em', background: '#fff' }}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block', maxWidth: '100%', height: 'auto', fontFamily: 'Arial, Helvetica, sans-serif' }}>
                {g.title && <text x={W / 2} y={18} textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{g.title}</text>}
                {ticks.map((v) => (
                    <g key={v}>
                        <line x1={left} x2={W - right} y1={y(v)} y2={y(v)} stroke={INK} strokeWidth="0.8" />
                        <text x={left - 5} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill={INK}>{v}</text>
                    </g>
                ))}
                {g.bars.map((b, i) => {
                    const bw = slot * 0.55, x = left + slot * i + (slot - bw) / 2;
                    const words = b.label.split(' ');
                    const mid = Math.ceil(words.length / 2);
                    const lines = words.length > 2 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [b.label];
                    return (
                        <g key={i}>
                            <rect x={x} y={y(b.value)} width={bw} height={y(g.min) - y(b.value)} fill={INK} />
                            {lines.map((ln, k) => (
                                <text key={k} x={left + slot * i + slot / 2} y={H - bottom + 14 + k * 12} textAnchor="middle" fontSize="10.5" fill={INK}>{ln}</text>
                            ))}
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

/** 円グラフ (公式では見ていないが、旧い回のデータが使っている)。白黒で濃淡を変える */
function PieChart({ g }: { g: Extract<Graphic, { kind: 'pie' }> }) {
    const shades = ['#111', '#555', '#888', '#BBB', '#DDD', '#fff'];
    const cx = 100, cy = 100, r = 80;
    let acc = 0;
    const total = g.slices.reduce((a, s) => a + s.pct, 0) || 100;
    const pt = (deg: number, rr: number) => { const a = ((deg - 90) * Math.PI) / 180; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
    return (
        <div style={{ display: 'flex', gap: '1em', alignItems: 'center', border: INNER, padding: '0.5em', background: '#fff' }}>
            <svg viewBox="0 0 200 200" width="160" height="160" style={{ flexShrink: 0 }}>
                {g.slices.map((s, i) => {
                    const st = (acc / total) * 360; acc += s.pct; const en = (acc / total) * 360;
                    const [x1, y1] = pt(st, r), [x2, y2] = pt(en, r);
                    return <path key={i} d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${en - st > 180 ? 1 : 0} 1 ${x2} ${y2} Z`} fill={shades[i % shades.length]} stroke={INK} strokeWidth="1" />;
                })}
            </svg>
            <div style={{ fontFamily: PAPER_FONT, color: INK }}>
                {g.slices.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.4em', alignItems: 'center' }}>
                        <span style={{ width: '0.8em', height: '0.8em', border: INNER, background: shades[i % shades.length], ...EXACT }} />
                        {s.label} ({s.pct}%)
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function ToeicGraphic({ graphic, compact }: { graphic: Graphic; compact?: boolean }) {
    return (
        <div style={{ display: compact || (graphic.kind === 'table' && (graphic.look ?? 'plain') !== 'plain') ? 'block' : 'inline-block', width: compact ? '100%' : undefined, fontFamily: PAPER_FONT, fontSize: '1em', color: INK, ...EXACT }}>
            {graphic.kind === 'table' && (() => {
                const look = graphic.look ?? 'plain';
                if (look === 'plain') return <TableChart g={graphic} wide={compact} />;
                // 絵は画面版では幅を決めて置く (印刷版は段の幅いっぱい)
                const box = { width: compact ? '100%' : 'min(400px, 100%)' };
                return (
                    <div style={box}>
                        {look === 'plan' && <PlanChart g={graphic} />}
                        {look === 'flow' && <FlowChart g={graphic} />}
                        {look === 'ranked' && <RankedPage g={graphic} />}
                        {look === 'screen' && <ScreenForm g={graphic} />}
                    </div>
                );
            })()}
            {graphic.kind === 'bar' && <BarChart g={graphic} />}
            {graphic.kind === 'pie' && <PieChart g={graphic} />}
            {graphic.kind === 'map' && (
                // 線画は二重枠 (公式の製品図と同じ)
                <div style={{ border: `3px double ${INK}`, padding: '0.4em', background: '#fff' }}>
                    {graphic.title && <div style={{ fontWeight: 700, textAlign: 'center', marginBottom: '0.3em' }}>{graphic.title}</div>}
                    <div className="p1pic" style={{ width: compact ? '70mm' : '260px', aspectRatio: '4/3' }}
                        dangerouslySetInnerHTML={{ __html: graphic.svg.replace('<svg ', "<svg width='100%' height='100%' preserveAspectRatio='xMidYMid meet' ") }} />
                </div>
            )}
        </div>
    );
}
