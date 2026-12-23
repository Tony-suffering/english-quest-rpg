'use client';
/**
 * 声の国5つめの話「海は、静かですか」を、旅につなぐ前に通して見る頁。act=open → after。旅の記録は読まないし書かない。
 * ?skip = 夜の話を見たあとから(鎧の前) / ?auto = 英語の場面を自動で通す(/word-duel/story と同じ動き) / ?last = 写真を後ろから / ?after = 引きから
 */
import { useCallback, useEffect, useState } from 'react';
import Garan, { type Look } from '../quest/Garan';

const nop = () => 0;
export default function Page() {
    const [at, setAt] = useState<'' | 'open' | 'after' | 'done'>(''), [auto, setAuto] = useState(false), [night, setNight] = useState(true), [start, setStart] = useState(false), [log, setLog] = useState<string[]>([]);
    useEffect(() => { const q = new URLSearchParams(location.search); setAuto(q.has('auto')); setNight(!q.has('skip')); setStart(q.has('skip')); setAt(q.has('after') ? 'after' : 'open'); }, []);
    const draw = useCallback(async () => (await fetch('/quest/listen.json').then(r => r.json())).p1 as Look[], []), five = useCallback(async () => { const a = await draw(); return (new URLSearchParams(location.search).has('last') ? a.reverse() : a).slice(0, 5); }, [draw]);
    const used = useCallback((ks: string[]) => setLog(ks), []), seen = useCallback(() => setNight(false), []);
    return (
        <main data-garan-page={at} data-used={log.join()} data-night={night ? 1 : 0} style={{ minHeight: '100dvh', background: '#14102A', color: '#FFF6EE', display: 'grid', placeItems: 'center' }}>
            <meta name="robots" content="noindex" />
            {(at === 'open' || at === 'after') && <Garan key={at} auto={auto} act={at} skipNight={start} draw={five} setQuiet={nop} onSeen={seen} onUsed={used} onWin={() => setAt('after')} onLeave={() => setAt('done')} onAfter={() => setAt('done')} />}
            {at === 'done' && <button data-garan-restart onClick={() => setAt('open')} style={{ minHeight: 52, padding: '0 28px', borderRadius: 99, border: 0, background: '#F2A98C', color: '#2E1016', fontWeight: 900, fontSize: 16, cursor: 'pointer' }}>はじめから</button>}
        </main>
    );
}
