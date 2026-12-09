'use client';
/**
 * 絵のページの2つ目と3つ目: 151体以外で旅に出る絵(地図・背景・人物・札・バッジ)と、絵の決まり・足りない絵の一覧。
 * 本人が押すもの: 決まりの行ごとに 採用・やめる(g:rule.<番号>)、頭身の答え(g:style.note)、足りない絵ごとに 作る・作らない(g:want.<id>)。
 */
import AUDIT from '@/data/duel-art-audit.json';
import CONTRAST from '@/data/duel-art-contrast.json';
import { HOWTO, STYLE_ASK, STYLE_REFS, STYLE_RULES, WANTS } from '@/data/duel-art-plan';
import { GOLD, INK, LINE, SUB, useStore } from '../Shell';

type Scene = { kind: string; path: string | null; use: string; has: boolean; w?: number; h?: number; kb?: number };
const A = AUDIT as unknown as { made: string; scenes: Scene[]; glb: string[]; mons: { id: string; name: string; no: number; shown: string; w?: number; h?: number }[] };
const BY = Object.fromEntries(A.mons.map(m => [m.id, m]));
type CR = { id: string; name: string; ratio?: number; delta?: number; grade?: 'sink' | 'weak' | 'ok'; note?: string };
const CT = CONTRAST as unknown as { made: string; rule: string; fix: string; eye: Record<string, string>; lands: Record<string, { bg: string; mons: number; sink: number; weak: number; rows: CR[] }> };
const LAND_NAME: Record<string, string> = { 500: '森', 600: '港町', 700: '塔', 800: '峠', 900: '城' };
const KIND: [string, string][] = [['person', '人物'], ['map', '地図'], ['bg', '背景'], ['card', '札とバッジ'], ['shop', '売り場']];
const PRI = { A: ['#B91C1C', '#FEE2E2'], B: ['#92400E', '#FEF3C7'], C: ['#57534e', '#F5F5F4'] } as const;
const card: React.CSSProperties = { background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '14px 16px' };
const pill = (on: boolean, c: string, bg: string): React.CSSProperties => ({ border: `1px solid ${on ? c : LINE}`, background: on ? bg : '#fff', color: on ? c : '#a8a29e', borderRadius: 99, padding: '3px 12px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', minHeight: 30 });

// eslint-disable-next-line @next/next/no-img-element
const Pic = ({ src, h, alt }: { src: string; h: number; alt: string }) => <img src={src} alt={alt} loading="lazy" style={{ height: h, maxWidth: '100%', objectFit: 'contain', display: 'block', margin: '0 auto' }} />;

export default function Other({ view }: { view: 'other' | 'plan' }) {
    const { data, put, ready } = useStore();
    if (view === 'other') return (
        <div style={{ display: 'grid', gap: 14 }}>
            {KIND.map(([k, name]) => { const ss = A.scenes.filter(s => s.kind === k); if (!ss.length) return null; return (
                <section key={k} style={card}>
                    <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 10px' }}>{name} <span style={{ fontSize: 12.5, color: SUB, fontWeight: 700 }}>{ss.filter(s => s.has).length} / {ss.length}</span></h2>
                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${k === 'person' ? 150 : 180}px, 1fr))`, gap: 10 }}>
                        {ss.map((s, i) => (
                            <div key={i} data-scene={s.path || 'none'} style={{ border: `1px solid ${s.has ? LINE : '#FECACA'}`, borderRadius: 12, padding: 8, background: s.has ? '#FAFAF9' : '#FEF2F2', display: 'grid', gap: 6, alignContent: 'start' }}>
                                {s.has && s.path ? <Pic src={s.path} h={k === 'person' ? 200 : 160} alt={s.use} /> : <div style={{ height: k === 'person' ? 200 : 160, display: 'grid', placeItems: 'center', color: '#B91C1C', fontWeight: 800, fontSize: 13 }}>絵が無い</div>}
                                <div style={{ fontSize: 12, lineHeight: 1.55, color: INK }}>{s.use}</div>
                                {s.has && <div style={{ fontSize: 11, color: s.h && s.h < 400 && k === 'person' ? '#C2410C' : SUB, fontWeight: s.h && s.h < 400 && k === 'person' ? 800 : 400 }}>{s.w}x{s.h} ・ {s.kb}KB</div>}
                            </div>
                        ))}
                    </div>
                </section>); })}
            <section style={card}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 6px' }}>3D にした子 <span style={{ fontSize: 12.5, color: SUB, fontWeight: 700 }}>{A.glb.length} / 151</span></h2>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: '#44403c' }}>{A.glb.map(id => `${BY[id]?.no} ${BY[id]?.name}`).join('、')}(相棒の3系統)。森の野生は 0。</p>
            </section>
            <section style={card}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 4px' }}>戦いの背景で子が沈まないか(craft-02.2)</h2>
                <p style={{ margin: '0 0 8px', fontSize: 12.5, lineHeight: 1.7, color: SUB }}>{CT.made}。戦いと同じ背景・同じ明るさで、子の縁の色と、子が立つ所の背景の色を比べた(scripts/duel-art-contrast.mjs)。{CT.rule}。数字のあとに目で見た。</p>
                <div style={{ display: 'grid', gap: 8 }}>
                    {Object.entries(CT.lands).map(([land, L]) => (
                        <div key={land} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10, alignItems: 'start', borderTop: `1px solid ${LINE}`, paddingTop: 8 }}>
                            <div><Pic src={L.bg} h={64} alt={LAND_NAME[land]} /><div style={{ fontSize: 12, fontWeight: 800, textAlign: 'center', marginTop: 2 }}>{LAND_NAME[land]} {L.mons}体</div></div>
                            <div style={{ fontSize: 12.5, lineHeight: 1.65 }}>
                                <b style={{ color: L.sink ? '#B91C1C' : '#047857' }}>沈む {L.sink}</b> ・ 弱い {L.weak}
                                <div style={{ color: '#44403c' }}>{CT.eye[land]}</div>
                                {L.sink + L.weak > 0 && <div style={{ color: SUB }}>{L.rows.filter(r => r.grade && r.grade !== 'ok').slice(0, 10).map(r => `${r.name}${r.grade === 'sink' ? '(沈)' : ''}`).join('、')}</div>}
                            </div>
                        </div>))}
                </div>
                <p style={{ margin: '8px 0 0', fontSize: 12.5, lineHeight: 1.7, color: '#44403c' }}>{CT.fix}</p>
            </section>
            <p style={{ margin: 0, fontSize: 11.5, color: '#a8a29e' }}>測った日 {A.made}。旅のコード(Quest.tsx・PaintMap.tsx・Battle.tsx)の絵の道すじから拾った。森の外の地図は四角を並べて描いている(WalkMap)ので、絵のファイルは無い。</p>
        </div>
    );

    const sum = (p?: string) => WANTS.filter(w => !p || w.p === p).reduce((a, w) => a + w.n, 0);
    const make = WANTS.filter(w => data[`g:want.${w.id}`] === 'make');
    return (
        <div style={{ display: 'grid', gap: 14 }}>
            <section style={card}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 4px' }}>画風の基準にする3枚</h2>
                <p style={{ margin: '0 0 10px', fontSize: 12.5, color: SUB }}>絵を頼むときは、この3枚を見本として画像AIに渡す。</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                    {STYLE_REFS.map(r => <div key={r.path} style={{ border: `1px solid ${LINE}`, borderRadius: 12, padding: 8, background: '#FAFAF9', display: 'grid', gap: 6, alignContent: 'start' }}><Pic src={r.path} h={190} alt="" /><div style={{ fontSize: 12.5, lineHeight: 1.6 }}>{r.why}</div></div>)}
                </div>
            </section>
            <section style={card}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 8px' }}>画風の決まり(下書き)</h2>
                <div style={{ display: 'grid', gap: 6 }}>
                    {STYLE_RULES.map((t, i) => { const v = data[`g:rule.${i + 1}`] || ''; return (
                        <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 8, alignItems: 'start', padding: '6px 0', borderTop: i ? `1px dashed ${LINE}` : 0 }}>
                            <div style={{ fontSize: 13.5, lineHeight: 1.7 }}>{i + 1}. {t}</div>
                            <div style={{ display: 'flex', gap: 4 }}>
                                <button onClick={() => put(`g:rule.${i + 1}`, v === 'ok' ? '' : 'ok')} style={pill(v === 'ok', '#047857', '#ECFDF5')}>採用</button>
                                <button onClick={() => put(`g:rule.${i + 1}`, v === 'ng' ? '' : 'ng')} style={pill(v === 'ng', '#B91C1C', '#FEE2E2')}>やめる</button>
                            </div>
                        </div>); })}
                </div>
                <div style={{ marginTop: 10, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '8px 10px' }}>
                    <div style={{ fontSize: 13, lineHeight: 1.7, color: '#92400E' }}><b>決めてほしい</b> {STYLE_ASK}</div>
                    <textarea key={ready ? 'r' : 'l'} defaultValue={data['g:style.note'] || ''} onBlur={e => put('g:style.note', e.target.value.trim())} placeholder="答えを書く(4頭身 / 7〜8頭身 / ほか)。枠の外を押すと保存" style={{ width: '100%', boxSizing: 'border-box', marginTop: 6, border: `1px solid ${LINE}`, borderRadius: 10, padding: '6px 10px', fontSize: 13.5, fontFamily: 'inherit', background: '#fff', color: INK, minHeight: 44, resize: 'vertical' }} />
                </div>
            </section>
            <section style={card}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 8px' }}>絵を頼んでから旅に出すまで</h2>
                <ol style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6 }}>
                    {HOWTO.map(([h, t]) => <li key={h} style={{ fontSize: 13.5, lineHeight: 1.7 }}><b>{h}</b> {t}</li>)}
                </ol>
            </section>
            <section style={card}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 4px' }}>足りない絵(作る順)</h2>
                <p style={{ margin: '0 0 10px', fontSize: 12.5, color: SUB, lineHeight: 1.6 }}>
                    全部で {sum()} 枚(優先度A {sum('A')} ・ B {sum('B')} ・ C {sum('C')})。絵はお金がかかるので、作るのは本人が「作る」を押した行だけ。いま「作る」: {make.length ? `${make.length}行 ${make.reduce((a, w) => a + w.n, 0)}枚` : 'なし'}
                </p>
                <div style={{ display: 'grid', gap: 8 }}>
                    {WANTS.map((w, i) => { const v = data[`g:want.${w.id}`] || ''; const [pc, pb] = PRI[w.p]; return (
                        <div key={w.id} data-want={w.id} style={{ border: `1px solid ${v === 'make' ? '#A7F3D0' : LINE}`, background: v === 'make' ? '#F7FDF9' : '#fff', borderRadius: 12, padding: '10px 12px', display: 'grid', gap: 6 }}>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                                <span style={{ fontSize: 11.5, fontWeight: 900, color: pc, background: pb, borderRadius: 5, padding: '1px 6px' }}>{w.p}</span>
                                <b style={{ fontSize: 14.5 }}>{i + 1}. {w.what}</b>
                                <span style={{ fontSize: 12.5, color: SUB, fontWeight: 700 }}>{w.n}枚</span>
                            </div>
                            <div style={{ fontSize: 13, lineHeight: 1.65, color: '#44403c' }}>{w.why}</div>
                            {(w.ids || w.paths) && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {(w.ids || []).slice(0, 16).map(id => BY[id] && <div key={id} style={{ textAlign: 'center', fontSize: 10.5, color: SUB, width: 64 }}><Pic src={BY[id].shown} h={56} alt={BY[id].name} />{BY[id].name}</div>)}
                                {(w.paths || []).map(p => <div key={p} style={{ width: 52 }}><Pic src={p} h={72} alt="" /></div>)}
                            </div>}
                            <div style={{ display: 'flex', gap: 4 }}>
                                <button onClick={() => put(`g:want.${w.id}`, v === 'make' ? '' : 'make')} style={pill(v === 'make', '#047857', '#ECFDF5')}>作る</button>
                                <button onClick={() => put(`g:want.${w.id}`, v === 'skip' ? '' : 'skip')} style={pill(v === 'skip', '#57534e', '#F5F5F4')}>作らない</button>
                            </div>
                        </div>); })}
                </div>
                {(() => { const listed = new Set(WANTS.flatMap(w => w.ids || [])); const redo = A.mons.filter(m => ['redo', 'low', 'similar'].includes(data[`g:${m.id}`] || '') && !listed.has(m.id)); return (
                    <p style={{ margin: '10px 0 0', fontSize: 12.5, color: redo.length ? INK : GOLD, fontWeight: 700, lineHeight: 1.6 }}>
                        {redo.length ? `151体の一覧で 描き直す・質が低い・似すぎ を押した子(上に無いもの) ${redo.length}枚: ${redo.map(m => m.name).join('、')}` : '151体の一覧で 描き直す・質が低い・似すぎ を押した子は、ここに数が出る。'}
                    </p>); })()}
            </section>
        </div>
    );
}
