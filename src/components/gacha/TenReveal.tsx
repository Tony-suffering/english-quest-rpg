'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * 10連の演出。札が10枚落ちてくる(上に5枚・下に4枚・いちばん下に大きな最後の1枚)
 *   - 札の裏は「光り始めの色」で光る。めくると、昇格する札は色が上がってから表になる
 *   - 1枚ずつタップでめくる / 「全部めくる」で9枚を一気に
 *   - 最後の1枚(いちばんいい子)は、緑以上か暗転つきなら卵の演出(Reveal)で出す
 *   - 全部めくったら、はじめての子がまとめて図鑑に入る
 */
import { useEffect, useRef, useState } from 'react';
import { RARITY_COLOR, TIER_COLOR, type Pull, type Tier } from '../../lib/gacha';
import { CREAM, GLOW, GOLD, NIGHT, RAINBOW, serif } from './css';
import { DexEntry, Rays, Stars } from './parts';
import Reveal, { type Fx } from './Reveal';
import { buzz, sfx } from './sound';
import { WORDS } from './words';

type Face = 'back' | 'promo' | 'front';

function Card({ p, face, w, big, onTap, i }: { p: Pull; face: Face; w: number; big?: boolean; onTap: () => void; i: number }) {
    const h = Math.round(w * 1.4);
    const t: Tier = face === 'back' ? p.plan.start : p.plan.final;
    const col = t === 6 ? '#fff' : TIER_COLOR[t];
    const front = face === 'front';
    return (
        <div data-card={i} data-face={face} onClick={e => { e.stopPropagation(); onTap(); }} style={{ width: w, height: h, position: 'relative', cursor: front ? 'default' : 'pointer', ['--r0' as string]: `${(i % 5 - 2) * 6}deg`, animation: `gc-card-in .45s cubic-bezier(.2,1.2,.4,1) ${i * .07}s both` } as React.CSSProperties}>
            {/* 光 */}
            <div style={{ position: 'absolute', inset: -w * .18, borderRadius: 18, background: `radial-gradient(ellipse, ${GLOW[t]} 0%, transparent 68%)`, opacity: t >= 2 || front ? 1 : .5, animation: !front && t >= 3 ? 'gc-blink 1s ease-in-out infinite' : undefined, transition: 'background .2s' }} />
            {face === 'promo' && <div style={{ position: 'absolute', left: '50%', top: '50%', width: w * 1.6, height: w * 1.6, borderRadius: '50%', border: `5px solid ${col}`, boxShadow: `0 0 26px ${GLOW[t]}`, animation: 'gc-ring .5s ease-out both' }} />}
            {!front ? (
                <div style={{ position: 'absolute', inset: 0, borderRadius: big ? 14 : 9, overflow: 'hidden', background: 'linear-gradient(160deg, #1B1530, #0B0A12 60%, #241A08)', border: `${big ? 3 : 2}px solid ${face === 'promo' ? col : t >= 2 ? col : GOLD}`, boxShadow: `0 6px 14px rgba(0,0,0,.6), 0 0 ${big ? 24 : 12}px ${GLOW[t]}`, transform: face === 'promo' ? 'scale(1.08)' : undefined, transition: 'transform .2s, border-color .2s' }}>
                    <div style={{ position: 'absolute', inset: big ? 8 : 4, borderRadius: big ? 9 : 6, border: '1px solid rgba(246,200,95,.45)', background: 'repeating-linear-gradient(45deg, rgba(246,200,95,.07) 0 6px, transparent 6px 12px)' }} />
                    <div style={{ position: 'absolute', left: '50%', top: '50%', width: w * .46, height: w * .46, transform: 'translate(-50%,-50%) rotate(45deg)', background: t === 6 ? RAINBOW : `radial-gradient(circle, #fff 0%, ${col} 45%, rgba(0,0,0,.5) 100%)`, border: `2px solid ${GOLD}`, boxShadow: `0 0 ${big ? 26 : 14}px ${GLOW[t]}` }} />
                    {big && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 12, letterSpacing: 4, color: CREAM }}>{WORDS.last}</div>}
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '35%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent)', animation: 'gc-sweep 2.4s ease-in-out infinite' }} />
                </div>
            ) : (
                <div style={{ position: 'absolute', inset: 0, borderRadius: big ? 14 : 9, overflow: 'hidden', background: `radial-gradient(circle at 50% 40%, ${GLOW[t]} 0%, rgba(20,16,30,.95) 70%)`, border: `${big ? 3 : 2}px solid ${p.plan.final === 6 ? '#fff' : RARITY_COLOR[p.mon.rarity]}`, boxShadow: `0 6px 14px rgba(0,0,0,.6), 0 0 ${t >= 4 ? 22 : 10}px ${GLOW[t]}`, animation: 'gc-pop .4s cubic-bezier(.2,1.3,.4,1) both' }}>
                    {t === 6 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: w * 2.2, height: w * 2.2, background: RAINBOW, opacity: .35, animation: 'gc-spin 3s linear infinite' }} />}
                    <img src={p.mon.img} alt="" style={{ position: 'absolute', left: '6%', top: '6%', width: '88%', height: '66%', objectFit: 'contain', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.6))' }} />
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: big ? 8 : 3, textAlign: 'center' }}>
                        <div style={{ fontSize: big ? 15 : Math.max(8.5, w * .14), fontWeight: 900, color: CREAM, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip', padding: '0 2px', fontFamily: big ? serif : undefined }}>{p.mon.name}</div>
                        <div style={{ marginTop: 1 }}><Stars n={p.stars} size={big ? 13 : Math.max(6, w * .1)} freshAt={p.starUp ? p.stars : 0} /></div>
                    </div>
                    {p.isNew && <div style={{ position: 'absolute', left: 3, top: 3, padding: '0 4px', borderRadius: 4, background: GOLD, color: '#3A2604', fontSize: big ? 11 : 8, fontWeight: 900, letterSpacing: 1, animation: 'gc-stamp .35s ease-out .15s both' }}>{WORDS.isNew}</div>}
                </div>
            )}
        </div>
    );
}

export default function TenReveal({ pulls, dexCount, total, onDone, onFx, onAgain, canAgain, backdrop }: {
    pulls: Pull[]; dexCount: number; total: number; onDone: () => void; onFx?: (f: Fx) => void; backdrop?: React.ReactNode;
    onAgain?: () => void; canAgain?: boolean;
}) {
    const [faces, setFaces] = useState<Face[]>(() => pulls.map(() => 'back'));
    const [bigShow, setBigShow] = useState(false);
    const [dex, setDex] = useState(false);
    const timers = useRef<number[]>([]);
    useEffect(() => () => timers.current.forEach(clearTimeout), []);
    const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
    const best = pulls[9];
    const bestBig = best.plan.final >= 3 || best.plan.freeze;
    const nine = faces.slice(0, 9).every(f => f === 'front');
    const all = faces.every(f => f === 'front');
    const news = pulls.filter(p => p.isNew);

    useEffect(() => {
        // 札が落ちてくる音。裏の光がいちばん強い色で群れがざわつく
        pulls.forEach((_, i) => at(i * 70, () => sfx.flip(1)));
        const top = Math.max(...pulls.map(p => p.plan.start)) as Tier;
        onFx?.({ mood: top >= 3 ? 'stir' : 'idle', heat: top });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        if (all && news.length && !dex) at(450, () => { setDex(true); sfx.dex(); onFx?.({ mood: 'win', heat: 0, joined: true }); });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [all]);

    const setFace = (i: number, f: Face) => setFaces(fs => fs.map((x, k) => (k === i ? f : x)));
    const flip = (i: number, delay = 0) => {
        if (faces[i] !== 'back') return;
        const p = pulls[i];
        if (i === 9 && bestBig) { at(delay, () => setBigShow(true)); return; }
        const up = p.plan.final > p.plan.start;
        at(delay, () => {
            if (up) { setFace(i, 'promo'); sfx.promote(p.plan.final); if (p.plan.final >= 5) buzz(80); }
            else { setFace(i, 'front'); sfx.flip(p.plan.final); }
        });
        if (up) at(delay + 420, () => { setFace(i, 'front'); sfx.flip(p.plan.final); });
        if (i === 9 && p.plan.final >= 4) at(delay + 450, () => onFx?.({ mood: 'win', heat: 0 }));
    };
    const flipAll = () => { let d = 0; for (let i = 0; i < 9; i++) if (faces[i] === 'back') { flip(i, d); d += 130; } };

    const W = typeof window !== 'undefined' ? Math.min(window.innerWidth, 460) : 390;
    const w = Math.floor((W - 32 - 4 * 8) / 5);
    const bw = Math.min(150, Math.round(W * .36));

    return (
        <div data-ten className="gc-root" style={{ position: 'fixed', inset: 0, zIndex: 590, background: NIGHT, color: CREAM, overflowY: 'auto' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 30%, rgba(90,60,160,.35), transparent 60%), radial-gradient(ellipse at 50% 110%, rgba(246,200,95,.2), transparent 55%)', pointerEvents: 'none' }} />
            {backdrop && <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, height: '34%', opacity: .45, pointerEvents: 'none', zIndex: 0 }}>{backdrop}</div>}
            <div style={{ position: 'relative', zIndex: 1, maxWidth: 460, margin: '0 auto', padding: 'calc(env(safe-area-inset-top) + 16px) 16px 24px', minHeight: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ fontFamily: serif, fontWeight: 900, letterSpacing: 6, fontSize: 18, color: CREAM, textShadow: `0 0 16px ${GOLD}` }}>{WORDS.ten}</div>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(5, ${w}px)`, gap: 8, marginTop: 14, justifyContent: 'center' }}>
                    {pulls.slice(0, 9).map((p, i) => <div key={i} style={{ gridColumn: i >= 5 ? `${i - 5 + 1} / span 1` : undefined, transform: i >= 5 ? `translateX(${(w + 8) / 2}px)` : undefined }}><Card p={p} face={faces[i]} w={w} onTap={() => flip(i)} i={i} /></div>)}
                </div>
                <div style={{ position: 'relative', marginTop: 26 }}>
                    {faces[9] === 'front' && best.plan.final >= 4 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 }}><Rays tier={best.plan.final} size={bw * 3.2} turn hold={.7} /></div>}
                    <div style={{ opacity: nine || faces[9] !== 'back' ? 1 : .55, transition: 'opacity .3s', animation: nine && faces[9] === 'back' ? 'gc-float 1.4s ease-in-out infinite' : undefined }}>
                        <Card p={best} face={faces[9]} w={bw} big onTap={() => { if (nine) flip(9); }} i={9} />
                    </div>
                </div>
                {dex && <div style={{ marginTop: 18, width: '100%' }}><DexEntry news={news} count={dexCount} total={total} label={WORDS.dexIn} /></div>}
                <div style={{ display: 'flex', gap: 10, marginTop: 20, width: '100%', maxWidth: 360 }}>
                    {!nine && <button data-flipall className="gc-btn" onClick={flipAll} style={btn(true)}>{WORDS.flipAll}</button>}
                    {all && <button data-close className="gc-btn" onClick={onDone} style={btn(false)}>{WORDS.close}</button>}
                    {all && onAgain && <button data-again className="gc-btn" disabled={!canAgain} onClick={onAgain} style={btn(true)}>{WORDS.again} {WORDS.ten}</button>}
                </div>
            </div>
            {bigShow && (
                <Reveal pull={best} dexCount={dexCount} total={total} onFx={onFx} banner={WORDS.last} noDex backdrop={backdrop}
                    onDone={() => { setBigShow(false); setFace(9, 'front'); }} />
            )}
        </div>
    );
}

const btn = (main: boolean): React.CSSProperties => ({
    flex: 1, padding: '13px 10px', borderRadius: 14, fontWeight: 900, fontSize: 15, letterSpacing: 2,
    color: main ? '#2A1A02' : CREAM, background: main ? `linear-gradient(180deg, #FFF3B0, ${GOLD} 55%, #B8941E)` : 'rgba(255,255,255,.08)',
    border: main ? '1px solid #FFF6C8' : '1px solid rgba(255,246,200,.3)', boxShadow: main ? '0 4px 0 #6B4E0A, 0 0 18px rgba(246,200,95,.45)' : 'none',
});
