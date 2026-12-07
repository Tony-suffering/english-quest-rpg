'use client';

/**
 * 対戦を「もう1戦」したくなるものにする部品。DuelGame.tsx から呼ぶ。
 * 本人(2026-11-30)「もっとおもしろく、ずっと続けたいゲームを。シャドウバースがなんで何時間も人がやるのか」
 * 何時間も続くカードゲームに共通するもの: (1) いつ切るか迷う切り札 (2) 自分の腕で結果が変わる瞬間 (3) 短い目標が次々に来る (4) 「あと1つ」で終われない区切り。
 *   - Awaken   覚醒。場の札を1体えらび、その言葉の意味を当てる。当てれば +2/+2 で、出したばかりでも相手の札を殴れる。外せば、覚醒の回数だけ減る。
 *              1戦に2回、自分の3ターン目から、1ターンに1回。相手も覚醒してくる。知らない言葉を「思い出す」練習が、そのまま対戦の山場になる
 *   - 連勝     勝つと1つ増え、負けると0に戻る
 *   - きょうの依頼  1日3つ(1勝する・「知ってる」で5体たおす・覚醒を2回成功)。全部こなすと、次の対戦で覚醒が1回ふえる
 * 記録は端末の中(localStorage)。iwasaki とトニオラボで同じファイルを置く。
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { jw } from '@/lib/duel-journey';

type Lang = 'ja' | 'en';
export type ACard = { id: string; word?: string; ja?: string; text: string; lineJa?: string };
const serif = 'Georgia, "Yu Mincho", "Hiragino Mincho ProN", serif';
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 保存できない端末 */ } };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ── 連勝 ──
export function noteMatch(pack: string, win: boolean): { cur: number; best: number } {
    const k = `duel:streak:v1:${pack}`;
    const s = load<{ cur: number; best: number }>(k, { cur: 0, best: 0 });
    const cur = win ? s.cur + 1 : 0;
    const n = { cur, best: Math.max(s.best, cur) };
    save(k, n);
    return n;
}
export const streakOf = (pack: string) => load<{ cur: number; best: number }>(`duel:streak:v1:${pack}`, { cur: 0, best: 0 });

// ── きょうの依頼 ──
export type MissionKey = 'win' | 'know' | 'awaken';
const MISSIONS: { key: MissionKey; need: number; ja: string; en: string }[] = [
    { key: 'win', need: 1, ja: '依頼を1つ果たす(1勝)', en: 'Win one job' },
    { key: 'know', need: 5, ja: '「知ってる」で5体たおす', en: 'Knock out five with "I know it"' },
    { key: 'awaken', need: 2, ja: '覚醒を2回、成功させる', en: 'Awaken twice' },
];
type MState = { day: string; n: Record<MissionKey, number>; used: boolean };
const mKey = (pack: string) => `duel:missions:v1:${pack}`;
const mLoad = (pack: string): MState => { const s = load<MState>(mKey(pack), { day: '', n: { win: 0, know: 0, awaken: 0 }, used: false }); return s.day === today() ? s : { day: today(), n: { win: 0, know: 0, awaken: 0 }, used: false }; };
export function missionAdd(pack: string, key: MissionKey, by = 1) { const s = mLoad(pack); s.n[key] = (s.n[key] || 0) + by; save(mKey(pack), s); }
export function missionsOf(pack: string) { const s = mLoad(pack); const list = MISSIONS.map(m => ({ ...m, got: Math.min(m.need, s.n[m.key] || 0), done: (s.n[m.key] || 0) >= m.need })); return { list, all: list.every(m => m.done), used: s.used }; }
/** きょうの依頼を全部こなしていて、まだ使っていなければ、覚醒のおまけを1回もらう(その場で使ったことにする) */
export function takeBonus(pack: string): boolean { const s = mLoad(pack); const all = MISSIONS.every(m => (s.n[m.key] || 0) >= m.need); if (!all || s.used) return false; s.used = true; save(mKey(pack), s); return true; }

export function Missions({ pack, lang, narrow }: { pack: string; lang: Lang; narrow: boolean }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const [st, setSt] = useState<ReturnType<typeof missionsOf> | null>(null);
    const [streak, setStreak] = useState({ cur: 0, best: 0 });
    useEffect(() => { setSt(missionsOf(pack)); setStreak(streakOf(pack)); }, [pack]);
    if (!st) return null;
    return (
        <div data-act="missions" style={{ marginTop: 10, padding: narrow ? '10px 12px' : '12px 16px', borderRadius: 12, border: '1.5px solid #D4AF37', background: 'linear-gradient(180deg, rgba(42,31,8,0.86), rgba(20,14,4,0.92))' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: 'linear-gradient(180deg, #F6C85F, #B8941E)', borderRadius: 999, padding: '1px 9px' }}>{J(jw('きょうの依頼'), "TODAY'S JOBS")}</span>
                <span style={{ fontSize: 12.5, color: st.all ? '#6EE7B7' : 'rgba(255,255,255,0.75)', fontWeight: 800 }}>{st.all ? (st.used ? J('全部こなした。おまけの覚醒は、もう使った。', 'All done. Bonus used.') : J('全部こなした。次の対戦で、覚醒が1回ふえる。', 'All done. One extra Awaken next match.')) : J('3つこなすと、次の対戦で覚醒が1回ふえる。', 'Finish all three for one extra Awaken.')}</span>
                {streak.cur >= 2 && <span style={{ marginLeft: 'auto', fontFamily: serif, fontWeight: 900, fontSize: 15, color: '#F6C85F' }}>{J(`${streak.cur} 連勝中`, `${streak.cur}-win streak`)}</span>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : 'repeat(3, 1fr)', gap: narrow ? 5 : 10, marginTop: 8 }}>
                {st.list.map(m => (
                    <div key={m.key} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 8, border: `1px solid ${m.done ? '#10B981' : 'rgba(212,175,55,0.4)'}`, background: m.done ? 'rgba(16,185,129,0.16)' : 'rgba(255,255,255,0.04)' }}>
                        <span style={{ width: 18, height: 18, borderRadius: 4, flexShrink: 0, border: `2px solid ${m.done ? '#6EE7B7' : '#D4AF37'}`, background: m.done ? '#10B981' : 'transparent', color: '#fff', fontSize: 12, fontWeight: 900, lineHeight: '14px', textAlign: 'center' }}>{m.done ? '✓' : ''}</span>
                        <span style={{ flex: 1, fontSize: 13, lineHeight: 1.35, color: m.done ? '#D1FAE5' : '#FFFDF2' }}>{lang === 'ja' ? jw(m.ja) : m.en}</span>
                        <span style={{ fontFamily: serif, fontWeight: 900, fontSize: 13, color: '#F6C85F' }}>{m.got}/{m.need}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ── 覚醒 ──
const AW_CSS = `
@keyframes daw-in { 0% { opacity: 0; transform: scale(.9); } 100% { opacity: 1; transform: none; } }
@keyframes daw-time { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes daw-burst { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.2); } 20% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%,-50%) scale(3.2); } }
@keyframes daw-rays { 0% { opacity: 0; transform: translate(-50%,-50%) rotate(0deg) scale(.4); } 20% { opacity: .9; } 100% { opacity: 0; transform: translate(-50%,-50%) rotate(60deg) scale(1.5); } }
@keyframes daw-word { 0% { opacity: 0; transform: scale(2.4); letter-spacing: .5em; } 30% { opacity: 1; transform: scale(1); letter-spacing: .12em; } 100% { opacity: 1; transform: scale(1.05); letter-spacing: .14em; } }
@keyframes daw-shake { 0%,100% { transform: none; } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(5px); } }
@keyframes daw-up { 0% { opacity: 0; transform: translateY(10px); } 100% { opacity: 1; transform: none; } }
`;
const LIMIT = 12;   // 秒
/** 空所の1問(TOEIC の Part 5 と同じ形)。札の英文の中の、その語の所を空所にして、同じ品詞の語から選ばせる。
 *  英文の中でその語が形を変えている(annulled など)札では作らない(選択肢の形がそろわず、形だけで当たってしまう) */
export type Cloze = { before: string; after: string; answer: string; choices: string[] };
export function clozeOf(card: ACard & { element?: string; band?: number }, pool: (ACard & { element?: string; band?: number })[]): Cloze | null {
    const wd = card.word;
    if (!wd || !card.text) return null;
    const esc = wd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = card.text.match(new RegExp(`(^|[^A-Za-z])(${esc})(?![A-Za-z])`, 'i'));
    if (!m || m.index === undefined) return null;
    const at = m.index + m[1].length;
    const cand = pool.filter(c => c.word && c.id !== card.id && c.word.toLowerCase() !== wd.toLowerCase() && c.word.includes(' ') === wd.includes(' '))
        .map(c => ({ w: c.word as string, k: (c.element === card.element ? 0 : 6) + Math.abs((c.band || 500) - (card.band || 500)) / 100 + Math.random() * 1.6 })).sort((a, b) => a.k - b.k);
    const others = [...new Set(cand.map(c => c.w))].slice(0, 3);
    if (others.length < 3) return null;
    const cap = /^[A-Z]/.test(card.text.slice(at, at + 1)) ? (x: string) => x[0].toUpperCase() + x.slice(1) : (x: string) => x;
    return { before: card.text.slice(0, at), after: card.text.slice(at + wd.length), answer: cap(wd), choices: [...others.map(cap), cap(wd)].sort(() => Math.random() - 0.5) };
}
export function Awaken({ card, choices, art, lang, onDone, sfx, cloze, auto }: { card: ACard; choices: string[]; art?: string; lang: Lang; onDone: (ok: boolean) => void; sfx?: (n: string) => void; cloze?: Cloze | null; auto?: boolean }) {
    const J = (ja: string, en: string) => lang === 'ja' ? ja : en;
    const [pick, setPick] = useState<string | null>(null);
    const [res, setRes] = useState<null | boolean>(null);
    const opts = useMemo(() => cloze ? cloze.choices : choices, [card.id]);   // eslint-disable-line react-hooks/exhaustive-deps
    const right = cloze ? cloze.answer : card.ja;
    const fin = useRef(false);
    const timers = useRef<number[]>([]);
    const settle = (ok: boolean, x: string | null) => {
        if (fin.current) return; fin.current = true;
        setPick(x); setRes(ok); sfx?.(ok ? 'win' : 'end');
        timers.current.push(window.setTimeout(() => onDone(ok), ok ? 1350 : 2300));
    };
    useEffect(() => {
        timers.current.push(window.setTimeout(() => settle(false, null), LIMIT * 1000));
        if (auto) timers.current.push(window.setTimeout(() => settle(true, right || null), 1500));   // 見せるだけの対戦(幕開け)では、正しい答えが自動で選ばれる
        return () => timers.current.forEach(t => window.clearTimeout(t));
    }, []);   // eslint-disable-line react-hooks/exhaustive-deps
    const cw = typeof window !== 'undefined' ? Math.min(170, Math.round(window.innerHeight * 0.24)) : 160;
    return (
        <div data-act="awaken" style={{ position: 'absolute', inset: 0, zIndex: 92, background: 'radial-gradient(ellipse at 50% 34%, rgba(70,52,10,0.94), rgba(8,6,2,0.97) 70%)', color: '#FFF8E2', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, overflow: 'hidden' }}>
            <style>{AW_CSS}</style>
            <div style={{ width: '100%', maxWidth: 520, textAlign: 'center', animation: 'daw-in .3s ease both' }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 30, letterSpacing: 8, background: 'linear-gradient(180deg, #FFF6C8, #F6C85F 50%, #B8941E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 0 14px rgba(246,200,95,0.7))' }}>{J('覚醒', 'AWAKEN')}</div>
                <div style={{ fontSize: 13.5, color: '#E8D9A8', marginTop: 2 }}>{cloze ? J('空所に入る語を当てれば +2 / +2。出したばかりでも、相手の札を殴れる。', 'Fill the blank for +2 / +2 and an immediate strike.') : J('意味を当てれば +2 / +2。出したばかりでも、相手の札を殴れる。', 'Name the meaning for +2 / +2 and an immediate strike.')}</div>
                <div style={{ height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.16)', overflow: 'hidden', margin: '10px auto 12px', maxWidth: 360 }}>
                    <div style={{ height: '100%', background: 'linear-gradient(90deg, #F6C85F, #FFF6C8)', transformOrigin: '0 50%', animation: res === null ? `daw-time ${LIMIT}s linear forwards` : undefined, transform: res === null ? undefined : 'scaleX(0)' }} />
                </div>
                <div style={{ position: 'relative', width: cw, height: Math.round(cw * 1.39), margin: '0 auto', borderRadius: 12, border: '3px solid #F6C85F', background: art ? `#1B1408 center 30% / cover no-repeat url(${art})` : 'linear-gradient(160deg, #2A2110, #120E07)', boxShadow: '0 14px 34px rgba(0,0,0,0.7), 0 0 30px rgba(246,200,95,0.45)', animation: res === false ? 'daw-shake .5s ease' : undefined }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '24px 6px 8px', borderRadius: '0 0 9px 9px', background: 'linear-gradient(180deg, transparent, rgba(8,6,3,0.95) 55%)' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, color: '#FFF6C8' }}>{cloze && res === null ? '？？？' : card.word}</div>
                    </div>
                    {res === true && (
                        <>
                            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, rgba(246,200,95,0.95) 30%, transparent 68%)', animation: 'daw-burst .9s ease-out forwards', pointerEvents: 'none' }} />
                            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 560, height: 560, borderRadius: '50%', background: 'repeating-conic-gradient(rgba(246,200,95,0.9) 0deg 4deg, transparent 4deg 14deg)', WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 66%)', maskImage: 'radial-gradient(circle, #000 0%, transparent 66%)', animation: 'daw-rays 1.3s ease-out forwards', pointerEvents: 'none' }} />
                        </>
                    )}
                </div>
                <div data-awaken-line style={{ fontFamily: serif, fontStyle: 'italic', fontSize: cloze ? 17 : 15, lineHeight: 1.6, margin: '10px auto 12px', maxWidth: 460, color: '#FFFDF2' }}>
                    {cloze && res === null
                        ? <>{cloze.before}<span style={{ display: 'inline-block', minWidth: 74, borderBottom: '2px solid #F6C85F', margin: '0 4px', color: '#F6C85F', fontStyle: 'normal', fontWeight: 900 }}>&nbsp;</span>{cloze.after}</>
                        : cloze ? <>{cloze.before}<b style={{ color: '#F6C85F', fontStyle: 'normal' }}>{cloze.answer}</b>{cloze.after}</> : card.text}
                </div>
                {res === null && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                        {opts.map(x => <button key={x} data-awaken-choice={x === right ? 'right' : 'wrong'} onClick={() => settle(x === right, x)} style={{ border: '1.5px solid rgba(255,255,255,0.55)', background: 'rgba(30,24,14,0.9)', color: '#FFF8E2', fontWeight: 900, fontSize: 15, lineHeight: 1.4, borderRadius: 12, padding: '13px 8px', cursor: 'pointer' }}>{x}</button>)}
                    </div>
                )}
                {res === true && <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 44, color: '#FFF6C8', textShadow: '0 4px 0 #5B0F1F, 0 0 34px rgba(246,200,95,0.95)', animation: 'daw-word 1.2s cubic-bezier(.2,.8,.2,1) both' }}>+2 / +2</div>}
                {res === false && (
                    <div style={{ animation: 'daw-up .35s ease both' }}>
                        <div style={{ fontSize: 17, fontWeight: 900, color: '#FDA4AF' }}>{pick === null ? J('時間切れ。覚醒しなかった。', 'Out of time. No awakening.') : J('ちがう。覚醒しなかった。', 'Not quite. No awakening.')}</div>
                        <div style={{ fontSize: 15, marginTop: 6, color: '#FFFDF2' }}><b style={{ color: '#F6C85F' }}>{card.word}</b> = {card.ja}</div>
                        {card.lineJa && <div style={{ fontSize: 13, marginTop: 3, color: '#E8D9A8' }}>{card.lineJa}</div>}
                    </div>
                )}
            </div>
        </div>
    );
}
