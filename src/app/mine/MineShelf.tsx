'use client';

/**
 * /mine の中身。呼びかけ(どんなレベルでも) → 見本の棚 → 本物 → 手順へ。
 * かるた(/karuta)は別の作業で作っている途中。出ているかどうかを開いたときに確かめて、出ていれば押せるようにする。
 */

import { useEffect, useState } from 'react';

const C = {
    paper: '#F6F1E6', ink: '#1B2A41', sub: '#5B6577', faint: '#9AA0AB',
    indigo: '#1F3A5F', red: '#B5332A', gold: '#B8912F', line: '#DDD2BC', white: '#FFFDF8',
    green: '#2E8B6E', pink: '#D4577B', blue: '#2F6BD8', orange: '#E08A2B',
};
const JA = 'var(--font-mine-ja), "Yu Mincho", "Hiragino Mincho ProN", serif';
const EN = 'var(--font-mine-en), Georgia, "Times New Roman", serif';

const WHO: { text: string; color: string; tilt: number }[] = [
    { text: 'ネイティブと同じ所まで行きたい人', color: C.indigo, tilt: -2 },
    { text: '英検1級・TOEIC満点の、その先へ', color: C.red, tilt: 1.5 },
    { text: '中学生', color: C.green, tilt: -1 },
    { text: '小学生', color: C.orange, tilt: 2 },
    { text: '大人になってから、やり直す人', color: C.pink, tilt: -1.5 },
    { text: '何から始めるか、分からない人', color: C.blue, tilt: 1 },
    { text: '話さないけど、聞き取りたい人', color: C.gold, tilt: -2 },
    { text: '試験が近い人', color: C.indigo, tilt: 1.5 },
];

export default function MineShelf() {
    const [karuta, setKaruta] = useState(false);
    useEffect(() => {
        fetch('/karuta', { method: 'HEAD' }).then(r => { if (r.ok) setKaruta(true); }).catch(() => { /* まだ出ていない */ });
    }, []);

    const tile = { display: 'block', background: C.white, border: `1px solid ${C.line}`, borderRadius: 20, overflow: 'hidden', textDecoration: 'none', color: C.ink, boxShadow: '0 10px 26px rgba(27,42,65,.12)' } as const;
    const tag = (text: string, color: string) => (
        <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 999, background: color, color: '#fff', fontSize: 12.5, fontWeight: 800, letterSpacing: '0.1em' }}>{text}</span>
    );
    const go = (text: string, color: string) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, marginTop: 12, padding: '0 20px', borderRadius: 12, background: color, color: '#fff', fontSize: 15.5, fontWeight: 800, letterSpacing: '0.08em' }}>{text}</span>
    );

    return (
        <div style={{ minHeight: '100vh', background: C.paper, color: C.ink, fontFamily: JA, backgroundImage: 'radial-gradient(circle at 50% 100%, transparent 62%, rgba(31,58,95,.07) 63%, transparent 66%)', backgroundSize: '44px 22px' }}>
            <style>{`
                @keyframes shelf-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
                .shelf-tile { transition: transform .18s ease, box-shadow .18s ease; }
                .shelf-tile:hover { transform: translateY(-3px); box-shadow: 0 16px 34px rgba(27,42,65,.18); }
            `}</style>

            <header style={{ maxWidth: 760, margin: '0 auto', padding: '46px 20px 6px', textAlign: 'center' }}>
                <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>MADE FOR ONE</div>
                <h1 style={{ margin: '10px 0 12px', fontSize: 'clamp(24px, 8vw, 48px)', fontWeight: 800, letterSpacing: '0.04em', lineHeight: 1.35 }}>あなた専用の<br />英語アプリ、作ります</h1>
                <p style={{ margin: '0 auto', maxWidth: 560, fontSize: 16.5, lineHeight: 2, color: C.sub }}>
                    レベルは関係ない。上の人は上の人のを、はじめての人ははじめての人のを、1人ずつ別々に作る。
                </p>
                <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                    {WHO.map((w, i) => (
                        <span key={w.text} style={{ padding: '8px 16px', borderRadius: 999, background: C.white, border: `2px solid ${w.color}`, color: w.color, fontSize: 15, fontWeight: 800, transform: `rotate(${w.tilt}deg)`, boxShadow: '0 4px 10px rgba(27,42,65,.08)', animation: `shelf-up .5s ease ${i * 0.05}s both` }}>{w.text}</span>
                    ))}
                </div>
                <div style={{ marginTop: 20, fontSize: 21, fontWeight: 800, letterSpacing: '0.08em', color: C.red }}>どんな人でも、大歓迎。</div>
                <div style={{ marginTop: 6, fontSize: 14, color: C.sub, lineHeight: 1.9 }}>無料。顔出しなし。通話なし。勧誘なし。いまは、お試しで5人だけ。</div>
            </header>

            <main style={{ maxWidth: 760, margin: '0 auto', padding: '30px 20px 90px' }}>
                <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>SAMPLES</div>
                <h2 style={{ margin: '6px 0 6px', fontSize: 26, fontWeight: 800, letterSpacing: '0.05em' }}>こんなのを作る</h2>
                <p style={{ margin: '0 0 18px', fontSize: 15, lineHeight: 1.9, color: C.sub }}>人が変わると、中身も、絵も、遊び方も、全部変わる。3つ並べた。どれも、押せば触れる。</p>

                <div style={{ display: 'grid', gap: 18 }}>
                    <a href="/mine/taisho" className="shelf-tile" style={tile}>
                        <div style={{ position: 'relative', aspectRatio: '16 / 9', background: '#EFE7D6' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/mine/taisho/art/hero.webp" alt="寿司屋のカウンターの絵" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ padding: '16px 18px 18px' }}>
                            {tag('大人・仕事で使う人', C.indigo)}
                            <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, letterSpacing: '0.05em' }}>大将の英語</div>
                            <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>寿司屋の大将(58歳)のためのアプリ。カウンターの中から言う一言だけ、20枚。絵は浮世絵。お客さんの声に一言で返すゲームつき。</div>
                            {go('大将のアプリを触る', C.red)}
                        </div>
                    </a>

                    {karuta ? (
                        <a href="/karuta" className="shelf-tile" style={tile}>
                            <KarutaFace />
                            <div style={{ padding: '16px 18px 18px' }}>
                                {tag('小さい子・親子', C.orange)}
                                <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, letterSpacing: '0.05em' }}>えいごかるた</div>
                                <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>えいごが聞こえたら、絵をタッチ。字が読めなくても遊べる。親子でも、ひとりでも。</div>
                                {go('かるたで遊ぶ', C.orange)}
                            </div>
                        </a>
                    ) : (
                        <div style={{ ...tile, boxShadow: '0 6px 16px rgba(27,42,65,.08)' }}>
                            <KarutaFace />
                            <div style={{ padding: '16px 18px 18px' }}>
                                {tag('小さい子・親子', C.orange)}
                                <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, letterSpacing: '0.05em' }}>えいごかるた</div>
                                <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>えいごが聞こえたら、絵をタッチ。字が読めなくても遊べる。親子でも、ひとりでも。</div>
                                <div style={{ marginTop: 12, display: 'inline-block', padding: '8px 16px', borderRadius: 12, border: `1px dashed ${C.orange}`, color: C.orange, fontSize: 14.5, fontWeight: 800 }}>いま作っている。もうすぐ並ぶ</div>
                            </div>
                        </div>
                    )}

                    <div style={tile}>
                        <video controls preload="none" playsInline poster="/duel/anthem/poster.jpg" style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', background: '#111', objectFit: 'cover' }}>
                            <source src="/duel/anthem/anthem.mp4" type="video/mp4" />
                        </video>
                        <div style={{ padding: '16px 18px 18px' }}>
                            {tag('ネタ枠', C.pink)}
                            <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, letterSpacing: '0.05em' }}>WORD DUEL</div>
                            <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>英単語で殴り合うカードゲーム。札は990枚、全部絵がちがう。なぜか主題歌まである。上の動画がそれ。ここまでやる人が作る、という見本。</div>
                            <a href="/word-duel" className="shelf-tile" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, marginTop: 12, padding: '0 20px', borderRadius: 12, background: C.pink, color: '#fff', fontSize: 15.5, fontWeight: 800, letterSpacing: '0.08em', textDecoration: 'none' }}>ゲームを開く</a>
                        </div>
                    </div>
                </div>

                <section style={{ marginTop: 34, padding: '20px 20px', background: C.white, border: `1px solid ${C.line}`, borderRadius: 18 }}>
                    <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>THE REAL ONE</div>
                    <h2 style={{ margin: '6px 0 6px', fontSize: 22, fontWeight: 800, letterSpacing: '0.05em' }}>俺が毎日使っている、本物</h2>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.95, color: C.sub }}>11か月、自分のための英語アプリを毎日作って、毎日使ってきた。カレンダー、英会話の直し、映画の声。画面は200以上ある。あなたのは、この中から合う形だけを選んで組む。</p>
                    <a href="/english/home" style={{ display: 'inline-block', marginTop: 10, color: C.red, fontSize: 15.5, fontWeight: 800 }}>本物を見に行く</a>
                </section>

                <a href="/mine/start" className="shelf-tile" style={{ display: 'block', marginTop: 26, padding: '22px 20px', background: C.indigo, color: C.white, borderRadius: 18, textDecoration: 'none', textAlign: 'center', boxShadow: '0 12px 28px rgba(31,58,95,.3)' }}>
                    <span style={{ display: 'block', fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: '#F3E3B0', fontWeight: 700 }}>YOUR TURN</span>
                    <span style={{ display: 'block', marginTop: 6, fontSize: 23, fontWeight: 800, letterSpacing: '0.06em' }}>自分のを、作ってもらう</span>
                    <span style={{ display: 'block', marginTop: 6, fontSize: 14.5, lineHeight: 1.8, opacity: 0.92 }}>やることは6歩。自分の AI と30分しゃべって、送るだけ。全部、絵つきで書いてある。</span>
                </a>
            </main>
        </div>
    );
}

/** かるたの顔(絵がまだ無い間の、札を並べた見た目)。 */
function KarutaFace() {
    const cards: { ch: string; color: string; tilt: number }[] = [
        { ch: 'A', color: C.red, tilt: -8 }, { ch: 'B', color: C.blue, tilt: 5 }, { ch: 'C', color: C.green, tilt: -3 }, { ch: 'D', color: C.orange, tilt: 7 }, { ch: 'E', color: C.pink, tilt: -6 },
    ];
    return (
        <div aria-hidden style={{ aspectRatio: '16 / 9', background: 'linear-gradient(135deg, #FFF3D6, #FFE2EC)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3%' }}>
            {cards.map(c => (
                <span key={c.ch} style={{ width: '14%', aspectRatio: '3 / 4', borderRadius: 12, background: '#fff', border: `4px solid ${c.color}`, color: c.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif', fontSize: 'clamp(22px, 7vw, 46px)', fontWeight: 900, transform: `rotate(${c.tilt}deg)`, boxShadow: '0 6px 14px rgba(0,0,0,.12)' }}>{c.ch}</span>
            ))}
        </div>
    );
}
