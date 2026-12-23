'use client';
/**
 * 野生が飛び出す場面(2026-12-22 作り直し)。前は黒い幕に金の帯が2本で、相手の居場所も 次の戦いとのつながりも無かった。
 * 戦う場所がそのまま開く → 草の奥で影がゆれる → 跳び出して着地 → 名前。そのまま戦いの立ち位置へ動いて、同じ絵の上で戦いが始まる。
 * out = 次の画面(Hunt など)が下に立った合図。立ち位置が見つかれば そこへ動き、無ければ ふっと消える。
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { burst, fxEl, shake } from './Fx';
import { snd } from './FxSound';

export type EncMon = { name: string; img: string; el: string; color: string; lv: number; no: number; trait?: string; rarity: string };
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const ROUGH: Record<string, string> = { rare: 'めずらしい', legend: '伝説', myth: '神話' };

/** 1束の草。葉を曲線で描く(まるい板に見えていた) */
const blades = (seed: number, n: number, w: number, h: number) => Array.from({ length: n }, (_, i) => {
    const r = (k: number) => { const v = Math.sin((seed + 1) * 97.3 + i * 41.7 + k * 13.1) * 43758.5; return v - Math.floor(v); };
    const x = (i + .5) / n * w + (r(1) - .5) * w / n, tall = h * (.55 + r(2) * .45), lean = (r(3) - .5) * h * .55, b = w / n * (.5 + r(4) * .35);
    return `M${(x - b).toFixed(1)} ${h} Q${(x - b * .3 + lean * .25).toFixed(1)} ${(h - tall * .6).toFixed(1)} ${(x + lean).toFixed(1)} ${(h - tall).toFixed(1)} Q${(x + b * .9 + lean * .25).toFixed(1)} ${(h - tall * .5).toFixed(1)} ${(x + b).toFixed(1)} ${h}Z`;
});
const FRONT = blades(3, 120, 1600, 200), MID = blades(21, 130, 1600, 170), BACK = blades(8, 150, 1600, 150);
export const TUFT = blades(5, 15, 60, 30);

const Shade = ({ id, top, low }: { id: string; top: string; low: string }) => <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient><linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={low} stopOpacity="0" /><stop offset=".7" stopColor={low} /></linearGradient></defs>;
/** 手前の草。根もとから画面の下までは 同じ暗い色でつなぐ(切れ目を見せない) */
const Grass = ({ cls, id, top, low, path, dur, at }: { cls: string; id: string; top: string; low: string; path: string[]; dur: string; at: string }) => <div className={`en-grass ${cls}`} style={{ animationDuration: `${dur}, .55s`, animationDelay: `0s, ${at}` }}><svg viewBox="0 0 1600 200" preserveAspectRatio="none"><Shade id={id} top={top} low={low} /><rect y="90" width="1600" height="111" fill={`url(#${id}b)`} /><path d={path.join('')} fill={`url(#${id})`} /></svg><i style={{ background: `linear-gradient(180deg, ${low}, rgba(5,8,4,.96) 40%)` }} /></div>;

/** 奥・中・手前の [葉先, 根もと] */
const TONE = { green: ['#2E6B3A', '#0C2213', '#4A9A48', '#0D2614', '#2B6B34', '#050E08'], gold: ['#8A6A2A', '#2A1B0A', '#D0A24A', '#33210C', '#8F6526', '#120B04'], silver: ['#5B76A8', '#101B38', '#C3D5F2', '#14203F', '#6C86B8', '#060B18'] };

export default function Encounter({ mon, bg, grass, shy, fresh, prefix, long, out, onGone }: { mon: EncMon; bg: string; /** 草むらの色。空なら 地面の光だけ */ grass: '' | keyof typeof TONE; shy: boolean; /** 図鑑にまだいない */ fresh: boolean; prefix: string; long: boolean; out: boolean; onGone: () => void }) {
    const root = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null), gone = useRef(onGone); gone.current = onGone;
    const tn = TONE[grass || 'green'], el = fxEl(mon.el), big = mon.rarity === 'legend' || mon.rarity === 'myth', T = long ? 1 : .8;   // 見たことのある相手は 2割 早く
    useEffect(() => {
        const t = window.setTimeout(() => { const r = img.current?.parentElement?.getBoundingClientRect(); if (!r) return; burst({ x: r.left + r.width / 2, y: r.bottom }, grass === 'green' ? 'grass' : el, big ? 2 : 1); shake(body.current, big ? 2 : 1); snd('stomp'); snd('grass-hit', 40, { vol: .6 }); /* 着地の音(前は無音で跳び出していた) */ }, 900 * T);
        return () => window.clearTimeout(t);
    }, [T, big, el, grass]);
    useLayoutEffect(() => {
        if (!out) return;
        const a = img.current, to = document.querySelector('[data-hunt-mon]'), r = root.current; let ms = 0;
        if (a && to) {
            const p = a.getBoundingClientRect(), q = to.getBoundingClientRect(); ms = 300;
            a.getAnimations().forEach(x => x.finish()); a.style.transformOrigin = '50% 50%';   // 足もと中心のまま縮めると 行き先とずれて 二重に見える
            a.animate([{ translate: '0 0', scale: '1' }, { translate: `${q.left + q.width / 2 - p.left - p.width / 2}px ${q.top + q.height / 2 - p.top - p.height / 2}px`, scale: String(q.width / p.width) }], { duration: ms, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
        }
        (to as HTMLElement | null)?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms });   // 動いている間 先に立っている絵は隠す
        r?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: ms, fill: 'forwards' });
        const t = window.setTimeout(() => gone.current(), ms + 210); return () => window.clearTimeout(t);
    }, [out]);
    const v = { ['--t' as string]: T } as React.CSSProperties, d = (s: number) => `${(s * T).toFixed(2)}s`;
    return (
        <div ref={root} data-enc={out ? 'out' : 'in'} style={{ ...v, position: 'fixed', inset: 0, zIndex: 120, overflow: 'hidden', color: '#FFF8E2', animation: `en-iris ${d(.42)} cubic-bezier(.6,0,.2,1) both` }}>
            <style>{CSS}</style>
            {/* ゆれるのは中身だけ。背景は外へはみ出させて ゆれても ふちに地図を見せない */}
            <div ref={body} style={{ position: 'absolute', inset: 0 }}>
            <div style={{ position: 'absolute', inset: -24, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: '50% 38%', animation: `en-scene ${d(1.15)} cubic-bezier(.2,.7,.2,1) both` }} />
            <div style={{ position: 'absolute', inset: -24, background: 'linear-gradient(180deg, rgba(8,6,2,.5), rgba(8,6,2,0) 14%, rgba(8,6,2,0) 44%, rgba(8,6,2,.85) 72%, rgba(8,6,2,.95))' }} />
            {/* 主役だけに落ちる光 */}
            <div style={{ position: 'absolute', left: '50%', top: '37%', width: 'min(620px, 150vw)', height: 'min(620px, 150vw)', translate: '-50% -50%', background: `radial-gradient(circle, ${big ? '#F6C85F' : mon.color}88, transparent 62%)`, opacity: 0, animation: `en-glow ${d(.6)} ${d(.62)} ease-out both` }} />
            <div className="en-stage">
                {grass && <svg className="en-back" viewBox="0 0 1600 150" preserveAspectRatio="none" style={{ animationDelay: d(.7) }}><Shade id="en-g0" top={tn[0]} low={tn[1]} /><path d={BACK.join('')} fill="url(#en-g0)" /></svg>}
                <div className="en-shadow" style={{ animationDelay: d(.86) }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={img} src={mon.img} alt="" className="en-mon" style={{ animationDuration: d(1.12) }} />
                {grass ? <><Grass cls="en-mid" id="en-g1" top={tn[2]} low={tn[3]} path={MID} dur={d(.19)} at={d(.62)} /><Grass cls="en-front" id="en-g2" top={tn[4]} low={tn[5]} path={FRONT} dur={d(.16)} at={d(.58)} /></>
                    : [0, 1].map(i => <span key={i} className="en-ring" style={{ borderColor: mon.color, animationDelay: d(.86 + i * .14) }} />)}
            </div>
            <div className="en-name">
                <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 4, color: '#E8D9A8', animation: `en-up .34s ${d(1.02)} both` }}>{shy ? '色違いの' : prefix}</div>
                <div style={{ margin: '3px 0 9px', fontFamily: serif, fontWeight: 900, fontSize: 'min(40px, 9.6vw)', lineHeight: 1.15, letterSpacing: 4, textShadow: '0 2px 12px rgba(0,0,0,.8)', color: big || shy ? '#FFE9A8' : '#FFF8E2', animation: `en-wipe .42s ${d(1.06)} cubic-bezier(.3,.8,.3,1) both` }}>{mon.name}</div>
                <div style={{ width: 'min(300px, 72vw)', height: 1.5, margin: '0 auto', background: `linear-gradient(90deg, transparent, ${mon.color}, transparent)`, animation: `en-rule .4s ${d(1.1)} both` }} />
                <div data-enc-dex={fresh ? 'new' : 'got'} style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 10, fontSize: 12.5, fontWeight: 700, color: '#D9CBA0', animation: `en-up .34s ${d(1.18)} both` }}>
                    <span><b style={{ color: mon.color }}>{mon.el}</b> Lv {mon.lv}</span>
                    {mon.trait && <span>{mon.trait}</span>}
                    {ROUGH[mon.rarity] && <b style={{ color: '#FFE9A8' }}>{ROUGH[mon.rarity]}</b>}
                    <span style={fresh ? { color: '#FFF8E2' } : { opacity: .75 }}>図鑑 {String(mon.no).padStart(3, '0')}{fresh ? ' はじめて' : ''}</span>
                </div>
            </div>
            </div>
        </div>
    );
}

const CSS = `
.en-stage { position: absolute; left: 50%; top: 37%; width: min(280px, 32vh, 70vw); aspect-ratio: 1; translate: -50% -50% }
.en-mon { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; transform-origin: 50% 92%; animation: en-leap linear both }
.en-shadow { position: absolute; left: 14%; right: 14%; bottom: -3%; height: 12%; border-radius: 50%; background: radial-gradient(rgba(0,0,0,.6), transparent 68%); animation: en-in .16s both }
.en-grass, .en-back { position: absolute; left: 50%; width: max(108vw, 1250px); translate: -50% 0 }
.en-grass svg { display: block; width: 100%; height: 100%; overflow: visible } .en-grass i { position: absolute; left: 0; right: 0; top: calc(100% - 1px); height: 100vh }
.en-back { bottom: -22%; height: 66%; animation: en-low .5s cubic-bezier(.3,0,.2,1) both }
.en-grass { animation: en-sway linear 4 alternate, en-part cubic-bezier(.5,0,.3,1) forwards; transform-origin: 50% 100% }
.en-mid { bottom: -14%; height: 62% }
.en-front { bottom: -46%; height: 74%; filter: blur(1.5px); animation-direction: alternate-reverse, normal }
.en-ring { position: absolute; left: 0; right: 0; bottom: -10%; height: 26%; border: 2px solid; border-radius: 50%; opacity: 0; animation: en-ring .7s ease-out both }
.en-name { position: absolute; left: 0; right: 0; top: calc(37% + min(158px, 18vh, 40vw)); text-align: center; white-space: nowrap }
[data-enc=out] .en-name, [data-enc=out] .en-grass, [data-enc=out] .en-back, [data-enc=out] .en-shadow { opacity: 0 !important; transition: opacity .18s }
@keyframes en-iris { from { clip-path: circle(0% at 50% 52%) } to { clip-path: circle(120% at 50% 45%) } }
@keyframes en-scene { from { transform: scale(1.32); filter: brightness(.35) saturate(.6) } 55% { filter: brightness(.45) saturate(.7) } to { transform: none; filter: none } }
@keyframes en-glow { from { opacity: 0; transform: scale(.5) } to { opacity: 1; transform: none } }
@keyframes en-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes en-leap {
  0% { transform: translateY(26%) scale(.84); filter: brightness(0) drop-shadow(0 0 7px rgba(255,240,190,.55)) }
  20% { transform: translateY(18%) scale(.84) rotate(-2.5deg); filter: brightness(0) drop-shadow(0 0 7px rgba(255,240,190,.55)) }
  34% { transform: translateY(22%) scale(.84) rotate(2.5deg); filter: brightness(0) drop-shadow(0 0 7px rgba(255,240,190,.55)) }
  48% { transform: translateY(34%) scale(.94, .72); filter: brightness(0) drop-shadow(0 0 7px rgba(255,240,190,.55)); animation-timing-function: cubic-bezier(.1,.7,.4,1) }
  66% { transform: translateY(-20%) scale(.98, 1.08); filter: brightness(.5) drop-shadow(0 0 7px rgba(255,240,190,.4)); animation-timing-function: cubic-bezier(.6,0,.9,.5) }
  80% { transform: translateY(0) scale(1.09, .88); filter: brightness(1.25) drop-shadow(0 6px 10px rgba(0,0,0,.5)); animation-timing-function: ease-out }
  90% { transform: translateY(-2%) scale(.98, 1.03); filter: brightness(1.08) drop-shadow(0 8px 14px rgba(0,0,0,.6)) }
  100% { transform: none; filter: drop-shadow(0 10px 18px rgba(0,0,0,.7)) }
}
@keyframes en-sway { from { transform: skewX(-2.5deg) } to { transform: skewX(2.5deg) } }
@keyframes en-part { from { transform: none; opacity: 1 } 60% { opacity: 1 } to { transform: translateY(150%); opacity: 0 } }
@keyframes en-low { from { opacity: 1 } to { transform: translateY(30%); opacity: 0 } }
@keyframes en-ring { 0% { opacity: 0; transform: scale(.3) } 12% { opacity: .9 } 100% { opacity: 0; transform: scale(1.7) } }
@keyframes en-up { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes en-wipe { from { opacity: 0; clip-path: inset(-20% 50%); letter-spacing: 14px } to { opacity: 1; clip-path: inset(-20% -10%); letter-spacing: 4px } }
@keyframes en-rule { from { transform: scaleX(0) } to { transform: none } }
@media (prefers-reduced-motion: reduce) { [data-enc] *, [data-enc] { animation-duration: .01s !important; animation-delay: 0s !important } }
`;
