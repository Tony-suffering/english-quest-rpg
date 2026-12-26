'use client';
/**
 * つまずき帳 (2026-12-18)。/word-monsters/stuck
 * 本人「金フレ買ってきた」「ない我々の工夫は？」→「作って」
 *
 * 単語帳は 入れる側。ここは 確かめる側。
 *   - どの単語帳でもいい。引っかかった語を打ちこむ (本の順番・訳・フレーズは持ちこまない。語だけ)
 *   - とにおラボの1030語 (public/duel/stuck/words.json、英文は全部自作) から引き当てる。無い語は「まだ無い語」に残し、名前なしで集めて多い語から足す
 *   - 出し直し: 声を聞いて意味を4つから。忘れかけたころにもう一度 (当てたら 1→3→7→14→30日後、外したら今日もう一度)
 *   - その語が模試 (SCOREPASS 10〜23回) の Part 5 にあれば、その問題でも出す
 *   - 答えは toeic:stuck:v1 と toeic:items:v1 に残り、TOEIC 予想 (スコアメーター) が動く
 */
import { BACK } from '@/app/word-duel/backBtn';
import { useEffect, useMemo, useRef, useState } from 'react';
import { logItem, measure, record } from '@/components/toeic/scoreMeter';
import { syncLater } from '@/components/toeic/scoreSync';
import { track } from '@/lib/duel-track';

type Row = [string, string, string, string, number, string, string];   // id, 言葉, 意味, 品詞, 帯, 自作の英文, 和訳
type Q5 = { k: string; s: string; c: string[]; a: number; p: [number, number, number]; jp: string; why: string };
type Ent = { id?: string; at: number; ok: number; miss: number; box: number; due: number };
type Store = { w: Record<string, Ent> };
type Turn = { text: string; row: Row; opts: string[]; pick: number | null; q5: Q5 | null; pick5: number | null; stage: 'mean' | 'p5' };

const KEY = 'toeic:stuck:v1', MUTE = 'duel:quest:mute:v1';
const GAPS = [0, 1, 3, 7, 14, 30], DONE_BOX = 4, ROUND = 20;
const GOLD = '#F6C85F', INK = '#FFF8E2', SUB = '#C9BB94', DIM = '#8F8366', GREEN = '#4ADE80', RED = '#F87171';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const L = ['A', 'B', 'C', 'D'];
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const load = (): Store => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s?.w ? s : { w: {} }; } catch { return { w: {} }; } };
const save = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 書けなくても遊べる */ } };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 打った語のもとの形の候補 (postponed → postpone など) */
function bases(w: string): string[] {
    const s = [w];
    const add = (x: string) => { if (x.length >= 2 && !s.includes(x)) s.push(x); };
    if (/ies$/.test(w)) add(w.slice(0, -3) + 'y');
    if (/ied$/.test(w)) add(w.slice(0, -3) + 'y');
    if (/(.)\1(ed|ing)$/.test(w)) add(w.replace(/(.)\1(ed|ing)$/, '$1'));
    if (/es$/.test(w)) add(w.slice(0, -2));
    if (/s$/.test(w)) add(w.slice(0, -1));
    if (/ed$/.test(w)) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
    if (/ing$/.test(w)) { add(w.slice(0, -3)); add(w.slice(0, -3) + 'e'); }
    if (/ly$/.test(w)) add(w.slice(0, -2));
    return s;
}
/** 語の変化形を拾う正規表現 (模試の文から探す) */
function formsRe(word: string): RegExp {
    const w = word.toLowerCase(), v = new Set([w, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', w + 'ly']);
    if (w.endsWith('e')) { v.add(w.slice(0, -1) + 'ing'); v.add(w.slice(0, -1) + 'ion'); }
    if (w.endsWith('y')) { v.add(w.slice(0, -1) + 'ies'); v.add(w.slice(0, -1) + 'ied'); }
    return new RegExp(`\\b(${[...v].map(esc).join('|')})\\b`, 'i');
}
/** 打ちこんだ文字を語に分ける (改行・カンマ・読点・中黒)。英字・空白・ハイフン・アポストロフィだけ */
const split = (t: string) => [...new Set(t.split(/[\n,、，;・/]+/).map(x => x.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[’]/g, "'")).filter(x => /^[a-z][a-z '\-]{0,39}$/.test(x)))].slice(0, 60);

export default function Stuck() {
    const [rows, setRows] = useState<Row[] | null>(null), [fail, setFail] = useState(false);
    const [p5, setP5] = useState<Q5[] | null>(null);
    const [st, setSt] = useState<Store>({ w: {} });
    const [text, setText] = useState(''), [added, setAdded] = useState<{ n: number; miss: string[] } | null>(null);
    const [view, setView] = useState<'list' | 'drill' | 'end'>('list');
    const [queue, setQueue] = useState<string[]>([]), [turn, setTurn] = useState<Turn | null>(null);
    const [res, setRes] = useState({ ok: 0, miss: 0 });
    const [meter, setMeter] = useState<{ total: number; thin: boolean; start: number } | null>(null);
    const [mute, setMute] = useState(false);
    const audio = useRef<HTMLAudioElement | null>(null), muteRef = useRef(false), again = useRef(new Set<string>());
    muteRef.current = mute;

    useEffect(() => {
        setSt(load());
        try { setMute(localStorage.getItem(MUTE) === '1'); } catch { /* */ }
        const m = measure(); setMeter({ total: m.total, thin: m.thin, start: m.total });
        fetch('/duel/stuck/words.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d: { w: Row[] }) => setRows(d.w)).catch(() => setFail(true));
        fetch('/duel/eater/p5.json').then(r => r.json()).then((d: { q: Q5[] }) => setP5(d.q)).catch(() => { /* 模試の問題が無くても意味だけで出せる */ });
        track('quest', 'stuck_open');
    }, []);

    const byWord = useMemo(() => new Map((rows || []).map(r => [r[1].toLowerCase(), r] as [string, Row])), [rows]);
    const byId = useMemo(() => new Map((rows || []).map(r => [r[0], r] as [string, Row])), [rows]);
    const find = (w: string): Row | undefined => { for (const b of bases(w)) { const r = byWord.get(b); if (r) return r; } return undefined; };

    const say = (src: string) => {
        if (muteRef.current) return;
        try { audio.current?.pause(); const a = new Audio(src); audio.current = a; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ }
    };
    const toggleMute = () => { const v = !mute; setMute(v); try { localStorage.setItem(MUTE, v ? '1' : '0'); } catch { /* */ } if (v) audio.current?.pause(); };

    const bump = () => { const m = measure(); record(m); syncLater(m); setMeter(v => v ? { ...v, total: m.total, thin: m.thin } : { total: m.total, thin: m.thin, start: m.total }); };

    const add = () => {
        if (!rows) return;
        const words = split(text); if (!words.length) return;
        const s = load(), d = today(), miss: string[] = [];
        let n = 0;
        for (const w of words) {
            const r = find(w), key = r ? r[1].toLowerCase() : w;
            if (!r) miss.push(w);
            if (s.w[key]) { s.w[key].due = d; s.w[key].box = 0; continue; }   // もう入っている語は、今日もう一度に戻す
            s.w[key] = { ...(r ? { id: r[0] } : {}), at: Date.now(), ok: 0, miss: 0, box: 0, due: d };
            n++;
        }
        save(s); setSt(s); setText(''); setAdded({ n, miss }); bump();
        track('quest', 'stuck_add');
    };
    const remove = (k: string) => { const s = load(); delete s.w[k]; save(s); setSt(s); bump(); };

    // ---- 出し直し ----
    const dueList = (s: Store, all = false) => Object.entries(s.w).filter(([, e]) => e.id && (all || e.due <= today())).sort((a, b) => a[1].due - b[1].due || a[1].at - b[1].at).map(([k]) => k).slice(0, ROUND);
    const makeTurn = (key: string, s: Store): Turn | null => {
        const e = s.w[key], row = e?.id ? byId.get(e.id) : undefined; if (!row || !rows) return null;
        const same = rows.filter(r => r[0] !== row[0] && r[3] === row[3] && r[2] !== row[2]);
        const near = same.filter(r => Math.abs(r[4] - row[4]) <= 100);
        const wrong = shuffle(near.length >= 3 ? near : same).slice(0, 3).map(r => r[2]);
        // 模試の Part 5 で、その語 (変化形も) が文か選択肢にある問題
        let q5: Q5 | null = null;
        if (p5) { const re = formsRe(row[1]); const hits = p5.filter(q => re.test(q.s) || q.c.some(c => re.test(c))); if (hits.length) q5 = hits[Math.floor(Math.random() * hits.length)]; }
        return { text: key, row, opts: shuffle([row[2], ...wrong]), pick: null, q5, pick5: null, stage: 'mean' };
    };
    const startDrill = (all = false) => {
        const s = load(), q = dueList(s, all); if (!q.length) return;
        const t = makeTurn(q[0], s); if (!t) return;
        again.current = new Set(); setQueue(q.slice(1)); setTurn(t); setRes({ ok: 0, miss: 0 }); setView('drill');
        say(`/duel/voice/w-${t.row[0]}.mp3?v=2`);
        track('quest', 'stuck_drill');
    };
    const answerMean = (i: number) => {
        if (!turn || turn.pick !== null) return;
        const ok = turn.opts[i] === turn.row[2], s = load(), e = s.w[turn.text];
        if (e) {
            if (ok) { e.ok = Math.min(9, e.ok + 1); e.box = Math.min(GAPS.length - 1, e.box + 1); e.due = today() + GAPS[e.box]; }
            else { e.miss = Math.min(9, e.miss + 1); e.box = 0; e.due = today(); }
            save(s); setSt(s);
        }
        setTurn({ ...turn, pick: i }); setRes(r => ok ? { ...r, ok: r.ok + 1 } : { ...r, miss: r.miss + 1 });
        bump();
    };
    const answerP5 = (i: number) => {
        if (!turn?.q5 || turn.pick5 !== null) return;
        const ok = i === turn.q5.a;
        logItem(turn.q5.k, turn.q5.p, ok);
        setTurn({ ...turn, pick5: i }); setRes(r => ok ? { ...r, ok: r.ok + 1 } : { ...r, miss: r.miss + 1 });
        bump();
    };
    const nextTurn = () => {
        const s = load();
        // 外した語は、この回の最後にもう一度
        const missed = turn && turn.pick !== null && turn.opts[turn.pick] !== turn.row[2] && !queue.includes(turn.text) && !again.current.has(turn.text) ? [turn.text] : [];
        missed.forEach(k => again.current.add(k));   // もう一度は1回まで (次は日をおいて)
        const q = [...queue, ...missed];
        while (q.length) {
            const k = q.shift()!, t = makeTurn(k, s);
            if (t) { setQueue(q); setTurn(t); say(`/duel/voice/w-${t.row[0]}.mp3?v=2`); return; }
        }
        setTurn(null); setView('end');
    };

    const entries = Object.entries(st.w).sort((a, b) => b[1].at - a[1].at);
    const found = entries.filter(([, e]) => e.id), missing = entries.filter(([, e]) => !e.id);
    const due = found.filter(([, e]) => e.due <= today()).length, back = found.filter(([, e]) => e.box >= DONE_BOX).length;
    const delta = meter ? meter.total - meter.start : 0;

    return (
        <main style={{ minHeight: '100dvh', color: INK, fontFamily: '"Zen Kaku Gothic New", "Noto Sans JP", sans-serif', background: 'radial-gradient(120% 70% at 50% 0%, #2A2010, #0B0907 70%)' }}>
            <div style={{ maxWidth: 520, margin: '0 auto', padding: '14px 16px 60px' }}>
                {/* 上の帯: 戻る・音・TOEIC 予想 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, whiteSpace: 'nowrap' }}>
                    <a href="/word-duel/quest" style={BACK}>← 旅へ</a>
                    <button onClick={toggleMute} data-mute style={{ background: 'none', border: `1px solid rgba(255,246,200,.25)`, borderRadius: 14, color: SUB, fontSize: 13, minHeight: 48, padding: '0 14px', cursor: 'pointer', fontFamily: 'inherit' }}>{mute ? '音なし' : '音あり'}</button>
                    {meter && !meter.thin && (
                        <a href="/score" data-meter style={{ marginLeft: 'auto', textDecoration: 'none', color: INK, display: 'flex', alignItems: 'baseline', gap: 5, flexShrink: 0 }}>
                            <span style={{ fontSize: 10, color: SUB }}>TOEIC 予想 <span style={{ color: DIM }}>試作</span></span>
                            <b style={{ fontFamily: serif, fontSize: 20, color: GOLD }}>{meter.total}</b>
                            {delta !== 0 && <b style={{ fontSize: 11, color: delta > 0 ? GREEN : RED }}>{delta > 0 ? '+' : '−'}{Math.abs(delta)}</b>}
                        </a>
                    )}
                </div>

                {view === 'list' && (
                    <>
                        <header style={{ marginTop: 22 }}>
                            <div style={{ fontSize: 10, letterSpacing: 4, color: SUB }}>WORD MONSTERS</div>
                            <h1 style={{ fontFamily: serif, fontSize: 34, margin: '2px 0 0', letterSpacing: 2 }}>つまずき帳</h1>
                            <p style={{ fontSize: 13, color: '#E8D9A8', lineHeight: 1.8, margin: '8px 0 0' }}>単語帳で引っかかった語を打ちこむ。本物の声と模試の問題で、忘れかけたころに出し直す。</p>
                        </header>

                        <section style={{ ...card, marginTop: 16 }}>
                            <textarea data-input value={text} onChange={e => setText(e.target.value)} rows={4} placeholder={'postpone\nimplement\nin charge of'} style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,246,200,.25)', background: 'rgba(255,255,255,.05)', color: INK, fontSize: 16, fontFamily: '"Georgia", serif', lineHeight: 1.6, resize: 'vertical' }} />
                            <button data-add onClick={add} disabled={!rows || !split(text).length} style={{ ...gold, width: '100%', marginTop: 8, opacity: !rows || !split(text).length ? .45 : 1 }}>つまずき帳に入れる</button>
                            <p style={{ fontSize: 10.5, color: DIM, margin: '6px 0 0', lineHeight: 1.7 }}>1行に1語。カンマで区切ってもいい。変化した形 (postponed など) はもとの形で入る。</p>
                            {added && <p data-added style={{ fontSize: 12, color: SUB, margin: '8px 0 0' }}>{added.n}語 入れた。{added.miss.length > 0 && <>「{added.miss.slice(0, 4).join('」「')}」{added.miss.length > 4 && ` ほか${added.miss.length - 4}語`} はまだとにおラボに無い語。下に残す。</>}</p>}
                            {fail && <p style={{ fontSize: 12, color: RED, margin: '8px 0 0' }}>言葉の表が読みこめなかった。ページを読みこみ直して。</p>}
                        </section>

                        {found.length > 0 && (
                            <button data-start onClick={() => startDrill(due === 0)} style={{ ...gold, width: '100%', marginTop: 14, padding: '15px 0', fontSize: 16 }}>
                                {due > 0 ? `出し直す (今日 ${Math.min(due, ROUND)}語)` : '今日の分は終わり。全部もう一度やる'}
                            </button>
                        )}

                        {found.length > 0 && (
                            <section style={{ ...card, marginTop: 14 }}>
                                <div style={{ display: 'flex', alignItems: 'baseline', fontSize: 10, letterSpacing: 3, color: SUB }}>
                                    <span>つまずいた語 {found.length}</span>
                                    <span style={{ marginLeft: 'auto', letterSpacing: 0 }}>取り戻した <b style={{ color: GREEN, fontSize: 13 }}>{back}</b></span>
                                </div>
                                <ul data-list style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
                                    {found.map(([k, e]) => {
                                        const r = byId.get(e.id!), left = e.due - today();
                                        return (
                                            <li key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderTop: '1px solid rgba(255,246,200,.08)', fontSize: 12.5 }}>
                                                <button onClick={() => say(`/duel/voice/w-${e.id}.mp3?v=2`)} aria-label="声" style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: INK, fontFamily: '"Georgia", serif', fontSize: 15, textAlign: 'left' }}>{r?.[1] || k}</button>
                                                <span style={{ color: SUB, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r?.[2]}</span>
                                                <span style={{ display: 'flex', gap: 2 }}>{Array.from({ length: DONE_BOX }, (_, i) => <i key={i} style={{ width: 6, height: 6, borderRadius: 3, background: i < e.box ? GREEN : 'rgba(255,246,200,.18)' }} />)}</span>
                                                <span style={{ width: 44, textAlign: 'right', fontSize: 10.5, color: e.box >= DONE_BOX ? GREEN : left <= 0 ? GOLD : DIM }}>{e.box >= DONE_BOX ? '取り戻した' : left <= 0 ? '今日' : `${left}日後`}</span>
                                                <button onClick={() => remove(k)} aria-label="消す" style={{ background: 'none', border: 'none', color: DIM, cursor: 'pointer', fontSize: 13, padding: '0 2px' }}>×</button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )}

                        {missing.length > 0 && (
                            <section data-missing style={{ ...card, marginTop: 14 }}>
                                <div style={{ fontSize: 10, letterSpacing: 3, color: SUB }}>まだとにおラボに無い語 {missing.length}</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                                    {missing.map(([k]) => <span key={k} style={{ fontFamily: '"Georgia", serif', fontSize: 13, padding: '3px 9px', borderRadius: 99, border: '1px solid rgba(255,246,200,.2)', color: '#E8D9A8' }}>{k} <button onClick={() => remove(k)} aria-label="消す" style={{ background: 'none', border: 'none', color: DIM, cursor: 'pointer', padding: 0, marginLeft: 3 }}>×</button></span>)}
                                </div>
                                <p style={{ fontSize: 10.5, color: DIM, margin: '8px 0 0', lineHeight: 1.7 }}>みんなが打った語を名前なしで集めて、多い語から声と英文をつけて足す。</p>
                            </section>
                        )}
                    </>
                )}

                {view === 'drill' && turn && (
                    <section data-drill style={{ marginTop: 26 }}>
                        <div style={{ fontSize: 11, color: SUB, textAlign: 'center' }}>のこり {queue.length + 1} ・ 当てた {res.ok} ・ 外した {res.miss}</div>
                        {turn.stage === 'mean' ? (
                            <>
                                <button onClick={() => say(`/duel/voice/w-${turn.row[0]}.mp3?v=2`)} data-word style={{ display: 'block', margin: '22px auto 0', background: 'none', border: 'none', color: INK, fontFamily: '"Georgia", serif', fontSize: 40, cursor: 'pointer' }}>{turn.row[1]}</button>
                                <div style={{ textAlign: 'center', fontSize: 11, color: DIM }}>押すと、もう一度聞ける</div>
                                <div style={{ display: 'grid', gap: 8, marginTop: 22 }}>
                                    {turn.opts.map((o, i) => {
                                        const right = o === turn.row[2], shown = turn.pick !== null;
                                        return <button key={i} data-opt={i} onClick={() => answerMean(i)} disabled={shown} style={{ ...opt, borderColor: shown && right ? GREEN : shown && i === turn.pick ? RED : 'rgba(255,246,200,.25)', background: shown && right ? 'rgba(74,222,128,.14)' : shown && i === turn.pick ? 'rgba(248,113,113,.12)' : 'rgba(255,255,255,.04)' }}>{o}</button>;
                                    })}
                                </div>
                                {turn.pick !== null && (
                                    <div data-after style={{ ...card, marginTop: 14 }}>
                                        <div style={{ fontSize: 14, fontWeight: 800, color: turn.opts[turn.pick] === turn.row[2] ? GREEN : RED }}>{turn.opts[turn.pick] === turn.row[2] ? '取り戻した' : `ちがう。${turn.row[1]} は「${turn.row[2]}」。この回の最後にもう一度出る`}</div>
                                        <button onClick={() => say(`/duel/voice/${turn.row[0]}.mp3`)} style={{ display: 'block', textAlign: 'left', background: 'none', border: 'none', padding: 0, marginTop: 10, cursor: 'pointer', color: INK, fontFamily: '"Georgia", serif', fontSize: 15, lineHeight: 1.6 }}>{turn.row[5]} <span style={{ fontSize: 11, color: GOLD, fontFamily: 'inherit' }}>声</span></button>
                                        <div style={{ fontSize: 12, color: SUB, marginTop: 4, lineHeight: 1.7 }}>{turn.row[6]}</div>
                                        {turn.q5
                                            ? <button data-to-p5 onClick={() => setTurn({ ...turn, stage: 'p5' })} style={{ ...gold, width: '100%', marginTop: 12 }}>模試の問題でも出す</button>
                                            : <button data-next onClick={nextTurn} style={{ ...gold, width: '100%', marginTop: 12 }}>次へ</button>}
                                    </div>
                                )}
                            </>
                        ) : turn.q5 && (
                            <>
                                <div style={{ fontSize: 10, letterSpacing: 3, color: SUB, marginTop: 18 }}>模試 {turn.q5.k.replace('-', '回 No.')} ・ {turn.row[1]}</div>
                                <div style={{ ...card, background: '#F7F0DC', marginTop: 8 }}>
                                    <p style={{ fontSize: 16, lineHeight: 1.7, color: '#2B2113', fontFamily: '"Georgia", serif', margin: 0 }}>{turn.q5.s.replace(/-{3,}/, turn.pick5 === null ? ' ______ ' : ` [${turn.q5.c[turn.q5.a]}] `)}</p>
                                </div>
                                <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
                                    {turn.q5.c.map((c, i) => {
                                        const shown = turn.pick5 !== null, right = i === turn.q5!.a;
                                        return <button key={i} data-opt5={i} onClick={() => answerP5(i)} disabled={shown} style={{ ...opt, fontFamily: '"Georgia", serif', borderColor: shown && right ? GREEN : shown && i === turn.pick5 ? RED : 'rgba(255,246,200,.25)', background: shown && right ? 'rgba(74,222,128,.14)' : shown && i === turn.pick5 ? 'rgba(248,113,113,.12)' : 'rgba(255,255,255,.04)' }}>({L[i]}) {c}</button>;
                                    })}
                                </div>
                                {turn.pick5 !== null && (
                                    <div style={{ ...card, marginTop: 14 }}>
                                        <div style={{ fontSize: 14, fontWeight: 800, color: turn.pick5 === turn.q5.a ? GREEN : RED }}>{turn.pick5 === turn.q5.a ? '正解' : `正解は (${L[turn.q5.a]}) ${turn.q5.c[turn.q5.a]}`}</div>
                                        <div style={{ fontSize: 12, color: SUB, marginTop: 6, lineHeight: 1.7 }}>{turn.q5.jp}</div>
                                        <div style={{ fontSize: 12, color: '#E8D9A8', marginTop: 6, lineHeight: 1.8 }}>{turn.q5.why}</div>
                                        <button data-next onClick={nextTurn} style={{ ...gold, width: '100%', marginTop: 12 }}>次へ</button>
                                    </div>
                                )}
                            </>
                        )}
                        <button onClick={() => { setTurn(null); setView('list'); }} style={{ display: 'block', margin: '22px auto 0', background: 'none', border: 'none', color: DIM, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>やめて帳面にもどる</button>
                    </section>
                )}

                {view === 'end' && (
                    <section data-end style={{ ...card, marginTop: 30, textAlign: 'center' }}>
                        <div style={{ fontSize: 10, letterSpacing: 3, color: SUB }}>今日の出し直し</div>
                        <div style={{ fontFamily: serif, fontSize: 30, marginTop: 6 }}>当てた <b style={{ color: GREEN }}>{res.ok}</b> ・ 外した <b style={{ color: RED }}>{res.miss}</b></div>
                        {meter && !meter.thin && <div style={{ fontSize: 13, color: SUB, marginTop: 8 }}>TOEIC 予想 (試作) <b style={{ fontFamily: serif, fontSize: 22, color: GOLD }}>{meter.total}</b> {delta !== 0 && <b style={{ color: delta > 0 ? GREEN : RED }}>{delta > 0 ? '+' : '−'}{Math.abs(delta)}</b>}</div>}
                        <p style={{ fontSize: 12, color: '#E8D9A8', lineHeight: 1.8, marginTop: 10 }}>当てた語は 1日後・3日後・7日後・14日後に また出る。4回続けて当てたら取り戻した。</p>
                        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                            <button onClick={() => setView('list')} style={{ ...gold, flex: 1 }}>帳面にもどる</button>
                            <a href="/word-monsters/eater" style={{ ...gold, flex: 1, background: 'none', border: `1px solid ${GOLD}`, color: GOLD, textDecoration: 'none', display: 'block' }}>言葉喰いへ</a>
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}

const card: React.CSSProperties = { padding: '14px 15px 15px', borderRadius: 16, border: '1px solid rgba(246,200,95,.4)', background: 'linear-gradient(160deg, rgba(20,16,8,.92), rgba(40,30,10,.8))' };
const gold: React.CSSProperties = { padding: '11px 0', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 14, textAlign: 'center', cursor: 'pointer', fontFamily: 'inherit' };
const opt: React.CSSProperties = { padding: '13px 14px', borderRadius: 12, border: '1px solid', color: INK, fontSize: 15, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' };
