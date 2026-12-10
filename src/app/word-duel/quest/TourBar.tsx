'use client';

/**
 * 旅立ちの祝福・単語帳スロットの上に出す帯。Tour.tsx から分けた(2026-12-10)。
 * 旅の画面(Quest.tsx)がこの帯だけ使うとき、祭壇・スロット・はじく場面まで一緒に読みこまないように。
 */
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';

/** 上に出す帯: 見出し・一言・次へ・とばす。どの段でも同じ場所 */
export function Bar({ title, sub, next, onNext, onSkip, flow, skip = 'とばす' }: { title: string; sub?: string; next?: string; onNext?: () => void; onSkip?: () => void; flow?: boolean; skip?: string }) {
    return (
        <div data-tour-bar style={{ position: flow ? 'relative' : 'absolute', flex: 'none', left: 0, right: 0, top: 0, zIndex: flow ? 1 : 700, padding: 'calc(env(safe-area-inset-top) + 8px) 10px 10px', background: flow ? 'linear-gradient(180deg, #120c1e, #0b0814)' : 'linear-gradient(180deg, rgba(7,5,12,.96), rgba(7,5,12,.85) 70%, transparent)', borderBottom: flow ? '1px solid rgba(246,200,95,.35)' : undefined, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16, letterSpacing: 1, lineHeight: 1.3, color: '#FFF6C8', textShadow: `0 0 12px ${GOLD}` }}>{title}</div>
                {sub && <div style={{ fontSize: 11.5, fontWeight: 800, lineHeight: 1.4, color: GOLD, marginTop: 2 }}>{sub}</div>}
            </div>
            {next && onNext && <button data-tour-next onClick={onNext} style={{ flex: 'none', minHeight: 44, padding: '0 14px', borderRadius: 12, border: '2px solid #FFF6C8', background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, color: '#2A1A02', fontWeight: 900, fontSize: 14, letterSpacing: 1, cursor: 'pointer', animation: 'q-glow 1.6s ease-in-out infinite' }}>{next}</button>}
            {onSkip && <button data-tour-skip onClick={onSkip} style={{ flex: 'none', minHeight: 44, padding: '0 10px', borderRadius: 12, border: '1px solid rgba(255,246,200,.35)', background: 'rgba(0,0,0,.4)', color: '#E8D9A8', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>{skip}</button>}
        </div>
    );
}
