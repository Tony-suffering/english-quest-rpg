'use client';

import { useEffect, useState } from 'react';
import { FeedbackPanel } from '../Feedback';
import type { Area } from '@/lib/duel-track';

/** 本編(町)から来る感想の入口。?from=town / quest / play / official */
export default function FeedbackPage() {
    const [area, setArea] = useState<Area>('town');
    useEffect(() => {
        const f = new URLSearchParams(window.location.search).get('from');
        if (f === 'quest' || f === 'play' || f === 'town' || f === 'official') setArea(f);
    }, []);
    return (
        <main style={{ minHeight: '100dvh', background: 'linear-gradient(180deg, #FBF7EC, #F5F0E1)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 14 }}>
            <FeedbackPanel area={area} />
            <button onClick={() => history.length > 1 ? history.back() : (window.location.href = '/english/duel')} style={{ minHeight: 44, padding: '0 22px', background: 'none', border: 'none', color: '#78716c', fontSize: 13, textDecoration: 'underline', cursor: 'pointer' }}>もどる</button>
        </main>
    );
}
