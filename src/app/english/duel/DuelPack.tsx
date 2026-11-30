'use client';

/**
 * カード対戦の「パックを開ける」演出と、札をめくる・斬る演出。DuelGame.tsx の 10連コンボと空の鞄から呼ぶ。
 * 本人(2026-11-30)「ポケモンカードとかシャドバは、カードガチャで儲けてる。俺は金をとる必要はないけど、ガチャ要素がない。派手な演出のアレ。うまく入れられないかな。あと一撃撃破の演出とかを、こういう形式に」
 *   - PackOpen  パックを3つ並べる → 1つ押す → 上が切れて光が出る → 札が10枚、扇に広がる。お金は取らない。中身は、まだ見ていない言葉の10枚
 *   - Reveal    札が1枚めくれるたびに、うしろで光が開く。点数帯が高い札ほど派手(900点台は金と虹)
 *   - Cut       「知ってる」で、札が斜めに2つに斬れて飛ぶ
 * 絵柄は全部ここで描いている(よそのゲームの絵は使わない)。動かすのは位置と濃さだけ(端末を熱くしない)。iwasaki とトニオラボで同じファイルを置く。
 */

import { useEffect, useMemo, useRef, useState } from 'react';

type Lang = 'ja' | 'en';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
/** 点数帯ごとの光の色(500 / 600 / 700 / 800 / 900) */
const TIER = [
    { c: '#E7E5E4', g: 'rgba(231,229,228,0.75)', name: ['', ''] },
    { c: '#6EE7B7', g: 'rgba(52,211,153,0.8)', name: ['', ''] },
    { c: '#93C5FD', g: 'rgba(96,165,250,0.85)', name: ['', ''] },
    { c: '#D8B4FE', g: 'rgba(192,132,252,0.9)', name: ['RARE', 'RARE'] },
    { c: '#FDE68A', g: 'rgba(246,200,95,1)', name: ['LEGEND', 'LEGEND'] },
];
const RAINBOW = 'conic-gradient(from 0deg, #F87171, #FBBF24, #A3E635, #34D399, #38BDF8, #A78BFA, #F472B6, #F87171)';

export const PACK_CSS = `
@keyframes dxp-bob { 0%,100% { transform: translateY(0) rotate(var(--rot, 0deg)); } 50% { transform: translateY(-10px) rotate(var(--rot, 0deg)); } }
@keyframes dxp-sheen { 0% { transform: translateX(-160%) skewX(-18deg); } 55%,100% { transform: translateX(360%) skewX(-18deg); } }
@keyframes dxp-away { 0% { opacity: 1; transform: translate(0,0) scale(1); } 100% { opacity: 0; transform: translate(var(--ax), 30px) scale(.7) rotate(var(--ar)); } }
@keyframes dxp-center { 0% { transform: translate(0,0) scale(1); } 100% { transform: translate(var(--cx, 0px), -4px) scale(1.16); } }
@keyframes dxp-shake { 0%,100% { transform: translate(var(--cx, 0px), -4px) scale(1.16) rotate(0deg); } 20% { transform: translate(calc(var(--cx, 0px) - 6px), -4px) scale(1.18) rotate(-3deg); } 40% { transform: translate(calc(var(--cx, 0px) + 6px), -4px) scale(1.2) rotate(3deg); } 60% { transform: translate(calc(var(--cx, 0px) - 4px), -4px) scale(1.22) rotate(-2deg); } 80% { transform: translate(calc(var(--cx, 0px) + 4px), -4px) scale(1.24) rotate(2deg); } }
@keyframes dxp-tear { 0% { transform: translate(0,0) rotate(0deg); opacity: 1; } 100% { transform: translate(90px,-170px) rotate(48deg); opacity: 0; } }
@keyframes dxp-body-out { 0% { opacity: 1; transform: translate(var(--cx, 0px), -4px) scale(1.24); } 100% { opacity: 0; transform: translate(var(--cx, 0px), 120px) scale(1.1); } }
@keyframes dxp-flash { 0% { opacity: 0; transform: scale(.2); } 18% { opacity: 1; } 100% { opacity: 0; transform: scale(3.4); } }
@keyframes dxp-white { 0% { opacity: 0; } 12% { opacity: .95; } 100% { opacity: 0; } }
@keyframes dxp-rays { 0% { opacity: 0; transform: rotate(0deg) scale(.4); } 20% { opacity: .9; } 100% { opacity: 0; transform: rotate(70deg) scale(1.5); } }
@keyframes dxp-beam { 0% { opacity: 0; transform: scaleY(0); } 25% { opacity: 1; transform: scaleY(1); } 100% { opacity: 0; transform: scaleY(1.2); } }
@keyframes dxp-fan { 0% { opacity: 0; transform: translate(0, 40px) rotate(0deg) scale(.5); } 60% { opacity: 1; } 100% { opacity: 1; transform: translate(var(--tx), var(--ty)) rotate(var(--tr)) scale(1); } }
@keyframes dxp-spark { 0% { opacity: 1; transform: translate(0,0) scale(1); } 100% { opacity: 0; transform: translate(var(--sx), var(--sy)) scale(.2); } }
@keyframes dxp-rise { 0% { opacity: 0; transform: translateY(14px); } 100% { opacity: 1; transform: none; } }
@keyframes dxp-pulse { 0%,100% { opacity: .55; } 50% { opacity: 1; } }
@keyframes dxp-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes dxf-flip { 0% { transform: perspective(900px) rotateY(100deg) scale(.82); opacity: 0; } 45% { opacity: 1; } 70% { transform: perspective(900px) rotateY(-12deg) scale(1.06); } 100% { transform: perspective(900px) rotateY(0deg) scale(1); opacity: 1; } }
@keyframes dxf-ring { 0% { opacity: .95; transform: translate(-50%,-50%) scale(.3); } 100% { opacity: 0; transform: translate(-50%,-50%) scale(1.9); } }
@keyframes dxf-ray { 0% { opacity: 0; transform: translate(-50%,-50%) rotate(0deg) scale(.5); } 25% { opacity: var(--ro, .7); } 100% { opacity: 0; transform: translate(-50%,-50%) rotate(50deg) scale(1.35); } }
@keyframes dxf-halo { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.6); } 30% { opacity: 1; } 100% { opacity: var(--hold, 0); transform: translate(-50%,-50%) scale(1.15); } }
@keyframes dxf-tag { 0% { opacity: 0; transform: translateX(-50%) scale(2.2); } 30% { opacity: 1; transform: translateX(-50%) scale(1); } 80% { opacity: 1; } 100% { opacity: 0; transform: translateX(-50%) translateY(-10px); } }
@keyframes dxc-a { 0% { transform: translate(0,0) rotate(0deg); opacity: 1; } 100% { transform: translate(-70px,-90px) rotate(-16deg); opacity: 0; } }
@keyframes dxc-b { 0% { transform: translate(0,0) rotate(0deg); opacity: 1; } 100% { transform: translate(80px,110px) rotate(14deg); opacity: 0; } }
@keyframes dxc-line { 0% { transform: rotate(-32deg) scaleX(0); opacity: 1; } 45% { transform: rotate(-32deg) scaleX(1); opacity: 1; } 100% { transform: rotate(-32deg) scaleX(1); opacity: 0; } }
@keyframes dxc-word { 0% { opacity: 0; transform: translate(-50%,-50%) scale(2); } 25% { opacity: 1; transform: translate(-50%,-50%) scale(1); } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%,-70%) scale(1); } }
`;

/** パック1つの絵(ここで描く) */
function Pack({ w, back, label, hot, torn }: { w: number; back?: string; label: string; hot: boolean; torn: boolean }) {
    const h = Math.round(w * 1.55), top = Math.round(h * 0.085);
    const foil = 'linear-gradient(160deg, #0B3B2E 0%, #14532D 32%, #0A2A22 58%, #1B4332 100%)';
    const crimp = 'repeating-linear-gradient(90deg, rgba(255,246,200,0.55) 0 2px, rgba(0,0,0,0.25) 2px 5px)';
    const edge = hot ? '#FFE9A6' : '#D4AF37';
    return (
        <div style={{ position: 'relative', width: w, height: h, filter: `drop-shadow(0 18px 26px rgba(0,0,0,0.6)) drop-shadow(0 0 ${hot ? 26 : 10}px ${hot ? 'rgba(246,200,95,0.9)' : 'rgba(246,200,95,0.35)'})` }}>
            {/* 上の、切れる所 */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: top, borderRadius: '8px 8px 0 0', background: `${crimp}, ${foil}`, border: `2px solid ${edge}`, borderBottom: 'none', animation: torn ? 'dxp-tear .55s cubic-bezier(.3,.6,.4,1) forwards' : undefined }} />
            {/* 本体 */}
            <div style={{ position: 'absolute', left: 0, right: 0, top, bottom: 0, borderRadius: '0 0 10px 10px', background: foil, border: `2px solid ${edge}`, borderTop: torn ? `2px dashed ${edge}` : `1px dashed rgba(255,246,200,0.6)`, overflow: 'hidden' }}>
                {hot && <div style={{ position: 'absolute', inset: -40, background: RAINBOW, opacity: 0.32, animation: 'dxp-spin 6s linear infinite' }} />}
                <div style={{ position: 'absolute', left: '50%', top: '31%', width: w * 0.62, height: w * 0.62, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: `2px solid ${edge}`, background: back ? `#0B2A22 center / 175% no-repeat url(${back})` : 'radial-gradient(circle, #F6C85F, #14532D)', boxShadow: 'inset 0 0 18px rgba(0,0,0,0.6), 0 0 16px rgba(246,200,95,0.5)' }} />
                <div style={{ position: 'absolute', left: 0, right: 0, top: '56%', textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: w * 0.135, letterSpacing: 2, lineHeight: 1.05, background: 'linear-gradient(180deg, #FFF6C8, #F6C85F 50%, #B8941E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>WORD<br />DUEL</div>
                <div style={{ position: 'absolute', left: '50%', bottom: '13%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: w * 0.07, fontWeight: 900, letterSpacing: 2, color: '#0B2A22', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', borderRadius: 999, padding: '2px 10px' }}>{label}</div>
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: top * 0.8, background: crimp }} />
                {/* つやの帯 */}
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '34%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)', animation: 'dxp-sheen 2.8s ease-in-out infinite' }} />
            </div>
        </div>
    );
}

/** パックを開ける。count = 入っている枚数、tier = いちばん上の札の点数帯(0〜4)。開けきったら onOpen */
export function PackOpen({ count, tier, back, label, lang, onOpen, sfx, heading }: { count: number; tier: number; back?: string; label: string; lang: Lang; onOpen: () => void; sfx?: (n: string) => void; heading?: [string, string] }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const [phase, setPhase] = useState<'pick' | 'center' | 'tear' | 'fan'>('pick');
    const [sel, setSel] = useState(1);
    const timers = useRef<number[]>([]);
    const done = useRef(false);
    useEffect(() => () => { timers.current.forEach(t => window.clearTimeout(t)); }, []);
    const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
    const finish = () => { if (done.current) return; done.current = true; onOpen(); };
    const narrow = typeof window !== 'undefined' && window.innerWidth < 560;
    const pw = narrow ? Math.min(118, Math.round(window.innerWidth * 0.28)) : 168;
    const gap = narrow ? 8 : 26;
    const hot = tier >= 4;
    const T = TIER[Math.max(0, Math.min(4, tier))];
    const open = (k: number) => {
        if (phase !== 'pick') { if (phase === 'fan') finish(); return; }
        setSel(k); setPhase('center'); sfx?.('draw');
        later(() => { setPhase('tear'); sfx?.('strike'); }, 620);
        later(() => { setPhase('fan'); sfx?.(hot ? 'win' : 'draw'); }, 1250);
        later(finish, 1250 + 1500);
    };
    const sparks = useMemo(() => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.2, d = 120 + (i % 5) * 46; return { x: Math.cos(a) * d, y: Math.sin(a) * d - 40, s: 3 + (i % 4) * 2, t: 0.7 + (i % 4) * 0.18 }; }), []);
    const fanW = narrow ? 50 : 76;
    return (
        <div data-act="pack" data-phase={phase} onClick={() => { if (phase === 'fan') finish(); }} style={{ position: 'absolute', inset: 0, zIndex: 95, overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 38%, #1F3A2E 0%, #0B1410 55%, #050806 100%)', color: '#FFF8E2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', userSelect: 'none' }}>
            <style>{PACK_CSS}</style>
            {phase === 'pick' && (
                <div style={{ textAlign: 'center', marginBottom: 26, padding: '0 16px', animation: 'dxp-rise .5s ease both' }}>
                    <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 6, color: '#F6C85F' }}>{J(`${count}枚入り`, `${count} CARDS`)}</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(24px, 5.6vw, 40px)', marginTop: 4, color: '#FFF6C8', textShadow: '0 0 24px rgba(246,200,95,0.6)' }}>{heading ? heading[lang === 'ja' ? 0 : 1] : J('パックを1つ選ぼう', 'Pick a pack')}</div>
                </div>
            )}
            <div style={{ position: 'relative', display: 'flex', gap, alignItems: 'center', justifyContent: 'center', height: Math.round(pw * 1.55) + 40 }}>
                {[0, 1, 2].map(k => {
                    const mine = k === sel, picked = phase !== 'pick';
                    const cx = (1 - k) * (pw + gap);
                    const anim = !picked ? `dxp-bob ${2.6 + k * 0.35}s ease-in-out ${k * -0.6}s infinite`
                        : !mine ? 'dxp-away .45s ease-in forwards'
                            : phase === 'center' ? 'dxp-center .5s cubic-bezier(.2,.9,.3,1.2) forwards'
                                : phase === 'tear' ? 'dxp-shake .6s ease-in-out forwards'
                                    : 'dxp-body-out .5s ease-in forwards';
                    return (
                        <div key={k} data-pack={k} onClick={e => { e.stopPropagation(); open(k); }} style={{ cursor: picked ? 'default' : 'pointer', ['--rot' as string]: `${(k - 1) * 5}deg`, ['--cx' as string]: `${cx}px`, ['--ax' as string]: `${(k - 1) * 160 || -160}px`, ['--ar' as string]: `${(k - 1) * 20}deg`, animation: anim, zIndex: mine && picked ? 3 : 1 } as React.CSSProperties}>
                            <Pack w={pw} back={back} label={label} hot={hot} torn={mine && (phase === 'tear' || phase === 'fan')} />
                        </div>
                    );
                })}
                {/* 切れた瞬間の光 */}
                {(phase === 'tear' || phase === 'fan') && (
                    <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, pointerEvents: 'none', zIndex: 4 }}>
                        <div style={{ position: 'absolute', left: -9, bottom: 0, width: 18, height: '70vh', transformOrigin: '50% 100%', background: `linear-gradient(0deg, #fff, ${T.g} 40%, transparent)`, filter: 'blur(3px)', animation: 'dxp-beam .9s ease-out forwards' }} />
                        <div style={{ position: 'absolute', left: -170, top: -170, width: 340, height: 340, borderRadius: '50%', background: `radial-gradient(circle, #fff 0%, ${T.g} 30%, transparent 68%)`, animation: 'dxp-flash .9s ease-out forwards' }} />
                        <div style={{ position: 'absolute', left: -320, top: -320, width: 640, height: 640, borderRadius: '50%', background: hot ? RAINBOW : `repeating-conic-gradient(${T.g} 0deg 4deg, transparent 4deg 14deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 66%)', maskImage: 'radial-gradient(circle, #000 0%, transparent 66%)', animation: 'dxp-rays 1.5s ease-out forwards' }} />
                        {sparks.map((s, i) => <span key={i} style={{ position: 'absolute', left: -s.s / 2, top: -s.s / 2, width: s.s, height: s.s, borderRadius: '50%', background: hot && i % 2 ? ['#F87171', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA'][i % 5] : '#FFF6C8', boxShadow: `0 0 8px 2px ${T.g}`, ['--sx' as string]: `${s.x}px`, ['--sy' as string]: `${s.y}px`, animation: `dxp-spark ${s.t}s ease-out forwards` } as React.CSSProperties} />)}
                    </div>
                )}
                {/* 札が扇に広がる */}
                {phase === 'fan' && (
                    <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, zIndex: 5 }}>
                        {Array.from({ length: count }).map((_, i) => {
                            const m = (count - 1) / 2, d = i - m, last = i === count - 1;
                            const spread = narrow ? Math.min(30, (window.innerWidth - 80) / count) : 52;
                            return (
                                <div key={i} style={{ position: 'absolute', left: -fanW / 2, top: -fanW * 0.7, width: fanW, height: Math.round(fanW * 1.39), borderRadius: 6, border: `2px solid ${last ? T.c : '#D4AF37'}`, background: back ? `#0B2A22 center / cover no-repeat url(${back})` : 'linear-gradient(160deg, #14532D, #0B2A22)', boxShadow: last ? `0 0 22px 6px ${T.g}` : '0 8px 16px rgba(0,0,0,0.6)', opacity: 0,
                                    ['--tx' as string]: `${d * spread}px`, ['--ty' as string]: `${Math.abs(d) * Math.abs(d) * 2.2 - 30}px`, ['--tr' as string]: `${d * 5}deg`, animation: `dxp-fan .55s cubic-bezier(.2,.9,.3,1.15) ${i * 0.06}s forwards` } as React.CSSProperties} />
                            );
                        })}
                    </div>
                )}
            </div>
            {(phase === 'tear' || phase === 'fan') && <div style={{ position: 'absolute', inset: 0, background: '#fff', pointerEvents: 'none', animation: 'dxp-white .7s ease-out forwards' }} />}
            <div style={{ height: 54, marginTop: 22, textAlign: 'center', fontSize: 14, fontWeight: 800, letterSpacing: 2, color: '#D8CBA0' }}>
                {phase === 'pick' && <span style={{ animation: 'dxp-pulse 1.6s ease-in-out infinite' }}>{J('押して、開ける', 'Tap to open')}</span>}
                {phase === 'fan' && T.name[0] && <div style={{ fontFamily: serif, fontWeight: 900, fontSize: narrow ? 19 : 26, letterSpacing: narrow ? 2 : 6, whiteSpace: 'nowrap', color: T.c, textShadow: `0 0 20px ${T.g}`, animation: 'dxp-rise .5s ease .5s both' }}>{J(`${T.name[0]} が1枚、入っている`, `ONE ${T.name[1]} INSIDE`)}</div>}
            </div>
        </div>
    );
}

/** 札が1枚めくれるたびに、うしろで開く光。札の箱(position: relative)の中に置く */
export function Reveal({ tier, w, h }: { tier: number; w: number; h: number }) {
    const t = Math.max(0, Math.min(4, tier)), T = TIER[t];
    const size = Math.round(Math.max(w, h) * (1.5 + t * 0.22));
    const base: React.CSSProperties = { position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none', borderRadius: '50%' };
    return (
        <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none' }}>
            <style>{PACK_CSS}</style>
            {/* 光の輪 */}
            <div style={{ ...base, width: size, height: size, border: `${3 + t}px solid ${T.c}`, boxShadow: `0 0 ${14 + t * 8}px ${T.g}`, animation: 'dxf-ring .7s ease-out forwards' }} />
            {/* 光の筋(700点台から) */}
            {t >= 2 && <div style={{ ...base, width: size * 1.5, height: size * 1.5, ['--ro' as string]: 0.35 + t * 0.14, background: t >= 4 ? RAINBOW : `repeating-conic-gradient(${T.g} 0deg 5deg, transparent 5deg 16deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 12%, transparent 66%)', maskImage: 'radial-gradient(circle, #000 12%, transparent 66%)', opacity: 0, animation: `dxf-ray ${1 + t * 0.25}s ease-out forwards` } as React.CSSProperties} />}
            {/* 残る光(800点台から。札のうしろで光りつづける) */}
            <div style={{ ...base, width: size * 0.95, height: size * 0.95, ['--hold' as string]: t >= 3 ? 0.6 : 0, background: `radial-gradient(circle, ${T.g} 0%, transparent 66%)`, opacity: 0, animation: 'dxf-halo .9s ease-out forwards' } as React.CSSProperties} />
            {T.name[0] && <div style={{ position: 'absolute', left: '50%', top: -30, whiteSpace: 'nowrap', fontFamily: serif, fontWeight: 900, fontSize: 20, letterSpacing: 8, color: T.c, textShadow: `0 0 16px ${T.g}, 0 2px 0 rgba(0,0,0,0.6)`, opacity: 0, animation: 'dxf-tag 1.6s ease-out .15s forwards' }}>{T.name[0]}</div>}
        </div>
    );
}

/** 「知ってる」で、札が斜めに2つに斬れて飛ぶ。on のあいだ、子(札)を2つに分けて見せる */
export function Cut({ on, children, label }: { on: boolean; children: React.ReactNode; label?: string }) {
    if (!on) return <>{children}</>;
    const half = (clip: string, anim: string): React.CSSProperties => ({ position: 'absolute', inset: 0, clipPath: clip, WebkitClipPath: clip, animation: `${anim} .55s cubic-bezier(.4,0,.8,.6) .12s forwards` });
    return (
        <>
            <style>{PACK_CSS}</style>
            <div style={half('polygon(0 0, 100% 0, 100% 28%, 0 72%)', 'dxc-a')}>{children}</div>
            <div style={half('polygon(0 72%, 100% 28%, 100% 100%, 0 100%)', 'dxc-b')}>{children}</div>
            <div style={{ position: 'absolute', left: '-35%', top: '50%', width: '170%', height: 5, marginTop: -2, transformOrigin: '50% 50%', background: 'linear-gradient(90deg, transparent, #FFF6C8 20%, #fff 50%, #FFF6C8 80%, transparent)', boxShadow: '0 0 22px 7px rgba(246,200,95,0.95)', animation: 'dxc-line .5s cubic-bezier(.3,0,.1,1) forwards', pointerEvents: 'none' }} />
            {label && <div style={{ position: 'absolute', left: '50%', top: '46%', whiteSpace: 'nowrap', fontFamily: serif, fontWeight: 900, fontSize: 54, lineHeight: 1, color: '#FFF6C8', textShadow: '0 4px 0 #5B0F1F, 0 0 30px rgba(246,200,95,0.95)', animation: 'dxc-word .7s ease-out forwards', pointerEvents: 'none' }}>{label}</div>}
        </>
    );
}
