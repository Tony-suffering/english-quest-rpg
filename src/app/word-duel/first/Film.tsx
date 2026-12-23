'use client';

import { useEffect, useRef, useState } from 'react';
import { snd } from '../quest/FxSound';
import Air from './Air';
import STORY from '@/data/quest-story.json';
import MinatoScene, { minatoAt } from '../quest/MinatoScene';

/**
 * 港町に着くまでの話(2026-12-23)。本人「導線がすべて。自動でストーリーが圧倒的な速度と面白さで進んでいくイメージ」。
 * 押さなくても進む。押せば すぐ次へ。せりふの間は 字の数で決める。台本は旅と同じ quest-story.json。
 * 2026-12-23 本人「読ませる時間が必要だから 自動でいくのはない」。自動送りをやめた。押すと字が出きり、もう一度押すと次へ。
 */
const ST = STORY as unknown as { cast: Record<string, { name: string }>; scenes: Record<string, [string, string][]>; art: Record<string, [number, string][]> };
const FACE: Record<string, string> = { kai: '/quest/kai.webp', haru: '/quest/haru.webp', v500: '/quest/v500.webp', g500: '/quest/g500.webp', dan: '/quest/danw.webp', boss: '/quest/boss.webp', g600: '/quest/g600.webp', v600: '/quest/v600.webp' };
/** 縦の画面で見せる横の位置(%)。台本の @ があれば そちら */
const PAN: Record<string, [number, number]> = { m1: [46, 84], m2: [60, 70], m3: [50, 50] };
const artAt = (id: string, i: number) => { let f = ''; for (const [n, a] of ST.art[id] || []) if (i >= n) f = a; return f; };
/** 横長の画面で、両側を ぼかした同じ絵で埋めて 丸ごと見せる絵(端に人がいるので切れない) */
const TALL = /^o3\.webp$/;
/** 縦長の絵を 横長の画面で見せる時の、縦の位置(%)。[はじめ, おわり] へ ゆっくり動く */
const EYE: Record<string, [number, number]> = { o5: [40, 10], o6: [44, 20], o7: [20, 38], o8: [66, 0], o9: [52, 22], o10: [20, 72] };
/** 場面ごとの空気 */
const AIR: Record<string, string> = { m1: 'mote', o5: 'mote', m2: 'leaf', o6: 'petal', o7: 'mote', o8: 'chip', o9: 'fire', o3: 'page', o4: 'blue', m3: 'page', o10: 'mote', j1: 'sea', j2: 'mote' };
export const filmArts = (id: string) => (ST.art[id] || []).map(([, a]) => `/duel/story/${a.split(/[@#]/)[0]}`);

/** 場面の音。[台本の名前-行] で鳴らす。曲とせりふの邪魔をしないよう 小さめ */
const SE: Record<string, [string, number, number?][]> = {
    'rail_haru-0': [['wind', .3]], 'rail_haru-1': [['whoosh-l', .5]], 'rail_haru-5': [['wind', .5]], 'rail_haru-8': [['whoosh-l', .4]], 'rail_haru-13': [['chime', .5]], 'rail_kai-0': [['pop', .7]], 'rail_kai-1': [['ok', .4]], 'rail_kai-2': [['stomp', .5]], 'rail_kai_win-0': [['weak', .6]], 'rail_kai_win-1': [['wind', .5]],
    'rail_cart-0': [['earth-hit', .4]], 'rail_cart_ok-0': [['buff', .6]], 'rail_gym-0': [['grass-cast', .5]], 'rail_steal-0': [['wind', .7]], 'rail_steal-1': [['spirit-cast', .7], ['vanish', .8, 900]], 'rail_steal-2': [['debuff', .7], ['shatter', .5, 1300]], 'rail_vow-1': [['stomp', .7]],
    'rail_takibi-0': [['wind', .3]], 'rail_takibi-6': [['pop', .5], ['fire-cast', .25, 60]], 'rail_takibi-15': [['wind', .5]], 'rail_vow-0': [['debuff', .4]], 'rail_vow-3': [['whoosh-l', .4]], 'maku_500-5': [['wind', .3]], 'depart_500-0': [['wind', .3]], 'depart_500-4': [['chime', .35]], 'maku_500-0': [['wind', .4]], 'maku_500-4': [['whoosh-l', .4]], 'depart_500-5': [['earth-cast', .4]], 'depart_500-11': [['splash', .5], ['wind', .6]], 'depart_500-12': [['stomp', .8]], 'depart_500-14': [['rumble', .5]], 'depart_500-15': [['dark-cast', .5]],
};
export default function Film({ id, onEnd }: { id: string; onEnd: () => void }) {
    const lines = ST.scenes[id] || [], [i, setI] = useState(0), [n, setN] = useState(0), end = useRef(onEnd), over = useRef(false); end.current = onEnd;
    const line = lines[i], len = line?.[1].length || 0;
    const next = () => { if (i + 1 < lines.length) { setN(0); setI(i + 1); } else if (!over.current) { over.current = true; end.current(); } };
    useEffect(() => { (SE[`${id}-${i}`] || []).forEach(([n, v, at]) => snd(n, at || 0, { vol: v })); }, [id, i]);
    useEffect(() => {
        const a = window.setInterval(() => setN(k => { if (k >= len) window.clearInterval(a); return Math.min(len, k + 1); }), 22);
        return () => window.clearInterval(a);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i, id]);
    if (!line) return null;
    const port = minatoAt(id, i);
    const [k, text] = line, raw = artAt(id, i), [rest, tone] = raw.split('#'), [art, at] = rest.split('@'), pan = at || (PAN[art.slice(0, 2)] || [50, 50])[k === 'narr' ? 0 : 1];
    return (
        <button data-film-id={id} data-film-i={i} onClick={() => (n < len ? setN(len) : next())} style={{ position: 'absolute', inset: 0, zIndex: 16, width: '100%', border: 0, padding: 0, cursor: 'pointer', color: '#FFF8E2', fontFamily: 'inherit', textAlign: 'center', background: art ? '#07050C' : 'linear-gradient(180deg, rgba(7,5,12,.12), rgba(7,5,12,.3) 50%, #07050C 92%)', overflow: 'hidden', animation: 'r-fade .35s both' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {/* 縦長の絵は、横長の画面だと顔が切れる。後ろを ぼかした同じ絵で埋めて、絵は丸ごと見せる */}
            {port && <MinatoScene {...port} />}
            {TALL.test(art) && <img src={`/duel/story/${art}`} alt="" className="r-film-back" />}
            {art && <img key={art} src={`/duel/story/${art}`} alt="" data-tone={tone} data-tall={TALL.test(art) ? '' : undefined} className="r-film" data-eye={EYE[art.split('.')[0]] ? '' : undefined} style={{ ['--a' as string]: `${EYE[art.split('.')[0]]?.[0]}%`, ['--b' as string]: `${EYE[art.split('.')[0]]?.[1]}%`, objectPosition: `${pan}% ${art === 'o4.webp' ? 17 : 50}%` }} />}
            <style>{'.r-film-back { display: none; } @media (min-aspect-ratio: 1/1) { @keyframes r-eye { from { object-position: 50% var(--a); } to { object-position: 50% var(--b); } } .r-film[data-eye] { animation: r-fade .7s both, r-filmpan 14s ease-out both, r-eye 6s cubic-bezier(.3,0,.2,1) both; } .r-film-back { display: block; position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; filter: blur(26px) brightness(.55); transform: scale(1.1); } .r-film[data-tall] { object-fit: contain; -webkit-mask-image: linear-gradient(90deg, transparent 29%, #000 36%, #000 64%, transparent 71%); mask-image: linear-gradient(90deg, transparent 29%, #000 36%, #000 64%, transparent 71%); } } @keyframes r-steal { 0% { opacity: 0; left: 50%; top: 58%; transform: scale(.5); } 18% { opacity: 1; left: calc(48% + var(--x)); top: 47%; transform: scale(1.25) rotate(-12deg); } 85% { opacity: 1; } 100% { opacity: 0; left: 74%; top: 30%; transform: scale(.25) rotate(60deg); } } .r-steal { position: absolute; top: 0; bottom: 0; left: 50%; aspect-ratio: 2 / 3; transform: translateX(-50%); pointer-events: none; } .r-steal b { position: absolute; opacity: 0; font-family: "Yu Mincho", "Hiragino Mincho ProN", serif; font-size: 54px; font-weight: 900; color: #FFE2A0; text-shadow: 0 0 18px #FF6A1E, 0 0 40px #FF6A1E; animation: r-steal 1.7s cubic-bezier(.5,0,.6,1) both; }'}</style>
            {AIR[art.split('.')[0]] && <Air key={`a${art}`} kind={AIR[art.split('.')[0]]} />}
            {/* 名前の字が、コハクから紙へ吸われていく */}
            {id === 'rail_steal' && i > 0 && <span key={`s${i}`} aria-hidden className="r-steal">{(i === 1 ? ['コ', 'ハ', 'ク', 'コ', 'ハ', 'ク'] : ['コ', 'ハ', 'ク']).map((c, n) => <b key={n} style={{ animationDelay: `${(i === 1 ? 1.4 : .1) + n * .42}s`, ['--x' as string]: `${[-6, 5, 0, 8, -9, 3][n]}%` }}>{c}</b>)}</span>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {!art && !port && FACE[k] && <img key={k} src={FACE[k]} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: '20%', height: '66%', maxWidth: '96%', objectFit: 'contain', filter: 'drop-shadow(0 14px 26px rgba(0,0,0,.75))', animation: 'r-in .35s cubic-bezier(.2,1.2,.4,1) both' }} />}
            <span className="r-cap" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '90px 22px calc(env(safe-area-inset-bottom) + 34px)', background: 'linear-gradient(180deg, transparent, rgba(7,5,12,.88) 46%, #07050C)' }}>
                <span style={{ display: 'block', maxWidth: 660, minHeight: 112, margin: '0 auto' }}>
                    <span style={{ display: 'block', height: 22, fontSize: 13, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{k === 'narr' ? '' : ST.cast[k]?.name}</span>
                    <span style={{ display: 'block', fontSize: 'clamp(18px, 1.5vw + 10px, 25px)', fontWeight: 800, lineHeight: 1.7, textShadow: '0 2px 10px #000, 0 0 3px #000', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'], textWrap: 'balance' }}>{text.slice(0, n)}<span style={{ opacity: 0 }}>{text.slice(n)}</span></span>
                </span>
            </span>
            {n >= len && <i key={`t${i}`} data-film-more aria-hidden style={{ position: 'absolute', right: 18, bottom: 'calc(env(safe-area-inset-bottom) + 12px)', fontStyle: 'normal', fontSize: 13, fontWeight: 900, letterSpacing: 2, color: '#F6C85F', animation: 'r-fade .3s both, r-float 1.2s ease-in-out infinite' }}>{i + 1 < lines.length ? '▼' : 'つぎへ ▼'}</i>}
        </button>
    );
}
