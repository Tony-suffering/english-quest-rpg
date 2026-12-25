'use client';
/**
 * 相棒の覚醒(Part 6)。2026-12-23 本人「ここもだめ もっとたのしくわかりやすく」で作り直した。
 * 前: 長い英文と 選択肢が並ぶだけの問題集の画面。相棒は左上の小さな絵。
 * いま: 相棒が 4枚の札で封じられている。空所を1つ埋めるたびに 札が1枚破れて、相棒に色が戻る。
 *   - 見せるのは いま要る文と その前後だけ。同じ文の日本語を すぐ下に出す(空所は空いたまま)。全文は いつでも開ける
 *   - 何を考える問題かを 一言で出す(形 / 時 / 意味 / つなぎ / 1文)
 *   - 外しても終わらない。その札が燃えて もう1回選べる(経験は半分)
 *   - 2枚以上破れたら、最後は 長押しで残りの封を焼き切る
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { burst, confetti, shake, victory, type FxEl } from './Fx';
import { snd, sndWarm } from './FxSound';
import { lineOf } from './voice';
import Smash from './Smash';
import Fit from '../Fit';

export type AwakeQ = { no: number; c: string[]; a: number; n: string; t?: string };
export type AwakeRes = { ok: number; torn: number; xp: number };
const ASK: Record<string, [string, string]> = {
    pos: ['形をえらぶ', '意味は同じ。前後の語に合う形は？'], verb: ['時をえらぶ', 'いつの話？ 主語はだれ？'], vocab: ['意味でえらぶ', '日本語の空いた所に入るのは？'], word: ['指すものをえらぶ', '前に出てきた何のこと？'],
    transition: ['つなぎをえらぶ', '前の文と うしろの文は どうつながる？'], sentence: ['1文をえらぶ', '前とうしろが つながる文は？'],
};
const HOLE = /§(\d+)§/;
const ABBR = /(?:^|[\s(])(?:Mr|Mrs|Ms|Dr|St|Ave|No|Inc|Co|Ltd|Corp|Jr|Sr|vs|etc|e\.g|i\.e|[A-Z])\.$/;
/** 英文を文ごとに。1文まるごとの空所(§138§ の後ろに大文字)は それだけで1つ */
const cutEn = (p: string) => p.split(/\n+/).flatMap(par => {
    const out: string[] = []; let cur = '';
    for (const w of par.trim().match(/[^\s]*\s|[^\s]+$/g) || []) {   // 空白のすぐ後ろで切る(後ろ読みの正規表現は 古い iPhone が読めず、頁ごと開けなくなるので使わない)
        cur += w; const t = cur.trim();
        if (/[.!?]["”')]*$/.test(t) && !ABBR.test(t) || /^§\d+§$/.test(t)) { out.push(t); cur = ''; }
    }
    if (cur.trim()) out.push(cur.trim());
    // 文の頭の1語の空所(§140§, it has ...)は コンマが付くので 上では切れない。小文字が続く物だけ つなぎ直す
    return out.reduce<string[]>((a, s) => { if (a.length && /^§\d+§$/.test(a[a.length - 1]) && /^[a-z]/.test(s)) a[a.length - 1] += ` ${s}`; else a.push(s); return a; }, []);
}).filter(Boolean);
const cutJa = (p: string) => p.split(/\n+/).flatMap(par => par.trim().replace(/([。！？」])(?=[^」）)。])/g, '$1\n').replace(/^(§\d+§)\s+/gm, '$1\n').split('\n')).map(s => s.trim()).filter(Boolean);

export default function Awake({ img, id, name, el, color, passage, jp, kind, qs: qs0, onPick, onDone, onQuit }: {
    img: string; id: string; name: string; el: FxEl; color: string; passage: string; jp?: string; kind?: string; qs: AwakeQ[];
    /** 1回めの答えだけ知らせる */ onPick?: (i: number, right: boolean) => void; onDone: (r: AwakeRes) => void; onQuit: () => void;
}) {
    // 2026-12-25 本人「1問でいい」: 空所は 最初の1つだけ聞く。当てたら 4枚の札が いっぺんに破れる。ほかの空所は 答えを入れた形で読ませる
    const qs = useMemo(() => qs0.slice(0, 1), [qs0]);
    const [i, setI] = useState(0), [bad, setBad] = useState<number | null>(null), [end, setEnd] = useState<'' | 'ok' | 'ng'>(''), [torn, setTorn] = useState<number[]>([]), [ph, setPh] = useState<'in' | 'ask' | 'smash' | 'done'>('in');
    const [peek, setPeek] = useState<number | null>(null), [all, setAll] = useState(false), [say, setSay] = useState(''), [xp, setXp] = useState(0);
    const ok = useRef(0), mon = useRef<HTMLImageElement>(null), root = useRef<HTMLDivElement>(null), side = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]), out = useRef(false);
    const after = (ms: number, f: () => void) => { timers.current.push(window.setTimeout(f, ms)); };
    const q = qs[i], last = i + 1 >= qs.length, en = useMemo(() => cutEn(passage), [passage]), ja = useMemo(() => cutJa(jp || ''), [jp]);
    useEffect(() => {
        sndWarm(['shatter', 'chime', 'buff', 'debuff', 'evolve', 'crit', 'rumble', 'whoosh', `${el}-hit`, `${el}-cast`]);
        snd('rumble', 0, { vol: .5 }); const a = window.setTimeout(() => setPh('ask'), 2100), t = timers.current;
        return () => { window.clearTimeout(a); t.forEach(window.clearTimeout); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const pick = (j: number) => {
        if (ph !== 'ask' || end || j === bad) return; setPeek(null);
        const right = j === q.a; if (bad === null) onPick?.(i, right);
        if (!right) {
            snd('debuff', 0, { vol: .7 }); shake(root.current, 1); setSay(lineOf(id, 'miss', i));
            if (bad === null) setBad(j); else setEnd('ng');
            return;
        }
        const n = torn.length + 1; if (bad === null) ok.current++;
        setXp(x => x + (bad === null ? 20 : 10)); setTorn(t => [...t, i]); setEnd('ok'); setSay(lineOf(id, 'hit', i));
        snd('shatter', 0, { vol: .8, rate: .9 + n * .08 }); snd(`${el}-hit`, .05, { vol: .8 }); snd('chime', .22, { vol: .7, rate: .9 + n * .1 });
        if (mon.current) burst(mon.current, el, Math.min(3, 1 + n * .5)); shake(root.current, Math.min(3, n));
        try { navigator.vibrate?.(30 + n * 15); } catch { /* 震えない端末 */ }
        side.current?.scrollTo({ top: 0 });
    };
    const next = () => {
        if (!end) return; snd('click', 0, { vol: .5 });
        if (!last) { setI(i + 1); setBad(null); setEnd(''); setSay(''); side.current?.scrollTo({ top: 0 }); return; }
        if (torn.length >= 1) { broke(); return; }   // 2026-12-25 本人「正直この封筒みたいのもつまらない」: 長押しの場面は はさまず、そのまま 目覚める
        setPh('done');
    };
    const broke = () => { setPh('done'); snd('evolve'); after(60, () => { victory(mon.current, el, true); confetti(el, 70); }); };
    const leave = () => { if (out.current) return; out.current = true; onDone({ ok: ok.current, torn: torn.length, xp }); };
    const keys = useRef<(e: KeyboardEvent) => void>(() => { /* 下で入れる */ });
    keys.current = e => {
        if (e.repeat || e.key.length !== 1 && e.key !== 'Enter') return; const j = '1234'.indexOf(e.key);
        if (ph === 'ask' && !end && j >= 0 && j < q.c.length) pick(j);
        else if (e.key === 'Enter' && !(e.target as HTMLElement | null)?.closest?.('button, summary')) { if (ph === 'ask' && end) next(); else if (ph === 'done') leave(); }
    };
    useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    const full = q.t === 'sentence', at = en.findIndex(s => s.includes(`§${q.no}§`)), jat = ja.findIndex(s => s.includes(`§${q.no}§`));
    /** 空所。埋めた所は語、いまの所は光る穴、先の所は小さい穴 */
    const fill = (s: string, jpn = false) => s.split(/(§\d+§)/).map((p, k) => {
        const m = p.match(HOLE); if (!m) return <span key={k}>{p}</span>;
        const x = qs.findIndex(v => v.no === Number(m[1])), v = qs[x]; if (!v) { const o = qs0.find(z => z.no === Number(m[1])); return o && !jpn ? <span key={k}>{o.c[o.a]}</span> : null; }
        if (x === i && !end) return <b key={k} data-hole className={`aw-hole${jpn ? ' ja' : ''}${full ? ' full' : ''}`}>{!jpn && peek !== null ? v.c[peek] : jpn ? '　？　' : full ? 'ここに 1文' : '　　　'}</b>;
        if (x <= i) return <b key={k} className={`aw-word${x === i ? ' now' : ''}`} data-ng={x === i && end === 'ng' ? '' : undefined}>{v.c[v.a]}</b>;
        return <b key={k} className="aw-later">＿＿</b>;
    });
    const ctx = (a: string[], k: number, d: number) => (k + d >= 0 && k + d < a.length ? a[k + d] : '');
    const ask = ASK[q.t || 'vocab'] || ASK.vocab, left = qs.length - torn.length, done = ph === 'done', won = torn.length >= 1, lit = torn.length ? 4 : 0;
    const wordOf = qs.filter((_, k) => torn.includes(k)).map(v => v.c[v.a]).filter(w => w.length <= 14).sort((a, b) => b.length - a.length)[0] || 'awake';

    return (
        <Fit h={560} z={70} max={700}>
        <div ref={root} data-awake={ph} data-awake-i={i} data-awake-end={end || undefined} data-awake-torn={torn.length} data-awake-a={process.env.NODE_ENV !== 'production' ? q.a : undefined} data-fx-root className="aw" style={{ ['--c' as string]: color }}>
            <style>{AWAKE_CSS}</style>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="aw-bg" src="/duel/awake/bg.webp" alt="" />
            <div className="aw-veil" />
            <div className={`aw-main${done ? ' done' : ''}`}>
                <div className="aw-stage">
                    <div className="aw-ray" style={{ opacity: .12 + lit * .2 }} />
                    <div className="aw-mon" data-lit={lit}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img ref={mon} src={img} alt={name} draggable={false} style={{ filter: `brightness(${(.3 + lit * .19).toFixed(2)}) saturate(${(.1 + lit * .24).toFixed(2)}) drop-shadow(0 0 ${4 + lit * 7}px ${color})` }} />
                        {!(done && won) && [0, 1, 2, 3].slice(0, qs.length).map(k => <div key={k} className={`aw-seal s${k}${torn.includes(k) ? ' cut' : ''}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/duel/awake/seal-${k}.webp`} alt="" /><img src={`/duel/awake/seal-${k}.webp`} alt="" />{/* 左右の半分。破れると 別々に飛ぶ */}</div>)}
                    </div>
                    {ph === 'ask' && say && <div className="aw-say" key={`${i}${say}`}>{say}</div>}
                    {ph === 'ask' && <div className="aw-left" data-awake-left={left}>{left ? <>この <b>1</b> 問で、封が解ける</> : '札は ぜんぶ破れた'}</div>}
                </div>
                {ph === 'in' && <div className="aw-title"><h2><span>{name}が、</span><span>封じられた。</span></h2><p>英語を {qs.length}つ 入れて、札を破れ。</p></div>}
                {ph === 'ask' && <div className="aw-side" ref={side} data-fit-grow={!end ? '' : undefined}>
                    <div className="aw-paper" key={i}>
                        <div className="aw-ask"><b>{ask[0]}</b><span>{ask[1]}</span></div>
                        {ctx(en, at, -1) && <p className="aw-dim">{fill(ctx(en, at, -1))}</p>}
                        <p className="aw-en" data-awake-en>{fill(en[at] || '')}</p>
                        {ctx(en, at, 1) && !/^§\d+§$/.test(ctx(en, at, 1)) && <p className="aw-dim">{fill(ctx(en, at, 1))}</p>}
                        {jat >= 0 && <p className="aw-ja" data-awake-ja>{(full || q.t === 'transition') && ctx(ja, jat, -1) && <>{fill(ctx(ja, jat, -1), true)} </>}{fill(ja[jat], true)}{full && ctx(ja, jat, 1) && <> {fill(ctx(ja, jat, 1), true)}</>}</p>}
                        <button className="aw-all" onClick={() => setAll(true)}>全文を見る</button>
                    </div>
                    {!end && <div className={`aw-tiles${full || q.c.some(c => c.length > 22) ? ' long' : ''}`} key={`t${i}`}>
                        {q.c.map((c, j) => <button key={j} data-awake-pick={j} disabled={j === bad} className={`aw-tile${j === bad ? ' burnt' : ''}`} style={{ animationDelay: `${j * .05}s` }} onClick={() => pick(j)} onPointerEnter={e => { if (e.pointerType === 'mouse') setPeek(j); }} onPointerLeave={() => setPeek(p => (p === j ? null : p))}>{c}</button>)}
                    </div>}
                    {!end && bad !== null && <p className="aw-again">おしい。もう1回 えらべる</p>}
                    {end && <div className="aw-why">
                        <div className="aw-res" data-ng={end === 'ng' ? '' : undefined}>{end === 'ok' ? <>札が 破れた！<span>経験 +{bad === null ? 20 : 10}</span></> : <>この札は 残った<span>答え {full ? 'は 上の文' : q.c[q.a]}</span></>}</div>
                        <p>{q.n}</p>
                        <button className="aw-go" data-awake-next onClick={next}>{!last ? '次の札へ' : torn.length >= 2 ? '封を 焼き切る' : '先へ'}</button>
                    </div>}
                </div>}
                {done && <div className="aw-title end">
                    <small>{won ? '覚醒' : ''}</small><h2>{won ? name : 'まだ 目を覚まさない。'}</h2><p>{won ? `経験 +${xp}` : `経験 +${xp} ・ つぎは 破れる`}</p>
                    <button className="aw-go" data-awake-out onClick={leave}>{won ? '旅を つづける' : '野原へ'}</button>
                    <button className="aw-all" onClick={() => setAll(true)}>読んだ文を 訳つきで見る</button>
                </div>}
            </div>
            {ph !== 'smash' && ph !== 'in' && !done && <button className="aw-quit" data-awake-quit onClick={onQuit}>やめる</button>}
            {ph === 'smash' && <Smash word={wordOf} color={color} foe={img} kind="paper" gems={0} sfx={n => snd(({ strike: 'crit', win: 'kill', hit: 'hit-2' } as Record<string, string>)[n] || n)} onDone={broke} />}
            {all && <div className="aw-over" data-awake-all onClick={() => setAll(false)}><div onClick={e => e.stopPropagation()}>
                {kind && <small>{kind}</small>}
                {passage.split(/\n+/).map((p, k) => <div key={k}><p className="aw-en2">{done ? p.split(/(§\d+§)/).map((s, m) => { const h = s.match(HOLE), v = h && qs0.find(x => x.no === Number(h[1])); return v ? <b key={m} className="aw-word">{v.c[v.a]}</b> : s; }) : fill(p)}</p><p className="aw-ja2">{(jp || '').split(/\n+/)[k]?.replace(/§\d+§/g, '( ... )')}</p></div>)}
                <button className="aw-go" data-awake-close onClick={() => setAll(false)}>とじる</button>
            </div></div>}
        </div>
        </Fit>
    );
}

export const AWAKE_CSS = `
.aw { position: fixed; inset: 0; z-index: 70; overflow: hidden; background: #07080F; color: #FFF8E2; }
.aw-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%; animation: aw-zoom 40s ease-out both; }
.aw-veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(7,8,15,.1) 30%, rgba(7,8,15,.86) 62%, #07080F); }
.aw-main { position: absolute; inset: 0; display: flex; flex-direction: column; }
.aw-stage { position: relative; flex: 1 1 0; min-height: 168px; display: grid; place-items: center; }
.aw-ray { position: absolute; left: 50%; top: -10%; width: min(70vw, 460px); height: 120%; transform: translateX(-50%); background: linear-gradient(180deg, #FFF3C4, transparent 92%); clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); mix-blend-mode: screen; transition: opacity .8s; pointer-events: none; }
.aw-mon { position: relative; width: min(46vw, 27vh, 300px); aspect-ratio: 1; animation: aw-float 4s ease-in-out infinite; }
.aw-mon > img { width: 100%; height: 100%; object-fit: contain; transition: filter .9s .15s; }
.aw-seal { position: absolute; left: 50%; width: 136%; margin-left: -68%; pointer-events: none; animation: aw-bind .5s cubic-bezier(.1,1.3,.3,1) both; }
.aw-seal img { display: block; width: 100%; filter: drop-shadow(0 5px 5px rgba(0,0,0,.65)); }
.aw-seal img:first-child { clip-path: polygon(0 -50%, 52% -50%, 47% 40%, 53% 62%, 48% 160%, 0 160%); }
.aw-seal img:nth-child(2) { position: absolute; inset: 0; clip-path: polygon(52% -50%, 100% -50%, 100% 160%, 48% 160%, 53% 62%, 47% 40%); }
.aw-seal.s0 { top: 2%; rotate: -13deg; animation-delay: .5s; } .aw-seal.s1 { top: 26%; rotate: 10deg; animation-delay: .75s; } .aw-seal.s2 { top: 48%; rotate: -8deg; animation-delay: 1s; } .aw-seal.s3 { top: 70%; rotate: 12deg; animation-delay: 1.25s; }
.aw-seal.cut img:first-child { animation: aw-cutl .8s cubic-bezier(.2,.7,.4,1) both; } .aw-seal.cut img:nth-child(2) { animation: aw-cutr .8s cubic-bezier(.2,.7,.4,1) both; }
.aw-say { position: absolute; right: 5%; top: 16%; max-width: 40%; padding: 8px 14px; border-radius: 16px 16px 16px 4px; background: #FFFBEF; color: #1E1830; font-size: 13.5px; font-weight: 800; line-height: 1.5; box-shadow: 0 6px 18px rgba(0,0,0,.5); animation: aw-pop .3s cubic-bezier(.2,1.5,.4,1) both; }
.aw-left { position: absolute; bottom: 2px; left: 0; right: 0; text-align: center; font-size: 12px; font-weight: 800; letter-spacing: 1px; text-shadow: 0 1px 6px #000; } .aw-left b { font-size: 19px; color: #F6C85F; }
.aw-side { flex: 0 1 auto; max-height: 68%; overflow-y: auto; box-sizing: border-box; width: 100%; max-width: 620px; margin: 0 auto; padding: 8px 14px calc(env(safe-area-inset-bottom) + 14px); scrollbar-width: none; }
.aw-paper { position: relative; padding: 13px 16px 12px; border-radius: 14px; background: linear-gradient(180deg, #FCF6E6, #F0E4C6); color: #2A1F08; box-shadow: 0 10px 28px rgba(0,0,0,.5); animation: aw-rise .4s both; }
.aw-ask { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; margin-bottom: 7px; } .aw-ask b { font-size: 14px; color: #8C2F1B; } .aw-ask span { font-size: 12px; color: #6E5A2C; }
.aw p { margin: 0; }
.aw-dim { font-family: Georgia, serif; font-size: 13px; line-height: 1.55; color: #857650; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.aw-en { font-family: Georgia, serif; font-size: clamp(17px, 2.4vh, 21px); line-height: 1.6; padding: 4px 0; }
.aw-ja { margin-top: 7px !important; padding-top: 7px; border-top: 1px solid rgba(138,106,28,.25); font-size: 13px; line-height: 1.7; color: #4B3E1C; }
.aw-hole { display: inline-block; min-width: 4.4em; padding: 0 8px; border-radius: 7px; text-align: center; font-style: italic; background: #FFE08A; box-shadow: 0 0 0 2px #D99A1C, 0 0 16px #F6C85F; animation: aw-beat 1.3s ease-in-out infinite; } .aw-hole.ja { min-width: 0; padding: 0 2px; font-style: normal; font-size: 12px; line-height: 1.4; box-shadow: 0 0 0 1px #D99A1C; animation: none; } .aw-hole.full:not(.ja) { display: block; padding: 6px 12px; font-size: .84em; }
.aw-word { color: #1B6B3A; border-bottom: 2px solid #59B37B; } .aw-word.now { display: inline-block; padding: 0 5px; border-radius: 6px; background: #CFF3D9; animation: aw-slam .4s cubic-bezier(.2,1.6,.4,1) both; } .aw-word.now[data-ng] { color: #A3321B; background: #FBDDD3; border-color: #D9795F; }
.aw-later { opacity: .45; }
.aw-all { display: block; margin: 6px 0 -4px auto; min-height: 32px; padding: 0 4px; border: 0; background: none; color: #8A6A1C; font: 800 12px/1 inherit; font-family: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.aw-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 11px; } .aw-tiles.long { grid-template-columns: 1fr; gap: 7px; }
.aw-tile { min-height: 58px; padding: 8px 12px; border: 0; border-radius: 13px; background: linear-gradient(180deg, color-mix(in srgb, var(--c) 34%, #2A3054), #171B33); color: #fff; font-family: Georgia, serif; font-size: clamp(16px, 2.2vh, 19px); font-weight: 700; line-height: 1.35; cursor: pointer; box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 0 0 1px color-mix(in srgb, var(--c) 55%, transparent), 0 5px 0 #080A16; transition: transform .12s, box-shadow .12s; animation: aw-rise .32s both; } .long .aw-tile { min-height: 50px; text-align: left; font-size: 14.5px; font-weight: 400; }
.aw-tile:active { transform: translateY(4px); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 1px 0 #080A16; }
@media (hover: hover) { .aw-tile:hover:not(:disabled) { transform: translateY(-2px); box-shadow: inset 0 0 0 2px #F6C85F, 0 7px 0 #080A16, 0 0 24px color-mix(in srgb, var(--c) 60%, transparent); } }
.aw-tile.burnt { background: #1A1512; color: #6E5B4C; text-decoration: line-through; box-shadow: inset 0 0 0 1px #4A2A1A, inset 0 -14px 18px -10px #C2491D; cursor: default; }
.aw .aw-again { margin-top: 9px; text-align: center; font-size: 13px; font-weight: 800; color: #FFD9A0; }
.aw-why { margin-top: 11px; animation: aw-rise .35s .25s both; } .aw-why > p { margin: 7px 2px 11px; font-size: 13.5px; line-height: 1.75; color: #EDE3C8; }
.aw-res { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 18px; font-weight: 900; color: #A7F0BE; } .aw-res span { font-size: 13px; color: #F6C85F; } .aw-res[data-ng] { color: #FFB8A3; }
.aw-go { display: block; width: 100%; min-height: 54px; border: 0; border-radius: 15px; background: linear-gradient(180deg, #FFE9A8, #E9AE3C); color: #2A1B04; font-family: inherit; font-size: 17px; font-weight: 900; letter-spacing: 2px; cursor: pointer; box-shadow: 0 5px 0 #8F6112, 0 12px 26px rgba(0,0,0,.45); }
.aw-go:active { transform: translateY(3px); box-shadow: 0 2px 0 #8F6112; }
.aw-title { flex: none; padding: 0 20px 12vh; text-align: center; text-shadow: 0 2px 14px #000; animation: aw-rise .5s .3s both; } .aw-title h2 { margin: 0 0 8px; font-family: 'Shippori Mincho', 'Yu Mincho', serif; font-size: clamp(25px, 7vw, 40px); font-weight: 800; letter-spacing: 3px; } .aw-title h2 span { display: inline-block; } .aw-title p { font-size: 15px; font-weight: 700; color: #F3E3B4; } .aw-title small { display: block; font-size: 15px; font-weight: 800; letter-spacing: 8px; color: #F6C85F; }
.aw-title.end { box-sizing: border-box; width: 100%; max-width: 440px; margin: 0 auto; padding-bottom: calc(env(safe-area-inset-bottom) + 22px); } .aw-title.end .aw-go { margin-top: 18px; } .aw-title.end .aw-all { margin: 10px auto 0; color: #E8D9A8; }
.done .aw-mon { width: min(74vw, 46vh, 460px); }
.aw-quit { position: absolute; left: 10px; top: calc(env(safe-area-inset-top) + 8px); min-height: 44px; padding: 0 14px; border: 0; border-radius: 12px; background: rgba(7,8,15,.5); color: #E8D9A8; font-family: inherit; font-size: 13px; font-weight: 800; cursor: pointer; }
.aw-over { position: absolute; inset: 0; z-index: 80; display: grid; place-items: center; padding: 14px; background: rgba(5,6,12,.78); } .aw-over > div { box-sizing: border-box; width: 100%; max-width: 640px; max-height: 90%; overflow-y: auto; padding: 18px 18px 20px; border-radius: 16px; background: linear-gradient(180deg, #FCF6E6, #F0E4C6); color: #2A1F08; animation: aw-rise .3s both; } .aw-over small { font-size: 11px; font-weight: 800; letter-spacing: 1px; color: #8A6A1C; } .aw-en2 { font-family: Georgia, serif; font-size: 16px; line-height: 1.7; } .aw-ja2 { margin: 3px 0 13px !important; font-size: 12.5px; line-height: 1.75; color: #6E5A2C; }
@media (min-width: 900px) and (min-aspect-ratio: 11/10) {
  .aw-veil { background: linear-gradient(90deg, rgba(7,8,15,0) 40%, rgba(7,8,15,.72) 64%, rgba(7,8,15,.8)), linear-gradient(180deg, transparent 70%, rgba(7,8,15,.7)); } .aw-bg { object-position: 50% 50%; }
  .aw-main:not(.done):has(.aw-side) { flex-direction: row; align-items: center; max-width: 1240px; margin: 0 auto; } .aw-main:has(.aw-side) .aw-stage { flex: 1 1 46%; height: 100%; } .aw-main:has(.aw-side) .aw-mon { width: min(30vw, 52vh, 420px); } .aw-left { bottom: 9vh; font-size: 14px; } .aw-left b { font-size: 26px; }
  .aw-side { flex: 1 1 54%; max-height: 96%; margin: 0; padding: 14px 26px; } .aw-paper { padding: 18px 22px 14px; } .aw-ask b { font-size: 16px; } .aw-ask span, .aw-ja { font-size: 14px; } .aw-dim { font-size: 14.5px; } .aw-en { font-size: clamp(19px, 2.7vh, 23px); } .aw-why > p { font-size: 14.5px; }
}
@media (max-height: 740px) and (max-width: 899px) { .aw-stage { min-height: 112px; } .aw-mon { width: min(40vw, 19vh); } .aw-side { max-height: 83%; padding-top: 4px; } .aw-paper { padding: 9px 13px 8px; } .aw-ask { margin-bottom: 3px; } .aw-ask span { display: none; } .aw-dim { -webkit-line-clamp: 1; font-size: 12.5px; } [data-awake-end] .aw-dim { display: none; } .aw-en { font-size: 16px; line-height: 1.5; padding: 2px 0; } .aw-ja { margin-top: 4px !important; padding-top: 4px; font-size: 12.5px; line-height: 1.55; } .aw-paper .aw-all { margin-top: 0; min-height: 28px; } .aw-tiles { gap: 7px; margin-top: 8px; } .aw-tile { min-height: 48px; font-size: 15.5px; } .long .aw-tile { min-height: 44px; font-size: 13.5px; line-height: 1.25; padding: 5px 11px; } }
@keyframes aw-zoom { from { transform: scale(1.12); } to { transform: none; } }
@keyframes aw-float { 50% { translate: 0 -7px; } }
@keyframes aw-bind { from { opacity: 0; transform: scale(2.1); } 60% { opacity: 1; } to { opacity: 1; transform: none; } }
@keyframes aw-cutl { 15% { transform: translateX(-3%) scale(1.06); filter: brightness(2.4); } to { transform: translate(-85%, 70%) rotate(-70deg); opacity: 0; } }
@keyframes aw-cutr { 15% { transform: translateX(3%) scale(1.06); filter: brightness(2.4); } to { transform: translate(85%, 55%) rotate(65deg); opacity: 0; } }
@keyframes aw-pop { from { opacity: 0; transform: scale(.5); } }
@keyframes aw-rise { from { opacity: 0; transform: translateY(16px); } }
@keyframes aw-slam { from { opacity: 0; transform: scale(2.2); } }
@keyframes aw-beat { 50% { box-shadow: 0 0 0 3px #D99A1C, 0 0 26px #F6C85F; } }
@media (prefers-reduced-motion: reduce) { .aw *, .aw-bg { animation-duration: .01s !important; animation-delay: 0s !important; } }
`;
