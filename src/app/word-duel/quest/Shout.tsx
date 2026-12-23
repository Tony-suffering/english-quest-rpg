'use client';

/**
 * 叫び(2026-12-13): 当てた英語を、その子が大きく叫ぶ切り込み。最初の1分(first/First.tsx)と同じ絵。
 * 切り込みの絵がある子(相棒3体と その進化)は その絵、無い子は 自分の絵を大きく出す。0.8秒で消える。押せない(下の勝負は止めない)。
 */
const CUT: Record<string, string> = { m001: 'fire', m004: 'water', m007: 'grass', m002: 'm002', m003: 'm003', m005: 'm005', m006: 'm006', m008: 'm008', m009: 'm009' };
export const cutOf = (id: string) => (CUT[id] ? `/duel/first/cut-${CUT[id]}.webp?v=2` : null);

/** low = 帯を画面の下半分に出す。野生の勝負では 当たる相手が上にいるので、帯で相手を隠さない(2026-12-16 通しで遊んで、当たる瞬間が帯の裏に隠れていた) */
export default function Shout({ id, img, word, color, stars = 0, low = false }: { id: string; img: string; word: string; color: string; stars?: number; low?: boolean }) {
    const cut = cutOf(id), n = Math.max(5, word.length);
    return (
        <div data-shout={word} style={{ position: 'absolute', inset: 0, zIndex: 40, pointerEvents: 'none' }}>
            <style>{CSS}</style>
            <div className="sh-band" style={{ ...(low ? { top: '47%', height: '25%' } : null), background: `linear-gradient(90deg, #0B0907, ${color})` }}>
                {cut
                    ? <div style={{ position: 'absolute', inset: 0, background: `center 38% / cover url(${cut})`, animation: 'sh-pan .8s ease-out both' }} />
                    // eslint-disable-next-line @next/next/no-img-element
                    : <img src={img} alt="" style={{ position: 'absolute', left: '50%', top: '50%', height: '150%', transform: 'translate(-50%, -46%)', filter: `drop-shadow(0 0 24px ${color})`, animation: 'sh-pan .8s ease-out both' }} />}
                <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(100deg, transparent 0 22px, rgba(255,255,255,.08) 22px 24px)', animation: 'sh-lines .25s linear infinite' }} />
            </div>
            <div className="sh-word" style={{ ...(low ? { top: '68%' } : null), fontSize: `min(${Math.min(17, 104 / n)}vw, ${Math.min(96, 520 / n)}px)`, textShadow: `0 4px 0 #1A1206, 0 0 26px ${stars >= 3 ? '#F6C85F' : color}` }}>{word.toUpperCase()}</div>
        </div>
    );
}

const CSS = `
@keyframes sh-band { 0% { clip-path: polygon(0 50%, 100% 50%, 100% 50%, 0 50%); } 16%, 80% { clip-path: polygon(0 10%, 100% 0, 100% 90%, 0 100%); } 100% { clip-path: polygon(0 50%, 100% 50%, 100% 50%, 0 50%); } }
@keyframes sh-pan { from { scale: 1.25; translate: -4% 0; } to { scale: 1.06; translate: 2% 0; } }
@keyframes sh-lines { to { background-position: 48px 0; } }
@keyframes sh-word { 0% { opacity: 0; transform: translate(-50%, -50%) skewX(-10deg) scale(2.4); } 22% { opacity: 1; transform: translate(-50%, -50%) skewX(-10deg) scale(1); } 80% { opacity: 1; transform: translate(-50%, -50%) skewX(-10deg) scale(1.04); } 100% { opacity: 0; transform: translate(-50%, -50%) skewX(-10deg) scale(1.3); } }
.sh-band { position: absolute; left: 0; right: 0; top: 16%; height: 30%; overflow: hidden; animation: sh-band .8s cubic-bezier(.2,.9,.2,1) both; box-shadow: 0 0 50px rgba(0,0,0,.8); }
.sh-word { position: absolute; left: 50%; top: 43%; white-space: nowrap; font-family: "Arial Black", Impact, Arial, sans-serif; font-style: italic; font-weight: 900; letter-spacing: -1px; color: #fff; -webkit-text-stroke: 2px #1A1206; paint-order: stroke fill; animation: sh-word .8s cubic-bezier(.2,.9,.2,1) both; }
@media (prefers-reduced-motion: reduce) { .sh-band, .sh-word { animation-duration: .01s; opacity: 0; } }
`;
