'use client';
/**
 * 地図で拾う ことばのコイン。3版め(2026-12-22 本人「コインもしょぼいし」)。
 * 線画の小さな丸が 横を向くたびに棒になり、地面のごみに見えていた。描いた金貨(public/duel/coin、scripts/duel-coin-generate.mjs)に替え、
 * 棒になるまで回さない。左右に少し傾いて、光が表を1回すべる。表の1文字は 消えた言葉のかけら。gold は 月桂冠と星の大きな金貨。
 */
const L = 'ABCDEFGHIKLMNOPRSTUWY';
function Painted({ id, gold, size, fast }: { id: number; gold: boolean; size: number; fast?: boolean }) {
    const src = `/duel/coin/${gold ? 'star' : 'coin'}.webp`, wait = `${-(id % 7) * .6}s`;
    return (
        <span style={{ position: 'relative', display: 'block', width: size, height: size, animation: fast ? 'cn-spin .3s linear infinite' : `cn-tilt 3.6s ease-in-out ${wait} infinite` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" draggable={false} style={{ display: 'block', width: '100%', height: '100%' }} />
            {!gold && <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: size * .5, lineHeight: 1, color: '#7A4508', textShadow: '0 1px 0 #FFE9A0, 0 -1px 0 rgba(70,36,2,.5)' }}>{L[id * 5 % L.length]}</span>}
            {!fast && <span style={{ position: 'absolute', inset: 0, overflow: 'hidden', WebkitMask: `url(${src}) center / 100% 100%`, mask: `url(${src}) center / 100% 100%` }}><span style={{ position: 'absolute', top: '-20%', bottom: '-20%', left: 0, width: '34%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent)', animation: `cn-shine 3.6s ease-in-out ${wait} infinite` }} /></span>}
        </span>
    );
}

/** 前の版: 厚みのある金貨が 一周まわる(2026-12-22 本人「コインは前のやつも入れて」) */
function Turning({ id, gold, size, fast }: { id: number; gold: boolean; size: number; fast?: boolean }) {
    const spin = fast ? 'cn-turn .26s linear infinite' : `cn-turn 3.4s ease-in-out ${-(id % 7) * .48}s infinite`;
    return (
        <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block', overflow: 'visible' }}>
            <rect x="17" y="1.5" width="6" height="37" rx="2.6" fill={gold ? '#E09A1E' : '#C08A34'} stroke="#4A2C08" strokeWidth="1.8" />
            <g style={{ transformOrigin: '20px 20px', animation: spin }}>
                <circle cx="20" cy="20" r="18.4" fill={gold ? '#F2AE1C' : '#D9A441'} stroke="#4A2C08" strokeWidth="2.2" />
                <path d="M5.4 13.5A16 16 0 0 1 30 7.2" fill="none" stroke="#FFF6D0" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="20" cy="20" r="12.6" fill={gold ? '#FFD34E' : '#EFC36A'} stroke={gold ? '#B87309' : '#A06E22'} strokeWidth="1.8" />
                {gold ? <path d="M20 10.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L20 25l-5.7 3.1 1.2-6.4-4.7-4.4 6.400-.8z" fill="#FFF8DC" stroke="#9A5E06" strokeWidth="1.3" strokeLinejoin="round" />
                    : <text x="20" y="26.4" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="900" fontSize="18" fill="#7A4C10">{L[id * 5 % L.length]}</text>}
            </g>
        </svg>
    );
}

/** 地図には2種類が半分ずつ混ざる */
export default function Coin(p: { id: number; gold: boolean; size: number; fast?: boolean }) { return p.id % 2 ? <Turning {...p} /> : <Painted {...p} />; }
