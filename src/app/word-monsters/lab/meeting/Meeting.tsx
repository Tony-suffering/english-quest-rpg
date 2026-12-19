'use client';
/**
 * 会議は 言葉で勝て(試作 meeting)の画面。中身は engine.ts。
 * 上に相手3人、まん中に机(議題)、下に自分の山と 英単語の札。議題を選んで 札を出す。長押しで その言葉の例文と訳。
 * 札が効いた時・外れた時・相手が動いた時は、その英単語の例文が 発言として出る。
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import { burst, shake, rim, confetti } from '../../../word-duel/quest/Fx';
import { snd, sndWarm } from '../../../word-duel/quest/FxSound';
import { Meeting, smart, RULE, ROLES, MOVE_JA, CARDS, ADJOURN, KIND_JA, type Ev, type Item, type Over } from './engine';
import { CSS } from './meetingCss';

type W = { i: string; w: string; j: string; b: number; l: string; lj: string };
type Mon = { id: string; name: string; rarity: string; art?: string };
type Say = { who: number; word: string; ok: boolean; text: string; at: number };
type Ghost = { key: number; x: number; y: number; w: number; h: number; dx: number; dy: number; how: string; title: string };
type Float = { key: number; where: 'mood' | 'pile'; n: number };
type Save = { best: number; plays: number; wins: number; words: string[] };
const KEY = 'lab:meeting:v1';
const DEV = process.env.NODE_ENV !== 'production';
const art = (m: Mon) => m.art || `/monster/${m.id}.webp`;
const load = (): Save => { try { return { best: 0, plays: 0, wins: 0, words: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { best: 0, plays: 0, wins: 0, words: [] }; } };
const STAMP: Record<string, string> = { later: '次回へ', cut: '取り消し', pass: '承認', seat: '席へ', merge: 'まとめ', half: '半分', back: '差し戻し', fall: '締め切り' };
const OVER_JA: Record<Exclude<Over, null>, { head: string; sub: string; word: string }> = {
    win: { head: '会議は 終わりました', sub: '定刻より早く終わるのは 前代未聞です。', word: 'unprecedented' },
    time: { head: '定刻で 終わりました', sub: '机に残った議題は ぜんぶ あなたの担当です。', word: 'adjourn' },
    pile: { head: '仕事の山が 机を越えました', sub: '会議は続いています。あなたは もう聞いていません。', word: 'workload' },
    mood: { head: '場の空気が 0 になりました', sub: '全員が 黙って あなたを見ています。', word: 'grievance' },
};

export default function MeetingGame() {
    const [words, setWords] = useState<Map<string, W> | null>(null);
    const [phase, setPhase] = useState<'title' | 'play' | 'result'>('title');
    const [, setTick] = useState(0);
    const [save, setSave] = useState<Save>({ best: 0, plays: 0, wins: 0, words: [] });
    const [mons, setMons] = useState<Mon[]>([]);
    const [foeSay, setFoeSay] = useState<Say | null>(null);
    const [mySay, setMySay] = useState<Say | null>(null);
    const [ghosts, setGhosts] = useState<Ghost[]>([]);
    const [floats, setFloats] = useState<Float[]>([]);
    const [peek, setPeek] = useState<string | null>(null);
    const [fresh, setFresh] = useState(false);
    const M = useRef<Meeting | null>(null);
    const col = useRef<HTMLDivElement>(null);
    const pulse = useRef(new Map<number, number>());
    const born = useRef(new Map<number, number>());
    const key = useRef(1);
    const hold = useRef<{ t: number; shown: boolean }>({ t: 0, shown: false });

    useEffect(() => {
        setSave(load());
        fetch('/quest/words.json').then(r => r.json()).then((d: { words: W[] }) => setWords(new Map(d.words.map(x => [x.w, x])))).catch(() => setWords(new Map()));
    }, []);
    /** 次の会議を組む(出席者と議題は 毎回ちがう) */
    const seat = useCallback(() => {
        const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
        const q = typeof window !== 'undefined' ? new URLSearchParams(location.search).get('seed') : null;
        M.current = new Meeting(q ? +q : seed);
        const pool = (DEX.mons as Mon[]).filter(m => m.rarity === 'common' || m.rarity === 'uncommon');
        const pick: Mon[] = []; let s = q ? +q : seed;
        while (pick.length < 3) { s = (s * 1664525 + 1013904223) >>> 0; const m = pool[s % pool.length]; if (!pick.includes(m)) pick.push(m); }
        setMons(pick); setFoeSay(null); setMySay(null); setGhosts([]); setFloats([]); pulse.current.clear(); born.current.clear();
        if (DEV) (window as unknown as { __meeting: unknown }).__meeting = { get m() { return M.current; }, smart };
    }, []);
    useEffect(() => { seat(); }, [seat]);

    const rectIn = (el: Element | null) => { const c = col.current; if (!el || !c) return null; const a = el.getBoundingClientRect(), b = c.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };
    const handle = useCallback((evs: Ev[]) => {
        const m = M.current; if (!m) return;
        const c = col.current, now = performance.now();
        const gs: Ghost[] = [], fs: Float[] = [];
        const ghost = (id: number, how: string, to?: Element | null) => {
            const el = c?.querySelector(`[data-item="${id}"]`); const r = rectIn(el || null); if (!r || !el) return;
            const t = rectIn(to || null);
            gs.push({ key: key.current++, ...r, dx: t ? t.x + t.w / 2 - (r.x + r.w / 2) : how === 'later' ? 260 : 0, dy: t ? t.y + t.h / 2 - (r.y + r.h / 2) : 0, how, title: el.querySelector('.mt-it-t')?.textContent || '' });
        };
        for (const e of evs) {
            if (e.k === 'say') {
                const s: Say = { who: e.who, word: e.word, ok: e.ok, text: e.text, at: now };
                if (e.who < 0) { setMySay(s); snd(e.ok ? 'ok' : 'weak', 0, { vol: .7 }); if (e.ok) { const el = c?.querySelector('.mt-me'); if (el) burst(el, 'light', 1); } }
                else setFoeSay(s);
            } else if (e.k === 'add') { born.current.set(e.item.id, now); snd('pop', 0, { vol: .5 }); }
            else if (e.k === 'gone') ghost(e.id, e.how, e.how === 'seat' || e.how === 'back' ? c?.querySelector(`[data-seat="${e.to}"]`) : e.how === 'pass' || e.how === 'half' ? c?.querySelector('.mt-pile') : null);
            else if (e.k === 'land') {
                if (e.why === 'due') ghost(e.id, 'fall', c?.querySelector('.mt-pile'));
                if (e.why === 'due' || e.why === 'direct') { snd('stomp', 120, { vol: .8 }); window.setTimeout(() => { shake(col.current, Math.min(2, .4 + e.n * .3)); rim('rgba(220,38,38,.6)', 380); }, 160); }
            } else if (e.k === 'change') pulse.current.set(e.id, now);
            else if (e.k === 'pile') fs.push({ key: key.current++, where: 'pile', n: e.n });
            else if (e.k === 'mood') fs.push({ key: key.current++, where: 'mood', n: e.n });
            else if (e.k === 'over') {
                if (e.how === 'win') { snd('chime'); confetti('light', 46); } else if (e.how !== 'time') snd('rumble');
                const sv = load(), sc = m.score(), isWin = e.how === 'win' || e.how === 'time';
                const ws = [...new Set([...sv.words, ...m.used.keys()])];
                const nx: Save = { best: Math.max(sv.best, sc), plays: sv.plays + 1, wins: sv.wins + (isWin ? 1 : 0), words: ws };
                setFresh(sc > sv.best && isWin);
                try { localStorage.setItem(KEY, JSON.stringify(nx)); } catch { /* 書けなくても続ける */ }
                setSave(nx); window.setTimeout(() => setPhase('result'), 1500);
            }
        }
        if (gs.length) { setGhosts(g => [...g, ...gs]); window.setTimeout(() => setGhosts(g => g.filter(x => !gs.includes(x))), 620); }
        if (fs.length) { setFloats(f => [...f, ...fs]); window.setTimeout(() => setFloats(f => f.filter(x => !fs.includes(x))), 900); }
    }, []);

    useEffect(() => {
        if (phase !== 'play') return;
        let raf = 0, last = performance.now();
        const loop = (t: number) => {
            const m = M.current; if (m && !m.over) { m.step(Math.min(.1, (t - last) / 1000)); const e = m.take(); if (e.length) handle(e); }
            last = t; setTick(x => x + 1); raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
    }, [phase, handle]);

    const start = () => { sndWarm(['ok', 'weak', 'pop', 'stomp', 'click', 'chime', 'rumble']); snd('click'); setPhase('play'); };
    const again = () => { seat(); setPhase('title'); };
    const play = (slot: number) => { const m = M.current; if (!m) return; m.play(slot); const e = m.take(); if (e.length) handle(e); setTick(x => x + 1); };
    const pick = (id: number) => { const m = M.current; if (!m) return; m.sel = id; snd('click', 0, { vol: .4 }); setTick(x => x + 1); };
    const down = (w: string | null) => { hold.current = { t: window.setTimeout(() => { hold.current.shown = true; setPeek(w); }, 420), shown: false }; };
    const up = () => { window.clearTimeout(hold.current.t); if (hold.current.shown) setPeek(null); };
    const click = (slot: number) => { if (hold.current.shown) { hold.current.shown = false; return; } play(slot); };

    const m = M.current, now = typeof performance !== 'undefined' ? performance.now() : 0;
    const ex = (w: string) => words?.get(w);
    const bubble = (s: Say | null, mine: boolean) => {
        const live = s && now - s.at < 6500, x = live && s ? ex(s.word) : undefined;
        return (
            <div className={`mt-say ${mine ? 'mine' : ''} ${live ? 'on' : ''} ${live && s && !s.ok ? 'miss' : ''}`} data-say={mine ? 'me' : 'foe'} key={(mine ? 'm' : 'f') + (s ? s.at : 0)}>
                {live && s && (<>
                    <div className="mt-say-h">
                        <span className="mt-say-who">{mine ? 'あなた' : ROLES[m!.foes[s.who].role].ja}</span>
                        <b className="mt-say-w">{s.word}</b>
                        <span className="mt-say-t">{s.ok ? s.text : `外れ: ${s.text}`}</span>
                    </div>
                    {x && <div className="mt-say-en">{x.l}</div>}
                    {x && <div className="mt-say-ja">{x.lj}</div>}
                </>)}
                {!live && mine && <div className="mt-say-0">議題を選んで 札を出す。札の長押しで例文。</div>}
            </div>
        );
    };

    return (
        <div className="mt-root" data-meeting={phase} data-over={m?.over || ''}>
            <style>{CSS}</style>
            <div className="mt-col" ref={col} data-fx-root>
                {phase === 'title' && m && (
                    <div className="mt-title">
                        <div className="mt-kicker">定例会議 第{save.plays + 1}回</div>
                        <h1>会議は 言葉で勝て</h1>
                        <p className="mt-lead">議題は 締め切りが来ると あなたの仕事になる。<br />英単語の札を出すと その意味が 会議で起きる。<br />山が積み上がる前に 会議を終わらせる。</p>
                        <div className="mt-att">
                            <div className="mt-att-h">本日の出席者</div>
                            {m.foes.map((f, i) => (
                                <div className="mt-att-r" key={i}>
                                    {mons[i] && <img src={art(mons[i])} alt="" />}
                                    <b>{ROLES[f.role].ja}</b><span>{ROLES[f.role].trait}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-goal">閉会の条件: 決着 {RULE.need}件 / 机の上 1件以下 / 空気 {RULE.moodNeed}以上</div>
                        <button className="mt-go" data-start onClick={start} disabled={!words}>着席する</button>
                        <div className="mt-rec">{save.plays ? `記録 ${save.best}点 ・ ${save.plays}回のうち ${save.wins}回 終わらせた` : '札に日本語は書いてありません。出せば分かります。長押しで例文。'}</div>
                    </div>
                )}
                {phase !== 'title' && m && (<>
                    <div className="mt-hud">
                        <div className="mt-clock"><small>定刻まで</small><b>{Math.max(0, Math.ceil(RULE.limit - m.t))}</b><small>秒</small></div>
                        <div className="mt-mood" data-mood={Math.round(m.mood)}>
                            <small>場の空気 {Math.round(m.mood)}</small>
                            <div className="mt-bar"><i style={{ width: `${m.mood}%`, background: m.mood >= RULE.moodNeed ? '#F6C85F' : '#C2553A' }} /><u style={{ left: `${RULE.moodNeed}%` }} /></div>
                            {floats.filter(f => f.where === 'mood').map(f => <em key={f.key} className={f.n > 0 ? 'up' : 'dn'}>{f.n > 0 ? `+${f.n}` : f.n}</em>)}
                        </div>
                        <div className="mt-dec" data-decided={m.decided}><small>決着</small><b className={m.decided >= RULE.need ? 'ok' : ''}>{m.decided}</b><small>/{RULE.need}</small></div>
                    </div>
                    <div className="mt-seats">
                        {m.foes.map((f, i) => (
                            <div className={`mt-seat a${f.anger} ${f.ally ? 'ally' : ''} ${m.t < m.reveal ? 'rev' : ''} ${foeSay && foeSay.who === i && now - foeSay.at < 900 ? 'talk' : ''}`} key={i} data-seat={i} data-anger={f.anger} data-ally={f.ally ? 1 : 0}>
                                {m.t < m.reveal && <div className="mt-next">{f.queue.slice(0, 2).map((q, k) => <span key={k}><b>{q}</b>{MOVE_JA[q]}</span>)}</div>}
                                {mons[i] && <img src={art(mons[i])} alt="" draggable={false} />}
                                <div className="mt-plate"><b>{ROLES[f.role].ja}</b>{f.ally ? <i className="al">味方</i> : f.anger > 0 ? <i className="an">{'怒'.repeat(f.anger)}</i> : null}</div>
                                <div className="mt-turn"><i style={{ width: `${Math.max(0, Math.min(100, 100 - (f.next / f.span) * 100))}%` }} /></div>
                            </div>
                        ))}
                    </div>
                    {bubble(foeSay, false)}
                    <div className={`mt-table ${m.t < m.freeze ? 'frozen' : ''}`}>
                        {m.table.length === 0 && <div className="mt-empty">机の上は 片づいている</div>}
                        {m.table.map((it: Item) => {
                            const p = pulse.current.get(it.id), b = born.current.get(it.id);
                            return (
                                <button key={it.id} className={`mt-it k-${it.kind} ${m.sel === it.id ? 'sel' : ''} ${p && now - p < 450 ? 'pulse' : ''} ${b && now - b < 400 ? 'in' : ''} ${it.due < 4 ? 'hot' : ''}`}
                                    data-item={it.id} data-kind={it.kind} data-work={it.work} onClick={() => pick(it.id)}>
                                    <span className="mt-it-k">{KIND_JA[it.kind]}{it.locked && <i>必須</i>}<em>{ROLES[m.foes[it.from]?.role]?.ja}</em></span>
                                    <span className="mt-it-t">{it.title}</span>
                                    <span className="mt-it-w">{Array.from({ length: Math.min(it.work, 8) }, (_, k) => <i key={k} />)}<b>{it.work}</b></span>
                                    <span className="mt-it-d"><i style={{ width: `${Math.max(0, Math.min(100, (it.due / Math.max(it.dueMax, it.due)) * 100))}%` }} /></span>
                                </button>
                            );
                        })}
                        {m.t < m.freeze && <div className="mt-frz">締め切り 停止中</div>}
                        {m.later.length > 0 && <div className="mt-later">次回へ回した議題 {m.later.length}件(戻ってくる)</div>}
                    </div>
                    {bubble(mySay, true)}
                    <div className="mt-me">
                        <div className={`mt-pile ${m.pile >= RULE.pileMax - 4 ? 'high' : ''}`} data-pile={m.pile}>
                            <small>仕事の山</small>
                            <div className="mt-cells">{Array.from({ length: RULE.pileMax }, (_, k) => <i key={k} className={k < m.pile ? 'f' : ''} />)}</div>
                            <b>{m.pile}<small>/{RULE.pileMax}</small></b>
                            {floats.filter(f => f.where === 'pile').map(f => <em key={f.key} className={f.n < 0 ? 'up' : 'dn'}>{f.n > 0 ? `+${f.n}` : f.n}</em>)}
                        </div>
                        <button className="mt-re" data-redraw onClick={() => { m.redraw(); const e = m.take(); if (e.length) handle(e); }}>言い直す</button>
                    </div>
                    <div className="mt-hand">
                        {m.hand.map((w, i) => (
                            <button key={i} className={`mt-card ${w ? '' : 'none'}`} data-slot={i} data-card={w || ''} disabled={!w}
                                onPointerDown={() => down(w)} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()} onClick={() => click(i)}>
                                {w ? <b style={{ fontSize: w.length > 9 ? 14 : 16 }}>{w}</b> : <span>…</span>}
                            </button>
                        ))}
                        <button className={`mt-card adj ${m.canAdjourn() ? 'ready' : ''}`} data-slot={-1} data-card="adjourn" data-ready={m.canAdjourn() ? 1 : 0}
                            onPointerDown={() => down('adjourn')} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onContextMenu={e => e.preventDefault()} onClick={() => click(-1)}>
                            <b>adjourn</b>
                            <span className="mt-lamps">
                                <i className={m.decided >= RULE.need ? 'on' : ''}>決着</i><i className={m.table.length <= 1 ? 'on' : ''}>机</i><i className={m.mood >= RULE.moodNeed ? 'on' : ''}>空気</i>
                                {m.t < m.noAdjourn && <i className="no">あと{Math.ceil(m.noAdjourn - m.t)}秒</i>}
                            </span>
                        </button>
                    </div>
                    {ghosts.map(g => (
                        <div key={g.key} className={`mt-ghost g-${g.how}`} style={{ left: g.x, top: g.y, width: g.w, height: g.h, ['--dx' as string]: `${g.dx}px`, ['--dy' as string]: `${g.dy}px` }}>
                            <span>{g.title}</span><b>{STAMP[g.how]}</b>
                        </div>
                    ))}
                    {peek && ex(peek) && (
                        <div className="mt-peek" data-peek={peek}>
                            <b>{peek}</b>
                            <div className="en">{ex(peek)!.l}</div>
                            <div className="ja">{ex(peek)!.lj}</div>
                        </div>
                    )}
                </>)}
                {phase === 'result' && m && m.over && (() => {
                    const o = OVER_JA[m.over], won = m.over === 'win' || m.over === 'time', x = ex(o.word);
                    const usedW = [...CARDS, ADJOURN].filter(c => m.used.has(c.w));
                    return (
                        <div className="mt-result" data-result={m.over}>
                            <div className="mt-kicker">議事録</div>
                            <h2>{o.head}</h2>
                            <p className="mt-lead">{o.sub}</p>
                            {x && <div className="mt-quote"><div className="en">{x.l}</div><div className="ja">{x.lj}</div></div>}
                            <div className="mt-nums">
                                <div><small>取り戻した言葉</small><b data-got={usedW.length}>{usedW.length}</b></div>
                                <div><small>点</small><b data-score={m.score()}>{m.score()}</b>{fresh && <i>記録</i>}</div>
                                <div><small>{won ? '残った仕事' : '決着'}</small><b>{won ? m.pile : m.decided}</b></div>
                                <div><small>{m.over === 'win' ? '早く終えた' : '会議の長さ'}</small><b>{m.over === 'win' ? Math.round(RULE.limit - m.t) : Math.round(m.t)}<small>秒</small></b></div>
                            </div>
                            <div className="mt-min">
                                {usedW.length === 0 && <div className="mt-min-0">あなたの発言は 記録されていません。</div>}
                                {usedW.map(c => <div key={c.w} className="mt-min-r"><b>{c.w}</b><span>{c.ja}</span><em>{c.does}</em></div>)}
                            </div>
                            <button className="mt-go" data-again onClick={again}>次の会議へ</button>
                            <div className="mt-rec">記録 {save.best}点 ・ {save.plays}回のうち {save.wins}回 終わらせた ・ 使った言葉 {save.words.length}/{CARDS.length + 1}</div>
                        </div>
                    );
                })()}
            </div>
        </div>
    );
}
