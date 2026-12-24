'use client';
/**
 * 第3部「声の王」の続きを、最後まで見せる(KoeStory.ts の TALE)。
 *
 * 1話 = 題 → 会話 → 山場のひとこと(英語を 3つから選ぶ。外しても 一行出て 選び直すだけ) → 会話 → その子の名前。
 * 会話は Koe.tsx の Lines を そのまま使う。後ろの絵は 前の話で描いたものを 敷く。
 * 読み終えた話の番号は この端末に残すので、途中で離れても 続きから。
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { CSS as KOE_CSS, Lines, type L } from './Koe';
import { TALE, taleAt, taleSet } from './KoeStory';
import type { SoloTale } from './solo';

const serif = '"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif', num = '"Arial Black", Arial, sans-serif';
const ICE = '#B9C8FF', PALE = '#F3F1FF', WARM = '#FFD98A', INK = '#05050E';
const CSS = `
@keyframes kt-pan{from{transform:scale(1.12)}to{transform:scale(1.02)}}
@keyframes kt-qa{0%,100%{transform:none}10%{transform:translate(-9px,5px)}25%{transform:translate(8px,-7px)}40%{transform:translate(-7px,-4px)}55%{transform:translate(6px,6px)}70%{transform:translate(-4px,3px)}85%{transform:translate(3px,-2px)}}
@keyframes kt-qb{0%,100%{transform:none}10%{transform:translate(-9px,5px)}25%{transform:translate(8px,-7px)}40%{transform:translate(-7px,-4px)}55%{transform:translate(6px,6px)}70%{transform:translate(-4px,3px)}85%{transform:translate(3px,-2px)}}
@keyframes kt-flash{0%{opacity:0}8%{opacity:.85}100%{opacity:0}}
@keyframes kt-say{0%{opacity:0;transform:scale(.5);filter:blur(8px)}18%{opacity:1;transform:scale(1.06);filter:blur(0)}82%{opacity:1;transform:none}100%{opacity:0;transform:scale(1.1)}}
.kt-say{display:block;width:100%;min-height:62px;margin:0 0 10px;padding:8px 16px;border-radius:16px;border:1.5px solid rgba(185,200,255,.42);background:rgba(18,20,44,.78);color:${PALE};font-family:${num};font-size:clamp(19px,5.4vw,25px);cursor:pointer;transition:transform .1s,border-color .15s,opacity .2s}
.kt-say:active{transform:scale(.97)}
.kt-say[data-no="1"]{opacity:.38;border-color:rgba(185,200,255,.18)}
.kt-say:focus-visible{outline:3px solid ${WARM};outline-offset:2px}
`;
const src = (sc: string) => sc.startsWith('/') ? sc : `/duel/${sc}.webp`;
/** 絵を書いていない行は 前の行の絵のまま。話す人の絵は、行に書いた時だけ出す */
const flow = (list: L[]) => { let sc = '', look = .5; return list.map(l => { if (l.sc !== undefined) { sc = l.sc; look = l.look ?? .5; } else if (l.look !== undefined) look = l.look; return { ...l, sc, look, bg: 'sky' as const, bare: !l.art }; }); };

type St = 'card' | 'a' | 'say' | 'said' | 'b' | 'name' | 'fin';

export default function KoeTale({ auto, onEnd, onLeave, setQuiet, onGot, solo }: {
    /** 名前の札が出た子(仲間になる) */ onGot?: (id: string) => void;
    /** 物語だけ見る時(/word-duel/story)。山場は 正しいひとことだけ出す */ auto?: boolean;
    /** 最後まで読んだ */ onEnd: () => void; /** 途中で離れる(読んだ所までは残る) */ onLeave: () => void;
    /** true のあいだ、旅の曲を止める */ setQuiet: (v: boolean) => void;
    /** 別の入口(/word-monsters/koe)から読む時だけ渡す。渡さなければ いままでと同じ(読んだ所は 旅と同じ鍵) */ solo?: SoloTale;
}) {
    /** 読んだ所を置く鍵。別の入口は 自分の鍵を渡す(旅の進みと混ぜない)。無ければ 旅と同じ鍵 */
    const taleKey = solo?.taleKey;
    const [at, setAt] = useState(() => { const n = taleAt(taleKey); return n >= TALE.length ? 0 : n; }), [st, setSt] = useState<St>('card');
    const [pic, setPic] = useState<{ sc: string; look: number; old: string; was: number }>({ sc: '', look: .5, old: '', was: .5 }), [fx, setFx] = useState<{ k: string; n: number }>({ k: '', n: 0 }), [miss, setMiss] = useState<number[]>([]), [note, setNote] = useState('');
    const act = TALE[at], a = useMemo(() => flow(act.a), [act]), b = useMemo(() => flow(act.b || []), [act]);
    // 並びは 話ごとに決まった形(毎回 同じ)。正しいひとことが いつも同じ段に来ないように、話の番号で ずらす
    const picks = useMemo(() => { const s = act.say; if (!s) return []; const all = [s.ok, ...s.ng.map(x => x[0])], k = (at * 2 + 1) % all.length; return [...all.slice(k), ...all.slice(0, k)]; }, [act, at]);

    useEffect(() => { setQuiet(true); return () => setQuiet(false); }, [setQuiet]);
    useEffect(() => { sndWarm(['chime', 'rumble', 'shatter', 'pop', 'stomp', 'weak', 'charge', 'wind', 'vanish', 'level']); }, []);
    // この話の絵を、題を見ている間に 読んでおく
    useEffect(() => { const seen = new Set<string>(); for (const l of [...a, ...b]) { for (const s of [l.sc && src(l.sc), l.art]) if (s && !seen.has(s)) { seen.add(s); const im = new Image(); im.src = s; } } if (act.mon) { const im = new Image(); im.src = act.mon.art; } }, [a, b, act]);

    const line = useCallback((l: L) => {
        setPic(p => p.sc === (l.sc || '') ? { ...p, look: l.look ?? .5 } : { sc: l.sc || '', look: l.look ?? .5, old: p.sc, was: p.look });
        // 揺れと光は その行だけ。同じ動きを 続けて出せるように、番号を進める
        setFx(f => l.fx ? { k: l.fx, n: f.n + 1 } : f.k ? { k: '', n: f.n } : f);
        if (!l.fx) return;
        if (l.fx === 'quake') { snd('rumble', 0, { vol: .9, rate: .7 }); try { navigator.vibrate?.([60, 40, 120]); } catch { /* 震えない端末 */ } }
        if (l.fx === 'smash') { snd('shatter', 0, { vol: .8 }); snd('rumble', 120, { vol: .9, rate: .8 }); try { navigator.vibrate?.([120, 40, 160]); } catch { /* 震えない端末 */ } }
        if (l.fx === 'bell') { snd('chime', 0, { vol: .7, rate: 1.25 }); snd('chime', 240, { vol: .4, rate: 1.5 }); }
        if (l.fx === 'ring') snd('pop', 0, { vol: .7, rate: 1.4 });
        if (l.fx === 'ray') snd('chime', 0, { vol: .6, rate: .8 });
        if (l.fx === 'knock') { snd('stomp', 0, { vol: .5, rate: 1.5 }); snd('stomp', 300, { vol: .5, rate: 1.5 }); }
    }, []);

    const go = useCallback((next: St) => { setMiss([]); setNote(''); setSt(next); }, []);
    /** この話を読み終えた。つぎの話へ(最後なら おわりの札)。読み返している時は、前に読んだ所の印を 戻さない */
    const done = useCallback(() => { taleSet(Math.max(at + 1, taleAt(taleKey)), taleKey); if (at + 1 >= TALE.length) { go('fin'); return; } setPic({ sc: '', look: .5, old: '', was: .5 }); setAt(at + 1); go('card'); }, [at, go, taleKey]);
    /** 会話のあと: 名前の出る子がいれば 名前へ、いなければ つぎの話へ */
    const close = useCallback(() => { if (act.mon) go('name'); else done(); }, [act, go, done]);
    const endA = useCallback(() => { if (act.say) go('say'); else close(); }, [act, go, close]);

    const pickSay = (t: string, i: number) => {
        const s = act.say; if (!s || st !== 'say') return;
        if (t === s.ok) { snd('charge', 0, { vol: .6 }); snd('level', 260, { vol: .8 }); setNote(''); setSt('said'); return; }
        snd('weak', 0, { vol: .6 }); setMiss(m => m.includes(i) ? m : [...m, i]); setNote(s.ng.find(x => x[0] === t)?.[1] || '');
    };
    useEffect(() => { if (st !== 'said') return; const t = window.setTimeout(() => { if (b.length) go('b'); else close(); }, 2300); return () => window.clearTimeout(t); }, [st, b.length, go, close]);
    useEffect(() => { if (st === 'name') { snd('stomp', 0, { vol: .9 }); snd('level', 260, { vol: .7 }); if (act.mon) onGot?.(act.mon.id); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [st]);

    const last = at + 1 >= TALE.length, box = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const, bal = { wordBreak: 'auto-phrase', textWrap: 'balance' } as unknown as React.CSSProperties;
    const shake = (fx.k === 'quake' || fx.k === 'smash') && (st === 'a' || st === 'b');
    return (
        <div className="ko-root" data-tale={`${act.id}:${st}`} style={{ position: 'fixed', inset: 0, zIndex: 93, background: INK, color: PALE, overflow: 'hidden', animation: 'ko-in .8s both', userSelect: 'none', WebkitTapHighlightColor: 'transparent' }}>
            <style>{KOE_CSS + CSS}</style>
            <div style={{ ...box, animation: shake ? `${fx.n % 2 ? 'kt-qa' : 'kt-qb'} .5s linear 2` : undefined }}>
                {pic.old && <img key={`o${pic.old}`} src={src(pic.old)} alt="" style={{ ...box, objectFit: 'cover', objectPosition: `${Math.round(pic.was * 100)}% 40%`, filter: 'brightness(.9) saturate(.95)', transform: 'scale(1.02)' }} />}
                {pic.sc && <img key={pic.sc} data-tale-pic={pic.sc} src={src(pic.sc)} alt="" style={{ ...box, objectFit: 'cover', objectPosition: `${Math.round(pic.look * 100)}% 40%`, filter: 'brightness(.9) saturate(.95)', animation: 'ko-in 1.1s both, kt-pan 18s ease-out both', transition: 'object-position 1.6s' }} />}
                {!pic.sc && pic.old && <div style={{ ...box, background: INK, animation: 'ko-in .9s both' }} />}
                <div aria-hidden style={{ ...box, background: 'linear-gradient(180deg, rgba(5,5,14,.35), rgba(5,5,14,0) 26%)' }} />
            </div>
            {(fx.k === 'ray' || fx.k === 'smash') && (st === 'a' || st === 'b') && <div key={`f${fx.n}`} aria-hidden style={{ ...box, background: fx.k === 'ray' ? 'radial-gradient(ellipse at 50% 30%, #FFF6D8, rgba(255,214,140,.5) 40%, transparent 75%)' : '#FFFFFF', animation: `kt-flash ${fx.k === 'ray' ? 2.4 : .5}s both`, pointerEvents: 'none' }} />}

            {st === 'a' && <Lines key={`a${at}`} list={a} onLine={line} onEnd={endA} />}
            {st === 'b' && <Lines key={`b${at}`} list={b} onLine={line} onEnd={close} />}

            {st === 'card' && (
                <button data-tale-card onClick={() => go('a')} style={{ ...box, border: 0, background: 'none', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '0 20px', fontFamily: 'inherit' }}>
                    <span style={{ fontSize: 12.5, letterSpacing: 6, color: ICE, animation: 'ko-in 1.2s .3s both' }}>{solo?.part || '第三部　声の王'}</span>
                    <span style={{ fontSize: 14, letterSpacing: 4, color: WARM, animation: 'ko-in 1.2s .6s both' }}>{solo?.nos?.[at] || act.no}</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(30px, 8.6vw, 60px)', lineHeight: 1.4, textAlign: 'center', textShadow: '0 0 34px rgba(140,165,255,.7)', animation: 'ko-up 1.4s .5s both', ...bal }}>{act.title}</span>
                    <span style={{ marginTop: 26, fontSize: 11, color: ICE, animation: 'ko-hint 1.4s 1.6s ease-in-out infinite both' }}>▼</span>
                </button>
            )}
            {!auto && st === 'card' && !solo?.noLeave && <button data-tale-leave className="ko-sub" onClick={onLeave} style={{ position: 'absolute', zIndex: 2, left: 4, top: 'max(4px, env(safe-area-inset-top))' }}>← いったん離れる</button>}

            {st === 'say' && act.say && (
                <div data-tale-say style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '70px 20px calc(env(safe-area-inset-bottom) + 22px)', background: 'linear-gradient(180deg, rgba(5,5,14,0), rgba(5,5,14,.9) 26%, #05050E 60%)', animation: 'ko-up .6s both' }}>
                    <div style={{ maxWidth: 440, margin: '0 auto', textAlign: 'center' }}>
                        <p style={{ fontFamily: serif, fontSize: 19, fontWeight: 900, margin: '0 0 6px', color: WARM }}>{act.say.ask}</p>
                        <p data-tale-note style={{ minHeight: 50, margin: '0 0 10px', fontSize: 14.5, lineHeight: 1.7, color: ICE, ...bal }}>{note || '声に出す ひとことを、選ぶ'}</p>
                        {(auto ? [act.say.ok] : picks).map((t, i) => <button key={t} data-tale-pick={t === act.say!.ok ? 'ok' : 'ng'} data-no={miss.includes(i) ? 1 : 0} className="kt-say" onClick={() => pickSay(t, i)}>{t}</button>)}
                    </div>
                </div>
            )}
            {st === 'said' && act.say && (
                <div data-tale-said style={{ ...box, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '0 16px', background: 'radial-gradient(ellipse 90% 42% at 50% 50%, rgba(8,10,30,.78), rgba(8,10,30,.2))', animation: 'ko-in .25s both', pointerEvents: 'none' }}>
                    <b style={{ fontFamily: num, fontSize: 'clamp(34px, 10.5vw, 84px)', lineHeight: 1.15, textAlign: 'center', color: '#FFF6DA', textShadow: '0 0 34px #FFC45A, 0 3px 0 #2A1A06', animation: 'kt-say 2.3s both' }}>{act.say.ok}</b>
                    <span style={{ fontSize: 14.5, letterSpacing: 2, color: WARM, animation: 'ko-in .6s .5s both' }}>{act.say.ja}</span>
                </div>
            )}

            {st === 'name' && act.mon && (
                <button data-tale-name onClick={done} style={{ ...box, border: 0, background: 'linear-gradient(180deg, rgba(5,5,14,.2) 40%, rgba(5,5,14,.94) 82%)', color: PALE, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: '0 16px 9vh', fontFamily: 'inherit' }}>
                    <img src={act.mon.art} alt="" style={{ position: 'absolute', left: '50%', top: '7vh', height: 'min(58vh, 560px)', maxWidth: '96vw', objectFit: 'contain', translate: '-50% 0', filter: 'drop-shadow(0 0 26px rgba(150,170,255,.7))', animation: 'ko-in 1.2s both, ko-breath 5.5s ease-in-out infinite' }} />
                    <span style={{ position: 'relative', fontSize: 13.5, letterSpacing: 1, color: ICE, textAlign: 'center', textShadow: '0 1px 6px #000, 0 0 4px #000', animation: 'ko-up .8s .5s both', ...bal }}>{act.mon.tag}</span>
                    <span style={{ position: 'relative', fontFamily: serif, fontWeight: 900, fontSize: 'clamp(44px, 13.6vw, 112px)', lineHeight: 1.3, letterSpacing: '.03em', whiteSpace: 'nowrap', textShadow: '0 0 34px rgba(130,155,255,.95), 0 4px 0 #0A0C22', animation: 'ko-name .7s cubic-bezier(.2,1,.3,1) both' }}>{act.mon.name}</span>
                    <span style={{ position: 'relative', marginTop: 14, fontSize: 11, color: ICE, animation: 'ko-hint 1.4s 1s ease-in-out infinite both' }}>▼</span>
                </button>
            )}

            {st === 'fin' && last && (
                <div data-tale-fin style={{ ...box, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '0 24px', boxSizing: 'border-box', textAlign: 'center', background: 'rgba(5,5,14,.72)', animation: 'ko-in 1.6s both' }}>
                    <span style={{ fontSize: 12.5, letterSpacing: 6, color: ICE }}>声の国</span>
                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 'clamp(40px, 12vw, 84px)', letterSpacing: '.2em', paddingLeft: '.2em', textShadow: '0 0 34px rgba(255,217,138,.6)', animation: 'ko-up 1.6s .4s both' }}>おわり</span>
                    <p style={{ fontSize: 14.5, lineHeight: 1.9, color: ICE, margin: '10px 0 22px', animation: 'ko-in 1s 1.6s both', ...bal }}>きょうも 島のどこかで、だれかが「どうぞ」と言っている。</p>
                    <button data-tale-end className="ko-go" onClick={onEnd} style={{ animation: 'ko-in 1s 2.4s both' }}>{solo?.endLabel || '旅へ もどる'}</button>
                </div>
            )}
        </div>
    );
}
