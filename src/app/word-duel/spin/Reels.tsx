'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { slotFx } from '../quest/Fx';
import { tx } from '../quest/MonKit';

/** 台の上の帯の文字。flash は日本語のまま持ち、出すときに今の言葉にする */
const flashText = (f: string) => f === 'リーチ' ? tx(f, 'REACH') : f === 'スーパーリーチ' ? tx(f, 'SUPER REACH') : f === '復活' ? tx(f, 'REVIVAL') : f;

/**
 * スロットの台(窓が3つ)。単語スロット(/word-duel/spin)・旅の「言の葉スロット」・野生との勝負・判定の1戦で同じ台を回す。
 *   窓は縦に流れる(絵の帯が上から下へ)。左 → 中 → 右の順に止まる
 *   リーチ: 左と中がそろうと、右だけ長く回る。枠が脈を打つ
 *   スーパーリーチ: 相棒が画面を横切って、右の窓がさらにゆっくりになる
 *   復活: いちど外れで止まったあと、もう一度だけ回って、そろう
 * 結果(何がそろうか)は呼ぶ側が決めて run に渡す。この部品は見せ方だけ。
 */
export type Sym = { id: string; img: string };
export type SlotRes = { kind: 'jack' | 'reach' | 'miss'; reels: [Sym, Sym, Sym]; sup?: boolean; revive?: boolean };
export type ReelsHandle = { run: (res: SlotRes, fast?: boolean) => Promise<void>; busy: () => boolean };

/** 結果を決める。pJack = 大当たりの確率、pReach = 外れのときにリーチまで行く確率、want = そろえる絵(無ければ pool から) */
export function rollSlot(pool: Sym[], pJack: number, pReach: number, want?: Sym, forceReach = false): SlotRes {
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    const other = (a: Sym) => { if (pool.length < 2) return a; let x = pick(), n = 0; while (x.id === a.id && n++ < 20) x = pick(); return x; };
    const a = want || pick();
    const jack = Math.random() < pJack;
    if (jack) return { kind: 'jack', reels: [a, a, a], sup: Math.random() < .6, revive: Math.random() < .14 };
    if (forceReach || Math.random() < pReach) return { kind: 'reach', reels: [a, a, other(a)], sup: Math.random() < .28 };
    const b = other(a);
    return { kind: 'miss', reels: [a, b, pick()] };
}

const GOLD = '#F6C85F';
const Reels = forwardRef<ReelsHandle, { strip: Sym[]; size?: number; cutin?: string; sfx?: (n: string) => void; idle?: [Sym, Sym, Sym]; compact?: boolean }>(function Reels({ strip, size = 96, cutin, sfx, idle, compact }, ref) {
    const first = idle || [strip[0], strip[1 % strip.length], strip[2 % strip.length]];
    const [shown, setShown] = useState<Sym[]>(first);
    const [spin, setSpin] = useState([false, false, false]);
    const [reach, setReach] = useState(false);
    const [sup, setSup] = useState(false);
    const [flash, setFlash] = useState<string | null>(null);
    const [win, setWin] = useState(false);
    const [slow, setSlow] = useState(false);
    const running = useRef(false);
    const box = useRef<HTMLDivElement>(null);
    const timers = useRef<number[]>([]);
    useEffect(() => () => { timers.current.forEach(t => window.clearTimeout(t)); }, []);
    const wait = (ms: number) => new Promise<void>(r => { timers.current.push(window.setTimeout(r, ms)); });

    useImperativeHandle(ref, () => ({
        busy: () => running.current,
        run: async (res, fast) => {
            if (running.current) return;
            running.current = true;
            const stop = (i: number, s: Sym) => { setShown(v => v.map((m, k) => (k === i ? s : m))); setSpin(v => v.map((b, k) => (k === i ? false : b))); sfx?.('click'); };
            setWin(false); setReach(false); setSup(false); setSlow(false); setFlash(null);
            setSpin([true, true, true]); sfx?.('draw');
            await wait(fast ? 260 : 420); stop(0, res.reels[0]);
            await wait(fast ? 220 : 380); stop(1, res.reels[1]);
            const isReach = res.kind !== 'miss';
            if (!isReach) { await wait(fast ? 220 : 380); stop(2, res.reels[2]); await wait(120); running.current = false; return; }
            setReach(true); setFlash('リーチ'); sfx?.('ward'); slotFx(box.current, 'reach');
            await wait(fast ? 700 : 1000);
            if (res.sup) { setSup(true); setSlow(true); setFlash('スーパーリーチ'); sfx?.('swing'); slotFx(box.current, 'super'); await wait(fast ? 1200 : 1900); }
            else await wait(fast ? 500 : 800);
            // 復活は、いちど外れの絵で止めてから
            if (res.kind === 'jack' && res.revive) {
                const off = strip.find(s => s.id !== res.reels[0].id) || res.reels[2];
                stop(2, off); setReach(false); setSup(false); setFlash(null); sfx?.('die');
                await wait(700);
                setFlash('復活'); setReach(true); setSpin([false, false, true]); sfx?.('heal'); slotFx(box.current, 'revive');
                await wait(900);
            }
            stop(2, res.reels[2]); setSlow(false); setSup(false);
            if (res.kind === 'jack') { setWin(true); setFlash(null); slotFx(box.current, 'jack'); } else { setReach(false); setFlash(null); }
            await wait(160);
            running.current = false;
            // 当たりの光は、少し残してから消す
            if (res.kind === 'jack') timers.current.push(window.setTimeout(() => { setWin(false); setReach(false); }, 2600));
        },
    }), [strip, sfx]);

    const pad = compact ? 6 : 10, gap = compact ? 5 : 8;
    return (
        <div ref={box} data-reels data-reach={reach ? 1 : 0} style={{ position: 'relative', display: 'flex', gap, padding: pad, borderRadius: compact ? 14 : 20, background: 'linear-gradient(180deg, #3A2A10, #1A1206)', border: `${compact ? 2 : 3}px solid ${reach || win ? '#FFF6C8' : GOLD}`, boxShadow: reach || win ? `0 0 ${compact ? 22 : 40}px ${GOLD}, inset 0 0 24px rgba(246,200,95,.35)` : '0 10px 28px rgba(0,0,0,.55), inset 0 0 18px rgba(0,0,0,.6)', animation: reach ? 'rl-beat .5s ease-in-out infinite' : undefined, width: 'fit-content', margin: '0 auto' }}>
            <style>{CSS}</style>
            {shown.map((m, i) => {
                const lit = (reach && i < 2) || win;
                return (
                    <div key={i} data-reel={i} style={{ width: size, height: Math.round(size * 1.06), borderRadius: compact ? 9 : 14, overflow: 'hidden', position: 'relative', flex: 'none', background: lit ? 'radial-gradient(circle at 50% 40%, #FFF6C8, #F6C85F 55%, #8A6A1C)' : 'radial-gradient(circle at 50% 35%, #FFFDF2, #E9DCB8 70%, #C9B98A)', border: `2px solid ${lit ? '#fff' : '#5A4310'}`, boxShadow: 'inset 0 6px 12px rgba(0,0,0,.35), inset 0 -6px 12px rgba(0,0,0,.25)' }}>
                        {spin[i] ? (
                            // 絵の帯が上から下へ流れる(同じ帯を2本つないで、切れ目なく)
                            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, animation: `rl-roll ${i === 2 && slow ? .9 : .26}s linear infinite`, filter: i === 2 && slow ? 'none' : 'blur(1.6px)' }}>
                                {[...strip.slice(0, 6), ...strip.slice(0, 6)].map((s, k) => (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img key={k} src={s.img} alt="" style={{ display: 'block', width: size, height: Math.round(size * 1.06), objectFit: 'contain', padding: '6%', boxSizing: 'border-box' }} />
                                ))}
                            </div>
                        ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={`${m.id}-${i}`} src={m.img} alt="" style={{ position: 'absolute', inset: '6%', width: '88%', height: '88%', objectFit: 'contain', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.45))', animation: 'rl-land .3s cubic-bezier(.2,1.7,.4,1)' }} />
                        )}
                        {/* 窓の上と下の影(奥に回っている感じ) */}
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.34), transparent 24%, transparent 76%, rgba(0,0,0,.34))', pointerEvents: 'none' }} />
                    </div>
                );
            })}
            {flash && <div style={{ position: 'absolute', left: 0, right: 0, top: compact ? -13 : -17, textAlign: 'center', pointerEvents: 'none', zIndex: 3 }}><span key={flash} style={{ display: 'inline-block', padding: compact ? '0 10px' : '2px 18px', borderRadius: 99, background: flash === '復活' ? '#15803D' : flash === 'スーパーリーチ' ? 'linear-gradient(90deg, #B91C1C, #F59E0B, #B91C1C)' : '#B91C1C', color: '#fff', border: '2px solid #FFF6C8', fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', fontWeight: 900, fontSize: compact ? 13 : 18, letterSpacing: compact ? 3 : 6, animation: 'rl-pop .3s cubic-bezier(.2,1.6,.4,1) both, rl-beat .5s .3s ease-in-out infinite', boxShadow: '0 0 20px #EF4444', whiteSpace: 'nowrap' }}>{flashText(flash)}</span></div>}
            {/* スーパーリーチ: 相棒が横切る */}
            {sup && cutin && (
                <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: size * 1.5, marginTop: -size * .75, overflow: 'hidden', pointerEvents: 'none', zIndex: 2, borderRadius: 12 }}>
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, transparent, rgba(185,28,28,.55) 20%, rgba(245,158,11,.55) 80%, transparent)', animation: 'rl-band .35s ease-out both' }} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cutin} alt="" style={{ position: 'absolute', top: '4%', height: '92%', width: 'auto', left: 0, filter: 'drop-shadow(0 0 14px #FFF6C8)', animation: 'rl-dash 1.7s cubic-bezier(.2,.8,.3,1) both' }} />
                </div>
            )}
        </div>
    );
});
export default Reels;

const CSS = `
@keyframes rl-roll { from { transform: translateY(-50%); } to { transform: translateY(0); } }
@keyframes rl-land { 0% { transform: translateY(-26%) scale(1.08); } 100% { transform: none; } }
@keyframes rl-beat { 0%,100% { transform: scale(1); } 50% { transform: scale(1.04); } }
@keyframes rl-pop { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: scale(1); } }
@keyframes rl-band { from { opacity: 0; transform: scaleY(.2); } to { opacity: 1; transform: none; } }
@keyframes rl-dash { 0% { transform: translateX(-120%) scaleX(-1); } 35% { transform: translateX(18%) scaleX(-1); } 70% { transform: translateX(30%) scaleX(-1); } 100% { transform: translateX(240%) scaleX(-1); } }
`;
