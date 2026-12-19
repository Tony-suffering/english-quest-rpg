'use client';

import { useEffect, useState } from 'react';

// とにおが席で待っている時間(日本時間)。変えるのはここだけ。day: 0=日 … 6=土
const SLOT = { day: 6, hour: 21, minutes: 30, label: '毎週土曜 21:00〜21:30' };

function slotNow() {
    const jst = new Date(Date.now() + 9 * 3600_000);
    const m = jst.getUTCHours() * 60 + jst.getUTCMinutes();
    return jst.getUTCDay() === SLOT.day && m >= SLOT.hour * 60 && m < SLOT.hour * 60 + SLOT.minutes;
}

export default function Battle() {
    const [waiting, setWaiting] = useState<number | null>(null);
    const [busy, setBusy] = useState(false);
    const [live, setLive] = useState(false);

    useEffect(() => {
        let stop = false;
        const look = () => fetch('/duel-net/match', { cache: 'no-store' }).then(r => r.json()).then(d => { if (!stop && d.success) setWaiting(d.waiting); }).catch(() => { /* 次の回でまた見る */ });
        look(); setLive(slotNow());
        const t = setInterval(() => { look(); setLive(slotNow()); }, 5000);
        return () => { stop = true; clearInterval(t); };
    }, []);

    const fight = async () => {
        if (busy) return;
        setBusy(true);
        try {
            const d = await (await fetch('/duel-net/match', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).json();
            window.location.assign(d.success && d.code ? `/english/duel/guest?room=${d.code}` : '/battle/seat');
        } catch { window.location.assign('/battle/seat'); }
    };

    return (
        <main data-battle style={{ minHeight: '100vh', background: '#05070C', color: '#F8FAFC', fontFamily: '"Hiragino Sans", "Noto Sans JP", system-ui, sans-serif' }}>
            <div style={{ position: 'relative', maxWidth: 980, margin: '0 auto' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/battle/hero.jpg" alt="" style={{ display: 'block', width: '100%', aspectRatio: '3 / 2', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(5,7,12,0) 45%, rgba(5,7,12,0.92) 88%, #05070C 100%)' }} />
            </div>
            <div style={{ position: 'relative', maxWidth: 560, margin: '-72px auto 0', padding: '0 22px 64px', textAlign: 'center' }}>
                <h1 style={{ margin: 0, fontSize: 'clamp(30px, 8vw, 46px)', fontWeight: 900, letterSpacing: 1, lineHeight: 1.2 }}>英語でバトルしようぜ</h1>
                <p style={{ margin: '12px 0 22px', fontSize: 14, lineHeight: 1.9, color: 'rgba(248,250,252,0.78)' }}>押すと、いま待っている人と始まる。</p>

                <button data-battle-go onClick={fight} disabled={busy} style={{ width: '100%', maxWidth: 360, border: 'none', borderRadius: 16, padding: '18px 0', fontSize: 20, fontWeight: 900, letterSpacing: 6, color: '#05070C', background: busy ? '#64748B' : 'linear-gradient(180deg, #BAE6FD, #38BDF8)', boxShadow: '0 12px 36px rgba(56,189,248,0.4)', cursor: busy ? 'default' : 'pointer' }}>{busy ? '席を探しています' : '戦う'}</button>

                <div data-battle-waiting={waiting ?? ''} style={{ marginTop: 14, fontSize: 13, color: waiting ? '#7DD3FC' : 'rgba(248,250,252,0.55)' }}>
                    {waiting === null ? '\u00a0' : waiting > 0 ? `いま ${waiting}人が待っている。押せばすぐ始まる。` : 'いまは誰も待っていない。押すと、あなたが最初の1人になる。'}
                </div>

                <div style={{ marginTop: 34, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    {[['登録', 'いらない'], ['札', 'こちらで配る'], ['強さ', '同じにそろえる']].map(([a, b]) => (
                        <div key={a} style={{ padding: '12px 4px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(125,211,252,0.18)' }}>
                            <div style={{ fontSize: 11, letterSpacing: 2, color: '#7DD3FC' }}>{a}</div>
                            <div style={{ marginTop: 4, fontSize: 13, fontWeight: 700 }}>{b}</div>
                        </div>
                    ))}
                </div>

                <div data-battle-slot={live ? 'live' : ''} style={{ marginTop: 14, padding: '16px 14px', borderRadius: 12, background: live ? 'rgba(56,189,248,0.16)' : 'rgba(255,255,255,0.05)', border: `1px solid ${live ? '#38BDF8' : 'rgba(125,211,252,0.18)'}` }}>
                    <div style={{ fontSize: 11, letterSpacing: 2, color: '#7DD3FC' }}>{live ? 'いま、とにおが席にいる' : 'とにおが席にいる時間'}</div>
                    <div style={{ marginTop: 4, fontSize: 16, fontWeight: 800 }}>{SLOT.label}</div>
                </div>

                <a href="/word-duel/first" style={{ display: 'inline-block', marginTop: 26, fontSize: 13, color: 'rgba(248,250,252,0.7)', textUnderlineOffset: 4 }}>先に、機械と1分だけ練習する</a>
            </div>
        </main>
    );
}
