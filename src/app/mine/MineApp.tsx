'use client';

/**
 * その人専用のアプリの本体。中身(data)を渡すと、その人の店ができる。
 *
 * 画面は5つ: 店(入口) / 札(絵と声のカード) / 営業中(ゲーム) / 映画 / 聞き取り。
 * 通信しない。覚えた札と営業の記録は localStorage の mine:<slug>:v1 にだけ残る。
 * 声は public/mine/<slug>/voice/<id>.mp3。無い・鳴らせないときは端末の読み上げ。
 * 絵は public/mine/<slug>/art/<id>.webp。無いときは波の模様で代える。
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type MineCard = { id: string; kind: string; line: string; ja: string; when: string; phrase: string; movie?: { n: number; at: string } };
export type MineGuest = { id: string; says: string; ja: string; answer: string };
export type MineData = {
    slug: string; sample?: boolean; name: string; shop: string; who: string; goal: string;
    style: { name: string };
    hearing: { how: string; talk: { q: string; a: string }[]; decisions: { from: string; to: string }[] };
    cards: MineCard[]; guests: MineGuest[];
};

type Tab = 'home' | 'cards' | 'game' | 'movie' | 'hearing';
type Save = { known: string[]; best: number; plays: number };

const C = {
    paper: '#F6F1E6', paper2: '#EFE7D6', ink: '#1B2A41', sub: '#5B6577', faint: '#9AA0AB',
    indigo: '#1F3A5F', red: '#B5332A', gold: '#B8912F', goldSoft: '#E9DDB8', line: '#DDD2BC', white: '#FFFDF8',
};
const JA = 'var(--font-mine-ja), "Yu Mincho", "Hiragino Mincho ProN", serif';
const EN = 'var(--font-mine-en), Georgia, "Times New Roman", serif';
const ROUND = 8;

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ppUrl = (phrase: string) => `https://www.playphrase.me/#/search?q=${encodeURIComponent(phrase)}`;

/** 青海波。絵が無いときの代わりと、地の模様 */
const WAVES = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" viewBox="0 0 80 40"><g fill="none" stroke="#1F3A5F" stroke-opacity=".13" stroke-width="1.2"><circle cx="0" cy="40" r="36"/><circle cx="0" cy="40" r="26"/><circle cx="0" cy="40" r="16"/><circle cx="80" cy="40" r="36"/><circle cx="80" cy="40" r="26"/><circle cx="80" cy="40" r="16"/><circle cx="40" cy="20" r="36"/><circle cx="40" cy="20" r="26"/><circle cx="40" cy="20" r="16"/></g></svg>')}")`;

function Art({ src, alt, kind }: { src: string; alt: string; kind?: string }) {
    const [bad, setBad] = useState(false);
    if (bad) {
        return (
            <div aria-label={alt} style={{ position: 'absolute', inset: 0, background: `${WAVES}, linear-gradient(160deg, #E8EEF5, ${C.paper2})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {kind && <span style={{ fontFamily: JA, fontSize: 15, fontWeight: 800, color: C.indigo, opacity: 0.55, letterSpacing: '0.3em' }}>{kind}</span>}
            </div>
        );
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} onError={() => setBad(true)} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />;
}

/** はんこ */
function Seal({ text, size = 46, color = C.red }: { text: string; size?: number; color?: string }) {
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, border: `2px solid ${color}`, borderRadius: 6, color, fontFamily: JA, fontWeight: 800, fontSize: size * 0.34, lineHeight: 1.05, textAlign: 'center', transform: 'rotate(-6deg)', background: 'rgba(255,253,248,.7)', whiteSpace: 'pre-line' }}>{text}</span>
    );
}

export default function MineApp({ data }: { data: MineData }) {
    const base = `/mine/${data.slug}`;
    const key = `mine:${data.slug}:v1`;
    const [tab, setTab] = useState<Tab>('home');
    const [save, setSave] = useState<Save>({ known: [], best: 0, plays: 0 });
    const [open, setOpen] = useState<number | null>(null);      // 大きく見ている札の番号
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [speaking, setSpeaking] = useState<string | null>(null);

    useEffect(() => {
        try { const raw = localStorage.getItem(key); if (raw) setSave(s => ({ ...s, ...JSON.parse(raw) })); } catch { /* noop */ }
    }, [key]);
    const update = useCallback((fn: (s: Save) => Save) => {
        setSave(s => { const n = fn(s); try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* noop */ } return n; });
    }, [key]);

    const say = useCallback((id: string, text: string, rate = 1) => new Promise<void>(resolve => {
        try { audioRef.current?.pause(); window.speechSynthesis?.cancel(); } catch { /* noop */ }
        const done = () => { setSpeaking(null); resolve(); };
        const fallback = () => {
            try {
                const u = new SpeechSynthesisUtterance(text);
                u.lang = 'en-US'; u.rate = rate * 0.95; u.onend = done; u.onerror = done;
                window.speechSynthesis.speak(u);
            } catch { done(); }
        };
        setSpeaking(id);
        const a = new Audio(`${base}/voice/${id}.mp3`);
        audioRef.current = a;
        a.playbackRate = rate;
        a.onended = done;
        a.onerror = fallback;
        a.play().catch(fallback);
    }), [base]);
    useEffect(() => () => { try { audioRef.current?.pause(); window.speechSynthesis?.cancel(); } catch { /* noop */ } }, []);

    const byId = useMemo(() => new Map(data.cards.map(c => [c.id, c])), [data.cards]);
    const knownN = save.known.filter(id => byId.has(id)).length;
    const toggleKnown = (id: string) => update(s => ({ ...s, known: s.known.includes(id) ? s.known.filter(x => x !== id) : [...s.known, id] }));

    const go = (t: Tab) => { setTab(t); setOpen(null); try { window.scrollTo(0, 0); } catch { /* noop */ } };

    return (
        <div style={{ minHeight: '100vh', background: `${WAVES}, ${C.paper}`, color: C.ink, fontFamily: JA, paddingBottom: 92 }}>
            <style>{`
                @keyframes mine-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
                @keyframes mine-pop { 0% { transform: scale(.92); opacity: 0; } 60% { transform: scale(1.03); } 100% { transform: scale(1); opacity: 1; } }
                @keyframes mine-ring { 0% { box-shadow: 0 0 0 0 rgba(184,145,47,.55); } 100% { box-shadow: 0 0 0 16px rgba(184,145,47,0); } }
                .mine-card { transition: transform .25s ease, box-shadow .25s ease; }
                .mine-card:hover { transform: translateY(-4px) rotate(-.4deg); box-shadow: 0 16px 34px rgba(27,42,65,.22); }
                .mine-btn { transition: transform .12s ease, filter .12s ease; }
                .mine-btn:active { transform: scale(.97); filter: brightness(.96); }
            `}</style>

            {data.sample && (
                <div style={{ background: C.indigo, color: '#F3EBD6', fontSize: 11.5, letterSpacing: '0.08em', textAlign: 'center', padding: '7px 12px', lineHeight: 1.6 }}>
                    これは見本です。{data.name}は実在しません。聞き取りの記録から、1人のために組んだアプリの形を見せています。
                    <a href="/mine/start" style={{ display: 'inline-block', marginLeft: 8, color: '#F3E3B0', fontWeight: 800, textDecoration: 'underline', whiteSpace: 'nowrap' }}>自分のを作ってもらう手順</a>
                </div>
            )}

            {tab === 'home' && <Home data={data} base={base} knownN={knownN} save={save} go={go} />}
            {tab === 'cards' && (
                <Cards data={data} base={base} known={save.known} onOpen={setOpen} />
            )}
            {tab === 'game' && <Game data={data} base={base} say={say} save={save} update={update} speaking={speaking} />}
            {tab === 'movie' && <Movie data={data} base={base} say={say} speaking={speaking} />}
            {tab === 'hearing' && <Hearing data={data} />}

            {open !== null && (
                <Big
                    card={data.cards[open]} n={open + 1} total={data.cards.length} base={base} styleName={data.style.name}
                    known={save.known.includes(data.cards[open].id)} speaking={speaking === data.cards[open].id}
                    say={say} onKnown={() => toggleKnown(data.cards[open].id)} onClose={() => setOpen(null)}
                    onPrev={() => setOpen((open + data.cards.length - 1) % data.cards.length)} onNext={() => setOpen((open + 1) % data.cards.length)}
                />
            )}

            <nav aria-label="メニュー" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 40, background: 'rgba(255,253,248,.96)', backdropFilter: 'blur(8px)', borderTop: `1px solid ${C.line}`, paddingBottom: 'env(safe-area-inset-bottom)' }}>
                <div style={{ maxWidth: 640, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)' }}>
                    {([['home', '店'], ['cards', '札'], ['game', '営業中'], ['movie', '映画'], ['hearing', '聞き取り']] as [Tab, string][]).map(([t, label]) => (
                        <button key={t} type="button" onClick={() => go(t)} aria-current={tab === t ? 'page' : undefined}
                            style={{ background: 'none', border: 'none', padding: '13px 0 11px', cursor: 'pointer', fontFamily: JA, fontSize: 'clamp(11.5px, 3.6vw, 14px)', fontWeight: 800, letterSpacing: '0.06em', whiteSpace: 'nowrap', color: tab === t ? C.red : C.sub, borderTop: `3px solid ${tab === t ? C.red : 'transparent'}` }}>
                            {label}
                        </button>
                    ))}
                </div>
            </nav>
        </div>
    );
}

// ── 店(入口) ──────────────────────────────────────────────

function Home({ data, base, knownN, save, go }: { data: MineData; base: string; knownN: number; save: Save; go: (t: Tab) => void }) {
    const doors: { t: Tab; title: string; en: string; one: string; art: string }[] = [
        { t: 'cards', title: '札', en: `${data.cards.length} LINES`, one: `カウンターの中から言う一言。${data.cards.length}枚、全部に絵と声。`, art: data.cards[0].id },
        { t: 'game', title: '営業中', en: 'OPEN', one: 'お客さんの声を聞いて、返す一言を出す。', art: data.cards[7]?.id ?? data.cards[0].id },
        { t: 'movie', title: '映画', en: 'ON SCREEN', one: '同じ一言を、映画の中で聞く。', art: data.cards[12]?.id ?? data.cards[0].id },
    ];
    return (
        <div>
            <div style={{ position: 'relative', height: 'min(62vh, 520px)', minHeight: 320, overflow: 'hidden', background: C.paper2 }}>
                <Art src={`${base}/art/hero.webp`} alt={`${data.shop}のカウンター`} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(246,241,230,0) 45%, rgba(246,241,230,.92) 88%, #F6F1E6 100%)' }} />
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '0 22px 18px', maxWidth: 980, margin: '0 auto', animation: 'mine-up .7s ease both' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
                        <Seal text={'専\n用'} size={54} />
                        <div>
                            <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.34em', color: C.red, fontWeight: 700 }}>{data.shop}</div>
                            <h1 style={{ margin: '2px 0 0', fontSize: 'clamp(26px, 9vw, 58px)', fontWeight: 800, letterSpacing: '0.06em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>{data.name}の英語</h1>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: 980, margin: '0 auto', padding: '6px 22px 0' }}>
                <p style={{ fontSize: 13, color: C.sub, letterSpacing: '0.06em', margin: '0 0 10px' }}>{data.shop}　{data.who}</p>
                <div style={{ borderLeft: `4px solid ${C.red}`, padding: '4px 0 4px 16px', margin: '0 0 22px' }}>
                    <div style={{ fontSize: 11, letterSpacing: '0.3em', color: C.red, fontWeight: 800, marginBottom: 4 }}>このアプリが目指すこと</div>
                    <p style={{ fontSize: 'clamp(18px, 3.4vw, 24px)', fontWeight: 700, lineHeight: 1.7, margin: 0 }}>{data.goal}</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                    {doors.map((d, i) => (
                        <button key={d.t} type="button" onClick={() => go(d.t)} className="mine-card mine-btn"
                            style={{ position: 'relative', height: 210, border: `1px solid ${C.line}`, borderRadius: 14, overflow: 'hidden', cursor: 'pointer', padding: 0, textAlign: 'left', background: C.white, boxShadow: '0 8px 22px rgba(27,42,65,.13)', animation: `mine-up .6s ease ${0.1 + i * 0.1}s both` }}>
                            <Art src={`${base}/art/${d.art}.webp`} alt="" />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,253,248,0) 30%, rgba(255,253,248,.95) 72%)' }} />
                            <div style={{ position: 'absolute', left: 16, right: 16, bottom: 14 }}>
                                <div style={{ fontFamily: EN, fontSize: 11.5, letterSpacing: '0.32em', color: C.gold, fontWeight: 700 }}>{d.en}</div>
                                <div style={{ fontFamily: JA, fontSize: 28, fontWeight: 800, letterSpacing: '0.14em', color: C.ink }}>{d.title}</div>
                                <div style={{ fontFamily: JA, fontSize: 12.5, color: C.sub, lineHeight: 1.6, marginTop: 2 }}>{d.one}</div>
                            </div>
                        </button>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, margin: '22px 0 0' }}>
                    {[
                        ['言えるようになった札', `${knownN}`, `/ ${data.cards.length} 枚`],
                        ['営業した回数', `${save.plays}`, '回'],
                        ['いちばん笑って帰った数', `${save.best}`, `/ ${ROUND} 人`],
                    ].map(([label, n, unit]) => (
                        <div key={label} style={{ background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: '12px 14px' }}>
                            <div style={{ fontSize: 11, color: C.sub, letterSpacing: '0.1em' }}>{label}</div>
                            <div style={{ marginTop: 2 }}>
                                <span style={{ fontFamily: EN, fontSize: 34, fontWeight: 700, color: C.indigo }}>{n}</span>
                                <span style={{ fontSize: 12, color: C.faint, marginLeft: 6 }}>{unit}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <button type="button" onClick={() => go('hearing')} className="mine-btn"
                    style={{ display: 'block', width: '100%', margin: '18px 0 0', background: 'none', border: `1px dashed ${C.gold}`, borderRadius: 12, padding: '14px 16px', cursor: 'pointer', textAlign: 'left', fontFamily: JA, color: C.ink }}>
                    <span style={{ fontSize: 11, letterSpacing: '0.3em', color: C.gold, fontWeight: 800 }}>なぜ、この形なのか</span>
                    <span style={{ display: 'block', fontSize: 14.5, fontWeight: 700, marginTop: 3, lineHeight: 1.7 }}>{data.name}が AI と30分話した記録から、全部決めた。聞き取りを読む</span>
                </button>
            </div>
        </div>
    );
}

// ── 札 ───────────────────────────────────────────────────

function Cards({ data, base, known, onOpen }: { data: MineData; base: string; known: string[]; onOpen: (i: number) => void }) {
    const kinds = useMemo(() => ['全部', ...Array.from(new Set(data.cards.map(c => c.kind)))], [data.cards]);
    const [kind, setKind] = useState('全部');
    return (
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '22px 18px 0' }}>
            <Head en={`${data.cards.length} LINES`} title="札" one="押すと大きくなって、声が出る。聞いて、まねる。" />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0 0 16px' }}>
                {kinds.map(k => (
                    <button key={k} type="button" onClick={() => setKind(k)} className="mine-btn"
                        style={{ fontFamily: JA, fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', padding: '7px 14px', borderRadius: 999, cursor: 'pointer', border: `1px solid ${kind === k ? C.indigo : C.line}`, background: kind === k ? C.indigo : C.white, color: kind === k ? '#F3EBD6' : C.sub }}>
                        {k}
                    </button>
                ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(158px, 1fr))', gap: 14 }}>
                {data.cards.map((c, i) => (kind === '全部' || c.kind === kind) && (
                    <button key={c.id} type="button" onClick={() => onOpen(i)} className="mine-card mine-btn" aria-label={c.line}
                        style={{ position: 'relative', aspectRatio: '2 / 3', border: `5px solid ${C.white}`, outline: `1px solid ${C.line}`, borderRadius: 10, overflow: 'hidden', cursor: 'pointer', padding: 0, background: C.paper2, boxShadow: '0 6px 16px rgba(27,42,65,.16)', animation: `mine-up .5s ease ${Math.min(i, 12) * 0.04}s both` }}>
                        <Art src={`${base}/art/${c.id}.webp`} alt="" kind={c.kind} />
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '26px 9px 9px', background: 'linear-gradient(180deg, rgba(27,42,65,0), rgba(27,42,65,.78) 55%)' }}>
                            <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 600, fontSize: 15.5, lineHeight: 1.25, color: '#FFF8E6', textShadow: '0 1px 3px rgba(0,0,0,.5)' }}>{c.line}</div>
                        </div>
                        <span style={{ position: 'absolute', top: 6, left: 6, fontFamily: EN, fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: C.ink, background: 'rgba(255,253,248,.88)', borderRadius: 4, padding: '1px 6px' }}>{String(i + 1).padStart(2, '0')}</span>
                        {known.includes(c.id) && <span style={{ position: 'absolute', top: 6, right: 6 }}><Seal text="言えた" size={34} /></span>}
                    </button>
                ))}
            </div>
        </div>
    );
}

function Big({ card, n, total, base, styleName, known, speaking, say, onKnown, onClose, onPrev, onNext }: {
    card: MineCard; n: number; total: number; base: string; styleName: string; known: boolean; speaking: boolean;
    say: (id: string, text: string, rate?: number) => Promise<void>; onKnown: () => void; onClose: () => void; onPrev: () => void; onNext: () => void;
}) {
    const [showJa, setShowJa] = useState(false);
    useEffect(() => { setShowJa(false); const t = setTimeout(() => { say(card.id, card.line); }, 350); return () => clearTimeout(t); }, [card.id]);   // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onNext(); if (e.key === 'ArrowLeft') onPrev(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, onNext, onPrev]);
    const pill: React.CSSProperties = { fontFamily: JA, fontSize: 13.5, fontWeight: 800, letterSpacing: '0.08em', padding: '10px 14px', borderRadius: 10, cursor: 'pointer', border: `1px solid ${C.line}`, background: C.white, color: C.ink, textDecoration: 'none', textAlign: 'center' };
    return (
        <div role="dialog" aria-modal="true" aria-label={card.line} onClick={onClose}
            style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(246,241,230,.93)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px 14px 20px', overflowY: 'auto' }}>
            <div onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 900, width: '100%' }}>
                <button type="button" onClick={() => say(card.id, card.line)} aria-label="声を聞く"
                    style={{ position: 'relative', width: 'min(84vw, 340px)', aspectRatio: '2 / 3', border: `8px solid ${C.white}`, outline: `1px solid ${C.gold}`, borderRadius: 14, overflow: 'hidden', padding: 0, cursor: 'pointer', background: C.paper2, boxShadow: '0 24px 60px rgba(27,42,65,.3)', animation: speaking ? 'mine-pop .35s ease both, mine-ring 1.1s ease-out infinite' : 'mine-pop .35s ease both', flex: '0 0 auto' }}>
                    <Art src={`${base}/art/${card.id}.webp`} alt="" kind={card.kind} />
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '46px 16px 16px', background: 'linear-gradient(180deg, rgba(27,42,65,0), rgba(27,42,65,.82) 50%)' }}>
                        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, #E9DDB8, transparent)', marginBottom: 8 }} />
                        <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 600, fontSize: 25, lineHeight: 1.22, color: '#FFF8E6', textShadow: '0 2px 6px rgba(0,0,0,.55)' }}>{card.line}</div>
                    </div>
                    <span style={{ position: 'absolute', top: 10, left: 10, fontFamily: EN, fontSize: 13, fontWeight: 700, letterSpacing: '0.14em', color: C.ink, background: 'rgba(255,253,248,.9)', borderRadius: 5, padding: '2px 8px' }}>{String(n).padStart(2, '0')} / {total}</span>
                    {known && <span style={{ position: 'absolute', top: 10, right: 10 }}><Seal text="言えた" size={46} /></span>}
                </button>

                <div style={{ flex: '1 1 280px', maxWidth: 420, minWidth: 0 }}>
                    <div style={{ fontSize: 11, letterSpacing: '0.3em', color: C.red, fontWeight: 800 }}>{card.kind}　{styleName}</div>
                    <div style={{ fontSize: 13.5, color: C.sub, margin: '6px 0 10px', lineHeight: 1.7 }}>{card.when}</div>
                    <button type="button" onClick={() => setShowJa(v => !v)} className="mine-btn"
                        style={{ display: 'block', width: '100%', textAlign: 'left', background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: '12px 14px', cursor: 'pointer', fontFamily: JA, color: C.ink, minHeight: 58 }}>
                        {showJa ? <span style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.6 }}>{card.ja}</span> : <span style={{ fontSize: 13, color: C.faint, letterSpacing: '0.1em' }}>日本語を見る</span>}
                    </button>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
                        <button type="button" className="mine-btn" onClick={() => say(card.id, card.line)} style={{ ...pill, background: C.indigo, color: '#F3EBD6', borderColor: C.indigo }}>声を聞く</button>
                        <button type="button" className="mine-btn" onClick={() => say(card.id, card.line, 0.7)} style={pill}>ゆっくり聞く</button>
                        <a className="mine-btn" href={ppUrl(card.phrase)} target="_blank" rel="noopener noreferrer" style={pill}>映画で聞く</a>
                        <button type="button" className="mine-btn" onClick={onKnown} style={{ ...pill, borderColor: known ? C.red : C.line, color: known ? C.red : C.ink }}>{known ? '言えた、を取り消す' : '言えた'}</button>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <button type="button" className="mine-btn" onClick={onPrev} style={{ ...pill, flex: 1 }}>前の札</button>
                        <button type="button" className="mine-btn" onClick={onNext} style={{ ...pill, flex: 1 }}>次の札</button>
                        <button type="button" className="mine-btn" onClick={onClose} style={{ ...pill, flex: 1, color: C.sub }}>閉じる</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ── 営業中(ゲーム) ───────────────────────────────────────

type Turn = { guest: MineGuest; hand: MineCard[] };

function Game({ data, base, say, save, update, speaking }: {
    data: MineData; base: string; say: (id: string, text: string, rate?: number) => Promise<void>;
    save: Save; update: (fn: (s: Save) => Save) => void; speaking: string | null;
}) {
    const [turns, setTurns] = useState<Turn[] | null>(null);
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const [smiles, setSmiles] = useState(0);
    const [done, setDone] = useState(false);
    const byId = useMemo(() => new Map(data.cards.map(c => [c.id, c])), [data.cards]);

    const start = () => {
        const guests = shuffle(data.guests).slice(0, ROUND);
        const ts = guests.map(g => {
            const right = byId.get(g.answer)!;
            const others = shuffle(data.cards.filter(c => c.id !== g.answer)).slice(0, 2);
            return { guest: g, hand: shuffle([right, ...others]) };
        });
        setTurns(ts); setI(0); setPicked(null); setSmiles(0); setDone(false);
        setTimeout(() => { say(ts[0].guest.id, ts[0].guest.says); }, 500);
    };
    const turn = turns ? turns[i] : null;
    const pick = async (id: string) => {
        if (!turn || picked) return;
        setPicked(id);
        const ok = id === turn.guest.answer;
        if (ok) setSmiles(n => n + 1);
        const right = byId.get(turn.guest.answer)!;
        await say(right.id, right.line);
    };
    const next = () => {
        if (!turns) return;
        if (i + 1 >= turns.length) {
            setDone(true);
            update(s => ({ ...s, plays: s.plays + 1, best: Math.max(s.best, smiles) }));
            return;
        }
        setI(i + 1); setPicked(null);
        setTimeout(() => { say(turns[i + 1].guest.id, turns[i + 1].guest.says); }, 300);
    };

    if (!turns) {
        return (
            <div style={{ maxWidth: 720, margin: '0 auto', padding: '22px 18px 0' }}>
                <Head en="OPEN" title="営業中" one="のれんを出す。お客さんが、英語で話しかけてくる。" />
                <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: `1px solid ${C.line}`, background: C.white, boxShadow: '0 10px 28px rgba(27,42,65,.14)' }}>
                    <div style={{ position: 'relative', height: 230, background: C.paper2 }}>
                        <Art src={`${base}/art/hero.webp`} alt="" />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,253,248,0) 40%, #FFFDF8 100%)' }} />
                    </div>
                    <div style={{ padding: '4px 22px 22px' }}>
                        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 2, color: C.ink }}>
                            <li>お客さんの声が流れる。字は出ない。耳で聞く。</li>
                            <li>手元の札3枚から、返す一言を出す。</li>
                            <li>合っていれば、お客さんは笑って帰る。</li>
                        </ol>
                        <p style={{ fontSize: 12.5, color: C.sub, margin: '10px 0 16px', lineHeight: 1.8 }}>1回の営業で{ROUND}人来る。急がなくていい。聞き直しは何回でもできる。</p>
                        <button type="button" onClick={start} className="mine-btn"
                            style={{ width: '100%', fontFamily: JA, fontSize: 19, fontWeight: 800, letterSpacing: '0.3em', padding: '16px 0', borderRadius: 12, border: 'none', cursor: 'pointer', background: C.red, color: '#FFF8E6', boxShadow: '0 8px 20px rgba(181,51,42,.3)' }}>
                            のれんを出す
                        </button>
                        {save.plays > 0 && <p style={{ fontSize: 12.5, color: C.sub, textAlign: 'center', margin: '12px 0 0' }}>これまで {save.plays} 回営業。いちばん笑って帰ったのは {save.best} 人。</p>}
                    </div>
                </div>
            </div>
        );
    }

    if (done) {
        const all = smiles === turns.length;
        return (
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 18px 0', textAlign: 'center', animation: 'mine-up .6s ease both' }}>
                <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>CLOSED</div>
                <h2 style={{ fontSize: 34, fontWeight: 800, letterSpacing: '0.2em', margin: '6px 0 18px' }}>本日の営業、終了</h2>
                <div style={{ background: C.white, border: `1px solid ${C.line}`, borderRadius: 16, padding: '26px 20px', boxShadow: '0 10px 28px rgba(27,42,65,.12)' }}>
                    <div style={{ fontSize: 13, color: C.sub, letterSpacing: '0.14em' }}>笑って帰ったお客さん</div>
                    <div style={{ margin: '4px 0 8px' }}>
                        <span style={{ fontFamily: EN, fontSize: 84, fontWeight: 700, color: C.red, lineHeight: 1 }}>{smiles}</span>
                        <span style={{ fontSize: 18, color: C.faint, marginLeft: 8 }}>/ {turns.length} 人</span>
                    </div>
                    <p style={{ fontSize: 15.5, lineHeight: 1.9, margin: 0 }}>{all ? '全員、笑って帰った。明日も、同じ顔で立てばいい。' : smiles >= turns.length - 2 ? 'ほとんどのお客さんが笑って帰った。返せなかった一言は、札でもう一度聞く。' : '返せなかった一言がある。札を開いて、声を聞いてから、もう一度のれんを出す。'}</p>
                </div>
                <button type="button" onClick={start} className="mine-btn" style={{ marginTop: 18, width: '100%', fontFamily: JA, fontSize: 17, fontWeight: 800, letterSpacing: '0.24em', padding: '15px 0', borderRadius: 12, border: 'none', cursor: 'pointer', background: C.red, color: '#FFF8E6' }}>もう一度、のれんを出す</button>
            </div>
        );
    }

    const g = turn!.guest;
    const right = byId.get(g.answer)!;
    const ok = picked === g.answer;
    return (
        <div style={{ maxWidth: 820, margin: '0 auto', padding: '18px 16px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.3em', color: C.gold, fontWeight: 700 }}>GUEST {i + 1} / {turns.length}</div>
                <div style={{ display: 'flex', gap: 5 }}>
                    {turns.map((_, k) => <span key={k} style={{ width: 9, height: 9, borderRadius: 9, background: k < i ? C.indigo : k === i ? C.red : C.line }} />)}
                </div>
                <div style={{ fontSize: 13, color: C.sub }}>笑って帰った <b style={{ fontFamily: EN, fontSize: 20, color: C.red }}>{smiles}</b></div>
            </div>

            <div key={g.id} style={{ background: C.white, border: `1px solid ${C.line}`, borderRadius: 16, padding: '18px 18px 16px', boxShadow: '0 8px 22px rgba(27,42,65,.1)', animation: 'mine-up .4s ease both' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <button type="button" onClick={() => say(g.id, g.says)} aria-label="お客さんの声をもう一度聞く" className="mine-btn"
                        style={{ width: 64, height: 64, borderRadius: 64, border: `2px solid ${C.gold}`, background: C.goldSoft, cursor: 'pointer', flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: speaking === g.id ? 'mine-ring 1.1s ease-out infinite' : 'none' }}>
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>
                    </button>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 11, letterSpacing: '0.3em', color: C.red, fontWeight: 800 }}>お客さん</div>
                        {picked ? (
                            <>
                                <div style={{ fontFamily: EN, fontSize: 23, fontWeight: 600, lineHeight: 1.3, marginTop: 2 }}>{g.says}</div>
                                <div style={{ fontSize: 13.5, color: C.sub, marginTop: 3 }}>{g.ja}</div>
                            </>
                        ) : (
                            <div style={{ fontSize: 15, color: C.sub, marginTop: 4, lineHeight: 1.7 }}>何か言っている。丸いボタンで、何回でも聞ける。</div>
                        )}
                    </div>
                </div>
            </div>

            <div style={{ fontSize: 12, letterSpacing: '0.28em', color: C.sub, fontWeight: 800, margin: '16px 0 8px' }}>{picked ? (ok ? '通じた。お客さんが笑った。' : '大将なら、こう返す。') : '返す一言を、出す'}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {turn!.hand.map(c => {
                    const isRight = c.id === right.id;
                    const state = !picked ? 'idle' : isRight ? 'right' : c.id === picked ? 'wrong' : 'dim';
                    return (
                        <button key={c.id} type="button" onClick={() => pick(c.id)} disabled={!!picked} className={picked ? undefined : 'mine-card mine-btn'}
                            style={{ position: 'relative', aspectRatio: '2 / 3', borderRadius: 10, overflow: 'hidden', padding: 0, cursor: picked ? 'default' : 'pointer', background: C.paper2,
                                border: `5px solid ${state === 'right' ? C.gold : state === 'wrong' ? C.red : C.white}`, outline: `1px solid ${C.line}`,
                                opacity: state === 'dim' ? 0.4 : 1, boxShadow: state === 'right' ? '0 0 0 4px rgba(184,145,47,.3), 0 12px 28px rgba(27,42,65,.25)' : '0 6px 16px rgba(27,42,65,.16)', transition: 'opacity .3s ease, box-shadow .3s ease' }}>
                            <Art src={`${base}/art/${c.id}.webp`} alt="" kind={c.kind} />
                            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '22px 8px 8px', background: 'linear-gradient(180deg, rgba(27,42,65,0), rgba(27,42,65,.82) 55%)' }}>
                                <div style={{ fontFamily: EN, fontStyle: 'italic', fontWeight: 600, fontSize: 'clamp(12.5px, 2.6vw, 17px)', lineHeight: 1.22, color: '#FFF8E6', textShadow: '0 1px 3px rgba(0,0,0,.5)' }}>{c.line}</div>
                            </div>
                            {state === 'right' && <span style={{ position: 'absolute', top: 6, right: 6 }}><Seal text={ok ? '通じた' : 'これ'} size={40} color={ok ? C.red : C.indigo} /></span>}
                        </button>
                    );
                })}
            </div>

            {picked && (
                <div style={{ marginTop: 14, animation: 'mine-up .35s ease both' }}>
                    <div style={{ fontSize: 14.5, lineHeight: 1.8, color: C.ink, background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: '12px 14px' }}>
                        <b style={{ fontFamily: EN, fontStyle: 'italic', fontSize: 19 }}>{right.line}</b>
                        <span style={{ display: 'block', color: C.sub, fontSize: 13.5 }}>{right.ja}　{right.when}</span>
                    </div>
                    <button type="button" onClick={next} className="mine-btn" style={{ marginTop: 12, width: '100%', fontFamily: JA, fontSize: 17, fontWeight: 800, letterSpacing: '0.24em', padding: '15px 0', borderRadius: 12, border: 'none', cursor: 'pointer', background: C.indigo, color: '#F3EBD6' }}>
                        {i + 1 >= turns.length ? 'のれんをしまう' : '次のお客さん'}
                    </button>
                </div>
            )}
        </div>
    );
}

// ── 映画 ─────────────────────────────────────────────────

function Movie({ data, base, say, speaking }: { data: MineData; base: string; say: (id: string, text: string, rate?: number) => Promise<void>; speaking: string | null }) {
    return (
        <div style={{ maxWidth: 860, margin: '0 auto', padding: '22px 18px 0' }}>
            <Head en="ON SCREEN" title="映画" one={`${data.name}の一言は、映画の中でも言われている。同じ言い回しを、役者の声で聞きに行く。`} />
            <div style={{ display: 'grid', gap: 10 }}>
                {data.cards.map((c, i) => (
                    <div key={c.id} style={{ display: 'flex', gap: 12, alignItems: 'center', background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: 10, animation: `mine-up .45s ease ${Math.min(i, 10) * 0.03}s both` }}>
                        <button type="button" onClick={() => say(c.id, c.line)} aria-label={`${c.line} を聞く`} className="mine-btn"
                            style={{ position: 'relative', width: 58, height: 86, flex: '0 0 auto', borderRadius: 7, overflow: 'hidden', border: `3px solid ${C.white}`, outline: `1px solid ${speaking === c.id ? C.gold : C.line}`, padding: 0, cursor: 'pointer', background: C.paper2 }}>
                            <Art src={`${base}/art/${c.id}.webp`} alt="" />
                        </button>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontFamily: EN, fontStyle: 'italic', fontSize: 19, fontWeight: 600, lineHeight: 1.3 }}>{c.line}</div>
                            <div style={{ fontSize: 12.5, color: C.sub, marginTop: 2 }}>探す言い回し　<b style={{ fontFamily: EN, fontSize: 15, color: C.indigo, fontStyle: 'italic' }}>{c.phrase}</b>
                                {c.movie && <span style={{ marginLeft: 8, color: C.red, fontWeight: 700 }}>{c.movie.n.toLocaleString()}場面（{c.movie.at} に数えた）</span>}
                            </div>
                        </div>
                        <a href={ppUrl(c.phrase)} target="_blank" rel="noopener noreferrer" className="mine-btn"
                            style={{ flex: '0 0 auto', fontFamily: JA, fontSize: 13, fontWeight: 800, letterSpacing: '0.1em', padding: '10px 14px', borderRadius: 10, background: C.indigo, color: '#F3EBD6', textDecoration: 'none' }}>
                            映画で聞く
                        </a>
                    </div>
                ))}
            </div>
            <p style={{ fontSize: 12, color: C.faint, lineHeight: 1.8, margin: '14px 2px 0' }}>映画の場面は、外のサイト（PlayPhrase.me）が開いて流れます。このアプリの中に、映画の音や映像は置いていません。</p>
        </div>
    );
}

// ── 聞き取り ──────────────────────────────────────────────

function Hearing({ data }: { data: MineData }) {
    return (
        <div style={{ maxWidth: 820, margin: '0 auto', padding: '22px 18px 0' }}>
            <Head en="HEARING" title="聞き取り" one="このアプリは、ここから決まった。" />
            <p style={{ fontSize: 15, lineHeight: 2, margin: '0 0 20px', background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: '14px 16px' }}>{data.hearing.how}</p>

            <h3 style={{ fontSize: 13, letterSpacing: '0.3em', color: C.red, margin: '0 0 10px' }}>{data.name}が話したこと</h3>
            <div style={{ display: 'grid', gap: 12, marginBottom: 28 }}>
                {data.hearing.talk.map((t, i) => (
                    <div key={i} style={{ animation: `mine-up .45s ease ${i * 0.04}s both` }}>
                        <div style={{ fontSize: 12.5, color: C.sub, letterSpacing: '0.06em', marginBottom: 4 }}>AI　{t.q}</div>
                        <div style={{ fontSize: 16, lineHeight: 1.9, background: C.white, borderLeft: `4px solid ${C.indigo}`, borderRadius: '0 12px 12px 0', padding: '10px 14px' }}>{t.a}</div>
                    </div>
                ))}
            </div>

            <h3 style={{ fontSize: 13, letterSpacing: '0.3em', color: C.red, margin: '0 0 10px' }}>聞いたこと　→　こう作った</h3>
            <div style={{ display: 'grid', gap: 10 }}>
                {data.hearing.decisions.map((d, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 5fr) 22px minmax(0, 7fr)', gap: 8, alignItems: 'center', background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: '12px 14px' }}>
                        <div style={{ fontSize: 13.5, color: C.sub, lineHeight: 1.7 }}>{d.from}</div>
                        <div aria-hidden="true" style={{ color: C.gold, fontFamily: EN, fontSize: 22, textAlign: 'center' }}>&rarr;</div>
                        <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.7 }}>{d.to}</div>
                    </div>
                ))}
            </div>
            {data.sample && (
                <a href="/mine/start" style={{ display: 'block', marginTop: 26, padding: '18px 18px', background: C.indigo, color: C.white, borderRadius: 14, textDecoration: 'none', boxShadow: '0 10px 24px rgba(31,58,95,.28)' }}>
                    <span style={{ display: 'block', fontFamily: EN, fontSize: 12.5, letterSpacing: '0.36em', color: '#F3E3B0', fontWeight: 700 }}>YOUR TURN</span>
                    <span style={{ display: 'block', fontSize: 19, fontWeight: 800, letterSpacing: '0.05em', marginTop: 4 }}>同じことを、あなたの話でやります</span>
                    <span style={{ display: 'block', fontSize: 14, lineHeight: 1.8, marginTop: 4, opacity: 0.9 }}>自分の AI と30分話して、送るだけです。手順は6ステップ。全部、絵つきで書いてあります。</span>
                </a>
            )}
        </div>
    );
}

function Head({ en, title, one }: { en: string; title: string; one: string }) {
    return (
        <div style={{ margin: '0 0 16px' }}>
            <div style={{ fontFamily: EN, fontSize: 12.5, letterSpacing: '0.36em', color: C.gold, fontWeight: 700 }}>{en}</div>
            <h2 style={{ fontSize: 34, fontWeight: 800, letterSpacing: '0.16em', margin: '0 0 4px' }}>{title}</h2>
            <p style={{ fontSize: 14, color: C.sub, lineHeight: 1.8, margin: 0 }}>{one}</p>
        </div>
    );
}
