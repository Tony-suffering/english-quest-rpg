'use client';

/**
 * カード対戦(単語パック)の街の、建物の中で開く画面。
 * 本人(2026-11-30)「それぞれの建物にもっとちゃんと本格的な機能がないと、はりぼてだよね？」
 *   - 依頼所: きょうの依頼(board)・戦績(ledger)
 *   - 印刷室: 来た日の暦(calendar)
 *   - 物語と鞄の家: 鞄の中(bag。1語ずつ聞ける、順に聞ける)・話す(talk)
 *   - 練習場: 意味当て(drill)・聞き取り(ear)。鞄の言葉から10問。進み具合(糸)は変えない。最高記録だけ残す
 * 鞄の言葉を順に聞くときは、1語ごとに間をあける(口に出してまねる時間)。
 * iwasaki とトニオラボで同じファイルを置く。
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { jw } from '@/lib/duel-journey';

type Lang = 'ja' | 'en';
export type PWord = { id: string; word: string; ja: string; text?: string; lineJa?: string };
export type TownStats = { win: number; lose: number; streak: number; best: number; matches: number; lv: number; hall: number; total: number };
export type PanelKind = 'board' | 'ledger' | 'calendar' | 'bag' | 'drill' | 'ear' | 'talk' | 'note';

const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 保存できない端末 */ } };
const drillKey = (pack: string) => `duel:drill:v1:${pack}`;
export const drillBest = (pack: string) => load<{ drill: number; ear: number; plays: number }>(drillKey(pack), { drill: 0, ear: 0, plays: 0 });
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shuffle = <T,>(a: T[]) => a.map(x => ({ x, r: Math.random() })).sort((p, q) => p.r - q.r).map(p => p.x);

const plate: React.CSSProperties = { background: 'linear-gradient(180deg, rgba(42,31,8,0.94), rgba(20,14,4,0.97))', border: '1.5px solid #D4AF37', borderRadius: 14, boxShadow: '0 16px 44px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(255,242,168,0.14)' };
const goldBtn: React.CSSProperties = { border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, borderRadius: 12, cursor: 'pointer' };
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';

export function TownPanel({ kind, title, lang, packId, onClose, children, stats, words, choices, say, talk, note }: {
    kind: PanelKind; title: string; lang: Lang; packId: string; onClose: () => void; children?: React.ReactNode;
    stats?: TownStats; words?: PWord[]; choices?: (id: string) => string[]; say?: (id: string) => void;
    talk?: { name: string; art: string; text: string }; note?: string;
}) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
    return (
        <div data-town-panel={kind} onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(6,4,2,0.84)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
            <div onClick={e => e.stopPropagation()} style={{ ...plate, width: '100%', maxWidth: kind === 'ledger' || kind === 'bag' ? 620 : 540, maxHeight: '94dvh', overflowY: 'auto', padding: '16px 18px 18px', color: '#fff' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 2, color: '#FFF6C8' }}>{title}</div>
                    <button data-act="panel-close" onClick={onClose} style={{ marginLeft: 'auto', border: '1.5px solid #D4AF37', background: 'rgba(20,14,4,0.8)', color: '#FFF2A8', fontWeight: 900, fontSize: 13, borderRadius: 10, padding: '6px 14px', cursor: 'pointer' }}>{J('部屋へ戻る', 'Back')}</button>
                </div>
                {kind === 'board' && children}
                {kind === 'note' && <div style={{ fontSize: 15.5, lineHeight: 1.8, color: '#FFFDF2', padding: '8px 2px 4px' }}>{note}</div>}
                {kind === 'talk' && talk && (
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '6px 2px' }}>
                        <div style={{ width: 84, height: 84, borderRadius: 14, flexShrink: 0, border: '2px solid #D4AF37', background: `#1B1408 center 14% / cover no-repeat url(${talk.art})` }} />
                        <div><div style={{ fontSize: 13, fontWeight: 900, color: '#F6C85F' }}>{talk.name}</div><div style={{ fontSize: 17, lineHeight: 1.7, color: '#FFFDF2' }}>{talk.text}</div></div>
                    </div>
                )}
                {kind === 'ledger' && stats && <Ledger s={stats} packId={packId} J={J} />}
                {kind === 'calendar' && <Calendar packId={packId} J={J} lang={lang} />}
                {kind === 'bag' && words && <Bag words={words} say={say} J={J} />}
                {(kind === 'drill' || kind === 'ear') && words && choices && <Drill key={kind} ear={kind === 'ear'} words={words} choices={choices} say={say} packId={packId} J={J} onClose={onClose} />}
            </div>
        </div>
    );
}

type JJ = (ja: string, en: string) => string;

function Ledger({ s, packId, J }: { s: TownStats; packId: string; J: JJ }) {
    const b = drillBest(packId), days = load<string[]>(`duel:days:v1:${packId}`, []).length, n = s.win + s.lose;
    const rows: [string, string, string?][] = [
        [J('勝ち', 'Wins'), String(s.win)], [J('負け', 'Losses'), String(s.lose)], [J('勝った割合', 'Win rate'), n ? `${Math.round(s.win / n * 100)}%` : '-'],
        [J('いまの連勝', 'Streak'), String(s.streak)], [J('最高の連勝', 'Best streak'), String(s.best)], [J('次の相手', 'Next rival'), `Lv ${s.lv}`],
        [J('おぼえた言葉', 'Words learned'), String(s.hall), `/ ${s.total}`], [J('開いた日', 'Days played'), String(days)], [J('対戦した回数', 'Matches'), String(s.matches)],
        [J('意味当ての最高', 'Best: meanings'), `${b.drill}`, '/ 10'], [J('聞き取りの最高', 'Best: listening'), `${b.ear}`, '/ 10'], [J('練習場に通った回数', 'Drills played'), String(b.plays)],
    ];
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
            {rows.map(([k, v, u]) => (
                <div key={k} data-ledger style={{ border: '1px solid rgba(212,175,55,0.5)', borderRadius: 10, padding: '9px 12px', background: 'rgba(255,246,200,0.05)' }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#D8CBA0' }}>{k}</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, color: '#FFF6C8', lineHeight: 1.15 }}>{v}{u && <span style={{ fontSize: 13, color: '#F6C85F', marginLeft: 4 }}>{u}</span>}</div>
                </div>
            ))}
        </div>
    );
}

function Calendar({ packId, J, lang }: { packId: string; J: JJ; lang: Lang }) {
    const days = useMemo(() => new Set(load<string[]>(`duel:days:v1:${packId}`, [])), [packId]);
    const [off, setOff] = useState(0);
    const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + off, 1), last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lead = first.getDay();
    let run = 0; for (const d = new Date(); days.has(ymd(d)); d.setDate(d.getDate() - 1)) run++;
    const inMonth = Array.from({ length: last }, (_, i) => ymd(new Date(first.getFullYear(), first.getMonth(), i + 1))).filter(d => days.has(d)).length;
    const nav: React.CSSProperties = { border: '1.5px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 900, borderRadius: 8, padding: '3px 12px', cursor: 'pointer', fontSize: 15 };
    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <button onClick={() => setOff(o => o - 1)} style={nav}>‹</button>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, color: '#FFF6C8', minWidth: 110, textAlign: 'center' }}>{lang === 'ja' ? `${first.getFullYear()}年 ${first.getMonth() + 1}月` : first.toLocaleString('en', { month: 'long', year: 'numeric' })}</div>
                <button onClick={() => setOff(o => Math.min(0, o + 1))} disabled={off >= 0} style={{ ...nav, opacity: off >= 0 ? 0.35 : 1 }}>›</button>
                <div style={{ marginLeft: 'auto', fontSize: 13, color: '#D8CBA0', textAlign: 'right' }}>{J(`この月 ${inMonth} 日 ・ ぜんぶで ${days.size} 日`, `${inMonth} this month, ${days.size} in all`)}<br />{J(`きょうまで ${run} 日つづき`, `${run} in a row`)}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
                {(lang === 'ja' ? ['日', '月', '火', '水', '木', '金', '土'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((w, i) => <div key={i} style={{ textAlign: 'center', fontSize: 11, fontWeight: 800, color: i === 0 ? '#FB7185' : '#D8CBA0' }}>{w}</div>)}
                {Array.from({ length: lead }, (_, i) => <div key={`e${i}`} />)}
                {Array.from({ length: last }, (_, i) => { const d = ymd(new Date(first.getFullYear(), first.getMonth(), i + 1)), on = days.has(d), today = d === ymd(now);
                    return <div key={d} data-day={on ? 'on' : 'off'} style={{ aspectRatio: '1 / 1', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, fontFamily: serif, fontWeight: 900, fontSize: 15, color: on ? '#2A1F08' : 'rgba(255,255,255,0.55)', background: on ? 'linear-gradient(180deg, #FFF6C8, #F6C85F)' : 'rgba(255,255,255,0.06)', border: today ? '2px solid #FFF6C8' : '1px solid rgba(212,175,55,0.25)' }}>{i + 1}</div>; })}
            </div>
        </div>
    );
}

function Bag({ words, say, J }: { words: PWord[]; say?: (id: string) => void; J: JJ }) {
    const [cur, setCur] = useState(-1);
    const [show, setShow] = useState(true);
    const tm = useRef(0);
    useEffect(() => () => window.clearTimeout(tm.current), []);
    const GAP = 4200;   // 1語ごとの間。口に出してまねる時間
    const play = (i: number) => { window.clearTimeout(tm.current); if (i >= words.length) { setCur(-1); return; } setCur(i); say?.(words[i].id); document.querySelector(`[data-bag="${i}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); tm.current = window.setTimeout(() => play(i + 1), GAP); };
    const stop = () => { window.clearTimeout(tm.current); setCur(-1); };
    if (!words.length) return <div style={{ fontSize: 15, color: '#FFFDF2', padding: 8 }}>{J(jw('鞄は空。依頼を受けると、言葉が入る。'), 'Your bag is empty.')}</div>;
    return (
        <div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                <button data-act="bag-play" onClick={() => cur >= 0 ? stop() : play(0)} style={{ ...goldBtn, fontSize: 15, padding: '8px 18px' }}>{cur >= 0 ? J('止める', 'Stop') : J('順に聞く', 'Play all')}</button>
                <button onClick={() => setShow(s => !s)} style={{ border: '1.5px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 800, fontSize: 13, borderRadius: 10, padding: '7px 12px', cursor: 'pointer' }}>{show ? J('意味を隠す', 'Hide meanings') : J('意味を出す', 'Show meanings')}</button>
                <span style={{ fontSize: 12.5, color: '#D8CBA0' }}>{J(`${words.length} 語。聞いたら、間のあいだに口に出す。`, `${words.length} words. Say each one in the gap.`)}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 6 }}>
                {words.map((w, i) => (
                    <button key={w.id} data-bag={i} onClick={() => { stop(); say?.(w.id); }} style={{ textAlign: 'left', display: 'flex', alignItems: 'baseline', gap: 10, padding: '8px 12px', borderRadius: 10, cursor: 'pointer', color: '#fff', border: `1.5px solid ${cur === i ? '#FFF6C8' : 'rgba(212,175,55,0.4)'}`, background: cur === i ? 'rgba(246,200,95,0.28)' : 'rgba(255,246,200,0.05)' }}>
                        <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 19, color: '#FFF6C8' }}>{w.word}</span>
                        <span style={{ fontSize: 13.5, color: '#E9DFC0', visibility: show ? 'visible' : 'hidden' }}>{w.ja}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function Drill({ ear, words, choices, say, packId, J, onClose }: { ear: boolean; words: PWord[]; choices: (id: string) => string[]; say?: (id: string) => void; packId: string; J: JJ; onClose: () => void }) {
    const make = () => shuffle(words).slice(0, 10).map(w => ({ w, opts: choices(w.id) }));
    const [qs, setQs] = useState(make);
    const [i, setI] = useState(0);
    const [pick, setPick] = useState<string | null>(null);
    const [ok, setOk] = useState(0);
    const [miss, setMiss] = useState<PWord[]>([]);
    const tm = useRef(0);
    const cur = qs[i], done = i >= qs.length;
    useEffect(() => { if (cur) say?.(cur.w.id); }, [i, qs]);   // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => () => window.clearTimeout(tm.current), []);
    useEffect(() => {
        if (!done || !qs.length) return;
        const b = drillBest(packId); save(drillKey(packId), { drill: ear ? b.drill : Math.max(b.drill, ok), ear: ear ? Math.max(b.ear, ok) : b.ear, plays: b.plays + 1 });
    }, [done]);   // eslint-disable-line react-hooks/exhaustive-deps
    if (words.length < 4) return <div style={{ fontSize: 15, color: '#FFFDF2', padding: 8 }}>{J(jw('鞄の言葉が4つより少ない。依頼を受けて、言葉を増やそう。'), 'You need at least four words in your bag.')}</div>;
    const answer = (o: string) => { if (pick) return; setPick(o); const right = o === cur.w.ja; if (right) setOk(n => n + 1); else setMiss(m => [...m, cur.w]); tm.current = window.setTimeout(() => { setPick(null); setI(n => n + 1); }, right ? 650 : 1500); };
    if (done) return (
        <div data-drill-done style={{ textAlign: 'center', padding: '8px 0 2px' }}>
            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 54, color: '#FFF6C8', lineHeight: 1 }}>{ok}<span style={{ fontSize: 20, color: '#F6C85F' }}> / {qs.length}</span></div>
            <div style={{ fontSize: 13, color: '#D8CBA0', marginTop: 6 }}>{J(`最高 ${Math.max(ok, ear ? drillBest(packId).ear : drillBest(packId).drill)} / 10`, `Best ${Math.max(ok, ear ? drillBest(packId).ear : drillBest(packId).drill)} / 10`)}</div>
            {miss.length > 0 && (
                <div style={{ marginTop: 12, textAlign: 'left' }}>
                    <div style={{ fontSize: 12, fontWeight: 900, color: '#F6C85F', marginBottom: 4 }}>{J('外した言葉(押すと聞ける)', 'Missed (tap to hear)')}</div>
                    {miss.map(w => <button key={w.id} onClick={() => say?.(w.id)} style={{ display: 'flex', width: '100%', gap: 10, alignItems: 'baseline', textAlign: 'left', padding: '6px 10px', marginTop: 4, borderRadius: 8, border: '1px solid rgba(212,175,55,0.4)', background: 'rgba(255,246,200,0.05)', color: '#fff', cursor: 'pointer' }}><span style={{ fontFamily: serif, fontWeight: 900, fontSize: 17, color: '#FFF6C8' }}>{w.word}</span><span style={{ fontSize: 13.5 }}>{w.ja}</span></button>)}
                </div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button data-act="drill-again" onClick={() => { setQs(make()); setI(0); setOk(0); setMiss([]); }} style={{ ...goldBtn, flex: 1, fontSize: 17, padding: '12px 0' }}>{J('もう1回', 'Again')}</button>
                <button onClick={onClose} style={{ flex: 1, border: '1.5px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 900, fontSize: 16, borderRadius: 12, padding: '12px 0', cursor: 'pointer' }}>{J('部屋へ戻る', 'Back')}</button>
            </div>
        </div>
    );
    return (
        <div data-drill={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#D8CBA0' }}>
                <span>{i + 1} / {qs.length}</span>
                <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}><div style={{ width: `${(i / qs.length) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #F6C85F, #FFF6C8)' }} /></div>
                <span>{J(`当たり ${ok}`, `${ok} right`)}</span>
            </div>
            <div style={{ textAlign: 'center', padding: '18px 0 14px' }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 40, color: '#FFF6C8', letterSpacing: 1, minHeight: 50 }}>{ear && !pick ? '? ? ?' : cur.w.word}</div>
                <button data-act="drill-say" onClick={() => say?.(cur.w.id)} style={{ marginTop: 8, border: '1.5px solid #D4AF37', background: 'transparent', color: '#FFF2A8', fontWeight: 800, fontSize: 13, borderRadius: 999, padding: '5px 16px', cursor: 'pointer' }}>{J('もう1回聞く', 'Hear it again')}</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8 }}>
                {cur.opts.map(o => { const right = o === cur.w.ja, shown = !!pick && (right || o === pick);
                    return <button key={o} data-opt={right ? 'right' : 'wrong'} onClick={() => answer(o)} style={{ padding: '12px 14px', borderRadius: 12, fontSize: 16, fontWeight: 800, textAlign: 'left', cursor: pick ? 'default' : 'pointer', color: '#fff', border: `2px solid ${shown ? (right ? '#34D399' : '#FB7185') : 'rgba(212,175,55,0.55)'}`, background: shown ? (right ? 'rgba(16,185,129,0.3)' : 'rgba(225,29,72,0.3)') : 'rgba(255,246,200,0.06)' }}>{o}</button>; })}
            </div>
        </div>
    );
}
