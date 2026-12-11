'use client';
/**
 * 1体を呼ぶ演出(単発・10連の最後の1枚・天井の交換)。筋書きは lib/gacha の Plan をそのまま見せる。演出は Plan を変えない
 *
 *   (伝説・幻だけ)暗転して、物語のその子の場面の地の文が出る
 *   → 石が祭壇の台へ飛ぶ → 白い札が空から降りてくる → 札の石が光り始めの色で灯る
 *   → 札がふるえるたびに、雷が落ちて色が上がる(昇格) → 最後の強い一回は、光を吸いこんで溜める
 *   → 札が回りながら弾ける → 表になって現れる。名が1文字ずつ札に書かれ、星がつく → はじめての子は図鑑に入る
 *
 * 操作: どこを押しても先へ(Space / Enter でも)。右上の SKIP で結果まで。現れた札は、さわると倒れて箔が流れる
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STAR_MAX, type Pull, type Tier } from '../../../lib/gacha';
import { bolt, emit, ring, shot } from '../../../app/word-duel/quest/FxGL';
import { GACHA_CSS } from '../css';
import { DexEntry } from '../parts';
import { CSS2, CREAM, GOLD, NIGHT, RARE_INK, fitBg, serif, tierCss, tierSpark, tierUnit, useViewport } from './look';
import { CardBack, MonCard } from './MonCard';
import { RATE_OF, buzz2, hush, play } from './sound';
import { Stage } from './stage';
import { OMEN, TITLE_OF, W2, type Shrine } from './story';
import { WORDS } from '../words';

type Phase = 'omen' | 'call' | 'glow' | 'shake' | 'burst' | 'show' | 'dex';
const WHITE: [number, number, number] = [255, 255, 255];

export default function Summon({ pull, shrine, dexCount, total, onDone, banner, noDex, note }: {
    pull: Pull; shrine: Shrine; dexCount: number; total: number; onDone: () => void;
    /** 上に出す小さな見出し(10連の最後の1枚) */
    banner?: string;
    /** 図鑑に入る場面を出さない(10連の最後の1枚。10連の終わりにまとめて出す) */
    noDex?: boolean;
    note?: (p: Pull) => string | null;
}) {
    const { plan, mon } = pull;
    const omen = plan.freeze ? OMEN[mon.id] || WORDS.story.omenDefault : null;
    const [phase, setPhase] = useState<Phase>(omen ? 'omen' : 'call');
    const [tier, setTier] = useState<Tier | 0>(0);
    const [down, setDown] = useState(false);       // 札が降りてきた
    const [shake, setShake] = useState(0);
    const [strong, setStrong] = useState(false);
    const [flash, setFlash] = useState(0);
    const { w: W, h: H } = useViewport();
    const root = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null);
    const stage = useRef<Stage | null>(null);
    const timers = useRef<number[]>([]);
    const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
    const done = useRef(false);

    // 置き場所
    const bg = useMemo(() => fitBg(W, H, shrine.dais, .84), [W, H, shrine.dais]);
    const cw = Math.round(Math.max(92, Math.min(190, W * .34, H * .2)));
    const cx = W / 2, cy = bg.daisY - cw * .75 - cw * .42;
    const wide = W >= 860 && W > H * 1.15;
    const bw = Math.round(wide ? Math.min(340, H * .46) : Math.min(330, W * .64, (H * .5) / 1.5));
    const showY = wide ? H * .5 : H * .09 + bw * .75;
    const geo = useRef({ cx, cy, W, H, dais: bg.daisY, showY }); geo.current = { cx, cy, W, H, dais: bg.daisY, showY };

    // 出る子の絵は、札が弾けるまでのあいだに読んでおく(弾けた時点で届いていなければ、光ったまま最大4秒待つ)
    const art = useRef<Promise<void> | null>(null);
    if (art.current === null && typeof window !== 'undefined') {
        const im = new Image(); (im as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high'; im.src = mon.img;
        art.current = (im.decode ? im.decode() : new Promise<void>(r => { im.onload = () => r(); })).catch(() => { /* 読めなくても先へ */ });
    }
    const artReady = () => Promise.race([art.current || Promise.resolve(), new Promise<void>(r => window.setTimeout(r, 4000))]);

    const jolt = (px = 9, ms = 340) => { try { wrap.current?.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-px}px,${px * .6}px)` }, { transform: `translate(${px * .9}px,${-px * .7}px)` }, { transform: `translate(${-px * .6}px,${-px * .4}px)` }, { transform: `translate(${px * .5}px,${px * .5}px)` }, { transform: 'translate(0,0)' }], { duration: ms, easing: 'ease-out' }); } catch { /* 古い端末は揺らさない */ } };

    const toShow = useCallback((delay: number) => {
        const fin = plan.final;
        at(delay, () => {
            const g = geo.current, st = stage.current;
            setPhase('burst'); setTier(fin); setFlash(f => f + 1);
            hush(); play('burst'); buzz2(fin >= 5 ? (fin === 6 ? [90, 50, 90, 50, 260] : [140]) : 40);
            st?.set({ color: tierUnit(fin), rays: 1.05, core: 1.1, rainbow: fin === 6 ? 1 : 0, pull: 0, fog: .5, focus: [.5, g.cy / g.H] }, 22); st?.burst(1 + fin * .18);
            const sp = tierSpark(fin);
            emit({ x: g.cx, y: g.cy, n: 70 + fin * 28, c: sp, speed: [120, 560 + fin * 90], life: [.5, 1.3], size: [4, 13], drag: .93, g: 60, kind: 1 });
            emit({ x: g.cx, y: g.cy, n: 26 + fin * 6, c: sp, speed: [20, 160], life: [.5, 1.1], size: [18, 46], grow: 30, drag: .9, a: .5 });
            ring(g.cx, g.cy, sp[0], Math.max(g.W, g.H) * .7, 620, 10); ring(g.cx, g.cy, WHITE, Math.max(g.W, g.H) * .45, 420, 5);
            if (fin >= 4) { ring(g.cx, g.dais, sp[0], g.W * .6, 700, 6, .28); jolt(6 + fin * 2, 420); }
        });
        at(delay + 640, () => void artReady().then(() => {
            if (done.current) return;
            const g = geo.current, st = stage.current;
            setPhase('show'); setFlash(f => f + 1);
            st?.set({ rays: [0, .16, .26, .38, .52, .7, .9][fin], core: .32 + fin * .05, fog: .32, dust: 1, focus: [wide ? .5 - bw * .6 / g.W : .5, g.showY / g.H] }, 3.2);
            play(fin >= 5 ? 'fanfare' : fin >= 3 ? 'reveal-2' : 'reveal-1');
            const sp = tierSpark(fin);
            emit({ x: g.cx, y: g.showY, n: 30 + fin * 14, c: sp, speed: [60, 380], life: [.6, 1.4], size: [3, 10], drag: .94, g: 40, kind: 1 });
            const nl = [...mon.name].length;
            for (let i = 0; i < Math.min(STAR_MAX, pull.stars); i++) at(450 + nl * 110 + 150 + i * 110, () => play('star', { rate: 1 + i * .07, vol: .8 }));
        }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [plan.final, pull.stars, mon.name, wide, bw]);

    useEffect(() => {
        const host = root.current; if (!host) return;
        done.current = false;   // 開発中は同じ効果が2回走る。片づけで立てた印を戻す
        const st = stage.current = new Stage(host, { z: 1 });
        const g = geo.current;
        st.jump({ color: shrine.tint, rays: 0, fog: omen ? 0 : .28, dust: omen ? 0 : .7, core: 0, focus: [.5, g.cy / g.H] });
        let t = 0;
        if (omen) { play('freeze'); buzz2([40, 80, 300]); t = 3300 + (omen.length - 1) * 700; }
        // 石が台へ飛ぶ → 札が降りる
        at(t, () => {
            const q = geo.current; setPhase('call');
            st.set({ color: shrine.tint, fog: .34, dust: .9 }, 4);
            for (let i = 0; i < 6; i++) {
                const from = { x: q.W * (i % 2 ? .12 + i * .04 : .88 - i * .04), y: q.H + 20 };
                window.setTimeout(() => { shot(from, { x: q.cx + (i - 2.5) * 9, y: q.dais }, [[140, 215, 255], [255, 255, 255]], 420, { bow: (i % 2 ? 1 : -1) * 80, size: 12, kind: 1 }); play('stone', { rate: .9 + i * .09, vol: .7 }); }, i * 70);
            }
        });
        at(t + 560, () => {
            const q = geo.current;
            ring(q.cx, q.dais, [150, 220, 255], q.W * .32, 600, 5, .28); emit({ x: q.cx, y: q.dais, n: 26, c: [[150, 220, 255], WHITE], speed: [40, 260], ang: [200, 340], life: [.4, .9], size: [3, 8], g: 240, kind: 1 });
            setDown(true); play('descend'); st.set({ core: .35, rays: .1 }, 3);
        });
        t += 560 + 1000;
        at(t, () => {
            const q = geo.current, s0 = plan.start;
            setPhase('glow'); setTier(s0); play('glow', { rate: RATE_OF[s0] });
            st.set({ color: tierUnit(s0), rays: .14 + s0 * .05, core: .4 }, 5); st.burst(.35);
            emit({ x: q.cx, y: q.cy, n: 22, c: tierSpark(s0), speed: [30, 200], life: [.4, .9], size: [3, 8], kind: 1 });
        });
        t += 700;
        let cur = plan.start;
        plan.steps.forEach((next, i) => {
            const last = i === plan.steps.length - 1, big = last && plan.final >= 4, up = next > cur, from = cur;
            at(t, () => {
                const q = geo.current;
                setPhase('shake'); setShake(s => s + 1); setStrong(big); play('rattle', { rate: big ? .78 : 1 + i * .05 });
                emit({ x: q.cx, y: q.cy, n: big ? 26 : 10, c: tierSpark(from), speed: [60, big ? 320 : 180], life: [.3, .7], size: [2, 6], kind: 1 });
                if (big) {
                    // 溜め: 光を札へ吸いこむ
                    play('charge', { vol: .9 }); st.set({ pull: 1, fog: .75, rays: .5, core: .9 }, 2.4);
                    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, R = Math.max(q.W, q.H) * .55; window.setTimeout(() => shot({ x: q.cx + Math.cos(a) * R, y: q.cy + Math.sin(a) * R }, { x: q.cx, y: q.cy }, tierSpark(up ? next : from), 520, { bow: 60, size: 10, n: 3 }), k * 55); }
                }
            });
            if (up) {
                const nt = next;
                at(t + (big ? 1000 : 430), () => {
                    const q = geo.current;
                    setTier(nt); setFlash(f => f + 1); play('promote', { rate: RATE_OF[nt] });
                    st.set({ color: tierUnit(nt), rays: .2 + nt * .1, core: .55 + nt * .06, rainbow: nt === 6 ? 1 : 0, pull: 0, fog: .4 }, 16); st.burst(.5 + nt * .12);
                    const sp = tierSpark(nt);
                    bolt(q.cx + (Math.random() - .5) * q.W * .3, -20, q.cx, q.cy, sp[0], 320, nt >= 5 ? 8 : 5); if (nt >= 4) bolt(q.cx + (Math.random() - .5) * q.W * .5, -20, q.cx, q.cy, WHITE, 260, 3);
                    ring(q.cx, q.cy, sp[0], cw * 2.4 + nt * 30, 520, 7); emit({ x: q.cx, y: q.cy, n: 30 + nt * 10, c: sp, speed: [80, 420], life: [.4, 1], size: [3, 9], g: 120, kind: 1 });
                    if (nt >= 4) jolt(4 + nt * 1.5); if (nt >= 5) buzz2(nt === 6 ? [60, 40, 60, 40, 160] : 90);
                });
            }
            cur = next; t += big ? 1650 : plan.final <= 2 ? 640 : 840;
        });
        toShow(t + 120);
        return () => { clear(); done.current = true; st.destroy(); stage.current = null; };
        // 1回の演出は pull ごとに1度だけ組む
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pull]);

    // 現れているあいだ、金以上は粒が立ちのぼる
    useEffect(() => {
        if ((phase !== 'show' && phase !== 'dex') || plan.final < 4) return;
        const id = window.setInterval(() => { const g = geo.current; emit({ x: g.cx + (wide ? -bw * .6 : 0) + (Math.random() - .5) * bw * 1.3, y: g.showY + bw * .7, n: plan.final >= 5 ? 4 : 2, c: tierSpark(plan.final), speed: [30, 110], ang: [250, 290], life: [.9, 1.8], size: [2, 6], g: -30, drag: .98, kind: 1 }); }, 260);
        return () => window.clearInterval(id);
    }, [phase, plan.final, wide, bw]);

    const next = useCallback(() => {
        if (phase === 'show') {
            if (pull.isNew && !noDex) { setPhase('dex'); play('dex'); return; }
            done.current = true; onDone(); return;
        }
        if (phase === 'dex') { done.current = true; onDone(); return; }
        if (phase === 'burst') return;
        // とばす: 最後の色で弾ける(出る子と色は筋書きのまま)
        clear(); setDown(true); setStrong(false); toShow(0);
    }, [phase, pull.isNew, noDex, onDone, toShow]);
    useEffect(() => {
        const key = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); next(); } };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [next]);

    const showing = phase === 'show' || phase === 'dex';
    const fin = plan.final, hot = tier >= 4;
    const [c1, c2] = RARE_INK[mon.rarity];
    const nl = [...mon.name].length;
    const noteText = note?.(pull);

    return (
        <div ref={root} data-summon data-phase={phase} data-tier={tier} onClick={next} className="g2" style={{ position: 'fixed', inset: 0, zIndex: 600, background: NIGHT, cursor: 'pointer' }}>
            <style>{GACHA_CSS}{CSS2}</style>
            {/* 祭壇の絵 */}
            <div style={{ position: 'absolute', left: bg.left, top: bg.top, width: bg.width, height: bg.height, background: `center / 100% 100% no-repeat url(${shrine.bg})`, filter: `brightness(${phase === 'omen' ? 0 : showing ? .42 : hot ? .5 : .72}) saturate(${showing ? .8 : 1})`, transition: 'filter .6s', zIndex: 0 }} />
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, transparent 30%, rgba(4,3,10,.82) 100%)', zIndex: 0 }} />

            <div ref={wrap} style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
                {/* 暗転: 物語の地の文 */}
                {phase === 'omen' && omen && (
                    <div data-omen style={{ position: 'absolute', inset: 0, background: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: '0 24px' }}>
                        {omen.map((l, i) => <div key={i} style={{ fontFamily: serif, fontWeight: 700, fontSize: 'clamp(17px, 4.6vw, 28px)', color: '#F4EEDC', textAlign: 'center', lineHeight: 1.7, animation: `g2-omen 1.3s ease-out ${.9 + i * .75}s both`, textShadow: '0 0 18px rgba(255,255,255,.35)' }}>{l}</div>)}
                        <div style={{ width: 'min(70vw, 420px)', height: 1.5, marginTop: 6, background: 'linear-gradient(90deg, transparent, #fff, transparent)', transformOrigin: '50% 50%', animation: `g2-line 1.6s ease-in ${1.3 + omen.length * .7}s both`, boxShadow: '0 0 16px #fff' }} />
                    </div>
                )}

                {banner && !showing && phase !== 'omen' && <div style={{ position: 'absolute', top: 'calc(env(safe-area-inset-top) + 26px)', left: 0, right: 0, textAlign: 'center', fontFamily: serif, fontWeight: 900, letterSpacing: '.5em', fontSize: 18, color: CREAM, textShadow: `0 0 18px ${GOLD}`, animation: 'g2-blink 1.3s ease-in-out infinite' }}>{banner}</div>}

                {/* 降りてくる札 */}
                {!showing && phase !== 'omen' && down && (
                    <>
                        <div style={{ position: 'absolute', left: cx - cw * .9, top: 0, width: cw * 1.8, height: bg.daisY, background: `linear-gradient(0deg, ${tier ? tierCss(tier as Tier, .42) : 'rgba(200,225,255,.2)'}, transparent 85%)`, filter: 'blur(14px)', transition: 'background .3s', pointerEvents: 'none' }} />
                        <div style={{ position: 'absolute', left: cx - cw / 2, top: cy - cw * .75 }}>
                            <div style={{ animation: 'g2-descend 1s cubic-bezier(.2,.8,.3,1) both', perspective: 900 }}>
                                <div style={{ animation: phase === 'burst' ? 'g2-spin-out .62s cubic-bezier(.5,0,.8,.4) both' : phase === 'glow' ? 'g2-float 2.2s ease-in-out infinite' : undefined }}>
                                    <div key={shake} style={{ animation: shake && phase === 'shake' ? (strong ? 'g2-rattle-big .95s ease-in-out, g2-charge 1s ease-in .0s both' : 'g2-rattle .55s ease-in-out') : undefined }}>
                                        <CardBack w={cw} tier={tier} hot={hot} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* 弾けた瞬間の光 */}
                {phase === 'burst' && <div style={{ position: 'absolute', left: cx, top: cy, width: Math.max(W, H) * 1.5, height: Math.max(W, H) * 1.5, background: 'center / contain no-repeat url(/gacha/v2/flare.webp)', mixBlendMode: 'screen', animation: 'g2-flare .9s ease-out both', pointerEvents: 'none' }} />}

                {/* 現れた子 */}
                {showing && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: wide ? 'row' : 'column', alignItems: 'center', justifyContent: wide ? 'center' : 'flex-start', gap: wide ? 44 : 10, padding: wide ? '0 32px' : `${Math.round(H * .09)}px 16px 0` }}>
                        <div style={{ position: 'relative', flex: 'none' }}>
                            {fin >= 4 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: bw * 3.4, height: bw * 3.4, background: 'center / contain no-repeat url(/gacha/v2/flare.webp)', mixBlendMode: 'screen', animation: 'g2-flare-hold 1.2s ease-out both', pointerEvents: 'none', filter: fin === 6 ? 'hue-rotate(250deg) saturate(2)' : fin === 4 ? 'hue-rotate(-30deg) saturate(2.5)' : undefined }} />}
                            <div onClick={e => e.stopPropagation()} style={{ position: 'relative', animation: 'g2-card-in .75s cubic-bezier(.2,1.1,.3,1) both', perspective: 1200, cursor: 'grab' }}>
                                <MonCard mon={mon} w={bw} stars={pull.stars} isNew={pull.isNew} tilt inscribe={.5} starPop={.5 + nl * .11 + .15} up={pull.up} onInk={(i) => play('ink', { rate: .9 + (i % 4) * .08, vol: .9 })} />
                            </div>
                        </div>
                        <div style={{ position: 'relative', textAlign: wide ? 'left' : 'center', maxWidth: wide ? 380 : 420, width: wide ? undefined : '100%', display: 'flex', flexDirection: 'column', alignItems: wide ? 'flex-start' : 'center', gap: wide ? 10 : 5 }}>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: wide ? 17 : 13, letterSpacing: '.4em', color: c1, textShadow: `0 0 14px ${c2}`, animation: 'g2-rise .5s ease-out .3s both' }}>{TITLE_OF[mon.id] || WORDS.rarity[mon.rarity]}</div>
                            {wide && <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(40px, 5vw, 64px)', lineHeight: 1.1, letterSpacing: '.08em', background: `linear-gradient(180deg, #fff, ${c1} 45%, ${c2})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: `drop-shadow(0 0 18px ${c2})`, animation: 'g2-rise .6s ease-out .45s both' }}>{mon.name}</div>}
                            {pull.up && <div style={{ padding: '3px 12px', borderRadius: 99, fontSize: 11.5, fontWeight: 900, letterSpacing: '.12em', color: '#1A1206', background: `linear-gradient(180deg, #FFF6C8, ${GOLD})`, animation: 'g2-rise .4s ease-out 1s both' }}>{W2.fromPlace.replace('{place}', shrine.place)}</div>}
                            {pull.starUp && <div style={{ fontSize: 13, fontWeight: 800, color: GOLD, animation: 'g2-rise .4s ease-out 1.2s both' }}>{W2.starUp}</div>}
                            {!pull.isNew && !pull.starUp && pull.copies > STAR_MAX && <div style={{ fontSize: 12.5, fontWeight: 800, color: 'rgba(255,246,200,.6)', animation: 'g2-rise .4s ease-out 1.2s both' }}>{W2.starMax}</div>}
                            {noteText && <div data-note style={{ padding: '8px 14px', borderRadius: 12, border: '1px solid rgba(246,200,95,.45)', background: 'rgba(14,10,24,.72)', fontSize: 12.5, fontWeight: 800, lineHeight: 1.6, color: CREAM, animation: 'g2-rise .4s ease-out 1.4s both', backdropFilter: 'blur(3px)' }}>{noteText}</div>}
                            {phase === 'dex' && <div onClick={e => e.stopPropagation()} style={{ marginTop: 6, width: '100%' }}><DexEntry news={[pull]} count={dexCount} total={total} label={W2.dexIn} /></div>}
                            <button data-next className="g2-btn" onClick={e => { e.stopPropagation(); next(); }} style={{ marginTop: wide ? 14 : 8, padding: '12px 44px', borderRadius: 99, fontFamily: serif, fontWeight: 900, fontSize: 16, letterSpacing: '.4em', color: '#2A1A02', background: `linear-gradient(180deg, #FFF3B0, ${GOLD} 55%, #B8941E)`, border: '1px solid #FFF6C8', boxShadow: '0 4px 0 #6B4E0A, 0 0 22px rgba(246,200,95,.5)', animation: 'g2-rise .4s ease-out 1.5s both' }}>{W2.next}</button>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,246,200,.5)', animation: 'g2-fade .6s ease-out 2.2s both' }}>{W2.hint}</div>
                        </div>
                    </div>
                )}
            </div>

            {/* 昇格・弾けた瞬間の白い光 */}
            {flash > 0 && <div key={flash} style={{ position: 'absolute', inset: 0, zIndex: 3, background: phase === 'burst' || phase === 'show' ? '#fff' : tierCss((tier || 1) as Tier, .8), animation: `g2-flash ${phase === 'burst' ? .7 : .45}s ease-out both`, mixBlendMode: 'screen', pointerEvents: 'none' }} />}
            {!showing && phase !== 'burst' && <button data-skip className="g2-btn" onClick={e => { e.stopPropagation(); next(); }} style={{ position: 'absolute', zIndex: 5, top: 'calc(env(safe-area-inset-top) + 14px)', right: 14, padding: '8px 18px', borderRadius: 99, fontSize: 12.5, fontWeight: 900, letterSpacing: '.2em', color: CREAM, background: 'rgba(12,9,22,.6)', border: '1px solid rgba(255,246,200,.35)', backdropFilter: 'blur(4px)' }}>{W2.skip}</button>}
        </div>
    );
}
