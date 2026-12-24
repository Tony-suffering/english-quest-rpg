'use client';
/**
 * 1日1話の縦読み漫画。第1話「990番の紙」。
 * 台詞は quest-story.json の rail_haru を そのまま使う(1文字も変えない)。足したのは 竜の場面の地の文2つと、言葉を当てる札。
 * 絵は白黒のコマ(scripts/duel-ep-manga.mjs で描いて コマごとに切り出した public/duel/ep/1)。吹き出しの字は ここで載せる。
 * 言葉を当てるまで 続きのコマは出ない。音は鳴らさない(電車で読む)。言葉の声は、終わりの札で 押した時だけ。
 */
import { useEffect, useRef, useState } from 'react';
import STORY from '@/data/quest-story.json';
import { track } from '@/lib/duel-track';
import { logItem } from '@/components/toeic/scoreMeter';
import { wordItem } from '@/components/toeic/toeicIrt';

const H = (STORY as unknown as { scenes: Record<string, [string, string][]> }).scenes.rail_haru;
const KEY = 'duel:ep1:v1', INK = '#14110D', PAPER = '#F8F6F0', serif = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", serif';
const fc = (s: string, n?: string) => { try { track('quest', s, n); } catch { /* 送れなくても読める */ } };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const E = '/duel/ep/1/';

/** 吹き出し(say)と 地の文の札(narr)。at があれば 絵の上に載せる(% で 上・右)。無ければ 絵の下の縁に かぶせて置く */
type B = { t: number | string; k?: 'narr'; at?: [number, number]; side?: 'l' | 'r'; top?: boolean; h?: number };
type P =
    | { k: 'pic'; src: string[]; b?: B[] }
    | { k: 'word'; id: string; en: string; ja: string; ng: [string, string]; band: number }
    | { k: 'nod' };
const PANELS: P[] = [
    { k: 'pic', src: ['p1-1'], b: [{ t: '森の入り口。紙でできた竜が、道をふさいでいた。', k: 'narr', at: [4, 4], h: 12 }] },
    { k: 'pic', src: ['p1-2'] },
    { k: 'word', id: 'tw883', en: 'remove', ja: '取り除く', ng: ['replace', 'reduce'], band: 600 },
    { k: 'pic', src: ['p2-1'], b: [{ t: '相棒が、ひと声鳴いた。竜は白い紙を一枚落とし、森の奥へ消えた。', k: 'narr', side: 'r', h: 11 }] },
    { k: 'pic', src: ['p2-2'], b: [{ t: 0, k: 'narr', at: [5, 70], h: 13 }, { t: 1, side: 'l', h: 9 }] },
    { k: 'pic', src: ['p2-3', 'p2-4'], b: [{ t: 2, k: 'narr', side: 'l', h: 12 }, { t: 3, side: 'r', h: 10 }] },
    { k: 'word', id: 'tw878', en: 'protect', ja: '守る', ng: ['permit', 'postpone'], band: 600 },
    { k: 'pic', src: ['p3-1'], b: [{ t: 4, at: [5, 3], h: 13 }] },
    { k: 'word', id: 'tw290', en: 'repair', ja: '直す', ng: ['renew', 'review'], band: 500 },
    { k: 'pic', src: ['p4-1'], b: [{ t: 5, side: 'r', h: 12 }] },
    { k: 'pic', src: ['p3-2', 'p3-3'], b: [{ t: 6, side: 'l', h: 11 }] },
    { k: 'pic', src: ['p4-2', 'p4-3'], b: [{ t: 7, k: 'narr', side: 'r', h: 12 }] },
    { k: 'pic', src: ['p4-4'], b: [{ t: 8, side: 'l', h: 12 }] },
    { k: 'pic', src: ['p2-4'], b: [{ t: 9, side: 'r', h: 13 }, { t: 10, side: 'l', h: 13 }] },
    { k: 'word', id: 'tw474', en: 'recover', ja: '取り戻す', ng: ['reduce', 'reject'], band: 600 },
    { k: 'pic', src: ['p5-1'], b: [{ t: 11, k: 'narr', at: [30, 44], h: 10 }, { t: 12, side: 'r', h: 12 }] },
    { k: 'pic', src: ['p5-2'], b: [{ t: 13, side: 'l', h: 12 }] },
    { k: 'pic', src: ['p5-3'], b: [{ t: 14, k: 'narr', at: [8, 6], h: 11 }] },
    { k: 'word', id: 'tw330', en: 'absent', ja: '不在の', ng: ['ancient', 'absorb'], band: 500 },
    { k: 'pic', src: ['p6'], b: [{ t: 15, side: 'r', top: true, h: 11 }, { t: 16, side: 'l', h: 12 }] },
    { k: 'nod' },
];
const WORDS = PANELS.filter((p): p is Extract<P, { k: 'word' }> => p.k === 'word');
type Save = { w: string[]; nod?: boolean; done?: string; exam?: string };
const load = (): Save => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && Array.isArray(s.w)) return s; } catch { /* 読めなければ最初から */ } return { w: [] }; };

function Balloon({ b }: { b: B }) {
    const text = typeof b.t === 'number' ? H[b.t][1] : b.t, narr = b.k === 'narr';
    const box: React.CSSProperties = { writingMode: 'vertical-rl', textOrientation: 'upright', height: `${b.h || 11}em`, boxSizing: 'content-box', padding: narr ? '9px 8px' : '18px 15px', background: '#fff', color: INK, border: `${narr ? 1.5 : 2}px solid ${INK}`, borderRadius: narr ? 0 : 44, fontFamily: serif, fontSize: narr ? 12 : 13.5, fontWeight: narr ? 600 : 800, lineHeight: 1.55, letterSpacing: '.02em', textAlign: 'left', boxShadow: narr ? undefined : '0 0 0 3px #fff' };
    if (b.at) return <div data-ep-bal style={{ position: 'absolute', top: `${b.at[0]}%`, right: `${b.at[1]}%`, ...box }}>{text}</div>;
    return <div style={{ display: 'flex', justifyContent: b.side === 'l' ? 'flex-start' : 'flex-end', margin: b.top ? '0 14px -16px' : '-16px 14px 0', position: 'relative', zIndex: 2 }}><div data-ep-bal style={{ ...box, position: 'relative' }}>{!narr && <i aria-hidden style={{ position: 'absolute', [b.top ? 'bottom' : 'top']: -8, [b.side === 'l' ? 'left' : 'right']: 30, width: 13, height: 13, background: '#fff', transform: 'rotate(45deg)', [b.top ? 'borderRight' : 'borderLeft']: '2px solid ' + INK, [b.top ? 'borderBottom' : 'borderTop']: '2px solid ' + INK }} />}{text}</div></div>;
}

function Word({ p, got, onGot }: { p: Extract<P, { k: 'word' }>; got: boolean; onGot: (miss: number) => void }) {
    const [ng, setNg] = useState<string[]>([]), [opts] = useState(() => [p.en, ...p.ng].sort(() => Math.random() - .5));
    if (got) return <div data-ep-got style={{ margin: '34px auto', textAlign: 'center', animation: 'ep-in .5s both' }}><div style={{ display: 'inline-block', padding: '9px 28px', borderTop: `2px solid ${INK}`, borderBottom: `2px solid ${INK}`, fontFamily: serif, color: INK }}><div style={{ fontSize: 27, fontWeight: 900, letterSpacing: 2 }}>{p.en}</div><div style={{ fontSize: 12, color: '#6B6355', marginTop: 1 }}>{p.ja}</div></div></div>;
    return (
        <div data-ep-word style={{ margin: '34px 14px 60px', padding: '24px 18px 14px', background: INK, color: '#fff', textAlign: 'center', animation: 'ep-in .5s both' }}>
            <div style={{ fontSize: 11, letterSpacing: 4, color: '#B9B2A2' }}>消えた言葉</div>
            <div style={{ fontFamily: serif, fontSize: 32, fontWeight: 900, margin: '6px 0 18px' }}>{p.ja}</div>
            {opts.map(w => { const no = ng.includes(w); return <button key={w} data-ep-pick={w === p.en ? 'ok' : 'ng'} disabled={no} onClick={() => { if (w === p.en) onGot(ng.length); else setNg(a => [...a, w]); }} style={{ display: 'block', width: '100%', margin: '0 0 8px', padding: '13px 0', borderRadius: 0, border: `1.5px solid ${no ? '#4A443A' : '#fff'}`, background: no ? 'transparent' : '#fff', color: no ? '#6B6355' : INK, fontSize: 19, fontWeight: 800, letterSpacing: 1, fontFamily: 'inherit', textDecoration: no ? 'line-through' : undefined, cursor: 'pointer' }}>{w}</button>; })}
            <div style={{ fontSize: 11, color: '#B9B2A2', marginTop: 8 }}>当てると、続きが出る</div>
        </div>
    );
}

export default function Ep() {
    const [sv, setSv] = useState<Save | null>(null), [exam, setExam] = useState(''), fresh = useRef<string>('');
    useEffect(() => { const s = load(); setSv(s); setExam(s.exam || ''); fc(s.done && s.done !== today() ? 'ep1_back' : s.w.length ? 'ep1_again' : 'ep1_open'); }, []);
    const keep = (s: Save) => { setSv(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 書けなくても読める */ } };
    useEffect(() => { if (!fresh.current) return; const el = document.querySelector(`[data-ep-after="${fresh.current}"]`); fresh.current = ''; el?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [sv]);
    if (!sv) return <div style={{ minHeight: '100dvh', background: PAPER }} />;
    const out: React.ReactNode[] = []; let open = true, after = '';
    for (const [n, p] of PANELS.entries()) {
        if (!open) break;
        const mark = after ? { 'data-ep-after': after } : {}; after = '';
        if (p.k === 'pic') out.push(
            <section key={n} {...mark} data-ep-pic style={{ margin: '22px 0 0', animation: 'ep-in .7s both' }}>
                {(p.b || []).filter(b => !b.at && b.top).map((b, i) => <Balloon key={i} b={b} />)}
                <div style={{ position: 'relative', display: 'flex', gap: 8, padding: '0 8px', alignItems: 'stretch' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.src.map(s => <img key={s} src={`${E}${s}.webp`} alt="" style={{ flex: '1 1 0', minWidth: 0, width: 0, objectFit: 'cover', display: 'block' }} />)}
                    {(p.b || []).filter(b => b.at).map((b, i) => <Balloon key={i} b={b} />)}
                </div>
                {(p.b || []).filter(b => !b.at && !b.top).map((b, i) => <Balloon key={i} b={b} />)}
            </section>);
        else if (p.k === 'word') { const got = sv.w.includes(p.id); out.push(<div key={n} {...mark}><Word p={p} got={got} onGot={miss => { logItem(`ep1-${p.id}`, [1.2, wordItem(p.band)[1], .5], miss === 0); fc(`ep1_w${sv.w.length + 1}`, `${p.en} まちがい${miss}`); fresh.current = p.id; keep({ ...sv, w: [...sv.w, p.id] }); }} /></div>); if (!got) open = false; else after = p.id; }
        else if (p.k === 'nod') { if (!sv.nod) { out.push(<div key={n} style={{ margin: '40px 18px 70px', textAlign: 'center' }}><button data-ep-nod onClick={() => { fc('ep1_done'); fresh.current = 'nod'; keep({ ...sv, nod: true, done: sv.done || today() }); }} style={{ padding: '15px 56px', border: `2px solid ${INK}`, background: INK, color: '#fff', fontFamily: serif, fontSize: 19, fontWeight: 900, letterSpacing: 8, cursor: 'pointer' }}>うなずく</button></div>); open = false; } else after = 'nod'; }
    }
    const days = exam ? Math.ceil((new Date(`${exam}T00:00:00`).getTime() - new Date(`${today()}T00:00:00`).getTime()) / 86400000) : null;
    return (
        <div data-ep style={{ minHeight: '100dvh', background: PAPER, color: INK }}>
            <div style={{ maxWidth: 480, margin: '0 auto', paddingBottom: 80 }}>
                <header data-ep-cover style={{ position: 'relative', height: 'min(100dvh, 760px)', color: '#FFF8E2', backgroundImage: 'linear-gradient(180deg, rgba(11,9,7,.1) 40%, rgba(11,9,7,.85) 78%, #0B0907), url(/duel/first/key/kv1.webp)', backgroundSize: 'cover', backgroundPosition: '50% 30%' }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 'calc(env(safe-area-inset-top) + 16px)', textAlign: 'center', fontFamily: serif, fontSize: 11, letterSpacing: 5, fontWeight: 900, color: '#FFE9A0', textShadow: '0 2px 10px #000' }}>WORD MONSTERS</div>
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 54, textAlign: 'center', fontFamily: serif, textShadow: '0 3px 18px #000' }}>
                        <div style={{ fontSize: 13, letterSpacing: 6, color: '#FFE9A0' }}>第1話</div>
                        <h1 style={{ margin: '6px 0 10px', fontSize: 32, fontWeight: 900, letterSpacing: 3 }}>990番の紙</h1>
                        <div style={{ fontSize: 12, color: '#CFC6AE', letterSpacing: 1 }}>3分・きょうの言葉 5つ</div>
                    </div>
                    <div aria-hidden style={{ position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', fontSize: 11, color: '#CFC6AE', letterSpacing: 4, animation: 'ep-bob 1.6s ease-in-out infinite' }}>下へ</div>
                </header>
                {out}
                {sv.nod && (
                    <div data-ep-after="nod" data-ep-end style={{ animation: 'ep-in .8s both' }}>
                        <div style={{ position: 'relative', aspectRatio: '4 / 5', marginTop: 34, color: '#FFF8E2', backgroundImage: 'linear-gradient(180deg, rgba(11,9,7,.5), rgba(11,9,7,.25) 50%, rgba(11,9,7,.92)), url(/duel/story/o3.webp)', backgroundSize: 'cover', backgroundPosition: '50% 20%', filter: 'grayscale(1) contrast(1.15)' }}>
                            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: serif, textShadow: '0 3px 16px #000' }}>
                                <div style={{ fontSize: 11, letterSpacing: 6 }}>次回</div>
                                <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2, margin: '6px 0 8px' }}>第2話　百回呼んだ名前</div>
                                <div style={{ fontSize: 13 }}>第2話は、あす届く。</div>
                            </div>
                        </div>
                        <div style={{ margin: '36px 22px 0', textAlign: 'center' }}>
                            <div style={{ fontFamily: serif, fontSize: 13, letterSpacing: 6, fontWeight: 900 }}>第1話　おわり</div>
                            <div style={{ fontSize: 11, letterSpacing: 2, color: '#6B6355', margin: '24px 0 8px' }}>きょう戻った言葉</div>
                            {WORDS.map(w => <button key={w.id} data-ep-hear onClick={() => { try { void new Audio(`/duel/voice/w-${w.id}.mp3`).play(); } catch { /* 鳴らせなくてもよい */ } }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: '100%', padding: '11px 6px', border: 0, borderBottom: '1px solid rgba(20,17,13,.18)', background: 'none', color: INK, fontFamily: 'inherit', cursor: 'pointer' }}><b style={{ fontSize: 18, letterSpacing: 1 }}>{w.en}</b><span style={{ fontSize: 12, color: '#6B6355' }}>{w.ja}</span></button>)}
                            <div style={{ fontSize: 10.5, color: '#8F877A', marginTop: 6 }}>押すと声が出る</div>
                            <div style={{ margin: '24px 0 4px', fontFamily: serif, fontSize: 32, fontWeight: 900 }}>{sv.w.length}<span style={{ fontSize: 14, color: '#6B6355' }}> / 990</span></div>
                            <div style={{ height: 3, background: 'rgba(20,17,13,.14)' }}><i style={{ display: 'block', height: 3, width: `${Math.max(1.5, sv.w.length / 9.9)}%`, background: INK }} /></div>
                            <label style={{ display: 'block', margin: '36px 0 0', fontSize: 13 }}>TOEICはいつ受ける？
                                <input data-ep-exam type="date" min={today()} value={exam} onChange={e => { setExam(e.target.value); keep({ ...sv, exam: e.target.value }); if (e.target.value) fc('ep1_exam'); }} style={{ display: 'block', margin: '10px auto 0', padding: '10px 14px', border: `1.5px solid ${INK}`, borderRadius: 0, background: '#fff', color: INK, fontSize: 16, fontFamily: 'inherit' }} />
                            </label>
                            {days !== null && days >= 0 && <div data-ep-days style={{ marginTop: 14, fontFamily: serif, fontSize: 16, fontWeight: 900, lineHeight: 1.9 }}>試験まであと{days}日。<br />1日1話で{Math.min(990, (days + 1) * 5)}語。</div>}
                            <a data-ep-main href="/word-duel/first?utm_source=ep1" onClick={() => fc('ep1_to_main')} style={{ display: 'inline-block', marginTop: 36, fontSize: 12, color: '#6B6355', textDecoration: 'underline', textUnderlineOffset: 3 }}>待てない人は、旅の本編へ</a>
                        </div>
                    </div>
                )}
            </div>
            <style>{`@keyframes ep-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } } @keyframes ep-bob { 50% { transform: translateY(5px); } } body { background: ${PAPER}; }`}</style>
        </div>
    );
}
