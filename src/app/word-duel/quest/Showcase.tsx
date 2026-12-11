'use client';

/**
 * 題の画面に、遊べる中身を全部並べる(2026-12-10 本人「最初っから全部いりで紹介しないと開いて一秒で閉じられる」)
 * 6枚: 151体・単語バトル・仲間にする・5つの土地・叡智の祭壇(ガチャ)・言の葉スロット。言葉は GPT で直した
 */
/* eslint-disable @next/next/no-img-element */
const GOLD = '#F6C85F';
const serif = '"Shippori Mincho", "Noto Serif JP", serif';

const TILES: { h: string; s: string; art: React.ReactNode; bg: string }[] = [
    {
        h: '151体の相棒', s: 'コンプ目指して図鑑制覇', bg: 'radial-gradient(circle at 50% 40%, #3a2a5a, #120d1c)',
        art: <>
            <img src="/quest/sc/study-monster-grass-3.webp" alt="" style={{ position: 'absolute', left: '-6%', top: '8%', width: '56%', animation: 'q-sc-bob 3s ease-in-out infinite' }} />
            <img src="/quest/sc/study-monster-water-3.webp" alt="" style={{ position: 'absolute', right: '-8%', top: '4%', width: '56%', animation: 'q-sc-bob 3s ease-in-out .8s infinite' }} />
            <img src="/quest/sc/study-monster-fire-3.webp" alt="" style={{ position: 'absolute', left: '20%', top: '14%', width: '62%', animation: 'q-sc-bob 3s ease-in-out .4s infinite' }} />
        </>,
    },
    {
        h: '単語バトル', s: '当てるほど技が炸裂', bg: 'center / cover url(/quest/sc/study-monster-battle.webp)',
        art: <>
            <img src="/quest/sc/study-monster-fire-2.webp" alt="" style={{ position: 'absolute', left: '22%', top: '2%', width: '56%' }} />
            <span style={{ position: 'absolute', left: '50%', top: '44%', zIndex: 1, transform: 'translateX(-50%)', padding: '2px 8px', borderRadius: 6, background: 'rgba(12,9,4,.85)', border: `1px solid ${GOLD}`, fontFamily: serif, fontWeight: 900, fontSize: 13, color: '#FFF6C8', whiteSpace: 'nowrap', animation: 'q-sc-pulse 1.6s ease-in-out infinite' }}>salary</span>
        </>,
    },
    {
        h: '名前を救え', s: '3問クリアで仲間入り', bg: 'radial-gradient(circle at 50% 40%, #4a3a12, #140f05)',
        art: <>
            <img src="/quest/sc/quest-blank.webp" alt="" style={{ position: 'absolute', left: '26%', top: '4%', width: '48%', transform: 'rotate(-6deg)', filter: `drop-shadow(0 0 10px ${GOLD})` }} />
            <img src="/quest/sc/study-monster-dark-1.webp" alt="" style={{ position: 'absolute', left: '24%', top: '10%', width: '52%' }} />
        </>,
    },
    {
        h: '5つの土地', s: 'ジム制覇でバッジ獲得', bg: 'center / cover url(/quest/sc/quest-bg600.webp)',
        art: <div style={{ position: 'absolute', inset: '12% 4% 38%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: 2 }}>
            {[500, 600, 700, 800, 900].map((b, i) => <img key={b} src={`/quest/sc/quest-badge-${b}.webp`} alt="" style={{ width: '30%', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.7))', animation: `q-sc-pulse 2.5s ease-in-out ${i * .3}s infinite` }} />)}
        </div>,
    },
    {
        h: '名呼びの儀', s: '英語でためた石で仲間を呼ぶ', bg: 'center / cover url(/quest/sc/gacha-sky.webp)',
        art: <>
            <img src="/quest/sc/gacha-altar.webp" alt="" style={{ position: 'absolute', left: '4%', bottom: '30%', width: '92%' }} />
            {/* 名呼びの儀(祭壇 v2): 祭壇の上に、名の浮かぶ前の白い札が光る(前は卵の台) */}
            <img src="/duel/quest/blank.webp" alt="" style={{ position: 'absolute', left: '36%', top: '2%', width: '28%', filter: 'drop-shadow(0 0 12px rgba(255,246,220,.9))', animation: 'q-sc-bob 2.4s ease-in-out infinite' }} />
        </>,
    },
    {
        h: '言の葉スロット', s: 'そろえてモンスター召喚', bg: 'radial-gradient(circle at 50% 40%, #5a1424, #16050a)',
        art: <div style={{ position: 'absolute', inset: '14% 6% 40%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '3%' }}>
            {['7g', '7g', '7g'].map((k, i) => <img key={i} src={`/slot/sym/${k}.webp`} alt="" style={{ width: '30%', padding: '4%', borderRadius: 6, background: 'rgba(255,246,200,.92)', boxShadow: `0 0 8px ${GOLD}`, animation: `q-sc-pulse 1.2s ease-in-out ${i * .15}s infinite` }} />)}
        </div>,
    },
];

export const SHOWCASE_CSS = `
@keyframes q-sc-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4%) } }
@keyframes q-sc-pulse { 0%,100% { filter: brightness(1) } 50% { filter: brightness(1.25) } }
@keyframes q-sc-hue { to { filter: hue-rotate(360deg) } }
@keyframes q-sc-in { from { opacity: 0; transform: translateY(10px) scale(.96) } to { opacity: 1; transform: none } }
`;

export default function Showcase() {
    return (
        <div data-showcase>
            <style>{SHOWCASE_CSS}</style>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                {TILES.map((t, i) => (
                    <div key={t.h} style={{ position: 'relative', aspectRatio: '1 / 1.08', borderRadius: 10, overflow: 'hidden', background: t.bg, border: '1px solid rgba(246,200,95,.55)', boxShadow: '0 4px 14px rgba(0,0,0,.55)', animation: `q-sc-in .45s ease-out ${.15 + i * .07}s both` }}>
                        {t.art}
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '14px 4px 5px', background: 'linear-gradient(180deg, transparent, rgba(8,6,3,.88) 40%)', textAlign: 'center' }}>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 12.5, letterSpacing: .5, color: '#FFF6C8', whiteSpace: 'nowrap' }}>{t.h}</div>
                            <div style={{ fontSize: 9, fontWeight: 700, color: GOLD, whiteSpace: 'nowrap', marginTop: 1 }}>{t.s}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
