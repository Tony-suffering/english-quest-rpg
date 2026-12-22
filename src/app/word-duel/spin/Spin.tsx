'use client';

import { BACK } from '@/app/word-duel/backBtn';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { playSfx, loadSfx } from '@/app/english/duel/DuelGame';
import { track } from '@/lib/duel-track';
import { burst, confetti, word as fxWord, rim, shake, fxEl } from '../quest/Fx';
import Reels, { rollSlot, type ReelsHandle, type Sym } from './Reels';

/**
 * 単語スロット。1問 = 1回転。
 *   問題が出た時点で「保留」の色が決まる(白 → 青 → 緑 → 赤 → 金 → 虹)。色が上なほど、当てたときに大当たりしやすい
 *   当てる → 3つの窓がまわる → そろえば大当たり(そのモンスターが手に入る) → 確変(8回、保留の色が1段あがる)
 *   2つそろうとリーチ。スーパーリーチでは相棒が横切る。外れたあとに「復活」することがある
 *   外す → まわらない。その語は3問あとに「リベンジ」で戻る。リベンジは赤保留から(外した語がいちばん熱い)
 *   天井: 30回まわして大当たりが無ければ、次は虹(確定)。残りの回数は上にいつも出す
 *   コイン: 回すたびにたまる。60枚で、いまの保留を1段あげられる
 * 旅の中(journey)では、その土地の子がそろい、そろった子は旅の仲間になる。
 * 記録は端末の中(duel:spin:v1)。
 */
type W = { i: string; w: string; j: string; b: number; p: string; l: string; lj: string };
type M = { id: string; name: string; type: string; rarity: string; art: string | null };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: M[] };
const MONS = D.mons;
const BY: Record<string, M> = Object.fromEntries(MONS.map(m => [m.id, m]));
const img = (m: M) => m.art || `/monster/${m.id}.webp`;
const sym = (m: M): Sym => ({ id: m.id, img: img(m) });
const RANK: Record<string, { ja: string; w: number; c: string }> = {
    common: { ja: 'ノーマル', w: 52, c: '#C9BB94' }, uncommon: { ja: 'レア', w: 33, c: '#5CC8F5' }, rare: { ja: '激レア', w: 10, c: '#C084FC' },
    partner: { ja: '相棒', w: 4, c: '#F6C85F' }, legend: { ja: '伝説', w: .9, c: '#FB7185' }, myth: { ja: '幻', w: .1, c: '#FFFFFF' },
};
/** 保留の色。pj = 当てたときの大当たりの確率 / pr = 外れのときにリーチまで行く確率 */
const HEAT = [
    { ja: '白', c: '#F5F1E6', glow: 'rgba(255,255,255,.5)', pj: .02, pr: .08, star: 1 },
    { ja: '青', c: '#5CC8F5', glow: 'rgba(92,200,245,.8)', pj: .06, pr: .18, star: 2 },
    { ja: '緑', c: '#4ADE80', glow: 'rgba(74,222,128,.8)', pj: .16, pr: .4, star: 3 },
    { ja: '赤', c: '#EF4444', glow: 'rgba(239,68,68,.9)', pj: .5, pr: .8, star: 4 },
    { ja: '金', c: '#F6C85F', glow: 'rgba(246,200,95,1)', pj: .85, pr: 1, star: 5 },
    { ja: '虹', c: 'conic-gradient(#EF4444, #F59E0B, #FACC15, #4ADE80, #5CC8F5, #A78BFA, #EF4444)', glow: 'rgba(255,255,255,1)', pj: 1, pr: 1, star: 5 },
];
const BANDS = [500, 600, 700, 800, 900];
const KEY = 'duel:spin:v1';
const CEIL = 30, FEVER = 8, UP_COST = 60;
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
type Save = { band: number; coins: number; mons: Record<string, number>; pity: number; spins: number; jack: number; best: number; ok: Record<string, number> };
const fresh = (): Save => ({ band: 600, coins: 0, mons: {}, pity: 0, spins: 0, jack: 0, best: 0, ok: {} });
const rnd = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function prize(from: M[], fever: boolean, owned: string[]): M {
    const pool = from.map(m => ({ m, w: (RANK[m.rarity]?.w ?? 1) * (fever && ['rare', 'partner', 'legend', 'myth'].includes(m.rarity) ? 2.5 : 1) * (owned.includes(m.id) ? 1 : 3) / Math.max(1, from.filter(x => x.rarity === m.rarity).length) }));
    let t = Math.random() * pool.reduce((s, p) => s + p.w, 0);
    for (const p of pool) { t -= p.w; if (t <= 0) return p.m; }
    return pool[0].m;
}
type Q = { w: W; choices: string[]; hot: boolean; heat: number };
export type Journey = { band: number; pool: string[]; owned: string[]; lead?: string; onJack: (id: string) => void; onExit: () => void; exitLabel?: string; hint?: string };

export default function Spin({ journey }: { journey?: Journey }) {
    const [words, setWords] = useState<W[] | null>(null);
    const [save, setSave] = useState<Save>(fresh);
    const [ready, setReady] = useState(false);
    const [q, setQ] = useState<Q | null>(null);
    const [pick, setPick] = useState<string | null>(null);
    const [phase, setPhase] = useState<'ask' | 'wrong' | 'spin' | 'jack'>('ask');
    const [combo, setCombo] = useState(0);
    const [fever, setFever] = useState(0);
    const [got, setGot] = useState<{ m: M; isNew: boolean; n: number } | null>(null);
    const [mute, setMute] = useState(false);
    const [book, setBook] = useState(false);
    const turn = useRef(0);
    const revenge = useRef<{ id: string; due: number }[]>([]);
    const recent = useRef<string[]>([]);
    const timers = useRef<number[]>([]);
    const reels = useRef<ReelsHandle | null>(null);
    const reelBox = useRef<HTMLDivElement | null>(null);
    const root = useRef<HTMLDivElement | null>(null);
    const sx = useCallback((n: string) => { if (!mute) playSfx(n); }, [mute]);
    const band = journey?.band ?? save.band;
    // 窓に流れる絵: 旅の中はその土地の子、外では毎回ちがう12体
    const poolKey = journey ? journey.pool.join(',') : '';
    const from = useMemo(() => (poolKey ? poolKey.split(',').map(k => BY[k]).filter(Boolean) : MONS), [poolKey]);
    // 最初の描画はサーバーと同じ並び(混ぜるのは画面に出てから)
    const [mixed, setMixed] = useState(false);
    useEffect(() => { setMixed(true); }, []);
    const strip = useMemo(() => { const all = MONS.filter(m => m.rarity !== 'myth'); return (poolKey ? from : (mixed ? shuffle(all) : all).slice(0, 12)).map(sym); }, [poolKey, from, mixed]);
    const cutin = journey?.lead && BY[journey.lead] ? img(BY[journey.lead]) : img(MONS[0]);
    const jr = useRef(journey); jr.current = journey;

    useEffect(() => {
        try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) setSave({ ...fresh(), ...s }); setMute(localStorage.getItem('duel:quest:mute:v1') === '1'); } catch { /* 記録なしで始める */ }
        setReady(true); track(jr.current ? 'quest' : 'spin', jr.current ? 'q_slot' : 's_open');
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: W[] }) => setWords(d.words)).catch(() => setWords([]));
        const on = () => loadSfx(); window.addEventListener('pointerdown', on, { once: true });
        const ts = timers.current;
        return () => { ts.forEach(t => window.clearTimeout(t)); };
    }, []);
    const persist = (n: Save) => { saveRef.current = n; setSave(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* 保存できなくても続く */ } };
    const later = (f: () => void, ms: number) => { const t = window.setTimeout(f, ms); timers.current.push(t); return t; };

    const pool = useMemo(() => (words || []).filter(w => w.b === band), [words, band]);
    const saveRef = useRef(save); saveRef.current = save;
    const feverRef = useRef(fever); feverRef.current = fever;
    const comboRef = useRef(combo); comboRef.current = combo;
    const ask = useCallback(() => {
        if (!pool.length) return;
        turn.current += 1;
        const due = revenge.current.find(r => r.due <= turn.current);
        let w: W | undefined; let hot = false;
        if (due) { w = pool.find(x => x.i === due.id) || (words || []).find(x => x.i === due.id); revenge.current = revenge.current.filter(r => r !== due); hot = !!w; }
        if (!w) { const c = pool.filter(x => !recent.current.includes(x.i)); w = rnd(c.length ? c : pool); }
        recent.current = [...recent.current, w.i].slice(-24);
        const same = pool.filter(x => x.i !== w!.i && x.j !== w!.j && x.p === w!.p), any = pool.filter(x => x.i !== w!.i && x.j !== w!.j);
        // 同じ意味の語が2つ並ばないように(submit / hand in など、同じ訳の語が帯の中にある)
        const others = [...new Set(shuffle(same.length >= 2 ? same : any).map(x => x.j))].slice(0, 2);
        // 保留の色
        let heat: number;
        if (saveRef.current.pity + 1 >= CEIL) heat = 5;
        else {
            const r = Math.random();
            heat = r < .015 ? 4 : r < .065 ? 3 : r < .2 ? 2 : r < .48 ? 1 : 0;
            if (hot) heat = Math.max(heat, Math.random() < .2 ? 4 : 3);
            if (comboRef.current >= 5 && heat === 0) heat = 1;
            if (feverRef.current > 0) heat = Math.min(4, heat + 1);
        }
        if (heat >= 3) later(() => { sx('ward'); rim(HEAT[heat].glow, 600); }, 60);
        setQ({ w, choices: shuffle([w.j, ...others]), hot, heat }); setPick(null); setPhase('ask');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pool, words, sx]);
    useEffect(() => { if (ready && pool.length && !q) ask(); }, [ready, pool, q, ask]);
    const setBand = (b: number) => { if (phase !== 'ask' || pick) return; persist({ ...save, band: b }); revenge.current = []; setQ(null); };
    const heatUp = () => { if (!q || pick || phase !== 'ask' || q.heat >= 4 || save.coins < UP_COST) return; persist({ ...save, coins: save.coins - UP_COST }); setQ({ ...q, heat: q.heat + 1 }); sx('heal'); rim(HEAT[q.heat + 1].glow, 500); track(journey ? 'quest' : 'spin', 's_heatup'); };

    const spin = async (cur: Q, nCombo: number) => {
        const inFever = feverRef.current > 0;
        const j = jr.current;
        const owned = j ? j.owned : Object.keys(saveRef.current.mons);
        const a = prize(from, inFever, owned);
        const h = HEAT[cur.heat];
        const res = rollSlot(strip.some(s => s.id === a.id) ? strip : [...strip, sym(a)], Math.min(1, h.pj + Math.min(nCombo, 10) * .006), h.pr, sym(a));
        setPhase('spin');
        await reels.current?.run(res);
        const jack = res.kind === 'jack';
        const s1 = saveRef.current;
        const have = j ? (j.owned.includes(a.id) ? 1 : 0) : (s1.mons[a.id] || 0);
        persist({ ...s1, spins: s1.spins + 1, pity: jack ? 0 : s1.pity + 1, coins: s1.coins + (jack ? 50 : 1 + Math.min(nCombo, 9)), jack: s1.jack + (jack ? 1 : 0), best: Math.max(s1.best, nCombo), mons: jack ? { ...s1.mons, [a.id]: (s1.mons[a.id] || 0) + 1 } : s1.mons, ok: { ...s1.ok, [cur.w.i]: (s1.ok[cur.w.i] || 0) + 1 } });
        if (jack) {
            setPhase('jack'); setGot({ m: a, isNew: !have, n: have + 1 }); sx('win'); track(j ? 'quest' : 'spin', j ? 'q_slot_jack' : 's_jack');
            const el = fxEl(a.type);
            if (reelBox.current) burst(reelBox.current, el, 3, '大当たり');
            confetti(el, 60); shake(root.current, 3);
            setFever(f => (f > 0 ? f + 3 : FEVER));
            j?.onJack(a.id);
        } else {
            if (res.kind === 'reach' && reelBox.current) { const r = reelBox.current.getBoundingClientRect(); fxWord(r.left + r.width / 2, r.top + r.height / 2, 'おしい', '#E8D9A8', '#5A4A20', 1); sx('die'); }
            if (inFever) setFever(f => Math.max(0, f - 1));
            later(ask, res.kind === 'reach' ? 800 : 300);
        }
    };

    const answer = (c: string) => {
        if (!q || pick || phase !== 'ask') return;
        setPick(c);
        if (c === q.w.j) {
            const n = combo + 1; setCombo(n); sx('hit');
            if (save.spins === 0) track(journey ? 'quest' : 'spin', 's_first');
            later(() => { void spin(q, n); }, 220);
        } else {
            setCombo(0); sx('die'); setPhase('wrong'); rim('rgba(220,38,38,.6)', 420);
            revenge.current = [...revenge.current.filter(r => r.id !== q.w.i), { id: q.w.i, due: turn.current + 3 }];
        }
    };
    const next = () => { setGot(null); ask(); };

    const owned = journey ? journey.owned.filter(k => journey.pool.includes(k)).length : Object.keys(save.mons).length;
    const total = journey ? journey.pool.length : MONS.length;
    const left = Math.max(1, CEIL - save.pity);
    const feverOn = fever > 0;
    const h = q ? HEAT[q.heat] : HEAT[0];
    return (
        <div ref={root} data-spin style={{ minHeight: '100vh', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', background: feverOn ? 'radial-gradient(ellipse at 50% 0%, #7A2A0A 0%, #2A0E05 55%, #0B0503 100%)' : 'radial-gradient(ellipse at 50% 0%, #2B2140 0%, #14101F 55%, #08060C 100%)', transition: 'background .6s', overflow: 'hidden', position: 'relative' }}>
            <style>{CSS}</style>
            {feverOn && <div aria-hidden style={{ position: 'absolute', left: '-50%', right: '-50%', top: '-30%', height: '110vh', background: 'repeating-conic-gradient(from 0deg at 50% 40%, rgba(246,200,95,.10) 0 8deg, transparent 8deg 16deg)', animation: 'sp-turn 14s linear infinite', pointerEvents: 'none' }} />}
            <div style={{ position: 'relative', maxWidth: 460, margin: '0 auto', padding: '10px 14px 26px', boxSizing: 'border-box' }}>
                {/* 上: 帯・図鑑・音 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {journey ? <button data-exit disabled={phase === 'spin'} onClick={() => { if (phase !== 'spin') journey.onExit(); }} style={{ ...BACK, opacity: phase === 'spin' ? .45 : 1 }}>{journey.exitLabel || '野原へ戻る'}</button> : (
                        <div style={{ display: 'flex', gap: 4, flex: 1, minWidth: 0 }}>
                            {BANDS.map(b => <button key={b} onClick={() => setBand(b)} style={{ flex: 1, minWidth: 0, border: `1px solid ${b === save.band ? GOLD : 'rgba(255,246,200,.25)'}`, background: b === save.band ? 'rgba(246,200,95,.22)' : 'rgba(0,0,0,.35)', color: b === save.band ? GOLD : '#C9BB94', borderRadius: 99, padding: '5px 0', fontSize: 12, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' }}>{b}</button>)}
                        </div>
                    )}
                    {journey && <div style={{ flex: 1, minWidth: 0, textAlign: 'center', fontFamily: serif, fontWeight: 900, fontSize: 'min(15px, 3.6vw)', letterSpacing: 2, whiteSpace: 'nowrap' }}>言の葉スロット</div>}
                    <button data-book onClick={() => setBook(true)} style={chip}>{journey ? 'この土地' : '図鑑'} {owned}/{total}</button>
                    <button onClick={() => { const m = !mute; setMute(m); try { localStorage.setItem('duel:quest:mute:v1', m ? '1' : '0'); } catch { /* 同上 */ } }} style={chip}>{mute ? '音 OFF' : '音 ON'}</button>
                </div>
                {journey?.hint && <div data-hint style={{ marginTop: 8, padding: '7px 10px', borderRadius: 10, border: `1px solid ${GOLD}`, background: 'rgba(20,14,4,.75)', textAlign: 'center', fontSize: 13, fontWeight: 900, color: '#FFF6C8' }}>{journey.hint}</div>}

                {/* 天井・確変・連続・コイン */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0 14px' }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 800, color: '#E8D9A8', marginBottom: 3 }}>
                            <span>{feverOn ? <b style={{ color: '#FFD76A' }}>確変中 あと {fever}回</b> : `${save.spins}回まわした ・ 大当たり ${save.jack}`}</span>
                            <span data-ceil>確定まで あと <b style={{ color: GOLD, fontSize: 13 }}>{left}</b></span>
                        </div>
                        <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,246,200,.12)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${(save.pity / CEIL) * 100}%`, background: 'linear-gradient(90deg, #8A6A1C, #F6C85F, #FFF6C8)', transition: 'width .4s', boxShadow: `0 0 10px ${GOLD}` }} />
                        </div>
                    </div>
                    <div data-combo style={{ ...stat, borderColor: combo >= 3 ? '#FB923C' : 'rgba(255,246,200,.25)', background: combo >= 3 ? 'rgba(251,146,60,.2)' : 'rgba(0,0,0,.35)' }}>
                        <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 17, lineHeight: 1, color: combo >= 3 ? '#FDBA74' : '#FFF8E2' }}>{combo}</div>
                        <div style={{ fontSize: 9.5, fontWeight: 800, color: '#C9BB94' }}>連続</div>
                    </div>
                    <div data-coins style={stat}>
                        <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 17, lineHeight: 1, color: GOLD }}>{save.coins}</div>
                        <div style={{ fontSize: 9.5, fontWeight: 800, color: '#C9BB94' }}>コイン</div>
                    </div>
                </div>

                {/* 台 */}
                <div ref={reelBox}><Reels ref={reels} strip={strip} size={104} cutin={cutin} sfx={sx} /></div>

                {/* 単語と3択 */}
                {q && phase !== 'jack' && (
                    <div key={q.w.i + turn.current} style={{ marginTop: 14, animation: 'sp-in .25s ease-out both', opacity: phase === 'spin' ? .4 : 1, transition: 'opacity .2s' }}>
                        <div style={{ position: 'relative', textAlign: 'center', padding: '12px 12px 12px', borderRadius: 16, background: 'rgba(11,9,7,.78)', border: `2px solid ${q.heat >= 1 ? (q.heat === 5 ? '#fff' : h.c) : 'rgba(246,200,95,.7)'}`, boxShadow: q.heat >= 2 ? `0 0 26px ${h.glow}` : undefined, animation: q.heat >= 3 && phase === 'ask' ? 'sp-hot .7s ease-in-out infinite' : undefined }}>
                            {/* 保留 */}
                            <div data-heat={q.heat} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                                <span style={{ width: 18, height: 18, borderRadius: '50%', background: h.c, boxShadow: `0 0 12px ${h.glow}, inset 0 -3px 5px rgba(0,0,0,.3)`, border: '1.5px solid rgba(255,255,255,.8)', animation: q.heat >= 2 ? 'sp-orb .6s ease-in-out infinite' : undefined }} />
                                <span style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: 2, color: q.heat === 5 ? '#fff' : q.heat ? h.c : '#E8D9A8' }}>{q.hot ? 'リベンジ ・ ' : ''}{h.ja}保留 <span style={{ letterSpacing: 0 }}>{'★'.repeat(h.star)}<span style={{ opacity: .3 }}>{'★'.repeat(5 - h.star)}</span></span></span>
                            </div>
                            <div data-word style={{ fontFamily: serif, fontWeight: 900, fontSize: q.w.w.length > 13 ? 30 : 40, lineHeight: 1.15, margin: '4px 0 0', color: '#FFFDF2' }}>{q.w.w}</div>
                            {phase === 'ask' && !pick && <div style={{ fontSize: 11, color: '#C9BB94', marginTop: 3 }}>{q.heat === 5 ? '当てれば、確定' : q.heat >= 3 ? '当てれば、熱い' : '当てると、まわる'}</div>}
                            {phase === 'wrong' && <div style={{ marginTop: 6 }}>
                                <div style={{ fontSize: 16, fontWeight: 900, color: '#FCA5A5' }}>{q.w.j}</div>
                                <div style={{ fontSize: 12.5, lineHeight: 1.5, color: '#E8D9A8', marginTop: 4 }}>{q.w.l}<br /><span style={{ color: '#C9BB94' }}>{q.w.lj}</span></div>
                                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#FECACA', marginTop: 6 }}>この語は 3問あとに戻ってくる。そのときは赤保留から</div>
                            </div>}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                            {q.choices.map(c => {
                                const right = c === q.w.j, mine = pick === c;
                                const st: React.CSSProperties = !pick ? { borderColor: 'rgba(246,200,95,.75)', background: 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98))' }
                                    : right ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, rgba(21,128,61,.95), rgba(6,60,26,.98))' }
                                        : mine ? { borderColor: '#EF4444', background: 'linear-gradient(180deg, rgba(153,27,27,.95), rgba(69,10,10,.98))' } : { borderColor: 'rgba(255,246,200,.2)', background: 'rgba(20,14,4,.7)', opacity: .5 };
                                return <button key={c} data-choice={process.env.NODE_ENV !== 'production' ? (right ? 'right' : 'wrong') : undefined} disabled={!!pick} onClick={() => answer(c)} style={{ border: '2px solid', borderRadius: 14, padding: '14px 12px', color: '#fff', fontSize: 17, fontWeight: 800, lineHeight: 1.35, cursor: pick ? 'default' : 'pointer', fontFamily: 'inherit', ...st }}>{c}</button>;
                            })}
                        </div>
                        {phase === 'ask' && !pick && q.heat < 4 && save.coins >= UP_COST && <button data-heatup onClick={heatUp} style={{ ...chip, display: 'block', width: '100%', marginTop: 10, padding: '9px 10px', fontSize: 12.5, borderColor: HEAT[q.heat + 1].c, color: '#FFF8E2' }}>コイン {UP_COST}枚で、保留を {HEAT[q.heat + 1].ja} にあげる</button>}
                        {phase === 'wrong' && <button data-next onClick={ask} style={{ ...cta, marginTop: 10 }}>つぎの語へ</button>}
                    </div>
                )}

                {/* 大当たり */}
                {phase === 'jack' && got && (
                    <div data-jack style={{ marginTop: 14, textAlign: 'center', padding: '16px 14px 16px', borderRadius: 18, background: 'linear-gradient(180deg, rgba(58,42,16,.96), rgba(20,14,4,.98))', border: `2px solid ${RANK[got.m.rarity]?.c || GOLD}`, boxShadow: `0 0 40px ${RANK[got.m.rarity]?.c || GOLD}66`, animation: 'sp-in .35s cubic-bezier(.2,1.4,.4,1) both' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, letterSpacing: 8, color: '#FFF6C8', textShadow: `0 0 24px ${GOLD}` }}>大当たり</div>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img(got.m)} alt="" style={{ width: 150, height: 150, objectFit: 'contain', margin: '4px auto 0', display: 'block', filter: `drop-shadow(0 0 22px ${RANK[got.m.rarity]?.c || GOLD})`, animation: 'sp-float 2.4s ease-in-out infinite' }} />
                        <div style={{ display: 'inline-block', marginTop: 2, padding: '1px 12px', borderRadius: 99, background: RANK[got.m.rarity]?.c || GOLD, color: '#1A1206', fontSize: 11.5, fontWeight: 900 }}>{RANK[got.m.rarity]?.ja}{got.isNew ? ' ・ はじめて' : journey ? ' ・ 経験になった' : ` ・ ${got.n}体目`}</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, margin: '4px 0 2px' }}>{got.m.name}{journey && got.isNew ? ' が仲間になった' : ''}</div>
                        <div style={{ fontSize: 12.5, color: '#FFD76A', fontWeight: 800, marginBottom: 10 }}>確変 ・ あと {fever}回、保留の色が1段あがる ・ コイン +50</div>
                        <button data-next onClick={next} style={cta}>つづける</button>
                    </div>
                )}
                {!q && <p style={{ textAlign: 'center', marginTop: 40, color: '#C9BB94' }}>読みこんでいる</p>}
                <p style={{ fontSize: 10, color: 'rgba(255,246,200,.4)', lineHeight: 1.6, margin: '22px 0 0', textAlign: 'center' }}>お金はかからない。コインは遊びの中だけのもの。問題はすべて自作。TOEIC is a registered trademark of ETS. This product is not endorsed or approved by ETS.</p>
            </div>

            {/* 図鑑 */}
            {book && (
                <div onClick={() => setBook(false)} style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(5,4,8,.92)', overflowY: 'auto', padding: '16px 12px 30px' }}>
                    <div style={{ maxWidth: 460, margin: '0 auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
                            <b style={{ fontFamily: serif, fontSize: 20 }}>{journey ? 'この土地の子' : '図鑑'} {owned} / {total}</b>
                            <span style={{ fontSize: 12, color: '#C9BB94' }}>押すと閉じる</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
                            {from.map(m => { const n = journey ? (journey.owned.includes(m.id) ? 1 : 0) : save.mons[m.id] || 0; return (
                                <div key={m.id} style={{ aspectRatio: '1', borderRadius: 9, background: n ? 'rgba(255,246,200,.1)' : 'rgba(255,255,255,.04)', border: `1px solid ${n ? RANK[m.rarity]?.c || GOLD : 'rgba(255,255,255,.08)'}`, position: 'relative', overflow: 'hidden' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={img(m)} alt="" loading="lazy" style={{ position: 'absolute', inset: '6%', width: '88%', height: '88%', objectFit: 'contain', filter: n ? undefined : 'brightness(0) opacity(.35)' }} />
                                    {n > 1 && <span style={{ position: 'absolute', right: 2, bottom: 1, fontSize: 9.5, fontWeight: 900, color: GOLD }}>x{n}</span>}
                                </div>
                            ); })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const chip: React.CSSProperties = { flex: 'none', border: '1px solid rgba(255,246,200,.3)', background: 'rgba(0,0,0,.4)', color: '#E8D9A8', borderRadius: 99, padding: '5px 10px', fontSize: 11, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' };
const stat: React.CSSProperties = { flex: 'none', minWidth: 50, textAlign: 'center', padding: '3px 7px', borderRadius: 10, border: '1px solid rgba(255,246,200,.25)', background: 'rgba(0,0,0,.35)' };
const cta: React.CSSProperties = { display: 'block', width: '100%', border: '2px solid #FFF6C8', borderRadius: 16, padding: '14px 12px', background: 'linear-gradient(180deg, #F6C85F, #B8841E)', color: '#2A1F08', fontSize: 17, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit' };
const CSS = `
@keyframes sp-in { from { opacity: 0; transform: translateY(12px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes sp-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes sp-turn { to { transform: rotate(360deg); } }
@keyframes sp-orb { 0%,100% { transform: scale(1); } 50% { transform: scale(1.3); } }
@keyframes sp-hot { 0%,100% { transform: scale(1); } 50% { transform: scale(1.015); } }
`;
