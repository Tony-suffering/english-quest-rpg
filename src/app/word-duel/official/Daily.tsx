'use client';

/**
 * 公式サイトの札引き。1日1枚、990枚のどれかが出る。5問当てると、その日はもう1枚。
 * - 記録はこの端末の中だけ(duel:official:v1)。ゲーム本体の進み具合(duel:progress:*)には触らない
 * - 札の一覧は /word-duel/official/pool から、この段が近づいたときに1回だけ取る
 * - 4択ではなく3択。まちがいの選択肢は、同じ点数帯・同じ品詞の言葉の意味から取る
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Row = [string, string, string, number, string, string, string, string];
type Card = { id: string; word: string; ja: string; band: number; pos: string; line: string; lineJa: string; style: string };
type Store = { day: string; left: number; bonus: boolean; got: string[] };

const KEY = 'duel:official:v1';
const BANDS = [500, 600, 700, 800, 900];
const WEIGHT: Record<number, number> = { 500: 40, 600: 27, 700: 18, 800: 10, 900: 5 };
const BAND_NAME: Record<number, string> = { 500: '500', 600: '600', 700: '700', 800: '800', 900: '900' };
const RIM: Record<number, string> = { 500: '#B98A4A', 600: '#C9CED6', 700: '#E3B94A', 800: '#7FD6E8', 900: '#F0A6FF' };
const QUIZ_N = 5;

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fresh = (): Store => ({ day: today(), left: 1, bonus: false, got: [] });
const load = (): Store => {
    try {
        const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Store | null;
        if (!s || !Array.isArray(s.got)) return fresh();
        return s.day === today() ? s : { ...s, day: today(), left: 1, bonus: false };
    } catch { return fresh(); }
};
const save = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できない端末でも、その場では遊べる */ } };
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const thumb = (id: string) => `/duel/art-s/card-${id}.webp`;
const big = (id: string) => `/duel/art/card-${id}.webp`;

type Q = { card: Card; choices: string[] };
function makeQuiz(pool: Card[]): Q[] {
    return shuffle(pool).slice(0, QUIZ_N).map(card => {
        const same = pool.filter(c => c.id !== card.id && c.band === card.band && c.pos === card.pos && c.ja !== card.ja);
        const wide = pool.filter(c => c.id !== card.id && c.band === card.band && c.ja !== card.ja);
        const wrong = shuffle(same.length >= 2 ? same : wide).slice(0, 2).map(c => c.ja);
        return { card, choices: shuffle([card.ja, ...wrong]) };
    });
}

export default function Daily() {
    const root = useRef<HTMLDivElement>(null);
    const [pool, setPool] = useState<Card[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [store, setStore] = useState<Store | null>(null);
    const [show, setShow] = useState<Card | null>(null);     // 台の上に出ている札
    const [flip, setFlip] = useState(0);                     // 引くたびに増える(めくる動きをやり直す)
    const [isNew, setIsNew] = useState(false);
    const [quiz, setQuiz] = useState<Q[] | null>(null);
    const [qi, setQi] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const [quizEnd, setQuizEnd] = useState<null | 'pass' | 'miss'>(null);
    const [tab, setTab] = useState(0);                       // 図鑑の点数帯(0 = 全部)
    const audio = useRef<HTMLAudioElement | null>(null);

    useEffect(() => { setStore(load()); }, []);

    // 段が近づいたら、札の一覧を取る
    const fetchPool = useCallback(() => {
        setFailed(false);
        fetch('/word-duel/official/pool')
            .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
            .then((j: { cards: Row[] }) => setPool(j.cards.map(([id, word, ja, band, pos, line, lineJa, style]) => ({ id, word, ja, band, pos, line, lineJa, style }))))
            .catch(() => setFailed(true));
    }, []);
    useEffect(() => {
        const el = root.current; if (!el) return;
        if (typeof IntersectionObserver === 'undefined') { fetchPool(); return; }
        const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fetchPool(); } }, { rootMargin: '900px 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, [fetchPool]);

    const byId = useMemo(() => new Map((pool || []).map(c => [c.id, c])), [pool]);
    const got = useMemo(() => (store?.got || []).map(id => byId.get(id)).filter(Boolean) as Card[], [store, byId]);
    const total = pool?.length || 990;

    const commit = (s: Store) => { setStore(s); save(s); };

    const draw = () => {
        if (!pool || !store || store.left <= 0) return;
        const have = new Set(store.got);
        const rest = pool.filter(c => !have.has(c.id));
        const from = rest.length ? rest : pool;
        // 点数帯をくじで決めてから、その帯の1枚。上の帯ほどめったに出ない
        const bands = BANDS.filter(b => from.some(c => c.band === b));
        let r = Math.random() * bands.reduce((n, b) => n + WEIGHT[b], 0);
        let band = bands[0];
        for (const b of bands) { r -= WEIGHT[b]; if (r <= 0) { band = b; break; } }
        const card = pick(from.filter(c => c.band === band));
        new Image().src = big(card.id);
        setIsNew(!have.has(card.id));
        setShow(card); setFlip(f => f + 1);
        commit({ ...store, left: store.left - 1, got: have.has(card.id) ? store.got : [...store.got, card.id] });
    };

    const speak = (id: string) => {
        try { audio.current?.pause(); const a = new Audio(`/duel/voice/${id}.mp3`); audio.current = a; void a.play().catch(() => { }); } catch { /* 音が出せない端末 */ }
    };

    const startQuiz = () => { if (!pool) return; setQuiz(makeQuiz(pool)); setQi(0); setPicked(null); setQuizEnd(null); };
    const answer = (ja: string) => {
        if (!quiz || picked) return;
        setPicked(ja);
        const ok = ja === quiz[qi].card.ja;
        window.setTimeout(() => {
            if (!ok) { setQuizEnd('miss'); return; }
            if (qi + 1 >= quiz.length) {
                setQuizEnd('pass');
                if (store && !store.bonus) commit({ ...store, bonus: true, left: store.left + 1 });
                return;
            }
            setQi(i => i + 1); setPicked(null);
        }, ok ? 620 : 1500);
    };

    const ready = !!pool && !!store;
    const left = store?.left ?? 0;
    const shown = tab === 0 ? got : got.filter(c => c.band === tab);
    const q = quiz && !quizEnd ? quiz[qi] : null;

    return (
        <div ref={root} className="wdo-daily">
            <div className="wdo-daily-grid">
                {/* ── 台 ── */}
                <div className="wdo-stage">
                    <div className="wdo-stage-top">
                        <span>きょう あと <b>{ready ? left : '–'}</b> 枚</span>
                        <span>図鑑 <b>{store?.got.length ?? 0}</b> / {total}</span>
                    </div>

                    <div className="wdo-slot">
                        {show ? (
                            <div key={flip} className="wdo-flip" style={{ ['--rim' as string]: RIM[show.band] }}>
                                <div className="wdo-face wdo-back" />
                                <div className="wdo-face wdo-front" style={{ backgroundImage: `url(${big(show.id)}), url(${thumb(show.id)})` }}>
                                    <span className="wdo-band">{BAND_NAME[show.band]}</span>
                                    <div className="wdo-front-foot">
                                        <div className="wdo-word">{show.word}</div>
                                        <div className="wdo-style">{show.style}</div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button type="button" className="wdo-deck" onClick={draw} disabled={!ready || left <= 0} aria-label="札を引く">
                                <span className="wdo-face wdo-back" style={{ transform: 'rotate(-5deg) translate(-6px, 4px)' }} />
                                <span className="wdo-face wdo-back" style={{ transform: 'rotate(3deg) translate(5px, 2px)' }} />
                                <span className="wdo-face wdo-back" />
                            </button>
                        )}
                    </div>

                    {show ? (
                        <div key={`t${flip}`} className="wdo-told">
                            {isNew && <div className="wdo-new">図鑑に入った</div>}
                            <div className="wdo-ja">{show.ja}</div>
                            <p className="wdo-line">{show.line}</p>
                            <p className="wdo-line-ja">{show.lineJa}</p>
                            <div className="wdo-told-btns">
                                <button type="button" className="wdo-ghost" onClick={() => speak(show.id)}>声を聞く</button>
                                <a className="wdo-ghost" href={`/word-duel/card/${show.id}`}>この札のページ</a>
                                {left > 0 && <button type="button" className="wdo-gold" onClick={draw}>もう1枚引く</button>}
                            </div>
                        </div>
                    ) : (
                        <div className="wdo-told">
                            {failed ? (
                                <><p className="wdo-note">札を取りに行けなかった。</p><button type="button" className="wdo-gold" onClick={fetchPool}>もう一度</button></>
                            ) : !ready ? (
                                <p className="wdo-note">札を切っている。</p>
                            ) : left > 0 ? (
                                <><button type="button" className="wdo-gold wdo-gold-lg" onClick={draw}>札を引く</button><p className="wdo-note">990枚のどれかが出る。上の点数帯ほど、めったに出ない。</p></>
                            ) : (
                                <p className="wdo-note">きょうの分は引いた。{store?.bonus ? 'つづきは、あした。' : '下の5問を全部当てると、もう1枚。'}</p>
                            )}
                        </div>
                    )}
                </div>

                {/* ── 5問 ── */}
                <div className="wdo-quiz">
                    <div className="wdo-quiz-head">
                        <span className="wdo-quiz-title">5問つづけて当てたら、もう1枚</span>
                        {quiz && !quizEnd && <span className="wdo-quiz-n">{qi + 1} / {QUIZ_N}</span>}
                    </div>
                    {!quiz && (
                        <div className="wdo-quiz-idle">
                            <div className="wdo-fan" aria-hidden>{[0, 1, 2, 3, 4].map(k => <span key={k} className="wdo-fan-card wdo-back" style={{ transform: `rotate(${(k - 2) * 7}deg) translateY(${Math.abs(k - 2) * 7}px)` }} />)}</div>
                            <p>札の言葉を見て、意味を3つから選ぶ。1つでも外したら、最初から。</p>
                            <button type="button" className="wdo-gold" onClick={startQuiz} disabled={!ready}>{store?.bonus ? '腕だめしだけする' : 'はじめる'}</button>
                            {store?.bonus && <p className="wdo-note">きょうのおまけは、もう受け取った。</p>}
                        </div>
                    )}
                    {q && (
                        <div key={q.card.id} className="wdo-q">
                            <div className="wdo-q-art" style={{ backgroundImage: `url(${thumb(q.card.id)})` }} />
                            <div className="wdo-q-body">
                                <div className="wdo-q-word">{q.card.word}</div>
                                <div className="wdo-q-choices">
                                    {q.choices.map(ja => {
                                        const right = ja === q.card.ja;
                                        const state = !picked ? '' : right ? ' ok' : ja === picked ? ' ng' : ' dim';
                                        return <button key={ja} type="button" className={`wdo-choice${state}`} onClick={() => answer(ja)} disabled={!!picked}>{ja}</button>;
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                    {quizEnd && quiz && (
                        <div className="wdo-quiz-idle">
                            <div className="wdo-fan" aria-hidden>
                                {(quizEnd === 'pass' ? quiz : [quiz[qi]]).map((x, k, a) => <span key={x.card.id} className="wdo-fan-card" style={{ backgroundImage: `url(${thumb(x.card.id)})`, transform: `rotate(${(k - (a.length - 1) / 2) * 7}deg) translateY(${Math.abs(k - (a.length - 1) / 2) * 7}px)` }} />)}
                            </div>
                            {quizEnd === 'pass'
                                ? <p className="wdo-quiz-big">5問、全部当てた。</p>
                                : <p><span className="wdo-quiz-big">{quiz[qi].card.word}</span><br />は「{quiz[qi].card.ja}」。{qi > 0 ? `${qi}問つづけて当たっていた。` : ''}</p>}
                            <div className="wdo-told-btns">
                                {quizEnd === 'pass' && left > 0 && <button type="button" className="wdo-gold" onClick={() => { setQuiz(null); setQuizEnd(null); draw(); }}>もう1枚引く</button>}
                                <button type="button" className="wdo-ghost" onClick={startQuiz}>{quizEnd === 'pass' ? 'もう5問' : 'もう一度'}</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── 図鑑 ── */}
            <div className="wdo-zukan">
                <div className="wdo-zukan-head">
                    <span className="wdo-zukan-title">ここで引いた札</span>
                    <div className="wdo-tabs" role="tablist">
                        {[0, ...BANDS].map(b => {
                            const n = b === 0 ? got.length : got.filter(c => c.band === b).length;
                            return <button key={b} type="button" role="tab" aria-selected={tab === b} className={tab === b ? 'on' : ''} onClick={() => setTab(b)}>{b === 0 ? 'すべて' : BAND_NAME[b]}<i>{n}</i></button>;
                        })}
                    </div>
                </div>
                {shown.length ? (
                    <div className="wdo-zukan-grid">
                        {[...shown].reverse().map(c => (
                            <button key={c.id} type="button" className="wdo-mini" style={{ backgroundImage: `url(${thumb(c.id)})`, ['--rim' as string]: RIM[c.band] }} onClick={() => { setShow(c); setIsNew(false); setFlip(f => f + 1); root.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
                                <span>{c.word}</span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p className="wdo-note wdo-zukan-empty">{got.length ? 'この点数帯の札は、まだ無い。' : 'まだ1枚も無い。引いた札は、この端末に残る。'}</p>
                )}
            </div>
        </div>
    );
}
