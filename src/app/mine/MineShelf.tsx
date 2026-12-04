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
    { text: 'ネイティブと同じレベルを目指す人', color: C.indigo, tilt: -2 },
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
                <h1 style={{ margin: '10px 0 12px', fontSize: 'clamp(18px, 7.6vw, 48px)', fontWeight: 800, letterSpacing: '0.04em', lineHeight: 1.35 }}>あなた専用の<br />英語アプリ、作ります</h1>
                <p style={{ margin: '0 auto', maxWidth: 560, fontSize: 16.5, lineHeight: 2, color: C.sub }}>
                    レベルは問いません。得意な人も、はじめての人も、一人ひとりに合わせて作ります。
                </p>
                <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                    {WHO.map((w, i) => (
                        <span key={w.text} style={{ padding: '8px 16px', borderRadius: 999, background: C.white, border: `2px solid ${w.color}`, color: w.color, fontSize: 15, fontWeight: 800, transform: `rotate(${w.tilt}deg)`, boxShadow: '0 4px 10px rgba(27,42,65,.08)', animation: `shelf-up .5s ease ${i * 0.05}s both` }}>{w.text}</span>
                    ))}
                </div>
                <div style={{ marginTop: 20, fontSize: 21, fontWeight: 800, letterSpacing: '0.08em', color: C.red }}>どんな方でも大歓迎です。</div>
                <div style={{ marginTop: 6, fontSize: 14, color: C.sub, lineHeight: 1.9 }}>無料です。顔出しも通話もいりません。勧誘もしません。いまは、お試しで5人だけです。</div>
                <div style={{ marginTop: 10, fontSize: 14.5, color: C.ink, lineHeight: 1.9 }}>えらそうに書いていますが、本当は、みなさんと一緒に英語をやりたいだけの小心者です。</div>
            </header>

            <main style={{ maxWidth: 760, margin: '0 auto', padding: '30px 20px 90px' }}>
                <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>SAMPLES</div>
                <h2 style={{ margin: '6px 0 6px', fontSize: 26, fontWeight: 800, letterSpacing: '0.05em' }}>こんなアプリを作ります</h2>
                <p style={{ margin: '0 0 18px', fontSize: 15, lineHeight: 1.9, color: C.sub }}>作る相手が変わると、中身も絵も遊び方も、全部変わります。3つ並べてみました。どれも押すと試せます。</p>

                <div style={{ display: 'grid', gap: 18 }}>
                    <a href="/mine/taisho" className="shelf-tile" style={tile}>
                        <div style={{ position: 'relative', aspectRatio: '16 / 9', background: '#EFE7D6' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src="/mine/taisho/art/hero.webp" alt="寿司屋のカウンターの絵" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ padding: '16px 18px 18px' }}>
                            {tag('大人・仕事で使う人', C.indigo)}
                            <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, letterSpacing: '0.05em' }}>大将の英語</div>
                            <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>寿司屋の大将(58歳)のためのアプリです。カウンター越しに伝える一言だけを集めたカードが20枚あります。絵は浮世絵です。お客さんの声に一言で返すゲームもあります。</div>
                            {go('大将のアプリを試す', C.red)}
                        </div>
                    </a>

                    {karuta ? (
                        <a href="/karuta" className="shelf-tile" style={tile}>
                            <KarutaFace />
                            <div style={{ padding: '16px 18px 18px' }}>
                                {tag('小さい子・親子', C.orange)}
                                <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, letterSpacing: '0.05em' }}>えいごかるた</div>
                                <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>えいごが聞こえたら、絵をタッチします。字が読めなくても、親子でもひとりでも遊べます。</div>
                                {go('かるたで遊ぶ', C.orange)}
                            </div>
                        </a>
                    ) : (
                        <div style={{ ...tile, boxShadow: '0 6px 16px rgba(27,42,65,.08)' }}>
                            <KarutaFace />
                            <div style={{ padding: '16px 18px 18px' }}>
                                {tag('小さい子・親子', C.orange)}
                                <div style={{ marginTop: 8, fontSize: 24, fontWeight: 800, letterSpacing: '0.05em' }}>えいごかるた</div>
                                <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>えいごが聞こえたら、絵をタッチします。字が読めなくても、親子でもひとりでも遊べます。</div>
                                <div style={{ marginTop: 12, display: 'inline-block', padding: '8px 16px', borderRadius: 12, border: `1px dashed ${C.orange}`, color: C.orange, fontSize: 14.5, fontWeight: 800 }}>いま制作中。もうすぐ並びます</div>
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
                            <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.9, color: C.sub }}>英単語で殴り合うカードゲームです。札は990枚で、絵は全部ちがいます。なぜか主題歌まであります。上の動画がその主題歌です。作り始めると、ついここまでやってしまう、という見本です。</div>
                            <a href="/word-duel" className="shelf-tile" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, marginTop: 12, padding: '0 20px', borderRadius: 12, background: C.pink, color: '#fff', fontSize: 15.5, fontWeight: 800, letterSpacing: '0.08em', textDecoration: 'none' }}>ゲームを開く</a>
                        </div>
                    </div>
                </div>

                <section style={{ marginTop: 34, padding: '20px 20px', background: C.white, border: `1px solid ${C.line}`, borderRadius: 18 }}>
                    <div style={{ fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: C.gold, fontWeight: 700 }}>THE REAL ONE</div>
                    <h2 style={{ margin: '6px 0 6px', fontSize: 22, fontWeight: 800, letterSpacing: '0.05em' }}>俺が毎日使っている、本物</h2>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.95, color: C.sub }}>11か月、自分のための英語アプリを毎日作って、毎日使ってきました。カレンダーや英会話の添削、映画の声など、画面は200以上あります。あなたのアプリは、この中から合う形だけを選んで組み立てます。</p>
                    <a href="/english/home" style={{ display: 'inline-block', marginTop: 10, color: C.red, fontSize: 15.5, fontWeight: 800 }}>本物を見に行く</a>
                </section>

                <a href="/mine/start" className="shelf-tile" style={{ display: 'block', marginTop: 26, padding: '22px 20px', background: C.indigo, color: C.white, borderRadius: 18, textDecoration: 'none', textAlign: 'center', boxShadow: '0 12px 28px rgba(31,58,95,.3)' }}>
                    <span style={{ display: 'block', fontFamily: EN, fontSize: 13, letterSpacing: '0.4em', color: '#F3E3B0', fontWeight: 700 }}>YOUR TURN</span>
                    <span style={{ display: 'block', marginTop: 6, fontSize: 23, fontWeight: 800, letterSpacing: '0.06em' }}>自分用のアプリを作ってもらう</span>
                    <span style={{ display: 'block', marginTop: 6, fontSize: 14.5, lineHeight: 1.8, opacity: 0.92 }}>やることは6ステップです。自分の AI と30分しゃべって、送るだけです。手順は全部、絵つきで書いてあります。</span>
                </a>
            </main>
        </div>
    );
}

/** かるたの顔。本物の札の絵を5枚並べる。 */
function KarutaFace() {
    const cards: { id: string; tilt: number }[] = [{ id: 'ka01', tilt: -7 }, { id: 'ka05', tilt: 4 }, { id: 'ka09', tilt: -3 }, { id: 'ka14', tilt: 6 }, { id: 'ka20', tilt: -5 }];
    return (
        <div aria-hidden style={{ aspectRatio: '16 / 9', background: 'linear-gradient(135deg, #FFF3D6, #FFE2EC)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2.5%', overflow: 'hidden' }}>
            {cards.map(c => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c.id} src={`/karuta/art/${c.id}.webp`} alt="" loading="lazy" style={{ width: '16%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 12, border: '4px solid #fff', transform: `rotate(${c.tilt}deg)`, boxShadow: '0 6px 14px rgba(0,0,0,.16)', background: '#fff' }} />
            ))}
        </div>
    );
}
