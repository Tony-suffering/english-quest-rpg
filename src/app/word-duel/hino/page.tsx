'use client';
/**
 * 第3部1話め「百回ぶんの返事」を、旅につなぐ前に通して見る頁。act=open → after。旅の記録は読まないし書かない。
 * ?skip = 丘の上から / ?auto = 英語の場面を自動で通す(/word-duel/story と同じ動き) / ?after = 引きから
 */
import { useCallback, useEffect, useState } from 'react';
import Hino, { hinoPick } from '../quest/Hino';

const nop = () => 0;
export default function Page() {
    const [at, setAt] = useState<'' | 'open' | 'after' | 'done'>(''), [auto, setAuto] = useState(false), [night, setNight] = useState(true), [start, setStart] = useState(false), [log, setLog] = useState<string[]>([]);
    useEffect(() => { const q = new URLSearchParams(location.search); setAuto(q.has('auto')); setNight(!q.has('skip')); setStart(q.has('skip')); setAt(q.has('after') ? 'after' : 'open'); }, []);
    const draw = useCallback(async () => hinoPick((await fetch('/quest/listen.json').then(r => r.json())).p2), []);
    const used = useCallback((ks: string[]) => setLog(ks), []), seen = useCallback(() => setNight(false), []);
    return (
        <main data-hino-page={at} data-used={log.join()} data-night={night ? 1 : 0} style={{ minHeight: '100dvh', background: '#1A0C16', color: '#FFF6EE', display: 'grid', placeItems: 'center' }}>
            <meta name="robots" content="noindex" />
            {(at === 'open' || at === 'after') && <Hino key={at} auto={auto} act={at} skipNight={start} draw={draw} setQuiet={nop} onSeen={seen} onUsed={used} onWin={() => setAt('after')} onLeave={() => setAt('done')} onAfter={() => setAt('done')} />}
            {at === 'done' && <button data-hino-restart onClick={() => setAt('open')} style={{ minHeight: 52, padding: '0 28px', borderRadius: 99, border: 0, background: '#F58B4C', color: '#2C0D0A', fontWeight: 900, fontSize: 16, cursor: 'pointer' }}>はじめから</button>}
        </main>
    );
}
