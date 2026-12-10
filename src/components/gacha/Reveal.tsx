'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * 1体を出す演出(単発・10連の最後の1体・天井の交換)。筋書きは lib/gacha の Plan をそのまま見せる。演出は Plan を変えない
 *
 *   暗転(伝説以上のときだけ) → 石が入って卵が落ちる → 光り始めの色 → 揺れ(ひび)ごとに昇格 → 割れる → 出てくる → はじめての子は図鑑に入る
 *
 * どこをタップしても先へとばせる(とばしても、出る子と色は同じ)
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { RARITY_COLOR, RARITY_JA, STAR_MAX, TIER_COLOR, type Pull, type Tier } from '../../lib/gacha';
import { CREAM, GLOW, GOLD, NIGHT, RAINBOW, serif } from './css';
import { ART, Altar, Confetti, DexEntry, Egg, Rays, Sky, Stars } from './parts';
import { buzz, sfx } from './sound';
import { WORDS } from './words';

export type Fx = { mood: 'idle' | 'stir' | 'reach' | 'win' | 'miss'; heat: Tier | 0; joined?: boolean };
type Phase = 'freeze' | 'drop' | 'glow' | 'shake' | 'burst' | 'show' | 'dex';

export default function Reveal({ pull, dexCount, total, onDone, onFx, banner, noDex, backdrop, note }: {
    pull: Pull; dexCount: number; total: number; onDone: () => void;
    /** 背後の群れへ知らせる */
    onFx?: (f: Fx) => void;
    /** 上に出す小さな見出し(10連の最後の1体など) */
    banner?: string;
    /** 図鑑に入る場面を出さない(10連の最後の1体。10連の終わりにまとめて出す) */
    noDex?: boolean;
    /** 背後の群れ */
    note?: (p: Pull) => string | null; backdrop?: React.ReactNode;
}) {
    const { plan, mon } = pull;
    const [phase, setPhase] = useState<Phase>(plan.freeze ? 'freeze' : 'drop');
    const [tier, setTier] = useState<Tier>(plan.start);
    const [shake, setShake] = useState(0);
    const [promo, setPromo] = useState(0);
    const [cracks, setCracks] = useState(0);
    const timers = useRef<number[]>([]);
    const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
    const fx = useRef(onFx); fx.current = onFx;
    const size = typeof window !== 'undefined' ? Math.min(170, Math.round(window.innerWidth * .4)) : 150;
    // 出る子の絵は、卵が割れるまでのあいだに読んでおく。割れる時点で届いていなければ、光ったまま少し待つ(最大4秒)。
    // 2026-12-10 本人「最初でうつらなかったら終わり」: 絵を割れたあとに読みはじめていたので、回線が遅いと光だけで子が出なかった
    const art = useRef<Promise<void> | null>(null);
    if (art.current === null && typeof window !== 'undefined') {
        const im = new Image(); (im as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high'; im.src = mon.img;
        art.current = (im.decode ? im.decode() : new Promise<void>(r => { im.onload = () => r(); })).catch(() => { /* 読めなくても先へ */ });
    }
    const artReady = () => Promise.race([art.current || Promise.resolve(), new Promise<void>(r => window.setTimeout(r, 4000))]);

    const toShow = useCallback((delay: number) => {
        at(delay, () => {
            setPhase('burst'); setTier(plan.final); setCracks(5); sfx.burst(plan.final);
            if (plan.final >= 5) buzz(plan.final === 6 ? [90, 50, 90, 50, 260] : [140]);
            fx.current?.({ mood: plan.final >= 5 ? 'win' : 'stir', heat: plan.final });
        });
        at(delay + 650, () => void artReady().then(() => {
            setPhase('show');
            if (plan.final === 6) sfx.fanfare();
            if (pull.starUp) at(500, () => sfx.star());
            fx.current?.({ mood: plan.final >= 4 ? 'win' : 'idle', heat: 0 });
        }));
    }, [plan.final, pull.starUp]);

    useEffect(() => {
        let t = 0;
        if (plan.freeze) {
            sfx.freeze(); buzz([40, 80, 300]);
            fx.current?.({ mood: 'reach', heat: 0 });
            t = 2300;
        }
        at(t, () => { setPhase('drop'); for (let i = 0; i < 6; i++) sfx.stone(i); });
        at(t + 560, () => sfx.land());
        t += 820;
        at(t, () => { setPhase('glow'); setTier(plan.start); sfx.glow(plan.start); fx.current?.({ mood: plan.start >= 2 ? 'stir' : 'idle', heat: plan.start }); });
        t += 560;
        let cur = plan.start;
        plan.steps.forEach((next, i) => {
            const last = i === plan.steps.length - 1;
            const strong = last && plan.final >= 4;
            const up = next > cur;
            const gap = strong ? 1050 : plan.final <= 2 ? 640 : 820; // 白と青は静かに速く
            at(t, () => { setPhase('shake'); setShake(s => s + 1); sfx.shake(strong); if (strong) fx.current?.({ mood: 'reach', heat: cur }); });
            if (up) {
                const nt = next;
                at(t + 470, () => {
                    setTier(nt); setPromo(p => p + 1); setCracks(c => c + 1); sfx.promote(nt);
                    if (nt >= 5) buzz(nt === 6 ? [60, 40, 60, 40, 160] : 90);
                    fx.current?.({ mood: nt >= 4 ? 'reach' : 'stir', heat: nt });
                });
            }
            cur = next; t += gap;
        });
        toShow(t + 120);
        return clear;
        // 1回の演出は pull ごとに1度だけ組む
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pull]);

    const tap = () => {
        if (phase === 'show') {
            if (pull.isNew && !noDex) { setPhase('dex'); sfx.dex(); fx.current?.({ mood: 'win', heat: 0, joined: true }); return; }
            onDone(); return;
        }
        if (phase === 'dex') { onDone(); return; }
        if (phase === 'burst') return;
        // とばす: 最後の色で割る(出る子と色は筋書きのまま)
        clear(); setShake(0); toShow(0);
    };

    const hot = tier >= 4, rb = tier === 6;
    const showing = phase === 'show' || phase === 'dex';
    const fin = plan.final;
    const W = typeof window !== 'undefined' ? window.innerWidth : 390;

    return (
        <div data-reveal data-phase={phase} data-tier={tier} onClick={tap} className="gc-root" style={{ position: 'fixed', inset: 0, zIndex: 600, background: NIGHT, color: CREAM, cursor: 'pointer', animation: hot && phase === 'shake' ? 'gc-shake .3s linear' : undefined }}>
            <Sky dark={.5} />
            {/* 段の色のにじみ */}
            <div key={`bg${tier}`} style={{ position: 'absolute', inset: 0, background: rb ? 'radial-gradient(ellipse at 50% 44%, rgba(255,255,255,.55) 0%, rgba(255,90,209,.45) 24%, rgba(80,40,200,.35) 46%, transparent 70%)' : `radial-gradient(ellipse at 50% 46%, ${GLOW[tier]} 0%, transparent 62%)`, opacity: phase === 'freeze' || phase === 'drop' ? 0 : rb ? 1 : hot ? .75 : .5, transition: 'opacity .4s', animation: rb ? 'gc-hue 3s linear infinite' : undefined }} />
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 120%, rgba(246,200,95,.16), transparent 55%)' }} />
            {backdrop && phase !== 'freeze' && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '42%', opacity: .55, zIndex: 0 }}>{backdrop}</div>}

            {/* 暗転 */}
            {phase === 'freeze' && (
                <div data-freeze style={{ position: 'absolute', inset: 0, background: '#000', zIndex: 5 }}>
                    <div style={{ position: 'absolute', left: '8%', right: '8%', top: '50%', height: 2, background: RAINBOW, transformOrigin: '50% 50%', animation: 'gc-freeze-line 1.4s ease-in .8s both', boxShadow: '0 0 18px #fff' }} />
                </div>
            )}

            {banner && !showing && phase !== 'freeze' && <div style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top) + 22px)', left: 0, right: 0, textAlign: 'center', fontFamily: serif, fontWeight: 900, letterSpacing: 8, fontSize: 18, color: CREAM, textShadow: `0 0 18px ${GOLD}`, animation: 'gc-blink 1.2s ease-in-out infinite' }}>{banner}</div>}

            {/* 台と卵 */}
            {!showing && phase !== 'freeze' && (
                <>
                    {hot && <div style={{ position: 'absolute', left: 0, top: '-4%', width: '100%', height: '100%' }}><Rays tier={tier} size={W * 2} turn hold={.6} /></div>}
                    <div style={{ position: 'absolute', left: '50%', top: '72%', transform: `translate(-50%, -${Math.round(size * 2.3 * .5 * .3)}px)` }}><Altar w={size * 2.3} glow={phase === 'drop' ? 'rgba(246,200,95,.35)' : GLOW[tier]} /></div>
                    {phase !== 'drop' && <div style={{ position: 'absolute', left: '50%', top: 0, bottom: '28%', width: size * .9, transform: 'translateX(-50%)', background: `linear-gradient(0deg, ${GLOW[tier]}, transparent)`, opacity: .55, filter: 'blur(8px)' }} />}
                    <div style={{ position: 'absolute', left: '50%', top: '72%', transform: `translate(-50%, -96%)` }}>
                        <div style={{ animation: phase === 'drop' ? 'gc-drop .7s cubic-bezier(.3,.7,.4,1) both' : phase === 'glow' ? 'gc-float 2s ease-in-out infinite' : undefined }}>
                            <Egg tier={tier} size={size} cracks={cracks} shake={shake} strong={hot} dim={phase === 'drop'} />
                        </div>
                    </div>
                    {/* 石が入る */}
                    {phase === 'drop' && Array.from({ length: 6 }, (_, i) => (
                        <span key={i} style={{ position: 'absolute', left: '50%', bottom: '6%', width: 22, height: 22, background: `center / contain no-repeat url(${ART.stone})`, filter: 'drop-shadow(0 0 8px #7DD3FC)', ['--sx' as string]: `${(i - 2.5) * 34}px`, ['--sy' as string]: `-${34 + (i % 3) * 4}vh`, animation: `gc-stone .55s ease-in ${i * .06}s both` } as React.CSSProperties} />
                    ))}
                    {/* 昇格の輪 */}
                    {promo > 0 && (
                        <div key={`p${promo}`} style={{ position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none' }}>
                            <div style={{ position: 'absolute', left: 0, top: 0, width: size * 2.2, height: size * 2.2, borderRadius: '50%', border: `${tier >= 5 ? 10 : 6}px solid ${tier === 6 ? '#fff' : TIER_COLOR[tier]}`, boxShadow: `0 0 40px ${GLOW[tier]}, inset 0 0 40px ${GLOW[tier]}`, animation: 'gc-ring .7s ease-out both' }} />
                            <div style={{ position: 'fixed', inset: 0, background: tier === 6 ? '#fff' : GLOW[tier], animation: 'gc-flash .45s ease-out both', mixBlendMode: 'screen' }} />
                        </div>
                    )}
                </>
            )}

            {/* 割れた瞬間 */}
            {phase === 'burst' && (
                <div style={{ position: 'absolute', left: '50%', top: '50%' }}>
                    <div style={{ position: 'fixed', inset: 0, background: '#fff', animation: 'gc-flash .6s ease-out both' }} />
                    {Array.from({ length: 12 }, (_, i) => {
                        const a = (i / 12) * Math.PI * 2;
                        return <span key={i} style={{ position: 'absolute', left: -22, top: -26, width: 44, height: 52, clipPath: ['polygon(50% 0, 100% 55%, 62% 100%, 0 72%)', 'polygon(0 10%, 90% 0, 100% 80%, 30% 100%)', 'polygon(20% 0, 100% 30%, 70% 100%, 0 60%)'][i % 3], background: `${(i * 23) % 100}% ${(i * 37) % 100}% / 260% auto url(${ART.egg(fin)})`, filter: `drop-shadow(0 0 6px ${GLOW[fin]})`, ['--dx' as string]: `${Math.cos(a) * 46}vw`, ['--dy' as string]: `${Math.sin(a) * 46}vh`, ['--dr' as string]: `${i * 70}deg`, animation: 'gc-shard .65s ease-out both' } as React.CSSProperties} />;
                    })}
                </div>
            )}

            {/* 出てきた子 */}
            {showing && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 16px', gap: 6 }}>
                    <div style={{ position: 'absolute', left: 0, top: '-8%', width: '100%', height: '100%' }}><Rays tier={fin} size={W * 1.9} turn hold={fin >= 4 ? .8 : fin >= 2 ? .45 : .22} /></div>
                    {fin >= 5 && <Confetti rainbow={fin === 6} />}
                    {pull.isNew && <div style={{ position: 'relative', zIndex: 2, alignSelf: 'center', marginBottom: -8, padding: '3px 16px', borderRadius: 6, background: `linear-gradient(180deg, #FFF6C8, ${GOLD})`, color: '#3A2604', fontWeight: 900, letterSpacing: 4, fontSize: 15, boxShadow: '0 0 22px rgba(246,200,95,.9)', animation: 'gc-stamp .45s cubic-bezier(.3,1.5,.5,1) .35s both' }}>{WORDS.isNew}</div>}
                    <img src={mon.img} alt="" style={{ position: 'relative', zIndex: 1, width: 'min(66vw, 280px)', height: 'min(66vw, 280px)', objectFit: 'contain', filter: `drop-shadow(0 0 26px ${GLOW[fin]}) drop-shadow(0 10px 18px rgba(0,0,0,.6))`, animation: 'gc-pop .7s cubic-bezier(.2,1.3,.4,1) both' }} />
                    <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', animation: 'gc-rise .45s ease-out .25s both' }}>
                        <span style={{ display: 'inline-block', padding: '2px 14px', borderRadius: 99, background: fin === 6 ? RAINBOW : RARITY_COLOR[mon.rarity], color: '#1A1206', fontWeight: 900, fontSize: 12.5, letterSpacing: 2 }}>{RARITY_JA[mon.rarity]}</span>
                        <div data-plate style={{ width: 'min(84vw, 330px)', height: 'min(28vw, 110px)', margin: '2px auto 0', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `center / contain no-repeat url(${ART.plate})`, filter: `drop-shadow(0 0 14px ${GLOW[fin]})` }}><span style={{ fontFamily: serif, fontWeight: 900, fontSize: mon.name.length > 6 ? 24 : 28, letterSpacing: 3, color: '#FFF8E2', textShadow: `0 0 14px ${GLOW[fin]}, 0 2px 0 #000`, marginTop: '3%' }}>{mon.name}</span></div>
                        <div style={{ fontSize: 11, color: 'rgba(255,246,200,.6)', fontWeight: 700, marginBottom: 6, fontVariantNumeric: 'tabular-nums' }}>No.{String(mon.no).padStart(3, '0')}</div>
                        <Stars n={pull.stars} size={22} freshAt={pull.starUp ? pull.stars : 0} />
                        {pull.starUp && <div style={{ fontSize: 12, fontWeight: 800, color: GOLD, marginTop: 5, animation: 'gc-rise .4s ease-out .6s both' }}>{WORDS.starUp}</div>}
                        {!pull.isNew && !pull.starUp && pull.copies > STAR_MAX && <div style={{ fontSize: 12, fontWeight: 800, color: 'rgba(255,246,200,.6)', marginTop: 5 }}>{WORDS.starMax}</div>}
                        {note?.(pull) && <div data-note style={{ margin: '10px auto 0', maxWidth: 300, padding: '7px 12px', borderRadius: 10, border: '1px solid rgba(246,200,95,.45)', background: 'rgba(20,14,4,.6)', fontSize: 12, fontWeight: 800, lineHeight: 1.55, color: CREAM, animation: 'gc-rise .4s ease-out .8s both' }}>{note(pull)}</div>}
                    </div>
                    {phase === 'dex' && <div style={{ position: 'relative', zIndex: 2, marginTop: 10 }}><DexEntry news={[pull]} count={dexCount} total={total} label={WORDS.dexIn} /></div>}
                    <div style={{ position: 'absolute', bottom: 'calc(env(safe-area-inset-bottom) + 20px)', left: 0, right: 0, textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'rgba(255,246,200,.55)', animation: 'gc-blink 1.6s ease-in-out infinite' }}>{WORDS.tapNext}</div>
                </div>
            )}
            {!showing && phase !== 'burst' && <div style={{ position: 'absolute', bottom: 'calc(env(safe-area-inset-bottom) + 16px)', right: 16, fontSize: 11, fontWeight: 700, color: 'rgba(255,246,200,.35)', zIndex: 6 }}>{WORDS.skip}</div>}
        </div>
    );
}
