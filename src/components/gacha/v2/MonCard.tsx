'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * 1体の札。2026-12-11 本人「カードとかしょぼすぎ」: 前の版は、角丸の箱に絵と名前を置いただけだった。
 *
 *   枠:   珍しさごとの金細工の絵(6種。ノーマル=古い青銅 / レア=銀と青 / 激レア=白金と紫 / 相棒=金 / 伝説=紅と金 / 幻=虹の白金)
 *   窓:   その子の土地の夜の絵を敷き、属性の色の光を重ね、その上に本人の絵。伝説と幻は窓いっぱいに絵
 *   名:   明朝の金文字。inscribe を渡すと、1文字ずつ札に書かれていく(物語: 札に書いた名は残る)
 *   箔:   激レアから上は、かたむけると虹の反射が流れる。指やマウスでさわると札がその向きに倒れる(tilt)
 *   裏:   紺の漆に金の格子。真ん中の石が、光の段の色で灯る
 *
 * 大きさは幅 w だけで決まる(高さは 1.5 倍)。中の字は w に合わせて伸び縮みする
 */
import { useCallback, useRef } from 'react';
import { STAR_MAX, type Mon, type Rarity, type Tier } from '../../../lib/gacha';
import { ART } from '../parts';
import { FOIL, GOLD, RARE_INK, frameSrc, frameWin, serif, tierCss } from './look';
import { TYPES, cardBg, flavor, landName, typeLabel } from './story';
import { WORDS } from '../words';

export function Star2({ on, size, fresh = false, delay = 0 }: { on: boolean; size: number; fresh?: boolean; delay?: number }) {
    return (
        <svg viewBox="0 0 24 24" width={size} height={size} style={{ display: 'block', flex: 'none', animation: fresh ? `g2-star .55s cubic-bezier(.3,1.6,.5,1) ${delay}s both` : undefined, filter: on ? `drop-shadow(0 0 ${size / 3}px rgba(246,200,95,.95))` : undefined }}>
            <defs><linearGradient id="g2s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFBE0" /><stop offset=".55" stopColor="#F6C85F" /><stop offset="1" stopColor="#B8801A" /></linearGradient></defs>
            <path d="M12 1.6l3.1 6.7 7.3.8-5.45 4.95 1.52 7.2L12 17.6l-6.47 3.65 1.52-7.2L1.6 9.1l7.3-.8z" fill={on ? 'url(#g2s)' : 'rgba(255,255,255,.12)'} stroke={on ? '#FFF6C8' : 'rgba(255,255,255,.22)'} strokeWidth={.9} strokeLinejoin="round" />
        </svg>
    );
}
export function Stars2({ n, size, pop = 0, popFrom = 0 }: { n: number; size: number; /** この秒から、1つずつ順に出す */ pop?: number; /** この番号(1〜)から上を新しく出す */ popFrom?: number }) {
    return <div style={{ display: 'flex', gap: size * .14, justifyContent: 'center' }}>{Array.from({ length: STAR_MAX }, (_, i) => <Star2 key={i} on={i < n} size={size} fresh={pop > 0 && i < n && i + 1 >= (popFrom || 1)} delay={pop + (i + 1 - (popFrom || 1)) * .11} />)}</div>;
}

export type CardMon = Mon & { land?: number };

export function MonCard({ mon, w, stars = 0, isNew = false, tilt = false, inscribe = 0, starPop = 0, up = false, onInk }: {
    mon: CardMon; w: number; stars?: number; isNew?: boolean;
    /** さわると倒れる(大きく見せるときだけ) */
    tilt?: boolean;
    /** 0 より大きいと、この秒から名を1文字ずつ書く */
    inscribe?: number;
    /** 0 より大きいと、この秒から星を1つずつ出す */
    starPop?: number;
    /** 呼んだ祭壇の土地の子 */
    up?: boolean;
    /** 1文字書くたびに呼ぶ(音) */
    onInk?: (i: number, n: number) => void;
}) {
    const R: Rarity = mon.rarity, h = w * 1.5, u = w / 100;
    const win = frameWin(R), ty = TYPES[mon.type] || { ja: '', color: '#F6C85F' }, tyLabel = typeLabel(mon.type), tyLen = [...tyLabel].length;
    const full = R === 'legend' || R === 'myth';
    const mini = w < 130;
    void up;
    const foil = FOIL[R];
    const ref = useRef<HTMLDivElement>(null);
    const [c1, c2] = RARE_INK[R];
    const name = mon.name, nlen = [...name].length;
    const nameSize = (mini ? (nlen >= 7 ? 9.6 : nlen === 6 ? 11 : 12.5) : (nlen >= 7 ? 8.6 : nlen === 6 ? 9.8 : 11)) * u;

    const move = useCallback((e: React.PointerEvent) => {
        const el = ref.current; if (!el) return;
        const r = el.getBoundingClientRect(), px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        el.classList.add('live'); el.classList.remove('idle');
        el.style.setProperty('--ry', `${(px - .5) * 34}deg`); el.style.setProperty('--rx', `${(.5 - py) * 26}deg`);
        el.style.setProperty('--mx', String(px * 100)); el.style.setProperty('--my', String(py * 100));
    }, []);
    const leave = useCallback(() => {
        const el = ref.current; if (!el) return;
        el.classList.remove('live'); el.classList.add('idle');
        el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg');
    }, []);

    // 窓(枠の内側)。枠の下に少しもぐらせる
    const inset = { left: `${(win.l - .012) * 100}%`, right: `${(win.r - .012) * 100}%`, top: `${(win.t - .012) * 100}%`, bottom: `${(win.b - .012) * 100}%` };
    const artH = full ? 100 : mini ? 70 : 56;

    return (
        <div ref={ref} data-mon-card={mon.id} data-rarity={R} className={`g2-card${foil ? ' idle' : ''}`} onPointerMove={tilt ? move : undefined} onPointerLeave={tilt ? leave : undefined} onPointerUp={tilt ? e => { if (e.pointerType !== 'mouse') leave(); } : undefined}
            style={{ width: w, height: h, perspective: w * 5.5, touchAction: tilt ? 'none' : undefined }}>
            <div className="g2-card-body">
                {/* 窓の中 */}
                <div style={{ position: 'absolute', ...inset, borderRadius: 3.5 * u, overflow: 'hidden', background: '#0C0A18' }}>
                    {/* 土地の夜の絵 + 属性の光 */}
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: `${artH}%`, background: `center ${full ? '40%' : '30%'} / cover no-repeat url(${cardBg(mon.land)})`, filter: 'saturate(1.15)' }} />
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: `${artH}%`, background: `radial-gradient(ellipse at 50% 58%, ${ty.color}CC 0%, ${ty.color}55 34%, rgba(10,8,22,.15) 70%), linear-gradient(180deg, rgba(8,6,18,.35), rgba(8,6,18,0) 30%)`, mixBlendMode: 'screen' }} />
                    <div style={{ position: 'absolute', left: '50%', top: `${artH * .55}%`, width: '190%', aspectRatio: '1', transform: 'translate(-50%,-50%)', background: `repeating-conic-gradient(from 0deg, rgba(255,255,255,.16) 0deg 4deg, transparent 4deg 14deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,.5) 28%, transparent 62%)', maskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,.5) 28%, transparent 62%)', animation: R === 'common' ? undefined : 'g2-turn 26s linear infinite' }} />
                    {/* 足もとの影と、本人 */}
                    <div style={{ position: 'absolute', left: '22%', right: '22%', top: `${artH * (full ? .7 : .86)}%`, height: 5 * u, borderRadius: '50%', background: 'rgba(0,0,0,.55)', filter: `blur(${2.4 * u}px)` }} />
                    <img src={mon.img} alt="" draggable={false} style={{ position: 'absolute', left: '3%', width: '94%', top: full ? '5%' : '2%', height: `${full ? 68 : artH - 3}%`, objectFit: 'contain', objectPosition: '50% 100%', filter: `drop-shadow(0 ${1.5 * u}px ${2 * u}px rgba(0,0,0,.7)) drop-shadow(0 0 ${5 * u}px ${ty.color}88)`, transform: 'translate(calc((var(--mx) - 50) * -.05%), calc((var(--my) - 50) * -.05%)) translateZ(0)' }} />
                    {/* 下の札名の板 */}
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${100 - artH + (full ? 44 : 9)}%`, background: full ? 'linear-gradient(180deg, rgba(8,6,18,0) 0%, rgba(8,6,18,.82) 38%, rgba(8,6,18,.96) 100%)' : `linear-gradient(180deg, rgba(8,6,18,0) 0%, rgba(12,10,26,.97) 20%, #0B0916 100%)` }} />
                    {!full && <div style={{ position: 'absolute', left: '6%', right: '6%', top: `${artH + 1.2}%`, height: Math.max(1, .5 * u), background: `linear-gradient(90deg, transparent, ${c2}, ${c1}, ${c2}, transparent)`, opacity: .9 }} />}
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${full ? 43 : 100 - artH - 2}%`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: mini ? 'center' : 'flex-start', padding: `${(mini ? 0 : 2.2) * u}px ${3.4 * u}px ${(mini ? 1.5 : 4) * u}px`, gap: (mini ? 1.4 : 1.8) * u }}>
                        <div data-card-name style={{ fontFamily: serif, fontWeight: 900, fontSize: nameSize, lineHeight: 1.15, letterSpacing: '.06em', whiteSpace: 'nowrap', color: '#FFF8E2', textShadow: `0 0 ${2.4 * u}px ${c2}, 0 ${.5 * u}px 0 rgba(0,0,0,.9)` }}>
                            {inscribe > 0
                                ? [...name].map((ch, i) => <span key={i} onAnimationStart={() => onInk?.(i, nlen)} style={{ display: 'inline-block', animation: `g2-letter .42s cubic-bezier(.2,1.2,.4,1) ${inscribe + i * .11}s both` }}>{ch}</span>)
                                : name}
                        </div>
                        <Stars2 n={stars} size={(mini ? 9.5 : 7.2) * u} pop={starPop} />
                        {!mini && (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 2 * u, fontSize: 4.3 * u, fontWeight: 800, letterSpacing: '.12em', whiteSpace: 'nowrap' }}>
                                    <span style={{ padding: `${.3 * u}px ${2.4 * u}px`, borderRadius: 99, color: '#14100A', background: R === 'myth' ? 'linear-gradient(90deg,#ff9a9a,#ffe08a,#9af0b0,#9ac8ff,#d2a8ff)' : `linear-gradient(180deg, ${c1}, ${c2})` }}>{WORDS.rarity[R]}</span>
                                    {landName(mon.land) && <span style={{ color: 'rgba(255,246,200,.72)' }}>{landName(mon.land)}</span>}
                                </div>
                                <div style={{ fontSize: 3.9 * u, lineHeight: 1.45, color: 'rgba(255,246,200,.78)', textAlign: 'center', fontFamily: serif, display: '-webkit-box', WebkitLineClamp: 2, flex: 'none', WebkitBoxOrient: 'vertical', overflow: 'hidden', padding: `0 ${1 * u}px` }}>{flavor(mon.id)}</div>
                            </>
                        )}
                    </div>
                    {/* 属性の石と番号 */}
                    <div style={{ position: 'absolute', left: 2.4 * u, top: 2.4 * u, width: (mini ? 15 : 12) * u, height: (mini ? 15 : 12) * u, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontWeight: 900, fontSize: (mini ? 8.4 : 6.6) * u * (tyLen > 1 ? Math.min(1, 2.2 / tyLen) : 1), color: '#fff', background: `radial-gradient(circle at 35% 28%, #fff 0%, ${ty.color} 38%, rgba(0,0,0,.55) 100%)`, border: `${Math.max(1, .5 * u)}px solid rgba(255,246,200,.85)`, boxShadow: `0 0 ${3 * u}px ${ty.color}, inset 0 0 ${2 * u}px rgba(0,0,0,.4)`, textShadow: '0 1px 2px rgba(0,0,0,.8)' }}>{tyLabel}</div>
                    {!mini && <div style={{ position: 'absolute', right: 3 * u, top: 3.2 * u, fontSize: 4.2 * u, fontWeight: 800, color: 'rgba(255,246,200,.85)', letterSpacing: '.08em', fontVariantNumeric: 'tabular-nums', textShadow: '0 1px 3px #000' }}>No.{String(mon.no).padStart(3, '0')}</div>}
                    {/* 箔と照り */}
                    {foil > 0 && <div className="g2-foil" style={{ inset: 0, opacity: foil }} />}
                    {foil >= .5 && <div className="g2-foil2" style={{ inset: 0 }} />}
                    <div className="g2-glare" style={{ inset: 0, opacity: tilt ? .9 : .5 }} />
                </div>
                {/* 枠 */}
                <img src={frameSrc(R)} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: `drop-shadow(0 ${2.5 * u}px ${4 * u}px rgba(0,0,0,.65))`, pointerEvents: 'none' }} />
                {foil >= .5 && <div className="g2-foil" style={{ inset: 0, opacity: foil * .55, WebkitMaskImage: `url(${frameSrc(R)})`, maskImage: `url(${frameSrc(R)})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }} />}
                {isNew && <div style={{ position: 'absolute', left: -1.5 * u, top: 7 * u, padding: `${.6 * u}px ${3.4 * u}px`, borderRadius: 1.4 * u, background: 'linear-gradient(180deg, #FFFBE0, #F6C85F 60%, #D99A14)', color: '#3A2604', fontWeight: 900, fontSize: (mini ? 8 : 5.6) * u, letterSpacing: '.14em', boxShadow: `0 0 ${4 * u}px rgba(246,200,95,.95), 0 ${1 * u}px ${2 * u}px rgba(0,0,0,.5)`, animation: 'g2-stamp .45s cubic-bezier(.3,1.5,.5,1) .25s both', zIndex: 3 }}>NEW</div>}
            </div>
        </div>
    );
}

/** 札の裏。真ん中の石が段の色で灯る */
export function CardBack({ w, tier, hot = false, label }: { w: number; tier: Tier | 0; hot?: boolean; label?: string }) {
    const u = w / 100, col = tier ? tierCss(tier as Tier) : 'rgba(40,36,60,1)';
    return (
        <div style={{ width: w, height: w * 1.5, position: 'relative', borderRadius: 6 * u, overflow: 'hidden', background: `#140F24 center / 100% 100% no-repeat url(${ART.card})`, boxShadow: `0 ${2.5 * u}px ${5 * u}px rgba(0,0,0,.7), 0 0 ${(hot ? 14 : 7) * u}px ${tier ? tierCss(tier as Tier, hot ? .95 : .6) : 'transparent'}`, border: `${Math.max(1, .8 * u)}px solid ${tier >= 2 ? col : 'rgba(246,200,95,.55)'}`, transition: 'box-shadow .25s, border-color .25s' }}>
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 27 * u, height: 27 * u, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: tier === 6 ? 'conic-gradient(from 0deg, #ff3b3b, #ffcc33, #2fd45a, #3b9dff, #a970ff, #ff5ad1, #ff3b3b)' : `radial-gradient(circle at 36% 30%, #fff 0%, ${col} 42%, rgba(0,0,0,.6) 100%)`, boxShadow: tier ? `0 0 ${(hot ? 16 : 9) * u}px ${tierCss(tier as Tier)}, 0 0 ${3 * u}px #fff inset` : 'inset 0 0 6px #000', transition: 'background .2s, box-shadow .2s', animation: tier === 6 ? 'g2-turn 3s linear infinite' : undefined, marginLeft: tier === 6 ? 0 : undefined }} />
            {tier >= 3 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 60 * u, height: 60 * u, borderRadius: '50%', background: `radial-gradient(circle, ${tierCss(tier as Tier, .55)} 0%, transparent 65%)`, animation: 'g2-breath 1.3s ease-in-out infinite' }} />}
            <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '34%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent)', animation: 'g2-sheen 2.6s ease-in-out infinite' }} />
            {label && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 8 * u, textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 7 * u, letterSpacing: '.3em', color: '#FFF6C8', textShadow: `0 0 ${3 * u}px ${GOLD}` }}>{label}</div>}
        </div>
    );
}

/** 裏と表を持つ札。on で表にめくれる */
export function FlipCard({ w, on, back, front }: { w: number; on: boolean; back: React.ReactNode; front: React.ReactNode }) {
    return (
        <div className="g2-flip" style={{ width: w, height: w * 1.5 }}>
            <div className={`g2-flip-in${on ? ' on' : ''}`}>
                <div className="g2-face">{back}</div>
                <div className="g2-face front">{front}</div>
            </div>
        </div>
    );
}
