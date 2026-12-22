'use client';
/**
 * 単語帳(2026-12-09 本人「みんな単語帳は好き…単語帳の要素を入れたほうがいいのかな？」→「作り始めて」
 *   →「ふつうにちゃんと使える単語帳にしてよ？一番つかいやすいやつとかをネットとかで参考にして」)
 *
 * 参考にした形(ネットの紹介記事と各アプリの説明から):
 *   - mikan: 札を 右=知ってる / 左=知らない に振り分ける。4択テストは1語3秒。間違えた語だけを繰り返す
 *   - 金のフレーズ(アプリ): 暗記 → 確認 の段階。音声。範囲を区切って進める
 *   - 紙の単語帳: 番号順、No.1〜20 のような区切り、赤シートで意味を隠した一覧
 *
 * 1冊 = 990語、5章(500〜900点、各198語)。章は20語ずつの区切り(No.001〜020 …)。
 *   区切りごとに: めくる(全部 / 知らないだけ) ・ 4択テスト ・ 一覧(赤シート)
 *   知らない語は戦いで「もう一度」として出る(Quest 側が progress の last=0 を見る)
 *   めくった1枚で相棒の経験 +4、テストで当てた1語 +6、章を1周すると +150。経験は とじる ときにまとめて渡す
 * 本の状態は BOOK_KEY。ことばLv(覚えた語)は戦いで当てた語だけを数えるので、ここでは増えない
 */
import { BACK } from '@/app/word-duel/backBtn';
import { useEffect, useMemo, useRef, useState } from 'react';
import ForecastCard from './ForecastCard';

export type BookWord = { i: string; w: string; j: string; b: number; p?: string; l?: string; lj?: string };
export type BookState = { m: Record<string, 0 | 1>; lap: Record<string, number>; done: Record<string, string[]>; s: Record<string, number>; t: Record<string, number> };
/** 復習の間隔(忘却曲線)。段階 0=知らない(すぐ)、1=1日後、2=3日後、3=7日後、4=14日後、5=30日後。知ってる で1段上がり、知らない で0に戻る */
export const GAP_DAYS = [0, 1, 3, 7, 14, 30];
const DAY = 864e5;
export const isDue = (b: BookState, id: string, now = Date.now()) => {
    if (b.m[id] === 0) return now - (b.t[id] ?? 0) >= 6e5;
    const t = b.t[id]; if (t === undefined || b.m[id] === undefined) return false;
    return now - t >= GAP_DAYS[Math.min(5, b.s[id] ?? 1)] * DAY - 3 * 36e5;   // 3時間の余裕(朝やって翌朝やれるように)
};
export const dueIds = (b: BookState, now = Date.now()) => Object.keys(b.m).filter(id => isDue(b, id, now));
export const BOOK_KEY = 'duel:book:v1';
export const BOOK_XP = 4, TEST_XP = 6, LAP_XP = 150, RUN = 20;
const VOICE_KEY = 'duel:book:voice';
const TEST_SEC = 3;   // mikan と同じ1語3秒
export const readBook = (): BookState => {
    try { const o = JSON.parse(localStorage.getItem(BOOK_KEY) || 'null'); if (o && o.m) return { m: o.m || {}, lap: o.lap || {}, done: o.done || {}, s: o.s || {}, t: o.t || {} }; } catch { /* 読めなければ空 */ }
    return { m: {}, lap: {}, done: {}, s: {}, t: {} };
};
const writeBook = (b: BookState) => { try { localStorage.setItem(BOOK_KEY, JSON.stringify(b)); } catch { /* 保存できなくても続く */ } };
/** 1語の結果を本へ書く(知ってる=1 / 知らない=0)。章を1周したら新しい周の数を返す。単語帳の めくる と、言の葉スロットの両方が使う */
export const markBook = (words: BookWord[], id: string, v: 0 | 1, band0: number): { b: BookState; lap: number | null } => {
    const b = readBook();
    const was = b.m[id], st = b.s[id] ?? 0, promote = was === undefined || was === 0 || isDue(b, id);
    b.m[id] = v;
    b.s[id] = v ? (was === undefined ? 1 : promote ? Math.min(5, st + 1) : st) : 0;
    if (!v || promote) b.t[id] = Date.now();
    const wb = words.find(w => w.i === id)?.b ?? band0, n = words.filter(w => w.b === wb).length;
    const d = new Set(b.done[wb] || []); d.add(id); b.done[wb] = [...d];
    let lap: number | null = null;
    if (b.done[wb].length >= n) { b.lap[wb] = (b.lap[wb] || 0) + 1; b.done[wb] = []; lap = b.lap[wb]; }
    writeBook(b);
    return { b, lap };
};
/** 言の葉スロットで めくる順: 今日の復習 → この章でまだ終えていない語(本の番号順) → 残り */
export const slotOrder = (words: BookWord[], band: number, max = 120): string[] => {
    const b = readBook(), due = dueIds(b);
    const ch = words.filter(w => w.b === band), done = new Set(b.done[band] || []);
    const out: string[] = [], seen = new Set<string>();
    const add = (id: string) => { if (!seen.has(id)) { seen.add(id); out.push(id); } };
    due.forEach(add);
    ch.filter(w => !done.has(w.i) && b.m[w.i] !== 1).forEach(w => add(w.i));
    ch.forEach(w => add(w.i));
    return out.slice(0, max);
};
export type BookResult = { xp: number; known: string[]; unknown: string[]; lap: number | null; band: number };

const GOLD = '#F6C85F';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const BANDS = [500, 600, 700, 800, 900];
const sh = <T,>(a: T[]) => a.map(x => ({ x, r: Math.random() })).sort((u, v) => u.r - v.r).map(u => u.x);
const art = (id: string) => `/duel/art-s/card-${id}.webp`;
const pad = (n: number) => String(n).padStart(3, '0');
// 例文の中の見出し語(活用形も)に印
const mark = (line: string, w: string) => {
    const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return line.split(new RegExp('(' + esc + '\\w*)', 'i')).map((p, k) => k % 2 ? <b key={k} style={{ color: '#9A1B1B', textDecoration: 'underline', textUnderlineOffset: 3 }}>{p}</b> : <span key={k}>{p}</span>);
};

type Screen = 'menu' | 'flash' | 'test' | 'list' | 'end';
type Q = { x: BookWord; opts: string[] };

export default function WordBook({ words, band: band0, say, sfx, onDone, onClose, buddy }: {
    words: BookWord[]; band: number; buddy?: { img: string; name: string };
    say: (id: string) => void; sfx: (n: string) => void;
    onDone: (r: BookResult) => void; onClose: () => void;
}) {
    const [band, setBand] = useState(BANDS.includes(band0) ? band0 : 500);
    const [bk, setBk] = useState<BookState>(() => readBook());
    const chapter = useMemo(() => words.filter(x => x.b === band), [words, band]);   // words.json の順 = 本の番号順
    const secs = useMemo(() => { const out: BookWord[][] = []; for (let k = 0; k < chapter.length; k += RUN) out.push(chapter.slice(k, k + RUN)); return out; }, [chapter]);
    const [sec, setSec] = useState(0);
    useEffect(() => { const b = readBook(); const k = secs.findIndex(s => s.some(x => b.m[x.i] !== 1)); setSec(k < 0 ? 0 : k); }, [secs]);
    const [voice, setVoice] = useState(() => { try { return localStorage.getItem(VOICE_KEY) !== '0'; } catch { return true; } });
    const speak = (id: string) => { if (voice) say(id); };

    // この本を開いている間の積み上げ(とじる ときに相棒へ)
    const gained = useRef(0), touched = useRef<Set<string>>(new Set()), lapHit = useRef<number | null>(null);

    const [screen, setScreen] = useState<Screen>('menu');
    const [deck, setDeck] = useState<BookWord[]>([]);
    const [i, setI] = useState(0);
    const runKnown = useRef<string[]>([]), runUnknown = useRef<string[]>([]);
    const [runMode, setRunMode] = useState<'flash' | 'test'>('flash');
    const auto = useRef<number | null>(null);
    const stopAuto = () => { if (auto.current) { window.clearTimeout(auto.current); auto.current = null; } };

    // 1語の結果を本へ。周回の判定もここ
    const byId = useMemo(() => new Map(words.map(w => [w.i, w])), [words]);
    const put = (id: string, v: 0 | 1, xp: number) => {
        const { b, lap } = markBook(words, id, v, byId.get(id)?.b ?? band);
        if (lap) { lapHit.current = lap; gained.current += LAP_XP; }
        setBk(b);
        gained.current += xp; touched.current.add(id);
    };
    const closeRef = useRef<() => void>(() => {});
    useEffect(() => { const h = () => closeRef.current(); window.addEventListener('pagehide', h); return () => window.removeEventListener('pagehide', h); }, []);
    const close = () => {
        stopAuto();
        if (gained.current <= 0) { onClose(); return; }
        const b = readBook(), ids = [...touched.current];
        onDone({ xp: gained.current, known: ids.filter(id => b.m[id] === 1), unknown: ids.filter(id => b.m[id] === 0), lap: lapHit.current, band });
        gained.current = 0;
    };
    closeRef.current = close;

    // ---- めくる ----
    const [face, setFace] = useState<'front' | 'known' | 'unknown'>('front');
    const hist = useRef<{ k: number; id: string; prev: 0 | 1 | undefined; ps?: number; pt?: number }[]>([]);
    const [drag, setDrag] = useState(0);
    const sx0 = useRef<number | null>(null);
    const x = deck[i];
    const [review, setReview] = useState(false);
    const knownAt = useRef(0);   // いまの回が 今日の復習 か
    const startFlash = (list: BookWord[], rv = false) => {
        if (!list.length) return;
        setReview(rv);
        stopAuto();
        runKnown.current = []; runUnknown.current = []; hist.current = [];
        setRunMode('flash'); setDeck(list); setI(0); setFace('front'); setDrag(0); setScreen('flash'); speak(list[0].i);
    };
    const step = (k: number) => {
        setFace('front'); setDrag(0);
        if (k >= deck.length) { sfx('win'); setScreen('end'); return; }
        setI(k); speak(deck[k].i);
    };
    const pick = (v: 0 | 1) => {
        if (!x || face !== 'front') return;
        { const b0 = readBook(); hist.current.push({ k: i, id: x.i, prev: b0.m[x.i], ps: b0.s[x.i], pt: b0.t[x.i] }); }
        put(x.i, v, BOOK_XP);
        if (v) { runKnown.current.push(x.i); knownAt.current = Date.now(); setFace('known'); sfx('strike'); auto.current = window.setTimeout(() => { auto.current = null; step(i + 1); }, 1400); }
        else { runUnknown.current.push(x.i); setFace('unknown'); sfx('select'); }
    };
    // 知ってる と押したが、意味を見てちがった
    const oops = () => {
        if (!x || Date.now() - knownAt.current < 350) return;
        stopAuto();
        runKnown.current = runKnown.current.filter(id => id !== x.i); runUnknown.current.push(x.i);
        const b = readBook(); b.m[x.i] = 0; b.s[x.i] = 0; writeBook(b); setBk(b);
        setFace('unknown');
    };
    // 1枚もどる(本の印も元に戻す。経験は戻さない)
    const back = () => {
        const h = hist.current.pop(); if (!h) return;
        stopAuto(); gained.current = Math.max(0, gained.current - BOOK_XP);
        const b = readBook(); if (h.prev === undefined) delete b.m[h.id]; else b.m[h.id] = h.prev; if (h.ps === undefined) delete b.s[h.id]; else b.s[h.id] = h.ps; if (h.pt === undefined) delete b.t[h.id]; else b.t[h.id] = h.pt; writeBook(b); setBk(b);
        runKnown.current = runKnown.current.filter(id => id !== h.id); runUnknown.current = runUnknown.current.filter(id => id !== h.id);
        setI(h.k); setFace('front'); setDrag(0);
    };
    // スワイプ(右=知ってる、左=知らない)。動かさずに離したら声
    const onDown = (e: React.PointerEvent) => { if (face !== 'front') return; sx0.current = e.clientX; };
    const onMove = (e: React.PointerEvent) => { if (sx0.current === null) return; setDrag(e.clientX - sx0.current); };
    const onUp = () => { if (sx0.current === null) return; sx0.current = null; if (drag > 70) pick(1); else if (drag < -70) pick(0); else { if (Math.abs(drag) < 6 && x) say(x.i); setDrag(0); } };

    // ---- 4択テスト ----
    const [qs, setQs] = useState<Q[]>([]);
    const [ans, setAns] = useState<string | null>(null);
    const [left, setLeft] = useState(TEST_SEC);
    const startTest = (list: BookWord[]) => {
        if (!list.length) return;
        setReview(false);
        stopAuto();
        const pool = chapter.length >= 4 ? chapter : words;
        const mk = (w: BookWord): Q => {
            const same = sh(pool.filter(o => o.i !== w.i && o.j !== w.j && o.p === w.p));
            const rest = sh(pool.filter(o => o.i !== w.i && o.j !== w.j && o.p !== w.p));
            const opts: string[] = [];
            for (const o of [...same, ...rest]) { if (!opts.includes(o.j)) opts.push(o.j); if (opts.length >= 3) break; }
            return { x: w, opts: sh([w.j, ...opts]) };
        };
        const qq = sh(list).map(mk);
        runKnown.current = []; runUnknown.current = [];
        setRunMode('test'); setQs(qq); setI(0); setAns(null); setLeft(TEST_SEC); setScreen('test'); speak(qq[0].x.i);
    };
    const q = qs[i];
    const nextQ = () => {
        stopAuto();
        if (i + 1 >= qs.length) { sfx('win'); setScreen('end'); return; }
        setI(i + 1); setAns(null); setLeft(TEST_SEC); speak(qs[i + 1].x.i);
    };
    const answer = (o: string | null) => {
        if (!q || ans !== null) return;
        const ok = o === q.x.j;
        setAns(o ?? '');
        put(q.x.i, ok ? 1 : 0, ok ? TEST_XP : 0);
        if (ok) { runKnown.current.push(q.x.i); sfx('strike'); auto.current = window.setTimeout(() => { auto.current = null; nextQ(); }, 650); }
        else { runUnknown.current.push(q.x.i); sfx('hit'); }
    };
    useEffect(() => {
        if (screen !== 'test' || ans !== null) return;
        if (left <= 0) { answer(null); return; }
        const t = window.setTimeout(() => setLeft(v => +(v - .1).toFixed(1)), 100);
        return () => window.clearTimeout(t);
    }, [screen, ans, left]);   // eslint-disable-line react-hooks/exhaustive-deps

    // ---- 一覧(赤シート) ----
    const [sheet, setSheet] = useState(true);
    const [peek, setPeek] = useState<Set<string>>(new Set());

    // キーボード: → 知ってる / ← 知らない / Space 次へ / Backspace もどる / 1-4 で答える
    useEffect(() => {
        const h = (e: KeyboardEvent) => {
            if (screen === 'flash') {
                if (e.key === 'ArrowRight') pick(1); else if (e.key === 'ArrowLeft') pick(0);
                else if ((e.key === ' ' || e.key === 'Enter') && face === 'unknown') { e.preventDefault(); step(i + 1); }
                else if (e.key === 'Backspace') back();
            } else if (screen === 'test') {
                if (q && ans === null && /^[1-4]$/.test(e.key)) answer(q.opts[+e.key - 1]);
                else if ((e.key === ' ' || e.key === 'Enter') && ans !== null) { e.preventDefault(); nextQ(); }
            }
        };
        window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
    });
    useEffect(() => () => { if (auto.current) window.clearTimeout(auto.current); }, []);

    // ---- 表示 ----
    const cur = secs[sec] || [];
    const unk = cur.filter(w => bk.m[w.i] === 0);
    const lapNow = (bk.lap[band] || 0) + 1;
    const doneN = (bk.done[band] || []).length;
    const knownAll = chapter.filter(w => bk.m[w.i] === 1).length;
    const wrap: React.CSSProperties = { position: 'fixed', inset: 0, zIndex: 900, background: 'radial-gradient(120% 80% at 50% 30%, #2A2013 0%, #120E08 60%, #070503 100%)', color: '#FFF8E2', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 14px 14px', boxSizing: 'border-box', overflowY: 'auto' };
    const btn = (c: string, bg: string, fg = '#FFF8E2'): React.CSSProperties => ({ minHeight: 52, borderRadius: 14, border: `2px solid ${c}`, background: bg, color: fg, fontFamily: serif, fontWeight: 900, fontSize: 16.5, letterSpacing: 2, cursor: 'pointer', boxShadow: '0 6px 16px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.15)' });
    const ghost: React.CSSProperties = { border: '1px solid rgba(255,246,200,.35)', background: 'rgba(11,9,7,.6)', color: '#FFF8E2', borderRadius: 99, padding: '5px 13px', fontFamily: 'inherit', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' };
    const W = { width: '100%', maxWidth: 440 } as const;
    const toMenu = () => { stopAuto(); setScreen('menu'); setPeek(new Set()); };

    return (
        <div data-book data-book-screen={screen} style={wrap}>
            {/* 頭 */}
            <div style={{ ...W, display: 'flex', alignItems: 'center', gap: 8 }}>
                {screen === 'menu'
                    ? <button data-book-close onClick={close} style={BACK}>とじる</button>
                    : <button data-book-menu onClick={toMenu} style={BACK}>目次</button>}
                <div style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: 9.5, letterSpacing: 2, whiteSpace: 'nowrap', color: '#C9BB94' }}>WORD BOOK ・ TOEIC {band}</div>
                    <div style={{ fontFamily: serif, fontSize: 15, fontWeight: 900, letterSpacing: 2, color: GOLD }}>{screen === 'menu' ? `${band}章 ・ 第${lapNow}周` : review ? '今日の復習' : `No.${pad(sec * RUN + 1)}〜${pad(sec * RUN + cur.length)}`}</div>
                </div>
                <button data-book-voice onClick={() => { const v = !voice; setVoice(v); try { localStorage.setItem(VOICE_KEY, v ? '1' : '0'); } catch { /* 保存できなくても切りかわる */ } }} style={{ ...ghost, minHeight: 48, borderRadius: 14, padding: '0 12px', fontSize: 13, color: voice ? GOLD : '#9C9072' }}>声 {voice ? 'あり' : 'なし'}</button>
            </div>

            {/* 目次: 章 → 区切り → やり方 */}
            {screen === 'menu' && (
                <div data-book-toc style={{ ...W, display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                    <ForecastCard words={words} onStudy={list => startFlash(list)} />
                    {(() => {
                        const due = dueIds(bk).map(id => byId.get(id)).filter((w): w is BookWord => !!w);
                        // 知らない語を先に、そのあと間隔が来た語。1回20語まで
                        const deckR = [...due.filter(w => bk.m[w.i] === 0), ...sh(due.filter(w => bk.m[w.i] === 1))].slice(0, RUN);
                        const seen = Object.keys(bk.m).length;
                        return <button data-book-review disabled={!due.length} onClick={() => startFlash(deckR, true)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 14, cursor: due.length ? 'pointer' : 'default', textAlign: 'left', fontFamily: 'inherit', color: due.length ? '#2A1F08' : '#C9BB94', border: `2px solid ${due.length ? GOLD : 'rgba(255,246,200,.2)'}`, background: due.length ? 'linear-gradient(135deg, #F6C85F, #B8941E)' : 'rgba(11,9,7,.6)', boxShadow: due.length ? '0 6px 18px rgba(0,0,0,.45)' : 'none' }}>
                            <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 2, flex: 'none' }}>今日の復習</span>
                            <span style={{ flex: 1, fontSize: 11.5, lineHeight: 1.5, fontWeight: 700 }}>{due.length ? `${due.length}語 ・ 忘れかけた頃に出す(1日・3日・7日・14日・30日)` : seen ? '今日の分は終わり。次は明日' : 'めくった語が、ここに忘れかけた頃に戻ってくる'}</span>
                            {due.length > 0 && <span style={{ flex: 'none', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 22 }}>{Math.min(RUN, due.length)}</span>}
                        </button>;
                    })()}
                    <div style={{ display: 'flex', gap: 4 }}>
                        {BANDS.map(b => <button key={b} data-book-band={b} onClick={() => setBand(b)} style={{ flex: 1, minHeight: 46, padding: 0, borderRadius: 12, border: `1px solid ${b === band ? GOLD : 'rgba(255,246,200,.22)'}`, background: b === band ? 'rgba(120,90,20,.75)' : 'rgba(11,9,7,.6)', color: '#FFF8E2', fontFamily: serif, fontWeight: 900, fontSize: 16, cursor: 'pointer' }}>{b}</button>)}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#E8D9A8' }}>
                        <span>知ってる {knownAll} / {chapter.length}語</span>
                        <span>第{lapNow}周 {doneN}/{chapter.length}{(bk.lap[band] || 0) > 0 ? ` ・ ${bk.lap[band]}周 済` : ''}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
                        {secs.map((s, k) => {
                            const kn = s.filter(w => bk.m[w.i] === 1).length, ng = s.filter(w => bk.m[w.i] === 0).length, all = kn === s.length;
                            return <button key={k} data-book-sec={k} onClick={() => setSec(k)} style={{ padding: '7px 9px 8px', borderRadius: 11, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: '#FFF8E2', border: `${k === sec ? 2 : 1}px solid ${k === sec ? GOLD : all ? 'rgba(74,222,128,.55)' : 'rgba(255,246,200,.18)'}`, background: k === sec ? 'rgba(120,90,20,.55)' : 'rgba(11,9,7,.6)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 4 }}>
                                    <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 13, whiteSpace: 'nowrap' }}>No.{pad(k * RUN + 1)}〜{pad(k * RUN + s.length)}</span>
                                    <span style={{ fontSize: 10.5, fontWeight: 900, whiteSpace: 'nowrap', color: all ? '#4ADE80' : ng ? '#F87171' : '#9C9072' }}>{all ? '済' : ng ? `知らない${ng}` : kn ? `${kn}/${s.length}` : 'まだ'}</span>
                                </div>
                                <div style={{ display: 'flex', height: 4, borderRadius: 99, overflow: 'hidden', background: 'rgba(255,255,255,.09)', marginTop: 5 }}>
                                    <span style={{ width: `${(kn / s.length) * 100}%`, background: '#4ADE80' }} />
                                    <span style={{ width: `${(ng / s.length) * 100}%`, background: '#F87171' }} />
                                </div>
                            </button>;
                        })}
                    </div>
                    {/* 選んだ区切りでやること */}
                    <div style={{ padding: '12px 12px 13px', borderRadius: 14, border: `1px solid ${GOLD}`, background: 'rgba(11,9,7,.75)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                            {cur.slice(0, 5).map(w => <div key={w.i} style={{ flex: 1, minWidth: 0, aspectRatio: '2 / 3', borderRadius: 6, overflow: 'hidden', border: `1px solid ${bk.m[w.i] === 1 ? '#4ADE80' : bk.m[w.i] === 0 ? '#F87171' : 'rgba(255,246,200,.2)'}` }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={art(w.i)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            </div>)}
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button data-book-go="flash" onClick={() => startFlash(cur)} style={{ ...btn(GOLD, 'linear-gradient(180deg, #F6C85F, #B8941E)', '#2A1F08'), flex: 2 }}>めくる {cur.length}語</button>
                            <button data-book-go="unknown" disabled={!unk.length} onClick={() => startFlash(unk)} style={{ ...btn('#DC2626', 'linear-gradient(180deg, #7F1D1D, #450A0A)'), flex: 1.4, fontSize: 14, letterSpacing: 0, opacity: unk.length ? 1 : .35, cursor: unk.length ? 'pointer' : 'default' }}>知らないだけ {unk.length}</button>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button data-book-go="test" onClick={() => startTest(cur)} style={{ ...btn('#60A5FA', 'linear-gradient(180deg, #1E3A8A, #0F1E4A)'), flex: 1, fontSize: 14.5, letterSpacing: 1 }}>4択テスト</button>
                            <button data-book-go="list" onClick={() => { setScreen('list'); setPeek(new Set()); }} style={{ ...btn('rgba(255,246,200,.4)', 'rgba(11,9,7,.7)'), flex: 1, fontSize: 14.5, letterSpacing: 1 }}>一覧 赤シート</button>
                        </div>
                        <div style={{ fontSize: 11, lineHeight: 1.6, color: '#9C9072', textAlign: 'center' }}>札は 右へ払う=知ってる ・ 左へ払う=知らない ・ テストは1語{TEST_SEC}秒</div>
                    </div>
                    {gained.current > 0 && <div style={{ textAlign: 'center', fontSize: 12.5, color: '#E8D9A8' }}>{buddy ? `${buddy.name}に` : '相棒に'}わたす経験 +{gained.current} ・ とじると受け取る</div>}
                </div>
            )}

            {/* めくる */}
            {screen === 'flash' && x && (
                <div style={{ ...W, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 3, justifyContent: 'center' }}>{deck.map((d, k) => <span key={d.i} style={{ width: Math.max(4, Math.min(12, 300 / deck.length)), height: 4, borderRadius: 2, background: k < i ? (runUnknown.current.includes(d.i) ? '#F87171' : '#4ADE80') : k === i ? GOLD : 'rgba(255,255,255,.14)' }} />)}</div>
                    <div key={x.i + face} data-book-card={face} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { sx0.current = null; setDrag(0); }}
                        style={{ position: 'relative', borderRadius: 18, padding: 6, touchAction: 'pan-y', userSelect: 'none', cursor: face === 'front' ? 'grab' : 'default', transform: drag ? `translateX(${drag}px) rotate(${drag / 18}deg)` : undefined, transition: sx0.current === null ? 'transform .2s' : 'none', background: 'linear-gradient(145deg, #F8E3A1, #B8941E 45%, #7A5C12 70%, #E9C873)', boxShadow: `0 18px 40px rgba(0,0,0,.65)${face === 'known' || drag > 40 ? ', 0 0 26px rgba(74,222,128,.6)' : face === 'unknown' || drag < -40 ? ', 0 0 26px rgba(248,113,113,.55)' : ''}`, animation: face === 'front' ? 'bk-in .25s cubic-bezier(.2,1.3,.4,1) both' : 'bk-flip .34s cubic-bezier(.3,1.2,.5,1) both' }}>
                        <div style={{ borderRadius: 13, overflow: 'hidden', background: '#F6EBCF' }}>
                            <div style={{ position: 'relative', height: face === 'unknown' ? 'min(25vh, 190px)' : 'min(38vh, 310px)', transition: 'height .3s', overflow: 'hidden', background: '#2A2013' }}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={art(x.i)} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block', pointerEvents: 'none' }} />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(10,7,3,.92) 100%)' }} />
                                <div style={{ position: 'absolute', top: 8, left: 10, fontFamily: serif, fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#FFF6C8', textShadow: '0 1px 3px #000' }}>{review ? `${x.b} ・ ` : ''}No.{pad(words.filter(w => w.b === x.b).indexOf(x) + 1)}</div>
                                {drag > 25 && <div style={{ position: 'absolute', top: 10, right: 12, padding: '3px 10px', border: '3px solid #16A34A', borderRadius: 8, color: '#16A34A', background: 'rgba(240,253,244,.9)', fontFamily: serif, fontWeight: 900, opacity: Math.min(1, drag / 70) }}>知ってる</div>}
                                {drag < -25 && <div style={{ position: 'absolute', top: 10, left: 12, padding: '3px 10px', border: '3px solid #B91C1C', borderRadius: 8, color: '#B91C1C', background: 'rgba(254,242,242,.92)', fontFamily: serif, fontWeight: 900, opacity: Math.min(1, -drag / 70) }}>知らない</div>}
                                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center' }}>
                                    <span style={{ display: 'block', fontFamily: serif, fontWeight: 900, fontSize: x.w.length > 14 ? 30 : x.w.length > 9 ? 36 : 42, lineHeight: 1.05, color: '#FFFDF2', textShadow: '0 2px 12px rgba(0,0,0,.95), 0 0 2px #000' }}>{x.w}</span>
                                    {x.p && <span style={{ display: 'inline-block', marginTop: 4, padding: '1px 8px', borderRadius: 99, border: '1px solid rgba(255,246,200,.5)', fontSize: 10.5, color: '#FFF6C8' }}>{x.p}</span>}
                                </div>
                            </div>
                            <div style={{ padding: '11px 14px 13px', color: '#2A1F08', background: 'linear-gradient(180deg, #F8EFD6, #EEDFB6)', minHeight: 58 }}>
                                {face === 'front' && <div style={{ textAlign: 'center', fontSize: 12, color: '#7A6A45', lineHeight: 1.65 }}>意味を思い浮かべてから 右か左へ<br /><span style={{ fontSize: 11 }}>札を押すと 声</span></div>}
                                {face !== 'front' && <>
                                    <div style={{ textAlign: 'center', fontFamily: serif, fontSize: 21, fontWeight: 900, color: face === 'known' ? '#15803D' : '#9A1B1B', lineHeight: 1.3 }}>{x.j}</div>
                                    {face === 'unknown' && x.l && <div style={{ marginTop: 9, paddingTop: 8, borderTop: '1px dashed rgba(122,92,18,.45)' }}>
                                        <div style={{ fontFamily: serif, fontSize: 14.5, lineHeight: 1.5 }}>{mark(x.l, x.w)}</div>
                                        {x.lj && <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.55, color: '#6B5B38' }}>{x.lj}</div>}
                                    </div>}
                                </>}
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {buddy && <img key={'b' + i} src={buddy.img} alt="" width={30} height={30} style={{ width: 30, height: 30, objectFit: 'contain', animation: i > 0 && face === 'front' ? 'bk-hop .4s both' : undefined }} />}
                        <span style={{ fontSize: 11.5, color: '#C9BB94' }}>{i + 1} / {deck.length} ・ わたす経験 +{gained.current}</span>
                    </div>
                    {face === 'front' && <div style={{ display: 'flex', gap: 10 }}>
                        <button data-book-no onClick={() => pick(0)} style={{ ...btn('#DC2626', 'linear-gradient(180deg, #7F1D1D, #450A0A)'), flex: 1 }}>知らない</button>
                        <button data-book-yes onClick={() => pick(1)} style={{ ...btn('#22C55E', 'linear-gradient(180deg, #166534, #052E16)'), flex: 1 }}>知ってる</button>
                    </div>}
                    {face === 'known' && <button data-book-oops onClick={oops} style={{ ...btn('rgba(255,246,200,.35)', 'rgba(11,9,7,.6)'), fontSize: 13.5, letterSpacing: 1, color: '#E8D9A8', fontFamily: 'inherit' }}>意味がちがった</button>}
                    {face === 'unknown' && <button data-book-next onClick={() => step(i + 1)} style={btn(GOLD, 'linear-gradient(180deg, #F6C85F, #B8941E)', '#2A1F08')}>覚えた、次へ</button>}
                    <button data-book-back onClick={back} disabled={!hist.current.length} style={{ ...ghost, alignSelf: 'center', opacity: hist.current.length ? 1 : .3 }}>1枚もどる</button>
                    {deck[i + 1] && <link rel="preload" as="image" href={art(deck[i + 1].i)} />}
                </div>
            )}

            {/* 4択テスト */}
            {screen === 'test' && q && (
                <div style={{ ...W, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#C9BB94' }}><span>{i + 1} / {qs.length}</span><span>当てた {runKnown.current.length}</span></div>
                    <div style={{ height: 5, borderRadius: 99, background: 'rgba(255,255,255,.1)', overflow: 'hidden' }}><div style={{ width: `${(left / TEST_SEC) * 100}%`, height: '100%', background: left < 1 ? '#F87171' : '#60A5FA', transition: 'width .1s linear' }} /></div>
                    <div key={q.x.i} onClick={() => say(q.x.i)} style={{ position: 'relative', height: 'min(30vh, 230px)', borderRadius: 16, overflow: 'hidden', border: `3px solid ${ans === null ? '#60A5FA' : ans === q.x.j ? '#22C55E' : '#DC2626'}`, cursor: 'pointer', animation: 'bk-in .22s both' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={art(q.x.i)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', display: 'block', filter: ans === null ? 'brightness(.55)' : 'none' }} />
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 12, background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,.85))' }}>
                            <span style={{ fontFamily: serif, fontWeight: 900, fontSize: q.x.w.length > 12 ? 32 : 40, color: '#FFFDF2', textShadow: '0 2px 12px #000' }}>{q.x.w}</span>
                        </div>
                    </div>
                    <div data-book-opts style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 7 }}>
                        {q.opts.map((o, k) => {
                            const right = o === q.x.j, chosen = ans === o;
                            const bg = ans === null ? 'rgba(15,30,74,.75)' : right ? 'rgba(22,101,52,.9)' : chosen ? 'rgba(127,29,29,.9)' : 'rgba(11,9,7,.5)';
                            return <button key={o} data-book-opt={right ? 'ok' : 'ng'} onClick={() => answer(o)} style={{ minHeight: 48, padding: '8px 12px', borderRadius: 12, border: `1px solid ${ans !== null && right ? '#4ADE80' : 'rgba(147,197,253,.35)'}`, background: bg, color: '#FFF8E2', fontFamily: 'inherit', fontWeight: 800, fontSize: 15, textAlign: 'left', cursor: ans === null ? 'pointer' : 'default', opacity: ans !== null && !right && !chosen ? .45 : 1 }}><span style={{ color: '#93C5FD', marginRight: 8, fontSize: 12 }}>{k + 1}</span>{o}</button>;
                        })}
                    </div>
                    {ans !== null && ans !== q.x.j && <>
                        <div style={{ padding: '9px 12px', borderRadius: 12, background: 'linear-gradient(180deg, #F8EFD6, #EEDFB6)', color: '#2A1F08' }}>
                            <div style={{ fontSize: 11, fontWeight: 900, color: '#9A1B1B' }}>{ans === '' ? '時間切れ' : 'ちがう'} ・ 正解 {q.x.j}</div>
                            {q.x.l && <div style={{ fontFamily: serif, fontSize: 14, lineHeight: 1.5, marginTop: 4 }}>{mark(q.x.l, q.x.w)}</div>}
                            {q.x.lj && <div style={{ fontSize: 11.5, color: '#6B5B38', marginTop: 2 }}>{q.x.lj}</div>}
                        </div>
                        <button data-book-tnext onClick={nextQ} style={btn(GOLD, 'linear-gradient(180deg, #F6C85F, #B8941E)', '#2A1F08')}>次へ</button>
                    </>}
                </div>
            )}

            {/* 一覧(赤シート) */}
            {screen === 'list' && (
                <div data-book-list style={{ ...W, marginTop: 10 }}>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                        <button data-book-sheet onClick={() => { setSheet(!sheet); setPeek(new Set()); }} style={{ ...ghost, flex: 1, borderColor: sheet ? '#DC2626' : 'rgba(255,246,200,.35)', color: sheet ? '#FCA5A5' : '#FFF8E2' }}>赤シート {sheet ? 'あり' : 'なし'}</button>
                        <button onClick={() => startFlash(cur)} style={{ ...ghost, flex: 1 }}>この{cur.length}語をめくる</button>
                    </div>
                    <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,246,200,.2)' }}>
                        {cur.map((w, k) => {
                            const hide = sheet && !peek.has(w.i), st = bk.m[w.i];
                            return <div key={w.i} data-book-row style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: k % 2 ? 'rgba(11,9,7,.72)' : 'rgba(30,24,14,.72)', borderLeft: `3px solid ${st === 1 ? '#4ADE80' : st === 0 ? '#F87171' : 'transparent'}` }}>
                                <span style={{ width: 28, fontFamily: serif, fontSize: 10.5, color: '#9C9072', flex: 'none' }}>{pad(sec * RUN + k + 1)}</span>
                                <button onClick={() => say(w.i)} style={{ flex: '1 1 44%', minWidth: 0, textAlign: 'left', border: 'none', background: 'none', color: '#FFF8E2', fontFamily: serif, fontWeight: 900, fontSize: 15.5, cursor: 'pointer', padding: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{w.w}</button>
                                <button onClick={() => setPeek(p => { const n = new Set(p); if (n.has(w.i)) n.delete(w.i); else n.add(w.i); return n; })} style={{ flex: '1 1 56%', minWidth: 0, minHeight: 30, textAlign: 'left', borderRadius: 6, border: 'none', padding: '3px 8px', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 700, background: hide ? 'linear-gradient(180deg, #C0262B, #8F1418)' : 'transparent', color: hide ? 'transparent' : '#F3E6C0' }}>{w.j}</button>
                            </div>;
                        })}
                    </div>
                    <div style={{ fontSize: 11, color: '#9C9072', textAlign: 'center', marginTop: 8 }}>赤い所を押すと意味 ・ 単語を押すと声</div>
                </div>
            )}

            {/* 区切りの終わり */}
            {screen === 'end' && (() => {
                const list = runMode === 'flash' ? deck : qs.map(o => o.x);
                const ng = list.filter(w => runUnknown.current.includes(w.i));
                const nextSec = sec + 1 < secs.length ? sec + 1 : null;
                return (
                    <div data-book-end style={{ ...W, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10, textAlign: 'center', animation: 'bk-in .3s both' }}>
                        {lapHit.current && <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 26, color: GOLD, textShadow: `0 0 18px ${GOLD}` }}>{band}章 第{lapHit.current}周 完了 +{LAP_XP}</div>}
                        <div style={{ fontSize: 12, letterSpacing: 3, fontWeight: 900, color: GOLD }}>{runMode === 'test' ? '4択テスト' : 'めくった'} {list.length}語</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5 }}>
                            {list.map(d => { const bad = runUnknown.current.includes(d.i); return (
                                <div key={d.i} title={`${d.w} ${d.j}`} style={{ position: 'relative', borderRadius: 7, overflow: 'hidden', aspectRatio: '2 / 3', border: `2px solid ${bad ? '#F87171' : '#4ADE80'}` }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={art(d.i)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: bad ? 1 : .8 }} />
                                    <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '8px 2px 2px', background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.9))', fontFamily: serif, fontSize: 9, fontWeight: 900, color: '#FFF8E2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.w}</span>
                                </div>
                            ); })}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 26 }}>
                            <div><div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 28, color: '#4ADE80' }}>{list.length - ng.length}</div><div style={{ fontSize: 12, color: '#C9BB94' }}>{runMode === 'test' ? '当てた' : '知ってる'}</div></div>
                            <div><div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 28, color: '#F87171' }}>{ng.length}</div><div style={{ fontSize: 12, color: '#C9BB94' }}>{runMode === 'test' ? '外した' : '知らない'}</div></div>
                        </div>
                        {ng.length > 0 && <div style={{ fontSize: 12, lineHeight: 1.6, color: '#E8D9A8' }}>知らない語は、野原の戦いで「もう一度」として出てくる</div>}
                        {ng.length > 0 && <button data-book-again onClick={() => startFlash(ng)} style={btn('#DC2626', 'linear-gradient(180deg, #7F1D1D, #450A0A)')}>知らない {ng.length}語をもう一度めくる</button>}
                        {runMode === 'flash' && <button data-book-totest onClick={() => startTest(list)} style={btn('#60A5FA', 'linear-gradient(180deg, #1E3A8A, #0F1E4A)')}>この{list.length}語を4択で確かめる</button>}
                        {review && dueIds(bk).length > 0 && <button data-book-review-more onClick={() => { const due = dueIds(bk).map(id => byId.get(id)).filter((w): w is BookWord => !!w); startFlash([...due.filter(w => bk.m[w.i] === 0), ...sh(due.filter(w => bk.m[w.i] === 1))].slice(0, RUN), true); }} style={btn(GOLD, 'linear-gradient(180deg, #F6C85F, #B8941E)', '#2A1F08')}>復習のつづき {dueIds(bk).length}語</button>}
                        {!review && nextSec !== null && <button data-book-nextsec onClick={() => { setSec(nextSec); startFlash(secs[nextSec]); }} style={btn(GOLD, 'linear-gradient(180deg, #F6C85F, #B8941E)', '#2A1F08')}>次の20語へ(No.{pad(nextSec * RUN + 1)}〜)</button>}
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button data-book-toc-back onClick={toMenu} style={{ ...ghost, flex: 1, padding: '10px 0' }}>目次へ</button>
                            <button data-book-done onClick={close} style={{ ...ghost, flex: 1, padding: '10px 0', borderColor: GOLD, color: GOLD }}>とじて経験 +{gained.current}</button>
                        </div>
                    </div>
                );
            })()}
            <style>{`
@keyframes bk-in { 0% { opacity: 0; transform: translateX(36px) rotate(3deg) scale(.96); } 100% { opacity: 1; transform: none; } }
@keyframes bk-flip { 0% { transform: rotateY(90deg); } 100% { transform: rotateY(0); } }
@keyframes bk-hop { 0% { transform: translateY(0); } 40% { transform: translateY(-8px); } 100% { transform: translateY(0); } }
`}</style>
        </div>
    );
}
