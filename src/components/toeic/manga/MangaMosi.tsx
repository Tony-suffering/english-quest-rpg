'use client';

/**
 * 漫画「三時の町」。模試10(L+R 200問)を、右から左へめくる漫画として解く。
 *
 * - 1めくり = Step 1つ(script.ts)。まちがえたら何度でも選び直せるが、点に数えるのは最初の1回だけ
 * - 町は白黒。答えが当たると、触れた所から色が広がる(Reveal。絵は色つき1枚だけで、白黒は CSS で作る)
 * - Part 1/2 は声に合わせて吹き出しが出る。何秒めに誰が話すかは cues.json(音の無音区間から測った)
 * - 解説は絵。Part 1/2 は選択肢を全部その言葉どおりの場面に、Part 3〜7 は答えの瞬間を1問1コマ(y<先頭の問>-<n>)。根拠の文には印、会話はその一言の声(hear.json)
 * - 長文は、段落のあいだに絵、名前に顔(toeic-manga-papers.ts、差しこみ口は ToeicPaper の DocDeco)
 * - Part の終わりに時計が戻され、1回めでまちがえた人だけ白黒に戻る(again。点は変わらない)
 * - 1問ごとに「罠の形」の子が横につく(toeic-manga-lines.ts)。押すと、どこを見るかだけ教える
 * - まちがえた返事は、その場で絵になって起きる(Gag)。Part 3〜7 は横につく子が横切る(Cut)
 * - 頭の時計を押すと町(Town)。二百の窓が、答えた分だけ開く
 * - 紙の言葉に触ると意味(useWords)。会話は解いた後、1語ごとに光って聞き直せる(Talk, talk.json)
 * - 指で紙をめくれる。PC は漫画のページを見開きで出す
 * - 頭の時計は町の時計。答えた数で 一時 から 三時 へ進む
 * - 絵は public/toeic/mosi/。問題・音声・解説は模試10のものをそのまま使う(答えの正誤は toeic-test-10.ts だけが決める)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import TOEIC_TEST_10 from '@/data/english/toeic-test-10';
import type { Part34Set, Part6Set, Part7Set, QExplain, SetExplain } from '@/data/english/toeic-types';
import { LINES, MONS, type MonKey } from '@/data/english/toeic-manga-lines';
import { CLUES, FACES, PAPERS } from '@/data/english/toeic-manga-papers';
import ToeicDoc, { inferDocTypes } from '../ToeicDocs';
import ToeicGraphic from '../ToeicGraphic';
import { DocDeco, PaperP6Passage, type DocDecoValue } from '../ToeicPaper';
import { convertListening, convertReading, loadFormResults, saveFormResult } from '../toeicIrt';
import { buildSteps, townMinutes, type Step } from './script';
import CUES from './cues.json';
import HEAR from './hear.json';
import BOARDS from './boards.json';
import { Cited, Cut, Gag, Resume, Talk, Tick, Town, partOf, useWords, type Seen, type TalkRow } from './MangaExtras';
import { se, stopSound, voice } from './mangaSound';
import css from './manga.module.css';
import SIZES from './sizes.json';

const T = TOEIC_TEST_10, KEY = 'toeic-manga-10:v2', OLD = 'toeic-manga-10:v1', V = 4;
const { steps: STEPS, chapters: CHAPTERS } = buildSteps(T);
/** 足あと。段の名前だけを送る(/duel-count。1つの端末から1つの段は1回) */
const foot = (s: string) => { try { const k = `sanji:c:${s}`; if (localStorage.getItem(k) || !/toniolab\.com$/.test(location.hostname)) return; localStorage.setItem(k, '1'); void fetch('/duel-count', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ step: `sanji_${s}` }) }); } catch { /* 数えられなくても読める */ } };
const src = (n: string) => `/toeic/mosi/${n}.webp?v=${V}`;

interface QA { no: number; q?: string; choices: { label: string; text: string }[]; answer: string }
const QS: Record<number, QA> = {};
T.part1.forEach(q => { QS[q.no] = { no: q.no, choices: q.statements, answer: q.answer }; });
T.part2.forEach(q => { QS[q.no] = { no: q.no, q: q.prompt, choices: q.responses, answer: q.answer }; });
[...T.part3, ...T.part4].forEach(s => s.questions.forEach(q => { QS[q.no] = { no: q.no, q: q.question, choices: q.choices, answer: q.answer }; }));
T.part5.forEach(q => { QS[q.no] = { no: q.no, q: q.sentence, choices: q.choices, answer: q.answer }; });
T.part6.forEach(s => s.questions.forEach(q => { QS[q.no] = { no: q.no, choices: q.choices, answer: q.answer }; }));
const P7: Part7Set[] = [...T.part7single, ...T.part7multiple];
P7.forEach(s => s.questions.forEach(q => { QS[q.no] = { no: q.no, q: q.question, choices: q.choices, answer: q.answer }; }));

const stepNos = (s: Step): number[] =>
    s.t === 'one' || s.t === 'sign' ? [s.no] : s.t === 'set' ? setOf(s).questions.map(q => q.no) : s.t === 'last' ? [201] : [];
function setOf(s: Extract<Step, { t: 'set' }>): Part34Set | Part6Set | Part7Set {
    return s.part === 3 ? T.part3[s.at] : s.part === 4 ? T.part4[s.at] : s.part === 6 ? T.part6[s.at] : P7[s.at];
}

/** no -> 選んだ順の記号。先頭が点に数える1回め、最後が正解なら済み */
type Picks = Record<number, string[]>;
interface Save { at: number; picks: Picks; hints: number[]; redo?: Picks; words?: Seen[]; t?: number }
/** そのめくりの、代表の絵 */
const artOf = (s?: Step): string | null => (!s ? null : s.t === 'cover' ? 'cover' : s.t === 'back' ? 'back' : s.t === 'art' || s.t === 'one' || s.t === 'sign' ? s.img : s.t === 'set' ? `${s.img}-a` : null);
const answerOf = (no: number) => (no === 201 ? 'A' : QS[no].answer);
const isDone = (p: Picks, no: number) => !!p[no]?.includes(answerOf(no));

// ---- 音 ----
/** 1本の音。sec は今の秒、far は一度でも届いた最も先の秒(吹き出しは、言い終わっても消えない) */
function useSound(url?: string, auto = false) {
    const [on, setOn] = useState(false), [sec, setSec] = useState(0), [far, setFar] = useState(0), [len, setLen] = useState(0), [bad, setBad] = useState(false), [slow, setSlowS] = useState(voice.slow);
    const me = useRef<HTMLAudioElement | null>(null);
    const play = useCallback((again = false) => {
        if (!url) return;
        const old = me.current;
        if (!again && old && voice.now === old && !old.ended && old.currentTime > 0) {
            if (old.paused) { void old.play(); setOn(true); } else { old.pause(); setOn(false); }
            return;
        }
        stopSound(); setBad(false); setSec(0);
        const a = new Audio(url); voice.now = a; me.current = a; a.playbackRate = voice.slow ? 0.85 : 1;
        a.ontimeupdate = () => { setSec(a.currentTime); setFar(f => Math.max(f, a.currentTime)); setLen(a.duration || 0); };
        a.onpause = () => setOn(false);
        a.onended = () => { setOn(false); setFar(1e4); };
        a.onerror = () => { setOn(false); setBad(true); setFar(1e4); };
        setOn(true); a.play().catch(() => setOn(false));
    }, [url]);
    /** a 秒から b 秒までだけ流す(当てた返事を、もう一度言う) */
    const clip = (a: number, b?: number) => {
        if (!url) return;
        stopSound();
        const el = new Audio(url); voice.now = el; me.current = el; el.playbackRate = voice.slow ? 0.85 : 1;
        el.onloadedmetadata = () => { el.currentTime = a; void el.play().catch(() => undefined); };
        el.ontimeupdate = () => { if (b && el.currentTime >= b - 0.35) { el.pause(); if (voice.now === el) voice.now = null; } };
        setSec(0);
    };
    useEffect(() => {
        const t = auto ? setTimeout(() => play(true), 650) : 0;
        return () => { clearTimeout(t); if (me.current && voice.now === me.current) stopSound(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [url]);
    const setSlow = (v: boolean) => { voice.slow = v; setSlowS(v); if (me.current) me.current.playbackRate = v ? 0.85 : 1; };
    return { on, sec, far, len, bad, play, clip, slow, setSlow };
}
type Sound = ReturnType<typeof useSound>;

function Horn({ s, label, turns }: { s: Sound; label: string; turns?: number[] }) {
    const p = s.len ? s.sec / s.len : 0;
    return (
        <button type="button" className={css.listen} data-on={s.on || undefined} onClick={() => s.play()}>
            <span className={css.horn} aria-hidden>{s.on ? <i className={css.pause} /> : <i className={css.tri} />}</span>
            <span className={css.listenT}>{s.bad ? 'もう一度 押す' : s.on ? '流れている' : s.far > 0 ? (s.sec > 0 && p < 0.99 ? 'つづきを 聞く' : 'もう一度 聞く') : label}</span>
            <span className={css.bar} aria-hidden><i style={{ transform: `scaleX(${p})` }} />{s.len > 0 && turns?.map(t => <em key={t} style={{ left: `${(t / s.len) * 100}%` }} />)}</span>
        </button>
    );
}
const Slow = ({ s }: { s: Sound }) => <button type="button" className={css.mini} aria-pressed={s.slow} onClick={() => s.setSlow(!s.slow)}>{s.slow ? '本番の速さへ' : 'ゆっくり'}</button>;
function Listen({ url, label }: { url?: string; label: string }) { const s = useSound(url); return url ? <Horn s={s} label={label} /> : null; }
const Voice = ({ on }: { on: boolean }) => <span className={css.voice} data-on={on || undefined} aria-hidden><i /><i /><i /><i /><i /></span>;

// ---- 絵 ----
function Pic({ n, alt, cls }: { n: string; alt: string; cls?: string }) {
    const z = (SIZES as Record<string, number[]>)[n] || [1000, 1500];
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={cls || css.pic} src={src(n)} width={z[0]} height={z[1]} alt={alt} decoding="async" draggable={false} />;
}
/** 白黒の町に、色が戻る。share 0〜1、from は広がりはじめる所(%) */
function Reveal({ n, alt = '', share, from }: { n: string; alt?: string; share: number; from?: { x: number; y: number } }) {
    const f = from || { x: 100, y: 0 };
    return (
        <div className={css.rev}>
            <Pic n={n} alt={alt} cls={css.grey} />
            <i className={css.wash} data-on={share > 0 || undefined} style={{ '--x': `${f.x}%`, '--y': `${f.y}%`, '--r': `${share >= 1 ? 160 : share * 105}%`, backgroundImage: `url(${src(n)})` } as CSSProperties} aria-hidden />
        </div>
    );
}

interface QP { no: number; picks: string[]; hinted: boolean; ex?: QExplain; cite?: Record<string, string>; onPick: (l: string) => void; onHint: () => void }
function missOf({ no, picks, ex }: QP) {
    const x = QS[no], m = MONS[LINES[no][0]], miss = picks.filter(l => l !== x.answer);
    if (!miss.length || picks.includes(x.answer)) return null;
    return { line: m.miss[(no + miss.length) % m.miss.length], why: ex?.choices.find(c => c.label === miss[miss.length - 1])?.why };
}
/** 横につく子。押すと、どこを見るかを言う */
function Mon({ q, big }: { q: QP; big?: boolean }) {
    const [k, h] = LINES[q.no], m = MONS[k], miss = missOf(q);
    return (
        <div className={css.mon} data-big={big || undefined} data-legend={m.legend || undefined}>
            <button type="button" onClick={q.onHint} aria-expanded={q.hinted} aria-label={`${m.name}に、どこを見るか聞く`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={q.picks.length} src={m.img} alt="" width={96} height={96} />
            </button>
            <div className={css.monT} role="status">
                {miss ? <p className={css.say} data-miss key={q.picks.length}><b>{miss.line}</b>{miss.why && !(q.no < 32 && has(`y${q.no}-1`)) && <span><Cited t={miss.why} at={q.cite} /></span>}</p>
                    : q.hinted ? <p className={css.say}>{h}</p>
                        : <button type="button" className={css.ask} onClick={q.onHint}><b>{m.name}</b>どこを 見る?</button>}
            </div>
        </div>
    );
}
function Why({ ex, cite }: { ex?: QExplain; cite?: Record<string, string> }) {
    const [o, setO] = useState(false);
    if (!ex) return null;
    return (
        <>
            <button type="button" className={css.mini} aria-expanded={o} onClick={() => setO(v => !v)}>{o ? 'わけを しまう' : 'わけ'}</button>
            {o && <div className={css.why}>{ex.questionJp && <b>{ex.questionJp}</b>}<p><Cited t={ex.correct} at={cite} /></p>{ex.choices.map(c => <small key={c.label}>({c.label}) {c.jp}</small>)}</div>}
        </>
    );
}
function More({ t }: { t: string }) {
    const [o, setO] = useState(false);
    return <div className={css.more}><button type="button" className={css.mini} aria-expanded={o} onClick={() => setO(v => !v)}>{o ? 'しまう' : 'もっと くわしく'}</button>{o && <p>{t}</p>}</div>;
}
/** 押した所を、絵の中の%にする。色はそこから広がる */
const spot = (e: React.MouseEvent, box: HTMLElement | null) => {
    const r = box?.getBoundingClientRect(); if (!r || !e.clientX) return { x: 50, y: 70 };
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
};

// ---- 根拠・顔・解説の絵 ----
const has = (n: string) => n in SIZES;
/** 本文の 【n】 から、根拠の文を取り出す */
function quotes(set?: SetExplain): Record<string, string> {
    if (!set?.bodyEn) return {};
    const at: Record<string, string> = {};
    for (const m of set.bodyEn.matchAll(/【(\d+)】([^【\n]*)/g)) {
        const t = m[2].trim(), c = t.match(/^.*?(?<!A\.M)(?<!P\.M)(?<!Mr)(?<!Ms)(?<!Dr)[.?!]["”]?(?=\s|$)/);
        at[m[1]] = (c ? c[0] : t).replace(/^\|\s*|\s*\|$/g, '').trim();
    }
    return at;
}
function evidence(set: SetExplain | undefined, q: QExplain | undefined): string[] {
    if (!q) return [];
    const at = quotes(set);
    return [...new Set([...q.correct.matchAll(/【(\d+)】/g)].map(m => at[m[1]]).filter(Boolean))];
}
/** 根拠の番号を外した解説。長いので、開いた時だけ出す */
const plain = (t: string) => t.replace(/【\d+】/g, '').replace(/よって、\([A-D]\)が正解。/g, '');
function Face({ name }: { name: string }) {
    const f = FACES.find(x => new RegExp(`\\b${x}\\b`).test(name));
    // eslint-disable-next-line @next/next/no-img-element
    return f && has(`face-${f}`) ? <img className={css.face} src={src(`face-${f}`)} alt="" width={40} height={40} /> : null;
}
/** 1問1コマの、答えの絵 */
const yOf = (nos: number[], no: number) => `y${nos[0]}-${nos.indexOf(no) + 1}`;
function Say({ no, url }: { no: number; url?: string }) {
    const [on, setOn] = useState(-1), rows = (HEAR as unknown as Record<string, [number, number, string][]>)[no] || [];
    if (!url || !rows.length) return null;
    const play = (i: number) => {
        stopSound(); const a = new Audio(url), [from, to] = rows[i]; voice.now = a; a.playbackRate = voice.slow ? 0.85 : 1;
        a.onloadedmetadata = () => { a.currentTime = from; void a.play().catch(() => setOn(-1)); };
        a.ontimeupdate = () => { if (a.currentTime >= to) a.pause(); };
        a.onpause = () => { setOn(-1); if (voice.now === a) voice.now = null; };
        setOn(i);
    };
    return <div className={css.say2}>{rows.map((x, i) => <button type="button" key={i} lang="en" data-on={on === i || undefined} onClick={() => play(i)}><i className={css.tri} /><span>{x[2]}</span></button>)}</div>;
}

// ---- Part 1 / 2: 声が、吹き出しになる ----
function Ear({ q, img, url, auto, onPlayed, text, setText }: { q: QP; img: string; url?: string; auto: boolean; onPlayed: () => void; text: boolean; setText: (v: boolean) => void }) {
    const { no, picks } = q, x = QS[no], p2 = no > 6, done = picks.includes(x.answer), box = useRef<HTMLDivElement>(null);
    const s = useSound(url, auto && !done), cue = (CUES as Record<string, number[]>)[no], [from, setFrom] = useState<{ x: number; y: number }>(), [gag, setGag] = useState<string | null>(null);
    const first = p2 ? 1 : 0, now = s.on ? cue.filter(c => c <= s.sec).length - 1 : -1;
    const said = (i: number) => done || text || s.far >= cue[i + first];
    useEffect(() => { if (s.on) onPlayed(); }, [s.on, onPlayed]);
    const show = text || done;
    const replies = (
        <div className={css.replies} data-n={x.choices.length} data-text={show || undefined}>
            {x.choices.map((c, i) => {
                const bad = picks.includes(c.label) && c.label !== x.answer, ok = done && c.label === x.answer;
                if (done && !ok) return null;
                return (
                    <button type="button" key={c.label} lang="en" data-said={said(i) || undefined} data-now={now === i + first || undefined} data-bad={bad || undefined} data-ok={ok || undefined} disabled={done || bad}
                        onClick={e => { setFrom(spot(e, box.current)); if (c.label === x.answer) s.clip(cue[i + first], cue[i + first + 1]); else { stopSound(); if (has(`y${no}-${i + 1}`)) setGag(c.label); } q.onPick(c.label); }} aria-label={`${no}番 ${c.label}${show ? ` ${c.text}` : ''}`}>
                        <i>{c.label}</i>{show && <span>{c.text}</span>}
                    </button>
                );
            })}
        </div>
    );
    const bar = <div className={css.earBar}><Horn s={s} label={p2 ? '話しかけられる' : '四つの声を 聞く'} /><Slow s={s} />{!done && <button type="button" className={css.mini} aria-pressed={text} onClick={() => setText(!text)}>{text ? '字を しまう' : '字で 見る'}</button>}</div>;
    const after = done && <div className={css.cap}><p>{LINES[no][2]}</p></div>;
    const teach = done && (
        <div className={css.teach}>
            <h3>{p2 ? 'ほかの返事を していたら' : '四つの声は、こう言った'}</h3>
            {[...x.choices].sort((a, b) => +(b.label === x.answer) - +(a.label === x.answer)).map(c => {
                const i = x.choices.indexOf(c), ok = c.label === x.answer, w = q.ex?.choices.find(e => e.label === c.label);
                return (
                    <figure key={c.label} data-ok={ok || undefined}>
                        {has(`y${no}-${i + 1}`) && <Pic n={`y${no}-${i + 1}`} alt="" />}
                        <figcaption>
                            <button type="button" lang="en" onClick={() => s.clip(cue[i + first], cue[i + first + 1])}><i>{c.label}</i><span>{c.text}</span></button>
                            {w?.jp && <b>{w.jp}</b>}{!ok && w?.why && <p>{w.why}</p>}
                        </figcaption>
                    </figure>
                );
            })}
            {q.ex && <More t={plain(q.ex.correct)} />}
        </div>
    );
    const gi = x.choices.findIndex(c => c.label === gag), gw = q.ex?.choices.find(e => e.label === gag);
    const oops = gi >= 0 && <Gag no={no} seed={gi} label={gag!} en={x.choices[gi].text} jp={gw?.jp} why={gw?.why} onShare={() => foot('share')} src={src(`y${no}-${gi + 1}`)} pic={<Pic n={`y${no}-${gi + 1}`} alt="" />} onClose={() => setGag(null)} />;
    if (!p2) return (
        <div className={css.photo}>
            <div ref={box}><Reveal n={img} share={done ? 1 : 0} from={from} /></div>
            {bar}
            <div className={css.scene}>{replies}{after}{!done && <Mon q={q} big />}</div>
            {teach}{oops}
        </div>
    );
    return (<>
        <div className={css.stage} ref={box} data-done={done || undefined}>
            <Reveal n={img} share={done ? 1 : 0} from={from} />
            <div className={css.askB} data-said={show || s.far >= cue[0] || undefined} data-text={show || undefined}>
                <small>{no}</small>{show ? <p lang="en">{x.q}</p> : <Voice on={now === 0} />}
            </div>
            <div className={css.low}>{!done && <Mon q={q} />}{replies}{after}{!done && bar}</div>
        </div>
        {teach}{oops}
    </>);
}

// ---- Part 5: 絵の中の板 ----
function Sign({ q, img }: { q: QP; img: string }) {
    const { no, picks } = q, x = QS[no], done = picks.includes(x.answer), box = useRef<HTMLDivElement>(null), [from, setFrom] = useState({ x: 50, y: 25 }), [clue, rule] = CLUES[no]; const b = (BOARDS as Record<string, number[]>)[no];
    const mark = (t: string): ReactNode => { if (!done) return t; const c = clue.find(k => t.includes(k)); if (!c) return t; const i = t.indexOf(c); return <>{t.slice(0, i)}<mark>{c}</mark>{mark(t.slice(i + c.length))}</>; };
    const word = done ? x.choices.find(c => c.label === x.answer)?.text : undefined, hole = useRef<HTMLSpanElement>(null);
    /** まちがえた語は、いちど はまってから 落ちる */
    const [fall, setFall] = useState<string | null>(null);
    useEffect(() => { if (!fall) return; const t = setTimeout(() => setFall(null), 1250); return () => clearTimeout(t); }, [fall]);
    return (
        <div className={css.sign}>
            <div className={css.signP} ref={box}>
                <Reveal n={img} share={done ? 1 : 0} from={from} />
                <p className={css.board} lang="en" style={{ left: `${b[0] + 3}%`, top: `${b[1] + 1}%`, right: `${b[2] + 3}%`, height: `${b[3] - 2}%` }}><span>{(x.q || '').split(/-{5,}/).map((s, i) => <span key={i}>{i > 0 && <span ref={hole} className={css.hole} data-in={word || undefined} data-fall={(!word && fall) || undefined}><span key={fall || 'x'}>{word || fall || no}</span></span>}{mark(s)}</span>)}</span></p>
                {!done && <div className={css.signM}><Mon q={q} /></div>}
                {done && <div className={css.cap}><p>{LINES[no][2]}</p></div>}
            </div>
            {done ? (
                <div className={css.rule}>
                    <p>{rule}</p>
                    <ul>{x.choices.map(c => <li key={c.label} data-ok={c.label === x.answer || undefined}><b lang="en">{c.text}</b><span>{q.ex?.choices.find(e => e.label === c.label)?.jp}</span></li>)}</ul>
                    {q.ex && <More t={plain(q.ex.correct)} />}
                </div>
            ) : <div className={css.types}>
                {x.choices.map(c => {
                    const bad = picks.includes(c.label) && c.label !== x.answer, ok = done && c.label === x.answer;
                    return <button type="button" key={c.label} lang="en" data-bad={bad || undefined} data-ok={ok || undefined} disabled={done || bad} onClick={() => { const r = hole.current?.getBoundingClientRect(); if (r) setFrom(spot({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 } as React.MouseEvent, box.current)); if (c.label !== x.answer) setFall(c.text); q.onPick(c.label); }}>{c.text}</button>;
                })}
            </div>}
        </div>
    );
}

// ---- Part 3 / 4 / 6 / 7: 絵と紙は上、問いは手もとに1つずつ ----
function SetPage({ step, qp, set, exOf, again, want, talk, onSeen }: { want?: number; talk?: TalkRow[]; onSeen: (s: Seen) => void; step: Extract<Step, { t: 'set' }>; qp: (no: number) => QP; set: Part34Set | Part6Set | Part7Set; exOf?: SetExplain; again: boolean }) {
    const nos = (set.questions as { no: number }[]).map(x => x.no), ok = (n: number) => qp(n).picks.includes(QS[n].answer), left = nos.filter(n => !ok(n)), all = !left.length;
    const [cur, setCur] = useState(() => (want && nos.includes(want) ? want : left[0] ?? nos[0])), [seen, setSeen] = useState(all), [low, setLow] = useState(() => step.part > 4 && window.innerWidth < 1080);
    const listen = step.part <= 4, s34 = set as Part34Set, s7 = set as Part7Set, end = useRef<HTMLDivElement>(null);
    const sound = useSound(listen ? s34.audio?.main : undefined);
    const types = step.part === 7 ? inferDocTypes(s7.intro, s7.passages, s7.passageType) : [];
    const q = qp(cur), x = QS[cur], done = ok(cur), share = (nos.length - left.length) / nos.length, paper = PAPERS[step.img], read = useRef<HTMLDivElement>(null);
    const spots = useMemo(() => (done && !listen ? evidence(exOf, q.ex).flatMap(t => t.split(/§\d+§/)).map(t => t.trim()).filter(t => t.length > 3) : []), [done, listen, exOf, q.ex]);
    // 当てたら、根拠の所まで 紙が動く
    useEffect(() => {
        if (!spots.length) return;
        const t = setTimeout(() => read.current?.querySelector('mark[data-evidence],tr[data-evidence]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
        return () => clearTimeout(t);
    }, [spots]);
    const words = useWords(read, listen ? undefined : exOf?.gloss, `${cur}:${left.length}:${spots.length}:${seen}`, onSeen);
    // 町の窓から来た時は、その問いの所まで
    useEffect(() => { if (want && all) setTimeout(() => read.current?.querySelector(`[data-q="${want}"]`)?.scrollIntoView({ block: 'start' }), 80); // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    /** この漫画だけの一文を足した本文 */
    const add = (t: string) => (paper?.add || []).reduce((a, [k, en]) => a.replace(k, `${k} ${en}`), t);
    const pic = (n: string) => has(n) && <div className={css.inPic} key={n}><Reveal n={n} share={share} /></div>;
    const deco: DocDecoValue = {
        after: t => paper?.pics.filter(([, k]) => (k.startsWith('TABLE') ? t.startsWith(k) : t.includes(k))).map(([n]) => pic(n)),
        face: name => <Face name={name} />, marks: spots, now: cur,
        fill: step.part === 6 ? Object.fromEntries(nos.filter(ok).map(n => [n, QS[n].choices.find(c => c.label === QS[n].answer)!.text])) : undefined,
    };
    const lead = (i: number) => paper?.pics.filter(([, k]) => k === `^${i}`).map(([n]) => pic(n));
    const prize = has(`z${step.img}`) ? `z${step.img}` : null;
    const finish = () => { setSeen(true); setTimeout(() => end.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); };
    return (
        <div className={css.split} data-listen={listen || undefined}>
            <div className={css.read} ref={read} onClick={words.tap} onScroll={words.close}>
                {words.bubble}
                <div className={listen ? css.stick : undefined}><Reveal n={`${step.img}-a`} share={share} />
                    {listen && <div className={css.earBar}><Horn s={sound} label={step.part === 3 ? '立ち話を 聞く' : '放送を 聞く'} turns={talk?.map(x => x[3][0])} /><Slow s={sound} /></div>}
                </div>
                {listen && s34.graphic && <div className={css.sheet}><ToeicGraphic graphic={s34.graphic} /></div>}
                {step.part === 6 && <DocDeco.Provider value={deco}>{lead(0)}<div className={css.sheet} data-paper><PaperP6Passage passage={add((set as Part6Set).passage)} /></div></DocDeco.Provider>}
                {step.part === 7 && <DocDeco.Provider value={deco}>{s7.passages.map((p, i) => <div key={i}>{lead(i)}<div className={css.sheet} data-paper>{s7.passages.length > 1 && <span className={css.nth}>{['一', '二', '三'][i]}枚め</span>}<ToeicDoc p={{ ...p, body: add(p.body) }} type={types[i]} /></div></div>)}</DocDeco.Provider>}
                {prize && !(seen && all) && <Prize n={prize} open={nos.length - left.length} of={nos.length} />}
                {seen && all && (
                    <div className={css.after} ref={end}>
                        {prize && <div className={css.burst}><Pic n={prize} alt="" cls={css.grey} /><Pic n={prize} alt="" cls={css.boom} /></div>}
                        <Pic n={`${step.img}-b`} alt="" />
                        {listen && talk && s34.audio?.main && <Talk url={s34.audio.main} rows={talk} title={step.part === 3 ? '立ち話を、もう一度' : '放送を、もう一度'} />}
                        <Script en={listen && !talk ? s34.transcript : undefined} jp={exOf?.bodyJp && !(listen && talk) ? exOf.bodyJp + (paper ? `\n\nこの漫画だけの一文: ${paper.add.map(a => a[2]).join(' ')}` : '') : undefined} />
                        <ul className={css.told}>{nos.map(n => <li key={n} data-q={n}>{has(yOf(nos, n)) && <Pic n={yOf(nos, n)} alt="" />}<small>{n}</small><span lang="en">{QS[n].q}</span><b lang="en">{QS[n].choices.find(c => c.label === QS[n].answer)?.text}</b>{listen ? <Say no={n} url={s34.audio?.main} /> : evidence(exOf, qp(n).ex).slice(0, 3).map(t => <q key={t} lang="en">{t.replace(/§\d+§/g, '___')}</q>)}<p>{LINES[n][2]}</p><Why ex={qp(n).ex} cite={qp(n).cite} /></li>)}</ul>
                    </div>
                )}
            </div>
            {!(seen && all) && (
                <section className={css.dock} data-low={low || undefined} aria-label="問い">
                    <div className={css.tabs}>
                        {nos.map(n => <button type="button" key={n} aria-current={n === cur || undefined} data-ok={ok(n) || undefined} onClick={() => { setCur(n); setLow(false); }}>{n}</button>)}
                        {!listen && <button type="button" className={css.fold} aria-expanded={!low} onClick={() => setLow(v => !v)}>{low ? '選ぶ' : '紙を 読む'}</button>}
                    </div>
                    {low && <button type="button" className={css.peek} lang="en" onClick={() => setLow(false)}>{x.q || `(${cur}) に 入るのは`}</button>}
                    {!low && (
                        <div className={css.card} key={cur}>
                            {x.q && <h2 lang="en">{x.q}{!done && <span className={css.faces}>{FACES.filter(f => x.q!.includes(f)).map(f => <Face key={f} name={f} />)}</span>}</h2>}
                            {done && has(yOf(nos, cur)) && <div className={css.ans}><Pic n={yOf(nos, cur)} alt="" /></div>}
                            <div className={css.choices} data-done={done || undefined}>
                                {x.choices.map(c => {
                                    const bad = q.picks.includes(c.label) && c.label !== x.answer, yes = done && c.label === x.answer;
                                    return <button type="button" key={c.label} lang="en" data-bad={bad || undefined} data-ok={yes || undefined} disabled={done || bad} onClick={() => q.onPick(c.label)}><i>{c.label}</i><span>{c.text}</span></button>;
                                })}
                            </div>
                            {done && listen && <Say no={cur} url={s34.audio?.main} />}
                            {!done ? <Mon q={q} /> : (
                                <div className={css.dockDone}>
                                    <p>{LINES[cur][2]}</p>
                                    <button type="button" className={css.on} onClick={() => (all ? finish() : setCur(left.find(n => n > cur) ?? left[0]))}>{all ? (again ? 'その後を 見る' : 'つづきの コマへ') : 'つぎの 問い'}</button>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

/** ごほうびの絵。1問当てるたびに、おおっている紙が 一枚 はがれる */
function Prize({ n, open, of }: { n: string; open: number; of: number }) {
    return (
        <div className={css.prize}>
            <Pic n={n} alt="" />
            {Array.from({ length: of }, (_, i) => <i key={i} data-off={i < open || undefined} style={{ top: `${(i / of) * 100}%`, height: `${100 / of + 0.3}%` }} aria-hidden />)}
            <span>あと {of - open} 枚</span>
        </div>
    );
}

// ---- 時計が、戻される ----
function Back({ nos, onStart, onSkip }: { nos: number[]; onStart: () => void; onSkip: () => void }) {
    return (
        <div className={css.backP}>
            <Pic n="back" alt="黒い指が、時計の針を逆へ引く" cls={css.backI} />
            <div className={css.backT}>
                <h2>針が、戻された。</h2>
                <p>{nos.length}人が、また 止まっている。</p>
                <button type="button" className={css.go} onClick={onStart}>もう一度、返事をする</button>
                <button type="button" className={css.mini} onClick={onSkip}>あとにして、先へ</button>
                <ul>{nos.map(n => {
                    const st = STEPS.find(x => stepNos(x).includes(n)), f = st && 'img' in st ? (st.t === 'set' ? `${st.img}-a` : st.img) : '', img = has(f) ? src(f) : null;
                    // eslint-disable-next-line @next/next/no-img-element
                    return <li key={n} data-mon={!img || undefined} data-set={n > 31 && (n < 101 || n > 130) || undefined}><img src={img || MONS[LINES[n][0]].img} alt="" /><small>{n}</small></li>;
                })}</ul>
            </div>
        </div>
    );
}

export default function MangaMosi() {
    const [at, setAt] = useState(0), [dir, setDir] = useState<1 | -1>(1), [picks, setPicks] = useState<Picks>({}), [redo, setRedo] = useState<Picks>({}), [hints, setHints] = useState<number[]>([]);
    /** 解き直しの列。steps は STEPS の番号、nos は白黒に戻った問い */
    const [again, setAgain] = useState<{ steps: number[]; i: number; nos: number[] } | null>(null);
    const [words, setWords] = useState<Seen[]>([]), [talk, setTalk] = useState<Record<string, TalkRow[]>>({}), [want, setWant] = useState<number>(), [resume, setResume] = useState(false), [wide, setWide] = useState(false), [still, setStill] = useState(false), [under, setUnder] = useState<string | null>(null);
    const [guest, setGuest] = useState(false), [flash, setFlash] = useState<{ id: number; mon?: string; line?: string } | null>(null), sheet = useRef<HTMLElement>(null), drag = useRef(0);
    const [menu, setMenu] = useState(false), [text, setText] = useState(false), [ready, setReady] = useState(false), [auto, setAuto] = useState(false);
    const [ex, setEx] = useState<Map<number, { set: SetExplain; q: QExplain }> | null>(null);
    const body = useRef<HTMLDivElement>(null), touch = useRef<{ x: number; y: number } | null>(null);
    const spotAt = again ? again.steps[again.i] : at, step = STEPS[spotAt];
    const played = useCallback(() => setAuto(true), []);

    useEffect(() => {
        try {
            const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Save | null, o = s ? null : JSON.parse(localStorage.getItem(OLD) || 'null') as Save | null;
            if (s) { setPicks(s.picks || {}); setHints(s.hints || []); setRedo(s.redo || {}); setWords(s.words || []); if (s.at > 0 && Date.now() - (s.t || 0) > 12e5) setResume(true); setAt(Math.min(STEPS.length - 1, Math.max(0, s.at || 0))); }
            // /sanji?q=88 = 投稿や友だちのリンクから、その問いの1枚へ
            const p = new URLSearchParams(location.search), n = Number(p.get('q')), to = STEPS.findIndex(x => n > 0 && n < 201 && stepNos(x).includes(n)), from = (p.get('from') || '').replace(/[^a-z0-9]/g, '').slice(0, 12);
            foot('open'); if (from) foot(`from_${from}`);
            if (to > 0) { setAt(to); setWant(n); setResume(false); setGuest(!s || !Object.keys(s.picks || {}).length); foot('q'); }
            // 前の版の答えは引きつぎ、まだ答えていない最初の所から
            if (to < 0 && o?.picks && Object.keys(o.picks).length) { setPicks(o.picks); setHints(o.hints || []); setAt(Math.max(0, STEPS.findIndex(x => stepNos(x).some(n => !isDone(o.picks, n))))); }
        } catch { /* 読めなければ最初から */ }
        setReady(true);
        void import('@/data/english/toeic-explain-10').then(m => {
            const map = new Map<number, { set: SetExplain; q: QExplain }>();
            m.TOEIC_EXPLAIN_10.sets.forEach(s => s.questions.forEach(q => map.set(q.no, { set: s, q })));
            setEx(map);
        });
        void import('./talk.json').then(m => setTalk(m.default as unknown as Record<string, TalkRow[]>));
        return stopSound;
    }, []);
    // 1回めの答えを TOEIC の予想に入れる(冊子の模試と同じ記録)。1枚めくるたびに書きかえる
    useEffect(() => {
        const ns = Object.keys(picks).map(Number).filter(n => n > 0 && n < 201 && picks[n].length); if (!ready || !ns.length) return;
        [1, 6, 31, 100, 200].forEach(k => { if (ns.length >= k) foot(`a${k}`); });
        // 冊子でもっと多く解いた記録があれば、それを残す
        const old = loadFormResults().find(r => r.form === 'toeic-test-10'); if (old && Object.keys(old.answers).length > ns.length) return;
        saveFormResult('toeic-test-10', Object.fromEntries(ns.map(n => [n, picks[n][0] === QS[n].answer])));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [at, ready]);
    useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify({ at, picks, hints, redo, words, t: Date.now() } satisfies Save)); } catch { /* 残せなくても読める */ } }, [at, picks, hints, redo, words, ready]);
    useEffect(() => { const m = window.matchMedia('(min-width:1080px)'), f = () => setWide(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
    useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(null), 1300); return () => clearTimeout(t); }, [flash]);

    const view = useCallback((no: number) => (again?.nos.includes(no) ? redo[no] : picks[no]) || [], [again, redo, picks]);
    const nos = useMemo(() => stepNos(step), [step]);
    const open = nos.every(n => view(n).includes(answerOf(n)));
    const doneCount = useMemo(() => Object.keys(picks).filter(n => +n <= 200 && isDone(picks, +n)).length, [picks]);
    /** 1回めでまちがえて、まだ解き直していない問い */
    const lost = useCallback((s: Step) => (s.t !== 'back' ? [] : Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i).filter(n => isDone(picks, n) && picks[n][0] !== QS[n].answer && !isDone(redo, n))), [picks, redo]);
    const top = () => requestAnimationFrame(() => { body.current?.scrollTo(0, 0); });
    /** PC の見開き。漫画のページが続く所だけ、右・左の2枚を1めくりにする */
    const spread = useMemo((): [number, number | null] => {
        if (!wide || STEPS[at].t !== 'art') return [at, null];
        let a = at; while (STEPS[a - 1]?.t === 'art') a--;
        const f = at - ((at - a) % 2); return [f, STEPS[f + 1]?.t === 'art' ? f + 1 : null];
    }, [at, wide]);
    const go = useCallback((to: number, no?: number) => {
        const d = to >= at ? 1 : -1; let t = to;
        while (STEPS[t]?.t === 'back' && !lost(STEPS[t]).length) t += d;
        if (t < 0 || t >= STEPS.length) return;
        stopSound(); setAgain(null); setDir(d); setWant(no); setResume(false); setAt(t); setMenu(false); top();
    }, [at, lost]);
    const retry = (ns: number[]) => {
        setRedo(r => { const c = { ...r }; ns.forEach(n => delete c[n]); return c; });
        stopSound(); setDir(-1); setAgain({ nos: ns, i: 0, steps: [...new Set(ns.map(n => STEPS.findIndex(s => stepNos(s).includes(n))))] }); top();
    };
    const next = useCallback(() => {
        se.page(); setGuest(false);
        if (!again) { go((spread[1] ?? at) + 1); return; }
        stopSound(); setDir(1); top();
        if (again.i + 1 < again.steps.length) setAgain({ ...again, i: again.i + 1 }); else { setAgain(null); if (STEPS[at].t === 'back') go(at + 1); }
    }, [again, at, go, spread]);
    const prev = useCallback(() => { se.page(); if (again) { stopSound(); setAgain(null); top(); } else go(spread[0] - 1); }, [again, go, spread]);

    // つぎの絵を先に読む
    useEffect(() => {
        STEPS.slice(at + 1, at + 4).forEach(s => {
            const ns = s.t === 'art' || s.t === 'one' || s.t === 'sign' ? [s.img] : s.t === 'set' ? [`${s.img}-a`, `${s.img}-b`] : [];
            ns.forEach(n => { const i = new Image(); i.src = src(n); });
        });
    }, [at]);
    useEffect(() => {
        const f = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenu(false);
            if (menu || resume) return;
            if (e.key === 'ArrowLeft' && open) next();
            if (e.key === 'ArrowRight') prev();
        };
        window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
    }, [next, prev, open, menu, resume]);

    const pick = (no: number, l: string) => {
        const ok = l === answerOf(no), had = view(no); if (had.includes(l) || had.includes(answerOf(no))) return;
        if (ok) { se.ok(); setFlash({ id: Date.now() }); }
        else { se.no(); if (no > 31 && no < 201 && (no < 101 || no > 130)) { const m = MONS[LINES[no][0]]; setFlash({ id: Date.now(), mon: m.img, line: m.miss[(no + had.length + 1) % m.miss.length] }); } }
        put(no, l);
    };
    const put = (no: number, l: string) => (again?.nos.includes(no) ? setRedo : setPicks)(p => (p[no]?.includes(answerOf(no)) || p[no]?.includes(l) ? p : { ...p, [no]: [...(p[no] || []), l] }));
    const hint = (no: number) => setHints(h => (h.includes(no) ? h : [...h, no]));
    const reset = () => { stopSound(); setPicks({}); setRedo({}); setHints([]); setWords([]); setDir(-1); setAt(0); setMenu(false); top(); };
    const qp = (no: number): QP => ({ no, picks: view(no), hinted: hints.includes(no), ex: ex?.get(no)?.q, cite: quotes(ex?.get(no)?.set), onPick: l => pick(no, l), onHint: () => hint(no) });
    const onSeen = (w: Seen) => setWords(ws => (ws.some(x => x.w === w.w) ? ws : [...ws, w]));
    const openNo = (n: number) => go(STEPS.findIndex(s => stepNos(s).includes(n)), n);

    const minutes = step.t === 'end' || (STEPS.length - at < 7) ? 121 : step.t === 'last' || at >= CHAPTERS[CHAPTERS.length - 1].at + 1 ? 120 : townMinutes(doneCount);
    const uid = `${spread[0] === at ? spotAt : spread[0]}${again ? 'r' : ''}${want || ''}`;

    let page: ReactNode = null;
    if (step.t === 'cover') page = (
        <div className={css.cover}>
            <Pic n="cover" alt="白い時計塔を見上げる大将軍コオリノスケと、足もとの一行" />
            <div className={css.coverT}>
                <h1>三時の町</h1>
                <p>全員が、同じ二時間を くり返している町。<br />返事をすると、その人に 色が戻る。</p>
                <button type="button" className={css.go} onClick={() => go(1)}>町へ 入る</button>
                <small>模試一式、200問。Listening は音が出る。右から左へめくる。</small>
            </div>
        </div>
    );
    else if (step.t === 'art') page = spread.map(i => { const a = i === null ? null : STEPS[i]; return a?.t !== 'art' ? null : a.fx === 'burst' ? <div key={a.img} className={css.burst}><Pic n={a.img} alt={a.alt} cls={css.grey} /><Pic n={a.img} alt="" cls={css.boom} /></div> : <Pic key={a.img} n={a.img} alt={a.alt} cls={a.fx ? `${css.pic} ${css.drain}` : undefined} />; });
    else if (step.t === 'one') page = <Ear key={uid} q={qp(step.no)} img={step.img} url={(step.no <= 6 ? T.part1[step.no - 1] : T.part2[step.no - 7]).audio?.main} auto={auto && dir > 0} onPlayed={played} text={text} setText={setText} />;
    else if (step.t === 'sign') page = <Sign key={uid} q={qp(step.no)} img={step.img} />;
    else if (step.t === 'set') page = <SetPage key={uid} step={step} set={setOf(step)} qp={qp} exOf={ex?.get(nos[0])?.set} again={!!again} want={want} talk={talk[nos[0]]} onSeen={onSeen} />;
    else if (step.t === 'back') { const ns = lost(step); page = <Back nos={ns} onStart={() => retry(ns)} onSkip={() => go(at + 1)} />; }
    else if (step.t === 'last') page = <Last picks={picks[201] || []} onPick={l => pick(201, l)} />;
    else page = <End picks={picks} words={words} ex={ex} onTown={() => setMenu(true)} onJump={no => (isDone(picks, no) ? retry([no]) : go(STEPS.findIndex(s => stepNos(s).includes(no))))} onReset={reset} onRead={() => go(1)} />;

    /** 指を離した紙を、払う(1 / -1)か、戻す(0) */
    const lay = (to: 1 | -1 | 0) => {
        const m = sheet.current; if (!m || !drag.current) return;
        m.style.transition = 'transform .2s cubic-bezier(.3,.6,.4,1)'; m.style.transform = to ? `translateX(${to * 115}%) rotate(${to * 7}deg)` : 'none';
        setTimeout(() => { drag.current = 0; setUnder(null); if (to) { setStill(true); (to > 0 ? next : prev)(); setTimeout(() => setStill(false), 60); } else { m.style.transform = ''; delete m.dataset.drag; } }, 190);
    };
    const cur = [...CHAPTERS].reverse().find(c => at >= c.at);
    const bare = step.t === 'cover' || step.t === 'end' || step.t === 'back';
    return (
        <div className={css.root} data-mosi>
            {step.t !== 'cover' && (
                <header className={css.head}>
                    <button type="button" className={css.clockB} onClick={() => setMenu(v => !v)} aria-expanded={menu} aria-label="目次">
                        <Clock m={minutes} key="c" /><span><b>{again ? 'もう一度、返事をする' : cur?.title || '三時の町'}</b><small>{again ? `あと ${again.steps.length - again.i}` : `${clockText(minutes)}${doneCount ? `　${doneCount} / 200` : ''}`}</small></span>
                    </button>
                    <button type="button" className={css.toTown} onClick={() => setMenu(true)}>町を 見る</button>
                </header>
            )}
            {menu && <Town chapters={CHAPTERS} sheet={src('win')} tower={<Clock m={minutes} />} done={n => isDone(picks, n)} miss={n => picks[n]?.[0] !== QS[n].answer} now={nos} curId={cur?.id} lastOpen={doneCount >= 200 || at >= CHAPTERS[CHAPTERS.length - 1].at} onOpen={openNo} onChapter={c => go(c.at)} onClose={() => setMenu(false)} />}
            {resume && step.t !== 'cover' && !menu && <Resume pic={artOf(step) ? src(artOf(step)!) : undefined} tower={<Clock m={minutes} />} time={clockText(minutes)} open={doneCount} title={cur?.title} onGo={() => setResume(false)} onTown={() => { setResume(false); setMenu(true); }} />}
            {flash && (flash.mon ? <Cut key={flash.id} img={flash.mon} line={flash.line!} /> : <Tick key={flash.id} />)}
            {guest && !menu && (step.t === 'one' || step.t === 'set' || step.t === 'sign') && (
                <div className={css.guest}><p>{open ? '色が 戻った。' : '返事をすると、色が 戻る。'}</p><button type="button" onClick={() => { setGuest(false); go(0); }}>はじめから 読む</button></div>
            )}
            <div ref={body} className={css.body}
                onTouchStart={e => { drag.current = 0; const el = e.target as HTMLElement, sh = el.closest<HTMLElement>('[data-paper]'); touch.current = e.touches.length > 1 || (sh && sh.scrollWidth > sh.clientWidth + 4) ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
                onTouchMove={e => {
                    const s = touch.current, m = sheet.current; if (!s || !m || step.t === 'cover') return;
                    const dx = e.touches[0].clientX - s.x, dy = e.touches[0].clientY - s.y;
                    if (!drag.current) {
                        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { touch.current = null; return; }
                        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
                        const n = STEPS[dx > 0 ? (spread[1] ?? at) + 1 : spread[0] - 1]; setUnder(again ? null : artOf(n)); m.style.animation = 'none'; m.style.transition = 'none';
                    }
                    drag.current = dx > 0 && !open ? dx * 0.18 : dx;
                    m.style.transform = `translateX(${drag.current}px) rotate(${drag.current * 0.012}deg)`; m.dataset.drag = '1';
                }}
                onTouchCancel={() => lay(0)}
                onTouchEnd={() => { const d = drag.current; touch.current = null; if (!d) return; const far = Math.abs(d) > window.innerWidth * 0.2; if (far && d > 0 && open) lay(1); else if (far && d < 0 && at > 0) lay(-1); else lay(0); }}>
                {under && <div className={css.under} data-mid={/^[abehp]|^dz|^hall/.test(under) || undefined} aria-hidden><Pic n={under} alt="" /></div>}
                <main key={uid} ref={sheet} className={css.page} data-dir={still ? 0 : dir} data-kind={step.t}
                    onClick={step.t === 'art' ? e => { if (drag.current) { drag.current = 0; return; } const r = e.currentTarget.getBoundingClientRect(); if ((e.clientX - r.left) / r.width > 0.7) prev(); else next(); } : undefined}>
                    {ready || step.t === 'cover' ? page : null}
                </main>
            </div>
            {!bare && (
                <footer className={css.foot}>
                    <button type="button" className={css.next} data-off={!open || undefined} onClick={next}>{open ? 'めくる' : step.t === 'last' ? '' : 'とばす'}</button>
                    {nos.length && nos[0] < 201 ? <span className={css.ticks} aria-hidden>{Array.from({ length: partOf(nos[0])[1] - partOf(nos[0])[0] + 1 }, (_, i) => partOf(nos[0])[0] + i).map(n => <i key={n} data-ok={isDone(picks, n) || undefined} data-now={nos.includes(n) || undefined} />)}</span>
                        : <span className={css.line} aria-hidden><i style={{ transform: `scaleX(${at / (STEPS.length - 1)})` }} /></span>}
                    <button type="button" className={css.prev} onClick={prev}>{again ? 'やめる' : 'もどる'}</button>
                </footer>
            )}
        </div>
    );
}

const KAN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const kan = (n: number) => (n < 10 ? KAN[n] : `${n >= 20 ? KAN[Math.floor(n / 10)] : ''}十${n % 10 ? KAN[n % 10] : ''}`);
function clockText(m: number) { const x = Math.floor(m), h = 1 + Math.floor(x / 60), r = x % 60; return `${KAN[h]}時${r ? `${kan(r)}分` : ''}`; }
function Clock({ m }: { m: number }) {
    const hand: CSSProperties = { transformOrigin: '20px 20px', transition: 'transform .9s cubic-bezier(.3,1.4,.5,1)' };
    return (
        <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden>
            <circle cx="20" cy="20" r="18" fill="#fff" stroke="#111" strokeWidth="2" />
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1="20" y1="4.5" x2="20" y2={i % 3 ? 6.5 : 8.5} stroke="#111" strokeWidth="1.4" transform={`rotate(${i * 30} 20 20)`} />)}
            <line x1="20" y1="21" x2="20" y2="11" stroke="#111" strokeWidth="3" strokeLinecap="round" style={{ ...hand, transform: `rotate(${30 + m / 2}deg)` }} />
            <line x1="20" y1="22" x2="20" y2="6.5" stroke="#111" strokeWidth="1.7" strokeLinecap="round" style={{ ...hand, transform: `rotate(${m * 6}deg)` }} />
        </svg>
    );
}


function Script({ en, jp }: { en?: string; jp?: string | null }) {
    const [o, setO] = useState<'' | 'en' | 'jp'>('');
    if (!en && !jp) return null;
    return (
        <div className={css.script}>
            {en && <button type="button" className={css.mini} aria-pressed={o === 'en'} onClick={() => setO(o === 'en' ? '' : 'en')}>聞いた英文</button>}
            {jp && <button type="button" className={css.mini} aria-pressed={o === 'jp'} onClick={() => setO(o === 'jp' ? '' : 'jp')}>日本語で 読む</button>}
            {o && <p lang={o === 'en' ? 'en' : 'ja'}>{(o === 'en' ? en : jp?.replace(/【\d+】/g, ''))}</p>}
        </div>
    );
}

function Last({ picks, onPick }: { picks: string[]; onPick: (l: string) => void }) {
    const q = QS[88], done = picks.includes('A'), s = T.part4.find(x => x.questions.some(y => y.no === 88));
    return (
        <div className={css.last} data-done={done || undefined}>
            <span className={css.lastN}>201</span>
            <h2 lang="en">{q.q}</h2>
            <p>この人は、三時のあと、何を する。</p>
            <div className={css.choices} data-n={4}>
                {q.choices.map(c => <button type="button" key={c.label} lang="en" data-bad={(picks.includes(c.label) && c.label !== 'A') || undefined} data-ok={(done && c.label === 'A') || undefined} disabled={done || picks.includes(c.label)} onClick={() => { stopSound(); onPick(c.label); }}><i>{c.label}</i><span>{c.text}</span></button>)}
            </div>
            {!done && picks.length > 0 && <div className={css.miss} key={picks.length}><b>印刷所の人が、さびしそうに 首をふった。</b><span>言っていない事を、足してしまった。</span></div>}
            {!done && <Listen url={s?.audio?.main} label="あの夜の 放送を 思い出す" />}
            {done && <div className={css.done}><p>聞いた事だけを、言った。</p></div>}
        </div>
    );
}

function End({ picks, words, ex, onTown, onJump, onReset, onRead }: { picks: Picks; words: Seen[]; ex: Map<number, { set: SetExplain; q: QExplain }> | null; onTown: () => void; onJump: (no: number) => void; onReset: () => void; onRead: () => void }) {
    const [sure, setSure] = useState(false);
    const nos = Array.from({ length: 200 }, (_, i) => i + 1), tried = nos.filter(n => picks[n]?.length);
    const first = (n: number) => picks[n]?.[0] === QS[n].answer;
    const L = nos.filter(n => n <= 100 && first(n)).length, R = nos.filter(n => n > 100 && first(n)).length;
    const gags = nos.filter(n => n < 32).flatMap(n => (picks[n] || []).filter(l => l !== QS[n].answer && has(`y${n}-${QS[n].choices.findIndex(c => c.label === l) + 1}`)).map(l => [n, l] as [number, string]));
    const full = tried.length === 200, l = convertListening(L), r = convertReading('toeic-test-10', R);
    const caught = Object.entries(tried.filter(n => !first(n)).reduce<Record<string, number[]>>((m, n) => { (m[LINES[n][0]] ||= []).push(n); return m; }, {})).sort((a, b) => b[1].length - a[1].length) as [MonKey, number[]][];
    return (
        <div className={css.end}>
            <button type="button" className={css.wall} onClick={onTown} aria-label="二百の窓を見る" style={{ backgroundImage: `url(${src('win')})` }}>{nos.map(n => <i key={n} data-shut={!isDone(picks, n) || undefined} />)}</button>
            <h2>三時、一分。</h2>
            <dl>
                <div><dt>Listening</dt><dd>{L}<small> / 100</small></dd></div>
                <div><dt>Reading</dt><dd>{R}<small> / 100</small></dd></div>
            </dl>
            {full && r ? <p className={css.score}>予想 <b>{l.mid + r.mid}</b> 点<small>{l.low + r.low} から {l.high + r.high} のあいだ。この模試での目安で、公式の点ではない。1回めに選んだ答えだけを数え、途中で どこを見るかを 聞いた問いも含む。</small></p>
                : <p className={css.score}><small>まだ {200 - tried.length} 人が、返事を 待っている。全部に答えると、予想の点が出る。</small></p>}
            {caught.length > 0 && <h3>よく つかまった 子</h3>}
            {caught.map(([k, ns]) => (
                <div key={k} className={css.caught}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={MONS[k].img} alt="" width={64} height={64} loading="lazy" />
                    <div><b>{MONS[k].name}</b><span>{MONS[k].trap}　{ns.length}回</span><p>{ns.map(n => <button type="button" key={n} onClick={() => onJump(n)}>{n}</button>)}</p></div>
                </div>
            ))}
            {gags.length > 0 && <><h3>きみが、本当に 言った 返事</h3>
                <div className={css.album}>{gags.map(([n, l]) => { const i = QS[n].choices.findIndex(c => c.label === l); return (
                    <button type="button" key={`${n}${l}`} onClick={() => onJump(n)}><Pic n={`y${n}-${i + 1}`} alt="" /><small>{n}</small><b lang="en">{QS[n].choices[i].text}</b><span>{ex?.get(n)?.q.choices.find(c => c.label === l)?.jp}</span></button>); })}</div></>}
            {words.length > 0 && <><h3>触った 言葉</h3><ul className={css.words}>{words.map(w => <li key={w.w}><b lang="en">{w.w}</b><span>{w.m}</span></li>)}</ul></>}
            <div className={css.endB}>
                {!full && <button type="button" className={css.go} onClick={() => onJump(nos.find(n => !picks[n]?.length) || 1)}>待っている人の 所へ</button>}
                <button type="button" className={css.mini} onClick={onTown}>二百の窓を 見る</button>
                <button type="button" className={css.mini} onClick={onRead}>答えを残したまま、読み返す</button>
                <button type="button" className={css.mini} onClick={() => (sure ? onReset() : setSure(true))}>{sure ? '本当に、一時へ もどす' : '答えを消して、一時から'}</button>
                <a className={css.mini} href="/english/scorepass/10">同じ模試を 冊子で見る</a>
                <a className={css.mini} href="/english/scorepass">次の模試へ</a>
                <a className={css.mini} href="/sion?from=manga">英文を1つ、シオンに 見てもらう</a>
            </div>
        </div>
    );
}
