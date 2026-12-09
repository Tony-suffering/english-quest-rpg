'use client';
/**
 * 151体の絵を一覧で見るページ(開発室 魅力 > 立ち絵の個性 の席、2026-12-09)。
 * 絵の事実(どの絵が旅に出るか・大きさ・重さ・いちばん近い子)は scripts/duel-art-audit.mjs が測って src/data/duel-art-audit.json に置く。
 * 「人物・背景・札」「絵の決まりと足りない絵」は Other.tsx(元は src/data/duel-art-plan.ts)。
 * 本人が押す印は /duel-studio に g:<図鑑番号> で残る(redo = 描き直す / low = 質が低い / similar = 似すぎ / ok = よい)。
 */
import { useMemo, useState } from 'react';
import AUDIT from '@/data/duel-art-audit.json';
import DEX from '@/data/monster-dex.json';
import { GOLD, INK, LINE, SUB, useStore } from '../Shell';
import Other from './Other';

type Mon = { id: string; no: number; name: string; type: string; land: number; line: number; stage: number; rarity: string; shown: string; src: string; has: boolean; hasSmall: boolean; w?: number; h?: number; kb?: number; near?: { id: string; score: number; line: boolean } };
type Pair = { a: string; b: string; same: boolean; tone: number; shape: number; score: number; line: boolean };
const A = AUDIT as unknown as { made: string; rule: string; mons: Mon[]; pairs: Pair[] };
const T = (DEX as unknown as { types: Record<string, { ja: string; color: string }>; lands: Record<string, string> });
const BY = Object.fromEntries(A.mons.map(m => [m.id, m]));
const SMALL = 300;
const RARE: Record<string, string> = { partner: '相棒', rare: 'めずらしい', legend: '伝説', myth: '幻' };
const MARKS = [
    ['redo', '描き直す', '#B91C1C', '#FEE2E2'],
    ['low', '質が低い', '#C2410C', '#FFEDD5'],
    ['similar', '似すぎ', '#7C3AED', '#EDE9FE'],
    ['ok', 'よい', '#047857', '#ECFDF5'],
] as const;
type Mark = typeof MARKS[number][0];
const markName = Object.fromEntries(MARKS.map(m => [m[0], m[1]])) as Record<Mark, string>;
const isSmall = (m: Mon) => !!m.w && !!m.h && Math.min(m.w, m.h) < SMALL;

export default function Page() {
    const { data, put } = useStore();
    const [land, setLand] = useState<string>('500');
    const [only, setOnly] = useState<'all' | 'marked' | 'none' | 'small' | 'study'>('all');
    const [view, setView] = useState<'mons' | 'other' | 'plan'>('mons');
    const [shadow, setShadow] = useState(false);
    const [copied, setCopied] = useState(false);
    const mark = (id: string) => (data[`g:${id}`] || '') as Mark | '';

    const list = useMemo(() => A.mons.filter(m => (land === 'all' || String(m.land) === land)
        && (only === 'all' || (only === 'marked' && mark(m.id)) || (only === 'none' && !mark(m.id)) || (only === 'small' && isSmall(m)) || (only === 'study' && m.src === 'study'))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [land, only, data]);

    const counts = MARKS.map(([k, t, c]) => ({ k, t, c, n: A.mons.filter(m => mark(m.id) === k).length }));
    const copy = async () => {
        const L = ['# 151体の絵の印(開発室 /word-duel/admin/art)'];
        for (const [k, t] of MARKS) { const ms = A.mons.filter(m => mark(m.id) === k); if (ms.length) L.push(`${t} ${ms.length}: ${ms.map(m => `${m.id}${m.name}`).join(' ')}`); }
        if (L.length === 1) L.push('(まだ印はありません)');
        try { await navigator.clipboard.writeText(L.join('\n')); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { /* 写せない端末では何もしない */ }
    };
    const chip = (on: boolean, t: string, f: () => void, key: string) => <button key={key} onClick={f} style={{ border: `1px solid ${on ? GOLD : LINE}`, background: on ? '#FEF9E7' : '#fff', color: INK, borderRadius: 99, padding: '5px 12px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', minHeight: 32 }}>{t}</button>;
    const img = (m: Mon, size: number) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={m.shown} alt={m.name} loading="lazy" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain', filter: shadow ? 'brightness(0)' : 'none', display: 'block', margin: '0 auto' }} />
    );

    return (
        <div style={{ maxWidth: 1180, display: 'grid', gap: 14 }}>
            <header style={{ background: '#fff', border: `1px solid ${LINE}`, borderLeft: '6px solid #DB2777', borderRadius: 16, padding: '16px 18px' }}>
                <div style={{ fontSize: 12, color: SUB, fontWeight: 800, letterSpacing: 1 }}>1体ずつの魅力 ・ 立ち絵の個性</div>
                <h1 style={{ fontSize: 24, fontWeight: 900, margin: '2px 0 8px' }}>旅の絵</h1>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.75, color: '#44403c' }}>
                    旅に出る絵をそのまま並べた。151体は1体ずつ <b>描き直す・質が低い・似すぎ・よい</b> を押すと残る。「影だけ」にすると、色を抜いた形で見分けがつくかを見られる。
                </p>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10, fontSize: 12.5, color: SUB }}>
                    <span>絵がある <b style={{ color: INK }}>{A.mons.filter(m => m.has).length}</b> / 151</span>
                    <span>study-monster の絵 <b style={{ color: INK }}>{A.mons.filter(m => m.src === 'study').length}</b></span>
                    <span>短い辺が{SMALL}未満 <b style={{ color: '#C2410C' }}>{A.mons.filter(isSmall).length}</b></span>
                    {counts.map(c => <span key={c.k}>{c.t} <b style={{ color: c.c }}>{c.n}</b></span>)}
                </div>
                <p style={{ margin: '8px 0 0', fontSize: 11.5, color: '#a8a29e', lineHeight: 1.6 }}>測った日 {A.made}。{A.rule}。測り直すときは node scripts/duel-art-audit.mjs</p>
            </header>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {([['mons', '151体'], ['other', '人物・背景・札'], ['plan', '絵の決まりと足りない絵']] as const).map(([k, t]) => <button key={k} onClick={() => setView(k)} style={{ border: `2px solid ${view === k ? '#DB2777' : LINE}`, background: view === k ? '#FDF2F8' : '#fff', color: INK, borderRadius: 12, padding: '8px 16px', fontSize: 14, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', minHeight: 40 }}>{t}</button>)}
            </div>
            {view !== 'mons' ? <Other view={view} /> : <>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {[['500', T.lands['500']], ['600', T.lands['600']], ['700', T.lands['700']], ['800', T.lands['800']], ['900', T.lands['900']], ['all', '全部の土地']].map(([k, t]) => chip(land === k, t, () => setLand(k), `l${k}`))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {([['all', '全部'], ['none', 'まだ印なし'], ['marked', '印つき'], ['small', '小さい絵'], ['study', 'study-monster の絵']] as const).map(([k, t]) => chip(only === k, t, () => setOnly(k), `o${k}`))}
                {chip(shadow, shadow ? '影だけ(戻す)' : '影だけ', () => setShadow(s => !s), 'shadow')}
                <button onClick={copy} style={{ marginLeft: 'auto', border: `1px solid ${LINE}`, background: '#fff', color: INK, borderRadius: 10, padding: '6px 12px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', minHeight: 32 }}>{copied ? '写した' : '印を文で写す'}</button>
            </div>
            <div style={{ fontSize: 12.5, color: SUB }}>{list.length}体</div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(168px, 1fr))', gap: 10 }}>
                {list.map(m => {
                    const ty = T.types[m.type], mk = mark(m.id), nb = m.near && BY[m.near.id];
                    return (
                        <div key={m.id} id={m.id} data-mon={m.id} style={{ background: '#fff', border: `1px solid ${mk ? MARKS.find(x => x[0] === mk)![2] : LINE}`, borderRadius: 14, padding: 10, display: 'grid', gap: 6 }}>
                            <div style={{ background: '#FAFAF9', borderRadius: 10, padding: 6 }}>{img(m, 132)}</div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                                <span style={{ fontSize: 11, color: SUB, fontWeight: 800 }}>{m.no}</span>
                                <b style={{ fontSize: 14.5 }}>{m.name}</b>
                                <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 900, color: '#fff', background: ty.color, borderRadius: 5, padding: '1px 6px' }}>{ty.ja}</span>
                            </div>
                            <div style={{ fontSize: 11.5, color: SUB, lineHeight: 1.55 }}>
                                {T.lands[String(m.land)] || m.land} ・ 進化{m.stage}段目{RARE[m.rarity] ? ` ・ ${RARE[m.rarity]}` : ''}<br />
                                <span style={{ color: isSmall(m) ? '#C2410C' : SUB, fontWeight: isSmall(m) ? 800 : 400 }}>{m.w}x{m.h}</span> ・ {m.kb}KB{m.src === 'study' ? ' ・ study-monster' : ''}
                                {nb && <><br />近い子 <a href={`#${nb.id}`} onClick={() => { if (land !== 'all' && String(nb.land) !== land) setLand('all'); if (only !== 'all') setOnly('all'); }} style={{ color: INK, fontWeight: 700 }}>{nb.no} {nb.name}</a>({m.near!.score}{m.near!.line ? '・同じ系統' : ''})</>}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                                {MARKS.map(([k, t, c, bg]) => <button key={k} onClick={() => put(`g:${m.id}`, mk === k ? '' : k)} style={{ border: `1px solid ${mk === k ? c : LINE}`, background: mk === k ? bg : '#fff', color: mk === k ? c : '#a8a29e', borderRadius: 99, padding: '4px 0', fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', minHeight: 30 }}>{t}</button>)}
                            </div>
                        </div>
                    );
                })}
            </div>

            <section style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 16, padding: '14px 16px' }}>
                <h2 style={{ fontSize: 17, fontWeight: 900, margin: '0 0 4px' }}>機械がいちばん近いと見た30組</h2>
                <p style={{ margin: '0 0 10px', fontSize: 12.5, color: SUB, lineHeight: 1.6 }}>数字が小さいほど似ている(0 で同じ絵)。同じ系統(進化の前後)が似ているのは自然。系統が違うのに近い組が「似すぎ」の候補。機械は形と明るさしか見ていないので、決めるのは目で。</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 8 }}>
                    {A.pairs.map(p => { const a = BY[p.a], b = BY[p.b]; return (
                        <div key={p.a + p.b} style={{ border: `1px solid ${LINE}`, borderRadius: 12, padding: 8, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 6, background: p.line ? '#FAFAF9' : '#fff' }}>
                            <div style={{ textAlign: 'center', fontSize: 11.5 }}>{img(a, 84)}<span>{a.no} {a.name}</span>{mark(a.id) && <div style={{ color: SUB }}>{markName[mark(a.id) as Mark]}</div>}</div>
                            <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 900, color: p.line ? SUB : '#7C3AED' }}>{p.score}<div style={{ fontSize: 10.5, fontWeight: 600, color: SUB }}>{p.same ? '同じ絵' : p.line ? '同じ系統' : '別の系統'}</div></div>
                            <div style={{ textAlign: 'center', fontSize: 11.5 }}>{img(b, 84)}<span>{b.no} {b.name}</span>{mark(b.id) && <div style={{ color: SUB }}>{markName[mark(b.id) as Mark]}</div>}</div>
                        </div>); })}
                </div>
            </section>
            </>}
        </div>
    );
}
