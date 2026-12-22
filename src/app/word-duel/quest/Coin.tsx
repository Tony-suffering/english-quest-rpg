'use client';
/**
 * 地図で拾う ことばのコイン。3版め(2026-12-22 本人「コインもしょぼいし」)。
 * 線画の小さな丸が 横を向くたびに棒になり、地面のごみに見えていた。描いた金貨(public/duel/coin、scripts/duel-coin-generate.mjs)に替え、
 * 棒になるまで回さない。左右に少し傾いて、光が表を1回すべる。表の1文字は 消えた言葉のかけら。gold は 月桂冠と星の大きな金貨。
 */
const L = 'ABCDEFGHIKLMNOPRSTUWY';
export default function Coin({ id, gold, size, fast }: { id: number; gold: boolean; size: number; fast?: boolean }) {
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
