'use client';
/**
 * 試練の画面: バッジ試験・草むらの鳴き声・住人の手紙。
 * 2026-12-23 本人「ポケモンでてないとただの試験みたいでしょ？ うまく派手にやって」で作り直した。前は 背景の上に 問題と選択肢だけだった。
 *   - badge  = 相手の切り札と 隊の3体が向き合う。当てると 隊の子が順に自分の技を撃つ。外すと 撃たれる。必要な数を当てたら その場で倒れて勝ち
 *   - cry    = 草むらに隠れた子。当てると 草を割って飛び出す
 *   - letter = 手紙を運んできた子。当てるたびに 姿が見えてくる
 * 聞く問題は 相手がしゃべる(声の輪が出る)。文字は隠したまま、見たい人は開ける。
 */
import { useEffect, useRef, useState } from 'react';
import { burst, cast, confetti, encounter, summon, victory, type FxEl } from './Fx';
import { snd, sndWarm } from './FxSound';
import { sigName } from './MonKit';
import { lineOf } from './voice';
import { AWAKE_CSS } from './Awake';
import Fit from '../Fit';

export type TrialMon = { id: string; name: string; img: string; el: FxEl; color: string };
export type TrialQ = { k: string; s?: string; q?: string; c: string[]; a: number; n: string; au?: string; ph?: string; hide?: boolean; p?: string; jp?: string; cj?: string[] };
const AB = ['A', 'B', 'C', 'D'];

export default function Trial({ mode, bg, foe, team, who, face, place, qs, docs, kind, tr, per, skip, onPick, onEnd, onAgain, onQuit }: {
    mode: 'badge' | 'cry' | 'letter'; bg: string; foe: TrialMon | null; team: TrialMon[]; who: string; face?: string; place: string; qs: TrialQ[]; docs?: { h?: string; b: string }[]; kind?: string; tr?: string; per: number; skip?: boolean;
    onPick: (i: number, right: boolean) => void; /** ok = 当てた数。badge は勝った時だけ呼ぶ */ onEnd: (ok: number) => void; onAgain?: () => void; onQuit: () => void;
}) {
    const badge = mode === 'badge', n = qs.length, need = Math.ceil(n * .6);
    const [ph, setPh] = useState<'in' | 'ask' | 'fx' | 'why' | 'lost' | 'out'>('in'), [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [ok, setOk] = useState(0), [ng, setNg] = useState(0), [say, setSay] = useState<{ me: boolean; t: string } | null>(null), [text, setText] = useState(false), [talk, setTalk] = useState(false), [open, setOpen] = useState(false);
    const q = qs[i], right = pick === q.a, root = useRef<HTMLDivElement>(null), foeEl = useRef<HTMLImageElement>(null), mates = useRef<(HTMLImageElement | null)[]>([]), side = useRef<HTMLDivElement>(null), voice = useRef<HTMLAudioElement | null>(null), timers = useRef<number[]>([]), out = useRef(false);
    const later = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
    const win = badge && ok >= need, lose = badge && ng > n - need, last = win || lose || i + 1 >= n, shown = mode === 'cry' ? ok > 0 : true;
    const hear = (src?: string) => { voice.current?.pause(); setTalk(false); if (!src) return; const a = new Audio(src); voice.current = a; a.onplaying = () => setTalk(true); a.onended = a.onpause = a.onerror = () => { if (voice.current === a) setTalk(false); }; a.play().catch(() => setTalk(false)); };
    useEffect(() => {
        sndWarm(['cutin', 'charge', 'crit', 'kill', 'chime', 'debuff', 'summon', 'shatter', 'whoosh', ...team.map(t => `${t.el}-hit`), ...(foe ? [`${foe.el}-hit`] : [])]);
        snd(badge ? 'cutin' : 'wind', 0, { vol: .7 }); const ts = timers.current;
        if (badge && foe) later(350, () => encounter(foe.el, true));
        later(badge ? 2000 : 1300, () => { setPh('ask'); hear(qs[0].au); });
        return () => { ts.forEach(window.clearTimeout); voice.current?.pause(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const answer = (j: number) => {
        if (ph !== 'ask') return; const hit = j === q.a, k = i % Math.max(1, team.length), me = team[k], el = mates.current[k];
        voice.current?.pause(); setPick(j); setPh('fx'); onPick(i, hit); setText(true); side.current?.scrollTo({ top: 0 });
        if (hit) {
            const m = ok + 1, ko = badge && m >= need; setOk(m); if (me) setSay({ me: true, t: lineOf(me.id, 'hit', i) });
            if (badge && foe && me) { const t = cast(ko ? 'big' : 'type', el, foeEl.current, me.el, { mon: me.id, name: sigName(me.id) || undefined, img: me.img, tier: Math.min(3, m), power: Math.min(3, 1 + m), text: ko ? 'とどめ！' : '命中！', root: root.current, kill: ko }); later(t + (ko ? 1500 : 950), () => setPh('why')); }
            else if (mode === 'cry') { snd('shatter', 0, { vol: .5 }); snd('summon', .1); burst(foeEl.current || { x: innerWidth / 2, y: innerHeight * .3 }, foe?.el || 'grass', 3); summon(foeEl.current, foe?.el || 'grass'); confetti('grass', 40); later(1300, () => setPh('why')); }
            else { snd('chime', 0, { vol: .8, rate: .9 + m * .1 }); if (foeEl.current) burst(foeEl.current, foe?.el || 'light', 1 + m * .5); if (m === n) { snd('summon', .2); later(200, () => { victory(foeEl.current, foe?.el || 'light'); confetti(foe?.el || 'light', 50); }); } later(m === n ? 1500 : 700, () => setPh('why')); }
        } else {
            setNg(v => v + 1);
            if (badge && foe) { setSay({ me: false, t: lineOf(foe.id, 'hit', i) }); const t = cast('type', foeEl.current, el, foe.el, { mon: foe.id, name: sigName(foe.id) || undefined, power: 2, text: '痛っ！', hurt: true, root: root.current }); later(t + 900, () => setPh('why')); }
            else { snd('debuff', 0, { vol: .7 }); if (me) setSay({ me: true, t: lineOf(me.id, 'miss', i) }); later(700, () => setPh('why')); }
        }
        try { navigator.vibrate?.(hit ? 40 : [20, 30, 20]); } catch { /* 震えない端末 */ }
    };
    const end = () => { if (out.current) return; out.current = true; onEnd(ok); };
    const next = () => {
        if (ph !== 'why') return; snd('click', 0, { vol: .5 });
        if (!last) { const nx = qs[i + 1]; setI(i + 1); setPick(null); setSay(null); setText(false); setPh('ask'); side.current?.scrollTo({ top: 0 }); if (nx.au && nx.au !== q.au) hear(nx.au); return; }
        if (!badge) { end(); return; }
        if (win) { setPh('out'); victory(mates.current[0], team[0]?.el || 'light', true); confetti(team[0]?.el || 'light', 60); later(1500, end); } else setPh('lost');
    };
    useEffect(() => { if (skip && !out.current) { out.current = true; voice.current?.pause(); onEnd(n); } }, [skip]);   // eslint-disable-line react-hooks/exhaustive-deps
    const keys = useRef<(e: KeyboardEvent) => void>(() => { /* 下で入れる */ });
    keys.current = e => { if (e.repeat) return; const j = '1234'.indexOf(e.key); if (e.key.length === 1 && j >= 0 && j < q.c.length) answer(j); else if (e.key === 'Enter' && !(e.target as HTMLElement | null)?.closest?.('button, summary')) next(); };
    useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    const blind = !!q.hide && !text, long = !blind && q.c.some(c => c.length > 22), asking = ph === 'ask' || ph === 'fx' || ph === 'why', hp = badge ? Math.max(0, 1 - ok / need) : 0, lit = mode === 'letter' ? ok / n : 1;
    const holeS = (q.s || '').split(/-{3,}|_{3,}/), chosen = pick === null ? null : q.c[q.a];
    const letter = docs && <>{kind && <small>{kind}</small>}{docs.map((d, j) => <div key={j}>{d.h && <b>{d.h}</b>}{d.b}</div>)}</>;
    return (
        <Fit h={560} z={70} max={700}>
        <div ref={root} data-trial={ph} data-trial-mode={mode} data-trial-i={i} data-trial-ok={ok} data-trial-a={process.env.NODE_ENV !== 'production' ? q.a : undefined} data-fx-root className={`aw tl ${mode}`} style={{ ['--c' as string]: team[0]?.color || '#F6C85F' }}>
            <style>{AWAKE_CSS + CSS}</style>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="aw-bg" src={bg} alt="" /><div className="aw-veil" />
            <div className="aw-main">
                <div className="aw-stage tl-stage">
                    {badge && <div className="tl-hp"><b>{foe?.name}</b><i><u style={{ width: `${hp * 100}%` }} /></i></div>}
                    {foe && <div className={`tl-foe${win && (ph === 'why' || ph === 'out') ? ' ko' : ''}${mode === 'cry' ? (ok ? ' jump' : ph === 'why' && ng ? ' run' : ' hid') : ''}`}>
                        {talk && <><span className="tl-wave" /><span className="tl-wave b" /></>}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img ref={foeEl} src={foe.img} alt={shown ? foe.name : ''} draggable={false} style={{ filter: mode === 'letter' ? `brightness(${(lit < 1 ? lit * .5 : 1).toFixed(2)}) saturate(${lit}) drop-shadow(0 0 ${6 + lit * 14}px ${foe.color})` : mode === 'cry' && !ok ? 'brightness(0) drop-shadow(0 0 8px rgba(180,255,190,.8))' : `drop-shadow(0 14px 12px rgba(0,0,0,.55))` }} />
                    </div>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {mode === 'cry' && <div className={`tl-bush${ok ? ' open' : ''}`}>{[0, 1, 2].map(k => <img key={k} src={`/duel/rail/bush-${k}.webp`} alt="" />)}</div>}
                    <div className="tl-team">{team.slice(0, 3).map((m, k) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={m.id} ref={e => { mates.current[k] = e; }} src={m.img} alt={m.name} draggable={false} className={k === i % team.length ? 'on' : ''} />)}</div>
                    {say && asking && <div className={`aw-say ${say.me ? 'me' : 'foe'}`} key={`${i}${say.t}`}>{say.t}</div>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {ph === 'in' && <div className="tl-cut">{face && <img src={face} alt={who} />}<div><small>{badge ? `${place}のバッジ試験` : mode === 'cry' ? '草むらの鳴き声' : `${who}からの手紙`}</small><h2>{badge ? <><span>{who}の</span><span>最後の1体</span></> : mode === 'cry' ? 'なにか、いる。' : '読んで、答えて。'}</h2></div></div>}
                </div>
                {asking && <div className="aw-side" ref={side} data-fit-grow={pick === null ? '' : undefined}>
                    {docs && pick === null && <div className="tl-letter"><div data-doc className="aw-paper tl-doc">{letter}</div><button data-doc-open onClick={() => setOpen(true)}>大きく読む</button></div>}
                    <div className="aw-paper" key={i} data-trial-q>
                        <div className="aw-ask"><b>{q.ph ? '写真に合う文は？' : q.hide ? '合う返事は？' : q.au ? '声を聞いて答える' : docs ? `${i + 1} つめの質問` : '空所に入るのは？'}</b>{badge && ok < need && <span>あと {need - ok}発で たおせる</span>}</div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {q.ph && <img className="tl-ph" src={q.ph} alt="" />}
                        {q.s && <p className="aw-en">{holeS.map((s, j) => <span key={j}>{s}{j < holeS.length - 1 && <b className={chosen ? 'aw-word now' : 'aw-hole'} data-ng={chosen && !right ? '' : undefined}>{chosen || '　　　'}</b>}</span>)}</p>}
                        {q.q && <p className="aw-en">{q.q}</p>}
                        {docs && q.jp && <p className="aw-ja">{q.jp}</p>}
                        {q.p && pick !== null && <p className="aw-en">{q.p}</p>}
                        {q.au && <div className="tl-ear"><button data-replay onClick={() => hear(q.au)} className={talk ? 'on' : ''}><i /><i /><i /><i /><i />{talk ? mode === 'cry' ? '声が する' : `${foe?.name || '声'}が しゃべっている` : 'もう一度 聞く'}</button>{q.hide && pick === null && !text && <button onClick={() => setText(true)}>文字も見る</button>}</div>}
                    </div>
                    {pick === null ? <div className={`aw-tiles${long ? ' long' : ''}${blind ? ' abc' : ''}`} key={`t${i}${blind}`}>{q.c.map((c, j) => <button key={j} data-trial-pick={j} className="aw-tile" style={{ animationDelay: `${j * .05}s` }} onClick={() => answer(j)}>{blind ? AB[j] : c}</button>)}</div>
                        : <div className="aw-why" data-trial-why>
                            <div className="aw-res" data-ng={right ? undefined : ''}>{right ? <>{badge ? '命中！' : mode === 'cry' ? '飛び出した！' : '正解！'}{!badge && <span>経験 +{per}</span>}</> : <>はずれ<span>答え {q.hide ? AB[q.a] : q.c[q.a].length < 24 ? q.c[q.a] : ''}</span></>}</div>
                            <div className="tl-list">{q.c.map((c, j) => <div key={j} className={j === q.a ? 'ok' : j === pick ? 'ng' : ''}><b>{c}</b>{q.cj?.[j] && <span>{q.cj[j]}</span>}</div>)}</div>
                            {ph === 'why' && <>{!docs && q.jp && <p>{q.jp}</p>}<p>{q.n}</p>
                                {tr && last && <details><summary>聞いた文を 読む</summary><p style={{ whiteSpace: 'pre-wrap' }}>{tr}</p></details>}
                                <div className="tl-foot"><button className="aw-go" data-trial-next onClick={next}>{win ? 'バッジを 受けとる' : !last ? '次へ' : badge ? '……' : mode === 'cry' ? (ok ? `${foe?.name || ''}を 迎える` : '野原へ') : ok === n && foe ? `${foe.name}を 迎える` : '野原へ'}</button></div></>}
                        </div>}
                </div>}
                {ph === 'lost' && <div className="aw-title end"><h2>押し返された</h2><p>{need}発 当てれば勝てる。いま {ok}発。</p><button className="aw-go" data-trial-again onClick={onAgain}>もう一度 挑む</button><button className="aw-all" onClick={onQuit}>いったん野原へ</button></div>}
            </div>
            {open && <div className="aw-over" onClick={() => setOpen(false)}><div onClick={e => e.stopPropagation()}><div className="tl-doc big">{letter}</div><button className="aw-go" style={{ marginTop: 14 }} data-doc-close onClick={() => setOpen(false)}>答えにもどる</button></div></div>}
            {(ph === 'ask' || ph === 'why') && !win && <button className="aw-quit" data-trial-quit onClick={onQuit}>やめる</button>}
        </div>
        </Fit>
    );
}

const CSS = `
.tl .aw-bg { object-position: 50% 60%; } .tl .aw-veil { background: linear-gradient(180deg, rgba(7,8,15,.08) 34%, rgba(7,8,15,.8) 60%, #07080F); }
.tl-stage { min-height: 236px; } .tl.letter .tl-stage { min-height: 118px; } .tl .aw-side { max-height: 74%; } .tl.letter .aw-side { max-height: 84%; } .tl .aw-say { z-index: 3; }
.tl-foe { position: absolute; right: 7%; top: 8%; width: min(54vw, 29vh, 300px); aspect-ratio: 1; animation: tl-foe .6s .5s cubic-bezier(.1,1.2,.3,1) both; } .tl-foe img { position: relative; width: 100%; height: 100%; object-fit: contain; transition: filter .7s; animation: aw-float 3.4s ease-in-out infinite; }
.tl-foe.ko { transition: all 1s; animation: none; opacity: 0; transform: translateY(40px) rotate(16deg) scale(.7); filter: brightness(3) grayscale(1); }
.tl.cry .tl-foe { right: auto; left: 50%; top: auto; bottom: 13%; margin-left: calc(min(46vw, 24vh, 270px) / -2); } .tl.cry .tl-foe.hid { animation: tl-hid 1.6s ease-in-out infinite; } .tl.cry .tl-foe.jump { animation: tl-jump .7s cubic-bezier(.2,1.4,.4,1) both; z-index: 2; } .tl.cry .tl-foe.run { animation: tl-run .8s ease-in both; }
.tl.letter .tl-foe { right: 50%; margin-right: calc(min(36vw, 15vh, 210px) / -2); top: 6%; width: min(36vw, 15vh, 210px); } .tl.letter[data-trial=in] .tl-foe { top: 16%; width: min(60vw, 30vh); margin-right: calc(min(60vw, 30vh) / -2); }
@media (max-aspect-ratio: 11/10) { .tl.letter .tl-team, .tl.letter .aw-say { display: none; } }
.tl-bush { position: absolute; left: 50%; bottom: 8%; display: flex; width: min(94vw, 560px); transform: translateX(-50%); } .tl-bush img { flex: 1; min-width: 0; margin: 0 -7%; height: min(20vh, 190px); object-fit: contain; object-position: 50% 100%; transform-origin: 50% 100%; animation: tl-sway .9s ease-in-out infinite alternate; filter: brightness(.75); } .tl-bush img:nth-child(2) { animation-delay: -.5s; z-index: 1; } .tl-bush.open img { animation: tl-part .6s ease-out both; }
.tl-team { position: absolute; left: 3%; bottom: 3%; display: flex; align-items: flex-end; } .tl-team img { width: min(23vw, 12vh, 130px); aspect-ratio: 1; object-fit: contain; margin-right: -5px; filter: brightness(.72) drop-shadow(0 8px 7px rgba(0,0,0,.55)); transform-origin: 50% 100%; transition: transform .35s, filter .35s; animation: tl-in .5s .7s both; } .tl-team img.on { transform: scale(1.32); filter: brightness(1.06) drop-shadow(0 0 10px var(--c)) drop-shadow(0 8px 7px rgba(0,0,0,.55)); z-index: 1; }
.tl.cry .tl-team { display: none; }
.tl-hp { position: absolute; left: 5%; top: calc(env(safe-area-inset-top) + 62px); width: min(40vw, 220px); text-shadow: 0 2px 6px #000; animation: aw-rise .4s 1.2s both; } .tl-hp b { font-size: 15px; } .tl-hp i { display: block; height: 11px; margin-top: 5px; padding: 2px; border-radius: 99px; background: rgba(7,8,15,.75); box-shadow: 0 0 0 1.5px rgba(255,246,200,.6); } .tl-hp u { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #E5484D, #FF9F6B); transition: width .7s .35s; }
.tl .aw-say.me { left: 6%; right: auto; top: auto; bottom: calc(min(30vw, 16vh, 170px) + 4%); border-radius: 16px 16px 16px 4px; } .tl .aw-say.foe { right: 40%; top: 20%; border-radius: 16px 16px 4px 16px; } .tl.cry .aw-say { display: none; }
.tl-wave { position: absolute; inset: 14%; border-radius: 50%; border: 3px solid #FFF3C4; animation: tl-wave 1.3s linear infinite; } .tl-wave.b { animation-delay: .65s; }
.tl-cut { position: absolute; z-index: 5; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: center; gap: 14px; padding: 0 16px; background: linear-gradient(180deg, transparent, rgba(7,8,15,.88) 62%, rgba(7,8,15,.7)); animation: tl-cut 2s cubic-bezier(.1,1,.3,1) both; } .tl-cut img { height: min(38vh, 330px); max-width: 44vw; object-fit: contain; object-position: 50% 100%; filter: drop-shadow(0 0 16px rgba(0,0,0,.7)); } .tl-cut div { padding-bottom: 15vh; } .tl[data-trial=in] .tl-team { bottom: 46%; } .tl[data-trial=in] .tl-foe { top: 13%; } .tl-cut small { font-size: 13px; font-weight: 800; color: #F6C85F; } .tl-cut h2 { margin: 5px 0 0; font-family: 'Shippori Mincho', 'Yu Mincho', serif; font-size: clamp(22px, 6vw, 38px); line-height: 1.35; text-shadow: 0 2px 12px #000; }
.tl.letter .tl-cut, .tl.cry .tl-cut { animation-duration: 1.35s; }
.tl-letter { position: relative; } .tl-letter button { position: absolute; right: 8px; bottom: 15px; min-height: 40px; padding: 0 13px; border: 0; border-radius: 10px; background: #2A1F08; color: #FFE08A; font-family: inherit; font-size: 12.5px; font-weight: 800; cursor: pointer; } .tl-doc.big { max-height: none; margin: 0; font-size: 16px; } .tl-cut h2 span { display: inline-block; }
.tl-doc:not(.big) { max-height: 25vh; padding-bottom: 46px; } .tl-doc { overflow-y: auto; margin-bottom: 9px; font-family: Georgia, serif; font-size: 15px; line-height: 1.65; white-space: pre-wrap; } .tl-doc small { display: block; font: 800 11px/1.4 inherit; font-family: inherit; color: #8A6A1C; } .tl-doc > div + div { margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(138,106,28,.5); } .tl-doc b { display: block; margin-bottom: 3px; }
.tl-ph { display: block; width: 100%; max-height: 24vh; object-fit: cover; border-radius: 9px; margin-bottom: 6px; }
.tl-ear { display: flex; gap: 8px; margin-top: 4px; } .tl-ear button { display: flex; align-items: center; justify-content: center; gap: 3px; min-height: 48px; padding: 0 14px; border: 0; border-radius: 11px; background: rgba(138,106,28,.14); color: #4B3E1C; font-family: inherit; font-size: 13px; font-weight: 800; cursor: pointer; } .tl-ear button:first-child { flex: 1; } .tl-ear i { width: 3px; height: 9px; border-radius: 9px; background: #B4801F; } .tl-ear i:last-of-type { margin-right: 7px; } .tl-ear .on i { animation: tl-eq .5s ease-in-out infinite alternate; } .tl-ear .on i:nth-child(2n) { animation-delay: -.25s; } .tl-ear .on i:nth-child(3) { animation-delay: -.4s; }
.aw-tiles.abc { grid-template-columns: repeat(auto-fit, minmax(60px, 1fr)); } .abc .aw-tile { min-height: 82px; font-size: 30px; text-align: center; }
.tl-list { display: grid; gap: 4px; margin: 8px 0; } .tl-list div { display: flex; flex-wrap: wrap; gap: 0 10px; align-items: baseline; padding: 3px 10px; border-left: 3px solid transparent; color: #B9B1C9; font-size: 13px; } .tl-list b { font-family: Georgia, serif; font-size: 14.5px; } .tl-list .ok { border-color: #59D98B; color: #C9FFDB; } .tl-list .ng { border-color: #E9836B; color: #FFC4B4; }
.tl details { margin: 0 2px 11px; font-size: 13px; } .tl summary { cursor: pointer; min-height: 32px; color: #F6C85F; font-weight: 800; }
.tl .aw-why > p { margin-bottom: 8px; } .tl-foot { position: sticky; bottom: -2px; padding: 8px 0 6px; background: linear-gradient(180deg, transparent, #0A0B14 30%); }
@media (min-width: 900px) and (min-aspect-ratio: 11/10) {
  .tl .aw-veil { background: linear-gradient(90deg, rgba(7,8,15,0) 40%, rgba(7,8,15,.7) 62%, rgba(7,8,15,.8)), linear-gradient(180deg, transparent 70%, rgba(7,8,15,.55)); }
  .tl-foe { right: 5%; top: 15%; width: min(27vw, 44vh, 380px); } .tl.cry .tl-foe { bottom: 24%; margin-left: calc(min(27vw, 44vh, 380px) / -2); } .tl.letter .tl-foe { width: min(24vw, 38vh, 330px); top: 22%; margin-right: calc(min(24vw, 38vh, 330px) / -2); } .tl-team { bottom: 9%; } .tl-team img { width: min(13vw, 19vh, 165px); } .tl .aw-say.me { bottom: calc(min(17vw, 25vh, 218px) + 10%); } .tl-hp { top: 88px; } .tl-bush { bottom: 16%; width: 44vw; } .tl-bush img { height: 30vh; }
  .tl-cut { bottom: 8%; } .tl-doc:not(.big) { max-height: 40vh; font-size: 16px; }
}
@keyframes tl-foe { from { opacity: 0; transform: translateX(60%) scale(1.5); } } @keyframes tl-in { from { opacity: 0; translate: -60px 0; } }
@keyframes tl-hid { 0%, 70%, 100% { transform: translateY(16%); } 78% { transform: translate(-5%, 6%); } 88% { transform: translate(5%, 8%); } } @keyframes tl-jump { from { transform: translateY(40%) scale(.6); } 55% { transform: translateY(-16%) scale(1.2); } to { transform: translateY(4%) scale(1.12); } } @keyframes tl-run { to { transform: translateX(120vw) translateY(10%); } }
@keyframes tl-sway { from { transform: rotate(-3deg); } to { transform: rotate(4deg); } } @keyframes tl-part { to { transform: translateY(60%) scale(1.15, .5); opacity: 0; } }
@keyframes tl-wave { from { transform: scale(.7); opacity: .9; } to { transform: scale(1.9); opacity: 0; } } @keyframes tl-eq { from { height: 6px; } to { height: 22px; } }
@keyframes tl-cut { 0% { opacity: 0; transform: translateX(-60px); } 16%, 84% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateX(50px); } }
`;
