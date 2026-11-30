'use client';

/**
 * カード対戦(単語パック)の「続ける理由」の部品。DuelGame.tsx から呼ぶ。
 * 本人(2026-11-29)「990が究極ゴール。単語を覚えるだけだから、はまれば誰でも取れる。だから、はまらせるのが最大の仕事。どんな工夫をした? 足りない?」→「全部やって、完璧に」
 *   - Zukan         図鑑。990枚の枠が、糸にした札の絵で埋まっていく。まだの札は絵を出さない(通信を使わない・楽しみを残す)
 *   - Fray          ほつれ直し。糸にした言葉が、日をおいて戻ってくる。意味を当てれば締め直し、外せば鞄に戻る
 *   - DailyCard     きょうの1枚。日付で決まる1枚。全員同じ札
 *   - DistrictClear 地区クリア。自分の地区を縫い終えたとき。次の地区へ
 *   - countStep     どこまで進んだかを数える(とにおラボだけ。名前もメールも送らない。1つの端末で1回だけ)
 * 記録は全部、端末の中(localStorage)。このファイルは iwasaki とトニオラボで同じものを置く。
 */

import { useEffect, useMemo, useState } from 'react';

export type XCard = { id: string; word?: string; ja?: string; text: string; lineJa?: string; after?: string; band?: number; no: number | null; style?: string };
type Lang = 'ja' | 'en';

const GOLD = '#D4AF37';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const goldText: React.CSSProperties = { background: 'linear-gradient(180deg, #FFF6C8 0%, #F6C85F 45%, #B8941E 55%, #F6C85F 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' };
const btnMain: React.CSSProperties = { border: '2px solid #FFF6C8', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 18, borderRadius: 12, padding: '13px 30px', cursor: 'pointer', boxShadow: '0 8px 22px rgba(246,200,95,0.4)' };
const btnSub: React.CSSProperties = { border: '1.5px solid rgba(255,255,255,0.55)', background: 'rgba(30,24,14,0.85)', color: '#FFF8E2', fontWeight: 900, fontSize: 16, borderRadius: 12, padding: '12px 24px', cursor: 'pointer' };
const overlay: React.CSSProperties = { position: 'fixed', inset: 0, zIndex: 100000, overflowY: 'auto', background: 'radial-gradient(ellipse at 50% 30%, rgba(58,46,18,0.97), rgba(10,8,4,0.985) 75%)', color: '#FFF8E2' };

export const X_CSS = `
@keyframes dx-in { 0% { opacity: 0; transform: translateY(18px) scale(.96); } 100% { opacity: 1; transform: none; } }
@keyframes dx-pop { 0% { transform: scale(1.5); filter: brightness(2); } 100% { transform: scale(1); filter: brightness(1); } }
@keyframes dx-shake { 0%, 100% { transform: none; } 20% { transform: translateX(-8px) rotate(-2deg); } 40% { transform: translateX(8px) rotate(2deg); } 60% { transform: translateX(-5px); } 80% { transform: translateX(5px); } }
@keyframes dx-glow { 0%, 100% { box-shadow: 0 0 18px rgba(246,200,95,.35); } 50% { box-shadow: 0 0 34px rgba(246,200,95,.8); } }
@keyframes dx-thread { 0% { stroke-dashoffset: 400; } 100% { stroke-dashoffset: 0; } }
@keyframes dx-rain { 0% { transform: translateY(-20vh) rotate(0deg); opacity: 0; } 10% { opacity: 1; } 100% { transform: translateY(110vh) rotate(380deg); opacity: .9; } }
.dx-slot { transition: transform .15s ease; }
.dx-slot:hover { transform: translateY(-3px) scale(1.04); }
`;

const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 保存できない端末 */ } };
export const dayStr = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const onTonio = () => typeof window !== 'undefined' && /toniolab\.com$/.test(window.location.hostname);

// ── どこまで進んだかを数える ──
/** 1つの端末で、1つの段につき1回だけ送る。送るのは段の名前だけ */
export function countStep(step: string) {
    try {
        if (!onTonio()) return;
        const k = 'duel:count:v1';
        const sent = load<string[]>(k, []);
        if (sent.includes(step)) return;
        save(k, [...sent, step]);
        const body = JSON.stringify({ step });
        if (navigator.sendBeacon) navigator.sendBeacon('/duel-count', new Blob([body], { type: 'application/json' }));
        else fetch('/duel-count', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => { /* 数えられなくても遊べる */ });
    } catch { /* 数えられなくても遊べる */ }
}

/** 札1枚のページ(とにおラボだけにある)を人に送る */
export async function shareCard(c: XCard): Promise<'shared' | 'copied' | 'none'> {
    const url = `https://www.toniolab.com/word-duel/card/${c.id}`;
    const text = `${c.word} ― ${c.text}`;
    try {
        if (navigator.share) { await navigator.share({ title: 'WORD DUEL', text, url }); return 'shared'; }
        await navigator.clipboard.writeText(`${text}\n${url}`); return 'copied';
    } catch { return 'none'; }
}

// ── ほつれ: 糸にした言葉が、日をおいて戻ってくる ──
type FrayRec = { n: number; due: number };
const FRAY_DAYS = [1, 4, 14, 45, 120];   // 締め直すたびに、次に戻ってくるまでの日数がのびる
const DAY = 86400000;
const frayKey = (pack: string) => `duel:fray:v1:${pack}`;
/** 糸になっている言葉と台帳をそろえる。新しく糸になった言葉は、あした戻ってくる。前から糸だった言葉は、1〜4日にばらす(初日にまとめて来ないように) */
export function fraySync(pack: string, hallIds: string[], now = Date.now()) {
    const cur = load<Record<string, FrayRec>>(frayKey(pack), {});
    const first = Object.keys(cur).length === 0 && hallIds.length > 12;
    const next: Record<string, FrayRec> = {};
    hallIds.forEach((id, i) => { next[id] = cur[id] || { n: 0, due: now + DAY * (first ? 1 + (i % 4) : 1) }; });
    save(frayKey(pack), next);
    return next;
}
export function frayDue(pack: string, hallIds: string[], max = 5, now = Date.now()): string[] {
    const cur = load<Record<string, FrayRec>>(frayKey(pack), {});
    return hallIds.filter(id => cur[id] && cur[id].due <= now).sort((a, b) => cur[a].due - cur[b].due).slice(0, max);
}
export function frayMark(pack: string, id: string, ok: boolean, now = Date.now()) {
    const cur = load<Record<string, FrayRec>>(frayKey(pack), {});
    if (!ok) { delete cur[id]; save(frayKey(pack), cur); return; }
    const n = (cur[id]?.n || 0) + 1;
    cur[id] = { n, due: now + DAY * FRAY_DAYS[Math.min(n, FRAY_DAYS.length - 1)] };
    save(frayKey(pack), cur);
}
/** いちばん近いほつれまでの日数(無ければ null) */
export function frayNext(pack: string, now = Date.now()): number | null {
    const v = Object.values(load<Record<string, FrayRec>>(frayKey(pack), {}));
    if (!v.length) return null;
    return Math.max(0, Math.ceil((Math.min(...v.map(x => x.due)) - now) / DAY));
}

function ArtBox({ src, w, children, dim }: { src?: string; w: number; children?: React.ReactNode; dim?: boolean }) {
    return (
        <div style={{ position: 'relative', width: w, height: Math.round(w * 1.39), borderRadius: Math.max(6, w * 0.07), border: `${w > 120 ? 3 : 2}px solid ${GOLD}`, overflow: 'hidden', background: src ? `#1B1408 center 30% / cover no-repeat url(${src})` : 'linear-gradient(160deg, #2A2110, #120E07)', boxShadow: '0 10px 26px rgba(0,0,0,0.6)', filter: dim ? 'grayscale(1) brightness(.5)' : undefined, flexShrink: 0 }}>
            {children}
        </div>
    );
}

export function Fray({ cards, choices, art, onResult, onGo, lang }: { cards: XCard[]; choices: (c: XCard) => string[]; art: (c: XCard) => string | undefined; onResult: (id: string, ok: boolean) => void; onGo: () => void; lang: Lang }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const [i, setI] = useState(0);
    const [pick, setPick] = useState<string | null>(null);
    const [okN, setOkN] = useState(0);
    const cur = cards[i];
    const opts = useMemo(() => cur ? choices(cur) : [], [cur?.id]);   // eslint-disable-line react-hooks/exhaustive-deps
    const done = i >= cards.length;
    const answer = (x: string) => {
        if (pick || !cur) return;
        const ok = x === cur.ja;
        setPick(x); if (ok) setOkN(n => n + 1);
        onResult(cur.id, ok);
        window.setTimeout(() => { setPick(null); setI(v => v + 1); }, ok ? 1100 : 2600);
    };
    const cw = typeof window !== 'undefined' ? Math.min(190, Math.round(window.innerHeight * 0.26)) : 180;
    return (
        <div data-act="fray" style={overlay}>
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '22px 16px 40px', textAlign: 'center' }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, letterSpacing: 4, ...goldText }}>{J('ほつれ直し', 'MENDING')}</div>
                <div style={{ fontSize: 13.5, color: '#D8CBA0', marginTop: 4 }}>{J('前に糸にした言葉が、ゆるんできた。意味を当てれば、締め直せる。', 'Threads you sewed earlier have come loose. Name the meaning to tighten them.')}</div>
                <div style={{ display: 'flex', gap: 5, justifyContent: 'center', margin: '14px 0 16px' }}>{cards.map((c, k) => <div key={c.id} style={{ width: 34, height: 5, borderRadius: 3, background: k < i ? GOLD : k === i ? '#FFF6C8' : 'rgba(255,255,255,0.2)' }} />)}</div>
                {!done && cur && (
                    <div key={cur.id} style={{ animation: 'dx-in .35s ease both' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', animation: pick && pick !== cur.ja ? 'dx-shake .5s ease' : undefined }}>
                            <ArtBox src={art(cur)} w={cw}>
                                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '26px 6px 9px', background: 'linear-gradient(180deg, transparent, rgba(8,6,3,0.95) 55%)' }}>
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 23, color: '#FFF6C8' }}>{cur.word}</div>
                                </div>
                            </ArtBox>
                        </div>
                        <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 15.5, lineHeight: 1.6, margin: '12px auto 14px', maxWidth: 460, color: '#FFFDF2' }}>{cur.text}</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                            {opts.map(x => {
                                const right = !!pick && x === cur.ja, wrong = pick === x && x !== cur.ja;
                                return <button key={x} data-fray-choice={x === cur.ja ? 'right' : 'wrong'} onClick={() => answer(x)} style={{ ...btnSub, fontSize: 15, padding: '13px 8px', lineHeight: 1.4, border: right ? '2px solid #6EE7B7' : wrong ? '2px solid #FDA4AF' : btnSub.border, background: right ? 'rgba(16,185,129,0.35)' : wrong ? 'rgba(225,29,72,0.35)' : btnSub.background }}>{x}</button>;
                            })}
                        </div>
                        <div style={{ minHeight: 44, marginTop: 12, fontSize: 15, fontWeight: 800 }}>
                            {pick && (pick === cur.ja
                                ? <span style={{ color: '#6EE7B7' }}>{J('締め直した。', 'Tightened.')}</span>
                                : <span style={{ color: '#FDA4AF' }}>{J(`ほつれた。「${cur.ja}」。この札は、鞄に戻る。`, `It came undone: "${cur.ja}". This card goes back in your bag.`)}</span>)}
                        </div>
                    </div>
                )}
                {done && (
                    <div style={{ padding: '26px 0 0', animation: 'dx-in .4s ease both' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, color: '#FFF6C8' }}>{J(`${okN} 本、締め直した。`, `${okN} tightened.`)}</div>
                        {cards.length - okN > 0 && <div style={{ fontSize: 15.5, color: '#FDA4AF', marginTop: 8 }}>{J(`${cards.length - okN} 本はほつれて、鞄に戻った。もう一度、戦いながら覚える。`, `${cards.length - okN} came undone and returned to your bag.`)}</div>}
                        <div style={{ fontSize: 13.5, color: '#D8CBA0', marginTop: 10 }}>{J('締め直すたびに、次にゆるむまでの日数がのびる。', 'Each time you tighten a thread, it holds longer.')}</div>
                        <button data-act="fray-go" onClick={onGo} style={{ ...btnMain, marginTop: 22 }}>{J('依頼へ', 'To the job')}</button>
                    </div>
                )}
            </div>
        </div>
    );
}

// ── きょうの1枚 ──
export function dailyPick<T extends XCard>(pool: T[], day = dayStr()): T | null {
    if (!pool.length) return null;
    let h = 7; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return pool[h % pool.length];
}
const dailyKey = (pack: string) => `duel:daily:v1:${pack}`;
/** 開いた日を覚える。返すのは、これまでに開いた日数(続けた日数ではない。休んでも減らない) */
export function visitDays(pack: string): number {
    const k = `duel:days:v1:${pack}`;
    const days = load<string[]>(k, []);
    const d = dayStr();
    if (!days.includes(d)) { days.push(d); save(k, days.slice(-800)); }
    return days.length;
}
export function DailyCard({ pack, card, art, inHall, onKnow, onShare, lang, narrow }: { pack: string; card: XCard; art: (c: XCard) => string | undefined; inHall: boolean; onKnow: () => void; onShare?: () => void; lang: Lang; narrow: boolean }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const day = dayStr();
    const [open, setOpen] = useState(false);
    const [got, setGot] = useState(false);
    useEffect(() => { setOpen(load<{ day: string }>(dailyKey(pack), { day: '' }).day === day); }, [pack, day]);
    const reveal = () => { setOpen(true); save(dailyKey(pack), { day }); };
    const w = narrow ? 92 : 118;
    return (
        <div data-act="daily" style={{ marginTop: 16, padding: narrow ? '12px 12px' : '14px 18px', borderRadius: 12, border: `1.5px solid ${GOLD}`, background: 'linear-gradient(180deg, rgba(42,31,8,0.86), rgba(20,14,4,0.92))', display: 'flex', gap: narrow ? 12 : 18, alignItems: 'center', animation: open ? undefined : 'dx-glow 2.6s ease-in-out infinite' }}>
            <ArtBox src={art(card)} w={w} />
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', borderRadius: 999, padding: '1px 10px' }}>{J('きょうの1枚', "TODAY'S CARD")}</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: narrow ? 21 : 26, color: '#FFF6C8' }}>{card.word}</span>
                    {(inHall || got) && <span style={{ fontSize: 11, fontWeight: 900, color: '#6EE7B7' }}>{J('糸', 'THREADED')}</span>}
                </div>
                <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: narrow ? 13.5 : 15, lineHeight: 1.55, color: '#FFFDF2', marginTop: 4 }}>{card.text}</div>
                {open
                    ? <div style={{ fontSize: narrow ? 12.5 : 13.5, lineHeight: 1.6, color: '#E8D9A8', marginTop: 5, animation: 'dx-in .35s ease both' }}><b style={{ color: '#F6C85F' }}>{card.ja}</b>　{card.lineJa}</div>
                    : (
                        <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                            {!inHall && <button data-act="daily-know" onClick={() => { setGot(true); onKnow(); reveal(); }} style={{ ...btnMain, fontSize: 14, padding: '7px 18px', boxShadow: 'none' }}>{J('知ってる', 'I know it')}</button>}
                            <button data-act="daily-open" onClick={reveal} style={{ ...btnSub, fontSize: 14, padding: '7px 18px' }}>{inHall ? J('意味を見る', 'Show meaning') : J('知らない', "I don't")}</button>
                        </div>
                    )}
                {open && onShare && <button data-act="daily-share" onClick={onShare} style={{ marginTop: 6, border: 'none', background: 'transparent', color: '#BBA86A', textDecoration: 'underline', fontSize: 12.5, cursor: 'pointer', padding: 0 }}>{J('この札を人に見せる', 'Share this card')}</button>}
            </div>
        </div>
    );
}

// ── 図鑑 ──
export function Zukan({ pool, hall, names, bands, mine, art, artBig, onBack, lang }: { pool: XCard[]; hall: Set<string>; names: string[]; bands: number[]; mine: number; art: (c: XCard) => string | undefined; artBig: (c: XCard) => string | undefined; onBack: () => void; lang: Lang }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const [sel, setSel] = useState<XCard | null>(null);
    const [note, setNote] = useState('');
    const [fresh] = useState(() => { const k = 'duel:zukan:seen:v1'; const seen = new Set(load<string[]>(k, [])); const f = new Set([...hall].filter(id => !seen.has(id))); save(k, [...hall]); return f; });   // 前に開いたときより増えた札
    const narrow = typeof window !== 'undefined' && window.innerWidth < 700;
    const cols = narrow ? 6 : 11;
    const total = pool.filter(c => hall.has(c.id)).length;
    return (
        <div data-act="zukan" style={overlay}>
            <div style={{ position: 'sticky', top: 0, zIndex: 5, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'rgba(14,10,4,0.96)', borderBottom: `1.5px solid ${GOLD}` }}>
                <button data-act="back" onClick={onBack} style={{ ...btnSub, fontSize: 13, padding: '7px 16px' }}>‹ {J('戻る', 'Back')}</button>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 2, ...goldText }}>{J('図鑑', 'COLLECTION')}</div>
                <div style={{ marginLeft: 'auto', fontFamily: serif, fontWeight: 900, fontSize: 20, color: '#FFF6C8' }}>{total} <span style={{ fontSize: 13, color: '#BBA86A' }}>/ {pool.length}</span></div>
            </div>
            <div style={{ maxWidth: 1040, margin: '0 auto', padding: '8px 12px 80px' }}>
                {fresh.size > 0 && <div style={{ textAlign: 'center', margin: '12px 0 0', fontSize: 15, fontWeight: 900, color: '#F6C85F', animation: 'dx-in .5s ease both' }}>{J(`新しく ${fresh.size} 枚、増えた。`, `${fresh.size} new.`)}</div>}
                {names.map((nm, ch) => {
                    const list = pool.filter(c => (c.band || 500) === bands[ch]);
                    const n = list.filter(c => hall.has(c.id)).length;
                    const left = cols - (n % cols);
                    return (
                        <div key={ch} data-zukan-ch={ch} style={{ marginTop: 22 }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                                <span style={{ fontFamily: serif, fontWeight: 900, fontSize: narrow ? 19 : 23, color: '#FFF6C8' }}>{nm}</span>
                                <span style={{ fontSize: 12, fontWeight: 800, color: '#F6C85F' }}>TOEIC {bands[ch]}</span>
                                {ch === mine && <span style={{ fontSize: 11, fontWeight: 900, color: '#fff', background: '#047857', borderRadius: 4, padding: '1px 8px' }}>{J('いまの地区', 'YOURS')}</span>}
                                <span style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 900, color: n >= list.length ? '#6EE7B7' : '#fff' }}>{n} / {list.length}</span>
                            </div>
                            <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.14)', overflow: 'hidden', margin: '6px 0 4px' }}><div style={{ width: `${list.length ? (n / list.length) * 100 : 0}%`, height: '100%', background: '#F6C85F', transition: 'width .6s ease' }} /></div>
                            <div style={{ fontSize: 12.5, color: '#BBA86A', marginBottom: 8 }}>{n >= list.length ? J('この地区は、全部そろった。', 'Complete.') : n === 0 ? J('まだ1枚もない。', 'None yet.') : J(`あと ${left} 枚で、1段そろう。`, `${left} more to finish a row.`)}</div>
                            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: narrow ? 4 : 6 }}>
                                {list.map(c => hall.has(c.id)
                                    ? <button key={c.id} data-zukan="have" className="dx-slot" onClick={() => { setSel(c); setNote(''); }} title={c.word} style={{ aspectRatio: '150 / 208', borderRadius: 6, border: `1.5px solid ${GOLD}`, padding: 0, cursor: 'pointer', overflow: 'hidden', background: '#1B1408', animation: fresh.has(c.id) ? 'dx-pop .7s ease both' : undefined, boxShadow: fresh.has(c.id) ? '0 0 14px rgba(246,200,95,0.9)' : undefined }}>
                                        <img src={art(c)} alt={c.word || ''} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block' }} />
                                    </button>
                                    : <div key={c.id} data-zukan="none" style={{ aspectRatio: '150 / 208', borderRadius: 6, border: '1px solid rgba(212,175,55,0.22)', background: 'linear-gradient(160deg, rgba(42,33,16,0.7), rgba(18,14,7,0.9))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontSize: narrow ? 10 : 12, color: 'rgba(212,175,55,0.38)' }}>{c.no}</div>)}
                            </div>
                        </div>
                    );
                })}
            </div>
            {sel && (
                <div data-act="zukan-detail" onClick={() => setSel(null)} style={{ position: 'fixed', inset: 0, zIndex: 10, background: 'rgba(6,4,2,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                    <div onClick={e => e.stopPropagation()} style={{ maxWidth: 420, width: '100%', textAlign: 'center', animation: 'dx-in .3s ease both' }}>
                        <div style={{ display: 'flex', justifyContent: 'center' }}><ArtBox src={artBig(sel)} w={Math.min(250, Math.round(window.innerHeight * 0.36))} /></div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, color: '#FFF6C8', marginTop: 12 }}>{sel.word}</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#F6C85F' }}>{sel.ja}</div>
                        <div style={{ fontSize: 10.5, letterSpacing: 2, color: 'rgba(255,255,255,0.55)', marginTop: 3 }}>No.{sel.no}　{sel.style}</div>
                        <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 16, lineHeight: 1.6, color: '#FFFDF2', marginTop: 10 }}>{sel.text}</div>
                        <div style={{ fontSize: 13.5, lineHeight: 1.6, color: '#E8D9A8', marginTop: 4 }}>{sel.lineJa}</div>
                        {sel.after && <div style={{ fontSize: 13.5, lineHeight: 1.6, color: '#BBA86A', marginTop: 8, borderTop: '1px solid rgba(212,175,55,0.3)', paddingTop: 8 }}>{sel.after}</div>}
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16 }}>
                            {onTonio() && <button data-act="zukan-share" onClick={async () => { const r = await shareCard(sel); setNote(r === 'copied' ? J('リンクをコピーした。', 'Link copied.') : ''); }} style={{ ...btnMain, fontSize: 15, padding: '10px 22px' }}>{J('人に見せる', 'Share')}</button>}
                            <button onClick={() => setSel(null)} style={{ ...btnSub, fontSize: 15, padding: '10px 22px' }}>{J('閉じる', 'Close')}</button>
                        </div>
                        {note && <div style={{ fontSize: 13, color: '#6EE7B7', marginTop: 8 }}>{note}</div>}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── 地区クリア ──
export function DistrictClear({ name, band, count, total, all, grand, sample, art, next, onNext, onClose, lang }: { name: string; band: number; count: number; total: number; all: number; grand: boolean; sample: XCard[]; art: (c: XCard) => string | undefined; next: { name: string; band: number; left: number } | null; onNext: () => void; onClose: () => void; lang: Lang }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const rain = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ l: (i * 43) % 100, d: 4 + (i % 6) * 0.9, w: (i * 0.7) % 5, c: sample[i % Math.max(1, sample.length)] })), [sample]);
    return (
        <div data-act="district-clear" style={{ ...overlay, overflow: 'hidden' }}>
            {rain.map((r, i) => r.c && <div key={i} style={{ position: 'absolute', left: `${r.l}%`, top: 0, width: 54, height: 75, borderRadius: 5, border: `1.5px solid ${GOLD}`, background: `#1B1408 center 30% / cover no-repeat url(${art(r.c)})`, opacity: 0, animation: `dx-rain ${r.d}s linear ${r.w}s infinite`, pointerEvents: 'none' }} />)}
            <div style={{ position: 'relative', minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '30px 18px' }}>
                <div style={{ maxWidth: 560, textAlign: 'center', background: 'radial-gradient(ellipse at 50% 50%, rgba(10,8,4,0.92), rgba(10,8,4,0.6) 70%, transparent)', padding: '30px 14px', borderRadius: 30 }}>
                    <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 6, color: '#F6C85F', animation: 'dx-in .6s ease both' }}>{grand ? J('全地区', 'ALL DISTRICTS') : `TOEIC ${band}`}</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(34px, 8vw, 62px)', lineHeight: 1.2, marginTop: 6, ...goldText, filter: 'drop-shadow(0 4px 0 rgba(0,0,0,0.6)) drop-shadow(0 0 26px rgba(246,200,95,0.6))', animation: 'dx-pop .9s cubic-bezier(.2,1.4,.4,1) .2s both' }}>{grand ? J('990本、全部縫えた', 'ALL 990 SEWN') : J('地区クリア', 'DISTRICT CLEAR')}</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(22px, 4.6vw, 34px)', color: '#FFF6C8', marginTop: 10, animation: 'dx-in .6s ease .7s both' }}>{grand ? J('街は、もうほどけない。', 'The town will never come apart.') : `「${name}」`}</div>
                    <div style={{ fontSize: 16.5, lineHeight: 1.9, color: '#FFFDF2', marginTop: 12, animation: 'dx-in .6s ease 1s both' }}>
                        {grand ? J(`${total} 語、全部が糸になった。`, `All ${total} words are threads.`) : J(`この地区の ${count} 語、全部が糸になった。`, `All ${count} words of this district are threads.`)}<br />
                        {!grand && J(`街ぜんたいでは ${all} /${total} 本。`, `${all} / ${total} across the town.`)}
                    </div>
                    {next && (
                        <div style={{ marginTop: 20, padding: '14px 16px', borderRadius: 14, border: `1.5px solid ${GOLD}`, background: 'rgba(42,31,8,0.8)', animation: 'dx-in .6s ease 1.4s both' }}>
                            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 3, color: '#F6C85F' }}>{J('次の地区', 'NEXT DISTRICT')}</div>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, color: '#FFF6C8', marginTop: 2 }}>「{next.name}」 <span style={{ fontSize: 14, color: '#F6C85F' }}>TOEIC {next.band}</span></div>
                            <div style={{ fontSize: 14.5, color: '#E8D9A8', marginTop: 2 }}>{J(`まだ糸になっていない言葉が ${next.left} 語。`, `${next.left} words still to sew.`)}</div>
                            <button data-act="district-next" onClick={onNext} style={{ ...btnMain, marginTop: 12 }}>{J('次の地区へ', 'On to the next')}</button>
                        </div>
                    )}
                    <div style={{ marginTop: 14, animation: 'dx-in .6s ease 1.8s both' }}><button data-act="district-close" onClick={onClose} style={{ ...btnSub, fontSize: 14, padding: '9px 22px' }}>{next ? J('あとで', 'Later') : J('街へ戻る', 'Back to town')}</button></div>
                </div>
            </div>
        </div>
    );
}
