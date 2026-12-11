'use client';
/**
 * 10連の演出。
 *   光が10本、空から降って札になる(横に5枚ずつ2段。細い画面は 3・4・3)。札の裏の石は「光り始めの色」で灯る
 *   1枚ずつ押してめくる(本当に裏返る)/「全部めくる」で9枚を順に。昇格する札は、雷が落ちて色が上がってからめくれる
 *   最後の1枚(いちばんいい子)は、緑以上か暗転つきなら、1体を呼ぶ演出(Summon)で出す
 *   全部めくったら、はじめての子がまとめて図鑑に入る。表になった札は、押すと大きく見られる(かたむけられる)
 * 操作: Space / Enter = 次の1枚、A = 全部めくる、Esc = 閉じる(全部めくったあと)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Pull, type Tier } from '../../../lib/gacha';
import { bolt, emit, ring, shot } from '../../../app/word-duel/quest/FxGL';
import { GACHA_CSS } from '../css';
import { DexEntry } from '../parts';
import { CSS2, CREAM, GOLD, NIGHT, fitBg, serif, tierCss, tierSpark, tierUnit, useViewport } from './look';
import { CardBack, FlipCard, MonCard } from './MonCard';
import { RATE_OF, buzz2, play } from './sound';
import { Stage } from './stage';
import Summon from './Summon';
import { W2, type Shrine } from './story';

type Face = 'wait' | 'back' | 'promo' | 'front';

export default function TenSummon({ pulls, shrine, dexCount, total, onDone, onAgain, canAgain, note }: {
    pulls: Pull[]; shrine: Shrine; dexCount: number; total: number; onDone: () => void;
    onAgain?: () => void; canAgain?: boolean; note?: (p: Pull) => string | null;
}) {
    const [faces, setFaces] = useState<Face[]>(() => pulls.map(() => 'wait'));
    const [tiers, setTiers] = useState<Tier[]>(() => pulls.map(p => p.plan.start));
    const [bigShow, setBigShow] = useState(false);
    const [dex, setDex] = useState(false);
    const [look, setLook] = useState<number | null>(null);
    const { w: W, h: H } = useViewport();
    const root = useRef<HTMLDivElement>(null);
    const stage = useRef<Stage | null>(null);
    const slots = useRef<(HTMLDivElement | null)[]>([]);
    const timers = useRef<number[]>([]);
    const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
    const facesRef = useRef(faces); facesRef.current = faces;

    const best = pulls[9];
    const bestBig = best.plan.final >= 3 || best.plan.freeze;
    const nine = faces.slice(0, 9).every(f => f === 'front');
    const all = faces.every(f => f === 'front');
    const news = useMemo(() => pulls.filter(p => p.isNew), [pulls]);

    // 並べ方
    const rows = W < 620 ? [3, 4, 3] : [5, 5];
    const gap = W < 620 ? 9 : 14;
    const maxCols = Math.max(...rows);
    const cw = Math.floor(Math.max(60, Math.min(184, (W - 28 - (maxCols - 1) * gap) / maxCols, ((H - (W < 620 ? 250 : 240)) / rows.length - gap) / 1.5)));
    const bg = useMemo(() => fitBg(W, H, shrine.dais, .9), [W, H, shrine.dais]);

    const center = (i: number) => { const r = slots.current[i]?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: W / 2, y: H / 2 }; };
    const setFace = (i: number, f: Face) => setFaces(fs => fs.map((x, k) => (k === i ? f : x)));

    useEffect(() => {
        const host = root.current; if (!host) return;
        const st = stage.current = new Stage(host, { z: 1, fixed: true });
        const top = Math.max(...pulls.map(p => p.plan.start)) as Tier;
        st.jump({ color: shrine.tint, rays: 0, fog: .3, dust: .9, core: 0, focus: [.5, .42] });
        // 光が降って札になる
        // 粒の絵が止まっていても(裏に回った画面など)札は必ず出す
        pulls.forEach((_, i) => at(160 + i * 95 + 900, () => { if (facesRef.current[i] === 'wait') setFace(i, 'back'); }));
        pulls.forEach((p, i) => at(160 + i * 95, () => {
            const c = center(i);
            play('streak', { rate: .85 + i * .035, vol: .75 });
            shot({ x: c.x + (i % 2 ? 140 : -140), y: -30 }, c, tierSpark(p.plan.start), 330, { bow: i % 2 ? 60 : -60, size: 14, kind: 1, done: () => {
                if (facesRef.current[i] !== 'wait') return;
                setFace(i, 'back'); ring(c.x, c.y, tierSpark(p.plan.start)[0], cw * 1.1, 360, 4);
                emit({ x: c.x, y: c.y, n: 12, c: tierSpark(p.plan.start), speed: [40, 220], life: [.3, .7], size: [2, 6], kind: 1 });
            } });
        }));
        at(160 + 10 * 95 + 380, () => st.set({ color: tierUnit(top), rays: top >= 3 ? .22 : .08, fog: .36 }, 3));
        return () => { timers.current.forEach(clearTimeout); st.destroy(); stage.current = null; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        if (all && news.length && !dex) at(520, () => { setDex(true); play('dex'); });
        if (all) stage.current?.set({ color: tierUnit(best.plan.final), rays: [0, .08, .12, .2, .3, .42, .6][best.plan.final], rainbow: best.plan.final === 6 ? 1 : 0, fog: .3 }, 2);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [all]);

    const reveal = (i: number) => {
        const p = pulls[i], c = center(i), fin = p.plan.final, sp = tierSpark(fin);
        setFace(i, 'front'); play('flip', { rate: .9 + fin * .06 });
        if (fin >= 3) play(fin >= 5 ? 'reveal-2' : 'reveal-1', { vol: fin >= 5 ? .9 : .6, rate: RATE_OF[fin] });
        window.setTimeout(() => {
            emit({ x: c.x, y: c.y, n: 8 + fin * fin * 3, c: sp, speed: [60, 200 + fin * 70], life: [.35, .9], size: [2, 5 + fin], g: 80, kind: 1 });
            if (fin >= 3) ring(c.x, c.y, sp[0], cw * (1 + fin * .25), 460, 5);
            if (fin >= 5) { stage.current?.burst(.6); buzz2(80); }
        }, 260);
    };
    const flip = useCallback((i: number, delay = 0) => {
        if (facesRef.current[i] !== 'back') return;
        const p = pulls[i];
        if (i === 9 && bestBig) { at(delay, () => setBigShow(true)); return; }
        const up = p.plan.final > p.plan.start;
        at(delay, () => {
            if (facesRef.current[i] !== 'back') return;
            if (!up) { reveal(i); return; }
            const c = center(i), nt = p.plan.final, sp = tierSpark(nt);
            setFace(i, 'promo'); setTiers(ts => ts.map((t, k) => (k === i ? nt : t)));
            play('promote', { rate: RATE_OF[nt], vol: .8 });
            bolt(c.x + (Math.random() - .5) * 120, -20, c.x, c.y, sp[0], 280, nt >= 5 ? 6 : 4);
            ring(c.x, c.y, sp[0], cw * 1.6, 420, 5); emit({ x: c.x, y: c.y, n: 18 + nt * 5, c: sp, speed: [60, 300], life: [.3, .8], size: [2, 7], kind: 1 });
            if (nt >= 5) buzz2(80);
            window.setTimeout(() => reveal(i), 520);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pulls, bestBig]);
    const flipAll = useCallback(() => { let d = 0; for (let i = 0; i < 9; i++) if (facesRef.current[i] === 'back') { flip(i, d); d += pulls[i].plan.final > pulls[i].plan.start ? 330 : 150; } }, [flip, pulls]);
    const flipNext = useCallback(() => {
        const i = facesRef.current.findIndex((f, k) => f === 'back' && (k < 9 || facesRef.current.slice(0, 9).every(x => x === 'front')));
        if (i >= 0) flip(i);
    }, [flip]);

    useEffect(() => {
        const key = (e: KeyboardEvent) => {
            if (bigShow) return;
            if (look !== null) { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setLook(null); } return; }
            if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flipNext(); }
            else if (e.key === 'a' || e.key === 'A') flipAll();
            else if (e.key === 'Escape' && all) onDone();
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [bigShow, look, flipNext, flipAll, all, onDone]);

    let k = 0;
    const lw = Math.round(Math.min(340, W * .7, (H * .62) / 1.5));

    return (
        <div ref={root} data-ten className="g2" style={{ position: 'fixed', inset: 0, zIndex: 590, background: NIGHT, overflowY: 'auto' }}>
            <style>{GACHA_CSS}{CSS2}</style>
            <div style={{ position: 'fixed', left: bg.left, top: bg.top, width: bg.width, height: bg.height, background: `center / 100% 100% no-repeat url(${shrine.bg})`, filter: 'brightness(.4) saturate(.85)', zIndex: 0 }} />
            <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, rgba(6,4,14,.25) 20%, rgba(4,3,10,.88) 100%)', zIndex: 0 }} />

            <div style={{ position: 'relative', zIndex: 2, minHeight: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 18px)', gap: W < 620 ? 12 : 18 }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: '.5em', color: GOLD }}>{shrine.name}</div>
                    <div style={{ fontFamily: serif, fontWeight: 900, letterSpacing: '.4em', fontSize: W < 620 ? 20 : 26, color: CREAM, textShadow: `0 0 18px ${GOLD}`, marginTop: 2 }}>{all ? W2.result : W2.ten}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap }}>
                    {rows.map((n, r) => (
                        <div key={r} style={{ display: 'flex', gap }}>
                            {Array.from({ length: n }, () => {
                                const i = k++, p = pulls[i], f = faces[i], last = i === 9;
                                const canTap = f === 'back' && (!last || nine);
                                return (
                                    <div key={i} ref={el => { slots.current[i] = el; }} data-card={i} data-face={f} onClick={() => { if (f === 'front') { play('tap'); setLook(i); } else if (canTap) flip(i); }}
                                        style={{ width: cw, height: cw * 1.5, position: 'relative', cursor: f === 'front' || canTap ? 'pointer' : 'default', borderRadius: cw * .06, ['--au' as string]: tierCss(tiers[i], .9), animation: last && nine && f === 'back' ? 'g2-aura 1.1s ease-in-out infinite' : undefined, opacity: last && !nine && f === 'back' ? .62 : 1, transition: 'opacity .3s' } as React.CSSProperties}>
                                        {f !== 'wait' && (
                                            <div style={{ animation: 'g2-pop .34s cubic-bezier(.2,1.4,.4,1) both', transform: f === 'promo' ? 'scale(1.1)' : undefined }}>
                                                <div style={{ transform: f === 'promo' ? 'scale(1.1) translateY(-6px)' : undefined, transition: 'transform .2s' }}>
                                                    <FlipCard w={cw} on={f === 'front'}
                                                        back={<CardBack w={cw} tier={tiers[i]} hot={f === 'promo' || tiers[i] >= 4} label={last && cw >= 90 ? W2.last : undefined} />}
                                                        front={f === 'front' || f === 'promo' ? <MonCard mon={p.mon} w={cw} stars={p.stars} isNew={p.isNew} up={p.up} /> : null} />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
                {dex && <div style={{ width: '100%' }}><DexEntry news={news} count={dexCount} total={total} label={W2.dexIn} /></div>}
                <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 420, minHeight: 50 }}>
                    {!nine && <button data-flipall className="g2-btn" onClick={() => { play('tap'); flipAll(); }} style={btn(true)}>{W2.flipAll}</button>}
                    {nine && !all && <div style={{ flex: 1, textAlign: 'center', alignSelf: 'center', fontFamily: serif, fontWeight: 900, letterSpacing: '.4em', color: CREAM, animation: 'g2-blink 1.2s ease-in-out infinite' }}>{W2.last}</div>}
                    {all && <button data-close className="g2-btn" onClick={() => { play('tap'); onDone(); }} style={btn(false)}>{W2.close}</button>}
                    {all && onAgain && <button data-again className="g2-btn" disabled={!canAgain} onClick={onAgain} style={btn(true)}>{W2.again} {W2.ten}</button>}
                </div>
                {all && <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,246,200,.5)' }}>{W2.tapCard}</div>}
            </div>

            {/* 1枚を大きく見る */}
            {look !== null && (
                <div data-look onClick={() => setLook(null)} style={{ position: 'fixed', inset: 0, zIndex: 620, background: 'rgba(4,3,10,.86)', backdropFilter: 'blur(6px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, animation: 'g2-fade .2s ease-out both' }}>
                    <div onClick={e => e.stopPropagation()} style={{ animation: 'g2-pop .3s cubic-bezier(.2,1.3,.4,1) both' }}>
                        <MonCard mon={pulls[look].mon} w={lw} stars={pulls[look].stars} isNew={pulls[look].isNew} up={pulls[look].up} tilt />
                    </div>
                    {note?.(pulls[look]) && <div style={{ padding: '8px 14px', borderRadius: 12, border: '1px solid rgba(246,200,95,.45)', background: 'rgba(14,10,24,.8)', fontSize: 12.5, fontWeight: 800, color: CREAM, maxWidth: 340, textAlign: 'center', lineHeight: 1.6 }}>{note(pulls[look])}</div>}
                    <button className="g2-btn" style={{ ...btn(false), flex: 'none', padding: '11px 40px' }}>{W2.close}</button>
                </div>
            )}

            {bigShow && <Summon pull={best} shrine={shrine} dexCount={dexCount} total={total} banner={W2.last} noDex note={note} onDone={() => { setBigShow(false); setTiers(ts => ts.map((t, i) => (i === 9 ? best.plan.final : t))); setFace(9, 'front'); }} />}
        </div>
    );
}

const btn = (main: boolean): React.CSSProperties => ({
    flex: 1, padding: '13px 10px', borderRadius: 14, fontWeight: 900, fontSize: 15, letterSpacing: '.16em', fontFamily: serif,
    color: main ? '#2A1A02' : CREAM, background: main ? `linear-gradient(180deg, #FFF3B0, ${GOLD} 55%, #B8941E)` : 'rgba(20,16,34,.7)',
    border: main ? '1px solid #FFF6C8' : '1px solid rgba(255,246,200,.35)', boxShadow: main ? '0 4px 0 #6B4E0A, 0 0 18px rgba(246,200,95,.45)' : 'none', backdropFilter: 'blur(4px)',
});
