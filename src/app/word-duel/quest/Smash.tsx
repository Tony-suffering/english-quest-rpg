'use client';

/**
 * 言葉で壊す(2026-12-17、2026-12-23 に壁を4つにした)。当てた英語が、相手を閉じこめた壁を割る。
 *   - 長押しで溜める。画面のどこを押してもよい(スペースか Enter でも)。満ちた瞬間に離すと いちばん強い。持ちすぎると しぼむ
 *   - 壁は 岩・氷・白紙団の紙・星空のガラス。kind を渡さなければ、前と違う壁が出る。絵は SmashWalls.ts
 *   - 壁の中には石が埋まっている。割れた所にあった石だけ 手に入る
 * とにおラボの野生の勝負(Hunt.tsx)と、iwasaki の先生との対戦(TeacherDuel.tsx)で 同じ物を使う。
 * useVoice は 声で溜める場面のために残してある。この画面では マイクを使わない。
 */
import { useEffect, useRef, useState } from 'react';
import { snd, sndWarm } from './FxSound';
import { makeStage, pickKind, rememberKind, type SmashKind, type Stage } from './SmashWalls';
import { micClose, micLive, micOpen, micRead, micWanted, setWanted } from './voiceMic';

export type { SmashKind } from './SmashWalls';

/**
 * 声の溜め。hook だけ。先生との対戦では、英文を読んでいる間の溜めにも使う。
 * secs = 満ちるまでに要る声の長さ。k は 0〜1
 */
export function useVoice(on: boolean, secs: number, onEnd: (k: number, just: boolean) => void) {
    const [mic, setMic] = useState<'off' | 'ask' | 'on' | 'ng'>('off');
    const k = useRef(0), level = useRef(0), holding = useRef(false);
    const endRef = useRef(onEnd); endRef.current = onEnd;
    const enable = async () => { setMic('ask'); const ok = await micOpen(); setWanted(ok); setMic(ok ? 'on' : 'ng'); };
    const disable = () => { setWanted(false); micClose(); setMic('off'); };
    useEffect(() => { if (on && micWanted()) void micOpen().then(ok => setMic(ok ? 'on' : 'off')); }, [on]);
    useEffect(() => {
        if (!on) return;
        k.current = 0; level.current = 0; holding.current = false;
        let raf = 0, last = performance.now(), voiced = 0, quiet = 0, over = 0, was = false, fin = false;
        const end = (just: boolean) => { if (fin) return; fin = true; endRef.current(Math.min(1, k.current), just); };
        const step = (t: number) => {
            const dt = Math.min(.05, (t - last) / 1000); last = t;
            if (fin) return;
            if (holding.current) {
                was = true; level.current = .6 + Math.sin(t / 40) * .2;
                if (k.current < 1) k.current = Math.min(1, k.current + dt / secs);
                else { over += dt; if (over > .45) k.current = Math.max(.999 - (over - .45) * .8, .45); if (over > 1.4) end(false); }
            } else if (was) { end(k.current >= 1 && over <= .45); return; }
            else if (micLive()) {
                const r = micRead(dt); level.current += (Math.min(1, r.v / .12) - level.current) * .4;
                if (r.voice) { voiced += dt; quiet = 0; k.current = Math.min(1, k.current + dt / secs); }
                else if (voiced > .18) { quiet += dt; if (quiet > (secs > 1.5 ? .9 : .32)) { end(k.current >= 1); return; } }
                if (k.current >= 1 && secs <= 1.5) { over += dt; if (over > .35) { end(true); return; } }
            }
            raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [on, secs]);
    return { mic, enable, disable, k, level, hold: (v: boolean) => { holding.current = v; } };
}

const TXT = {
    ja: { letgo: '離せ！', hold: '押しつづけろ', skip: 'とばす', how: '押しつづけて 満ちたら 指を離せ', mid: '破壊', low: 'ひび', just: 'ジャスト！', dug: 'ことだま' },
    en: { letgo: 'LET GO!', hold: 'HOLD', skip: 'Skip', how: 'Hold until full, then let go', mid: 'SMASH', low: 'CRACKED', just: 'PERFECT!', dug: 'GEMS' },
};
type Look = { ja: [string, string]; en: [string, string]; bg: string; btn: string; ink: string; steps: (n: number) => void; warm: string[]; boom: (k: number) => void; wave: () => void };
/** 壁ごとの 言葉・地の色・音。音は同じ瞬間に2本まで */
const LOOK: Record<SmashKind, Look> = {
    rock: {
        ja: ['長押しで 壊せ', '大破壊'], en: ['HOLD TO BREAK', 'TOTAL WRECK'], bg: 'radial-gradient(circle at 50% 42%, #4A3420, #0C0806 78%)', btn: 'linear-gradient(#2B2017, #120C08)', ink: '#1A1206',
        warm: ['charge', 'earth-hit', 'rumble', 'kill', 'hit-1', 'hit-3', 'chime'],
        steps: n => snd(n >= 5 ? 'rumble' : 'hit-1', 0, { vol: .3 + n * .07, rate: .7 + n * .05 }),
        boom: k => { snd(k > .8 ? 'kill' : 'hit-3', 0); snd('rumble', 90, { vol: .8, rate: .85 }); }, wave: () => snd('earth-hit', 0, { vol: .75, rate: .9 }),
    },
    ice: {
        ja: ['長押しで 溶かせ', '大砕氷'], en: ['HOLD TO MELT', 'ICE BREAKER'], bg: 'radial-gradient(circle at 50% 42%, #1E5C7E, #041019 80%)', btn: 'linear-gradient(#123A52, #071A27)', ink: '#06202E',
        warm: ['charge', 'ice-hit', 'shatter', 'ice-cast', 'hit-3', 'splash', 'chime'],
        steps: n => snd(n % 2 ? 'ice-hit' : 'ice-cast', 0, { vol: .22 + n * .06, rate: .62 + n * .06 }),
        boom: () => { snd('shatter', 0); snd('hit-3', 20, { vol: .7 }); snd('ice-hit', 170, { vol: .8, rate: .8 }); }, wave: () => snd('splash', 0, { vol: .5, rate: 1.1 }),
    },
    paper: {
        ja: ['長押しで 焼き切れ', '封印 解除'], en: ['HOLD TO BURN', 'SEAL BROKEN'], bg: 'radial-gradient(circle at 50% 42%, #5A2E12, #0E0705 78%)', btn: 'linear-gradient(#3A1C0E, #170A06)', ink: '#24120A',
        warm: ['charge', 'fire-cast', 'slash', 'wind', 'whoosh-l', 'spirit-cast', 'fire-hit', 'chime'],
        steps: n => snd('fire-cast', 0, { vol: .16 + n * .06, rate: .8 + n * .05 }),
        boom: k => { snd('slash', 0, { rate: .62 }); snd('fire-hit', 30, { vol: .55 + k * .3 }); snd('wind', 130, { vol: .9 }); }, wave: () => { snd('whoosh-l', 0, { vol: .7 }); snd('spirit-cast', 90, { vol: .6 }); },
    },
    glass: {
        ja: ['長押しで 星をつなげ', '星空 崩壊'], en: ['HOLD TO LINK THE STARS', 'STARFALL'], bg: 'radial-gradient(circle at 50% 42%, #27356E, #04061A 80%)', btn: 'linear-gradient(#1A2658, #080C24)', ink: '#070B24',
        warm: ['charge', 'chime', 'ice-hit', 'shatter', 'crit', 'rumble'],
        steps: n => snd('chime', 0, { vol: .26 + n * .05, rate: .75 + n * .11 }),
        // 止まって見える間は静かに。動きだす瞬間に もう1度 割れる
        boom: k => { snd('ice-hit', 0, { vol: .9, rate: .7 }); snd('shatter', Math.round(160 + k * 250)); snd('crit', Math.round(170 + k * 250), { vol: .5 }); }, wave: () => snd('rumble', 0, { vol: .5, rate: 1.15 }),
    },
};

export type SmashResult = { k: number; just: boolean; dug: number };
const SECS = .85;
/**
 * auto を渡すと、溜めは見せるだけで その強さで勝手に壊れる(先生との対戦で、相手の画面にも同じ破壊を出す)。
 * gems = 埋まっている石の数。kind = 壁の種類(渡さなければ 前と違う物)。tone は岩の色
 */
export default function Smash({ word, color, foe, lang = 'ja', gems = 2, auto, tone = 'default', kind: want, onDone, sfx, tap }: {
    /** 2026-12-25 本人「正直この封筒みたいのもつまらない」: 入口の1本道では 長押しをやめる。1回 叩くと 半秒で満ちて、いちばん強い割れ方で決まる */
    tap?: boolean;
    word: string; color: string; foe: string; lang?: 'ja' | 'en'; gems?: number; auto?: number; tone?: string; kind?: SmashKind;
    onDone: (r: SmashResult) => void; sfx: (n: string) => void;
}) {
    const [kind] = useState<SmashKind>(() => want ?? pickKind()), T = TXT[lang], K = LOOK[kind];
    const host = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null), foeBox = useRef<HTMLDivElement>(null), foeEl = useRef<HTMLImageElement>(null), wordEl = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null);
    const [ph, setPh] = useState<'charge' | 'boom'>('charge');
    const [res, setRes] = useState<SmashResult | null>(null);
    const [full, setFull] = useState(false);
    const fire = useRef<{ k: number; just: boolean } | null>(null), doneRef = useRef(onDone), sfxRef = useRef(sfx), autoRef = useRef(auto), finger = useRef<number | null>(null), stage = useRef<Stage | null>(null);
    /** 溜め。k 0〜1、over = 満ちてから持っている秒数 */
    const ch = useRef({ on: false, k: 0, over: 0 });
    doneRef.current = onDone; sfxRef.current = sfx;
    const go = (k: number, just: boolean) => { if (!fire.current) { fire.current = { k: Math.max(.22, k), just }; ch.current.on = false; setPh('boom'); } };
    const tapRef = useRef(tap); tapRef.current = tap;
    const press = () => { if (autoRef.current !== undefined || fire.current || ch.current.on) return; ch.current.on = true; snd('charge', 0, { vol: .6 }); };
    const release = () => { const c = ch.current; finger.current = null; if (!c.on || tapRef.current) return; c.on = false; go(c.k, c.k >= 1 && c.over <= .45); };
    const act = useRef({ go, press, release }); act.current = { go, press, release };

    useEffect(() => { rememberKind(kind); sndWarm(LOOK[kind].warm); }, [kind]);

    // 手が止まっている人を待たせない。押している途中なら 離すのを待つ(長くても8秒)
    useEffect(() => {
        if (auto !== undefined) return;
        const a = window.setTimeout(() => { if (!ch.current.on) { if (tapRef.current) act.current.press(); else act.current.go(.22, false); } }, tapRef.current ? 3500 : 5000), b = window.setTimeout(() => act.current.go(Math.max(.22, ch.current.k), false), 8000);
        const dn = (e: KeyboardEvent) => { if (e.key !== ' ' && e.key !== 'Enter') return; if ((e.target as HTMLElement | null)?.closest?.('[data-smash-skip]')) return; e.preventDefault(); if (!e.repeat) act.current.press(); };
        const up = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') act.current.release(); }, off = () => act.current.release();
        window.addEventListener('keydown', dn); window.addEventListener('keyup', up); window.addEventListener('blur', off);
        return () => { window.clearTimeout(a); window.clearTimeout(b); window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); window.removeEventListener('blur', off); };
    }, [auto]);

    useEffect(() => {
        const holder = host.current!, box = root.current!.getBoundingClientRect(), W = Math.max(1, root.current!.clientWidth || box.width), H = Math.max(1, root.current!.clientHeight || box.height), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; holder.appendChild(c);
        const st = makeStage(c, { kind, W, H, color, tone, gems, word, foe, foeSize: foeEl.current?.offsetWidth || Math.min(300, H * .4) /* 後ろの絵と同じ大きさ(場面を縮めている時も、vh と見える高さが違う端末でも合う) */, foeY: .42, still, onWave: () => K.wave(), onGem: () => snd('chime', 0, { vol: .7, rate: 1.25 }) });
        stage.current = st;
        const t0 = performance.now();
        let raf = 0, last = t0, boom = false, crack = 0, ended = false, dug = 0, full0 = false, late = 0;
        const finish = () => { if (ended) return; ended = true; const f = fire.current || { k: Math.max(.22, autoRef.current ?? .22), just: false }; doneRef.current({ k: f.k, just: f.just, dug }); };
        const draw = (now: number) => {
            if (ended) return;
            const real = Math.max(0, (now - last) / 1000), dt = Math.min(.05, real), a = autoRef.current, h = ch.current; last = now;
            let k = h.k;
            if (a !== undefined) { if (!fire.current) { k = Math.min(a, Math.max(0, now - t0) / 700); if (now - t0 > 850) act.current.go(a, a >= 1); } }
            else if (h.on) {
                if (h.k < 1) h.k = Math.min(1, h.k + Math.min(.12, real) / (tapRef.current ? .5 : SECS));
                else if (tapRef.current) act.current.go(1, true);
                else { h.over += Math.min(.12, real); if (h.over > .45) h.k = Math.max(.999 - (h.over - .45) * .8, .45); if (h.over > 1.4) act.current.go(h.k, false); }
                k = h.k;
            }
            if (fire.current) k = fire.current.k;
            if (!boom && !fire.current && Math.floor(k * 6) > crack) { crack = Math.floor(k * 6); st.step(crack); K.steps(crack); try { navigator.vibrate?.(12 + crack * 5); } catch { /* 震えない端末 */ } }
            if ((k >= 1) !== full0) { full0 = k >= 1; setFull(full0); }
            if (bar.current) bar.current.style.transform = `scaleX(${k})`;
            if (wordEl.current && !boom) wordEl.current.style.transform = still ? '' : `scale(${1 + k * .24}) rotate(${(Math.random() - .5) * k * 2.4}deg)`;
            if (fire.current && !boom) {
                boom = true; const f = fire.current; dug = st.fire(f.k); K.boom(f.k);
                if (f.k > .8) late = window.setTimeout(() => sfxRef.current('win'), 520);
                try { navigator.vibrate?.(f.k > .8 ? [40, 30, 120] : 60); } catch { /* 同上 */ }
                setRes({ k: f.k, just: f.just, dug });
                if (!still) foeEl.current?.animate([{ transform: 'scale(.88)', filter: 'brightness(3.2)' }, { transform: `translateY(-${18 + f.k * 40}px) scale(1.14) rotate(${8 * f.k}deg)`, filter: 'brightness(1.5)', offset: .3 }, { transform: 'none', filter: 'none' }], { duration: 950, easing: 'ease-out' });
            }
            const r = st.draw(dt, k);
            if (foeBox.current) foeBox.current.style.transform = `translate(${(r.sx * .6).toFixed(1)}px, ${(r.sy * .6).toFixed(1)}px)`;
            if (boom && r.el > st.secs) { finish(); return; }
            raf = requestAnimationFrame(draw);
        };
        raf = requestAnimationFrame(draw);
        // 画面が裏に回ると 描画が止まる。そのまま勝負が止まらないように。重い端末でも 壊れてから4秒で必ず先へ進む
        let since = 0;
        const guard = window.setInterval(() => { if (fire.current && !since) since = Date.now(); if ((document.hidden && (fire.current || autoRef.current !== undefined)) || (since && Date.now() - since > 4000)) finish(); }, 500);
        return () => { ended = true; cancelAnimationFrame(raf); window.clearInterval(guard); window.clearTimeout(late); st.dispose(); stage.current = null; holder.replaceChildren(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const n = Math.max(6, word.length), long = word.length > 16;
    const at = (e: React.PointerEvent) => { const el = root.current!, b = el.getBoundingClientRect(), kx = b.width ? (el.clientWidth || b.width) / b.width : 1, ky = b.height ? (el.clientHeight || b.height) / b.height : 1; stage.current?.point((e.clientX - b.left) * kx, (e.clientY - b.top) * ky); };   // 場面が縮めてあっても(Fit) 指の位置がずれない
    const down = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest('[data-smash-skip]') || finger.current !== null || e.button > 0) return; e.preventDefault(); at(e); finger.current = e.pointerId; try { root.current!.setPointerCapture(e.pointerId); } catch { /* つかめなくても 離せば終わる */ } press(); };
    const up = (e: React.PointerEvent) => { if (finger.current === e.pointerId) release(); };
    return (
        <div ref={root} data-smash={ph} data-smash-kind={kind} data-smash-k={res ? res.k.toFixed(2) : undefined} onPointerDown={down} onPointerMove={at} onPointerUp={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()}
            style={{ position: 'absolute', inset: 0, zIndex: 60, overflow: 'hidden', background: kind === 'rock' && tone === 'cave' ? 'radial-gradient(circle at 50% 42%, #2C3C58, #06080E 78%)' : K.bg, userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'none', cursor: ph === 'charge' && auto === undefined ? 'pointer' : 'default', animation: 'sm-in .18s both' }}>
            <style>{CSS}</style>
            <div ref={foeBox} style={{ position: 'absolute', inset: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={foeEl} src={foe} alt="" draggable={false} style={{ position: 'absolute', left: '50%', top: '42%', width: 'min(300px, 40vh)', height: 'min(300px, 40vh)', margin: 'calc(min(300px, 40vh) / -2) 0 0 calc(min(300px, 40vh) / -2)', objectFit: 'contain', filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.7))' }} />
            </div>
            <div ref={host} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
            {ph === 'charge' && <>
                <div style={{ position: 'absolute', left: 10, right: 10, top: '29%', textAlign: 'center', pointerEvents: 'none' }}>
                    <div data-smash-say style={{ display: 'inline-block', padding: '5px 16px 6px', borderRadius: 99, background: 'rgba(8,6,10,.62)', fontSize: 15, fontWeight: 900, letterSpacing: 3, color: '#FFF6C8', marginBottom: 6 }}>{tap && lang === 'ja' ? K.ja[0].replace('長押しで', 'この言葉で') : K[lang][0]}</div>
                    {!tap && auto === undefined && <div data-smash-how style={{ fontSize: 13.5, fontWeight: 900, color: '#FFF6C8', textShadow: '0 1px 4px #000, 0 0 8px #000', marginBottom: 4 }}>{T.how}</div>}
                    <div ref={wordEl} className="sm-word" style={{ fontSize: long ? 'min(7vw, 34px)' : `min(${Math.min(17, 96 / n)}vw, ${Math.min(92, 560 / n)}px)`, whiteSpace: long ? 'normal' : 'nowrap', color: full ? '#FFF6C8' : '#fff', WebkitTextStroke: `5px ${K.ink}`, textShadow: `0 4px 0 ${K.ink}, 0 0 ${full ? 46 : 22}px ${color}` }}>{word}</div>
                </div>
                {auto === undefined && (
                    <div style={{ position: 'absolute', left: 16, right: 16, bottom: 'calc(env(safe-area-inset-bottom) + 16px)', maxWidth: 420, margin: '0 auto', display: 'grid', gap: 4, justifyItems: 'center' }}>
                        <button data-smash-hold type="button" style={{ position: 'relative', overflow: 'hidden', width: '100%', minHeight: 74, borderRadius: 20, border: `3px solid ${full ? '#FFF6C8' : color}`, background: K.btn, color: '#fff', fontFamily: 'inherit', fontWeight: 900, fontSize: full ? 27 : 19, letterSpacing: 3, cursor: 'pointer', touchAction: 'none', boxShadow: full ? `0 0 44px ${color}, inset 0 2px 0 rgba(255,255,255,.3)` : '0 6px 0 rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.18)' }}>
                            <div ref={bar} style={{ position: 'absolute', inset: 0, transformOrigin: '0 50%', transform: 'scaleX(0)', background: `linear-gradient(90deg, ${color}, #FFE9A0)`, opacity: .85 }} />
                            <span style={{ position: 'relative', textShadow: '0 2px 4px #000' }}>{tap ? (lang === 'ja' ? '叩きこむ' : 'STRIKE') : full ? T.letgo : T.hold}</span>
                        </button>
                        <button data-smash-skip type="button" onClick={() => go(.22, false)} style={{ minHeight: 40, padding: '0 20px', border: 0, background: 'none', color: '#FFF8E2', textShadow: '0 1px 4px #000, 0 0 8px #000', fontFamily: 'inherit', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>{T.skip}</button>
                    </div>
                )}
            </>}
            {res && (
                <div style={{ position: 'absolute', left: 0, right: 0, top: '64%', textAlign: 'center', pointerEvents: 'none', animation: `sm-hit .3s ${kind === 'glass' ? '.5s' : '.14s'} cubic-bezier(.2,1.5,.4,1) both` }}>
                    <div className="sm-word" style={{ fontSize: res.k > .8 ? 'min(13vw, 66px)' : 'min(10vw, 46px)', color: res.k > .8 ? '#FFF6C8' : '#fff', WebkitTextStroke: `6px ${K.ink}`, textShadow: `0 4px 0 ${K.ink}, 0 0 30px ${color}` }}>{res.just ? T.just : res.k > .8 ? K[lang][1] : res.k > .4 ? T.mid : T.low}</div>
                    {res.dug > 0 && <div data-smash-dug={res.dug} style={{ marginTop: 6, fontSize: 18, fontWeight: 900, color: '#F6C85F', textShadow: '0 2px 5px #000, 0 0 3px #000' }}>{T.dug} +{res.dug}</div>}
                </div>
            )}
        </div>
    );
}

const CSS = `
@keyframes sm-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes sm-hit { from { opacity: 0; transform: scale(2.2) rotate(-6deg) } to { opacity: 1; transform: scale(1) rotate(-3deg) } }
.sm-word { font-family: "Arial Black", Impact, Arial, sans-serif; font-style: italic; font-weight: 900; line-height: 1.12; letter-spacing: -.5px; paint-order: stroke fill; }
`;
