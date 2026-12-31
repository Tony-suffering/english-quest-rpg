'use client';

/**
 * Yachiyo さん1人のためのアプリ: /mine/yachiyo
 *
 * note のメンバーシップの掲示板に書いてくれた2つの希望(数学の問題を英語で解く、英語の道案内をゲーム感覚で)から作った。
 * 中身は、本人が note に書いた145本の記事から決めている。src/data/english/mine/yachiyo.json の made に、どの言葉から何を作ったかがある。
 * 絵は public/mine/yachiyo/art(地図は map.webp の絵、道の点は json の guide.nodes を 768 の升目で置く)、声は public/mine/yachiyo/voice(scripts/mine-voice-kokoro.py)。
 * 通信しない。記録は localStorage の mine:yachiyo:v1 にだけ残る。
 * 家族のこと、スカウトの子の名前、団の場所は入れない。
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import SayIt, { SayRef } from './SayIt';
import Drive from './Drive';
import Story, { StoryCovers, STORY_COUNT } from './Story';
import DRIVE from '@/data/english/mine/yachiyo-drive.json';
import SAY from '@/data/english/mine/yachiyo-say.json';

type VL = { v: string; en: string; ja: string };
type WordQ = { id: string; title: string; en: string; gloss: string[][]; answer: number; units: string[]; unit: string; say: string; ja: string };
type BoxQ = { id: string; en: string; answer: number; say: string; mark: string; ja: string };
type LiarP = { id: string; intro: VL; says: (VL & { who: string })[]; choices: string[]; answer: string; say: { v: string; en: string }; why: string[] };
type Opt = VL & { ok?: boolean; path?: string[]; ride?: boolean; react?: VL };
type Step = { says?: VL; options: Opt[] };
type Mission = { id: string; rank: string; who: string; title: string; pin: number[]; start: string; goal: string; ask: VL; steps: Step[]; thanks: VL };
type Turn = { he: VL; options: Opt[] };
export type YachiyoData = {
    slug: string; name: string;
    made: { from: string; to: string }[];
    math: {
        units: Record<string, { en: string; sym: string }>;
        word: WordQ[];
        box: { intro: VL; data: number[]; terms: string[][]; qs: BoxQ[] };
        collatz: { lines: VL[] };
        liar: LiarP[];
    };
    guide: {
        people: Record<string, { name: string }>;
        nodes: Record<string, number[]>;
        labels: [number, number, string, string][];
        stops: number[][];
        ranks: { id: string; name: string; note: string }[];
        sorry: VL;
        missions: Mission[];
        tram: { id: string; title: string; who: string; pin: number[]; lead: string; pardon: VL; turns: Turn[]; end: string; cubs: string };
    };
};

type WordSave = { n: boolean; u: boolean };
type Save = {
    word: Record<string, WordSave>;
    box: Record<string, boolean>;
    liar: Record<string, boolean>;
    collatz: number[];
    guide: Record<string, number>;
    tram: boolean;
    fan: Record<string, boolean>;
    drive: Record<string, number>;
    story: Record<string, boolean>;
    ja: boolean;
    ear: boolean;
};
type View = 'home' | 'fan' | 'math' | 'word' | 'box' | 'collatz' | 'liar' | 'guide' | 'mission' | 'tram' | 'drive' | 'story';

const C = {
    paper: '#F6EFDD', card: '#FFFDF6', ink: '#2B2A25', sub: '#6B6658', faint: '#A39C88', line: '#E2D6B8',
    moss: '#55733F', mossSoft: '#E6EDD8', teal: '#1F5F5B', brick: '#B4472F', brickSoft: '#F7E3DB', mustard: '#C8921B', mustardSoft: '#FBEFC9',
    river: '#BFDDE0', road: '#FFFFFF', park: '#CFE0B4',
};
const FONT = '"Hiragino Maru Gothic ProN", "Yu Gothic UI", "Noto Sans JP", "Meiryo", sans-serif';
const EN = 'Georgia, "Times New Roman", serif';
const NOTE_URL = 'https://note.com/tonio_english/message';
const ANIMAL: Record<string, { ja: string; en: string }> = { rabbit: { ja: 'うさぎ', en: 'Rabbit' }, deer: { ja: 'しか', en: 'Deer' }, bear: { ja: 'くま', en: 'Bear' }, owl: { ja: 'ふくろう', en: 'Owl' } };
// キャンプの絵の上の、4つの部屋の場所(%)。
const SPOT: Record<string, number[]> = { collatz: [70, 25], word: [27, 38], box: [66, 58], liar: [50, 93] };
const EMPTY: Save = { word: {}, box: {}, liar: {}, collatz: [], guide: {}, tram: false, fan: {}, drive: {}, story: {}, ja: true, ear: false };

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const fmt = (n: number) => n.toLocaleString('en-US');
const half = (x?: WordSave) => (x ? (x.n ? 0.5 : 0) + (x.u ? 0.5 : 0) : 0);

const btn = (bg: string, fg = '#fff'): React.CSSProperties => ({ border: 'none', borderRadius: 999, padding: '12px 22px', background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 0 rgba(43,42,37,.16)' });
const panel: React.CSSProperties = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 18, padding: 16, boxShadow: '0 6px 18px rgba(43,42,37,.06)' };
const label: React.CSSProperties = { fontSize: 11.5, letterSpacing: '0.22em', fontWeight: 800, color: C.moss };
const plain: React.CSSProperties = { border: 'none', background: 'transparent', padding: 0, textAlign: 'left', cursor: 'pointer', fontFamily: FONT };

// 声の印(三角)。絵文字は使わない。
function Ear({ color = C.teal, size = 30 }: { color?: string; size?: number }) {
    return (
        <span aria-hidden style={{ flex: '0 0 auto', width: size, height: size, borderRadius: '50%', background: color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width={size * 0.42} height={size * 0.42} viewBox="0 0 10 10"><path d="M2 1 L9 5 L2 9 Z" fill="#fff" /></svg>
        </span>
    );
}

function Face({ src, size = 44 }: { src: string; size?: number }) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} style={{ flex: '0 0 auto', width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${C.card}`, boxShadow: '0 3px 8px rgba(43,42,37,.18)', background: C.mustardSoft }} />;
}

function Keypad({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
    const press = (k: string) => {
        if (disabled) return;
        if (k === 'del') { onChange(value.slice(0, -1)); return; }
        if (k === '.' && (value.includes('.') || value === '')) return;
        if (value.replace('.', '').length >= 6) return;
        onChange(value + k);
    };
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6, opacity: disabled ? 0.45 : 1 }}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', 'del'].map(k => (
                <button key={k} onClick={() => press(k)} style={{ height: 44, borderRadius: 12, border: `1px solid ${C.line}`, background: k === 'del' ? C.brickSoft : C.card, color: C.ink, fontFamily: k === 'del' ? FONT : EN, fontSize: k === 'del' ? 13 : 20, fontWeight: 700, cursor: 'pointer' }}>{k === 'del' ? '消す' : k}</button>
            ))}
        </div>
    );
}

function Stars({ n }: { n: number }) {
    if (!n) return <span style={{ fontSize: 12, color: C.faint, fontWeight: 700 }}>まだ</span>;
    return (
        <span aria-label={`星${n}つ`} style={{ display: 'inline-flex', gap: 2 }}>
            {[1, 2, 3].map(i => <svg key={i} width="15" height="15" viewBox="0 0 20 20"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z" fill={i <= n ? C.mustard : C.line} /></svg>)}
        </span>
    );
}

function Head({ en, title, back, right }: { en: string; title: string; back: () => void; right?: React.ReactNode }) {
    return (
        <div style={{ paddingTop: 16 }}>
            <button onClick={back} className="y-tap" style={{ ...plain, color: C.sub, fontWeight: 800, fontSize: 13.5, padding: '6px 0' }}>← もどる</button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
                <div>
                    <div style={label}>{en}</div>
                    <h2 style={{ margin: '2px 0 0', fontSize: 22, fontWeight: 900 }}>{title}</h2>
                </div>
                {right}
            </div>
        </div>
    );
}

type Say = (id: string, text: string) => Promise<void>;
type Update = (fn: (s: Save) => Save) => void;
type RoomProps = { data: YachiyoData; save: Save; update: Update; say: Say; back: () => void };

export default function YachiyoApp({ data }: { data: YachiyoData }) {
    const base = `/mine/${data.slug}`;
    const key = `mine:${data.slug}:v1`;
    const [view, setView] = useState<View>('home');
    const [missionId, setMissionId] = useState('');
    const [storyId, setStoryId] = useState('c1');
    const [tramFrom, setTramFrom] = useState<View>('guide');
    const [save, setSave] = useState<Save>(EMPTY);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => { try { const raw = localStorage.getItem(key); if (raw) setSave({ ...EMPTY, ...JSON.parse(raw) }); } catch { /* 記録なしで始める */ } }, [key]);
    const update = useCallback<Update>(fn => {
        setSave(s => { const n = fn(s); try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* 残せなくても遊べる */ } return n; });
    }, [key]);

    const storyDone = useCallback((id: string) => update(s => (s.story[id] ? s : { ...s, story: { ...s.story, [id]: true } })), [update]);
    const stop = useCallback(() => {
        if (audioRef.current) { audioRef.current.onended = null; audioRef.current.onerror = null; audioRef.current.pause(); audioRef.current = null; }
        try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
    }, []);
    // 声を出して、終わったら戻る。ファイルが無い時は端末の読み上げで代わりをする。
    const say = useCallback<Say>((id, text) => new Promise<void>(resolve => {
        stop();
        let done = false;
        const end = () => { if (!done) { done = true; resolve(); } };
        const fallback = () => {
            try {
                const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; u.onend = end; u.onerror = end;
                window.speechSynthesis.speak(u);
            } catch { end(); }
        };
        const a = new Audio(`${base}/voice/${id}.mp3`);
        a.onended = end; a.onerror = fallback;
        audioRef.current = a;
        a.play().catch(end);
        setTimeout(end, 14000);
    }), [base, stop]);
    useEffect(() => stop, [stop]);

    const go = (v: View) => { stop(); setView(v); window.scrollTo(0, 0); };
    const wordScore = data.math.word.reduce((t, w) => t + half(save.word[w.id]), 0);
    const cleared = data.guide.missions.filter(m => save.guide[m.id]).length;
    const tab = view === 'home' || view === 'story' ? 'home' : ['math', 'word', 'box', 'collatz', 'liar'].includes(view) ? 'math' : 'guide';
    const mission = data.guide.missions.find(m => m.id === missionId);

    return (
        <div style={{ minHeight: '100vh', background: C.paper, color: C.ink, fontFamily: FONT, paddingBottom: 96 }}>
            <style>{`@keyframes yshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}} @keyframes yin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}} .y-in{animation:yin .28s ease both} .y-tap{-webkit-tap-highlight-color:transparent} .y-wrap{max-width:560px} @media(min-width:900px){.y-wrap.y-wide{max-width:940px} .y-hero{aspect-ratio:16/6.4!important} .y-covers{grid-template-columns:repeat(4,1fr)!important;gap:14px!important} .y-covers>.y-big{grid-column:span 2!important;grid-row:span 2;aspect-ratio:auto!important} .y-covers>.y-last{aspect-ratio:16/4.6!important} .y-doors{grid-template-columns:repeat(3,1fr)} .y-doors>button{aspect-ratio:4/3.4!important} .y-story{max-width:760px;margin:0 auto}} @keyframes ybob{0%,100%{margin-top:0}50%{margin-top:-5px}} .y-spot{animation:ybob 2.6s ease-in-out infinite} .y-spot:nth-of-type(2){animation-delay:.5s} .y-spot:nth-of-type(3){animation-delay:1s} .y-spot:nth-of-type(4){animation-delay:1.5s}`}</style>
            <div className={view === 'home' || view === 'story' ? 'y-wrap y-wide' : 'y-wrap'} style={{ margin: '0 auto', padding: '0 16px' }}>

                {view === 'home' && (
                    <div>
                        <div className="y-hero" style={{ position: 'relative', margin: '0 -16px', aspectRatio: '4 / 3.6', overflow: 'hidden', borderRadius: '0 0 28px 28px' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`${base}/art/hero.webp`} alt="川にかかる橋を渡る路面電車を、カブスカウトたちと見ている絵" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%' }} />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(246,239,221,0) 62%, rgba(246,239,221,.96) 100%)' }} />
                            <div style={{ position: 'absolute', left: 18, right: 18, bottom: 10 }}>
                                <div style={{ ...label, color: C.brick }}>MADE FOR YACHIYO</div>
                                <h1 style={{ margin: '2px 0 0', fontSize: 'clamp(24px, 7.4vw, 32px)', fontWeight: 900, letterSpacing: '0.03em' }}>Yachiyoさんの英語</h1>
                            </div>
                        </div>
                        <p style={{ margin: '14px 2px 0', fontSize: 14, lineHeight: 1.9, color: C.sub }}>noteを最初の記事から全部読んで、Yachiyoさんの歩みを{STORY_COUNT}話の漫画にしました。コマの語りと台詞は、Yachiyoさんがnoteに書いた文そのままです。各話の最後に、英語か数学を1つ解きます。</p>
                        <div style={{ marginTop: 16 }}>
                            <StoryCovers base={base} done={save.story} open={id => { setStoryId(id); go('story'); }} />
                        </div>
                        <div style={{ ...label, marginTop: 30 }}>PLAYGROUND</div>
                        <div style={{ fontSize: 19, fontWeight: 900, marginTop: 2 }}>掲示板に書いてくれた2つと、大みそかの1つ</div>

                        <div className="y-doors" style={{ display: 'grid', gap: 14, marginTop: 14 }}>
                        {[
                            { v: 'math' as View, img: 'camp', en: 'MATH IN ENGLISH', t: '数学を英語で解く', s: `${wordScore} / ${data.math.word.length} 点`, pos: '50% 58%' },
                            { v: 'guide' as View, img: 'map', en: 'HIROSHIMA GUIDE', t: '英語で道案内', s: `${cleared} / ${data.guide.missions.length} 人を案内`, pos: '28% 42%' },
                            { v: 'fan' as View, img: 'night', en: "NEW YEAR'S EVE", t: '好きを英語で言う', s: `${SAY.fan.filter(id => save.fan[id]).length} / ${SAY.fan.length} 文`, pos: '50% 40%' },
                        ].map(d => (
                            <button key={d.v} className="y-tap" onClick={() => go(d.v)} style={{ position: 'relative', display: 'block', width: '100%', aspectRatio: '16 / 7.5', padding: 0, border: 'none', borderRadius: 22, overflow: 'hidden', cursor: 'pointer', fontFamily: FONT, boxShadow: '0 10px 24px rgba(43,42,37,.16)', background: C.mossSoft }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`${base}/art/${d.img}.webp`} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', objectFit: 'cover', objectPosition: d.pos }} />
                                <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(43,42,37,0) 45%, rgba(43,42,37,.72) 100%)' }} />
                                <span style={{ position: 'absolute', left: 16, right: 16, bottom: 14, textAlign: 'left', color: '#fff' }}>
                                    <span style={{ ...label, display: 'block', color: '#F3E3B0' }}>{d.en}</span>
                                    <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 10 }}>
                                        <span style={{ fontSize: 23, fontWeight: 900 }}>{d.t}</span>
                                        <span style={{ fontSize: 12.5, fontWeight: 800, background: 'rgba(255,253,246,.92)', color: C.brick, borderRadius: 999, padding: '4px 10px', whiteSpace: 'nowrap' }}>{d.s}</span>
                                    </span>
                                </span>
                            </button>
                        ))}
                        </div>

                        <details style={{ ...panel, marginTop: 22 }}>
                            <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 14.5 }}>こう作りました</summary>
                            <p style={{ margin: '12px 0 0', fontSize: 13.5, lineHeight: 1.9, color: C.sub }}>noteの記事を145本、全部読んでから作りました。かぎかっこの中がYachiyoさんの書いた言葉、その下がそこから作った物です。</p>
                            {data.made.map(m => (
                                <div key={m.from} style={{ marginTop: 14, paddingTop: 14, borderTop: `1px dashed ${C.line}` }}>
                                    <div style={{ fontSize: 14, fontWeight: 800, color: C.brick }}>「{m.from}」</div>
                                    <div style={{ marginTop: 6, fontSize: 13.5, lineHeight: 1.85 }}>{m.to}</div>
                                </div>
                            ))}
                            <p style={{ margin: '16px 0 0', fontSize: 13.5, lineHeight: 1.9, color: C.sub }}>直したい所や足したい物があれば、noteのメッセージで教えてください。記録はこの端末の中にだけ残ります。</p>
                            <a href={NOTE_URL} target="_blank" rel="noreferrer" style={{ ...btn(C.moss), display: 'inline-block', marginTop: 10, textDecoration: 'none', fontSize: 14 }}>noteでメッセージを送る</a>
                        </details>
                    </div>
                )}

                {view === 'math' && (
                    <div style={{ position: 'relative', margin: '0 -16px' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`${base}/art/camp.webp`} alt="カブ隊のキャンプ場の絵" style={{ display: 'block', width: '100%', maxWidth: 'none' }} />
                        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, padding: '18px 18px 40px', background: 'linear-gradient(180deg, rgba(246,239,221,.95) 0%, rgba(246,239,221,0) 100%)' }}>
                            <div style={label}>MATH IN ENGLISH</div>
                            <h2 style={{ margin: '2px 0 0', fontSize: 24, fontWeight: 900 }}>数学を英語で解く</h2>
                        </div>
                        {([
                            { v: 'collatz' as View, t: 'コラッツ', s: save.collatz.length ? `${save.collatz.length}つの数で1へ` : '1になるまで', x: SPOT.collatz[0], y: SPOT.collatz[1] },
                            { v: 'word' as View, t: '単位まで言う', s: `${wordScore} / ${data.math.word.length} 点`, x: SPOT.word[0], y: SPOT.word[1] },
                            { v: 'box' as View, t: '箱ひげ図', s: `${data.math.box.qs.filter(q => save.box[q.id]).length} / ${data.math.box.qs.length} 問`, x: SPOT.box[0], y: SPOT.box[1] },
                            { v: 'liar' as View, t: 'うそつきはだれだ', s: `${data.math.liar.filter(p => save.liar[p.id]).length} / ${data.math.liar.length} 問`, x: SPOT.liar[0], y: SPOT.liar[1] },
                        ]).map(r => (
                            <button key={r.v} className="y-tap y-spot" onClick={() => go(r.v)} style={{ position: 'absolute', left: `${r.x}%`, top: `${r.y}%`, transform: 'translate(-50%, -50%)', border: `2px solid ${C.card}`, background: 'rgba(255,253,246,.96)', borderRadius: 18, padding: '9px 15px 8px', textAlign: 'center', cursor: 'pointer', fontFamily: FONT, color: C.ink, boxShadow: '0 6px 0 rgba(43,42,37,.22), 0 10px 22px rgba(43,42,37,.25)', whiteSpace: 'nowrap' }}>
                                <span style={{ display: 'block', fontSize: 16, fontWeight: 900 }}>{r.t}</span>
                                <span style={{ display: 'block', marginTop: 1, fontSize: 11.5, fontWeight: 800, color: C.brick }}>{r.s}</span>
                            </button>
                        ))}
                    </div>
                )}

                {view === 'fan' && <FanRoom base={base} save={save} update={update} say={say} back={() => go('home')} />}
                {view === 'word' && <WordRoom data={data} base={base} save={save} update={update} say={say} back={() => go('math')} />}
                {view === 'box' && <BoxRoom data={data} base={base} save={save} update={update} say={say} back={() => go('math')} />}
                {view === 'collatz' && <CollatzRoom data={data} base={base} save={save} update={update} say={say} back={() => go('math')} />}
                {view === 'liar' && <LiarRoom data={data} base={base} save={save} update={update} say={say} back={() => go('math')} />}

                {view === 'guide' && <GuideMap data={data} base={base} save={save} start={id => { setMissionId(id); go('mission'); }} tram={() => { setTramFrom('guide'); go('tram'); }} drive={() => go('drive')} />}
                {view === 'story' && <Story id={storyId} base={base} say={say} done={save.story} onDone={storyDone} back={() => go('home')} go={id => { stop(); setStoryId(id); }} tram={() => { setTramFrom('story'); go('tram'); }} />}
                {view === 'drive' && <Drive base={base} say={say} cleared={save.drive} onClear={(id, n) => update(s => ({ ...s, drive: { ...s.drive, [id]: Math.max(s.drive[id] || 0, n) } }))} back={() => go('guide')} />}

                {view === 'mission' && mission && (
                    <MissionPlay key={mission.id} data={data} base={base} m={mission} save={save} update={update} say={say} stop={stop}
                        back={() => go('guide')}
                        next={() => { const i = data.guide.missions.findIndex(x => x.id === mission.id); const n = data.guide.missions[i + 1]; if (n) { stop(); setMissionId(n.id); window.scrollTo(0, 0); } else { setTramFrom('guide'); go('tram'); } }} />
                )}
                {view === 'tram' && <TramTalk data={data} base={base} save={save} update={update} say={say} back={() => go(tramFrom)} />}
            </div>

            <nav style={{ position: 'fixed', left: 0, right: 0, bottom: 0, background: 'rgba(255,253,246,.96)', borderTop: `1px solid ${C.line}`, backdropFilter: 'blur(8px)' }}>
                <div style={{ maxWidth: 560, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: '8px 12px calc(8px + env(safe-area-inset-bottom))' }}>
                    {([['home', 'ホーム'], ['math', '数学'], ['guide', '道案内']] as [View, string][]).map(([v, t]) => (
                        <button key={v} className="y-tap" onClick={() => go(v)} style={{ border: 'none', background: tab === v ? C.mossSoft : 'transparent', color: tab === v ? C.moss : C.sub, borderRadius: 14, padding: '11px 0', fontFamily: FONT, fontWeight: 800, fontSize: 14.5, cursor: 'pointer' }}>{t}</button>
                    ))}
                </div>
            </nav>
        </div>
    );
}

// 英文。意味を出せる語には点線が付く。押すと下に日本語が出る。
function Gloss({ text, gloss, onPick }: { text: string; gloss: string[][]; onPick: (g: string[]) => void }) {
    const parts = useMemo(() => {
        if (!gloss.length) return [text];
        const esc = (s: string) => s.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
        return text.split(new RegExp('(' + gloss.map(g => esc(g[0])).join('|') + ')', 'g'));
    }, [text, gloss]);
    return (
        <span>
            {parts.map((p, i) => {
                const g = gloss.find(x => x[0] === p);
                return g ? <span key={i} onClick={() => onPick(g)} style={{ borderBottom: `2px dotted ${C.mustard}`, cursor: 'pointer' }}>{p}</span> : <span key={i}>{p}</span>;
            })}
        </span>
    );
}

function WordRoom({ data, base, save, update, say, back }: RoomProps & { base: string }) {
    const qs = data.math.word;
    const [i, setI] = useState(0);
    const [num, setNum] = useState('');
    const [unit, setUnit] = useState('');
    const [res, setRes] = useState<WordSave | null>(null);
    const [g, setG] = useState<string[] | null>(null);
    const q = qs[i];
    const units = data.math.units;

    const check = () => {
        if (!num || !unit || res) return;
        const r = { n: Math.abs(parseFloat(num) - q.answer) < 1e-9, u: unit === q.unit };
        setRes(r);
        update(s => (half(s.word[q.id]) > half(r) ? s : { ...s, word: { ...s.word, [q.id]: r } }));
        say(`${q.id}_s`, q.say);
    };
    const move = (k: number) => { setI((k + qs.length) % qs.length); setNum(''); setUnit(''); setRes(null); setG(null); };
    const total = qs.reduce((t, w) => t + half(save.word[w.id]), 0);

    return (
        <div>
            <Head en="NUMBER AND UNIT" title="単位まで言う" back={back} right={<div style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: C.brick }}>{total}<span style={{ fontSize: 13, color: C.sub }}> / {qs.length}</span></div>} />
            <div style={{ marginTop: 12, display: 'flex', gap: 5 }}>
                {qs.map((w, k) => { const h = half(save.word[w.id]); return <button key={w.id} onClick={() => move(k)} aria-label={`${k + 1}問め`} style={{ flex: 1, height: 9, borderRadius: 999, border: k === i ? `2px solid ${C.ink}` : 'none', padding: 0, cursor: 'pointer', background: h === 1 ? C.moss : h === 0.5 ? C.mustard : save.word[w.id] ? C.brick : C.line }} />; })}
            </div>

            <div key={q.id} className="y-in" style={{ ...panel, marginTop: 14, overflow: 'hidden' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${base}/art/${q.id}.webp`} alt="" style={{ display: 'block', width: 'calc(100% + 32px)', maxWidth: 'none', margin: '-16px -16px 12px', aspectRatio: '16 / 8.4', objectFit: 'cover' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: C.moss }}>{i + 1}. {q.title}</div>
                    <button onClick={() => say(q.id, q.en)} className="y-tap" aria-label="問題を聞く" style={plain}><Ear /></button>
                </div>
                <div style={{ marginTop: 10, fontFamily: EN, fontSize: 19, lineHeight: 1.6 }}><Gloss text={q.en} gloss={q.gloss} onPick={setG} /></div>
                <div style={{ marginTop: 8, minHeight: 22, fontSize: 13, color: g ? C.mustard : C.faint, fontWeight: 700 }}>{g ? `${g[0]} = ${g[1]}` : '点線の語を押すと、意味が出ます。'}</div>
            </div>

            <div style={{ ...panel, marginTop: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ flex: '0 0 42%', height: 54, borderRadius: 14, border: `2px solid ${res ? (res.n ? C.moss : C.brick) : C.line}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: EN, fontSize: 28, fontWeight: 700 }}>{num || <span style={{ color: C.line }}>?</span>}</div>
                    <div style={{ flex: 1, fontFamily: EN, fontSize: 16, fontWeight: 700, color: unit ? (res ? (res.u ? C.moss : C.brick) : C.ink) : C.faint }}>{unit ? units[unit].en : 'unit'}</div>
                </div>
                <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {q.units.map(u => (
                        <button key={u} onClick={() => !res && setUnit(u)} className="y-tap" style={{ border: `2px solid ${unit === u ? C.teal : C.line}`, background: unit === u ? '#E3F0EE' : C.card, color: C.ink, borderRadius: 999, padding: '8px 13px', fontFamily: EN, fontSize: 14.5, fontWeight: 700, cursor: 'pointer' }}>
                            {units[u].en} <span style={{ fontFamily: FONT, fontSize: 12, color: C.sub }}>{units[u].sym}</span>
                        </button>
                    ))}
                </div>
                <div style={{ marginTop: 12 }}><Keypad value={num} onChange={setNum} disabled={!!res} /></div>
                {!res && <button onClick={check} style={{ ...btn(num && unit ? C.teal : C.faint), marginTop: 14, width: '100%' }}>答える</button>}
            </div>

            {res && (
                <div className="y-in" style={{ ...panel, marginTop: 12, borderColor: res.n && res.u ? C.moss : C.mustard, background: res.n && res.u ? C.mossSoft : C.mustardSoft }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                        {([['数字', res.n], ['単位', res.u]] as [string, boolean][]).map(([t, ok]) => (
                            <div key={t} style={{ flex: 1, background: C.card, borderRadius: 12, padding: '8px 10px', textAlign: 'center' }}>
                                <div style={{ fontSize: 12, color: C.sub, fontWeight: 700 }}>{t}</div>
                                <div style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: ok ? C.moss : C.brick }}>{ok ? '+0.5' : '0'}</div>
                            </div>
                        ))}
                    </div>
                    <button onClick={() => say(`${q.id}_s`, q.say)} className="y-tap" style={{ ...plain, marginTop: 12, width: '100%', display: 'flex', gap: 10, alignItems: 'center' }}>
                        <Ear color={C.moss} />
                        <span style={{ fontFamily: EN, fontSize: 18, fontWeight: 700, color: C.ink, lineHeight: 1.45 }}>{q.say}</span>
                    </button>
                    <div style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.85 }}>{q.ja}</div>
                    <div style={{ marginTop: 14 }}><SayIt id={q.id} say={say} /></div>
                    <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                        {!(res.n && res.u) && <button onClick={() => { setNum(''); setUnit(''); setRes(null); }} style={{ ...btn(C.card, C.ink), flex: 1, border: `1px solid ${C.line}` }}>もう一度</button>}
                        <button onClick={() => move(i + 1)} style={{ ...btn(C.teal), flex: 1 }}>次の問題</button>
                    </div>
                </div>
            )}
            <div style={{ marginTop: 12 }}><SayRef say={say} /></div>
        </div>
    );
}

// 大みそかの夜に足した部屋。好きな歌を聞いた時の気持ちを、英語の文に組み立てる。歌詞は入れない。
function FanRoom({ base, save, update, say, back }: { base: string; save: Save; update: Update; say: Say; back: () => void }) {
    const ids = SAY.fan;
    const [i, setI] = useState(() => Math.max(0, ids.findIndex(id => !save.fan[id])));
    const id = ids[i];
    return (
        <div>
            <Head en="NEW YEAR'S EVE" title="好きを英語で言う" back={back} right={<div style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: C.brick }}>{ids.filter(x => save.fan[x]).length}<span style={{ fontSize: 13, color: C.sub }}> / {ids.length}</span></div>} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/art/night.webp`} alt="大みそかの夜、こたつでテレビの歌番組を見ている絵" style={{ display: 'block', width: 'calc(100% + 32px)', maxWidth: 'none', margin: '12px -16px 0', aspectRatio: '16 / 9', objectFit: 'cover' }} />
            <p style={{ margin: '12px 2px 0', fontSize: 13.5, lineHeight: 1.85, color: C.sub }}>好きな歌を聞いた時の気持ちを、英語の文に組み立てます。</p>
            <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                {ids.map((x, k) => <button key={x} onClick={() => setI(k)} aria-label={`${k + 1}文め`} style={{ flex: 1, height: 9, borderRadius: 999, border: k === i ? `2px solid ${C.ink}` : 'none', padding: 0, cursor: 'pointer', background: save.fan[x] ? C.moss : C.line }} />)}
            </div>
            <div style={{ marginTop: 12 }}><SayIt id={id} say={say} head={['SAY IT IN ENGLISH', 'この気持ちを英語で']} onDone={() => update(s => ({ ...s, fan: { ...s.fan, [id]: true } }))} /></div>
            <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                {i > 0 && <button onClick={() => setI(i - 1)} style={{ ...btn(C.card, C.ink), flex: 1, border: `1px solid ${C.line}` }}>前の文</button>}
                {i + 1 < ids.length && <button onClick={() => setI(i + 1)} style={{ ...btn(C.teal), flex: 1 }}>次の文</button>}
            </div>
        </div>
    );
}

function BoxRoom({ data, base, save, update, say, back }: RoomProps & { base: string }) {
    const b = data.math.box;
    const [i, setI] = useState(0);
    const [num, setNum] = useState('');
    const [res, setRes] = useState<boolean | null>(null);
    const q = b.qs[i];
    const X = (v: number) => 20 + v * 20;
    const [mn, q1, med, q3, mx] = [2, 4, 7, 10, 14];
    const show = res !== null ? q.mark : '';
    const hi = (k: string) => (show === k ? C.brick : C.ink);

    const check = () => {
        if (!num || res !== null) return;
        const ok = parseFloat(num) === q.answer;
        setRes(ok);
        if (ok) update(s => ({ ...s, box: { ...s.box, [q.id]: true } }));
        say(`${q.id}_s`, q.say);
    };
    const move = (k: number) => { setI(k); setNum(''); setRes(null); };

    return (
        <div>
            <Head en="BOX PLOT" title="箱ひげ図" back={back} right={<div style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: C.brick }}>{b.qs.filter(x => save.box[x.id]).length}<span style={{ fontSize: 13, color: C.sub }}> / {b.qs.length}</span></div>} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/art/r_box.webp`} alt="ロープを結ぶカブスカウトたちの絵" style={{ display: 'block', width: 'calc(100% + 32px)', maxWidth: 'none', margin: '12px -16px 0', aspectRatio: '16 / 8', objectFit: 'cover' }} />
            <div style={{ ...panel, marginTop: 14 }}>
                <button onClick={() => say(b.intro.v, b.intro.en)} className="y-tap" style={{ ...plain, width: '100%', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <Ear />
                    <span style={{ fontFamily: EN, fontSize: 16, lineHeight: 1.55, color: C.ink }}>{b.intro.en}</span>
                </button>
                <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.75, color: C.sub }}>{b.intro.ja}</div>
                <svg viewBox="0 0 340 150" style={{ width: '100%', marginTop: 10, display: 'block' }}>
                    {b.data.map(v => <circle key={v} cx={X(v)} cy={26} r={5} fill={C.mustard} />)}
                    <line x1={X(mn)} y1={70} x2={X(q1)} y2={70} stroke={hi('range')} strokeWidth={2.5} />
                    <line x1={X(q3)} y1={70} x2={X(mx)} y2={70} stroke={hi('range')} strokeWidth={2.5} />
                    <line x1={X(mn)} y1={58} x2={X(mn)} y2={82} stroke={hi('range')} strokeWidth={2.5} />
                    <line x1={X(mx)} y1={58} x2={X(mx)} y2={82} stroke={hi('range')} strokeWidth={2.5} />
                    <rect x={X(q1)} y={50} width={X(q3) - X(q1)} height={40} fill={show === 'iqr' ? C.brickSoft : C.mossSoft} stroke={show === 'iqr' ? C.brick : C.ink} strokeWidth={2.5} />
                    <line x1={X(q1)} y1={50} x2={X(q1)} y2={90} stroke={hi('q1')} strokeWidth={show === 'q1' ? 5 : 2.5} />
                    <line x1={X(q3)} y1={50} x2={X(q3)} y2={90} stroke={hi('q3')} strokeWidth={show === 'q3' ? 5 : 2.5} />
                    <line x1={X(med)} y1={50} x2={X(med)} y2={90} stroke={hi('med')} strokeWidth={show === 'med' ? 5 : 2.5} />
                    <line x1={X(0)} y1={112} x2={X(16)} y2={112} stroke={C.faint} strokeWidth={1.5} />
                    {[0, 2, 4, 6, 8, 10, 12, 14, 16].map(v => (
                        <g key={v}>
                            <line x1={X(v)} y1={108} x2={X(v)} y2={116} stroke={C.faint} strokeWidth={1.5} />
                            <text x={X(v)} y={132} textAnchor="middle" fontSize={12} fontFamily={EN} fill={C.sub}>{v}</text>
                        </g>
                    ))}
                    <text x={334} y={146} textAnchor="end" fontSize={10} fill={C.faint}>knots</text>
                </svg>
            </div>

            <div style={{ marginTop: 12, display: 'flex', gap: 6 }}>
                {b.qs.map((x, k) => <button key={x.id} onClick={() => move(k)} style={{ flex: 1, height: 9, borderRadius: 999, border: k === i ? `2px solid ${C.ink}` : 'none', padding: 0, cursor: 'pointer', background: save.box[x.id] ? C.moss : C.line }} aria-label={`${k + 1}問め`} />)}
            </div>
            <div key={q.id} className="y-in" style={{ ...panel, marginTop: 10 }}>
                <button onClick={() => say(q.id, q.en)} className="y-tap" style={{ ...plain, width: '100%', display: 'flex', gap: 10, alignItems: 'center' }}>
                    <Ear />
                    <span style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: C.ink }}>{q.en}</span>
                </button>
                <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ flex: '0 0 34%', height: 50, borderRadius: 14, border: `2px solid ${res === null ? C.line : res ? C.moss : C.brick}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: EN, fontSize: 26, fontWeight: 700 }}>{num || <span style={{ color: C.line }}>?</span>}</div>
                    {res === null
                        ? <button onClick={check} style={{ ...btn(num ? C.teal : C.faint), flex: 1 }}>答える</button>
                        : <div style={{ flex: 1, fontFamily: EN, fontSize: 17, fontWeight: 700, color: res ? C.moss : C.brick }}>{q.say}</div>}
                </div>
                {res === null && <div style={{ marginTop: 12 }}><Keypad value={num} onChange={setNum} /></div>}
                {res !== null && (
                    <div className="y-in">
                        <div style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.85 }}>{q.ja}</div>
                        <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                            {!res && <button onClick={() => { setNum(''); setRes(null); }} style={{ ...btn(C.card, C.ink), flex: 1, border: `1px solid ${C.line}` }}>もう一度</button>}
                            {i + 1 < b.qs.length && <button onClick={() => move(i + 1)} style={{ ...btn(C.teal), flex: 1 }}>次の問い</button>}
                        </div>
                    </div>
                )}
            </div>

            <div style={{ ...panel, marginTop: 12 }}>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: C.moss }}>言い方</div>
                {b.terms.map(t => (
                    <div key={t[0]} style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13.5 }}>
                        <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 15 }}>{t[0]}</span><span style={{ color: C.sub, textAlign: 'right' }}>{t[1]}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function CollatzRoom({ data, base, update, say, back }: RoomProps & { base: string }) {
    const L = useMemo(() => Object.fromEntries(data.math.collatz.lines.map(l => [l.v, l])), [data]);
    const [real, setReal] = useState(false);
    const [start, setStart] = useState(7);
    const [path, setPath] = useState<number[]>([7]);
    const [bad, setBad] = useState(0);
    const [auto, setAuto] = useState(false);
    const n = path[path.length - 1];
    const done = n === 1;
    const steps = path.length - 1;
    const peak = Math.max(...path);
    const oddLine = real ? L.c_odd3 : L.c_odd1;
    const rule = real ? L.c_rule_real : L.c_rule_book;

    const reset = (s: number, r = real) => { setAuto(false); setReal(r); setStart(s); setPath([s]); setBad(0); };
    const nextOf = useCallback((v: number) => (v % 2 === 0 ? v / 2 : real ? v * 3 + 1 : v + 1), [real]);
    const reached = useCallback(() => {
        say('c_done', L.c_done.en);
        update(s => (s.collatz.includes(start) ? s : { ...s, collatz: [...s.collatz, start].slice(-8) }));
    }, [say, update, start, L]);
    const press = (even: boolean) => {
        if (done || auto) return;
        if ((n % 2 === 0) !== even) { setBad(x => x + 1); return; }
        const v = nextOf(n);
        setBad(0);
        setPath(p => [...p, v]);
        if (v === 1) reached(); else say(even ? 'c_even' : oddLine.v, even ? L.c_even.en : oddLine.en);
    };
    useEffect(() => {
        if (!auto || done) return;
        const t = setTimeout(() => {
            const v = nextOf(n);
            setPath(p => [...p, v]);
            if (v === 1) { setAuto(false); reached(); }
        }, 70);
        return () => clearTimeout(t);
    }, [auto, done, n, nextOf, reached]);

    const pts = path.map((v, k) => `${path.length > 1 ? (k / (path.length - 1)) * 300 + 10 : 10},${86 - (v / peak) * 72}`).join(' ');

    return (
        <div>
            <Head en="THE COLLATZ GAME" title="コラッツ" back={back} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/art/r_collatz.webp`} alt="上がったり下がったりする階段の絵" style={{ display: 'block', width: 'calc(100% + 32px)', maxWidth: 'none', margin: '12px -16px 0', aspectRatio: '16 / 8', objectFit: 'cover' }} />
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {([[false, '問題集の決まり', '奇数は1をたす'], [true, '本物の決まり', '奇数は3倍して1をたす']] as [boolean, string, string][]).map(([r, t, d]) => (
                    <button key={t} onClick={() => reset(start, r)} className="y-tap" style={{ border: `2px solid ${real === r ? C.teal : C.line}`, background: real === r ? '#E3F0EE' : C.card, borderRadius: 14, padding: '9px 8px', fontFamily: FONT, cursor: 'pointer', color: C.ink }}>
                        <span style={{ display: 'block', fontSize: 14, fontWeight: 800 }}>{t}</span>
                        <span style={{ display: 'block', fontSize: 11.5, color: C.sub }}>{d}</span>
                    </button>
                ))}
            </div>
            <button onClick={() => say(rule.v, rule.en)} className="y-tap" style={{ ...panel, marginTop: 10, width: '100%', display: 'flex', gap: 10, alignItems: 'flex-start', textAlign: 'left', cursor: 'pointer', fontFamily: FONT }}>
                <Ear />
                <span>
                    <span style={{ display: 'block', fontFamily: EN, fontSize: 15.5, lineHeight: 1.55, color: C.ink }}>{rule.en}</span>
                    <span style={{ display: 'block', marginTop: 4, fontSize: 12.5, color: C.sub, lineHeight: 1.7 }}>{rule.ja}</span>
                </span>
            </button>

            <div style={{ marginTop: 12, display: 'flex', gap: 7, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12.5, fontWeight: 800, color: C.sub }}>はじめの数</span>
                {[6, 7, 12, 27].map(s => <button key={s} onClick={() => reset(s)} style={{ border: `2px solid ${start === s ? C.brick : C.line}`, background: start === s ? C.brickSoft : C.card, borderRadius: 999, minWidth: 44, padding: '6px 0', fontFamily: EN, fontSize: 16, fontWeight: 700, cursor: 'pointer', color: C.ink }}>{s}</button>)}
                <button onClick={() => reset(3 + Math.floor(Math.random() * 60))} style={{ border: `2px solid ${C.line}`, background: C.card, borderRadius: 999, padding: '7px 12px', fontFamily: FONT, fontSize: 12.5, fontWeight: 800, cursor: 'pointer', color: C.ink }}>おまかせ</button>
            </div>

            <div style={{ ...panel, marginTop: 12, textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 800, color: C.sub }}>
                    <span>{steps} steps</span><span>highest: {fmt(peak)}</span>
                </div>
                <div key={`${path.length}-${bad}`} style={{ margin: '6px 0 2px', fontFamily: EN, fontSize: n > 9999 ? 50 : 66, fontWeight: 700, lineHeight: 1.1, color: done ? C.moss : C.ink, animation: bad ? 'yshake .3s' : 'yin .18s' }}>{fmt(n)}</div>
                <svg viewBox="0 0 320 92" style={{ width: '100%', display: 'block' }}>
                    <line x1="10" y1="86" x2="310" y2="86" stroke={C.line} strokeWidth="1.5" />
                    {path.length > 1 && <polyline points={pts} fill="none" stroke={C.brick} strokeWidth="2.2" strokeLinejoin="round" />}
                </svg>
                {!done && (
                    <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
                        <button onClick={() => press(true)} disabled={auto} style={{ ...btn(C.teal), fontFamily: EN, fontSize: 16.5, borderRadius: 16 }}>{L.c_even.en}</button>
                        <button onClick={() => press(false)} disabled={auto} style={{ ...btn(C.brick), fontFamily: EN, fontSize: 16.5, borderRadius: 16 }}>{oddLine.en}</button>
                        {bad > 0 && <div style={{ fontSize: 13, fontWeight: 800, color: C.brick }}>{fmt(n)} は{n % 2 === 0 ? '偶数(even)' : '奇数(odd)'}です。</div>}
                        {steps >= 6 && <button onClick={() => setAuto(a => !a)} style={{ ...plain, color: C.sub, fontSize: 13.5, fontWeight: 800, textDecoration: 'underline', padding: 6, textAlign: 'center' }}>{auto ? '止める' : '続きは自動で進める'}</button>}
                    </div>
                )}
                {done && (
                    <div className="y-in" style={{ marginTop: 8 }}>
                        <div style={{ fontFamily: EN, fontSize: 18, fontWeight: 700, color: C.moss }}>{L.c_done.en}</div>
                        <div style={{ marginTop: 6, fontFamily: EN, fontSize: 15.5, lineHeight: 1.6 }}>It took {steps} steps. The highest number was {fmt(peak)}.</div>
                        <div style={{ marginTop: 2, fontSize: 12.5, color: C.sub }}>{steps}回で1になりました。いちばん大きい数は {fmt(peak)} でした。</div>
                        <button onClick={() => reset(start)} style={{ ...btn(C.card, C.ink), marginTop: 12, border: `1px solid ${C.line}` }}>もう一度</button>
                    </div>
                )}
            </div>
            <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {path.slice(-40).map((v, k) => <span key={k} style={{ fontFamily: EN, fontSize: 13, padding: '2px 8px', borderRadius: 999, background: v % 2 === 0 ? '#E3F0EE' : C.brickSoft, color: C.ink }}>{fmt(v)}</span>)}
            </div>
        </div>
    );
}

function LiarRoom({ data, base, update, say, back }: RoomProps & { base: string }) {
    const ps = data.math.liar;
    const [i, setI] = useState(0);
    const [pick, setPick] = useState('');
    const [wrong, setWrong] = useState<string[]>([]);
    const p = ps[i];
    const solved = pick === p.answer;
    const move = (k: number) => { setI(k); setPick(''); setWrong([]); };
    const choose = (c: string) => {
        if (solved) return;
        setPick(c);
        if (c === p.answer) { update(s => ({ ...s, liar: { ...s.liar, [p.id]: true } })); say(p.say.v, p.say.en); }
        else setWrong(w => [...w, c]);
    };
    return (
        <div>
            <Head en="WHO IS LYING?" title="うそつきはだれだ" back={back} right={<div style={{ display: 'flex', gap: 6 }}>{ps.map((x, k) => <button key={x.id} onClick={() => move(k)} style={{ width: 30, height: 30, borderRadius: '50%', border: `2px solid ${k === i ? C.ink : C.line}`, background: C.card, fontFamily: EN, fontWeight: 700, cursor: 'pointer', color: C.ink }}>{k + 1}</button>)}</div>} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${base}/art/r_liar.webp`} alt="たき火を囲む4人の絵" style={{ display: 'block', width: 'calc(100% + 32px)', maxWidth: 'none', margin: '12px -16px 0', aspectRatio: '16 / 8', objectFit: 'cover' }} />
            <button key={p.id} onClick={() => say(p.intro.v, p.intro.en)} className="y-tap y-in" style={{ ...panel, marginTop: 14, width: '100%', display: 'flex', gap: 10, alignItems: 'flex-start', textAlign: 'left', cursor: 'pointer', fontFamily: FONT }}>
                <Ear />
                <span>
                    <span style={{ display: 'block', fontFamily: EN, fontSize: 17, lineHeight: 1.5, fontWeight: 700, color: C.ink }}>{p.intro.en}</span>
                    <span style={{ display: 'block', marginTop: 4, fontSize: 12.5, color: C.sub, lineHeight: 1.7 }}>{p.intro.ja}</span>
                </span>
            </button>
            {p.says.map(s => (
                <button key={s.v} onClick={() => say(s.v, s.en)} className="y-tap" style={{ ...plain, marginTop: 10, width: '100%', display: 'flex', gap: 10, alignItems: 'center' }}>
                    <Face src={`${base}/art/${s.who}.webp`} size={54} />
                    <span style={{ ...panel, flex: 1, padding: '10px 14px', borderRadius: '4px 18px 18px 18px' }}>
                        <span style={{ display: 'block', fontSize: 11.5, fontWeight: 800, color: C.moss }}>{ANIMAL[s.who].en} / {ANIMAL[s.who].ja}</span>
                        <span style={{ display: 'block', marginTop: 2, fontFamily: EN, fontSize: 17.5, fontWeight: 700, color: C.ink, lineHeight: 1.45 }}>{s.en}</span>
                    </span>
                </button>
            ))}
            <div style={{ marginTop: 18, fontSize: 13, fontWeight: 800, color: C.sub }}>{p.id === 'l2' ? '食べたのは？' : 'うそつきは？'}</div>
            <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: `repeat(${p.choices.length}, 1fr)`, gap: 8 }}>
                {p.choices.map(c => {
                    const isWrong = wrong.includes(c); const right = solved && c === p.answer;
                    return (
                        <button key={c} onClick={() => choose(c)} disabled={isWrong} className="y-tap" style={{ border: `2px solid ${right ? C.moss : C.line}`, background: right ? C.mossSoft : C.card, borderRadius: 16, padding: '10px 4px', cursor: isWrong ? 'default' : 'pointer', opacity: isWrong ? 0.35 : 1, fontFamily: FONT, color: C.ink, animation: isWrong && pick === c ? 'yshake .3s' : undefined }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`${base}/art/${c}.webp`} alt="" style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover' }} />
                            <span style={{ display: 'block', marginTop: 2, fontFamily: EN, fontSize: 14, fontWeight: 700 }}>{ANIMAL[c].en}</span>
                        </button>
                    );
                })}
            </div>
            {!solved && wrong.length > 0 && <div style={{ marginTop: 10, fontSize: 13, fontWeight: 800, color: C.brick }}>その人がうそつきだとすると、話が合わなくなります。</div>}
            {solved && (
                <div className="y-in" style={{ ...panel, marginTop: 14, background: C.mossSoft, borderColor: C.moss }}>
                    <button onClick={() => say(p.say.v, p.say.en)} className="y-tap" style={{ ...plain, display: 'flex', gap: 10, alignItems: 'center' }}>
                        <Ear color={C.moss} /><span style={{ fontFamily: EN, fontSize: 19, fontWeight: 700, color: C.ink }}>{p.say.en}</span>
                    </button>
                    <ol style={{ margin: '10px 0 0', paddingLeft: 20, fontSize: 13.5, lineHeight: 1.9 }}>{p.why.map(w => <li key={w}>{w}</li>)}</ol>
                    {i + 1 < ps.length && <button onClick={() => move(i + 1)} style={{ ...btn(C.teal), marginTop: 12 }}>次の問題</button>}
                </div>
            )}
        </div>
    );
}

// ── 地図 ── 絵の地図(768×768)。北が上。名前と電停は上から重ねる。k は拡大に合わせた字の大きさ。
const MAP = 768;
function CityMap({ src, viewBox, k, labels, stops, children }: { src: string; viewBox: string; k: number; labels: [number, number, string, string][]; stops: number[][]; children?: React.ReactNode }) {
    return (
        <svg viewBox={viewBox} style={{ width: '100%', height: '100%', display: 'block', background: '#EFE6CC' }} preserveAspectRatio="xMidYMid slice">
            <image href={src} x={0} y={0} width={MAP} height={MAP} preserveAspectRatio="none" />
            {stops.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={4.2 * k} fill="#fff" stroke={C.moss} strokeWidth={2.2 * k} />)}
            {labels.map(([x, y, t, kind]) => {
                const fs = (kind === 'p' ? 11.5 : 9.5) * k; const w = t.length * fs + 10 * k; const h = fs + 7 * k;
                return (
                    <g key={t}>
                        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={kind === 'p' ? 'rgba(255,253,246,.94)' : 'rgba(85,115,63,.92)'} stroke={kind === 'p' ? C.line : 'none'} strokeWidth={k} />
                        <text x={x} y={y + fs * 0.36} fontSize={fs} textAnchor="middle" fontWeight={800} fontFamily={FONT} fill={kind === 'p' ? C.ink : '#fff'}>{t}</text>
                    </g>
                );
            })}
            {children}
        </svg>
    );
}

// 道案内の入口。地図に旅の人が立っていて、押すとその人の頼みが出る。
function GuideMap({ data, base, save, start, tram, drive }: { data: YachiyoData; base: string; save: Save; start: (id: string) => void; tram: () => void; drive: () => void }) {
    const G = data.guide;
    const [sel, setSel] = useState('');
    const k = MAP / 375;
    const spots = useMemo(() => {
        return G.missions.map(m => ({ m, x: m.pin[0], y: m.pin[1] }));
    }, [G]);
    const m = G.missions.find(x => x.id === sel);
    const T = G.tram;
    const tp = T.pin;
    const cleared = G.missions.filter(x => save.guide[x.id]).length;
    return (
        <div>
            <div style={{ paddingTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <div style={label}>HIROSHIMA GUIDE</div>
                    <h2 style={{ margin: '2px 0 0', fontSize: 24, fontWeight: 900 }}>英語で道案内</h2>
                </div>
                <div style={{ fontFamily: EN, fontSize: 20, fontWeight: 700, color: C.brick }}>{cleared}<span style={{ fontSize: 13, color: C.sub }}> / {G.missions.length}</span></div>
            </div>
            <div style={{ margin: '12px -16px 0', aspectRatio: '1 / 1', borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` }}>
                <CityMap src={`${base}/art/map.webp`} viewBox={`0 0 ${MAP} ${MAP}`} k={k} labels={G.labels.filter(l => l[3] === 'p')} stops={[]}>
                    <g onClick={() => setSel('tram')} style={{ cursor: 'pointer' }} transform={`translate(${tp[0]} ${tp[1]}) scale(${k})`}>
                        <rect x={-25} y={-13} width={50} height={26} rx={9} fill={C.mustard} stroke="#fff" strokeWidth={sel === 'tram' ? 4 : 2.5} />
                        <rect x={-19} y={-8} width={9} height={8} rx={2} fill="#fff" /><rect x={-5} y={-8} width={9} height={8} rx={2} fill="#fff" /><rect x={9} y={-8} width={9} height={8} rx={2} fill="#fff" />
                        {save.tram && <circle cx={22} cy={-12} r={6} fill={C.moss} stroke="#fff" strokeWidth={1.5} />}
                    </g>
                    {spots.map(({ m: x, x: px, y: py }) => {
                        const got = save.guide[x.id] ?? 0; const on = sel === x.id;
                        return (
                            <g key={x.id} onClick={() => setSel(x.id)} style={{ cursor: 'pointer' }} transform={`translate(${px} ${py}) scale(${k * (on ? 1.18 : 1)})`}>
                                {!got && <circle cx={0} cy={-8} r={18} fill="none" stroke={C.brick} strokeWidth={2} opacity={0.7}><animate attributeName="r" values="16;25;16" dur="2.2s" repeatCount="indefinite" /><animate attributeName="opacity" values=".8;0;.8" dur="2.2s" repeatCount="indefinite" /></circle>}
                                <ellipse cx={0} cy={11} rx={10} ry={3} fill="rgba(43,42,37,.3)" />
                                <clipPath id={`gm-${x.id}`}><circle cx={0} cy={-8} r={14.5} /></clipPath>
                                <circle cx={0} cy={-8} r={16.5} fill="#fff" stroke={got ? C.moss : C.brick} strokeWidth={on ? 4 : 2.6} />
                                <image href={`${base}/art/${x.who}.webp`} x={-14.5} y={-22.5} width={29} height={29} clipPath={`url(#gm-${x.id})`} preserveAspectRatio="xMidYMid slice" />
                                {got > 0 && <g transform="translate(13 -21)"><circle r={7.5} fill={C.mustard} stroke="#fff" strokeWidth={1.5} /><text y={3.4} fontSize={9.5} textAnchor="middle" fontWeight={800} fill="#fff" fontFamily={EN}>{got}</text></g>}
                            </g>
                        );
                    })}
                </CityMap>
            </div>

            {!m && sel !== 'tram' && <div style={{ marginTop: 14, textAlign: 'center', fontSize: 13.5, fontWeight: 800, color: C.sub }}>地図の人を押すと、頼みごとが聞けます。</div>}
            {m && (
                <div key={m.id} className="y-in" style={{ ...panel, marginTop: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
                    <Face src={`${base}/art/${m.who}.webp`} size={56} />
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <div style={{ fontSize: 16.5, fontWeight: 900 }}>{m.title}</div>
                            <Stars n={save.guide[m.id] ?? 0} />
                        </div>
                        <div style={{ marginTop: 3, fontFamily: EN, fontSize: 15, lineHeight: 1.45, color: C.ink }}>{m.ask.en}</div>
                        <button onClick={() => start(m.id)} style={{ ...btn(C.brick), marginTop: 10, padding: '10px 20px', fontSize: 14.5 }}>案内する</button>
                    </div>
                </div>
            )}
            {sel === 'tram' && (
                <div className="y-in" style={{ ...panel, marginTop: 14, borderColor: C.mustard }}>
                    <div style={{ ...label, color: C.mustard }}>ON THE STREETCAR</div>
                    <div style={{ marginTop: 2, fontSize: 16.5, fontWeight: 900 }}>{T.title}</div>
                    <div style={{ marginTop: 3, fontFamily: EN, fontSize: 15, lineHeight: 1.45 }}>{T.turns[0].he.en}</div>
                    <button onClick={tram} style={{ ...btn(C.mustard), marginTop: 10, padding: '10px 20px', fontSize: 14.5 }}>電車に乗る</button>
                </div>
            )}

            <button className="y-tap" onClick={drive} style={{ marginTop: 16, width: '100%', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', padding: '14px 16px', borderRadius: 18, border: `1px solid ${C.line}`, background: C.card, boxShadow: `0 4px 0 ${C.line}`, cursor: 'pointer', fontFamily: 'inherit', color: C.ink }}>
                <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: EN, fontSize: 11, letterSpacing: '0.16em', color: C.moss, fontWeight: 700 }}>ENGLISH IS THE CONTROLLER</div>
                    <div style={{ marginTop: 3, fontSize: 17, fontWeight: 800 }}>英語で歩かせる</div>
                    <div style={{ marginTop: 4, fontSize: 12.5, lineHeight: 1.7, color: C.sub }}>Turn left. と言うと、旅人が本当に左へ曲がります。</div>
                </div>
                <div style={{ fontFamily: EN, fontSize: 18, fontWeight: 700, color: C.brick }}>{DRIVE.routes.filter(r => save.drive[r.id]).length}<span style={{ fontSize: 12, color: C.sub }}> / {DRIVE.routes.length}</span></div>
            </button>
            <div style={{ marginTop: 20, fontSize: 12.5, fontWeight: 800, color: C.sub }}>案内した場所</div>
            <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {G.missions.map(x => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={x.id} src={`${base}/art/at_${x.id}.webp`} alt="" onClick={() => setSel(x.id)} style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 12, cursor: 'pointer', filter: save.guide[x.id] ? 'none' : 'grayscale(1) opacity(.35)', border: `2px solid ${sel === x.id ? C.brick : C.card}` }} />
                ))}
            </div>
        </div>
    );
}

type PlayProps = RoomProps & { base: string };
type Bubble = { side: 'them' | 'me'; v: string; en: string; ja: string };

function Talk({ b, face, showJa, onTap }: { b: Bubble; face: string; showJa: boolean; onTap: () => void }) {
    const me = b.side === 'me';
    return (
        <button onClick={onTap} className="y-tap y-in" style={{ ...plain, width: '100%', display: 'flex', flexDirection: me ? 'row-reverse' : 'row', gap: 10, alignItems: 'flex-start' }}>
            {me ? <span style={{ flex: '0 0 auto', width: 46, height: 46, borderRadius: '50%', background: C.moss, color: '#fff', fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: `3px solid ${C.card}` }}>副長</span> : <Face src={face} size={46} />}
            <span style={{ flex: 1, background: me ? C.mossSoft : C.card, border: `1px solid ${me ? '#C9D8B4' : C.line}`, borderRadius: me ? '18px 4px 18px 18px' : '4px 18px 18px 18px', padding: '10px 14px' }}>
                <span style={{ display: 'block', fontFamily: EN, fontSize: 17, fontWeight: 700, color: C.ink, lineHeight: 1.45 }}>{b.en}</span>
                {showJa && <span style={{ display: 'block', marginTop: 3, fontSize: 12.5, color: C.sub, lineHeight: 1.6 }}>{b.ja}</span>}
            </span>
        </button>
    );
}

function JaSwitch({ save, update }: { save: Save; update: Update }) {
    return (
        <button onClick={() => update(s => (s.ear ? { ...s, ear: false, ja: true } : s.ja ? { ...s, ja: false } : { ...s, ear: true }))} className="y-tap" style={{ border: `1px solid ${save.ear ? C.teal : C.line}`, background: save.ear ? C.teal : save.ja ? C.mustardSoft : C.card, borderRadius: 999, padding: '6px 12px', fontFamily: FONT, fontSize: 12, fontWeight: 800, color: save.ear ? '#fff' : C.ink, cursor: 'pointer', whiteSpace: 'nowrap' }}>{save.ear ? '耳だけ' : save.ja ? '日本語 あり' : '英語だけ'}</button>
    );
}

function Choices({ title, options, tried, busy, showJa, ear, say, onPick }: { title: string; options: Opt[]; tried: string[]; busy: boolean; showJa: boolean; ear: boolean; say: Say; onPick: (o: Opt) => void }) {
    const [sel, setSel] = useState('');
    const [heard, setHeard] = useState<string[]>([]);
    const key = options.map(o => o.v).join();
    useEffect(() => { setSel(''); setHeard([]); }, [key]);
    const chosen = options.find(o => o.v === sel);
    return (
        <div style={{ marginTop: 14, display: 'grid', gap: 9, opacity: busy ? 0.5 : 1, transition: 'opacity .2s' }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: C.sub }}>{title}{ear ? '　押して聞いて、選びます' : ''}</div>
            {options.map((o, k) => {
                const off = tried.includes(o.v);
                if (ear) {
                    const on = sel === o.v;
                    return (
                        <button key={o.v} onClick={() => { setSel(o.v); setHeard(h => (h.includes(o.v) ? h : [...h, o.v])); say(o.v, o.en); }} disabled={busy || off} className="y-tap" style={{ ...panel, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', cursor: off ? 'default' : 'pointer', opacity: off ? 0.38 : 1, fontFamily: FONT, color: C.ink, borderColor: on ? C.teal : C.line, background: on ? '#E3F0EE' : C.card }}>
                            <Ear color={on ? C.teal : C.faint} size={34} />
                            <span style={{ fontFamily: EN, fontSize: 18, fontWeight: 700 }}>{'ABC'[k]}</span>
                            <span style={{ fontSize: 12.5, color: C.sub }}>{off ? 'ちがいました' : heard.includes(o.v) ? 'もう一度聞く' : '聞く'}</span>
                        </button>
                    );
                }
                return (
                    <button key={o.v} onClick={() => onPick(o)} disabled={busy || off} className="y-tap" style={{ ...panel, padding: '12px 14px', textAlign: 'left', cursor: off ? 'default' : 'pointer', opacity: off ? 0.38 : 1, fontFamily: FONT, color: C.ink, textDecoration: off ? 'line-through' : 'none' }}>
                        <span style={{ display: 'block', fontFamily: EN, fontSize: 16.5, fontWeight: 700, lineHeight: 1.45 }}>{o.en}</span>
                        {showJa && <span style={{ display: 'block', marginTop: 3, fontSize: 12.5, color: C.sub, lineHeight: 1.6 }}>{o.ja}</span>}
                    </button>
                );
            })}
            {ear && <button onClick={() => { if (chosen) onPick(chosen); }} disabled={busy || !chosen || tried.includes(sel)} style={{ ...btn(chosen && !tried.includes(sel) ? C.teal : C.faint), marginTop: 4 }}>{chosen ? `${'ABC'[options.indexOf(chosen)]} で答える` : '聞いてから選びます'}</button>}
        </div>
    );
}

function MissionPlay({ data, base, m, save, update, say, stop, back, next }: PlayProps & { m: Mission; stop: () => void; next: () => void }) {
    const N = data.guide.nodes;
    const face = `${base}/art/${m.who}.webp`;
    const [pos, setPos] = useState<number[]>(N[m.start]);
    const posRef = useRef<number[]>(N[m.start]);
    const [ride, setRide] = useState(false);
    const [step, setStep] = useState(0);
    const [miss, setMiss] = useState(0);
    const [tried, setTried] = useState<string[]>([]);
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    const [bubble, setBubble] = useState<Bubble>({ side: 'them', ...m.ask });
    const alive = useRef(true);
    const order = useMemo(() => m.steps.map(s => shuffle(s.options)), [m]);

    const view = useMemo(() => {
        const ids = [m.start, m.goal, ...m.steps.flatMap(s => s.options.flatMap(o => o.path ?? []))];
        const xs = ids.map(i => N[i][0]); const ys = ids.map(i => N[i][1]);
        const ax = Math.min(...xs) - 70, x1 = Math.max(...xs) + 70, ay = Math.min(...ys) - 80, y1 = Math.max(...ys) + 60;
        const R = 4 / 3;
        let w = Math.max(x1 - ax, (y1 - ay) * R, 330); w = Math.min(w, MAP);
        const h = w / R;
        const x0 = Math.max(0, Math.min(MAP - w, (ax + x1) / 2 - w / 2)), y0 = Math.max(0, Math.min(MAP - h, (ay + y1) / 2 - h / 2));
        return { box: `${x0} ${y0} ${w} ${h}`, k: w / 375 };
    }, [m, N]);
    const k = view.k;

    useEffect(() => {
        alive.current = true;
        say(m.ask.v, m.ask.en);
        return () => { alive.current = false; };
    }, [m, say]);

    const walk = useCallback((pts: number[][], fast: boolean) => new Promise<void>(resolve => {
        const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
        const total = seg.reduce((a, b) => a + b, 0);
        if (total < 1) { resolve(); return; }
        const dur = Math.max(500, (total / (fast ? 300 : 120)) * 1000);
        const t0 = performance.now();
        const tick = (now: number) => {
            if (!alive.current) { resolve(); return; }
            const k = Math.min(1, (now - t0) / dur);
            let d = k * total; let i = 0;
            while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
            const r = seg[i] ? Math.min(1, d / seg[i]) : 1;
            const p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
            posRef.current = p; setPos(p);
            if (k < 1) requestAnimationFrame(tick); else resolve();
        };
        requestAnimationFrame(tick);
    }), []);

    const choose = async (o: Opt) => {
        if (busy || done) return;
        setBusy(true);
        setBubble({ side: 'me', v: o.v, en: o.en, ja: o.ja });
        const pts = [posRef.current, ...(o.path ?? []).map(id => N[id])];
        await say(o.v, o.en);
        if (!alive.current) return;
        if (pts.length > 1) { setRide(!!o.ride); await walk(pts, !!o.ride); setRide(false); } else await wait(250);
        if (!alive.current) return;
        if (o.ok) {
            const n = step + 1;
            if (n >= m.steps.length) {
                setDone(true);
                const got = miss === 0 ? 3 : miss <= 2 ? 2 : 1;
                update(s => ({ ...s, guide: { ...s.guide, [m.id]: Math.max(s.guide[m.id] ?? 0, got) } }));
                setBubble({ side: 'them', ...m.thanks });
                await say(m.thanks.v, m.thanks.en);
            } else {
                setStep(n); setTried([]);
                const s = m.steps[n].says;
                if (s) { setBubble({ side: 'them', ...s }); await say(s.v, s.en); }
            }
        } else if (o.react) {
            setMiss(x => x + 1); setTried(t => [...t, o.v]);
            setBubble({ side: 'them', ...o.react });
            await say(o.react.v, o.react.en);
            if (!alive.current) return;
            await wait(350);
            if (pts.length > 1) { setRide(!!o.ride); await walk([...pts].reverse(), true); setRide(false); }
            if (!alive.current) return;
            const sorry = data.guide.sorry;
            setBubble({ side: 'me', ...sorry });
            await say(sorry.v, sorry.en);
        }
        if (alive.current) setBusy(false);
    };

    const rights = m.steps.map(s => s.options.find(o => o.ok) as Opt);
    const replayAll = async () => {
        if (busy) return;
        setBusy(true);
        const lines: VL[] = [m.ask, ...m.steps.flatMap((s, k) => [...(s.says ? [s.says] : []), rights[k]]), m.thanks];
        for (const l of lines) { if (!alive.current) break; await say(l.v, l.en); await wait(250); }
        if (alive.current) setBusy(false);
    };

    const goal = N[m.goal];
    const stars = miss === 0 ? 3 : miss <= 2 ? 2 : 1;
    return (
        <div>
            <Head en={`${data.guide.ranks.find(r => r.id === m.rank)?.name ?? ''} / ${m.steps.length} STEPS`} title={m.title} back={() => { stop(); back(); }} right={<JaSwitch save={save} update={update} />} />
            <div style={{ margin: '12px -16px 0', borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, aspectRatio: '4 / 3', overflow: 'hidden' }}>
                <CityMap src={`${base}/art/map.webp`} viewBox={view.box} k={k} labels={data.guide.labels} stops={data.guide.stops}>
                    {!done && (
                        <g>
                            <circle cx={goal[0]} cy={goal[1]} r={15 * k} fill="rgba(255,253,246,.5)" stroke="#fff" strokeWidth={6 * k} />
                            <circle cx={goal[0]} cy={goal[1]} r={15 * k} fill="none" stroke={C.brick} strokeWidth={3 * k} strokeDasharray={`${5 * k} ${4 * k}`}><animateTransform attributeName="transform" type="rotate" from={`0 ${goal[0]} ${goal[1]}`} to={`360 ${goal[0]} ${goal[1]}`} dur="9s" repeatCount="indefinite" /></circle>
                        </g>
                    )}
                    <g transform={`translate(${pos[0]} ${pos[1]}) scale(${k * 1.25})`}>
                        {ride && <rect x={-18} y={-3} width={36} height={18} rx={5} fill={C.moss} stroke="#fff" strokeWidth={1.8} />}
                        {ride && <rect x={-14} y={8} width={28} height={3} rx={1.5} fill="#F6EFDD" />}
                        <ellipse cx={0} cy={8} rx={8} ry={2.6} fill="rgba(43,42,37,.28)" />
                        <clipPath id={`clip-${m.id}`}><circle cx={0} cy={-6} r={10.5} /></clipPath>
                        <circle cx={0} cy={-6} r={12.2} fill="#fff" stroke={C.brick} strokeWidth={2.2} />
                        <image href={face} x={-10.5} y={-16.5} width={21} height={21} clipPath={`url(#clip-${m.id})`} preserveAspectRatio="xMidYMid slice" />
                    </g>
                </CityMap>
            </div>

            <div style={{ marginTop: 12 }}><Talk key={bubble.v} b={bubble} face={face} showJa={save.ja} onTap={() => { if (!busy) say(bubble.v, bubble.en); }} /></div>

            {!done && <Choices title={`${m.steps[step].says ? 'どう返しますか' : step === 0 ? 'どう案内しますか' : '続きは？'}　${step + 1} / ${m.steps.length}`} options={order[step]} tried={tried} busy={busy} showJa={save.ja} ear={save.ear} say={say} onPick={choose} />}

            {done && (
                <div className="y-in" style={{ ...panel, marginTop: 14, background: C.mossSoft, borderColor: C.moss }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`${base}/art/at_${m.id}.webp`} alt="" style={{ display: 'block', width: 'calc(100% + 32px)', maxWidth: 'none', margin: '-16px -16px 14px', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: '17px 17px 0 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: 16, fontWeight: 900, color: C.moss }}>案内できました</div>
                        <Stars n={stars} />
                    </div>
                    <div style={{ marginTop: 10, fontSize: 12.5, fontWeight: 800, color: C.sub }}>言った英語</div>
                    {rights.map((o, k) => (
                        <button key={o.v} onClick={() => { if (!busy) say(o.v, o.en); }} className="y-tap" style={{ ...plain, marginTop: 8, width: '100%', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                            <span style={{ flex: '0 0 auto', width: 22, fontFamily: EN, fontWeight: 700, color: C.moss, fontSize: 15 }}>{k + 1}</span>
                            <span>
                                <span style={{ display: 'block', fontFamily: EN, fontSize: 16, fontWeight: 700, color: C.ink, lineHeight: 1.45 }}>{o.en}</span>
                                <span style={{ display: 'block', fontSize: 12.5, color: C.sub, lineHeight: 1.6 }}>{o.ja}</span>
                            </span>
                        </button>
                    ))}
                    <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                        <button onClick={replayAll} style={{ ...btn(C.card, C.ink), flex: 1, border: `1px solid ${C.line}`, padding: '12px 8px' }}>通して聞く</button>
                        <button onClick={next} style={{ ...btn(C.teal), flex: 1, padding: '12px 8px' }}>次の人へ</button>
                    </div>
                </div>
            )}
        </div>
    );
}

function TramTalk({ data, base, save, update, say, back }: PlayProps) {
    const T = data.guide.tram;
    const face = `${base}/art/${T.who}.webp`;
    const [i, setI] = useState(-1);
    const [log, setLog] = useState<Bubble[]>([]);
    const [tried, setTried] = useState<string[]>([]);
    const [busy, setBusy] = useState(false);
    const [pardon, setPardon] = useState(false);
    const alive = useRef(true);
    const order = useMemo(() => T.turns.map(t => shuffle(t.options)), [T]);
    const end = i >= T.turns.length;
    const bottom = useRef<HTMLDivElement | null>(null);

    useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
    useEffect(() => { if (end) window.scrollTo({ top: 0, behavior: 'smooth' }); }, [end]);

    const hear = async (k: number) => {
        const he = T.turns[k].he;
        setLog(l => [...l, { side: 'them', ...he }]);
        await say(he.v, he.en);
    };
    const begin = async () => { setBusy(true); setI(0); setLog([]); setTried([]); setPardon(false); await hear(0); if (alive.current) setBusy(false); };
    const choose = async (o: Opt) => {
        if (busy) return;
        setBusy(true); setPardon(false);
        await say(o.v, o.en);
        if (!alive.current) return;
        if (o.ok) {
            setLog(l => [...l, { side: 'me', v: o.v, en: o.en, ja: o.ja }]);
            const n = i + 1; setTried([]); setI(n);
            if (n < T.turns.length) { await wait(300); await hear(n); }
            else update(s => ({ ...s, tram: true }));
        } else {
            setTried(t => [...t, o.v]); setPardon(true);
            await say(T.pardon.v, T.pardon.en);
        }
        if (alive.current) setBusy(false);
    };

    const pic = end ? 'ending' : i === 1 || i === 2 ? 'jam' : 'tram';
    const last = [...log].reverse().find(b => b.side === 'them');
    const mine = log.length && log[log.length - 1].side === 'me' ? log[log.length - 1] : null;
    return (
        <div>
            <Head en="ON THE STREETCAR" title={T.title} back={back} right={<JaSwitch save={save} update={update} />} />
            <div style={{ position: 'relative', margin: '12px -16px 0', aspectRatio: '3 / 2', overflow: 'hidden', background: C.ink }}>
                {['tram', 'jam', 'ending'].map(p => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={p} src={`${base}/art/${p}.webp`} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', objectFit: 'cover', objectPosition: p === 'tram' ? '50% 30%' : '50% 50%', opacity: pic === p ? 1 : 0, transition: 'opacity .7s ease' }} />
                ))}
                {i >= 0 && !end && <div style={{ position: 'absolute', left: 12, top: 10, background: 'rgba(43,42,37,.6)', color: '#fff', borderRadius: 999, padding: '3px 10px', fontFamily: EN, fontSize: 12.5, fontWeight: 700 }}>{Math.min(i + 1, T.turns.length)} / {T.turns.length}</div>}
            </div>
            {i < 0 && (
                <div style={{ ...panel, marginTop: 14 }}>
                    <div style={{ fontSize: 14.5, lineHeight: 1.95 }}>{T.lead}</div>
                    <button onClick={begin} style={{ ...btn(C.brick), marginTop: 14, width: '100%' }}>はじめる</button>
                </div>
            )}
            {i >= 0 && !end && (
                <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
                    {mine && busy && <Talk key={`me-${mine.v}`} b={mine} face={face} showJa={save.ja} onTap={() => undefined} />}
                    {last && !pardon && <Talk key={last.v} b={last} face={face} showJa={save.ja} onTap={() => { if (!busy) say(last.v, last.en); }} />}
                    {pardon && <Talk b={{ side: 'them', ...T.pardon }} face={face} showJa={save.ja} onTap={() => { if (!busy) say(T.pardon.v, T.pardon.en); }} />}
                </div>
            )}
            {i >= 0 && !end && <Choices title={`どう返しますか　${i + 1} / ${T.turns.length}`} options={order[i]} tried={tried} busy={busy} showJa={save.ja} ear={save.ear} say={say} onPick={choose} />}
            {end && (
                <div className="y-in">
                    <div style={{ ...panel, marginTop: 16, background: C.mustardSoft, borderColor: C.mustard, textAlign: 'center' }}>
                        <div style={{ fontSize: 13.5, lineHeight: 1.9, color: C.sub }}>{T.end}</div>
                        <div style={{ marginTop: 8, fontSize: 23, fontWeight: 900, lineHeight: 1.5 }}>「{T.cubs}」</div>
                    </div>
                    <div style={{ marginTop: 18, fontSize: 12.5, fontWeight: 800, color: C.sub }}>いま話した英語(押すと聞けます)</div>
                    <div style={{ marginTop: 8, display: 'grid', gap: 10 }}>
                        {log.map((b, n) => <Talk key={`${b.v}-${n}`} b={b} face={face} showJa={save.ja} onTap={() => { if (!busy) say(b.v, b.en); }} />)}
                    </div>
                    <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
                        <button onClick={begin} style={{ ...btn(C.card, C.ink), flex: 1, border: `1px solid ${C.line}` }}>もう一度話す</button>
                        <button onClick={back} style={{ ...btn(C.teal), flex: 1 }}>地図にもどる</button>
                    </div>
                </div>
            )}
            <div ref={bottom} style={{ height: 1 }} />
        </div>
    );
}
