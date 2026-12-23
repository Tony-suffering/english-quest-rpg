'use client';
/**
 * 旅の物語だけを 通して見る(2026-12-23 本人「まずは、ストーリーを確認したいので、英語の問題はスキップできるように 全部」)
 * 旅の記録(duel:quest:v1)は 読まないし書かない。どこから見ても、最後まで続けて流れる。
 */
import { useCallback, useEffect, useState } from 'react';
import STORY from '@/data/quest-story.json';
import { CSS, Talk } from '../quest/Quest';
import Koe from '../quest/Koe';
import Rai from '../quest/Rai';
import Oto from '../quest/Oto';
import Chiku from '../quest/Chiku';
import Garan from '../quest/Garan';
import Hino from '../quest/Hino';
import Kori from '../quest/Kori';

type Voice = 'koe' | 'rai' | 'oto' | 'chiku' | 'garan' | 'hino' | 'kori';
type Chap = { id: string; t: string; img: string; pos?: string; talk?: string[]; voice?: Voice };
const has = (STORY as unknown as { scenes: Record<string, unknown[]> }).scenes;
const land = (b: number, x: string[]) => x.map(k => k.replace('*', String(b))).filter(k => has[k]?.length);
export const CHAPS: Chap[] = [
    { id: '500', t: 'はじまりの森', img: '/duel/story/m1.webp', talk: land(500, ['rail_haru', 'rail_kai', 'rail_kai_win', 'rail_cart', 'rail_cart_ok', 'rail_gym', 'rail_steal', 'rail_vow', 'maku_*', 'depart_*']) },
    { id: '600', t: '港町', img: '/duel/minato/alive.webp', pos: '50% 40%', talk: land(600, ['arrive_*', 'v*', 'rival_*', 'rival_*_win', 'dan_*', 'dan_*_win', 'gym_*_pre', 'gym_*_win', 'legend_*', 'maku_*', 'depart_*']) },
    { id: '700', t: '時計塔', img: '/quest/bg700.webp', talk: land(700, ['arrive_*', 'v*', 'rival_*', 'dan_*', 'dan_*_win', 'legend_*', 'gym_*_pre', 'gym_*_win', 'maku_*']) },
    { id: '800', t: '雪の峠', img: '/quest/bg800.webp', talk: land(800, ['arrive_*', 'v*', 'rival_*', 'dan_*', 'dan_*_win', 'legend_*', 'gym_*_pre', 'gym_*_win', 'maku_*']) },
    { id: '900', t: '王城', img: '/quest/bg900.webp', talk: land(900, ['arrive_*', 'v*', 'rival_*', 'gym_*_pre', 'gym_*_win', 'boss_*', 'boss_win', 'finale']) },
    { id: 'koe', t: '声の国', img: '/duel/koe/c01.webp', pos: '50% 12%', voice: 'koe' },
    { id: 'rai', t: '千年の雷', img: '/duel/koe/c03.webp', pos: '50% 8%', voice: 'rai' },
    { id: 'oto', t: '音より速い子', img: '/monster/m154.webp', pos: '50% 40%', voice: 'oto' },
    { id: 'chiku', t: '捨てられた声', img: '/duel/koe/c02.webp', pos: '50% 8%', voice: 'chiku' },
    { id: 'garan', t: '海は、静かですか', img: '/duel/garan/girl.webp', pos: '55% 45%', voice: 'garan' },
    { id: 'hino', t: '百回ぶんの返事', img: '/duel/hino/two.webp', pos: '64% 40%', voice: 'hino' },
    { id: 'kori', t: '四十年おそい放送', img: '/duel/kori/stand.webp', pos: '49% 30%', voice: 'kori' },
];
const COMP = { koe: Koe, rai: Rai, oto: Oto, chiku: Chiku, garan: Garan, hino: Hino, kori: Kori } as const, never = () => new Promise<never>(() => 0), nop = () => 0;
const GOLD = '#F6C85F', serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', KEY = 'duel:story:at:v1';

export default function Story() {
    const [at, setAt] = useState<[number, number] | null>(null), [done, setDone] = useState(-1);
    useEffect(() => { try { setDone(Number(localStorage.getItem(KEY) ?? -1)); } catch { /* 読めなくても見られる */ } }, []);
    const c = at ? CHAPS[at[0]] : null;
    const next = useCallback(() => setAt(a => {
        if (!a) return a; const x = CHAPS[a[0]], len = x.talk ? x.talk.length : 2; if (a[1] + 1 < len) return [a[0], a[1] + 1];
        try { localStorage.setItem(KEY, String(Math.max(a[0], Number(localStorage.getItem(KEY) ?? -1)))); } catch { /* 印だけ */ }
        setDone(d => Math.max(d, a[0])); return a[0] + 1 < CHAPS.length ? [a[0] + 1, 0] : null;
    }), []);
    const V = c?.voice ? COMP[c.voice] as typeof Chiku : null;
    return (
        <main data-story={c ? `${c.id}:${at![1]}` : 'list'} style={{ minHeight: '100dvh', background: c?.talk ? `#0B0907 url(${c.id === '500' ? '/duel/arena/501.webp' : c.img}) 50% 40% / cover` : '#0B0907', color: '#FFF8E2', fontFamily: 'inherit' }}>
            <style>{CSS}</style>
            {!c && (
                <div style={{ maxWidth: 560, margin: '0 auto', padding: 'max(14px, env(safe-area-inset-top)) 16px 40px' }}>
                    <a href="/word-duel/quest?back" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, color: GOLD, fontSize: 14, fontWeight: 700, textDecoration: 'none' }}>← 旅へ</a>
                    <h1 style={{ fontFamily: serif, fontSize: 32, fontWeight: 900, letterSpacing: 4, margin: '6px 0 2px' }}>物語</h1>
                    <p style={{ fontSize: 13, color: '#C9BB94', margin: '0 0 18px' }}>選んだ所から、最後まで続けて流れる。</p>
                    <div style={{ display: 'grid', gap: 8 }}>
                        {CHAPS.map((x, i) => (
                            <button key={x.id} data-chap={x.id} onClick={() => setAt([i, 0])} style={{ position: 'relative', height: 92, borderRadius: 14, border: '1px solid rgba(246,200,95,.35)', overflow: 'hidden', background: '#171009', color: '#FFF8E2', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>
                                <span style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '62%', background: `url(${x.img}) ${x.pos || '50% 45%'} / cover`, maskImage: 'linear-gradient(90deg, transparent, #000 55%)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 55%)' }} />
                                <b style={{ position: 'absolute', left: 16, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: serif, fontSize: 21, letterSpacing: 1.5, textShadow: '0 2px 8px #0B0907, 0 0 4px #0B0907' }}>{x.t}</b>
                                {i <= done && <span style={{ position: 'absolute', right: 10, bottom: 8, fontSize: 11, fontWeight: 800, color: '#FFF8E2', padding: '2px 8px', borderRadius: 99, background: 'rgba(11,9,7,.75)' }}>見た</span>}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {c?.talk && <Talk key={c.talk[at![1]]} id={c.talk[at![1]]} onEnd={next} />}
            {c && V && <V key={`${c.id}${at![1]}`} auto act={at![1] ? 'after' : 'open'} draw={never} onSeen={nop} onUsed={nop} onWin={next} onLeave={() => setAt(null)} onAfter={next} setQuiet={nop} />}
            {c && <button data-story-list onClick={() => setAt(null)} style={{ position: 'fixed', zIndex: 120, left: 4, top: 'max(4px, env(safe-area-inset-top))', minHeight: 44, padding: '0 14px', border: 0, background: 'none', color: '#FFF8E2', fontSize: 13, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', textShadow: '0 1px 6px #000, 0 0 3px #000' }}>← 一覧</button>}
            {c && <button data-story-next onClick={next} style={{ position: 'fixed', zIndex: 120, right: 4, top: 'max(4px, env(safe-area-inset-top))', minHeight: 44, padding: '0 14px', border: 0, background: 'none', color: '#FFF8E2', fontSize: 13, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', textShadow: '0 1px 6px #000, 0 0 3px #000' }}>つぎの場面 →</button>}
        </main>
    );
}
