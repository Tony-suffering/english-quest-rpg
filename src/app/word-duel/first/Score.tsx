'use client';

import { useEffect, useState } from 'react';
import { snd } from '../quest/FxSound';

/**
 * 章の終わりの判定(2026-12-23 本人「トーイックの点数を測定したり 上がっていく演出をうまく取りこまないと、わくわく感と上達感がない」)。
 * 数字は サイト共通の見積もり(components/toeic/scoreMeter.ts)。昼に取り戻した言葉が「読む」、夜に聞き取った声が「聞く」。
 * 前の章より下がった時は、下がったとは言わずに いまの数字だけ出す。
 */
const MARKS = [600, 730, 860];
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', impact = '"Arial Black", Impact, Arial, sans-serif';
const x = (s: number) => Math.max(0, Math.min(100, (s - 10) / 980 * 100));

export default function Score({ before, after, reading, heard, words, ch, onNext, low, high, n: asked }: { /** 見積もりの幅と、材料になった答えの数。少ないうちは幅が広い */ low: number; high: number; n: number; before: number | null; after: number; reading: number; heard?: [number, number]; words: number; ch: number; onNext: () => void }) {
    const from = before ?? Math.max(10, after - 180), up = before !== null && after > before, [n, setN] = useState(from), [done, setDone] = useState(false);
    useEffect(() => {
        const t0 = performance.now() + 700, ms = 1500; let f = 0, step = 0;   // step = 20点きざみで いくつ越えたか(越えるたびに 小さく鳴らす)
        const run = (t: number) => { const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - (1 - k) ** 3; const s = Math.floor(Math.abs(after - from) * e / 20); if (s > step) { step = s; snd('tick', 0, { vol: .3, rate: .8 + e * .6 }); } setN(Math.round((from + (after - from) * e) / 5) * 5); if (k < 1) f = requestAnimationFrame(run); else { setN(after); setDone(true); if (after > from) snd('super', 0, { vol: .6 }); else snd('chime', 0, { vol: .5 }); } };
        f = requestAnimationFrame(run); return () => cancelAnimationFrame(f);
    }, [from, after]);
    const next = MARKS.find(m => m > after), listening = Math.max(5, after - reading);
    return (
        <div data-score={after} data-score-from={before ?? ''} className="sc">
            <style>{CSS}</style>
            <i className="sc-rays" />
            <div className="sc-in">
                <div className="sc-top">{before === null ? 'はじめての判定' : `第${['一', '二', '三', '四', '五'][ch - 1]}章の判定`}</div>
                <div className="sc-lab">TOEIC 予想</div>
                <div className="sc-num" data-done={done ? 1 : 0}>{done && <><i className="sc-ring" /><i className="sc-ring" style={{ animationDelay: '.18s' }} />{Array.from({ length: 14 }, (_, k) => <i key={k} className="sc-spark" style={{ ['--a' as string]: `${k * 25.7}deg`, ['--r' as string]: `${90 + (k * 37) % 70}px`, animationDelay: `${(k % 4) * .04}s` }} />)}</>}{n}</div>
                {/* 2026-12-25 本人「字がみきれてるし演出もしょぼすぎ」: 上がった分は 数字の横(画面の外に出ていた)でなく、下に大きく出す */}
                <div className="sc-up" data-on={done && up ? 1 : 0}>{up ? <>前の判定から <b>+{after - before!}</b></> : '\u00A0'}</div>
                <div className="sc-bar"><i style={{ width: `${x(n)}%` }} />{MARKS.map(m => <span key={m} data-hit={n >= m ? 1 : 0} style={{ left: `${x(m)}%` }}><em>{m}</em></span>)}</div>
                <div className="sc-two">
                    <div><small>読む</small><b>{reading}</b><span>取り戻した言葉 {words}</span></div>
                    <div><small>聞く</small><b>{listening}</b><span>{heard && heard[1] ? `聞き取れた声 ${heard[0]} / ${heard[1]}` : 'まだ測っていない。読む力からの推定'}</span></div>
                </div>
                <div className="sc-next">{next ? <>つぎの目印 <b>{next}</b> まで あと <b>{next - after}</b></> : <>860 を こえた。あとは 満点まで</>}</div>
                <button data-score-next data-own-sfx className="sc-go" onClick={() => { snd('ok'); onNext(); }}>つぎへ</button>
                <div className="sc-note" data-score-range>答え {asked} 問からの見積もり。いまの幅は {low}〜{high}。答えるほど 狭くなる</div>
                {/* 遊びはじめた人が、あとから くわしく読める入口(2026-12-24 本人「はじめたあとに 詳しくみるボタンで LP の方が親切」) */}
                <a data-score-about className="sc-note" href="/english/home?from=game" target="_blank" rel="noopener" style={{ display: 'block', color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3 }}>このゲームについて 詳しく見る</a>
            </div>
        </div>
    );
}
const CSS = `
.sc { position: absolute; inset: 0; z-index: 30; overflow: hidden; display: grid; place-items: center; background: radial-gradient(circle at 50% 38%, #3A2A08, #0B0803 62%, #07050C); color: #FFF8E2; text-align: center; animation: sc-in .4s both; }
.sc-rays { position: absolute; left: 50%; top: 40%; width: 200vmax; height: 200vmax; margin: -100vmax; background: repeating-conic-gradient(rgba(246,200,95,.13) 0 7deg, transparent 7deg 14deg); animation: sc-spin 30s linear infinite; }
.sc-in { position: relative; width: min(92vw, 520px); max-height: 100%; padding: 8px 0; box-sizing: border-box; }
.sc-top { font-family: ${serif}; font-size: clamp(15px, 3.2vh, 20px); font-weight: 900; letter-spacing: 6px; color: #F6C85F; animation: sc-up .5s .1s both; }
.sc-lab { margin-top: 1.2vh; font-size: 12px; font-weight: 900; letter-spacing: 5px; opacity: .8; animation: sc-up .5s .3s both; }
.sc-num { position: relative; display: inline-block; font-family: ${impact}; font-size: clamp(64px, 19vh, 150px); line-height: 1; color: #FFF6C8; text-shadow: 0 5px 0 #5A3F08, 0 0 46px rgba(246,200,95,.75); animation: sc-slam .5s .45s cubic-bezier(.2,1.3,.4,1) both; }
.sc-num[data-done="1"] { animation: sc-pop .45s cubic-bezier(.2,1.6,.4,1) both; }
.sc-up { height: 34px; margin-top: 4px; font-size: 13px; font-weight: 900; letter-spacing: 1px; color: #BBF7D0; opacity: 0; } .sc-up[data-on="1"] { opacity: 1; animation: sc-slam .45s cubic-bezier(.2,1.5,.4,1) both; } .sc-up b { display: inline-block; margin-left: 6px; padding: 2px 14px; border-radius: 99px; background: linear-gradient(180deg, #4ADE80, #16A34A); color: #052E16; font-family: ${impact}; font-size: 24px; line-height: 1.25; box-shadow: 0 0 22px rgba(74,222,128,.7), 0 3px 0 #14532D; vertical-align: middle; }
.sc-ring { position: absolute; left: 50%; top: 50%; width: 40px; height: 40px; margin: -20px; border-radius: 50%; border: 3px solid #FFE9A0; box-shadow: 0 0 24px #F6C85F; pointer-events: none; animation: sc-ring .9s cubic-bezier(.1,.7,.3,1) both; }
.sc-spark { position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px; border-radius: 50%; background: #FFF6C8; box-shadow: 0 0 10px #F6C85F; pointer-events: none; animation: sc-spark .8s cubic-bezier(.1,.7,.3,1) both; }
@keyframes sc-ring { from { transform: scale(.4); opacity: 1; } to { transform: scale(11); opacity: 0; } }
@keyframes sc-spark { from { transform: rotate(var(--a)) translateY(0) scale(1.4); opacity: 1; } to { transform: rotate(var(--a)) translateY(calc(var(--r) * -1)) scale(.2); opacity: 0; } }
.sc-bar { position: relative; height: 10px; margin: 1vh 6px 4.4vh; border-radius: 99px; background: rgba(255,255,255,.14); }
.sc-bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #C8962E, #FFE9A0); box-shadow: 0 0 14px #F6C85F; }
.sc-bar span { position: absolute; top: -4px; width: 2px; height: 18px; background: rgba(255,255,255,.45); }
.sc-bar span[data-hit="1"] { background: #FFE9A0; box-shadow: 0 0 8px #F6C85F; animation: sc-mark .5s cubic-bezier(.2,1.6,.4,1) both; } .sc-bar span[data-hit="1"] em { opacity: 1; color: #FFE9A0; } @keyframes sc-mark { 0% { transform: scaleY(1); } 40% { transform: scaleY(2.2); box-shadow: 0 0 22px #fff; } 100% { transform: scaleY(1); } }
.sc-bar em { position: absolute; left: 50%; top: 20px; transform: translateX(-50%); font-style: normal; font-size: 11px; font-weight: 900; opacity: .75; }
.sc-two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; animation: sc-up .5s 1.2s both; }
.sc-two > div { padding: 1.4vh 6px; border-radius: 14px; background: rgba(11,9,7,.7); border: 1px solid rgba(246,200,95,.35); }
.sc-two small { display: block; font-size: 11.5px; font-weight: 900; letter-spacing: 2px; color: #F6C85F; }
.sc-two b { display: block; font-family: ${impact}; font-size: clamp(24px, 6vh, 38px); line-height: 1.15; }
.sc-two span { display: block; font-size: 11.5px; opacity: .8; }
.sc-next { margin: 2vh 0 1.6vh; font-size: 14px; font-weight: 800; animation: sc-up .5s 1.9s both; } .sc-next b { font-family: ${impact}; font-size: 19px; color: #FFE9A0; }
.sc-go { display: block; width: min(100%, 420px); min-height: 56px; margin: 0 auto; border: 0; border-radius: 16px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 19px; font-weight: 900; letter-spacing: 3px; cursor: pointer; box-shadow: 0 4px 0 #7A5A14; animation: sc-up .4s 2.3s both; }
.sc-note { margin-top: 1vh; font-size: 11px; opacity: .7; }
@media (orientation: landscape) and (max-height: 560px) { .sc-in { width: min(94vw, 760px); display: grid; grid-template-columns: 1fr 1fr; column-gap: 26px; align-items: center; } .sc-top, .sc-lab, .sc-num, .sc-bar { grid-column: 1; } .sc-two, .sc-next, .sc-go, .sc-note { grid-column: 2; } .sc-num { justify-self: center; font-size: 30vh; } .sc-two { grid-row: 1 / span 2; } .sc-next { grid-row: 3; margin: 0; } .sc-go { grid-row: 4; } .sc-note { grid-row: 5; } .sc-bar { margin-bottom: 26px; } }
@keyframes sc-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes sc-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes sc-slam { from { opacity: 0; transform: scale(2.2); } to { opacity: 1; transform: none; } }
@keyframes sc-pop { 40% { transform: scale(1.14); } to { transform: none; } }
@keyframes sc-spin { to { transform: rotate(360deg); } }
`;
