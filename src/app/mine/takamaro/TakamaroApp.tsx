'use client';

/**
 * たかまろさん1人のためのアプリ: /mine/takamaro
 *
 * 聞き取りシートから組んだ。スキル20枚(アニメの絵と声)と「星見の塔」(同じ20枚で段が上がる5階建て)。
 * 詰めるのが好きな人なので、ランクと合計タイムを残す。順位表も通知も無い。結果を友だちへ送るかは本人が決める。
 * 通信しない。記録は localStorage の mine:takamaro:v1 にだけ残る。
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Card = { id: string; kind: string; line: string; ja: string; when: string; phrase: string };
type Guest = { id: string; says: string; ja: string; answer: string; who: string };
export type TakamaroData = {
    slug: string; name: string; goal: string;
    hearing: { decisions: { from: string; to: string }[] };
    cards: Card[]; guests: Guest[];
};
type Rank = 'S' | 'A' | 'B' | 'C';
type FloorSave = { rank: Rank; sec: number; miss: number };
type Save = { known: string[]; floors: Record<string, FloorSave> };
type Tab = 'home' | 'skills' | 'tower' | 'notes';

const C = {
    ink: '#1E2A4A', sub: '#5A6785', faint: '#98A2BC', line: '#D9E2F3', white: '#FFFFFF',
    violet: '#5B5BD6', violetSoft: '#ECECFF', gold: '#E8A91F', goldSoft: '#FFF3D1', pink: '#E85D8F', green: '#2FA37B', red: '#D8473F',
};
const FONT = '"Hiragino Maru Gothic ProN", "Yu Gothic UI", "Noto Sans JP", "Meiryo", sans-serif';
const BG = 'linear-gradient(180deg, #E6F1FF 0%, #F4F0FF 46%, #FFF5EA 100%)';
const RANK_COLOR: Record<Rank, string> = { S: C.gold, A: C.pink, B: C.violet, C: C.sub };

const FLOORS = [
    { n: 1, name: 'はじまりの広間', rule: '声と字幕が出ます。合う一言を選びます。', count: 8, text: true, rate: 1, limit: 0, sudden: false },
    { n: 2, name: '霧の回廊', rule: '字幕が消えます。声だけで選びます。', count: 8, text: false, rate: 1, limit: 0, sudden: false },
    { n: 3, name: '風の階段', rule: '声が速くなります。', count: 8, text: false, rate: 1.25, limit: 0, sudden: false },
    { n: 4, name: '砂時計の間', rule: '1問6秒。時間切れはミスになります。', count: 8, text: false, rate: 1.25, limit: 6, sudden: false },
    { n: 5, name: '星見の頂', rule: '全12問。速い声、1問5秒。1回まちがえたら、そこで終わりです。', count: 12, text: false, rate: 1.25, limit: 5, sudden: true },
];
const NOTE_URL = 'https://note.com/tonio_english/message';

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ppUrl = (phrase: string) => `https://www.playphrase.me/#/search?q=${encodeURIComponent(phrase)}`;
const rankOf = (miss: number): Rank => (miss === 0 ? 'S' : miss === 1 ? 'A' : miss === 2 ? 'B' : 'C');

function Pic({ src, alt }: { src: string; alt: string }) {
    const [bad, setBad] = useState(false);
    if (bad) return <div aria-label={alt} style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #DCE8FF, #F3E9FF)' }} />;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} onError={() => setBad(true)} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />;
}

function RankBadge({ rank, size = 44 }: { rank: Rank; size?: number }) {
    return <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: '50%', border: `3px solid ${RANK_COLOR[rank]}`, color: RANK_COLOR[rank], background: C.white, fontWeight: 900, fontSize: size * 0.5, fontFamily: 'Georgia, serif' }}>{rank}</span>;
}

const btn = (bg: string, fg = '#fff'): React.CSSProperties => ({ border: 'none', borderRadius: 999, padding: '12px 20px', background: bg, color: fg, fontFamily: FONT, fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: '0 6px 14px rgba(30,42,74,.14)' });
const panel: React.CSSProperties = { background: C.white, border: `1px solid ${C.line}`, borderRadius: 20, padding: 18, boxShadow: '0 10px 26px rgba(30,42,74,.08)' };

export default function TakamaroApp({ data }: { data: TakamaroData }) {
    const base = `/mine/${data.slug}`;
    const key = `mine:${data.slug}:v1`;
    const [tab, setTab] = useState<Tab>('home');
    const [save, setSave] = useState<Save>({ known: [], floors: {} });
    const [open, setOpen] = useState<Card | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const cardById = useMemo(() => new Map(data.cards.map(c => [c.id, c])), [data.cards]);

    useEffect(() => { try { const raw = localStorage.getItem(key); if (raw) setSave(s => ({ ...s, ...JSON.parse(raw) })); } catch { /* noop */ } }, [key]);
    const update = useCallback((fn: (s: Save) => Save) => {
        setSave(s => { const n = fn(s); try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* noop */ } return n; });
    }, [key]);

    const play = useCallback((id: string, rate = 1, onEnd?: () => void) => {
        audioRef.current?.pause();
        const a = new Audio(`${base}/voice/${id}.mp3`);
        a.playbackRate = rate;
        if (onEnd) { a.onended = onEnd; a.onerror = onEnd; }
        audioRef.current = a;
        a.play().catch(() => onEnd?.());
    }, [base]);
    useEffect(() => () => { audioRef.current?.pause(); }, []);

    // ── 塔 ──
    type Run = { floor: number; qs: Guest[]; i: number; opts: Card[]; miss: number; ms: number; picked: string | null; left: number; started: number; done: boolean; failed: boolean };
    const [run, setRun] = useState<Run | null>(null);
    const [copied, setCopied] = useState(false);
    const conf = run ? FLOORS[run.floor - 1] : null;

    const optionsFor = useCallback((g: Guest) => {
        const right = cardById.get(g.answer)!;
        return shuffle([right, ...shuffle(data.cards.filter(c => c.id !== right.id)).slice(0, 2)]);
    }, [cardById, data.cards]);

    const ask = useCallback((r: Run) => {
        const f = FLOORS[r.floor - 1];
        play(r.qs[r.i].id, f.rate);
    }, [play]);

    const start = (floor: number) => {
        const f = FLOORS[floor - 1];
        const qs = shuffle(data.guests).slice(0, f.count);
        const r: Run = { floor, qs, i: 0, opts: optionsFor(qs[0]), miss: 0, ms: 0, picked: null, left: f.limit, started: Date.now(), done: false, failed: false };
        setCopied(false); setRun(r); ask(r);
    };

    const finish = useCallback((r: Run) => {
        const f = FLOORS[r.floor - 1];
        const failed = f.sudden && r.miss > 0;
        if (!failed) {
            const rec: FloorSave = { rank: rankOf(r.miss), sec: Math.round(r.ms / 100) / 10, miss: r.miss };
            update(s => {
                const old = s.floors[r.floor];
                const better = !old || rec.miss < old.miss || (rec.miss === old.miss && rec.sec < old.sec);
                return better ? { ...s, floors: { ...s.floors, [r.floor]: rec } } : s;
            });
        }
        setRun({ ...r, done: true, failed });
    }, [update]);

    const pick = useCallback((id: string) => {
        setRun(r => {
            if (!r || r.picked || r.done) return r;
            const right = r.qs[r.i].answer;
            const ok = id === right;
            play(right, 1);
            return { ...r, picked: id, miss: r.miss + (ok ? 0 : 1), ms: r.ms + (Date.now() - r.started) };
        });
    }, [play]);

    const next = () => {
        if (!run || !conf) return;
        if ((conf.sudden && run.miss > 0) || run.i + 1 >= run.qs.length) { finish(run); return; }
        const i = run.i + 1;
        const r: Run = { ...run, i, opts: optionsFor(run.qs[i]), picked: null, left: conf.limit, started: Date.now() };
        setRun(r); ask(r);
    };

    // 時間制限
    useEffect(() => {
        if (!run || !conf || !conf.limit || run.picked || run.done) return;
        const t = setInterval(() => {
            const left = conf.limit - (Date.now() - run.started) / 1000;
            if (left <= 0) { clearInterval(t); pick('timeout'); } else setRun(r => (r ? { ...r, left } : r));
        }, 100);
        return () => clearInterval(t);
    }, [run?.i, run?.picked, run?.done, run?.floor]); // eslint-disable-line react-hooks/exhaustive-deps

    const unlocked = (n: number) => n === 1 || ['S', 'A', 'B'].includes(save.floors[n - 1]?.rank ?? '');
    const topFloor = FLOORS.filter(f => save.floors[f.n]).length;
    const allS = FLOORS.every(f => save.floors[f.n]?.rank === 'S');
    const shareText = (r: Run) => `星見の塔 ${r.floor}階「${FLOORS[r.floor - 1].name}」 ランク${rankOf(r.miss)} / ${r.qs.length - r.miss}問正解 / ${Math.round(r.ms / 100) / 10}秒`;

    const kinds = useMemo(() => [...new Set(data.cards.map(c => c.kind))], [data.cards]);

    return (
        <div style={{ minHeight: '100vh', background: BG, color: C.ink, fontFamily: FONT, paddingBottom: 92 }}>
            <div style={{ maxWidth: 560, margin: '0 auto', padding: '0 16px' }}>

                {tab === 'home' && (
                    <div>
                        <div style={{ position: 'relative', margin: '0 -16px', aspectRatio: '3 / 2', overflow: 'hidden', borderRadius: '0 0 28px 28px' }}>
                            <Pic src={`${base}/art/hero.webp`} alt="丘の上から、光る塔の町を見ている旅人とキツネ" />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0) 45%, rgba(255,255,255,.92) 100%)' }} />
                            <div style={{ position: 'absolute', left: 18, right: 18, bottom: 14 }}>
                                <div style={{ fontSize: 12, letterSpacing: '0.3em', color: C.violet, fontWeight: 800 }}>MADE FOR TAKAMARO</div>
                                <h1 style={{ margin: '4px 0 0', fontSize: 'clamp(24px, 7.6vw, 34px)', fontWeight: 900, letterSpacing: '0.04em' }}>{data.name}の英語</h1>
                            </div>
                        </div>
                        <p style={{ margin: '16px 2px 0', fontSize: 14.5, lineHeight: 1.9, color: C.sub }}>このアプリは、{data.name}さん1人のために作りました。話してくれたことから、全部決めています。</p>

                        <div style={{ ...panel, marginTop: 16, background: C.goldSoft, borderColor: '#F1DFA8' }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: C.gold, letterSpacing: '0.2em' }}>30日の目標</div>
                            <div style={{ marginTop: 6, fontSize: 15.5, lineHeight: 1.85, fontWeight: 700 }}>{data.goal}</div>
                        </div>

                        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                            {[['言えるスキル', `${save.known.length} / ${data.cards.length}`], ['登った階', `${topFloor} / ${FLOORS.length}`], ['Sランク', `${FLOORS.filter(f => save.floors[f.n]?.rank === 'S').length} / ${FLOORS.length}`]].map(([k, v]) => (
                                <div key={k} style={{ ...panel, padding: '12px 8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: 11.5, color: C.sub, fontWeight: 700 }}>{k}</div>
                                    <div style={{ marginTop: 4, fontSize: 19, fontWeight: 900, color: C.violet }}>{v}</div>
                                </div>
                            ))}
                        </div>
                        {allS && <div style={{ ...panel, marginTop: 12, textAlign: 'center', borderColor: C.gold, color: C.gold, fontWeight: 900 }}>全階 S ランクです。次は合計タイムを縮めてみてください。新しい階は、言ってもらえれば足します。</div>}

                        <div style={{ marginTop: 22, fontSize: 13, fontWeight: 800, letterSpacing: '0.2em', color: C.violet }}>今日の30分</div>
                        {[
                            { n: 1, t: 'スキルを聞いて、まねする', d: '20枚の一言です。絵を押すと声が出ます。声に出してまねしてみてください。', go: 'skills' as Tab, label: 'スキルを開く' },
                            { n: 2, t: '星見の塔を登る', d: '同じ20枚で、5階まであります。上の階ほど、字幕が消えて、声が速くなります。', go: 'tower' as Tab, label: '塔へ行く' },
                            { n: 3, t: '気が向いたら、友だちに1行', d: '塔の結果は1行でコピーできます。送るかどうかは、その日の気分で決めてください。', go: 'tower' as Tab, label: '' },
                        ].map(s => (
                            <div key={s.n} style={{ ...panel, marginTop: 10, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                                <span style={{ flex: '0 0 auto', width: 34, height: 34, borderRadius: '50%', background: C.violet, color: '#fff', fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{s.n}</span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 16, fontWeight: 800 }}>{s.t}</div>
                                    <div style={{ marginTop: 4, fontSize: 13.5, lineHeight: 1.8, color: C.sub }}>{s.d}</div>
                                    {s.label && <button onClick={() => setTab(s.go)} style={{ ...btn(C.violet), marginTop: 10, padding: '9px 18px', fontSize: 14 }}>{s.label}</button>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'skills' && (
                    <div style={{ paddingTop: 22 }}>
                        <div style={{ fontSize: 12, letterSpacing: '0.3em', color: C.violet, fontWeight: 800 }}>20 SKILLS</div>
                        <h2 style={{ margin: '4px 0 0', fontSize: 26, fontWeight: 900 }}>スキル</h2>
                        <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.8, color: C.sub }}>絵を押すと大きくなって、声が出ます。言えるようになったら、印を付けてください。</p>
                        {kinds.map(k => (
                            <div key={k} style={{ marginTop: 20 }}>
                                <div style={{ fontSize: 14, fontWeight: 800, color: C.violet }}>{k}</div>
                                <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                                    {data.cards.filter(c => c.kind === k).map(c => (
                                        <button key={c.id} onClick={() => { setOpen(c); play(c.id); }} style={{ position: 'relative', aspectRatio: '2 / 3', border: `3px solid ${save.known.includes(c.id) ? C.gold : C.white}`, borderRadius: 18, overflow: 'hidden', padding: 0, cursor: 'pointer', boxShadow: '0 10px 22px rgba(30,42,74,.16)', background: C.white }}>
                                            <Pic src={`${base}/art/${c.id}.webp`} alt={c.ja} />
                                            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '26px 10px 10px', background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.95) 55%)', textAlign: 'left' }}>
                                                <div style={{ fontFamily: 'Georgia, serif', fontSize: 14.5, fontWeight: 700, color: C.ink, lineHeight: 1.35 }}>{c.line}</div>
                                            </div>
                                            {save.known.includes(c.id) && <span style={{ position: 'absolute', top: 8, right: 8, padding: '3px 9px', borderRadius: 999, background: C.gold, color: '#fff', fontSize: 11, fontWeight: 800 }}>言える</span>}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {tab === 'tower' && !run && (
                    <div style={{ paddingTop: 22 }}>
                        <div style={{ fontSize: 12, letterSpacing: '0.3em', color: C.violet, fontWeight: 800 }}>THE STARGAZER TOWER</div>
                        <h2 style={{ margin: '4px 0 0', fontSize: 26, fontWeight: 900 }}>星見の塔</h2>
                        <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.8, color: C.sub }}>話しかけてくる声に、合う一言を選んで返します。ランク B 以上で、次の階が開きます。ノーミスなら S です。同じ S でも、合計タイムが短いほうが記録に残ります。</p>
                        {[...FLOORS].reverse().map(f => {
                            const rec = save.floors[f.n]; const can = unlocked(f.n);
                            return (
                                <div key={f.n} style={{ ...panel, marginTop: 12, opacity: can ? 1 : 0.55, display: 'flex', gap: 14, alignItems: 'center' }}>
                                    <div style={{ flex: '0 0 auto', width: 50, textAlign: 'center' }}>
                                        <div style={{ fontFamily: 'Georgia, serif', fontSize: 28, fontWeight: 900, color: C.violet, lineHeight: 1 }}>{f.n}</div>
                                        <div style={{ fontSize: 11, color: C.sub, fontWeight: 700 }}>階</div>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: 16.5, fontWeight: 800 }}>{f.name}</div>
                                        <div style={{ marginTop: 3, fontSize: 13, lineHeight: 1.7, color: C.sub }}>{f.rule}</div>
                                        {rec && <div style={{ marginTop: 6, fontSize: 12.5, fontWeight: 800, color: RANK_COLOR[rec.rank] }}>自己ベスト ランク{rec.rank} / {rec.sec}秒</div>}
                                        {can
                                            ? <button onClick={() => start(f.n)} style={{ ...btn(C.violet), marginTop: 10, padding: '9px 18px', fontSize: 14 }}>{rec ? 'もう一度登る' : '登る'}</button>
                                            : <div style={{ marginTop: 8, fontSize: 12.5, color: C.faint, fontWeight: 700 }}>{f.n - 1}階をランク B 以上で開きます</div>}
                                    </div>
                                    {rec && <RankBadge rank={rec.rank} />}
                                </div>
                            );
                        })}
                    </div>
                )}

                {tab === 'tower' && run && conf && !run.done && (
                    <div style={{ paddingTop: 22 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: 14, fontWeight: 800, color: C.violet }}>{conf.n}階 {conf.name}</div>
                            <div style={{ fontSize: 13, fontWeight: 800, color: C.sub }}>{run.i + 1} / {run.qs.length}　ミス {run.miss}</div>
                        </div>
                        {conf.limit > 0 && (
                            <div style={{ marginTop: 10, height: 8, borderRadius: 999, background: C.line, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${Math.max(0, (run.picked ? 0 : run.left) / conf.limit) * 100}%`, background: run.left < 2 ? C.red : C.gold, transition: 'width .1s linear' }} />
                            </div>
                        )}
                        <div style={{ ...panel, marginTop: 14, textAlign: 'center' }}>
                            <div style={{ fontSize: 12, color: C.sub, fontWeight: 700 }}>話しかけてきた人</div>
                            <button onClick={() => play(run.qs[run.i].id, conf.rate)} style={{ ...btn(C.violetSoft, C.violet), marginTop: 10 }}>もう一度聞く</button>
                            {(conf.text || run.picked) && (
                                <div style={{ marginTop: 12 }}>
                                    <div style={{ fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 700, lineHeight: 1.5 }}>{run.qs[run.i].says}</div>
                                    <div style={{ marginTop: 4, fontSize: 13, color: C.sub }}>{run.qs[run.i].ja}</div>
                                </div>
                            )}
                            {!conf.text && !run.picked && <div style={{ marginTop: 12, fontSize: 13, color: C.faint }}>この階は、字幕がありません</div>}
                        </div>
                        <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
                            {run.opts.map(o => {
                                const right = o.id === run.qs[run.i].answer;
                                const show = !!run.picked;
                                const bg = show ? (right ? '#E4F6EE' : o.id === run.picked ? '#FDE8E6' : C.white) : C.white;
                                const bd = show ? (right ? C.green : o.id === run.picked ? C.red : C.line) : C.line;
                                return (
                                    <button key={o.id} disabled={show} onClick={() => pick(o.id)} style={{ textAlign: 'left', padding: '14px 16px', borderRadius: 16, border: `2px solid ${bd}`, background: bg, cursor: show ? 'default' : 'pointer', fontFamily: FONT, color: C.ink }}>
                                        <div style={{ fontFamily: 'Georgia, serif', fontSize: 17, fontWeight: 700 }}>{o.line}</div>
                                        {(conf.n === 1 || show) && <div style={{ marginTop: 3, fontSize: 12.5, color: C.sub }}>{o.ja}</div>}
                                    </button>
                                );
                            })}
                        </div>
                        {run.picked && (
                            <div style={{ marginTop: 14, textAlign: 'center' }}>
                                <div style={{ fontSize: 15, fontWeight: 800, color: run.picked === run.qs[run.i].answer ? C.green : C.red }}>
                                    {run.picked === run.qs[run.i].answer ? '正解です。声に出して、まねしてみてください。' : run.picked === 'timeout' ? '時間切れです。緑の一言が正解でした。' : '緑の一言が正解でした。声に出してみてください。'}
                                </div>
                                <button onClick={next} style={{ ...btn(C.violet), marginTop: 12 }}>{(conf.sudden && run.miss > 0) || run.i + 1 >= run.qs.length ? '結果を見る' : '次へ'}</button>
                            </div>
                        )}
                        <div style={{ marginTop: 18, textAlign: 'center' }}><button onClick={() => { audioRef.current?.pause(); setRun(null); }} style={{ background: 'none', border: 'none', color: C.faint, fontFamily: FONT, fontSize: 13, textDecoration: 'underline', cursor: 'pointer' }}>塔を出る</button></div>
                    </div>
                )}

                {tab === 'tower' && run && conf && run.done && (
                    <div style={{ paddingTop: 30, textAlign: 'center' }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: C.violet }}>{conf.n}階 {conf.name}</div>
                        {run.failed ? (
                            <>
                                <h2 style={{ margin: '14px 0 0', fontSize: 26, fontWeight: 900 }}>{run.i}問目まで届きました</h2>
                                <p style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.9, color: C.sub }}>頂上は、1回まちがえると終わりです。何度でも登れます。</p>
                            </>
                        ) : (
                            <>
                                <div style={{ marginTop: 16 }}><RankBadge rank={rankOf(run.miss)} size={96} /></div>
                                <h2 style={{ margin: '14px 0 0', fontSize: 24, fontWeight: 900 }}>{run.qs.length - run.miss}問正解 / {Math.round(run.ms / 100) / 10}秒</h2>
                                <p style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.9, color: C.sub }}>{run.miss === 0 ? 'ノーミスです。次は、タイムを縮められるか試してみてください。' : run.miss <= 2 ? '次の階が開きました。ノーミスなら S ランクです。' : 'ランク B 以上で、次の階が開きます。もう一度どうぞ。'}</p>
                                <div style={{ ...panel, marginTop: 18, textAlign: 'left' }}>
                                    <div style={{ fontSize: 12, fontWeight: 800, color: C.sub }}>友だちに送る1行(送らなくても大丈夫です)</div>
                                    <div style={{ marginTop: 6, fontSize: 14.5, lineHeight: 1.7, fontWeight: 700 }}>{shareText(run)}</div>
                                    <button onClick={() => { navigator.clipboard?.writeText(shareText(run)).then(() => setCopied(true)).catch(() => setCopied(false)); }} style={{ ...btn(C.goldSoft, C.ink), marginTop: 10, padding: '9px 18px', fontSize: 14 }}>{copied ? 'コピーしました' : 'この1行をコピーする'}</button>
                                </div>
                            </>
                        )}
                        <div style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button onClick={() => start(conf.n)} style={btn(C.violet)}>もう一度登る</button>
                            <button onClick={() => setRun(null)} style={btn(C.white, C.violet)}>塔の入口へ</button>
                        </div>
                    </div>
                )}

                {tab === 'notes' && (
                    <div style={{ paddingTop: 22 }}>
                        <div style={{ fontSize: 12, letterSpacing: '0.3em', color: C.violet, fontWeight: 800 }}>WHY IT LOOKS LIKE THIS</div>
                        <h2 style={{ margin: '4px 0 0', fontSize: 26, fontWeight: 900 }}>こう作りました</h2>
                        <p style={{ margin: '8px 0 0', fontSize: 13.5, lineHeight: 1.8, color: C.sub }}>左が、{data.name}さんが話してくれたこと。右が、それをどう形にしたかです。</p>
                        {data.hearing.decisions.map((d, i) => (
                            <div key={i} style={{ ...panel, marginTop: 12 }}>
                                <div style={{ fontSize: 14, lineHeight: 1.8, color: C.sub }}>{d.from}</div>
                                <div style={{ margin: '8px 0', height: 1, background: C.line }} />
                                <div style={{ fontSize: 14.5, lineHeight: 1.85, fontWeight: 700 }}>{d.to}</div>
                            </div>
                        ))}
                        <div style={{ ...panel, marginTop: 16, background: C.violetSoft, borderColor: '#D6D6FA' }}>
                            <div style={{ fontSize: 15, fontWeight: 800 }}>ここが変、これが欲しい、があれば</div>
                            <div style={{ marginTop: 6, fontSize: 13.5, lineHeight: 1.8, color: C.sub }}>note のメッセージで一言もらえたら、その都度直します。遊びたい英語のゲームの名前を教えてもらえれば、そのゲームの画面の英語も足します。</div>
                            <a href={NOTE_URL} target="_blank" rel="noopener noreferrer" style={{ ...btn(C.violet), display: 'inline-block', marginTop: 10, padding: '9px 18px', fontSize: 14, textDecoration: 'none' }}>note のメッセージを開く</a>
                        </div>
                    </div>
                )}
            </div>

            {open && (
                <div onClick={() => setOpen(null)} style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(230,236,250,.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto' }}>
                    <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 400, background: C.white, borderRadius: 24, overflow: 'hidden', boxShadow: '0 24px 60px rgba(30,42,74,.28)' }}>
                        <div style={{ position: 'relative', aspectRatio: '4 / 5' }}><Pic src={`${base}/art/${open.id}.webp`} alt={open.ja} /></div>
                        <div style={{ padding: '16px 18px 18px' }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: C.violet }}>{open.kind}</div>
                            <div style={{ marginTop: 4, fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 700, lineHeight: 1.4 }}>{open.line}</div>
                            <div style={{ marginTop: 6, fontSize: 15, fontWeight: 700 }}>{open.ja}</div>
                            <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.8, color: C.sub }}>{open.when}</div>
                            <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                <button onClick={() => play(open.id)} style={{ ...btn(C.violet), padding: '10px 16px', fontSize: 14 }}>聞く</button>
                                <button onClick={() => play(open.id, 0.75)} style={{ ...btn(C.violetSoft, C.violet), padding: '10px 16px', fontSize: 14 }}>ゆっくり聞く</button>
                                <a href={ppUrl(open.phrase)} target="_blank" rel="noopener noreferrer" style={{ ...btn(C.white, C.ink), padding: '10px 16px', fontSize: 14, textDecoration: 'none', border: `1px solid ${C.line}` }}>映画の声で聞く</a>
                            </div>
                            <button onClick={() => update(s => ({ ...s, known: s.known.includes(open.id) ? s.known.filter(x => x !== open.id) : [...s.known, open.id] }))} style={{ ...btn(save.known.includes(open.id) ? C.gold : C.goldSoft, save.known.includes(open.id) ? '#fff' : C.ink), marginTop: 12, width: '100%' }}>{save.known.includes(open.id) ? '言えるようになりました' : '言えるようになったら、ここを押す'}</button>
                            <button onClick={() => setOpen(null)} style={{ marginTop: 10, width: '100%', background: 'none', border: 'none', color: C.faint, fontFamily: FONT, fontSize: 13, cursor: 'pointer' }}>閉じる</button>
                        </div>
                    </div>
                </div>
            )}

            <nav style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 30, background: 'rgba(255,255,255,.96)', borderTop: `1px solid ${C.line}`, display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: '100%', maxWidth: 560, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
                    {([['home', 'ホーム'], ['skills', 'スキル'], ['tower', '星見の塔'], ['notes', 'こう作った']] as [Tab, string][]).map(([t, label]) => (
                        <button key={t} onClick={() => setTab(t)} style={{ padding: '14px 0 16px', background: 'none', border: 'none', borderTop: `3px solid ${tab === t ? C.violet : 'transparent'}`, color: tab === t ? C.violet : C.sub, fontFamily: FONT, fontSize: 'clamp(11.5px, 3.5vw, 14px)', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}>{label}</button>
                    ))}
                </div>
            </nav>
        </div>
    );
}
