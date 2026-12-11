'use client';

/**
 * WORD DUEL の売り場(LP)。/word-duel (/english の枠の外に置く。枠は読み込みが終わるまで中身を出さないので、中に置くと最初の画面が10秒以上遅れた)
 * 本人(2026-11-29)「LP は必須。渾身の作で。世界観満載の画像も実際にスクショして。どうして単語が覚えられるのかもしっかり説明して。ゲームだから見た目・エフェクト・演出も大事」
 * - 画面の写真は public/duel/lp。実際のゲームを動かして撮ったもの(撮り方は scripts ではなく手元の lpshots.cjs。撮り直すときは同じ流れで)
 * - ページの中の「10連コンボ」は、本編と同じ札・同じ台詞で触れる見本
 */

import { useEffect, useMemo, useRef, useState } from 'react';

const GOLD = '#D9B24A';
const PAPER = '#F6EEDB';
const INK = '#2A2116';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", Georgia, serif';
const PLAY = '/english/duel';   // WORD DUEL はカードゲーム。旅(モンスター)は別のゲーム WORD MONSTERS に分けた(2026-12-11 本人「ワードデュエルはもともとこっち」)

type Demo = { id: string; word: string; ja: string; line: string; lineJa: string; style: string };
const DEMO: Demo[] = [
    { id: 'tw406', word: 'quality', ja: '品質', line: 'Feel the quality! Do not pull that part! Just feel the quality from a distance!', lineJa: '手に取って品質をお確かめください！ そこは引っぱらないで！ 品質は離れたところからお確かめください！', style: 'ART NOUVEAU' },
    { id: 'tw316', word: 'manual', ja: '説明書、手引き', line: 'I read the manual. It said to turn it off and on again. So I turned the moon off.', lineJa: '説明書を読んだ。電源を入れ直せと書いてあった。だから月を消した。', style: 'MONOCHROME MANGA' },
    { id: 'tw020', word: 'on behalf of', ja: '〜を代表して、〜の代わりに', line: 'On behalf of all the vegetables, I would like to say: please stop boiling us.', lineJa: '野菜一同を代表して申し上げます。私たちをゆでるのはやめてください。', style: 'CLAY STOP-MOTION' },
    { id: 'tw727', word: 'underlying', ja: '根本的な、背後にある', line: 'The underlying cause of the delay was simple. Nobody had started.', lineJa: '遅れの根本的な原因は単純だった。誰も始めていなかった。', style: 'MOSAIC' },
    { id: 'tw739', word: 'annul', ja: '無効にする、取り消す', line: 'My contract was annulled when I died. Nobody told me, so I kept coming in.', lineJa: '私の契約は死んだときに無効になった。誰も教えてくれなかったので、そのまま出勤していた。', style: 'FILM NOIR' },
];
const art = (id: string) => `/duel/art-s/card-${id}.webp`;
const WALL = Array.from({ length: 44 }, (_, i) => `tw${String(3 + i * 22).padStart(3, '0')}`);
const HERO = WALL.filter((_, i) => i % 3 === 0);   // 表紙の左右で切りかわる札(15枚)
const CAST = ['gray', 'midori', 'ink', 'dragon', 'carrot', 'ghost', 'granny', 'alien', 'doctor', 'general', 'moon', 'herald'];

const CSS = `
.wdl { position: fixed; inset: 0; z-index: 99990; overflow-y: auto; overflow-x: hidden; background: #0B0907; color: #FFF8E2; font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif; -webkit-font-smoothing: antialiased; scroll-behavior: smooth; }
.wdl * { box-sizing: border-box; }
.wdl img { display: block; max-width: 100%; }
.wdl-in { opacity: 0; transform: translateY(34px); transition: opacity .9s ease, transform .9s cubic-bezier(.2,.8,.2,1); }
.wdl-in.on { opacity: 1; transform: none; }
.wdl-cta { display: inline-block; border: 2px solid #FFF6C8; background: linear-gradient(180deg, #F6C85F, #B8941E); color: #2A1F08; font-weight: 900; font-size: 20px; letter-spacing: 2px; border-radius: 14px; padding: 17px 44px; text-decoration: none; box-shadow: 0 10px 30px rgba(246,200,95,.45), inset 0 1px 0 rgba(255,255,255,.7); position: relative; overflow: hidden; transition: transform .15s ease; }
.wdl-cta:hover { transform: translateY(-2px) scale(1.03); }
.wdl-cta::after { content: ''; position: absolute; top: 0; left: -60%; width: 40%; height: 100%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.75), transparent); animation: wdl-shine 3.2s ease-in-out infinite; }
.wdl-h { font-family: ${serif}; font-weight: 900; line-height: 1.35; margin: 0; text-wrap: balance; }
.wdl p { text-wrap: pretty; }
.wdl-row { display: flex; gap: 0; width: max-content; }
.wdl-row > img { height: 208px; width: auto; max-width: none; flex-shrink: 0; filter: drop-shadow(0 8px 14px rgba(0,0,0,.6)); }
.wdl-hero-bg { background-image: url(/duel/lp/hero.webp); }
.wdl-shot { border-radius: 14px; border: 2px solid rgba(217,178,74,.7); box-shadow: 0 24px 60px rgba(0,0,0,.55); width: 100%; }
.wdl-phone { border-radius: 26px; border: 6px solid #1B1610; outline: 2px solid rgba(217,178,74,.7); box-shadow: 0 24px 60px rgba(0,0,0,.6); width: 100%; }
.wdl-why { display: grid; grid-template-columns: 1fr 1fr; gap: 44px; align-items: center; margin-top: 76px; }
.wdl-why.rev > :first-child { order: 2; }
.wdl-num { font-family: Georgia, serif; font-weight: 900; font-size: 64px; line-height: 1; color: ${GOLD}; opacity: .9; }
.wdl-dust { position: absolute; border-radius: 50%; background: #FFE9A6; box-shadow: 0 0 8px 2px rgba(246,200,95,.8); animation: wdl-float linear infinite; pointer-events: none; }
.wdl details { border-bottom: 1px solid rgba(42,33,22,.22); padding: 16px 4px; }
.wdl summary { cursor: pointer; font-weight: 800; font-size: 17px; list-style: none; }
.wdl summary::before { content: '＋'; color: #9A7A1E; margin-right: 10px; font-weight: 900; }
.wdl details[open] summary::before { content: '－'; }
.wdl details p { margin: 10px 0 0 28px; line-height: 1.9; font-size: 15px; color: #4A3D2A; }
.wdl-bar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 99995; padding: 10px 14px calc(10px + env(safe-area-inset-bottom)); background: linear-gradient(180deg, rgba(11,9,7,0), rgba(11,9,7,.94) 40%); display: flex; justify-content: center; transition: transform .35s ease, opacity .35s ease; }
@keyframes wdl-shine { 0%, 60% { left: -60%; } 100% { left: 130%; } }
@keyframes wdl-float { 0% { transform: translateY(0) translateX(0); opacity: 0; } 12% { opacity: 1; } 100% { transform: translateY(-110vh) translateX(40px); opacity: 0; } }
@keyframes wdl-left { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes wdl-right { from { transform: translateX(-50%); } to { transform: translateX(0); } }
@keyframes wdl-pop { 0% { transform: scale(1.25); filter: brightness(1.8); } 100% { transform: scale(1.02); filter: brightness(1); } }
@keyframes wdl-title { 0% { opacity: 0; letter-spacing: 26px; filter: blur(8px); } 100% { opacity: 1; letter-spacing: 6px; filter: blur(0); } }
@keyframes wdl-rise { 0% { opacity: 0; transform: translateY(24px); } 100% { opacity: 1; transform: none; } }
@keyframes wdl-slash { 0% { transform: scaleX(0); opacity: 1; } 60% { transform: scaleX(1); opacity: 1; } 100% { transform: scaleX(1); opacity: 0; } }
@keyframes wdl-hit { 0% { opacity: 0; transform: scale(1.8); } 20% { opacity: 1; transform: scale(1); } 75% { opacity: 1; } 100% { opacity: 0; transform: translateY(-16px); } }
@keyframes wdl-out { 0% { transform: none; opacity: 1; } 100% { transform: translate(120px, -220px) rotate(26deg) scale(.5); opacity: 0; } }
@keyframes wdl-card { 0% { opacity: 0; transform: translateY(30px) rotate(-4deg) scale(.9); } 100% { opacity: 1; transform: none; } }
@keyframes wdl-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(8px); } }
@keyframes wdl-ken { 0% { transform: scale(1.06); } 100% { transform: scale(1.16) translateY(-1.5%); } }
@media (max-width: 760px) {
  .wdl-why { grid-template-columns: 1fr; gap: 20px; margin-top: 56px; }
  .wdl-side { top: 15% !important; width: 25vw !important; opacity: .7 !important; }
  .wdl-why.rev > :first-child { order: 0; }
  .wdl-row > img { height: 144px; }
  .wdl-hero-bg { background-image: url(/duel/lp/hero-s.webp); }
  .wdl-cta { font-size: 18px; padding: 15px 30px; }
  .wdl-num { font-size: 46px; }
}
@media (prefers-reduced-motion: reduce) { .wdl *, .wdl *::after { animation-duration: .01s !important; animation-iteration-count: 1 !important; } .wdl-in { opacity: 1; transform: none; } }
`;

/** 画面に入ったら浮かび上がる */
function Rise({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: React.CSSProperties }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = ref.current; if (!el) return;
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('on'); io.disconnect(); } }), { threshold: 0.12 });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return <div ref={ref} className="wdl-in" style={{ transitionDelay: `${delay}s`, ...style }}>{children}</div>;
}

/** 0 から 990 まで数える */
function Count({ to }: { to: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const [n, setN] = useState(0);
    useEffect(() => {
        const el = ref.current; if (!el) return;
        let raf = 0;
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (!e.isIntersecting) return;
            io.disconnect();
            const t0 = performance.now();
            const tick = (t: number) => { const k = Math.min(1, (t - t0) / 1800); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
            raf = requestAnimationFrame(tick);
        }), { threshold: 0.4 });
        io.observe(el);
        return () => { io.disconnect(); cancelAnimationFrame(raf); };
    }, [to]);
    return <span ref={ref}>{n}</span>;
}

/** ページの中で触れる 10連コンボの見本(本編と同じ札・同じ台詞) */
function Combo() {
    const [i, setI] = useState(0);
    const [res, setRes] = useState<null | boolean>(null);
    const [threads, setThreads] = useState(0);
    const [chain, setChain] = useState(0);
    const cur = DEMO[i];
    const done = i >= DEMO.length;
    const answer = (know: boolean) => {
        if (res !== null || done) return;
        setRes(know);
        if (know) { setThreads(t => t + 1); setChain(c => c + 1); window.setTimeout(() => { setRes(null); setI(x => x + 1); }, 1700); }
        else setChain(0);
    };
    const btn = (main: boolean): React.CSSProperties => ({ flex: 1, maxWidth: 220, border: main ? '2px solid #FFF6C8' : '2px solid rgba(255,255,255,.55)', background: main ? 'linear-gradient(180deg, #F6C85F, #B8941E)' : 'rgba(30,24,14,.85)', color: main ? '#2A1F08' : '#FFF8E2', fontWeight: 900, fontSize: 19, borderRadius: 12, padding: '14px 0', cursor: 'pointer' });
    return (
        <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto', padding: '26px 18px 30px', borderRadius: 22, border: `2px solid ${GOLD}`, background: 'radial-gradient(ellipse at 50% 30%, #3A2E12, #120E07 75%)', boxShadow: '0 30px 80px rgba(0,0,0,.6)', overflow: 'hidden', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontWeight: 900, color: GOLD, fontSize: 14, letterSpacing: 2 }}>
                <span>10連コンボ(見本)</span>
                <span>糸 <b key={threads} style={{ color: '#fff', fontSize: 22, display: 'inline-block', animation: 'wdl-pop .4s ease-out both' }}>{threads}</b> / 990</span>
            </div>
            <div style={{ display: 'flex', gap: 5, justifyContent: 'center', margin: '12px 0 16px' }}>
                {DEMO.map((d, k) => <div key={d.id} style={{ width: 34, height: 5, borderRadius: 3, background: k < i ? GOLD : k === i ? '#FFF6C8' : 'rgba(255,255,255,.2)' }} />)}
            </div>
            {!done && cur && (
                <>
                    <div key={cur.id} style={{ position: 'relative', width: 210, height: 292, margin: '0 auto', borderRadius: 14, border: `3px solid ${GOLD}`, backgroundImage: `url(${art(cur.id)})`, backgroundSize: 'cover', backgroundPosition: '50% 30%', boxShadow: '0 16px 40px rgba(0,0,0,.7), 0 0 30px rgba(246,200,95,.35)', animation: res === true ? 'wdl-out .6s ease-in .75s forwards' : 'wdl-card .45s cubic-bezier(.2,1.3,.4,1) both', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '34px 8px 12px', background: 'linear-gradient(180deg, transparent, rgba(8,6,3,.94) 55%)' }}>
                            <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 26, color: '#FFF6C8', textShadow: '0 2px 6px #000' }}>{cur.word}</div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#FFE9A6', minHeight: 18 }}>{res === false ? cur.ja : '？？？'}</div>
                            <div style={{ fontSize: 9, letterSpacing: 2, color: 'rgba(255,255,255,.6)', marginTop: 4 }}>{cur.style}</div>
                        </div>
                    </div>
                    <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 16, lineHeight: 1.6, margin: '16px auto 0', maxWidth: 440, minHeight: 78, color: '#FFFDF2' }}>
                        {cur.line}
                        {res !== null && <div style={{ fontStyle: 'normal', fontFamily: 'inherit', fontSize: 13.5, color: '#E8D9A8', marginTop: 6, animation: 'wdl-rise .4s ease both' }}>{cur.lineJa}</div>}
                    </div>
                    {res !== false ? (
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14 }}>
                            <button onClick={() => answer(true)} style={btn(true)}>知ってる</button>
                            <button onClick={() => answer(false)} style={btn(false)}>知らない</button>
                        </div>
                    ) : (
                        <div style={{ marginTop: 14 }}>
                            <div style={{ fontSize: 14, color: '#FFE9A6', marginBottom: 10 }}>本編では、この札があなたの鞄に入る。使いながら覚える札だ。</div>
                            <button onClick={() => { setRes(null); setI(x => x + 1); }} style={{ ...btn(true), flex: 'none', padding: '12px 40px' }}>次の札</button>
                        </div>
                    )}
                    {res === true && (
                        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, rgba(255,246,200,.5), transparent 60%)', animation: 'wdl-hit .8s ease-out both' }} />
                            <div style={{ position: 'absolute', left: '-20%', top: '40%', width: '140%', height: 6, transform: 'rotate(-14deg)' }}>
                                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg, transparent, #FFF6C8 20%, #F6C85F 50%, #FFF6C8 80%, transparent)', boxShadow: '0 0 26px 8px rgba(246,200,95,.9)', transformOrigin: '0 50%', animation: 'wdl-slash .5s cubic-bezier(.3,0,.1,1) both' }} />
                            </div>
                            <div style={{ position: 'absolute', left: 0, right: 0, top: '26%', animation: 'wdl-hit 1.5s ease-out both' }}>
                                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 70, lineHeight: 1, color: '#FFF6C8', textShadow: '0 5px 0 #5B0F1F, 0 0 34px rgba(246,200,95,.95)' }}>一撃</div>
                                {chain >= 2 && <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 34, color: '#F6C85F', textShadow: '0 3px 0 #2A1F08' }}>{chain} 連</div>}
                            </div>
                        </div>
                    )}
                </>
            )}
            {done && (
                <div style={{ padding: '30px 0 8px', animation: 'wdl-rise .5s ease both' }}>
                    <div className="wdl-h" style={{ fontSize: 30, color: '#FFF6C8' }}>{threads} 本、糸になった。</div>
                    <p style={{ fontSize: 15.5, lineHeight: 1.9, color: '#E8D9A8', margin: '12px 0 22px' }}>いまのが5枚。本編には990枚ある。<br />絵柄は1枚ずつ、全部ちがう。</p>
                    <a href={PLAY} className="wdl-cta">残り {990 - threads} 枚を見にいく</a>
                    <div><button onClick={() => { setI(0); setRes(null); setThreads(0); setChain(0); }} style={{ marginTop: 16, border: 'none', background: 'transparent', color: '#BBA86A', textDecoration: 'underline', fontSize: 13, cursor: 'pointer' }}>もう一度やる</button></div>
                </div>
            )}
        </div>
    );
}

export default function WordDuelLanding() {
    const [heroK, setHeroK] = useState(0);
    const [bar, setBar] = useState(false);
    const scroller = useRef<HTMLDivElement>(null);
    useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o; }; }, []);
    // 表紙のうしろで、札の絵が切りかわる
    useEffect(() => {
        const pre = (id: string) => { const im = new Image(); im.src = art(id); };
        DEMO.forEach(d => pre(d.id));
        HERO.slice(0, 4).forEach(pre);
        const id = window.setInterval(() => setHeroK(k => { const n = (k + 1) % HERO.length; pre(HERO[(n + 1) % HERO.length]); pre(HERO[(n + 7) % HERO.length]); return n; }), 1600);
        return () => window.clearInterval(id);
    }, []);
    const dust = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ l: (i * 37) % 100, s: 2 + (i % 4), d: 9 + (i % 7) * 2.3, w: (i * 1.7) % 12 })), []);
    const wrap: React.CSSProperties = { maxWidth: 1080, margin: '0 auto', padding: '0 22px' };
    const lead: React.CSSProperties = { fontSize: 17, lineHeight: 2, margin: '14px 0 0' };
    return (
        <div className="wdl" ref={scroller} onScroll={e => setBar((e.target as HTMLElement).scrollTop > 520)}>
            <style>{CSS}</style>

            {/* ── 表紙 ── */}
            <section style={{ position: 'relative', minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', textAlign: 'center' }}>
                <div className="wdl-hero-bg" style={{ position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: '50% 40%', animation: 'wdl-ken 22s ease-in-out infinite alternate' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, rgba(8,6,10,.5), rgba(8,6,10,.9) 78%)' }} />
                {dust.map((d, i) => <span key={i} className="wdl-dust" style={{ left: `${d.l}%`, bottom: -10, width: d.s, height: d.s, animationDuration: `${d.d}s`, animationDelay: `-${d.w}s` }} />)}
                {/* 左右に、切りかわる札 */}
                {[0, 1].map(side => (
                    <div key={side} aria-hidden className="wdl-side" style={{ position: 'absolute', top: '50%', [side ? 'right' : 'left']: 'max(3vw, calc(50% - 600px))', width: 'min(19vw, 230px)', aspectRatio: '150 / 208', transform: `translateY(-50%) rotate(${side ? 7 : -7}deg)`, borderRadius: 14, border: `3px solid ${GOLD}`, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,.8), 0 0 40px rgba(246,200,95,.3)', opacity: 0.92 } as React.CSSProperties}>
                        <div key={heroK} style={{ position: 'absolute', inset: 0, backgroundImage: `url(${art(HERO[(heroK + side * 6) % HERO.length])})`, backgroundSize: 'cover', backgroundPosition: '50% 30%', animation: 'wdl-pop .5s ease-out both' }} />
                    </div>
                ))}
                <div style={{ position: 'relative', padding: '90px 18px 110px', maxWidth: 760 }}>
                    <div style={{ fontSize: 13, letterSpacing: 8, color: GOLD, fontWeight: 800, animation: 'wdl-rise 1s ease .2s both' }}>TONIO LAB</div>
                    <h1 style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 900, fontSize: 'clamp(46px, 11vw, 124px)', lineHeight: 1, margin: '10px 0 0', color: '#F6C85F', textShadow: '0 5px 0 #3A2A08, 0 0 50px rgba(246,200,95,.55)', animation: 'wdl-title 1.6s cubic-bezier(.2,.8,.2,1) both', whiteSpace: 'nowrap' }}>WORD DUEL</h1>
                    <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 'clamp(17px, 3vw, 28px)', letterSpacing: 6, marginTop: 14, animation: 'wdl-rise 1s ease .7s both' }}>990の糸で紡ぐ物語</div>
                    <p className="wdl-h" style={{ fontSize: 'clamp(21px, 3.7vw, 36px)', marginTop: 34, animation: 'wdl-rise 1s ease 1.1s both' }}>TOEICの990語を、<br />カードゲームで全部おぼえる。</p>
                    <div style={{ marginTop: 34, animation: 'wdl-rise 1s ease 1.5s both' }}>
                        <a href={PLAY} className="wdl-cta">無料ではじめる</a>
                        <div style={{ marginTop: 14, fontSize: 13.5, color: '#D8CBA0', letterSpacing: 1 }}>登録なし ・ インストールなし ・ スマホでもPCでも</div>
                        <div style={{ marginTop: 18 }}><a href="/word-duel/10" style={{ color: '#FFF6C8', fontWeight: 800, fontSize: 15.5, borderBottom: `1px solid ${GOLD}`, paddingBottom: 3, textDecoration: 'none' }}>先に、きょうの10問だけ解く(1分) ›</a></div>
                    </div>
                </div>
                <div style={{ position: 'absolute', bottom: 22, left: 0, right: 0, fontSize: 12, letterSpacing: 4, color: '#BBA86A', animation: 'wdl-bob 2s ease-in-out infinite' }}>▼ 下へ</div>
            </section>

            {/* ── 990枚の壁 ── */}
            <section style={{ padding: '90px 0 80px', background: 'linear-gradient(180deg, #0B0907, #17110A)', overflow: 'hidden', textAlign: 'center' }}>
                <Rise>
                    <div style={{ fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 'clamp(90px, 22vw, 230px)', lineHeight: 0.9, color: '#FFF6C8', textShadow: '0 8px 0 rgba(0,0,0,.6), 0 0 60px rgba(246,200,95,.6)' }}><Count to={990} /></div>
                    <h2 className="wdl-h" style={{ fontSize: 'clamp(24px, 4.4vw, 44px)', marginTop: 8 }}>枚。全部、絵柄がちがう。</h2>
                    <p style={{ ...lead, color: '#D8CBA0', padding: '0 22px' }}>浮世絵、白黒映画、ねんど、少年まんが、ステンドグラス。<br />1語に1枚。同じ絵は、1枚もありません。</p>
                </Rise>
                <div style={{ marginTop: 44, transform: 'rotate(-3deg) scale(1.06)' }}>
                    <div className="wdl-row" style={{ animation: 'wdl-left 70s linear infinite' }}><img src="/duel/lp/wall-a.webp" alt="" /><img src="/duel/lp/wall-a.webp" alt="" /></div>
                    <div className="wdl-row" style={{ animation: 'wdl-right 80s linear infinite', marginTop: 14 }}><img src="/duel/lp/wall-b.webp" alt="" /><img src="/duel/lp/wall-b.webp" alt="" /></div>
                </div>
            </section>

            {/* ── 触れる見本 ── */}
            <section style={{ padding: '80px 18px 96px', background: 'linear-gradient(180deg, #17110A, #0B0907)' }}>
                <Rise style={{ textAlign: 'center', marginBottom: 34 }}>
                    <div style={{ color: GOLD, fontWeight: 900, letterSpacing: 4, fontSize: 13 }}>いま、ここで5枚だけ</div>
                    <h2 className="wdl-h" style={{ fontSize: 'clamp(26px, 4.6vw, 44px)', marginTop: 8 }}>知ってる言葉は、一撃で消える。</h2>
                    <p style={{ ...lead, color: '#D8CBA0' }}>札の英語を読んで、押すだけ。</p>
                </Rise>
                <Rise><Combo /></Rise>
            </section>

            {/* ── どうして覚えられるのか ── */}
            <section style={{ background: PAPER, color: INK, padding: '96px 0 100px' }}>
                <div style={wrap}>
                    <Rise style={{ textAlign: 'center' }}>
                        <div style={{ color: '#9A7A1E', fontWeight: 900, letterSpacing: 4, fontSize: 13 }}>しくみ</div>
                        <h2 className="wdl-h" style={{ fontSize: 'clamp(28px, 5vw, 50px)', marginTop: 8 }}>どうして覚えられるのか。</h2>
                        <p style={{ ...lead, maxWidth: 640, margin: '16px auto 0' }}>単語帳がつづかない理由は、だいたい2つ。<br />もう知っている言葉に時間を奪われ、知らない言葉は1回見て終わる。<br />このゲームは、その2つをひっくり返した。</p>
                    </Rise>

                    <div className="wdl-why">
                        <Rise><img className="wdl-shot" src="/duel/lp/pc-know-0.webp" alt="相手の札に「知ってる・知らない」を答える画面" loading="lazy" /></Rise>
                        <Rise delay={0.1}>
                            <div className="wdl-num">1</div>
                            <h3 className="wdl-h" style={{ fontSize: 28 }}>知っている言葉には、1秒しか使わない。</h3>
                            <p style={lead}>相手が札を出すたびに「知ってる？」と聞かれる。知っていれば押すだけ。札は一撃で消えて、二度と出てこない。<br />残るのは、あなたが知らない言葉だけ。</p>
                        </Rise>
                    </div>

                    <div className="wdl-why rev">
                        <Rise><img className="wdl-shot" src="/duel/lp/pc-board-late.webp" alt="対戦の盤面" loading="lazy" /></Rise>
                        <Rise delay={0.1}>
                            <div className="wdl-num">2</div>
                            <h3 className="wdl-h" style={{ fontSize: 28 }}>知らない言葉は、自分の手札になる。</h3>
                            <p style={lead}>鞄に入る20枚は、知らない言葉だ。出す、殴る、やられる。札は出るたびに英語でしゃべる。<br />1回の対戦で、同じ言葉に何度も会う。眺めるのではなく、使う。</p>
                        </Rise>
                    </div>

                    <div className="wdl-why">
                        <Rise>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                                {['tw020', 'tw316', 'tw739'].map((id, k) => <div key={id} style={{ aspectRatio: '150 / 208', borderRadius: 12, border: `2px solid ${GOLD}`, backgroundImage: `url(${art(id)})`, backgroundSize: 'cover', backgroundPosition: '50% 30%', boxShadow: '0 14px 30px rgba(0,0,0,.35)', transform: `rotate(${(k - 1) * 4}deg) translateY(${k === 1 ? -10 : 0}px)` }} />)}
                            </div>
                        </Rise>
                        <Rise delay={0.1}>
                            <div className="wdl-num">3</div>
                            <h3 className="wdl-h" style={{ fontSize: 28 }}>絵と台詞で、言葉に顔がつく。</h3>
                            <p style={lead}>on behalf of は、「野菜一同を代表して申し上げます。私たちをゆでるのはやめてください」と言うニンジンだ。<br />意味を思い出せなくても、「あの絵のやつ」で出てくる。</p>
                        </Rise>
                    </div>

                    <div className="wdl-why rev">
                        <Rise><img className="wdl-shot" src="/duel/lp/pc-bag-done.webp" alt="10枚で出発点が決まった画面" loading="lazy" /></Rise>
                        <Rise delay={0.1}>
                            <div className="wdl-num">4</div>
                            <h3 className="wdl-h" style={{ fontSize: 28 }}>最初の1分で、あなたの出発点が決まる。</h3>
                            <p style={lead}>はじめに10枚だけ、知ってるか知らないかを答える。それで鞄の中身が決まる。<br />400点の人にも900点の人にも、ちょうど知らない言葉が届く。やさしすぎる札は、絵を見ながら10枚ずつ片づけられる。</p>
                        </Rise>
                    </div>

                    <div className="wdl-why">
                        <Rise><img className="wdl-shot" src="/duel/lp/pc-slash-a.webp" alt="知っている言葉を一撃で倒した画面" loading="lazy" /></Rise>
                        <Rise delay={0.1}>
                            <div className="wdl-num">5</div>
                            <h3 className="wdl-h" style={{ fontSize: 28 }}>覚えたら試験。受かれば、糸が1本ふえる。</h3>
                            <p style={lead}>覚えたと思った札を押すと、その場で4択の最終試験。受かれば糸になり、鞄には次の知らない言葉が入る。落ちたら鞄に残る。<br />ゴールは、あなたの地区の198語。全部が糸になれば物語は結末まで進み、その先に次の地区が待つ。</p>
                        </Rise>
                    </div>

                    <div className="wdl-why rev">
                        <Rise><div style={{ maxWidth: 250, margin: '0 auto' }}><img className="wdl-phone" src="/duel/lp/sp-fray.webp" alt="ほつれ直しの画面" loading="lazy" /></div></Rise>
                        <Rise delay={0.1}>
                            <div className="wdl-num">6</div>
                            <h3 className="wdl-h" style={{ fontSize: 28 }}>忘れたころに、戻ってくる。</h3>
                            <p style={lead}>糸にした言葉は、1日後、4日後、2週間後に「ゆるむ」。意味を当てれば締め直せて、次にゆるむまでの日数がのびる。外すと糸はほどけて鞄に戻る。<br />「覚えたつもり」で終わらせない仕組み。</p>
                        </Rise>
                    </div>
                </div>
            </section>

            {/* ── 集める ── */}
            <section style={{ padding: '96px 0 90px', background: 'linear-gradient(180deg, #0B0907, #17110A 50%, #0B0907)' }}>
                <div style={wrap}>
                    <Rise style={{ textAlign: 'center' }}>
                        <div style={{ color: GOLD, fontWeight: 900, letterSpacing: 4, fontSize: 13 }}>集める</div>
                        <h2 className="wdl-h" style={{ fontSize: 'clamp(26px, 4.6vw, 46px)', marginTop: 8 }}>覚えた言葉が、絵になって残る。</h2>
                        <p style={{ ...lead, color: '#D8CBA0' }}>札の絵が見られるのは、糸にした言葉だけ。</p>
                    </Rise>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 26, marginTop: 44 }}>
                        {[
                            ['sp-zukan', '図鑑', '990枚の枠が、あなたの覚えた言葉で埋まっていく。「あと3枚で、1段そろう」。'],
                            ['sp-home', 'きょうの1枚', '毎日1枚。きょうの札は全員同じ。知っていれば、その場で糸になる。'],
                            ['sp-clear', '地区クリア', '自分の地区を縫い終えたら、次の地区へ。5つの地区で、990本。'],
                        ].map(([img, h, p], k) => (
                            <Rise key={img} delay={k * 0.12}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ maxWidth: 230, margin: '0 auto' }}><img className="wdl-phone" src={`/duel/lp/${img}.webp`} alt={h} loading="lazy" /></div>
                                    <h3 className="wdl-h" style={{ fontSize: 22, marginTop: 16, color: '#FFF6C8' }}>{h}</h3>
                                    <p style={{ fontSize: 15, lineHeight: 1.9, margin: '8px 0 0', color: '#E8D9A8' }}>{p}</p>
                                </div>
                            </Rise>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── 物語 ── */}
            <section style={{ position: 'relative', padding: '110px 0 100px', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/duel/lp/redpen.webp)', backgroundSize: 'cover', backgroundPosition: '50% 50%', opacity: 0.5 }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #0B0907 0%, rgba(11,9,7,.72) 30%, rgba(11,9,7,.86) 70%, #0B0907 100%)' }} />
                <div style={{ ...wrap, position: 'relative' }}>
                    <Rise style={{ textAlign: 'center' }}>
                        <div style={{ color: GOLD, fontWeight: 900, letterSpacing: 4, fontSize: 13 }}>物語 ・ 全14話と、その後</div>
                        <p className="wdl-h" style={{ fontSize: 'clamp(22px, 3.8vw, 38px)', marginTop: 18, lineHeight: 1.9 }}>「まとまりがない。これでは読者に伝わらない。」<br />編集長は、原稿に一本の線を引いた。<br />その瞬間、ひとつの世界が消えた。</p>
                        <p style={{ ...lead, color: '#E8D9A8', maxWidth: 640, margin: '24px auto 0' }}>画風のちがう世界が、ホチキスで留められた街。あなたはそこの新人の運び屋だ。<br />言葉を1つ覚えるたびに、糸が1本ふえる。糸で縫った所は、もう消されない。</p>
                    </Rise>
                    <Rise style={{ marginTop: 48 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
                            <img className="wdl-shot" src="/duel/lp/pc-ep1-c.webp" alt="第1話の場面" loading="lazy" />
                            <img className="wdl-shot" src="/duel/lp/pc-vs.webp" alt="対戦の前、相手が登場する場面" loading="lazy" />
                        </div>
                    </Rise>
                    <Rise style={{ marginTop: 44, textAlign: 'center' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                            {CAST.map((c, k) => <div key={c} style={{ width: 'clamp(70px, 13vw, 104px)', aspectRatio: '3 / 4', borderRadius: 10, border: `2px solid ${GOLD}`, backgroundImage: `url(/duel/story/${c}.webp)`, backgroundSize: 'cover', backgroundPosition: '50% 12%', boxShadow: '0 10px 24px rgba(0,0,0,.6)', transform: `rotate(${((k * 5) % 7) - 3}deg)` }} />)}
                        </div>
                        <p style={{ ...lead, color: '#D8CBA0' }}>相手は毎回ちがう。白黒映画の探偵、プリンターを食べたドラゴン、契約が切れたのに出勤している幽霊。</p>
                    </Rise>
                </div>
            </section>

            {/* ── 友だちと ── */}
            <section style={{ padding: '96px 0 100px', background: 'linear-gradient(180deg, #0B0907, #1A130A 50%, #0B0907)' }}>
                <div style={wrap}>
                    <Rise style={{ textAlign: 'center' }}>
                        <div style={{ color: GOLD, fontWeight: 900, letterSpacing: 4, fontSize: 13 }}>友だちと</div>
                        <h2 className="wdl-h" style={{ fontSize: 'clamp(26px, 4.6vw, 46px)', marginTop: 8 }}>1人でやるより、<br />負けたくない相手がいるほうが覚える。</h2>
                    </Rise>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: 20, marginTop: 44 }}>
                        {[
                            ['1分', 'きょうの10問', 'きょうは全員、同じ10問。解いたら、点と時間が入ったリンクをLINEで送る。相手が同じ10問を解くと、勝ち負けがつく。', '/word-duel/10', 'きょうの10問を解く'],
                            ['10分', 'カードで対戦', '招待リンクを送るだけ。相手は開いた瞬間に対戦が始まる。となりにいるなら、QRを読ませればいい。', PLAY, 'ゲームをはじめる'],
                        ].map(([t, h, p, href, label], k) => (
                            <Rise key={h} delay={k * 0.12}>
                                <div style={{ height: '100%', boxSizing: 'border-box', border: `2px solid ${GOLD}`, borderRadius: 18, padding: '26px 22px', background: 'rgba(246,200,95,.06)', textAlign: 'center' }}>
                                    <div style={{ display: 'inline-block', fontSize: 12, fontWeight: 900, color: '#2A1F08', background: GOLD, borderRadius: 999, padding: '3px 14px', letterSpacing: 2 }}>{t}</div>
                                    <h3 className="wdl-h" style={{ fontSize: 26, marginTop: 10, color: '#FFF6C8' }}>{h}</h3>
                                    <p style={{ fontSize: 15.5, lineHeight: 1.9, margin: '10px 0 0', color: '#E8D9A8' }}>{p}</p>
                                    <div style={{ marginTop: 18 }}><a href={href} className="wdl-cta" style={{ fontSize: 16, padding: '12px 26px' }}>{label}</a></div>
                                </div>
                            </Rise>
                        ))}
                    </div>
                    <Rise style={{ marginTop: 40, textAlign: 'center' }}>
                        <p style={{ ...lead, color: '#D8CBA0', maxWidth: 680, margin: '0 auto' }}>相手も、登録はいらない。名前もメールも聞かない。広告も出ない。<br />学校で配られた端末でも、ブラウザを開けば動く。</p>
                    </Rise>
                </div>
            </section>

            {/* ── 遊び方 ── */}
            <section style={{ background: PAPER, color: INK, padding: '90px 0' }}>
                <div style={wrap}>
                    <Rise style={{ textAlign: 'center' }}>
                        <h2 className="wdl-h" style={{ fontSize: 'clamp(26px, 4.6vw, 44px)' }}>はじめの5分で、ここまで進める。</h2>
                    </Rise>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 26, marginTop: 44 }}>
                        {[
                            ['sp-bag-a', '1分', '10枚に答える', '知ってるか、知らないか。それだけで、あなたの鞄が決まる。'],
                            ['sp-practice-a', '1分', '練習を1回', '光っている所を押すだけ。街の住人が、横からうるさく教えてくれる。'],
                            ['sp-slash-a', '3分', '第1話、最初の依頼', '相手はドラゴン。知っている言葉は一撃。知らない言葉とは、戦いながら仲よくなろう。'],
                        ].map(([img, t, h, p], k) => (
                            <Rise key={img} delay={k * 0.12}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ maxWidth: 230, margin: '0 auto' }}><img className="wdl-phone" src={`/duel/lp/${img}.webp`} alt={h} loading="lazy" /></div>
                                    <div style={{ display: 'inline-block', marginTop: 16, fontSize: 12, fontWeight: 900, color: '#fff', background: '#9A7A1E', borderRadius: 999, padding: '3px 14px', letterSpacing: 2 }}>{t}</div>
                                    <h3 className="wdl-h" style={{ fontSize: 22, marginTop: 8 }}>{h}</h3>
                                    <p style={{ fontSize: 15, lineHeight: 1.9, margin: '8px 0 0' }}>{p}</p>
                                </div>
                            </Rise>
                        ))}
                    </div>

                    <Rise style={{ maxWidth: 720, margin: '80px auto 0' }}>
                        <h2 className="wdl-h" style={{ fontSize: 26, textAlign: 'center', marginBottom: 14 }}>よくある質問</h2>
                        <details><summary>お金はかかりますか。</summary><p>いまは全部無料。登録もいらない。</p></details>
                        <details><summary>TOEIC何点くらい向け？</summary><p>何点でも遊べます。990語は、やさしい言葉から900点台の言葉まで、5つの地区(198語ずつ)に分かれています。最初の10枚であなたの地区が決まり、まずはその198語がゴールです。物語は全員同じで、自分の地区を縫い終えると結末まで行きます。その先は、次の地区へ。5つ全部で990語です。</p></details>
                        <details><summary>友だちと遊べますか。</summary><p>遊べる。きょうの10問は、点をリンクで送って勝ち負けをつける。カードの対戦は、招待リンクを送るだけで始まる。どちらも、相手は登録がいらない。</p></details>
                        <details><summary>学校の端末で使えますか。</summary><p>ブラウザが開けば使える。インストールはいらない。名前もメールも集めない。記録は、その端末の中にだけ残る。</p></details>
                        <details><summary>スマホで遊べますか。</summary><p>遊べる。アプリは不要で、ブラウザで開くだけ。</p></details>
                        <details><summary>記録はどこに保存される？</summary><p>あなたの端末の中にだけ残る。メールも名前も聞かない。そのかわり、端末を変えると記録は引き継げない。</p></details>
                        <details><summary>音は出る？</summary><p>出る。札は出るたびに英語でしゃべる。右上のボタンで消せる。</p></details>
                        <details><summary>覚えた言葉は忘れない？</summary><p>忘れます。なので、糸にした言葉は日をおいて戻ってきます(1日後、4日後、2週間後、1か月半後)。意味を当てれば残り、外せばもう一度、鞄に戻ります。</p></details>
                        <details><summary>これだけでTOEICの点は上がる？</summary><p>このゲームで身につくのは単語だ。リスニングや長文の練習は入っていない。単語で止まっている人には効く。</p></details>
                    </Rise>
                </div>
            </section>

            {/* ── 最後 ── */}
            <section style={{ position: 'relative', padding: '120px 18px 170px', textAlign: 'center', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url(/duel/lp/pc-title.webp)', backgroundSize: 'cover', backgroundPosition: '50% 50%', filter: 'blur(2px)', transform: 'scale(1.05)' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(8,6,10,.62), rgba(8,6,10,.95) 80%)' }} />
                <Rise style={{ position: 'relative' }}>
                    <h2 className="wdl-h" style={{ fontSize: 'clamp(28px, 5.4vw, 54px)' }}>鞄は、まだ空だ。</h2>
                    <p style={{ ...lead, color: '#E8D9A8' }}>最初の10枚は、1分で終わる。</p>
                    <div style={{ marginTop: 30 }}><a href={PLAY} className="wdl-cta">無料ではじめる</a></div>
                    <div style={{ marginTop: 14, fontSize: 13.5, color: '#D8CBA0' }}>登録なし ・ インストールなし</div>
                </Rise>
                <div style={{ position: 'relative', marginTop: 90, fontSize: 12, color: '#8E8260', letterSpacing: 2 }}>WORD DUEL ・ TONIO LAB</div>
            </section>

            <div className="wdl-bar" style={{ transform: bar ? 'none' : 'translateY(110%)', opacity: bar ? 1 : 0 }}>
                <a href={PLAY} className="wdl-cta" style={{ fontSize: 16, padding: '12px 34px' }}>無料ではじめる</a>
            </div>
        </div>
    );
}
