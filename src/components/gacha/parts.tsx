'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * ガチャの部品: 卵・星・図鑑に入る帯・紙ふぶき・光の筋
 * 絵柄は全部ここで描く(よそのゲームの絵は使わない)。モンスターの絵だけ図鑑の art を使う
 */
import { useEffect, useMemo, useState } from 'react';
import { STAR_MAX, type Pull, type Tier } from '../../lib/gacha';
import { CREAM, GLOW, GOLD, RAINBOW, SHELL, serif } from './css';

/** ひびの線(卵の座標 100 x 128) */
const CRACKS = [
    'M50 6 L44 22 L53 34 L46 48',
    'M18 52 L30 58 L26 70 L38 76',
    'M84 46 L72 56 L78 66 L66 74',
    'M30 98 L42 90 L50 100 L60 90 L72 98',
    'M46 48 L54 60 L48 70',
];

/** 絵(scripts/gacha-art-generate.mjs で作った。卵は6色とも同じ形) */
export const ART = { egg: (t: Tier) => `/gacha/egg-${t}.webp`, altar: '/gacha/altar.webp', sky: '/gacha/sky.webp', card: '/gacha/card.webp', stone: '/gacha/stone.webp', plate: '/gacha/plate.webp' };
/** 先に読んでおく(昇格の瞬間に絵が遅れないように) */
export function preloadArt() {
    if (typeof window === 'undefined') return;
    [1, 2, 3, 4, 5, 6].map(t => ART.egg(t as Tier)).concat([ART.altar, ART.sky, ART.card, ART.stone, ART.plate]).forEach(src => { const i = new Image(); i.src = src; });
}

/** 卵。幅 size、高さ size x 1.28(絵の比率と同じ)。ひびは絵の上に線で描く */
export function Egg({ tier, cracks = 0, size, shake = 0, strong = false, dim = false }: { tier: Tier; cracks?: number; size: number; shake?: number; strong?: boolean; dim?: boolean }) {
    return (
        <div key={shake} style={{ width: size, height: size * 1.28, position: 'relative', transformOrigin: '50% 92%', animation: shake ? `${strong ? 'gc-wob-big' : 'gc-wob'} .62s ease-in-out` : undefined }}>
            {!dim && <div style={{ position: 'absolute', left: '50%', top: '50%', width: size * 1.5, height: size * 1.7, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: `radial-gradient(ellipse, ${GLOW[tier]} 0%, transparent 62%)`, opacity: tier >= 5 ? 1 : .75, transition: 'background .25s' }} />}
            { }
            <img key={tier} src={ART.egg(tier)} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: dim ? 'saturate(.5) brightness(.55)' : `drop-shadow(0 0 ${tier >= 5 ? 22 : 12}px ${GLOW[tier]})`, animation: tier === 6 && !dim ? 'gc-hue 4s linear infinite' : 'gc-egg-in .25s ease-out both' }} />
            <svg viewBox="0 0 100 128" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
                {CRACKS.slice(0, cracks).map((p, i) => (
                    <g key={i}>
                        <path d={p} pathLength={1} fill="none" stroke={tier === 6 ? '#fff' : SHELL[tier][0]} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 4px ${GLOW[tier]}) drop-shadow(0 0 10px ${GLOW[tier]})`, strokeDasharray: 1, animation: 'gc-crack .28s ease-out both' }} />
                        <path d={p} pathLength={1} fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 1, animation: 'gc-crack .28s ease-out both' }} />
                    </g>
                ))}
            </svg>
        </div>
    );
}

/** 祭壇。幅 w。卵はこの絵の上の皿(上から 30% のあたり)に立つ */
export function Altar({ w, glow }: { w: number; glow: string }) {
    return (
        <div style={{ width: w, height: w / 2, position: 'relative' }}>
            <div style={{ position: 'absolute', left: '8%', right: '8%', top: '4%', height: '50%', borderRadius: '50%', background: `radial-gradient(ellipse, ${glow} 0%, transparent 70%)`, filter: 'blur(6px)', transition: 'background .3s' }} />
            { }
            <img src={ART.altar} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 14px 18px rgba(0,0,0,.6))' }} />
        </div>
    );
}
/** 夜の祭壇の背景(暗く沈めて、上に段の色を重ねる) */
export function Sky({ dark = .45 }: { dark?: number }) {
    return <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(rgba(8,6,16,${dark}), rgba(8,6,16,${dark + .15})), center / cover no-repeat url(${ART.sky})` }} />;
}

/** 星(絵文字ではなく形で描く) */
export function Star({ on, size = 14, fresh = false, delay = 0 }: { on: boolean; size?: number; fresh?: boolean; delay?: number }) {
    return (
        <svg viewBox="0 0 24 24" width={size} height={size} style={{ display: 'block', animation: fresh ? `gc-star .6s cubic-bezier(.3,1.6,.5,1) ${delay}s both` : undefined, filter: on ? `drop-shadow(0 0 ${size / 3}px rgba(246,200,95,.9))` : undefined }}>
            <path d="M12 1.8l3.05 6.6 7.2.8-5.37 4.9 1.5 7.1L12 17.6l-6.38 3.6 1.5-7.1L1.75 9.2l7.2-.8z" fill={on ? GOLD : 'rgba(255,255,255,.14)'} stroke={on ? '#FFF6C8' : 'rgba(255,255,255,.25)'} strokeWidth={1} />
        </svg>
    );
}
export function Stars({ n, size = 14, freshAt = 0 }: { n: number; size?: number; freshAt?: number }) {
    return <div style={{ display: 'flex', gap: size * .18, justifyContent: 'center' }}>{Array.from({ length: STAR_MAX }, (_, i) => <Star key={i} on={i < n} size={size} fresh={freshAt === i + 1} delay={.35} />)}</div>;
}

/** 光の筋(段の色。虹は回る) */
export function Rays({ tier, size, turn = false, hold = .85 }: { tier: Tier; size: number; turn?: boolean; hold?: number }) {
    const bg = tier === 6 ? RAINBOW : `repeating-conic-gradient(from 0deg, ${GLOW[tier]} 0deg 5deg, transparent 5deg 15deg)`;
    return (
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: size, height: size, borderRadius: '50%', background: bg, WebkitMaskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,.6) 30%, transparent 68%)', maskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,.6) 30%, transparent 68%)', ['--rh' as string]: hold, animation: turn ? 'gc-rays-turn 9s linear infinite' : 'gc-rays 1.1s ease-out both', pointerEvents: 'none' } as React.CSSProperties} />
    );
}

/** 紙ふぶき(金以上) */
export function Confetti({ n = 46, rainbow = false }: { n?: number; rainbow?: boolean }) {
    const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({
        x: (i * 37) % 100, cx: `${((i * 53) % 60) - 30}vw`, cr: `${((i * 97) % 720) - 360}deg`, d: 1.8 + ((i * 13) % 14) / 10, del: ((i * 7) % 20) / 20,
        c: rainbow ? ['#ff3b3b', '#ffcc33', '#2fd45a', '#3b9dff', '#a970ff', '#ff5ad1'][i % 6] : ['#FFF6C8', '#F6C85F', '#FFCC33', '#FFFFFF'][i % 4], w: 5 + (i % 4) * 2,
    })), [n, rainbow]);
    return (
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
            {bits.map((b, i) => <span key={i} style={{ position: 'absolute', left: `${b.x}%`, top: 0, width: b.w, height: b.w * 1.6, background: b.c, borderRadius: 1, ['--cx' as string]: b.cx, ['--cr' as string]: b.cr, animation: `gc-confetti ${b.d}s linear ${b.del}s both` } as React.CSSProperties} />)}
        </div>
    );
}

/** 図鑑に入る瞬間。黒い影の枠に色が入り、番号と数が上がる */
export function DexEntry({ news, count, total, label }: { news: Pull[]; count: number; total: number; label: string }) {
    const [k, setK] = useState(0);
    const from = count - news.length;
    useEffect(() => {
        const ids = news.map((_, i) => window.setTimeout(() => setK(i + 1), 350 + i * 260));
        return () => ids.forEach(clearTimeout);
    }, [news]);
    const shown = from + k;
    return (
        <div data-dex style={{ margin: '0 auto', width: 'min(92vw, 380px)', padding: '10px 12px 12px', borderRadius: 16, background: 'linear-gradient(180deg, rgba(40,30,8,.96), rgba(16,12,4,.98))', border: `1.5px solid ${GOLD}`, boxShadow: '0 0 30px rgba(246,200,95,.45)', animation: 'gc-rise .4s ease-out both' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16, letterSpacing: 3, color: CREAM }}>{label}</div>
                <div style={{ fontWeight: 900, fontSize: 13, color: GOLD, fontVariantNumeric: 'tabular-nums' }}>{shown} <span style={{ color: 'rgba(255,246,200,.5)', fontSize: 11 }}>/ {total}</span></div>
            </div>
            <div style={{ height: 5, borderRadius: 9, background: 'rgba(255,255,255,.1)', margin: '6px 0 9px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(shown / total) * 100}%`, background: `linear-gradient(90deg, ${GOLD}, #FFF6C8)`, transition: 'width .3s ease-out' }} />
            </div>
            <div style={{ display: 'flex', gap: 7, justifyContent: 'center', flexWrap: 'wrap' }}>
                {news.map((p, i) => {
                    const lit = i < k;
                    return (
                        <div key={p.mon.id + i} style={{ width: 54, textAlign: 'center' }}>
                            <div style={{ width: 54, height: 54, borderRadius: 10, background: 'rgba(255,246,200,.07)', border: '1px solid rgba(246,200,95,.35)', position: 'relative', animation: lit ? 'gc-slot-fill .7s ease-out both' : undefined }}>
                                <img src={p.mon.img} alt="" style={{ position: 'absolute', inset: '7%', width: '86%', height: '86%', objectFit: 'contain', filter: lit ? 'none' : 'brightness(0) opacity(.5)', transition: 'filter .35s' }} />
                            </div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: lit ? CREAM : 'rgba(255,246,200,.35)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>No.{String(p.mon.no).padStart(3, '0')}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
