'use client';

import { useEffect, useRef, useState } from 'react';
import { strike, burst, confetti, fxEl } from './Fx';
import Reels, { rollSlot, type ReelsHandle, type Sym } from '../spin/Reels';
import { HEAT, useHold, afterSpin, afterMiss, HoldLamp, JackFlash, FeverFrame } from './Pachi';
import Fit from '../Fit';

/**
 * 一騎: 野生との短い勝負。本人(2026-12-07)「いちいち野生のモンスターとデュエルする必要はないよね？」「ラディカルに早く、スピーディに終わる仕組み」。
 * 地図の上でそのまま始まり、10〜20秒で終わる。野生が英単語を1つずつ投げる → 意味を3択(1問7秒)。
 * まだ封じていない子は先に2問当てれば勝ち(最大3問)、封じてある子は1問。2問外すと逃げられる。
 * 当てるたびに、上の小さな台が1回まわる(2026-12-08)。野生の絵が3つそろうと「会心」で、その場で勝ち。
 * 名無しの子(2026-12-09 第2巡、本人「根本的に面白く」→ 物語・企画・演出の案を1つに): 白紙団に札を抜かれて名前を失った子。
 * 当てるたびに名前が1文字ずつ戻り、色も戻る。3問当てて名前を呼べた瞬間だけ、暗転と間を置いて大きく見せる。ふだんの勝ちは紙ふぶきを出さない(節目と区別するため)。
 * カードのデュエルは、ジム・ライバル・白紙団・団長・伝説だけに残す。設計は iwasaki の claudedocs/word-duel-rpg-plan.md「続き12」。
 */
export type SkQ = { id: string; word: string; ja: string; choices: string[]; line?: string; lineJa?: string; fresh?: boolean; band?: number };   // fresh: まだ当てたことのない語

const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
const LIMIT = 7000;

export default function Skirmish({ mon, lead, qs, need, bg, strip, onDone, say, sfx, nameless, skip }: {
    /** 英語をとばす */ skip?: boolean;
    mon: { name: string; img: string; el: string; color: string; lv: number; shiny?: boolean; had: boolean; trait?: string; quirk?: string };
    lead: { name: string; img: string; el?: string; color?: string };
    qs: SkQ[];
    need: number;                                    // 勝ちに要る正解の数(まだの子 2、封済 1)
    bg: string;
    strip?: Sym[];                                   // 台に流れる絵。先頭が野生
    onDone: (win: boolean, right: string[], wrong: string[]) => void;
    say: (id: string) => void;
    sfx: (n: string) => void;
    nameless?: boolean;                              // 名無しの子: 当てるたびに名前が戻る
}) {
    // はじめの2回は、ゆっくり(20秒)。何をする画面か分かる前に時間切れで逃げられないように(2026-12-07 広告の初日)
    const [slow] = useState(() => { try { const K = 'duel:quest:skn:v1', n = Number(localStorage.getItem(K) || 0); localStorage.setItem(K, String(n + 1)); return n < 2; } catch { return false; } });
    const limit = slow ? 20000 : LIMIT;
    const [i, setI] = useState(0);
    const [pick, setPick] = useState<string | null | undefined>(undefined);   // undefined = まだ / null = 時間切れ
    const [right, setRight] = useState<string[]>([]);
    const [wrong, setWrong] = useState<string[]>([]);
    const [end, setEnd] = useState<'win' | 'lose' | 'flee' | null>(null);
    const timer = useRef<number | null>(null);
    const reels = useRef<ReelsHandle | null>(null);
    const [crit, setCrit] = useState(false);
    const [jackN, setJackN] = useState(0);   // 大当たりの演出
    const [call, setCall] = useState(0);   // 名無しの子の名前を呼ぶ場面: 0 まだ / 1 暗転と間 / 2 名前が出る
    const monRef = useRef<HTMLImageElement | null>(null); const leadRef = useRef<HTMLImageElement | null>(null); const rootRef = useRef<HTMLDivElement | null>(null);
    const done = useRef(false), sung = useRef(false);   // sung = 会心で 勝ちの音をもう鳴らした
    const q = qs[i];
    const maxMiss = need === 1 ? 1 : 2;

    const finish = (kind: 'win' | 'lose' | 'flee', r: string[], w: string[]) => {
        if (done.current) return; done.current = true;
        if (timer.current) { window.clearTimeout(timer.current); timer.current = null; }   // 逃げたあとに「時間切れ」が走っていた
        setEnd(kind);
        if (nameless && kind === 'win') {
            // 節目: 音を止めて暗くし、一拍おいてから名前を呼ぶ。ここだけ紙ふぶき
            setCall(1);
            window.setTimeout(() => { setCall(2); sfx('win'); const m = monRef.current; if (m) burst(m, fxEl(lead.el), 3, '名前'); confetti(fxEl(lead.el), 60); }, 1400);
            window.setTimeout(() => onDone(true, r, w), 4400);
            return;
        }
        if (!(kind === 'win' && sung.current)) sfx(kind === 'win' ? 'win' : 'end');
        // ふだんの勝ちは短く静かに(紙ふぶきは節目だけ)
        if (kind === 'win') window.setTimeout(() => { const m = monRef.current; if (m) burst(m, fxEl(lead.el), 2, 'とどめ'); }, 380);
        window.setTimeout(() => onDone(kind === 'win', r, w), kind === 'win' ? 900 : 1100);
    };
    useEffect(() => { if (skip && !done.current) finish('win', right, wrong); }, [skip]);   // eslint-disable-line react-hooks/exhaustive-deps
    // 保留: 問題が出るたびに点き、考えている間に色が上がることがある(Pachi.tsx)
    const hold = useHold(q && !end && !nameless ? i : null, right.length, sfx);
    const answer = (c: string | null) => {
        if (done.current || pick !== undefined || !q || end) return;
        if (timer.current) { window.clearTimeout(timer.current); timer.current = null; }
        setPick(c);
        const ok = c === q.ja;
        const r = ok ? [...right, q.id] : right, w = ok ? wrong : [...wrong, q.id];
        setRight(r); setWrong(w);   // 音は 当たる瞬間に strike() が鳴らす
        if (ok) strike(leadRef.current, monRef.current, fxEl(lead.el), { power: r.length, text: nameless ? '1文字もどった' : r.length >= 2 ? `${r.length}連撃` : '命中', root: rootRef.current });
        else strike(monRef.current, leadRef.current, fxEl(mon.el), { power: 2, text: c === null ? '時間切れ' : 'ちがう', hurt: true, root: rootRef.current });
        const over = r.length >= need ? 'win' : w.length >= maxMiss || i + 1 >= qs.length ? 'lose' : null;
        const go = (o: 'win' | 'lose' | null) => { if (o) finish(o, r, w); else { setPick(undefined); setI(i + 1); } };
        // 当てたら台が1回まわる。野生の絵が3つそろえば会心(その場で勝ち)
        if (ok && !nameless && strip && strip.length >= 2 && reels.current) {
            const fin = hold?.fin ?? 0, res = rollSlot(strip, HEAT[fin].pj, HEAT[fin].pr, strip[0]);
            afterSpin(res.kind === 'jack');
            const t0 = Date.now();
            void reels.current.run(res, true).then(() => {
                if (done.current) return;
                if (res.kind === 'jack') { setCrit(true); setJackN(Date.now()); if (monRef.current) burst(monRef.current, fxEl(lead.el), 3, '会心'); sung.current = true; sfx('win'); window.setTimeout(() => go('win'), 1500); }
                else window.setTimeout(() => go(over), Math.max(0, 1150 - (Date.now() - t0)));
            });
        } else { if (!ok && !nameless) afterMiss(); window.setTimeout(() => go(over), ok ? 1150 : 1900); }
    };
    // 1問ごとに声と時間
    useEffect(() => {
        if (!q || end) return;
        const v = window.setTimeout(() => say(q.id), 250);
        const tmo = () => { if (document.hidden) { timer.current = window.setTimeout(tmo, limit); return; } answer(null); }; timer.current = window.setTimeout(tmo, limit + 250);   // 画面を離れている間は時間切れにしない
        return () => { window.clearTimeout(v); if (timer.current) window.clearTimeout(timer.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [i]);

    const answered = pick !== undefined, ok = answered && pick === q?.ja;
    // 名無しの子: 戻った文字だけ見せる。色も、戻った分だけ戻る
    const chars = Array.from(mon.name), got = end === 'win' ? chars.length : Math.floor(chars.length * Math.min(right.length, need) / need);
    const shown = nameless ? chars.map((c, k) => k < got ? c : '■').join('') : mon.name, frac = nameless ? got / chars.length : 1;
    return (
        <Fit h={560} z={115}>
        <div data-skirmish style={{ position: 'fixed', inset: 0, zIndex: 115, overflow: 'hidden', color: '#FFF8E2', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', animation: 'sk-in .25s ease-out both' }}>
            <style>{SK_CSS}</style>
            <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: '50% 38%', filter: 'brightness(.94) saturate(1.08)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 26%, rgba(246,200,95,.16), transparent 46%), linear-gradient(180deg, rgba(8,6,2,.4), rgba(8,6,2,0) 10%, rgba(8,6,2,0) 34%, rgba(8,6,2,.8) 54%, rgba(8,6,2,.94) 68%)' }} />
            {answered && !ok && <div style={{ position: 'absolute', inset: 0, background: 'rgba(185,28,28,.35)', animation: 'sk-flash .5s ease-out both', pointerEvents: 'none' }} />}
            {answered && ok && <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,246,200,.5)', animation: 'sk-flash .4s ease-out both', pointerEvents: 'none' }} />}

            <JackFlash n={jackN} sub="会心 ・ 確変 3回" /><FeverFrame />
            <div ref={rootRef} data-fit-grow style={{ position: 'relative', maxWidth: 460, margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column', padding: '10px 16px 14px', boxSizing: 'border-box', overflowY: 'auto', overflowX: 'hidden' }}>
                {/* 上: 逃げる・星(あと何問) */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <button data-sk-flee data-own-sfx disabled={pick !== undefined || !!end} onClick={() => { if (pick !== undefined || end) return; finish('flee', right, wrong); }} style={{ border: '1px solid rgba(255,246,200,.4)', background: 'rgba(11,9,7,.6)', color: '#E8D9A8', borderRadius: 99, minHeight: 40, opacity: pick !== undefined ? .45 : 1, padding: '5px 16px', fontSize: 12.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>逃げる</button>
                    <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: '#E8D9A8' }}>{nameless ? `${need}問で 名前を呼ぶ` : need === 1 ? '1問勝負' : '先に2問'}</span>
                        {Array.from({ length: need }, (_, k) => <span key={k} data-sk-pip={k < right.length ? 1 : 0} style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${GOLD}`, background: k < right.length ? `radial-gradient(circle at 35% 30%, #FFF6C8, ${GOLD} 60%, #8A6A1C)` : 'rgba(0,0,0,.45)', boxShadow: k < right.length ? `0 0 12px ${GOLD}` : undefined, transition: 'all .25s' }} />)}
                        {Array.from({ length: maxMiss }, (_, k) => <span key={`m${k}`} style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid rgba(239,68,68,.8)', background: k < wrong.length ? '#EF4444' : 'transparent' }} />)}
                    </div>
                </div>

                {/* 台: 当てるたびに1回まわる */}
                {strip && strip.length >= 2 && !nameless && <div data-sk-slot style={{ marginTop: 'min(14px, 1.5vh)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Reels ref={reels} strip={strip} size={46} compact cutin={lead.img} sfx={sfx} idle={[strip[1], strip[0], strip[2 % strip.length]]} />{hold && !end ? <span data-sk-hold style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, padding: '4px 8px 4px 5px', borderRadius: 12, background: 'rgba(11,9,7,.82)' }}><HoldLamp heat={hold.shown} size={22} /></span> : null}</div>}
                {/* 野生 */}
                <div style={{ flex: '1 1 auto', minHeight: 'min-content', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ position: 'relative', animation: end === 'win' ? 'sk-down .8s .5s ease-in both' : end ? 'sk-away .9s ease-in both' : 'sk-float 3s ease-in-out infinite' }}>
                        <div style={{ position: 'absolute', left: '12%', right: '12%', bottom: -4, height: 18, borderRadius: '50%', background: 'radial-gradient(rgba(0,0,0,.6), transparent 70%)' }} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img ref={monRef} src={mon.img} alt="" width={170} height={170} style={{ display: 'block', width: 'min(170px, 20vh)', height: 'min(170px, 20vh)', objectFit: 'contain', filter: `${mon.shiny ? 'hue-rotate(150deg) saturate(1.5) brightness(1.08) ' : ''}${nameless ? `grayscale(${1 - frac}) brightness(${1.5 - frac * .5}) ` : ''}drop-shadow(0 10px 18px rgba(0,0,0,.7))`, transition: 'filter .6s' }} />
                    </div>
                    <div style={{ marginTop: 6, padding: '3px 14px', borderRadius: 99, background: 'rgba(11,9,7,.8)', border: `1px solid ${mon.color}`, fontSize: 13, fontWeight: 800 }}>
                        {nameless ? <span style={{ color: '#C9BB94' }}>名前を抜かれた </span> : mon.shiny ? <span style={{ color: GOLD }}>色違いの</span> : mon.had ? '' : '野生の'}{shown} <span style={{ color: mon.color }}>{mon.el}</span><span style={{ marginLeft: 6, fontSize: 11, color: '#C9BB94' }}>Lv {mon.lv}</span>
                    </div>
                    {/* その子の性格とクセ(2026-12-09 本人「1体ずつに魅力がないと集める気にならない」) */}
                    {/* 外して例文が出ている間は クセの文を引っこめる(例文の分だけ 中身が伸びて、勝負が終わるまで 画面ぜんぶが縮んだままになっていた) */}
                    {!nameless && mon.quirk && !(answered && !ok && q?.line) && <div data-sk-quirk style={{ marginTop: 6, maxWidth: 320, fontSize: 12.5, lineHeight: 1.55, color: '#E8D9A8', textAlign: 'center', textShadow: '0 1px 3px #000' }}>{mon.trait && <b style={{ color: mon.color, marginRight: 6 }}>{mon.trait}</b>}{mon.quirk}</div>}
                </div>

                {/* 言葉 */}
                {q && !end && (
                    <div key={i} style={{ animation: 'sk-word .3s cubic-bezier(.2,1.3,.4,1) both' }}>
                        <div style={{ position: 'relative', textAlign: 'center', padding: '12px 14px 14px', borderRadius: 16, background: 'linear-gradient(180deg, rgba(34,26,10,.96), rgba(14,11,5,.97))', border: `2px solid ${GOLD}`, boxShadow: '0 12px 30px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,246,200,.15)' }}>
                            <div style={{ fontSize: 10.5, fontWeight: 900, letterSpacing: 3, color: GOLD }}>{q.fresh && <span data-sk-new style={{ marginRight: 6, padding: '1px 7px', borderRadius: 99, background: GOLD, color: '#2A1F08', letterSpacing: 1 }}>NEW</span>}{shown}が 言葉を放った ・ {i + 1}問目</div>
                            <button data-sk-word onClick={() => say(q.id)} style={{ display: 'block', width: '100%', border: 'none', background: 'none', color: '#FFFDF2', fontFamily: serif, fontWeight: 900, fontSize: q.word.length > 14 ? 28 : 36, letterSpacing: 1, margin: '4px 0 0', cursor: 'pointer', textShadow: '0 2px 10px #000' }}>{q.word}</button>
                            {answered && <div style={{ marginTop: 4, fontSize: 15, fontWeight: 800, color: ok ? '#86EFAC' : '#FCA5A5', animation: 'sk-word .25s both' }}>{ok ? (q.fresh ? '新しい言葉を手に入れた' : '見切った') : pick === null ? '時間切れ' : 'ちがう'} ・ {q.ja}</div>}
                            {answered && !ok && q.line && <div style={{ marginTop: 5, fontSize: 12.5, lineHeight: 1.5, color: '#E8D9A8' }}>{q.line}<br /><span style={{ color: '#C9BB94' }}>{q.lineJa}</span></div>}
                            {/* 時間 */}
                            <div style={{ position: 'absolute', left: 14, right: 14, bottom: 5, height: 3, borderRadius: 2, background: 'rgba(255,246,200,.15)', overflow: 'hidden' }}>
                                {!answered && <div style={{ height: '100%', background: GOLD, transformOrigin: '0 50%', animation: `sk-time ${limit}ms linear .25s both` }} />}
                            </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                            {q.choices.map(c => {
                                const isRight = c === q.ja, mine = pick === c;
                                // 外して例文が出る時は、正解と 選んだ物だけ残して 例文に場所をゆずる(全部残すと ふつうのスマホでも あふれて、勝負が終わるまで 画面が縮んだままになる)
                                if (answered && !ok && q.line && !isRight && !mine) return null;
                                const st: React.CSSProperties = !answered ? { borderColor: 'rgba(246,200,95,.75)', background: 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98))' }
                                    : isRight ? { borderColor: '#22C55E', background: 'linear-gradient(180deg, rgba(21,128,61,.95), rgba(6,60,26,.98))' }
                                        : mine ? { borderColor: '#EF4444', background: 'linear-gradient(180deg, rgba(153,27,27,.95), rgba(69,10,10,.98))' } : { borderColor: 'rgba(255,246,200,.2)', background: 'rgba(20,14,4,.7)', opacity: .5 };
                                return <button key={c} data-sk-choice={process.env.NODE_ENV !== 'production' ? (isRight ? 'right' : 'wrong') : undefined /* 正解の印は検査用。本番では出さない(画面のコードから答えが読めてしまう) */} data-own-sfx disabled={answered} onClick={() => answer(c)} style={{ border: '2px solid', borderRadius: 14, padding: 'min(14px, 1.4vh) 12px', color: '#fff', fontSize: 16, fontWeight: 800, lineHeight: 1.35, cursor: answered ? 'default' : 'pointer', fontFamily: 'inherit', transition: 'all .15s', ...st }}>{c}</button>;
                            })}
                        </div>
                    </div>
                )}
                {end && (
                    <div style={{ textAlign: 'center', padding: '26px 0 40px', animation: 'sk-word .35s cubic-bezier(.2,1.4,.4,1) both' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 34, letterSpacing: 6, color: end === 'win' ? '#FFF6C8' : '#E8D9A8', textShadow: end === 'win' ? `0 0 24px ${GOLD}, 0 2px 0 #000` : '0 2px 0 #000' }}>{nameless && end === 'win' ? '' : end === 'win' ? (crit ? '会心の一撃' : '勝利') : end === 'flee' ? '逃げた' : need > 1 && right.length === need - 1 ? '惜しい' : '逃げられた'}</div>
                        <div style={{ marginTop: 6, fontSize: 13, color: '#E8D9A8' }}>{nameless && end === 'win' ? '' : end === 'win' ? (mon.had ? `${lead.name}が経験値を得た` : '白い札に言葉を刻む') : nameless ? `名前は まだ戻らない。${shown}は 草むらへ消えた` : need > 1 && right.length === need - 1 && end === 'lose' ? `あと1問だった。${mon.name}は 草むらへ消えた。また会える` : `${mon.name}は 草むらへ消えた`}</div>
                    </div>
                )}

                {/* 名無しの子の名前を呼ぶ場面: 暗転 → 一拍 → 名前 */}
                {call > 0 && (
                    <div data-sk-call style={{ position: 'fixed', inset: 0, zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(4,3,1,.9)', animation: 'sk-in .5s ease-out both', pointerEvents: 'none' }}>
                        {call === 2 && <>
                            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 4, color: '#C9BB94', animation: 'sk-word .5s both' }}>名前を 呼んだ</div>
                            <div style={{ marginTop: 10, fontFamily: serif, fontWeight: 900, fontSize: 'min(64px, 15vw)', letterSpacing: 10, color: '#FFF6C8', textShadow: `0 0 30px ${GOLD}, 0 0 60px ${mon.color}, 0 3px 0 #000`, animation: 'sk-name 1.1s cubic-bezier(.2,1.3,.4,1) both' }}>{mon.name}</div>
                            <div style={{ marginTop: 14, fontSize: 14, color: '#E8D9A8', animation: 'sk-word .5s .7s both' }}>{mon.name}が 振り向いた</div>
                        </>}
                    </div>
                )}
                {/* 相棒 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img ref={leadRef} src={lead.img} alt="" width={72} height={72} style={{ width: 'min(72px, 9vh)', height: 'min(72px, 9vh)', objectFit: 'contain', transform: 'scaleX(-1)', filter: `drop-shadow(0 3px 5px rgba(0,0,0,.6)) drop-shadow(0 0 10px ${lead.color || GOLD}88)` }} />
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: '#E8D9A8' }}>{lead.name}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11.5, color: '#C9BB94' }}>{nameless ? '当てるたびに名前が1文字戻る' : slow ? `正しい意味を選ぶ。${need}問当てれば勝利` : '当てると上のリールが回る。3つそろえば会心'}</span>
                </div>
            </div>
        </div>
        </Fit>
    );
}

const SK_CSS = `
@keyframes sk-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes sk-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes sk-hit { 0% { transform: translateX(0); filter: brightness(3); } 25% { transform: translateX(-14px) rotate(-5deg); } 55% { transform: translateX(10px) rotate(3deg); filter: brightness(1.4); } 100% { transform: none; } }
@keyframes sk-down { 0% { transform: none; opacity: 1; } 30% { transform: scale(1.08); filter: brightness(2.4); } 100% { transform: translateY(26px) scale(.82); opacity: .55; filter: brightness(.7); } }
@keyframes sk-away { 0% { transform: none; opacity: 1; } 100% { transform: translate(140px, -40px) scale(.5); opacity: 0; } }
@keyframes sk-slash { 0% { opacity: 0; transform: translate(-70%, -50%) rotate(-24deg) scaleX(.1); } 35% { opacity: 1; transform: translate(-50%, -50%) rotate(-24deg) scaleX(1); } 100% { opacity: 0; transform: translate(-36%, -50%) rotate(-24deg) scaleX(1.1); } }
@keyframes sk-word { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes sk-time { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@keyframes sk-name { 0% { opacity: 0; transform: scale(1.8); filter: blur(8px); } 60% { opacity: 1; transform: scale(.96); filter: none; } 100% { transform: none; } }
@keyframes sk-flash { 0% { opacity: 0; } 20% { opacity: 1; } 100% { opacity: 0; } }
@keyframes sk-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-9px); } 45% { transform: translateX(7px); } 70% { transform: translateX(-4px); } }
`;
