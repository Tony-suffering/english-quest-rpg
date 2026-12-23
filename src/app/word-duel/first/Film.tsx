'use client';

import { useEffect, useRef, useState } from 'react';
import { snd } from '../quest/FxSound';
import STORY from '@/data/quest-story.json';

/**
 * 港町に着くまでの話(2026-12-23)。本人「導線がすべて。自動でストーリーが圧倒的な速度と面白さで進んでいくイメージ」。
 * 押さなくても進む。押せば すぐ次へ。せりふの間は 字の数で決める。台本は旅と同じ quest-story.json。
 */
const ST = STORY as unknown as { cast: Record<string, { name: string }>; scenes: Record<string, [string, string][]>; art: Record<string, [number, string][]> };
const FACE: Record<string, string> = { kai: '/quest/kai.webp', haru: '/quest/haru.webp', v500: '/quest/v500.webp', g500: '/quest/g500.webp', dan: '/quest/danw.webp', boss: '/quest/boss.webp' };
/** 縦の画面で見せる横の位置(%)。台本の @ があれば そちら */
const PAN: Record<string, [number, number]> = { m1: [46, 84], m2: [60, 70], m3: [50, 50] };
const artAt = (id: string, i: number) => { let f = ''; for (const [n, a] of ST.art[id] || []) if (i >= n) f = a; return f; };
export const filmArts = (id: string) => (ST.art[id] || []).map(([, a]) => `/duel/story/${a.split(/[@#]/)[0]}`);

/** 場面の音。[台本の名前-行] で鳴らす。曲とせりふの邪魔をしないよう 小さめ */
const SE: Record<string, [string, number, number?][]> = {
    'rail_haru-0': [['wind', .3]], 'rail_haru-1': [['whoosh-l', .5]], 'rail_haru-4': [['chime', .5]], 'rail_kai-0': [['pop', .7]], 'rail_kai-1': [['ok', .4]], 'rail_kai-2': [['stomp', .5]], 'rail_kai_win-0': [['weak', .6]], 'rail_kai_win-1': [['wind', .5]],
    'rail_cart-0': [['earth-hit', .4]], 'rail_cart_ok-0': [['buff', .6]], 'rail_gym-0': [['grass-cast', .5]], 'rail_steal-0': [['wind', .7]], 'rail_steal-1': [['spirit-cast', .7], ['vanish', .8, 900]], 'rail_steal-2': [['debuff', .7], ['shatter', .5, 1300]], 'rail_vow-1': [['stomp', .7]],
    'maku_500-0': [['wind', .4]], 'maku_500-4': [['whoosh-l', .4]], 'depart_500-0': [['earth-cast', .4]], 'depart_500-3': [['splash', .5], ['wind', .6]], 'depart_500-4': [['stomp', .8]], 'depart_500-6': [['rumble', .5]], 'depart_500-7': [['dark-cast', .5]],
};
export default function Film({ id, onEnd }: { id: string; onEnd: () => void }) {
    const lines = ST.scenes[id] || [], [i, setI] = useState(0), [n, setN] = useState(0), end = useRef(onEnd), over = useRef(false); end.current = onEnd;
    const line = lines[i], len = line?.[1].length || 0;
    const next = () => { if (i + 1 < lines.length) { setN(0); setI(i + 1); } else if (!over.current) { over.current = true; end.current(); } };
    useEffect(() => { (SE[`${id}-${i}`] || []).forEach(([n, v, at]) => snd(n, at || 0, { vol: v })); }, [id, i]);
    useEffect(() => {
        const a = window.setInterval(() => setN(k => { if (k >= len) window.clearInterval(a); return Math.min(len, k + 1); }), 22);
        const b = window.setTimeout(next, 950 + len * 74);
        return () => { window.clearInterval(a); window.clearTimeout(b); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i, id]);
    if (!line) return null;
    const [k, text] = line, raw = artAt(id, i), [rest, tone] = raw.split('#'), [art, at] = rest.split('@'), pan = at || (PAN[art.slice(0, 2)] || [50, 50])[k === 'narr' ? 0 : 1];
    return (
        <button data-film-id={id} data-film-i={i} onClick={() => (n < len ? setN(len) : next())} style={{ position: 'absolute', inset: 0, zIndex: 16, width: '100%', border: 0, padding: 0, cursor: 'pointer', color: '#FFF8E2', fontFamily: 'inherit', textAlign: 'center', background: art ? '#07050C' : 'linear-gradient(180deg, rgba(7,5,12,.12), rgba(7,5,12,.3) 50%, #07050C 92%)', overflow: 'hidden', animation: 'r-fade .35s both' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {/* 縦長の絵(o3)は、横長の画面だと顔が切れる。後ろを ぼかした同じ絵で埋めて、絵は丸ごと見せる */}
            {art === 'o3.webp' && <img src={`/duel/story/${art}`} alt="" className="r-film-back" />}
            {art && <img key={art} src={`/duel/story/${art}`} alt="" data-tone={tone} data-tall={art === 'o3.webp' ? '' : undefined} className="r-film" style={{ objectPosition: `${pan}% ${art === 'o4.webp' ? 17 : 50}%` }} />}
            <style>{'.r-film-back { display: none; } @media (min-aspect-ratio: 1/1) { .r-film-back { display: block; position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; filter: blur(26px) brightness(.55); transform: scale(1.1); } .r-film[data-tall] { object-fit: contain; -webkit-mask-image: linear-gradient(90deg, transparent 29%, #000 36%, #000 64%, transparent 71%); mask-image: linear-gradient(90deg, transparent 29%, #000 36%, #000 64%, transparent 71%); } }'}</style>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {!art && FACE[k] && <img key={k} src={FACE[k]} alt="" style={{ position: 'absolute', left: 0, right: 0, margin: '0 auto', bottom: '20%', height: '66%', maxWidth: '96%', objectFit: 'contain', filter: 'drop-shadow(0 14px 26px rgba(0,0,0,.75))', animation: 'r-in .35s cubic-bezier(.2,1.2,.4,1) both' }} />}
            <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '90px 22px calc(env(safe-area-inset-bottom) + 34px)', background: 'linear-gradient(180deg, transparent, rgba(7,5,12,.88) 46%, #07050C)' }}>
                <span style={{ display: 'block', maxWidth: 660, minHeight: 112, margin: '0 auto' }}>
                    <span style={{ display: 'block', height: 22, fontSize: 13, fontWeight: 900, letterSpacing: 2, color: '#F6C85F' }}>{k === 'narr' ? '' : ST.cast[k]?.name}</span>
                    <span style={{ display: 'block', fontSize: 'clamp(18px, 1.5vw + 10px, 25px)', fontWeight: 800, lineHeight: 1.7, textShadow: '0 2px 10px #000, 0 0 3px #000', wordBreak: 'auto-phrase' as React.CSSProperties['wordBreak'], textWrap: 'balance' }}>{text.slice(0, n)}<span style={{ opacity: 0 }}>{text.slice(n)}</span></span>
                </span>
            </span>
            <i key={`t${i}`} aria-hidden style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: '100%', background: '#F6C85F', transformOrigin: '0 50%', animation: `r-bar ${950 + len * 74}ms linear both` }} />
        </button>
    );
}
