'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/duel-track';
import { playSfx, loadSfx, setBgm } from '@/app/english/duel/DuelGame';
import { strike, confetti, shake, rim, victory, fxEl } from '../quest/Fx';
import { markStar } from '../quest/wordStars';
import { farFrom } from '../quest/wordNear';

/**
 * 最初の1分(2026-12-13)。
 * 本番の足あと: 6日で来た人 22人、滞在の真ん中は 27秒。相棒を選ぶ所まで 12人、野生に会えたのは 5人。
 * 前の入口は「祭壇の説明 → 10連 → スロット → 物語7枚 → 戦いの説明」で、相棒を選ぶまで 自分で決めることが1つも無かった。
 * ここは 説明を1枚も出さない。開く → 相棒を1体さわる → 知っている言葉を当てる → 相棒がその英語を叫んで撃つ → 3発で勝つ → 旅へ。
 * 当てた言葉には 星がつく(quest/wordStars.ts)。旅の勝負で そのまま自分の武器になる。
 * 前の入口は消していない(旅の題の画面の「前のはじまり方」)。
 */
type El = 'fire' | 'water' | 'grass';
type Word = { i: string; w: string; j: string; b: number; p?: string; l?: string; lj?: string };
type Q = { x: Word; choices: string[] };

const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const impact = '"Arial Black", Impact, Arial, sans-serif';
const KEY = 'duel:quest:v1', MUTE = 'duel:quest:mute:v1';
/** はじまりの語り(2026-12-14 本人と決めた物語: 世界から言葉が消えた。990の言葉を取り戻す) */
// 行の折れ目は ここで決める(画面の幅まかせだと「門 / も、」「1 / つずつ」で折れていた)
const TALE = ['世界から、言葉が消えた。', '言葉を失った物は、止まる。\n汽車も、門も、金庫も。', '消えた言葉は、990。\n野生のモンスターが 1つずつ抱えている。', '取り戻そう。990の言葉を。'];
const PARTNER: Record<El, { id: string; name: string; img: string; cut: string; color: string; deep: string; kind: string;
    pick: string; ask: string[]; hit: string[]; miss: string; last: string; win: string }> = {
    fire: { id: 'm001', name: 'ヒノル', img: '/study-monster/fire-1.webp', cut: '/duel/first/cut-fire.webp', color: '#EF4444', deep: '#450A0A', kind: '炎',
        pick: 'よっしゃ、行くぞ！', ask: ['この言葉、いけるか？', 'まだまだ。次！', 'とどめだ。言ってくれ！'], hit: ['どうだ！', '効いてる！', '決まった！'], miss: 'くっ……いまので覚えた。次は当てる', last: 'あと1発！', win: 'オレたち、強いな。' },
    water: { id: 'm004', name: 'シズリム', img: '/monster/m004.webp', cut: '/duel/first/cut-water.webp', color: '#3B82F6', deep: '#0B1E4A', kind: '水',
        pick: '……よろしく。', ask: ['落ちついて。知ってるはず', 'いい流れ。次', 'これで終わらせる'], hit: ['きれいに決まった', '……いい', 'おしまい'], miss: '大丈夫。いまので覚えた', last: 'あと ひとつ', win: 'あなたの言葉、きれいだった。' },
    grass: { id: 'm007', name: 'メブリ', img: '/study-monster/grass-1.webp', cut: '/duel/first/cut-grass.webp', color: '#22C55E', deep: '#052E16', kind: '草',
        pick: 'いっしょに がんばろ！', ask: ['ゆっくりでいいよ', 'その調子。つぎ！', 'さいごの ひとつ！'], hit: ['やったあ！', 'すごいすごい！', 'とどいた！'], miss: 'だいじょうぶ。いまので覚えたね', last: 'あと ちょっと！', win: 'この言葉、だいじにするね。' },
};
const WILD = { id: 'm010', name: 'ピリヌク', img: '/monster/m010.webp', el: '雷' };
const NEED = 3;
/** 1語めは、多くの人が知っている言葉から(手で遊んだら 1語めが itinerary だった。最初の1発は 当てさせる) */
const EASY = new Set('submit confirm deadline available schedule deliver purchase reserve cancel discount customer repair budget employee contract hire document lobby supply equipment increase request branch offer client'.split(' '));
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const muted = () => { try { return localStorage.getItem(MUTE) === '1'; } catch { return false; } };
const sfx = (n: string) => { if (!muted()) playSfx(n); };
let voiceEl: HTMLAudioElement | null = null;   // 声は1本だけ。前の声が残っていたら止めてから鳴らす(問題の声と 当てた声が 重なって聞こえていた)
const say = (id: string) => { if (muted()) return; try { voiceEl?.pause(); const a = new Audio(`/duel/voice/${id}.mp3`); voiceEl = a; a.play().catch(() => { /* 鳴らせなくても文字はある */ }); } catch { /* 同上 */ } };
const fc = (step: string) => { try { track('quest', step); } catch { /* 送れなくても遊べる */ } };

export default function First() {
    const [el, setEl] = useState<El | null>(null);
    const [words, setWords] = useState<Word[] | null>(null);
    const [phase, setPhase] = useState<'tale' | 'pick' | 'enter' | 'ask' | 'cut' | 'miss' | 'win'>('tale');
    /** はじまりの語り: 1回さわるごとに 1行。全部出たら 相棒を選ぶ */
    const [tale, setTale] = useState(0);
    const [q, setQ] = useState<Q | null>(null);
    const [pick, setPick] = useState<string | null>(null);
    const [hits, setHits] = useState<Word[]>([]);
    const [line, setLine] = useState('');
    const [has, setHas] = useState(false);
    const again = useRef<Word[]>([]), used = useRef(new Set<string>()), lock = useRef(false);
    const meRef = useRef<HTMLImageElement | null>(null), foeRef = useRef<HTMLImageElement | null>(null), rootRef = useRef<HTMLDivElement | null>(null);
    const timers = useRef<number[]>([]);
    const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
    useEffect(() => { const t = timers.current; return () => t.forEach(x => window.clearTimeout(x)); }, []);

    useEffect(() => {
        fc('f_open');
        try { setHas(!!localStorage.getItem(KEY)); } catch { /* 無い */ }
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: Word[] }) => setWords(d.words)).catch(() => setWords([]));
        (Object.keys(PARTNER) as El[]).forEach(e => { const i = new Image(); i.src = PARTNER[e].cut; });
    }, []);
    const P = el ? PARTNER[el] : null;
    // 音: 開いてすぐは鳴らせないので、最初にさわった(押した)ときに 効果音を読みこみ、曲を流す。選ぶ画面は静かな曲、勝負は勝負の曲、勝ったら勝ちの曲
    const tune = phase === 'win' ? 'victory' : el ? 'battle' : 'home';
    useEffect(() => { if (!muted()) setBgm(tune); }, [tune]);
    useEffect(() => {
        loadSfx();
        const on = () => { loadSfx(); if (!muted()) setBgm(tuneRef.current); };
        window.addEventListener('pointerdown', on); window.addEventListener('keydown', on);
        return () => { window.removeEventListener('pointerdown', on); window.removeEventListener('keydown', on); setBgm(null); };
    }, []);
    const tuneRef = useRef(tune); tuneRef.current = tune;

    /** 次の1語。外した言葉は、1語あけて もう一度出す(覚えたかを その場で確かめる) */
    const next = (n: number) => {
        if (!words || !P) return;
        const back = again.current.length && Math.random() < .7 ? again.current.shift() : undefined;
        const pool = words.filter(x => x.b === 500 && !used.current.has(x.i) && x.w.length <= 10 && !x.w.includes(' '));
        const soft = n === 0 ? pool.filter(y => EASY.has(y.w)) : [];
        const x = back || mix(soft.length ? soft : pool)[0] || words[0]; used.current.add(x.i);
        const same = words.filter(y => y.b === x.b && (!x.p || y.p === x.p));
        setQ({ x, choices: mix([x.j, ...farFrom(x, mix(same), 2).map(y => y.j)]) }); setPick(null); setLine(n >= NEED - 1 ? P.ask[2] : P.ask[Math.min(n, 1)]);
        setPhase('ask'); lock.current = false; later(() => say(x.i), 250);
    };
    const choose = (e: El) => {
        if (el) return; loadSfx(); sfx('strike'); fc(`f_pick_${e}`);
        setEl(e); setLine(PARTNER[e].pick); setPhase('enter'); rim(PARTNER[e].color, 500);
    };
    // 相棒を選んだ → 野生が出る → 1語め
    useEffect(() => { if (phase !== 'enter' || !words || !P) return; const t = window.setTimeout(() => { sfx('swing'); next(0); }, 1500); return () => window.clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, words, el]);

    const answer = (c: string) => {
        if (!q || !P || lock.current || phase !== 'ask') return; lock.current = true; setPick(c);
        const ok = c === q.x.j;
        if (ok) {
            const n = hits.length + 1; markStar(q.x.i, true); fc(`f_hit${n}`);
            setPhase('cut'); sfx('swing'); say(q.x.i);
            later(() => { sfx('strike'); rim('#fff', 260); }, 330);
            later(() => {
                setHits(h => [...h, q.x]); setLine(n >= NEED ? P.hit[2] : P.hit[Math.min(n - 1, 1)]);
                strike(meRef.current, foeRef.current, fxEl(P.kind), { power: 3, text: q.x.w, root: rootRef.current });
            }, 1250);
            later(() => {
                if (n >= NEED) {
                    setPhase('win'); sfx('win'); fc('f_win'); setLine(P.win);
                    if (foeRef.current) victory(foeRef.current, fxEl(P.kind), true); confetti(fxEl(P.kind), 70);
                    try {
                        if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ el, start: 500, ok: [...hits, q.x].map(x => x.i), miss: again.current.map(x => x.i), at: Date.now(), party: [P.id, WILD.id], land: 500, badges: [], seen: ['intro', 'pick', 'first_field', 'field_intro', 'v500'], mxp: { [P.id]: 30, [WILD.id]: 0 }, day: 0, full: true }));
                    } catch { /* 書けなくても 旅の側で作り直せる */ }
                } else next(n);
            }, 2500);
        } else {
            setPhase('miss'); sfx('die'); fc('f_miss'); again.current.push(q.x); setLine(P.miss);
            strike(foeRef.current, meRef.current, fxEl(WILD.el), { power: 1, text: 'ちがう', hurt: true, root: rootRef.current }); shake(rootRef.current, 1);
            later(() => next(hits.length), 2600);
        }
    };
    const go = () => { fc('f_go'); window.location.href = '/word-duel/quest?back'; };
    const share = () => {
        fc('f_share'); const text = `${P?.name}と、${hits.map(h => h.w).join(' / ')} で勝った。覚えた英単語が そのまま技になるRPG`, url = 'https://www.toniolab.com/word-duel/first';
        const nav = navigator as Navigator & { share?: (d: { text: string; url: string }) => Promise<void> };
        if (nav.share) nav.share({ text, url }).catch(() => { /* 閉じただけ */ }); else window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener');
    };

    const hp = NEED - hits.length;
    return (
        <div ref={rootRef} data-first={phase} style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#07050C', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', userSelect: 'none' }}>
            <style>{CSS}</style>

            {/* ── 相棒を1体さわる ── */}
            {phase === 'tale' && (
                <button data-first-tale={tale} onClick={() => { sfx('click'); if (tale >= TALE.length - 1) { fc('f_tale_done'); setPhase('pick'); } else setTale(tale + 1); }} style={{ position: 'absolute', inset: 0, border: 'none', padding: 0, margin: 0, cursor: 'pointer', color: '#FFF8E2', fontFamily: 'inherit', background: 'radial-gradient(90% 60% at 50% 40%, rgba(40,30,70,.35), transparent 70%), linear-gradient(180deg, rgba(7,5,12,.9), rgba(7,5,12,.82) 50%, #07050C 96%), center 30% / cover url(/study-monster/battle.webp)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 6, color: GOLD, marginBottom: 26 }}>WORD MONSTERS</div>
                    <div style={{ display: 'grid', gap: 18, padding: '0 26px', maxWidth: 520 }}>
                        {TALE.slice(0, tale + 1).map((t, i) => <div key={i} style={{ fontFamily: serif, fontWeight: 900, fontSize: i === TALE.length - 1 ? 'min(7vw, 32px)' : 'min(5.4vw, 23px)', lineHeight: 1.6, letterSpacing: 1.5, whiteSpace: 'pre-line', wordBreak: 'keep-all', overflowWrap: 'anywhere', color: i === TALE.length - 1 ? '#FFF6C8' : i === tale ? '#FFF8E2' : 'rgba(255,248,226,.5)', textShadow: '0 3px 16px #000', animation: 'f-up .55s ease-out both' }}>{t}</div>)}
                    </div>
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 'calc(env(safe-area-inset-bottom) + 26px)', textAlign: 'center', fontSize: 13, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8', animation: 'f-blink 1.4s .8s ease-in-out infinite both' }}>{tale >= TALE.length - 1 ? 'さわって 相棒を選ぶ' : 'さわって 進む'}</div>
                </button>
            )}
            {phase === 'pick' && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(120% 70% at 50% 30%, rgba(246,200,95,.16), transparent 60%), linear-gradient(180deg, rgba(7,5,12,.72), rgba(7,5,12,.3) 40%, #07050C 94%), center 30% / cover url(/study-monster/battle.webp)' }} />
                    <div style={{ position: 'relative', flex: 'none', textAlign: 'center', padding: 'calc(env(safe-area-inset-top) + 48px) 16px 0', animation: 'f-up .6s ease-out both' }}>
                        <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 4, color: GOLD }}>990の言葉を 取り戻す旅</div>
                        <h1 style={{ fontFamily: serif, fontWeight: 900, fontSize: 'min(8.4vw, 40px)', letterSpacing: 2, lineHeight: 1.25, margin: '10px 0 0', textShadow: '0 3px 18px #000' }}>取り戻した言葉が、<br />この子の技になる。</h1>
                    </div>
                    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 'min(2.4vw, 16px)', padding: '0 min(3vw, 20px) calc(env(safe-area-inset-bottom) + 22px)' }}>
                        {(Object.keys(PARTNER) as El[]).map((e, k) => { const p = PARTNER[e]; return (
                            <button key={e} data-first-pick={e} onClick={() => choose(e)} className="f-pick" style={{ ['--c' as string]: p.color, ['--d' as string]: p.deep, animationDelay: `${.25 + k * .12}s` }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={p.img} alt={p.name} style={{ width: '100%', height: 'min(34vh, 250px)', objectFit: 'contain', filter: `drop-shadow(0 10px 18px ${p.color}88)`, animation: `f-float 2.6s ${k * .4}s ease-in-out infinite` }} />
                                <span style={{ fontFamily: serif, fontSize: 'min(5.6vw, 24px)', fontWeight: 900, letterSpacing: 2 }}>{p.name}</span>
                                <span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 3, color: p.color }}>{p.kind}</span>
                            </button>); })}
                    </div>
                    <div style={{ position: 'relative', flex: 'none', textAlign: 'center', paddingBottom: 'calc(env(safe-area-inset-bottom) + 18px)', fontSize: 13.5, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8', animation: 'f-blink 1.4s 1.2s ease-in-out infinite both' }}>相棒を 1体 さわる</div>
                    {!has && <a href="/word-duel/quest?old" onClick={() => fc('f_old')} style={{ position: 'absolute', right: 12, top: 'calc(env(safe-area-inset-top) + 10px)', padding: '6px 12px', borderRadius: 99, border: '1px solid rgba(255,246,200,.22)', background: 'rgba(11,9,7,.5)', color: '#A89B78', fontSize: 11, fontWeight: 700, textDecoration: 'none' }}>前のはじまり方</a>}
                    {has && <a href="/word-duel/quest?back" style={{ position: 'absolute', right: 12, top: 'calc(env(safe-area-inset-top) + 10px)', padding: '8px 14px', borderRadius: 99, border: '1px solid rgba(255,246,200,.4)', background: 'rgba(11,9,7,.6)', color: '#E8D9A8', fontSize: 12, fontWeight: 800, textDecoration: 'none' }}>つづきから</a>}
                </div>
            )}

            {/* ── 勝負 ── */}
            {P && phase !== 'pick' && (
                <div style={{ position: 'absolute', inset: 0 }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'center 38% / cover url(/study-monster/battle.webp)' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,.45), rgba(7,5,12,0) 18%, rgba(7,5,12,0) 46%, rgba(7,5,12,.9) 74%, #07050C)' }} />
                    <div className="f-stage">
                        {/* 野生 */}
                        <div style={{ flex: '1 1 0', minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: phase === 'enter' ? 0 : 1, animation: phase === 'enter' ? 'f-drop .5s 1s cubic-bezier(.2,1.4,.4,1) forwards' : undefined }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img ref={foeRef} src={WILD.img} alt="" style={{ width: 'min(210px, 24vh)', height: 'min(210px, 24vh)', objectFit: 'contain', animation: phase === 'win' ? 'f-join 1.6s ease-in-out both, f-float 3s 1.6s ease-in-out infinite' : 'f-float 3s ease-in-out infinite' }} />
                            <div data-first-hp={hp} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, padding: '6px 14px', borderRadius: 99, background: 'rgba(11,9,7,.8)', border: '1px solid rgba(234,179,8,.6)' }}>
                                <span data-first-join={phase === 'win' ? 1 : undefined} style={{ fontSize: 13, fontWeight: 900, color: phase === 'win' ? GOLD : undefined }}>{phase === 'win' ? `${WILD.name}が 仲間になった` : `言葉を抱えた ${WILD.name}`}</span>
                                {phase !== 'win' && Array.from({ length: NEED }, (_, i) => <i key={i} style={{ width: 22, height: 9, borderRadius: 5, background: i < hp ? '#4ADE80' : 'rgba(255,255,255,.16)', transition: 'background .3s .4s' }} />)}
                            </div>
                        </div>
                        {/* 相棒と ひとこと */}
                        <div style={{ flex: 'none', display: 'flex', alignItems: 'flex-end', gap: 6, minHeight: 'min(118px, 15vh)', animation: 'f-in .45s cubic-bezier(.2,1.3,.4,1) both' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img ref={meRef} src={P.img} alt="" style={{ width: 'min(118px, 15vh)', height: 'min(118px, 15vh)', objectFit: 'contain', transform: 'scaleX(-1)', flex: 'none', filter: `drop-shadow(0 6px 12px ${P.color}99)`, animation: 'f-float 2.4s ease-in-out infinite' }} />
                            {line && <div key={line} data-first-line className="f-say" style={{ borderColor: P.color }}><b style={{ display: 'block', fontSize: 10.5, letterSpacing: 2, color: P.color }}>{P.name}</b>{line}</div>}
                        </div>
                        {/* 言葉と 3つの意味 */}
                        <div style={{ flex: 'none', minHeight: 244, paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
                            {q && (phase === 'ask' || phase === 'miss' || phase === 'cut') && (
                                <div key={q.x.i + hits.length} style={{ animation: 'f-in .3s cubic-bezier(.2,1.3,.4,1) both' }}>
                                    <button data-first-word={q.x.i} onClick={() => say(q.x.i)} style={{ display: 'block', width: '100%', border: `2px solid ${P.color}`, borderRadius: 18, background: 'linear-gradient(180deg, rgba(34,26,10,.96), rgba(14,11,5,.97))', color: '#FFFDF2', fontFamily: serif, fontWeight: 900, fontSize: q.x.w.length > 9 ? 34 : 42, padding: '10px 8px 12px', cursor: 'pointer', letterSpacing: 1 }}>{q.x.w}
                                        {phase === 'miss' && <span style={{ display: 'block', fontFamily: 'inherit', fontSize: 14, color: '#86EFAC', marginTop: 2 }}>{q.x.j}</span>}
                                    </button>
                                    <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                                        {q.choices.map(c => { const right = c === q.x.j, mine = pick === c, done = pick !== null;
                                            return <button key={c} data-first-choice={process.env.NODE_ENV !== 'production' ? (right ? 'right' : 'wrong') : undefined /* 正解の印は検査用。本番では出さない */} disabled={done} onClick={() => answer(c)} className="f-choice" style={done ? (right ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, #15803D, #063C1A)' } : mine ? { borderColor: '#EF4444', background: 'linear-gradient(180deg, #991B1B, #450A0A)' } : { opacity: .35 }) : undefined}>{c}</button>; })}
                                    </div>
                                </div>
                            )}
                            {phase === 'win' && (
                                <div data-first-win style={{ textAlign: 'center', animation: 'f-in .5s .5s cubic-bezier(.2,1.3,.4,1) both' }}>
                                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, letterSpacing: 6, color: '#FFF6C8', textShadow: `0 0 24px ${GOLD}` }}>勝利</div>
                                    <div style={{ display: 'inline-grid', gap: 5, margin: '10px 0 12px', padding: '10px 16px', borderRadius: 14, background: 'rgba(11,9,7,.8)', border: '1px solid rgba(246,200,95,.5)', textAlign: 'left' }}>
                                        <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: GOLD }}>取り戻した言葉 {hits.length} / 990</div>
                                        {hits.map(h => <div key={h.i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><i style={{ width: 9, height: 9, transform: 'rotate(45deg)', borderRadius: 1.5, background: GOLD, boxShadow: `0 0 6px ${GOLD}` }} /><span style={{ fontFamily: serif, fontSize: 18, fontWeight: 900 }}>{h.w}</span><span style={{ fontSize: 12, color: '#C9BB94' }}>{h.j}</span></div>)}
                                        <div style={{ fontSize: 11.5, color: '#E8D9A8' }}>日をまたいで 3回当てると、自分の言葉になる</div>
                                    </div>
                                    <button data-first-go onClick={go} className="f-cta">{P.name}と 旅に出る</button>
                                    <button data-first-share onClick={share} className="f-ghost">この勝ちを 見せる</button>
                                    <a data-first-battle href="/battle" className="f-ghost" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>人と 戦う</a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 技の切り込み: 相棒が その英語を叫ぶ */}
                    {phase === 'cut' && q && (
                        <div data-first-cut style={{ position: 'absolute', inset: 0, zIndex: 30, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.72)', animation: 'f-cutbg 1.25s linear both' }} />
                            <div className="f-band" style={{ background: `linear-gradient(90deg, ${P.deep}, ${P.color})` }}>
                                <div style={{ position: 'absolute', inset: 0, background: `center 38% / cover url(${P.cut})`, animation: 'f-pan 1.25s ease-out both' }} />
                                <div style={{ position: 'absolute', inset: 0, background: `repeating-linear-gradient(100deg, transparent 0 22px, rgba(255,255,255,.07) 22px 24px)`, animation: 'f-lines .25s linear infinite' }} />
                            </div>
                            <div className="f-shout" style={{ fontSize: `min(${Math.min(19, 112 / Math.max(5, q.x.w.length))}vw, ${Math.min(110, 560 / Math.max(5, q.x.w.length))}px)` }}>{q.x.w.toUpperCase()}</div>
                            <div className="f-shout-ja">{q.x.j}</div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

const CSS = `
@keyframes f-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes f-in { from { opacity: 0; transform: translateY(18px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes f-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -7px; } }
@keyframes f-blink { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
@keyframes f-drop { from { opacity: 0; transform: translateY(-60px) scale(.7); } to { opacity: 1; transform: none; } }
@keyframes f-join { 0% { transform: none; } 30% { transform: translateY(26px) rotate(14deg) scale(.8); filter: grayscale(.8); } 60% { transform: translateY(0) rotate(-6deg) scale(1.12); filter: none; } 100% { transform: none; } }
@keyframes f-down { to { opacity: 0; transform: translateY(40px) rotate(18deg) scale(.7); filter: grayscale(1); } }
@keyframes f-cutbg { 0% { opacity: 0; } 10%, 82% { opacity: 1; } 100% { opacity: 0; } }
@keyframes f-band { 0% { clip-path: polygon(0 50%, 100% 50%, 100% 50%, 0 50%); } 12%, 84% { clip-path: polygon(0 12%, 100% 0, 100% 88%, 0 100%); } 100% { clip-path: polygon(0 50%, 100% 50%, 100% 50%, 0 50%); } }
@keyframes f-pan { from { transform: scale(1.28) translateX(-5%); } to { transform: scale(1.08) translateX(2%); } }
@keyframes f-lines { to { background-position: 48px 0; } }
@keyframes f-shout { 0% { opacity: 0; transform: translate(-50%, -50%) skewX(-10deg) scale(2.6); } 18% { opacity: 1; transform: translate(-50%, -50%) skewX(-10deg) scale(1); } 24% { transform: translate(-50%, -50%) skewX(-10deg) scale(1.08); } 84% { opacity: 1; transform: translate(-50%, -50%) skewX(-10deg) scale(1.02); } 100% { opacity: 0; transform: translate(-50%, -50%) skewX(-10deg) scale(1.3); } }
@keyframes f-pickin { from { opacity: 0; transform: translateY(40px) scale(.9); } to { opacity: 1; transform: none; } }
.f-stage { position: absolute; inset: 0; max-width: 460px; margin: 0 auto; display: flex; flex-direction: column; padding: calc(env(safe-area-inset-top) + 10px) 14px 0; box-sizing: border-box; }
.f-pick { flex: 1 1 0; min-width: 0; max-width: 190px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 4px 12px; border-radius: 22px; border: 2px solid color-mix(in srgb, var(--c) 70%, transparent); background: linear-gradient(180deg, color-mix(in srgb, var(--c) 22%, transparent), color-mix(in srgb, var(--d) 88%, transparent)); color: #FFF8E2; font-family: inherit; cursor: pointer; backdrop-filter: blur(3px); animation: f-pickin .55s cubic-bezier(.2,1.3,.4,1) both; transition: transform .15s, box-shadow .15s; }
.f-pick:hover, .f-pick:active { transform: translateY(-6px) scale(1.04); box-shadow: 0 0 34px var(--c); }
.f-say { position: relative; flex: 1; min-width: 0; margin-bottom: 14px; padding: 8px 14px 10px; border-radius: 16px 16px 16px 4px; border: 2px solid; background: rgba(11,9,7,.9); font-size: 16px; font-weight: 900; line-height: 1.4; animation: f-in .3s cubic-bezier(.2,1.5,.4,1) both; }
.f-choice { min-height: 54px; padding: 8px 14px; border-radius: 15px; border: 2px solid rgba(246,200,95,.75); background: linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98)); color: #fff; font-family: inherit; font-size: 17px; font-weight: 800; cursor: pointer; transition: transform .08s; }
.f-choice:active:not(:disabled) { transform: scale(.97); }
.f-band { position: absolute; left: 0; right: 0; top: 24%; height: 44%; overflow: hidden; animation: f-band 1.25s cubic-bezier(.2,.9,.2,1) both; box-shadow: 0 0 60px rgba(0,0,0,.8); }
.f-shout { position: absolute; left: 50%; top: 62%; white-space: nowrap; font-family: ${impact}; font-style: italic; font-weight: 900; letter-spacing: -1px; color: #fff; -webkit-text-stroke: 2px #1A1206; paint-order: stroke fill; text-shadow: 0 5px 0 #1A1206, 0 0 28px ${GOLD}, 0 0 60px rgba(246,200,95,.6); animation: f-shout 1.25s cubic-bezier(.2,.9,.2,1) both; }
.f-shout-ja { position: absolute; left: 50%; top: 73%; transform: translateX(-50%); padding: 3px 16px; border-radius: 99px; background: rgba(11,9,7,.85); border: 1px solid ${GOLD}; font-size: 15px; font-weight: 900; letter-spacing: 2px; white-space: nowrap; animation: f-cutbg 1.25s linear both; }
.f-cta { display: block; width: 100%; min-height: 60px; border: none; border-radius: 18px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 20px; font-weight: 900; letter-spacing: 3px; cursor: pointer; box-shadow: 0 5px 0 #7A5A14, 0 0 26px rgba(246,200,95,.5); }
.f-cta:active { transform: translateY(3px); box-shadow: 0 2px 0 #7A5A14; }
.f-ghost { display: block; width: 100%; min-height: 44px; margin-top: 10px; border-radius: 14px; border: 1px solid rgba(255,246,200,.35); background: rgba(255,255,255,.05); color: #E8D9A8; font-family: inherit; font-size: 13.5px; font-weight: 800; cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .f-band, .f-shout { animation-duration: .01s; } }
`;
