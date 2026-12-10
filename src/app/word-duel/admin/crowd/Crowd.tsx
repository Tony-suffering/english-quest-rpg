'use client';
/* eslint-disable @next/next/no-img-element */

import { useMemo } from 'react';

/**
 * 背後の群れ(2026-12-10 本人「モンスターがワイワイ背後でやって楽しい感じの遊びもありな気がする。スロットやモンストと連動して」)。
 * 台やカードの後ろに、集めたモンスターが並ぶ。台の出来事(mood)に合わせて全員が反応する。お試し版
 *   idle  それぞれ勝手に揺れる      stir  予告の色でざわつく     reach  全員が真ん中へ身を乗り出す
 *   win   跳ねて喜ぶ               rush  拍に合わせて踊る       miss   何匹かがっかりして沈む
 *   parade(群予告) 群れの一部が画面を走って横切る。出たら熱い
 */
export type Mood = 'idle' | 'stir' | 'reach' | 'win' | 'rush' | 'miss';
export type Heat = 'none' | 'white' | 'blue' | 'green' | 'red' | 'gold' | 'rainbow';
export type Mon = { id: string; img: string };

const HEAT: Record<Heat, string> = { none: 'transparent', white: '#FFFFFF', blue: '#3B82F6', green: '#22C55E', red: '#EF4444', gold: '#F6C85F', rainbow: '#F6C85F' };
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

const CSS = `
.cr-root { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.cr-m { position: absolute; transform-origin: 50% 100%; transition: transform .45s cubic-bezier(.3,1.6,.5,1), filter .4s; }
.cr-in { width: 100%; height: 100%; object-fit: contain; transform-origin: 50% 100%; animation: var(--idle) var(--dur) ease-in-out var(--del) infinite; filter: drop-shadow(0 4px 6px rgba(0,0,0,.45)); }
@keyframes cr-bob { 0%,100% { transform: translateY(0) scaleY(1) } 50% { transform: translateY(-5%) scaleY(1.03) } }
@keyframes cr-sway { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(4deg) } }
@keyframes cr-hop { 0%,70%,100% { transform: translateY(0) scale(1,1) } 78% { transform: translateY(0) scale(1.08,.9) } 88% { transform: translateY(-14%) scale(.95,1.06) } }
@keyframes cr-peek { 0%,60%,100% { transform: translateX(0) rotate(0) } 70%,85% { transform: translateX(calc(var(--dx) * 6%)) rotate(calc(var(--dx) * 7deg)) } }
.cr-root[data-mood=stir] .cr-in { animation: cr-jit .22s linear var(--del) infinite; }
@keyframes cr-jit { 0%,100% { transform: translate(0,0) } 25% { transform: translate(-2%,-2%) } 75% { transform: translate(2%,-1%) } }
.cr-root[data-mood=reach] .cr-m { transform: translateY(-7%) rotate(calc(var(--dx) * 9deg)) scale(1.1); }
.cr-root[data-mood=reach] .cr-in { animation: cr-lean .6s ease-in-out var(--del) infinite; }
@keyframes cr-lean { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3%) } }
.cr-root[data-mood=win] .cr-in { animation: cr-jump .42s cubic-bezier(.3,.7,.4,1) var(--del2) infinite alternate; }
@keyframes cr-jump { 0% { transform: translateY(0) scale(1.06,.92) } 100% { transform: translateY(-34%) scale(.96,1.05) rotate(calc(var(--dx) * 6deg)) } }
.cr-root[data-mood=rush] .cr-in { animation: cr-dance .94s ease-in-out var(--beat) infinite; }
.cr-root[data-mood=rush] .cr-m[data-row="2"] { transform: scale(1.12) translateY(-4%); }
@keyframes cr-dance { 0% { transform: rotate(-10deg) translateY(0) } 25% { transform: rotate(0) translateY(-12%) } 50% { transform: rotate(10deg) translateY(0) } 75% { transform: rotate(0) translateY(-12%) } 100% { transform: rotate(-10deg) translateY(0) } }
.cr-root[data-mood=miss] .cr-m[data-sad="1"] { transform: translateY(14%) scale(1.04,.82); filter: saturate(.35) brightness(.75); }
.cr-root[data-mood=miss] .cr-m[data-sad="1"] .cr-in { animation: none; }
.cr-glow { position: absolute; left: -10%; right: -10%; bottom: -10%; height: 75%; opacity: 0; transition: opacity .35s; background: radial-gradient(ellipse at 50% 100%, var(--hc) 0%, transparent 65%); mix-blend-mode: screen; }
.cr-glow[data-on="1"] { opacity: .55; animation: cr-pulse .9s ease-in-out infinite; }
.cr-glow[data-rb="1"] { background: conic-gradient(from 0deg at 50% 100%, #ef4444, #f59e0b, #facc15, #22c55e, #3b82f6, #a855f7, #ef4444); opacity: .5; animation: cr-spin 2.4s linear infinite; filter: blur(30px); }
@keyframes cr-pulse { 0%,100% { opacity: .35 } 50% { opacity: .7 } }
@keyframes cr-spin { to { transform: rotate(360deg) } }
.cr-run { position: absolute; left: 0; transform-origin: 50% 100%; animation: cr-run var(--rt) linear var(--rd) both; }
.cr-run img { width: 100%; height: 100%; object-fit: contain; animation: cr-step .18s ease-in-out infinite alternate; filter: drop-shadow(0 6px 8px rgba(0,0,0,.5)); }
@keyframes cr-run { 0% { transform: translateX(-30vw) } 100% { transform: translateX(130vw) } }
@keyframes cr-step { 0% { transform: translateY(0) rotate(-6deg) } 100% { transform: translateY(-14%) rotate(6deg) } }
.cr-lines { position: absolute; left: 0; right: 0; height: 30%; background: repeating-linear-gradient(90deg, transparent 0 40px, rgba(255,255,255,.35) 40px 44px); opacity: 0; animation: cr-lines 1.6s ease-out both; }
@keyframes cr-lines { 0% { opacity: 0; transform: translateX(0) } 15% { opacity: .5 } 100% { opacity: 0; transform: translateX(-160px) } }
`;

export default function Crowd({ mons, mood, heat = 'none', parade = 0, top = 30, bottom = 0 }: {
    mons: Mon[];
    mood: Mood;
    heat?: Heat;
    /** 群予告: 値が変わるたびに走る */
    parade?: number;
    /** 群れが立つ帯(画面の下から何%〜何%) */
    top?: number;
    bottom?: number;
}) {
    // 3列(奥・中・手前)。奥ほど小さく暗い。並びは毎回同じ(数が変わっても崩れない)
    const layout = useMemo(() => {
        const r = rng(7);
        const rows = [Math.ceil(mons.length * .42), Math.ceil(mons.length * .33)];
        return mons.map((m, i) => {
            const row = i < rows[0] ? 0 : i < rows[0] + rows[1] ? 1 : 2;
            const inRow = row === 0 ? rows[0] : row === 1 ? rows[1] : mons.length - rows[0] - rows[1];
            const k = row === 0 ? i : row === 1 ? i - rows[0] : i - rows[0] - rows[1];
            const x = ((k + .5) / Math.max(1, inRow)) * 100 + (r() - .5) * (60 / Math.max(1, inRow));
            const size = [15, 20, 27][row] * (.85 + r() * .3);
            const y = [top * .62, top * .32, 0][row] + bottom + r() * 3;
            return { m, row, x, size, y, dx: x < 50 ? 1 : -1, idle: ['cr-bob', 'cr-sway', 'cr-hop', 'cr-peek'][Math.floor(r() * 4)], dur: 1.6 + r() * 1.8, del: -r() * 3, del2: (r() * .3).toFixed(2), sad: r() < .4, flip: r() < .5 };
        });
    }, [mons, top, bottom]);
    const runners = useMemo(() => { const r = rng(parade + 3); return mons.slice(0, Math.min(14, mons.length)).map((m, i) => ({ m, y: 8 + r() * 26, size: 14 + r() * 10, rt: 1.1 + r() * .5, rd: i * .07 + r() * .12 })); }, [mons, parade]);

    return (
        <div className="cr-root" data-crowd data-mood={mood} style={{ ['--hc' as string]: HEAT[heat] }}>
            <style>{CSS}</style>
            <div className="cr-glow" data-on={heat !== 'none' ? '1' : '0'} data-rb={heat === 'rainbow' ? '1' : '0'} />
            {layout.map((p, i) => (
                <div key={p.m.id + i} className="cr-m" data-row={p.row} data-sad={p.sad ? '1' : '0'} style={{ left: `calc(${p.x}% - ${p.size / 2}vw)`, bottom: `${p.y}%`, width: `${p.size}vw`, maxWidth: p.size * 5.2, height: `${p.size}vw`, maxHeight: p.size * 5.2, zIndex: p.row * 100 + Math.round(100 - p.y), filter: p.row === 0 ? 'brightness(.62) saturate(.8) blur(.4px)' : p.row === 1 ? 'brightness(.82)' : undefined, ['--dx' as string]: p.dx }}>
                    <img className="cr-in" src={p.m.img} alt="" style={{ ['--idle' as string]: p.idle, ['--dur' as string]: `${p.dur}s`, ['--del' as string]: `${p.del}s`, ['--del2' as string]: `${p.del2}s`, ['--beat' as string]: `${(i % 2) * -.47}s`, scale: p.flip ? '-1 1' : undefined }} />
                </div>
            ))}
            {parade > 0 && (
                <div key={parade} data-parade style={{ position: 'absolute', inset: 0, zIndex: 900 }}>
                    <div className="cr-lines" style={{ bottom: '12%' }} />
                    {runners.map((p, i) => (
                        <div key={i} className="cr-run" style={{ bottom: `${p.y}%`, width: `${p.size}vw`, height: `${p.size}vw`, maxWidth: p.size * 5.2, maxHeight: p.size * 5.2, ['--rt' as string]: `${p.rt}s`, ['--rd' as string]: `${p.rd}s` }}>
                            <img src={p.m.img} alt="" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
