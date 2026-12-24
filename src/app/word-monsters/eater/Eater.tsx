'use client';
/**
 * 言葉喰い (2026-12-18)。/word-monsters/eater
 * 本人「模試たくさんつくったんだからそれもゲームに楽しくくみこめるよね？」
 *
 * 世界から言葉が消えた。犯人の1つが、文から一語だけを喰う魔物「言葉喰い」。
 * 喰われた一語 = SCOREPASS 模試の Part 5 の空所。4つから選んで取り戻す。
 *   - 3問当てると1体たおせて、次の階へ。外すと噛まれる (3回で終わり)。1問20秒
 *   - 問題は、いまの実力 (スコアメーターの θ) でいちばん測れる問題を選ぶ (本番の CAT と同じ考え方)
 *   - 1問ごとに toeic:items:v1 に残り、画面の上の TOEIC 予想がその場で動く
 *   - 外したら解説 (和訳・正解の根拠・選んだ答えが違う理由) を読んでから次へ
 * 問題は public/duel/eater/p5.json (scripts/eater-items.cjs が模試から書き出す)。
 */
import { BACK } from '@/app/word-duel/backBtn';
import { useCallback, useEffect, useRef, useState } from 'react';
import { p3 } from '@/components/toeic/toeicIrt';
import { logItem, measure, record } from '@/components/toeic/scoreMeter';
import { earnStones } from '@/lib/gacha/store';
import { track } from '@/lib/duel-track';
import { snd, sndMute, sndWarm } from '../../word-duel/quest/FxSound';
import DEX from '@/data/monster-dex-lite.json';

/** 相棒の絵。図鑑に art があればそれ、無ければ /monster/<id>.webp (叫んで掘れと同じ) */
const DEX_ART = new Map<string, string>((DEX as unknown as { mons: { id: string; art: string | null }[] }).mons.map(m => [m.id, m.art || `/monster/${m.id}.webp`] as [string, string]));
const FIRST_ART = '/monster/m004.webp';
type Q = { k: string; s: string; c: string[]; a: number; t: string; p: [number, number, number]; jp: string; why: string; cj: string[]; w: string[] };
type Rec = { best: number; runs: number; seen: Record<string, number>; stoneDay?: number; stones?: number };
type Ans = { q: Q; pick: number; ok: boolean; ms: number };

const KEY = 'duel:eater:v1', SAVE = 'duel:quest:v1', MUTE = 'duel:quest:mute:v1';
const HEARTS = 3, NEED = 3, TIME = 20, STONE_CAP = 60;
const GOLD = '#F6C85F', INK = '#FFF8E2', SUB = '#C9BB94', VIOLET = '#A78BFA', GREEN = '#4ADE80', RED = '#F87171';
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const L = ['A', 'B', 'C', 'D'];
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
const loadRec = (): Rec => { try { return { best: 0, runs: 0, seen: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { best: 0, runs: 0, seen: {} }; } };
const saveRec = (r: Rec) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* 書けなくても遊べる */ } };

/** θ の人を いちばんよく測れる問題 (情報量が大きい問題) の上位から1つ。14日以内に出た問題は避ける */
function pick(qs: Q[], theta: number, seen: Record<string, number>, used: Set<string>): Q {
    const d = today();
    let pool = qs.filter(q => !used.has(q.k) && !(seen[q.k] && d - seen[q.k] < 14));
    if (pool.length < 6) pool = qs.filter(q => !used.has(q.k));
    const info = (q: Q) => { const [a, , c] = q.p, P = p3(q.p, theta), D = 1.7 * a; return D * D * ((P - c) ** 2 / (1 - c) ** 2) * ((1 - P) / P); };
    const top = pool.map(q => ({ q, i: info(q) })).sort((x, y) => y.i - x.i).slice(0, 8);
    return top[Math.floor(Math.random() * top.length)].q;
}

/** 文の ------- を、喰われた穴 (答えたあとは取り戻した言葉) にする */
function Sentence({ s, fill, ok }: { s: string; fill: string | null; ok: boolean }) {
    const [a, b] = s.split(/-{3,}/);
    return (
        <p style={{ fontSize: 16.5, lineHeight: 1.7, color: '#2B2113', fontFamily: '"Georgia", "Times New Roman", serif', margin: 0 }}>
            {a}
            <span data-gap style={{ display: 'inline-block', minWidth: 74, padding: '0 6px', margin: '0 2px', borderRadius: 6, textAlign: 'center', fontWeight: 800, color: fill ? (ok ? '#166534' : '#9F1239') : 'transparent', background: fill ? (ok ? 'rgba(74,222,128,.22)' : 'rgba(248,113,113,.18)') : 'rgba(76,29,149,.85)', boxShadow: fill ? 'none' : '0 0 12px rgba(167,139,250,.9)', animation: fill ? 'eaterFill .4s ease-out' : 'eaterGap 1.6s ease-in-out infinite' }}>{fill || '____'}</span>
            {b}
        </p>
    );
}

export default function Eater() {
    const [qs, setQs] = useState<Q[] | null>(null), [fail, setFail] = useState(false);
    const [view, setView] = useState<'title' | 'play' | 'end'>('title');
    const [rec, setRec] = useState<Rec>({ best: 0, runs: 0, seen: {} });
    const [partner, setPartner] = useState('m001');
    const [mute, setMute] = useState(false);
    const [q, setQ] = useState<Q | null>(null), [chosen, setChosen] = useState<number | null>(null), [open, setOpen] = useState(false);
    const [floor, setFloor] = useState(1), [hp, setHp] = useState(NEED), [hearts, setHearts] = useState(HEARTS);
    const [fx, setFx] = useState<'' | 'hit' | 'bite' | 'down'>(''), [left, setLeft] = useState(TIME);
    const [meter, setMeter] = useState<{ total: number; thin: boolean; start: number; d: number; n: number } | null>(null);
    const [answers, setAnswers] = useState<Ans[]>([]), [stones, setStones] = useState(0);
    const used = useRef(new Set<string>()), t0 = useRef(0), muteRef = useRef(false), timer = useRef<number | undefined>(undefined), next = useRef<number | undefined>(undefined);
    muteRef.current = mute;

    useEffect(() => {
        setRec(loadRec());
        try { const s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s?.party?.[0]) setPartner(s.party[0]); setMute(localStorage.getItem(MUTE) === '1'); } catch { /* 旅を始めていなくても遊べる */ }
        sndMute(() => muteRef.current);
        fetch('/duel/eater/p5.json').then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d: { q: Q[] }) => setQs(d.q)).catch(() => setFail(true));
        track('quest', 'eater_open');
        return () => { window.clearInterval(timer.current); window.clearTimeout(next.current); };
    }, []);

    const ask = useCallback((list: Q[], theta: number) => {
        const r = loadRec(), nq = pick(list, theta, r.seen, used.current);
        used.current.add(nq.k); setQ(nq); setChosen(null); setOpen(false); setLeft(TIME); t0.current = Date.now();
    }, []);

    const start = () => {
        if (!qs) return;
        sndWarm(['slash', 'kill', 'chime', 'pop', 'weak', 'hit-2', 'cutin']);
        const m = measure();
        used.current = new Set(); setAnswers([]); setFloor(1); setHp(NEED); setHearts(HEARTS); setFx(''); setStones(0);
        setMeter({ total: m.total, thin: m.thin, start: m.total, d: 0, n: 0 });
        setView('play'); ask(qs, m.theta); snd('cutin', 0, { vol: .7 });
    };

    const finish = useCallback((all: Ans[], fl: number) => {
        window.clearInterval(timer.current);
        const r = loadRec(), d = today(), ok = all.filter(a => a.ok).length;
        const room = r.stoneDay === d ? Math.max(0, STONE_CAP - (r.stones || 0)) : STONE_CAP, got = Math.min(room, ok * 2);
        if (got) earnStones(got);
        const nr: Rec = { ...r, best: Math.max(r.best, fl), runs: r.runs + 1, stoneDay: d, stones: (r.stoneDay === d ? r.stones || 0 : 0) + got };
        saveRec(nr); setRec(nr); setStones(got); setView('end');
        track('quest', `eater_end_${Math.min(20, fl)}`);
    }, []);

    const answer = useCallback((i: number) => {
        if (!q || chosen !== null || !qs) return;
        window.clearInterval(timer.current);
        const ok = i === q.a, ms = Date.now() - t0.current;
        setChosen(i);
        logItem(q.k, q.p, ok);
        const r = loadRec(); r.seen[q.k] = today(); saveRec(r);
        const m = measure(); record(m);
        setMeter(v => v && ({ ...v, total: m.total, thin: m.thin, d: m.total - v.total, n: v.n + 1 }));
        const all = [...answers, { q, pick: i, ok, ms }]; setAnswers(all);
        if (ok) {
            snd(ms < 8000 ? 'slash' : 'hit-2', 0, { vol: .8 });
            const nhp = hp - 1;
            if (nhp <= 0) {
                setFx('down'); snd('kill', .15);
                next.current = window.setTimeout(() => { setFloor(f => f + 1); setHp(NEED); setFx(''); ask(qs, m.theta); }, 1500);
            } else {
                setHp(nhp); setFx('hit');
                next.current = window.setTimeout(() => { setFx(''); ask(qs, m.theta); }, 1100);
            }
        } else {
            snd('weak', 0, { vol: .8 }); setFx('bite'); setOpen(true);
            setHearts(h => h - 1);
        }
    }, [q, chosen, qs, answers, hp, ask]);

    // 外したあと「わかった」で次へ (心が0なら終わり)
    const goOn = () => {
        if (!qs) return;
        setFx('');
        if (hearts <= 0) { finish(answers, floor); return; }
        ask(qs, measure().theta);
    };

    // 20秒の砂時計。0 になったら外した扱い
    useEffect(() => {
        if (view !== 'play' || !q || chosen !== null) return;
        timer.current = window.setInterval(() => {
            const l = Math.max(0, TIME - (Date.now() - t0.current) / 1000); setLeft(l);
            if (l <= 0) { window.clearInterval(timer.current); answer(-1); }
        }, 100);
        return () => window.clearInterval(timer.current);
    }, [view, q, chosen, answer]);

    // キーボード: 1-4 / A-D で答える、Enter で次へ
    useEffect(() => {
        const on = (e: KeyboardEvent) => {
            if (view !== 'play') return;
            const k = e.key.toUpperCase(), i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : L.indexOf(k);
            if (chosen === null && i >= 0) answer(i);
            else if (chosen !== null && open && e.key === 'Enter') goOn();
        };
        window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on);
    });

    const toggleMute = () => { const v = !mute; setMute(v); try { localStorage.setItem(MUTE, v ? '1' : '0'); } catch { /* */ } };
    const okN = answers.filter(a => a.ok).length;

    return (
        <main style={{ position: 'relative', minHeight: '100dvh', overflow: 'hidden', color: INK, fontFamily: '"Zen Kaku Gothic New", "Noto Sans JP", sans-serif', background: '#0B0907' }}>
            <style>{CSS}</style>
            <div style={{ position: 'absolute', inset: 0, background: 'url(/duel/eater/hall.webp) 50% 30% / cover', opacity: view === 'play' ? .9 : .55 }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,9,7,.55), rgba(11,9,7,.15) 30%, rgba(11,9,7,.7) 62%, rgba(11,9,7,.95))' }} />

            <div style={{ position: 'relative', maxWidth: 480, margin: '0 auto', minHeight: '100dvh', display: 'flex', flexDirection: 'column', padding: 'calc(env(safe-area-inset-top, 0px) + 10px) 14px calc(env(safe-area-inset-bottom, 0px) + 14px)' }}>
                {/* 上の帯 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 40 }}>
                    <a href="/word-duel/quest" style={BACK}>← 旅へ</a>
                    {view === 'play' && <>
                        <span style={{ fontFamily: serif, fontSize: 15, fontWeight: 900, color: GOLD, whiteSpace: 'nowrap' }}>{floor}階</span>
                        <span data-hearts style={{ display: 'flex', gap: 3 }}>{Array.from({ length: HEARTS }, (_, i) => <Heart key={i} on={i < hearts} />)}</span>
                    </>}
                    <span style={{ flex: 1 }} />
                    {meter && view === 'play' && (
                        <a href="/score" target="_blank" rel="noreferrer" data-eater-meter style={{ display: 'flex', alignItems: 'baseline', gap: 5, padding: '4px 10px', whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 99, background: 'rgba(11,9,7,.78)', border: '1px solid rgba(246,200,95,.6)', color: INK, textDecoration: 'none' }}>
                            <span style={{ fontSize: 8.5, letterSpacing: 1, color: SUB }}>TOEIC</span>
                            <b key={meter.n} style={{ fontFamily: serif, fontSize: 18, color: GOLD, animation: meter.n ? 'eaterPop .5s ease-out' : undefined }}>{meter.thin ? '—' : meter.total}</b>
                            {!meter.thin && meter.d !== 0 && <b key={'d' + meter.n} style={{ fontSize: 11, color: meter.d > 0 ? GREEN : RED, animation: 'eaterRise .9s ease-out' }}>{meter.d > 0 ? '+' : '−'}{Math.abs(meter.d)}</b>}
                        </a>
                    )}
                    <button onClick={toggleMute} style={{ ...chip, minHeight: 48, padding: '0 14px', borderRadius: 14, fontSize: 13, cursor: 'pointer' }}>{mute ? '音なし' : '音あり'}</button>
                </div>

                {view === 'title' && (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 14, paddingBottom: 6 }}>
                        <div style={{ borderRadius: 18, overflow: 'hidden', border: `2px solid ${GOLD}`, aspectRatio: '3 / 2', maxHeight: 'max(88px, calc(100dvh - 410px))', background: 'url(/duel/eater/wide.webp) 50% 50% / cover', boxShadow: '0 18px 40px rgba(0,0,0,.5)' }} />
                        <div>
                            <div style={{ fontFamily: serif, fontSize: 10.5, letterSpacing: 4, color: SUB }}>WORD MONSTERS</div>
                            <h1 style={{ fontSize: 34, fontWeight: 900, fontStyle: 'italic', letterSpacing: -1, margin: '2px 0 4px' }}>言葉<span style={{ color: VIOLET }}>喰い</span></h1>
                            <p style={{ fontSize: 13, lineHeight: 1.75, color: '#E8D9A8', margin: 0 }}>文から一語だけを喰う魔物。喰われた言葉を4つから当てて、取り戻せ。</p>
                        </div>
                        <ul style={{ listStyle: 'none', margin: 0, padding: '10px 12px', borderRadius: 12, background: 'rgba(11,9,7,.6)', border: '1px solid rgba(255,246,200,.15)', fontSize: 11.5, lineHeight: 1.9, color: SUB }}>
                            <li>3問当てると1体たおせる。外すと噛まれる (3回で終わり)。1問20秒</li>
                            <li>問題は SCOREPASS 模試の Part 5 (420問)。あなたの強さに合わせて選ばれる</li>
                            <li>1問ごとに、TOEIC 予想がその場で動く</li>
                        </ul>
                        {rec.runs > 0 && <div style={{ fontSize: 11.5, color: SUB }}>いちばん上: <b style={{ color: GOLD, fontFamily: serif, fontSize: 15 }}>{rec.best}階</b>　挑んだ回数 {rec.runs}</div>}
                        {fail ? <button onClick={() => location.reload()} style={btnGold}>読みこめなかった。もう一度</button>
                            : <button data-eater-start disabled={!qs} onClick={start} style={{ ...btnGold, opacity: qs ? 1 : .5 }}>{qs ? '挑む' : '読みこみ中'}</button>}
                    </div>
                )}

                {view === 'play' && q && (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {/* 言葉喰いと相棒 */}
                        <div style={{ position: 'relative', height: '30vh', minHeight: 190 }}>
                            <img src="/duel/eater/eater.webp" alt="" data-eater className={fx === 'hit' ? 'eHit' : fx === 'down' ? 'eDown' : fx === 'bite' ? 'eBite' : 'eFloat'}
                                style={{ position: 'absolute', left: '50%', top: 0, height: `${Math.min(100, 78 + floor * 3)}%`, transform: 'translateX(-50%)', filter: `hue-rotate(${(floor - 1) * 47}deg) drop-shadow(0 10px 24px rgba(76,29,149,.8))` }} />
                            <div style={{ position: 'absolute', left: '50%', bottom: 2, transform: 'translateX(-50%)', display: 'flex', gap: 5 }}>
                                {Array.from({ length: NEED }, (_, i) => <span key={i} style={{ width: 26, height: 7, borderRadius: 4, background: i < hp ? VIOLET : 'rgba(255,255,255,.15)', boxShadow: i < hp ? '0 0 8px rgba(167,139,250,.8)' : 'none', transition: 'background .3s' }} />)}
                            </div>
                            <img src={DEX_ART.get(partner) || FIRST_ART} alt="" onError={e => { e.currentTarget.style.visibility = 'hidden'; }} className={fx === 'hit' || fx === 'down' ? 'pLunge' : ''} style={{ position: 'absolute', left: 0, bottom: 0, width: 84, height: 84, objectFit: 'contain', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.6))' }} />
                            {fx === 'down' && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: serif, fontSize: 26, fontWeight: 900, color: GOLD, textShadow: '0 2px 12px rgba(0,0,0,.9)', animation: 'eaterPop .6s ease-out' }}>{floor}階の言葉喰いを たおした</div>}
                        </div>

                        {/* 砂時計 */}
                        <div style={{ height: 5, borderRadius: 99, background: 'rgba(255,255,255,.12)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${(left / TIME) * 100}%`, background: left < 5 ? RED : GOLD, transition: 'width .1s linear' }} />
                        </div>

                        {/* 喰われた文 */}
                        <div style={{ padding: '14px 14px 12px', borderRadius: 14, background: 'linear-gradient(170deg, #FBF5E6, #EFE3C6)', boxShadow: '0 12px 28px rgba(0,0,0,.45)' }}>
                            <div style={{ fontSize: 9.5, letterSpacing: 2, color: '#8A7550', marginBottom: 6 }}>喰われた一語は？　<span style={{ letterSpacing: 0 }}>Test {q.k.split('-')[0]} / No.{q.k.split('-')[1]}</span></div>
                            <Sentence s={q.s} fill={chosen === null ? null : q.c[q.a]} ok={chosen === q.a} />
                        </div>

                        {/* 4つの言葉 */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            {q.c.map((c, i) => {
                                const right = chosen !== null && i === q.a, wrong = chosen === i && i !== q.a;
                                return (
                                    <button key={i} data-choice={L[i]} onClick={() => answer(i)} disabled={chosen !== null}
                                        style={{ minHeight: 52, padding: '8px 10px', borderRadius: 12, textAlign: 'left', fontFamily: 'inherit', cursor: chosen === null ? 'pointer' : 'default', fontSize: 15, fontWeight: 800, color: INK, border: `1.5px solid ${right ? GREEN : wrong ? RED : 'rgba(246,200,95,.5)'}`, background: right ? 'rgba(22,101,52,.55)' : wrong ? 'rgba(159,18,57,.5)' : 'rgba(20,16,8,.82)', opacity: chosen !== null && !right && !wrong ? .45 : 1, transition: 'all .2s' }}>
                                        <span style={{ fontSize: 11, color: SUB, marginRight: 6 }}>({L[i]})</span>{c}
                                    </button>
                                );
                            })}
                        </div>

                        {/* 当てたとき: 一言と、開ける解説 */}
                        {chosen !== null && chosen === q.a && (
                            <div style={{ fontSize: 12, color: '#E8D9A8', lineHeight: 1.6 }}>
                                <b style={{ color: GREEN }}>取り戻した</b>　{q.t}　<span style={{ color: SUB }}>{q.jp}</span>
                            </div>
                        )}

                        {/* 外したとき: 解説を読んでから次へ */}
                        {open && chosen !== null && chosen !== q.a && (
                            <div data-explain style={{ padding: '12px 13px', borderRadius: 14, background: 'rgba(11,9,7,.92)', border: '1px solid rgba(248,113,113,.5)', fontSize: 12.5, lineHeight: 1.75, color: '#E8D9A8', animation: 'eaterPop .3s ease-out' }}>
                                <div style={{ fontWeight: 900, color: INK, marginBottom: 4 }}>{chosen < 0 ? '時間切れ。' : '噛まれた。'}正解は ({L[q.a]}) {q.c[q.a]}<span style={{ fontWeight: 400, color: SUB }}>　{q.cj[q.a]}</span></div>
                                {q.jp && <div style={{ color: SUB, marginBottom: 6 }}>{q.jp}</div>}
                                <div>{q.why}</div>
                                {chosen >= 0 && q.w[chosen] && <div style={{ marginTop: 6 }}><b style={{ color: RED }}>({L[chosen]}) {q.c[chosen]}</b> がちがう理由: {q.w[chosen]}</div>}
                                <button data-eater-next onClick={goOn} style={{ ...btnGold, marginTop: 10, width: '100%' }}>{hearts <= 0 ? '結果を見る' : 'わかった。次へ'}</button>
                            </div>
                        )}
                    </div>
                )}

                {view === 'end' && meter && (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 16 }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontFamily: serif, fontSize: 11, letterSpacing: 4, color: SUB }}>RESULT</div>
                            <div style={{ fontFamily: serif, fontSize: 46, fontWeight: 900, color: GOLD, lineHeight: 1.1 }}>{floor}階</div>
                            <div style={{ fontSize: 12.5, color: '#E8D9A8' }}>{answers.length}問中 {okN}問 取り戻した{floor >= rec.best && rec.runs > 1 ? '　いちばん上を更新' : ''}</div>
                        </div>
                        <div style={card}>
                            <div style={{ fontSize: 10, letterSpacing: 3, color: SUB }}>TOEIC 予想 <span style={{ letterSpacing: 0 }}>(試作)</span></div>
                            {meter.thin ? <div style={{ fontSize: 12.5, marginTop: 4 }}>まだ見積もり中。もう少し解くと出る。</div> : (
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 2 }}>
                                    <span style={{ fontFamily: serif, fontSize: 15, color: SUB }}>{meter.start}</span>
                                    <span style={{ color: SUB }}>→</span>
                                    <span style={{ fontFamily: serif, fontSize: 30, fontWeight: 900, color: GOLD }}>{meter.total}</span>
                                    <b style={{ fontFamily: serif, fontSize: 16, color: meter.total - meter.start >= 0 ? GREEN : RED }}>{meter.total - meter.start >= 0 ? '+' : '−'}{Math.abs(meter.total - meter.start)}</b>
                                </div>
                            )}
                            {stones > 0 && <div style={{ fontSize: 11.5, color: SUB, marginTop: 4 }}>石 +{stones}</div>}
                        </div>
                        {answers.some(a => !a.ok) && (
                            <div style={card}>
                                <div style={{ fontSize: 10, letterSpacing: 3, color: SUB, marginBottom: 4 }}>喰われたままの言葉</div>
                                {answers.filter(a => !a.ok).map(a => (
                                    <details key={a.q.k} style={{ borderTop: '1px solid rgba(255,255,255,.07)', padding: '7px 0' }}>
                                        <summary style={{ cursor: 'pointer', fontSize: 12.5, lineHeight: 1.6, listStyle: 'none' }}><b style={{ color: GOLD }}>{a.q.c[a.q.a]}</b><span style={{ color: SUB }}>　{a.q.t}　{a.q.s.replace(/-{3,}/, '____').slice(0, 48)}…</span></summary>
                                        <div style={{ fontSize: 12, lineHeight: 1.7, color: '#E8D9A8', marginTop: 4 }}>{a.q.jp && <div style={{ color: SUB }}>{a.q.jp}</div>}{a.q.why}</div>
                                    </details>
                                ))}
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button data-eater-again onClick={start} style={{ ...btnGold, flex: 1 }}>もう一度</button>
                            <a href="/score" style={{ ...btnLine, flex: 1 }}>伸びを見る</a>
                        </div>
                        <a href="/english/scorepass/12" style={{ ...btnLine, fontSize: 12 }}>模試を通しで解く (換算スコアが出る)</a>
                    </div>
                )}
            </div>
        </main>
    );
}

function Heart({ on }: { on: boolean }) {
    return <svg width="15" height="14" viewBox="0 0 24 22" aria-hidden><path d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill={on ? '#F87171' : 'rgba(255,255,255,.15)'} stroke={on ? '#FCA5A5' : 'none'} strokeWidth="1" /></svg>;
}

const chip: React.CSSProperties = { whiteSpace: 'nowrap', flexShrink: 0, padding: '5px 10px', borderRadius: 99, border: '1px solid rgba(255,246,200,.3)', background: 'rgba(11,9,7,.6)', color: INK, fontSize: 11.5, fontWeight: 800, textDecoration: 'none', fontFamily: 'inherit' };
const card: React.CSSProperties = { padding: '12px 14px', borderRadius: 14, border: '1px solid rgba(246,200,95,.4)', background: 'rgba(20,16,8,.88)' };
const btnGold: React.CSSProperties = { display: 'block', padding: '13px 0', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #F6C85F, #B8941E)', color: '#2A1F08', fontWeight: 900, fontSize: 15, textAlign: 'center', fontFamily: 'inherit', cursor: 'pointer', textDecoration: 'none' };
const btnLine: React.CSSProperties = { display: 'block', padding: '12px 0', borderRadius: 12, border: '1px solid rgba(255,246,200,.35)', color: INK, fontWeight: 800, fontSize: 14, textAlign: 'center', textDecoration: 'none', background: 'rgba(11,9,7,.5)' };
const CSS = `
@keyframes eaterFloat{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-8px)}}
@keyframes eaterHit{0%{transform:translate(-50%,0)}20%{transform:translate(calc(-50% + 14px),-4px) rotate(6deg);filter:brightness(2.2)}45%{transform:translate(calc(-50% - 10px),0) rotate(-4deg)}100%{transform:translate(-50%,0)}}
@keyframes eaterDown{0%{transform:translate(-50%,0) scale(1);opacity:1}30%{transform:translate(-50%,-6px) scale(1.12);filter:brightness(2.5)}100%{transform:translate(-50%,20px) scale(.2) rotate(40deg);opacity:0}}
@keyframes eaterBite{0%{transform:translate(-50%,0) scale(1)}35%{transform:translate(-50%,26px) scale(1.25)}100%{transform:translate(-50%,0) scale(1)}}
@keyframes pLunge{0%{transform:translate(0,0)}35%{transform:translate(90px,-40px) scale(1.15)}100%{transform:translate(0,0)}}
@keyframes eaterGap{0%,100%{box-shadow:0 0 6px rgba(167,139,250,.6)}50%{box-shadow:0 0 16px rgba(167,139,250,1)}}
@keyframes eaterFill{from{transform:scale(1.4);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes eaterPop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes eaterRise{from{transform:translateY(8px);opacity:0}to{transform:translateY(0);opacity:1}}
.eFloat{animation:eaterFloat 2.6s ease-in-out infinite}
.eHit{animation:eaterHit .5s ease-out}
.eDown{animation:eaterDown 1.1s ease-in forwards}
.eBite{animation:eaterBite .45s ease-out}
.pLunge{animation:pLunge .45s ease-out}
`;
