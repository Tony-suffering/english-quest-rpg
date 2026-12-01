'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * 主題歌の映像(40秒、曲つきの動画)。「押して、はじめる」の直後に流れる。終わるか飛ばすと、次へ進む。
 * 動画は、動画AIで作った動く絵8本 + 本物のカードの絵 + 動く題字を、曲の切れ目に合わせてつないだもの
 * (作り方は iwasaki 側の claudedocs/duel-student-strategy.md「主題歌の映像」)。
 * 動画は横長。縦の画面では、上下が空くので、同じ絵をぼかして後ろに敷く。
 */
export const ANTHEM_VIDEO = '/duel/anthem/anthem.mp4';
export const ANTHEM_POSTER = '/duel/anthem/poster.jpg';

export function AnthemVideo({ onDone, ja, onStep }: { onDone: () => void; ja: boolean; onStep?: (step: string) => void }) {
    const v = useRef<HTMLVideoElement>(null);
    const done = useRef(false);
    const [quiet, setQuiet] = useState(false);   // 音つきで流せなかった(端末が止めた)。音なしで流している
    const finish = (skipped: boolean) => { if (done.current) return; done.current = true; try { v.current?.pause(); } catch { /* 無い端末 */ } onStep?.(skipped ? 'anthem_skip' : 'anthem_done'); onDone(); };
    const fin = useRef(finish); fin.current = finish;
    useEffect(() => {
        const el = v.current; if (!el) return;
        // 音つきで流す。止められたら、音なしで流す。それも無理なら、次へ進む
        el.play().catch(() => { el.muted = true; setQuiet(true); el.play().catch(() => fin.current(true)); });
        const guard = window.setTimeout(() => fin.current(false), 50000);   // 何かで止まっても、ここで先へ進む
        return () => window.clearTimeout(guard);
    }, []);
    return (
        <div data-anthem="video" style={{ position: 'absolute', inset: 0, zIndex: 400, overflow: 'hidden', background: '#05040A', userSelect: 'none' }}>
            <div style={{ position: 'absolute', inset: '-8%', backgroundImage: `url(${ANTHEM_POSTER})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(26px) brightness(0.45)' }} />
            <video ref={v} src={ANTHEM_VIDEO} poster={ANTHEM_POSTER} playsInline preload="auto" onEnded={() => finish(false)} onError={() => finish(true)}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
            {quiet && <button data-act="anthem-sound" onClick={e => { e.stopPropagation(); const el = v.current; if (el) { el.muted = false; setQuiet(false); } }} style={{ position: 'absolute', left: 12, top: 10, zIndex: 5, border: '1px solid rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.55)', color: '#fff', fontWeight: 800, fontSize: 12, borderRadius: 999, padding: '6px 14px', cursor: 'pointer' }}>{ja ? '音を出す' : 'Sound on'}</button>}
            <button data-act="anthem-skip" onClick={e => { e.stopPropagation(); finish(true); }} style={{ position: 'absolute', right: 12, top: 10, zIndex: 5, border: '1px solid rgba(255,255,255,0.6)', background: 'rgba(0,0,0,0.55)', color: '#fff', fontWeight: 800, fontSize: 12, borderRadius: 999, padding: '6px 14px', cursor: 'pointer' }}>{ja ? '飛ばす' : 'Skip'}</button>
        </div>
    );
}
