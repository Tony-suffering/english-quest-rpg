'use client';
/**
 * 地図で拾う ことばのコイン(2026-12-22 作り直し)。前は ひし形の板で、石なのか印なのか分からなかった。
 * 厚みのある金貨が ゆっくり回る。表に1文字(消えた言葉のかけら)。gold は ひと回り大きく、星が刻んである。
 * 大きさは親の箱に合わせる。回るのは表の面だけで、まんなかの縁の棒が 横を向いた時の厚みになる。
 */
const L = 'ABCDEFGHIKLMNOPRSTUWY';
export default function Coin({ id, gold, size, fast }: { id: number; gold: boolean; size: number; fast?: boolean }) {
    const spin = fast ? 'cn-spin .26s linear infinite' : `cn-spin 3.4s ease-in-out ${-(id % 7) * .48}s infinite`;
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
