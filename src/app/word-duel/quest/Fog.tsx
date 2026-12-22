'use client';
/**
 * 霧の主との戦い(2026-12-22)。決まりと数字は fogRules.ts。
 * 文は霧の中。語を押してめくる。めくるたび・時間がたつたび 息が減り、残った息が攻撃の強さになる。
 * 霧があるうちに外したら、霧が晴れて もう一度だけ答えられる(TOEIC 予想に入るのは この2回目。半分だけ見た答えで点を下げない)。
 */
import { BACK } from '@/app/word-duel/backBtn';
import { useEffect, useMemo, useRef, useState } from 'react';
import { logItem, measure, record } from '@/components/toeic/scoreMeter';
import { strike, burst, confetti, fxEl, rim, shake } from './Fx';
import { snd } from './FxSound';
import { ScoreMove } from './LastLine';
import { fetchP5, loadP5, noteP5, type P5 } from './part5';
import { ALL_HP, BREATH, FOE_HP, HEARTS, LORDS, SECOND_HIT, cut, drainOf, fogQs, hitOf, isTime, loadFog, lordOfType, meetFog, openAt0, openBy, sharpOf, winFog, type Lord } from './fogRules';

const GOLD = '#F6C85F', VIOLET = '#C4B5FD', GREEN = '#4ADE80', RED = '#F87171', INK = '#FFF8E2', SUB = '#C9BB94';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', num = '"Arial Black", Arial, sans-serif';
export type FogMon = { name: string; img: string; el: string; color: string; had: boolean };
export type FogWin = { t: string; rank: number; star: number; k: string; stones: number };
type Phase = 'board' | 'intro' | 'read' | 'second' | 'after' | 'end';

export default function Fog({ start, bg, me, monOf, onWin, onClose, mute }: { /** 主の型。無ければ 7体の表から */ start: string | null; bg: string; me: { name: string; img: string; el: string }; monOf: (k: string) => FogMon; onWin: (w: FogWin) => void; onClose: () => void; mute: boolean }) {
    const [bank, setBank] = useState<P5[]>([]), [fail, setFail] = useState(false), [log, setLog] = useState(loadFog);
    const [phase, setPhase] = useState<Phase>(start ? 'intro' : 'board'), [who, setWho] = useState<string>(start || LORDS[0].t);   // 'all' = 霧の会議
    const [rank, setRank] = useState(() => Math.min(2, loadFog().star[start || ''] || 0));
    const [list, setList] = useState<P5[]>([]), [at, setAt] = useState(0), [hp, setHp] = useState(100), [heart, setHeart] = useState(HEARTS);
    const [breath, setBreath] = useState(BREATH), [open, setOpen] = useState<Set<number>>(new Set());
    const [first, setFirst] = useState<number | null>(null), [pick, setPick] = useState<number | null>(null), [note, setNote] = useState<{ t: string; s: string; bad?: boolean } | null>(null);
    const [score, setScore] = useState<{ from: number; to: number } | null>(null), [win, setWin] = useState<FogWin | null>(null), [say, setSay] = useState('');
    const [stat, setStat] = useState({ n: 0, ok: 0, sharp: 0, best: 0 });
    const foe = useRef<HTMLImageElement>(null), mine = useRef<HTMLImageElement>(null), root = useRef<HTMLDivElement>(null), begin = useRef<{ total: number; thin: boolean }>({ total: 0, thin: true });
    const timers = useRef<number[]>([]), later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); }, sx = (n: string, v = .8) => { if (!mute) snd(n, 0, { vol: v }); };
    useEffect(() => { const t = timers.current; fetchP5().then(setBank).catch(() => setFail(true)); return () => t.forEach(x => window.clearTimeout(x)); }, []);

    const all = who === 'all', q = list[at], lord: Lord = (all ? q && lordOfType(q.t) : lordOfType(who)) || LORDS[0], mon = monOf(lord.k), x = useMemo(() => (q ? cut(q) : null), [q]);
    const maxHp = all ? ALL_HP : FOE_HP[rank], full = !!x && open.size >= x.toks.length - 1;
    const sharpNow = !!x && breath > 0 && sharpOf(lord.twist, x, open), power = hitOf(breath, sharpNow);

    const deal = (qs: P5[], i: number) => {
        const n = qs[i]; if (!n) return; const l = lordOfType(n.t) || LORDS[0];
        setAt(i); setBreath(BREATH); setOpen(openAt0(l.twist, cut(n))); setFirst(null); setPick(null); setNote(null); setSay(''); setPhase('read'); sx('wind', .5);
    };
    const fight = () => {
        if (!bank.length) return;
        const seen = loadP5().seen, qs = all ? LORDS.map(l => fogQs(bank, l.t, 1, seen, 4)).flatMap(a => a).sort(() => Math.random() - .5) : fogQs(bank, who, rank, seen, 14);
        begin.current = measure(); meetFog(who); setList(qs); setHp(maxHp); setHeart(HEARTS); setStat({ n: 0, ok: 0, sharp: 0, best: 0 }); setWin(null); setScore(null); deal(qs, 0);
    };
    // 時間がたつと息が減る。画面を離れている間は止める
    useEffect(() => {
        if (phase !== 'read' || breath <= 0) return;
        const step = drainOf(lord.twist, all ? 1 : rank) * 1000; let left = step;
        const t = window.setInterval(() => { if (document.hidden) return; left -= 100; if (left <= 0) { window.clearInterval(t); setBreath(b => Math.max(0, b - 1)); } }, 100);
        return () => window.clearInterval(t);
    }, [phase, breath, lord.twist, rank, all]);
    // 息が尽きると 霧は全部晴れる
    useEffect(() => { if (phase === 'read' && breath <= 0 && x) setOpen(new Set(x.toks.map((_, i) => i).filter(i => i !== x.gap))); }, [breath, phase, x]);
    const peel = (i: number) => {
        if (phase !== 'read' || !x) return;
        const r = openBy(lord.twist, x, open, i); if (!r) { if (!open.has(i)) sx('tick', .4); return; }
        sx('whoosh', .45); setBreath(b => Math.max(0, b - r.cost)); setOpen(o => new Set([...o, ...r.add]));
        if (lord.twist === 'close') { const k = at; later(() => setOpen(o => { if (atRef.current !== k || phRef.current !== 'read' || brRef.current <= 0) return o; const n = new Set(o); r.add.forEach(j => n.delete(j)); return n; }), 4000); }
    };
    const atRef = useRef(at), phRef = useRef(phase), brRef = useRef(breath); atRef.current = at; phRef.current = phase; brRef.current = breath;

    const settle = (ok: boolean, dmg: number, h: number) => {
        if (!q) return; logItem(q.k, q.p, ok); noteP5(q.k, ok); record(measure());
        setStat(s => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0), sharp: s.sharp, best: Math.max(s.best, dmg) }));
        setHp(v => Math.max(0, v - dmg)); setHeart(h);
    };
    const answer = (i: number) => {
        if (!q || !x || (phase !== 'read' && phase !== 'second') || i === first) return;
        const ok = i === q.a, el = fxEl(me.el), clear = new Set(x.toks.map((_, j) => j).filter(j => j !== x.gap));
        if (ok) {
            const dmg = phase === 'second' ? SECOND_HIT : power, sharp = phase === 'read' && sharpNow;
            setPick(i); settle(true, dmg, heart); setOpen(clear); setPhase('after'); setSay(lord.hurt);
            if (sharp) { setStat(s => ({ ...s, sharp: s.sharp + 1 })); rim(GOLD, 600); }
            setNote({ t: phase === 'second' ? '言い直した' : sharp ? '目のつけ所' : breath <= 0 ? '読み切った' : '命中', s: `${dmg}` });
            sx(dmg >= 40 ? 'crit' : 'slash'); strike(mine.current, foe.current, el, { power: dmg >= 40 ? 3 : dmg >= 22 ? 2 : 1, text: String(dmg), root: root.current });
            return;
        }
        sx('weak'); setSay(lord.eat); shake(root.current, 1); strike(foe.current, mine.current, fxEl(mon.el), { power: 2, hurt: true, root: root.current });
        if (phase === 'read' && !full) { setFirst(i); setHeart(h => h - 1); setOpen(clear); setPhase('second'); setNote({ t: '霧が晴れた。もう一度', s: '', bad: true }); return; }
        setPick(i); settle(false, 0, phase === 'read' ? heart - 1 : heart); setPhase('after'); setNote({ t: 'はずれ', s: '', bad: true });
    };
    const next = () => {
        if (phase !== 'after') return;
        if (hp <= 0 || heart <= 0) {
            const m = measure(); if (!m.thin && !begin.current.thin) setScore({ from: begin.current.total, to: m.total });
            if (hp <= 0) {
                const star = winFog(who, rank), w: FogWin = { t: who, rank, star, k: all ? '' : lord.k, stones: all ? (star ? 100 : 10) : star ? [20, 40, 60][rank] : 5 };
                setWin(w); onWin(w); sx('kill'); if (foe.current) burst(foe.current, 'light', 3); confetti('light', 60); later(() => sx('level'), 500);
            } else sx('debuff');
            setLog(loadFog()); setPhase('end'); return;
        }
        deal(list, (at + 1) % list.length);
    };
    const key = useRef<(e: KeyboardEvent) => void>(() => { /* 戦いの間だけ */ });
    key.current = e => { const n = '1234'.indexOf(e.key); if (n >= 0 && e.key) answer(n); else if (e.key === 'Enter' && phase === 'after') { e.preventDefault(); next(); } };
    useEffect(() => { const f = (e: KeyboardEvent) => key.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

    const toBoard = () => { setLog(loadFog()); setPhase('board'); };
    const choose = (t: string) => { setWho(t); setRank(t === 'all' ? 1 : Math.min(2, log.star[t] || 0)); sx('cutin', .6); setPhase('intro'); };
    const stars = (n: number, s = 9) => <span aria-label={`星 ${n}`} style={{ display: 'inline-flex', gap: 3 }}>{[0, 1, 2].map(i => <i key={i} style={{ width: s, height: s, transform: 'rotate(45deg)', borderRadius: 1.5, background: i < n ? GOLD : 'rgba(255,255,255,.2)', boxShadow: i < n ? `0 0 6px ${GOLD}` : 'none' }} />)}</span>;
    const got7 = LORDS.every(l => (log.star[l.t] || 0) > 0), mid = phase === 'read' || phase === 'second' || phase === 'after';
    const btn: React.CSSProperties = { width: '100%', minHeight: 54, borderRadius: 16, border: '2px solid #FFF6C8', background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, color: '#2A1A02', fontWeight: 900, fontSize: 17, letterSpacing: 2, cursor: 'pointer', fontFamily: 'inherit' };
    const ghost: React.CSSProperties = { minHeight: 44, padding: '0 16px', borderRadius: 12, border: '1px solid rgba(255,246,200,.35)', background: 'rgba(11,9,7,.6)', color: '#E8D9A8', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' };

    const clearK = phase === 'end' ? (win ? 1 : 0) : mid ? 1 - hp / maxHp : 0;
    return (
        <div ref={root} data-fog={phase} data-fog-hp={hp} data-fog-heart={heart} data-fog-breath={breath} style={{ position: 'fixed', inset: 0, zIndex: 150, overflow: 'hidden', color: INK, fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', background: '#0E0B16' }}>
            <style>{CSS}</style>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: '50% 40%', filter: `saturate(${.5 + clearK * .6}) brightness(${.62 + clearK * .4})`, transition: 'filter 1.4s ease-out' }} />
            {/* 主が弱るほど 霧が薄くなり、森の色が戻る */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', opacity: 1 - clearK, transition: 'opacity 1.4s ease-out' }}><div className="fg-mist" /><div className="fg-mist fg-mist2" /></div>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,11,22,.25), rgba(14,11,22,.1) 35%, rgba(14,11,22,.92) 75%)' }} />

            {phase === 'board' && (
                <div style={{ position: 'relative', height: '100%', overflowY: 'auto', boxSizing: 'border-box', padding: 'calc(env(safe-area-inset-top) + 14px) 14px 24px' }}>
                    <div style={{ maxWidth: 760, margin: '0 auto' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><b style={{ fontFamily: serif, fontSize: 23, letterSpacing: 4 }}>霧の七主</b><button data-fog-close onClick={onClose} style={BACK}>とじる</button></div>
                        <p style={{ margin: '4px 0 14px', fontSize: 13, lineHeight: 1.7, color: SUB }}>言葉が消えたあと、残った文に霧がかかった。どこを見れば読めるかは、7体の主が にぎっている。</p>
                        <div className="fg-board">
                            {LORDS.map(l => { const s = log.star[l.t] || 0, met = !!log.met[l.t], m = monOf(l.k); return (
                                <button key={l.t} data-fog-lord={l.t} data-star={s} onClick={() => choose(l.t)} style={{ position: 'relative', minWidth: 0, padding: '10px 6px 12px', borderRadius: 16, border: `1.5px solid ${s === 3 ? GOLD : 'rgba(196,181,253,.35)'}`, background: s ? 'rgba(76,29,149,.32)' : 'rgba(14,11,22,.66)', color: INK, fontFamily: 'inherit', cursor: 'pointer', textAlign: 'center' }}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={m.img} alt="" loading="lazy" style={{ display: 'block', width: '100%', height: 92, objectFit: 'contain', filter: met ? 'drop-shadow(0 4px 6px rgba(0,0,0,.6))' : 'brightness(0) drop-shadow(0 0 6px rgba(196,181,253,.9))' }} />
                                    <b style={{ display: 'block', margin: '6px 0 2px', fontSize: 15 }}>{l.t}</b><span style={{ display: 'block', marginBottom: 6, fontSize: 11, color: SUB }}>{met ? m.name : '？？？'}</span>{stars(s)}
                                </button>); })}
                            <button data-fog-lord="all" disabled={!got7} onClick={() => choose('all')} style={{ padding: 10, borderRadius: 16, border: `1.5px dashed ${got7 ? GOLD : 'rgba(255,246,200,.25)'}`, background: 'rgba(14,11,22,.66)', color: got7 ? GOLD : '#8d7f5d', fontFamily: 'inherit', fontWeight: 900, fontSize: 15, cursor: got7 ? 'pointer' : 'default', lineHeight: 1.6 }}>霧の会議<span style={{ display: 'block', fontSize: 11, fontWeight: 700, color: SUB }}>{got7 ? `7体が 次々に出る${log.all ? ` ・ ${log.all}勝` : ''}` : '7体に勝つと 開く'}</span></button>
                        </div>
                    </div>
                </div>)}

            {phase === 'intro' && (
                <div className="fg-col" style={{ justifyContent: 'flex-end' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={monOf(all ? 'm128' : lord.k).img} alt="" style={{ flex: '1 1 0', minHeight: 0, width: '100%', objectFit: 'contain', filter: 'drop-shadow(0 0 26px rgba(196,181,253,.7))', animation: 'fg-rise 1s cubic-bezier(.2,.9,.3,1) both' }} />
                    <div style={{ marginTop: 10, textAlign: 'center' }}><span style={{ fontSize: 12, fontWeight: 900, letterSpacing: 3, color: VIOLET }}>{all ? '七体まとめて' : `${lord.t}の主`}</span><div style={{ fontFamily: serif, fontSize: 28, fontWeight: 900, letterSpacing: 3 }}>{all ? '霧の会議' : mon.name}</div>{!all && stars(log.star[who] || 0, 11)}</div>
                    <p style={{ margin: '10px 0 14px', textAlign: 'center', fontFamily: serif, fontSize: 16, lineHeight: 1.7 }}>{all ? '「誰から出る?」「俺だ」「いや私だ」 話がまとまらず、全員来た。' : `「${lord.meet}」`}</p>
                    <div style={{ padding: '12px 14px', borderRadius: 14, background: 'rgba(14,11,22,.82)', border: '1px solid rgba(196,181,253,.4)', fontSize: 13.5, lineHeight: 1.7 }}>
                        <div>空欄に入る言葉を選ぶ。文のところどころに 霧がかかっている。押せば読めるが <b style={{ color: '#7DD3FC' }}>息</b>が減る。<b style={{ color: GOLD }}>残った息が 攻撃の強さ</b>。読まなくても分かるなら、そのまま撃て。</div>
                        <div data-fog-rule style={{ marginTop: 8, color: VIOLET, fontWeight: 800 }}>{all ? '問題ごとに 主が入れかわる。霧の決まりも かわる。' : lord.rule}</div>
                        {!all && <div data-fog-look style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(196,181,253,.25)' }}><b style={{ color: GOLD, marginRight: 8 }}>見る所</b>{lord.look}</div>}
                    </div>
                    {!all && (log.star[who] || 0) > 0 && <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>{[0, 1, 2].map(r => { const can = r <= (log.star[who] || 0); return <button key={r} data-fog-rank={r} disabled={!can} onClick={() => setRank(r)} style={{ ...ghost, flex: 1, borderColor: r === rank ? GOLD : 'rgba(255,246,200,.25)', color: r === rank ? GOLD : can ? '#E8D9A8' : '#6B6148' }}>星{r + 1}</button>; })}</div>}
                    <button data-fog-start disabled={!bank.length} onClick={fight} style={{ ...btn, marginTop: 12, opacity: bank.length ? 1 : .6 }}>{fail ? '問題を読み込めなかった' : bank.length ? '霧に入る' : '……'}</button>
                    <button data-fog-close onClick={start ? onClose : toBoard} style={{ ...ghost, marginTop: 8, border: 'none', background: 'none' }}>{start ? 'やめておく' : '主をえらび直す'}</button>
                </div>)}

            {mid && q && x && (
                <div className="fg-col fg-fight">
                    <div className="fg-top" style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 'none' }}>
                        <button data-fog-flee onClick={onClose} style={BACK}>逃げる</button>
                        <span style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 900 }}><span>{mon.name} <span style={{ fontSize: 11, color: VIOLET }}>{q.t}</span></span><span style={{ fontFamily: num }}>{hp}</span></span>
                            <span style={{ display: 'block', height: 8, marginTop: 3, borderRadius: 9, background: 'rgba(255,255,255,.16)', overflow: 'hidden' }}><span style={{ display: 'block', width: `${hp / maxHp * 100}%`, height: '100%', borderRadius: 9, background: `linear-gradient(90deg, #7C3AED, ${VIOLET})`, transition: 'width .5s' }} /></span>
                        </span>
                        <span aria-label={`のこり ${heart}`} style={{ display: 'flex', gap: 4 }}>{Array.from({ length: HEARTS }, (_, i) => <i key={i} style={{ width: 12, height: 12, borderRadius: '50%', background: i < heart ? RED : 'transparent', border: `2px solid ${RED}` }} />)}</span>
                    </div>
                    <div className="fg-stage" style={{ position: 'relative', flex: '1 1 0', minHeight: 60 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img key={lord.k} ref={foe} src={mon.img} alt="" style={{ position: 'absolute', inset: 0, margin: 'auto', width: '100%', height: '100%', objectFit: 'contain', filter: `drop-shadow(0 0 22px rgba(196,181,253,.6))${hp <= 0 ? ' grayscale(1) opacity(.5)' : ''}`, animation: 'fg-float 3.4s ease-in-out infinite' }} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img ref={mine} src={me.img} alt="" className="fg-me" />
                        {say && <div key={say + at} data-fog-say style={{ position: 'absolute', right: 0, top: 10, maxWidth: '62%', padding: '6px 12px', borderRadius: '13px 13px 3px 13px', border: `1.5px solid ${VIOLET}`, background: 'rgba(14,11,22,.9)', fontSize: 13, fontWeight: 800, animation: 'fg-pop .3s both' }}>{say}</div>}
                        {note && <div key={note.t + at} data-fog-note style={{ position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center', pointerEvents: 'none', fontFamily: serif, fontWeight: 900, fontSize: note.s ? 27 : 20, letterSpacing: 3, color: note.bad ? '#FCA5A5' : '#FFF6C8', textShadow: '0 2px 0 #000, 0 0 18px #000', padding: '6px 0', background: 'linear-gradient(90deg, transparent, rgba(14,11,22,.85) 25%, rgba(14,11,22,.85) 75%, transparent)', animation: 'fg-pop .35s both' }}>{note.t}</div>}
                    </div>
                    {/* 息 */}
                    <div className="fg-breath" style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10, margin: '6px 0 8px', visibility: phase === 'read' ? 'visible' : 'hidden' }}>
                        <span style={{ fontSize: 12, fontWeight: 900, color: '#7DD3FC' }}>息</span>
                        <span style={{ flex: 1, display: 'flex', gap: 3 }}>{Array.from({ length: BREATH }, (_, i) => <i key={i} style={{ flex: 1, height: 10, borderRadius: 3, background: i < breath ? (breath <= 3 ? RED : '#7DD3FC') : 'rgba(255,255,255,.13)', boxShadow: i < breath ? '0 0 6px rgba(125,211,252,.5)' : 'none', transition: 'background .2s' }} />)}</span>
                        <span data-fog-power={power} style={{ minWidth: 72, textAlign: 'right', whiteSpace: 'nowrap' }}><span style={{ fontSize: 11, fontWeight: 800, color: SUB }}>威力 </span><b key={power} style={{ display: 'inline-block', fontFamily: num, fontSize: 23, lineHeight: 1, color: sharpNow ? GOLD : INK, animation: 'fg-tick .2s both' }}>{power}</b></span>
                    </div>
                    {/* 文 */}
                    <div data-fog-line className="fg-line">
                        {phase === 'read' && <div style={{ marginBottom: 7, fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', fontSize: 11.5, fontWeight: 800, color: '#6D4FB8' }}>{full ? '霧は晴れた。空欄に入る言葉を選ぶ' : '霧を押すと 読める。そのぶん 息が減る'}</div>}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 5px', alignItems: 'center' }}>
                            {x.toks.map((t, i) => {
                                const done = phase === 'after', keyed = done && x.key.has(i);
                                if (t.gap) return <span key={i} data-gap style={{ display: 'inline-flex', alignItems: 'center', minHeight: 30, whiteSpace: 'nowrap' }}><b style={{ minWidth: 58, padding: '0 4px', textAlign: 'center', borderBottom: `3px solid ${done ? '#16A34A' : '#7C3AED'}`, color: '#15803D' }}>{done ? q.c[q.a] : '\u00a0'}</b>{t.w}</span>;
                                if (open.has(i)) return <span key={i} data-open={i} className={phase === 'read' ? 'fg-open' : undefined} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 30, padding: '0 1px', borderRadius: 5, background: keyed ? 'rgba(246,200,95,.55)' : undefined, fontWeight: keyed ? 800 : 400 }}>{t.w}</span>;
                                const can = !!openBy(lord.twist, x, open, i), glow = lord.twist === 'time' && isTime(t.w);
                                return <button key={i} data-fogged={i} data-can={can ? 1 : 0} aria-label="霧にかくれた言葉" onClick={() => peel(i)} className={`fg-word${can ? '' : ' fg-lock'}${glow ? ' fg-glow' : ''}`}><span aria-hidden>{t.w}</span></button>;
                            })}
                        </div>
                        {phase === 'after' && <div style={{ marginTop: 9, fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', fontSize: 13, lineHeight: 1.6 }}>
                            <div style={{ fontWeight: 700 }}>{q.jp}</div>
                            <div data-fog-why style={{ marginTop: 6, maxHeight: '24vh', overflowY: 'auto', color: '#5B4B2E' }}>{pick !== q.a && pick !== null && q.w[pick] && <div><b style={{ color: '#B91C1C' }}>{q.c[pick]}</b> {q.w[pick]}</div>}{q.why}</div>
                        </div>}
                    </div>
                    {phase !== 'after' ? <div className="fg-choices" style={{ flex: 'none', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 9 }}>
                        {q.c.map((c, i) => <button key={i} data-fog-choice={process.env.NODE_ENV !== 'production' ? (i === q.a ? 'right' : 'wrong') : undefined} disabled={i === first} onClick={() => answer(i)} style={{ minHeight: 52, minWidth: 0, padding: '6px 10px', borderRadius: 13, border: '1.5px solid rgba(196,181,253,.6)', background: 'linear-gradient(180deg, rgba(49,33,84,.96), rgba(20,14,38,.98))', color: '#fff', fontFamily: 'inherit', fontSize: 16, fontWeight: 800, cursor: 'pointer', opacity: i === first ? .3 : 1, overflowWrap: 'anywhere' }}><span style={{ display: 'inline-block', transform: lord.twist === 'mirror' && phase === 'read' ? 'scaleX(-1)' : undefined }}>{c}</span></button>)}
                    </div> : <button data-fog-next className="fg-choices" onClick={next} style={{ ...btn, flex: 'none', marginTop: 9 }}>{hp <= 0 ? '霧を晴らす' : heart <= 0 ? '……' : '次の文'}</button>}
                </div>)}

            {phase === 'end' && (
                <div className="fg-col" style={{ justifyContent: 'center', textAlign: 'center' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mon.img} alt="" style={{ width: '100%', height: 'min(220px, 28vh)', objectFit: 'contain', filter: win ? `drop-shadow(0 0 24px ${GOLD})` : 'brightness(.25) drop-shadow(0 0 14px rgba(196,181,253,.7))' }} />
                    <div data-fog-end={win ? 'win' : 'lose'} style={{ marginTop: 10, fontFamily: serif, fontWeight: 900, fontSize: 32, letterSpacing: 5, color: win ? '#FFF6C8' : '#E8D9A8' }}>{win ? '霧が晴れた' : '霧に のまれた'}</div>
                    {win ? <>
                        <p style={{ margin: '8px 0 0', fontFamily: serif, fontSize: 16 }}>「{all ? 'きょうは 解散!' : win.star === 3 && !mon.had ? lord.join : lord.lose}」</p>
                        {!all && <div style={{ marginTop: 12 }}>{stars(Math.max(log.star[who] || 0, win.star), 15)}</div>}
                        <div style={{ marginTop: 10, fontWeight: 900, color: GOLD }}>石 +{win.stones}{win.star === 3 && !all && !mon.had ? ` ・ ${mon.name}が 仲間になる` : ''}</div>
                    </> : <div style={{ marginTop: 10, padding: '12px 14px', borderRadius: 14, background: 'rgba(14,11,22,.8)', border: '1px solid rgba(196,181,253,.4)', fontSize: 13.5, lineHeight: 1.7, textAlign: 'left' }}><b style={{ color: GOLD, marginRight: 8 }}>見る所</b>{lord.look}</div>}
                    <div style={{ marginTop: 12, fontSize: 13, color: SUB }}>{stat.ok} / {stat.n}問 正解 ・ 目のつけ所 {stat.sharp}回 ・ 最大の一撃 {stat.best}</div>
                    {score && score.to > score.from && <div style={{ marginTop: 14 }}><ScoreMove from={score.from} to={score.to} /></div>}
                    <button data-fog-again onClick={() => { if (win) { if (win.star === 3 && !all && !mon.had) onClose(); else { setRank(r => (all ? 1 : Math.min(2, win.star ? r + 1 : r))); toBoard(); } } else fight(); }} style={{ ...btn, marginTop: 20 }}>{win ? (win.star === 3 && !all && !mon.had ? '仲間にする' : '七主の表へ') : 'もう一度 霧に入る'}</button>
                    <button data-fog-close onClick={onClose} style={{ ...ghost, marginTop: 8, border: 'none', background: 'none' }}>野原へ</button>
                </div>)}
        </div>
    );
}

const CSS = `
.fg-col { position: relative; max-width: 480px; height: 100%; margin: 0 auto; box-sizing: border-box; padding: calc(env(safe-area-inset-top) + 10px) 14px calc(env(safe-area-inset-bottom) + 14px); display: flex; flex-direction: column; overflow-y: auto }
.fg-me { position: absolute; left: -4px; bottom: 0; width: min(116px, 40%); height: min(116px, 40%); object-fit: contain; object-position: 0 100%; transform: scaleX(-1); filter: drop-shadow(0 4px 6px rgba(0,0,0,.6)) }
.fg-line { flex: none; padding: 11px 14px 14px; border-radius: 16px; background: #FBF6E9; color: #2B2113; font-family: Georgia, "Times New Roman", serif; font-size: 18px; line-height: 1.25 }
/* PC: 左に文と選択肢、右に主(Hunt.tsx と同じ並び) */
@media (min-width: 900px) {
  .fg-fight { max-width: min(1180px, 92vw); padding: 22px 0 26px; display: grid; grid-template-columns: minmax(0, 540px) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto auto auto minmax(0, 1fr); column-gap: 40px }
  .fg-top { grid-column: 1 / -1; grid-row: 1 }
  .fg-stage { grid-column: 2; grid-row: 2 / 7; animation: fg-glide .6s cubic-bezier(.3,.9,.3,1) both }
  .fg-breath { grid-column: 1; grid-row: 3 } .fg-line { grid-column: 1; grid-row: 4; font-size: 21px; padding: 18px 20px 20px } .fg-choices { grid-column: 1; grid-row: 5; align-self: start }
  .fg-me { width: 150px; height: 150px } .fg-stage > img:first-child { max-height: 560px }
}
.fg-board { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px }
@media (min-width: 640px) { .fg-board { grid-template-columns: repeat(4, minmax(0, 1fr)) } }
.fg-mist { position: absolute; inset: -20% -60%; pointer-events: none; opacity: .5; background: radial-gradient(38% 26% at 25% 40%, rgba(214,205,245,.55), transparent 70%), radial-gradient(34% 24% at 70% 58%, rgba(190,200,240,.45), transparent 70%), radial-gradient(30% 20% at 50% 22%, rgba(225,220,250,.4), transparent 70%); animation: fg-drift 26s ease-in-out infinite alternate }
.fg-mist2 { opacity: .35; animation-duration: 38s; animation-direction: alternate-reverse }
.fg-word { min-height: 32px; border: none; border-radius: 9px; padding: 0 8px; cursor: pointer; color: #4C3A86; font: inherit; overflow: hidden; background: linear-gradient(100deg, #C9C1E8 10%, #ECE8FA 45%, #BDB3E3 90%); background-size: 220% 100%; box-shadow: inset 0 0 8px rgba(255,255,255,.8), 0 1px 3px rgba(76,29,149,.3); animation: fg-shift 4s ease-in-out infinite alternate; touch-action: manipulation }
.fg-word > span { filter: blur(5.5px); opacity: .75; user-select: none }
.fg-word:hover { filter: brightness(1.06) }
.fg-lock { opacity: .5; cursor: default }
.fg-glow { box-shadow: 0 0 0 2px #D97706, 0 0 14px #F6C85F }
.fg-open { animation: fg-clear .6s ease-out both }
@keyframes fg-drift { from { transform: translateX(-9%) } to { transform: translateX(9%) } }
@keyframes fg-shift { from { background-position: 0 0 } to { background-position: 100% 0 } }
@keyframes fg-float { 0%,100% { translate: 0 0 } 50% { translate: 0 -8px } }
@keyframes fg-rise { from { opacity: 0; transform: translateY(30px) scale(.9); filter: brightness(0) } to { opacity: 1; transform: none } }
@keyframes fg-pop { from { opacity: 0; transform: translateY(6px) scale(.94) } to { opacity: 1; transform: none } }
@keyframes fg-clear { 0% { filter: blur(7px) brightness(1.8); background: #DCD3FA; box-shadow: 0 0 18px rgba(167,139,250,.95); scale: 1.12 } 45% { filter: blur(0); background: #FFF3BF; box-shadow: 0 0 14px rgba(246,200,95,.8) } 100% { filter: none; background: transparent; box-shadow: none; scale: 1 } }
@keyframes fg-glide { from { transform: translateX(-24vw) scale(.7) } to { transform: none } }
@keyframes fg-tick { from { transform: scale(1.35) } to { transform: none } }
`;
