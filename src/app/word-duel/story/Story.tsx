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
import KoeTale from '../quest/KoeTale';

type Voice = 'koe' | 'rai' | 'oto' | 'chiku' | 'garan' | 'hino' | 'kori';
type Chap = { id: string; t: string; /** この章の話を 1行で(初めての人が 迷わないように) */ s?: string; img: string; pos?: string; talk?: string[]; voice?: Voice; /** 第2部の続き(KoeTale) */ tale?: boolean };
const has = (STORY as unknown as { scenes: Record<string, unknown[]> }).scenes;
const land = (b: number, x: string[]) => x.map(k => k.replace('*', String(b))).filter(k => has[k]?.length);
export const CHAPS: Chap[] = [
    { id: '500', t: 'はじまりの森', s: '白い紙を受け取る。トワキの相棒の名前が、奪われる', img: '/duel/story/m1.webp', talk: land(500, ['rail_haru', 'rail_kai', 'rail_kai_win', 'rail_cart', 'rail_cart_ok', 'rail_gym', 'rail_takibi', 'rail_steal', 'rail_vow', 'yoru_*', 'maku_*', 'depart_*']) },
    { id: '600', t: '港町', s: '「届ける」が消えた町。三十日 渡せなかった手紙', img: '/duel/minato/alive.webp', pos: '50% 40%', talk: land(600, ['arrive_*', 'v*', 'rival_*', 'rival_*_win', 'dan_*', 'dan_*_win', 'gym_*_pre', 'gym_*_win', 'legend_*', 'yoru_*', 'maku_*', 'depart_*']) },
    { id: '700', t: '時計塔', s: '時間が止まった町。名前を閉じた女の、名前', img: '/quest/bg700.webp', talk: land(700, ['arrive_*', 'pan_*', 'v*', 'rival_*', 'dan_*', 'dan_*_win', 'legend_*', 'gym_*_pre', 'gym_*_win', 'yoru_*', 'maku_*', 'depart_*']) },
    { id: '800', t: '雪の峠', s: '声まで凍る山。助けを呼べなかった人たち', img: '/quest/bg800.webp', talk: land(800, ['arrive_*', 'v*', 'rival_*', 'dan_*', 'dan_*_win', 'legend_*', 'gym_*_pre', 'gym_*_win', 'yoru_*', 'maku_*', 'depart_*']) },
    { id: '900', t: '王城', s: '塔のてっぺん。十年 言えなかった一言', img: '/quest/bg900.webp', talk: land(900, ['arrive_*', 'v*', 'rival_*', 'gym_*_pre', 'gym_*_win', 'yoru_*', 'boss_*', 'boss_win', 'finale']) },
    { id: 'koe', t: '声の国', s: '第2部。言葉は戻った。こんどは、声の話', img: '/duel/koe/c01.webp', pos: '50% 12%', voice: 'koe' },
    { id: 'rai', t: '千年の雷', img: '/duel/koe/c03.webp', pos: '50% 8%', voice: 'rai' },
    { id: 'oto', t: '音より速い子', img: '/monster/m154.webp', pos: '50% 40%', voice: 'oto' },
    { id: 'chiku', t: '捨てられた声', img: '/duel/koe/c02.webp', pos: '50% 8%', voice: 'chiku' },
    { id: 'garan', t: '海は、静かですか', img: '/duel/garan/girl.webp', pos: '55% 45%', voice: 'garan' },
    { id: 'hino', t: '百回ぶんの返事', img: '/duel/hino/two.webp', pos: '64% 40%', voice: 'hino' },
    { id: 'kori', t: '四十年おそい放送', img: '/duel/kori/stand.webp', pos: '49% 30%', voice: 'kori' },
    { id: 'tale', t: '狼の耳の女王', s: '第2部の おわりまで。声の王の底にいる女王を、迎えに行く', img: '/duel/koe/c02.webp', pos: '50% 10%', tale: true },
];

/** はじめての人への手引き(2026-12-23 本人「はじめての人に丁寧に説明するプロセスがたりない」)。一覧の上に あらすじ・人物・この世界の言葉 */
const SUMMARY = [
    '言の葉島では、言葉に力がある。「直す」と言えば 物が直り、「届ける」と言えば 手紙が届く。',
    'ひと月前の朝、白い服の集団「白紙団」が 島の言葉を 990 消した。言葉をなくした物は、止まる。荷車も、船も、時計も。',
    'きみは あの朝、紙の渦の真下にいて、声が出なくなった。言葉を1つ取り戻すたびに、きみの声も1つ戻る。',
    'きみは 札守のホサクから、何も書かれていない 990番の紙を あずかる。消えた言葉は 野生のモンスターが抱えている。英語で当てれば、1つずつ戻る。',
    '森で、友だちのトワキが 相棒コハクの名前を奪われる。名前は 王城の塔に運ばれた。二人で塔をめざす。',
];
const PEOPLE: [string, string, string][] = [
    ['/quest/haru.webp', 'ホサク', '森の札守。昔、989 の言葉まで言えた。最後の1つだけが 十年 言えない'],
    ['/quest/kai.webp', 'トワキ', '同じ朝に旅立った少年。七つまで つっかえて話せなかった。初めて言えた言葉が、相棒の名前'],
    ['/study-monster/fire-1.webp', 'コハク', 'トワキの相棒。名前を奪われて、色をなくした'],
    ['/quest/boss.webp', 'シオン', '白紙団の団長。ホサクの弟子だった。だれも言葉で傷つかないように、言葉を消した'],
    ['/quest/danw.webp', 'ミオリ', '白紙団の女。コハクの名前を閉じた。自分の名前は、いちばん最初に消してもらった'],
];
const TERMS: [string, string][] = [
    ['白い紙', '言葉を1つ 閉じこめた紙。開くと 言葉が戻る。旅では、開くと 新しい子が図鑑にのる'],
    ['ことだま', '英語に正解すると 言葉から出る光。10こで 白い紙を1枚 開ける'],
    ['990番', '最後の言葉の紙。むずかしい言葉ではない。ホサクが、言えずにいる'],
    ['言葉の王', '塔のてっぺんで 990 ぜんぶを言えた人。まだ だれも なっていない'],
    ['色違い', '色を抜かれなかった子。めったに会えない'],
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
                    <p style={{ fontSize: 13, color: '#C9BB94', margin: '0 0 14px' }}>選んだ所から、最後まで続けて流れる。</p>
                    <section data-story-guide style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(246,200,95,.35)', marginBottom: 12 }}>
                        <div style={{ height: 150, background: 'url(/duel/story/o1.webp?v=2) 50% 62% / cover' }} />
                        <div style={{ padding: '12px 14px 14px', background: 'linear-gradient(180deg, rgba(23,16,9,.2), #171009 18%)', marginTop: -40, position: 'relative' }}>
                            <b style={{ display: 'block', fontFamily: serif, fontSize: 19, letterSpacing: 2, marginBottom: 8, textShadow: '0 2px 8px #0B0907' }}>どんな話か</b>
                            {SUMMARY.map((t, i) => <p key={i} style={{ fontSize: 13.5, lineHeight: 1.85, margin: '0 0 8px', color: i === 3 ? '#FFF6C8' : '#E8DFC8' }}>{t}</p>)}
                        </div>
                    </section>
                    <details data-story-people style={{ borderRadius: 14, border: '1px solid rgba(246,200,95,.25)', background: '#171009', marginBottom: 8 }}>
                        <summary style={{ minHeight: 48, display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: serif, fontSize: 16, fontWeight: 900, letterSpacing: 1.5, cursor: 'pointer', color: GOLD }}>出てくる人</summary>
                        <div style={{ display: 'grid', gap: 10, padding: '2px 14px 14px' }}>
                            {PEOPLE.map(([img, n, d]) => <div key={n} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={img} alt="" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', objectPosition: '50% 18%', border: '1.5px solid rgba(246,200,95,.5)', background: '#0B0907', flex: 'none' }} /><div style={{ minWidth: 0 }}><b style={{ fontSize: 15 }}>{n}</b><div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#C9BB94' }}>{d}</div></div></div>)}
                        </div>
                    </details>
                    <details data-story-terms style={{ borderRadius: 14, border: '1px solid rgba(246,200,95,.25)', background: '#171009', marginBottom: 16 }}>
                        <summary style={{ minHeight: 48, display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: serif, fontSize: 16, fontWeight: 900, letterSpacing: 1.5, cursor: 'pointer', color: GOLD }}>この世界の言葉</summary>
                        <div style={{ display: 'grid', gap: 9, padding: '2px 14px 14px' }}>
                            {TERMS.map(([n, d]) => <div key={n}><b style={{ fontSize: 14 }}>{n}</b><div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#C9BB94' }}>{d}</div></div>)}
                        </div>
                    </details>
                    <a href="/word-monsters/chawan" data-story-chawan style={{ position: 'relative', display: 'block', height: 132, borderRadius: 14, border: '1px solid rgba(246,200,95,.35)', overflow: 'hidden', marginBottom: 8, background: '#171009 url(/duel/story/chawan/c2.webp) 50% 26% / cover', color: '#FFF8E2', textDecoration: 'none' }}>
                        <span style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 16px 12px', background: 'linear-gradient(180deg, rgba(11,9,7,0) 30%, rgba(11,9,7,.9))' }}><b style={{ fontFamily: serif, fontSize: 21, letterSpacing: 2 }}>第0話　さめた茶碗</b><span style={{ fontSize: 12, color: '#E8DFC8' }}>旅がはじまる 三十二年前。二つの茶碗の話</span></span>
                    </a>
                    <div style={{ display: 'grid', gap: 8 }}>
                        {CHAPS.map((x, i) => (
                            <button key={x.id} data-chap={x.id} onClick={() => setAt([i, 0])} style={{ position: 'relative', height: 92, borderRadius: 14, border: '1px solid rgba(246,200,95,.35)', overflow: 'hidden', background: '#171009', color: '#FFF8E2', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>
                                <span style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '62%', background: `url(${x.img}) ${x.pos || '50% 45%'} / cover`, maskImage: 'linear-gradient(90deg, transparent, #000 55%)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 55%)' }} />
                                <span style={{ position: 'absolute', left: 16, right: '34%', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', textShadow: '0 2px 8px #0B0907, 0 0 4px #0B0907' }}><b style={{ fontFamily: serif, fontSize: 21, letterSpacing: 1.5 }}>{x.t}</b>{x.s && <span style={{ fontSize: 11.5, lineHeight: 1.5, color: '#E8DFC8', marginTop: 3 }}>{x.s}</span>}</span>
                                {i <= done && <span style={{ position: 'absolute', right: 10, bottom: 8, fontSize: 11, fontWeight: 800, color: '#FFF8E2', padding: '2px 8px', borderRadius: 99, background: 'rgba(11,9,7,.75)' }}>見た</span>}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {c?.talk && <Talk key={c.talk[at![1]]} id={c.talk[at![1]]} onEnd={next} manual />}
            {c && c.tale && <KoeTale auto onEnd={() => setAt(null)} onLeave={() => setAt(null)} setQuiet={nop} />}
            {c && V && <V key={`${c.id}${at![1]}`} auto act={at![1] ? 'after' : 'open'} draw={never} onSeen={nop} onUsed={nop} onWin={next} onLeave={() => setAt(null)} onAfter={next} setQuiet={nop} />}
            {c && <button data-story-list onClick={() => setAt(null)} style={{ position: 'fixed', zIndex: 120, left: 4, top: 'max(4px, env(safe-area-inset-top))', minHeight: 44, padding: '0 14px', border: 0, background: 'none', color: '#FFF8E2', fontSize: 13, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', textShadow: '0 1px 6px #000, 0 0 3px #000' }}>← 一覧</button>}
            {c && <button data-story-next onClick={next} style={{ position: 'fixed', zIndex: 120, right: 4, top: 'max(4px, env(safe-area-inset-top))', minHeight: 44, padding: '0 14px', border: 0, background: 'none', color: '#FFF8E2', fontSize: 13, fontWeight: 700, fontFamily: 'inherit', cursor: 'pointer', textShadow: '0 1px 6px #000, 0 0 3px #000' }}>つぎの場面 →</button>}
        </main>
    );
}
