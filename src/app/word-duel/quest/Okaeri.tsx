'use client';
/**
 * おかえり(1日に1回、地図に着いた時に出る)
 *
 * 本人(2026-12-23): 3つの目標がいつも見えて、伸びが分かり、毎日ひらく理由が無いと 人は戻ってこない。
 *   3つの目標 = TOEIC 予想(990まで) / 取り戻した言葉(990) / 図鑑(151)
 *   毎日ひらく理由 = 7日でひと回りのスタンプ。石 10,10,20,20,30,30、7日めは 白い紙3枚
 * 日の境目は日本時間。続かなかった日は 1日めから(責めない)。
 * 受け取りは 保存が先、渡すのが後(途中で落ちても 2回は渡らない)。保存できない時は渡さずに閉じる。
 */
import { useEffect, useRef, useState } from 'react';

type Snap = { toeic: number | null; words: number; dex: number };
type Store = { day: number; streak: number; best: number; snap: Snap; total: number };
type View = { first: boolean; broken: boolean; streak: number; best: number; total: number; prev: Snap | null };

const KEY = 'duel:okaeri:v1';
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
/** 7日でひと回り。7日めは 石でなく 白い紙 */
const STONES = [10, 10, 20, 20, 30, 30, 0], PAPERS = 3, GOAL = 990;
const reward = (i: number) => i === 6 ? { stones: 0, papers: PAPERS } : { stones: STONES[i], papers: 0 };
const rewardText = (i: number) => i === 6 ? `紙${PAPERS}枚` : `+${STONES[i]}`;

const load = (): Store | null => {
    try {
        const s = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (s && typeof s.day === 'number' && typeof s.streak === 'number') return s as Store;
    } catch { /* 読めなければ はじめての日として扱う */ }
    return null;
};
const save = (s: Store): boolean => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); return load()?.day === s.day; } catch { return false; }
};

/** きょうの分を まだ受け取っていなければ true */
export function okaeriDue(): boolean {
    if (typeof window === 'undefined') return false;
    const s = load();
    return !s || s.day < today();
}

const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', impact = '"Arial Black", Impact, Arial, sans-serif';
const frac = (n: number, of: number) => of > 0 ? Math.max(0, Math.min(1, n / of)) : 0;
const toeicFrac = (n: number) => Math.max(0, Math.min(1, (n - 10) / 980));
const mix = (a: number, b: number, e: number) => a + (b - a) * e;

type Props = {
    /** TOEIC 予想。まだ測っていなければ null */
    toeic: number | null;
    /** 取り戻した言葉の数(990まで) */
    words: number;
    /** 図鑑にのった数 と 全部の数 */
    dex: number; dexTotal: number;
    /** いま持っている石 */
    stones: number;
    /** 受け取り。石と紙は どちらか片方だけが入る(7日めは 石0・紙3) */
    onClaim: (stones: number, papers: number) => void;
    onClose: () => void;
    sfx?: (n: string) => void;
};

export default function Okaeri({ toeic, words, dex, dexTotal, stones, onClaim, onClose, sfx }: Props) {
    const [view, setView] = useState<View | null>(null), [stamped, setStamped] = useState(false), [k, setK] = useState(0);
    const sfxRef = useRef(sfx), closeRef = useRef(onClose), gone = useRef(false);
    useEffect(() => { sfxRef.current = sfx; closeRef.current = onClose; });

    useEffect(() => {
        const s = load(), d = today();
        if (s && s.day >= d) { closeRef.current(); return; }   // きょうは もう受け取った
        const kept = !!s && s.day === d - 1, streak = kept ? s.streak + 1 : 1;
        let calm = false;
        try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* 古い端末は 動きありで */ }
        let f = 0;
        const t0 = performance.now() + 900, ms = 1000;
        const run = (t: number) => { const p = Math.max(0, Math.min(1, (t - t0) / ms)); setK(calm ? 1 : 1 - (1 - p) ** 3); if (p < 1 && !calm) f = requestAnimationFrame(run); };
        const begin = requestAnimationFrame(t => {
            setView({ first: !s, broken: !!s && !kept, streak, best: Math.max(s?.best || 0, streak), total: (s?.total || 0) + 1, prev: s?.snap || null });
            sfxRef.current?.('win');
            run(t);
        });
        const stamp = window.setTimeout(() => { setStamped(true); sfxRef.current?.('select'); }, calm ? 60 : 800);
        return () => { cancelAnimationFrame(begin); cancelAnimationFrame(f); window.clearTimeout(stamp); };
    }, []);

    if (!view) return null;
    const { first, broken, streak, prev } = view, pos = (streak - 1) % 7, mine = reward(pos), tomorrow = (pos + 1) % 7, toPaper = (6 - pos + 7) % 7 || 7, done = k >= 1;

    const go = () => {
        if (gone.current) return;
        gone.current = true;
        sfx?.('click');
        const d = today(), cur = load();
        if (cur && cur.day >= d) { onClose(); return; }   // ほかの画面で もう受け取っていた
        if (!save({ day: d, streak, best: view.best, snap: { toeic, words, dex }, total: view.total })) { onClose(); return; }
        onClaim(mine.stones, mine.papers);
        onClose();
    };

    const rows: { id: string; label: string; now: number | null; from: number; of: number; f0: number; f1: number; none?: string }[] = [
        { id: 'toeic', label: 'TOEIC 予想', now: toeic, from: prev?.toeic ?? toeic ?? 0, of: GOAL, f0: prev?.toeic != null ? toeicFrac(prev.toeic) : 0, f1: toeic === null ? 0 : toeicFrac(toeic), none: 'まだ測っていない ・ あと少し答えると出る' },
        { id: 'words', label: '取り戻した言葉', now: words, from: prev?.words ?? words, of: GOAL, f0: prev ? frac(prev.words, GOAL) : 0, f1: frac(words, GOAL) },
        { id: 'dex', label: '図鑑', now: dex, from: prev?.dex ?? dex, of: dexTotal, f0: prev ? frac(prev.dex, dexTotal) : 0, f1: frac(dex, dexTotal) },
    ];

    return (
        <div data-okaeri data-okaeri-streak={streak} className="ok" role="dialog" aria-label="おかえり">
            <style>{CSS}</style>
            <div className="ok-bg"><i className="ok-rays" /></div>
            <div className="ok-in">
                {/* a. あいさつ */}
                <div className="ok-head">
                    {first ? <>
                        <div className="ok-hi">WORD MONSTERS</div>
                        <div className="ok-big">旅の はじまり</div>
                        <div className="ok-sub">来た日は ここで ことだまがもらえる</div>
                    </> : <>
                        <div className="ok-hi">おかえり</div>
                        {broken ? <div className="ok-big">また来てくれた</div> : <div className="ok-big"><b>{streak}</b>日 つづけて来た</div>}
                        <div className="ok-sub">{broken ? 'きょうから また 1日め' : `いちばん長い記録 ${view.best}日`} ・ 来た日 あわせて {view.total}日</div>
                    </>}
                </div>

                {/* b. 7日のスタンプ */}
                <div className="ok-card ok-stamps">
                    <div className="ok-cap"><span>きょうは {pos + 1}日め</span><span className="ok-have">いまの ことだま <b>{stones}</b>{stamped && <em data-okaeri-got>{mine.papers ? `白い紙 +${mine.papers}` : `+${mine.stones}`}</em>}</span></div>
                    <div className="ok-row">
                        {STONES.map((_, i) => {
                            const s = i < pos ? 'past' : i > pos ? 'next' : stamped ? 'now' : 'wait';
                            return (
                                <div key={i} className="ok-st" data-s={s} data-paper={i === 6 ? 1 : 0}>
                                    <span className="ok-disc">{s === 'past' || s === 'now' ? <i className="ok-chk" /> : i === 6 ? <i className="ok-paper" /> : <b>{i + 1}</b>}</span>
                                    <em>{rewardText(i)}</em>
                                </div>
                            );
                        })}
                    </div>
                    <div className="ok-note">ことだま10こで 白い紙を1枚 開ける。紙を開くと 新しい子が図鑑にのる。</div>
                </div>

                {/* c. 3つの目標と のび */}
                <div className="ok-goals">
                    <div className="ok-title"><span>{first ? 'この旅の 3つの目標' : broken ? '前に来た時からの のび' : 'きのうからの のび'}</span></div>
                    <div className="ok-card">
                        {rows.map((r, i) => {
                            const gain = r.now === null ? 0 : r.now - r.from, shown = r.now === null ? 0 : Math.round(mix(r.from, r.now, k));
                            return (
                                <div key={r.id} className="ok-g" data-okaeri-goal={r.id} style={{ animationDelay: `${.7 + i * .1}s` }}>
                                    <span className="ok-gl">{r.label}</span>
                                    {r.now === null ? <span className="ok-none">{r.none}</span> : <span className="ok-gv">{done && gain > 0 && <em>+{gain}</em>}<b>{shown}</b><small>/ {r.of}</small></span>}
                                    <span className="ok-bar"><i style={{ transform: `scaleX(${mix(r.f0, r.f1, k)})` }} /></span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* d. あした */}
                <div className="ok-next" data-seven={tomorrow === 6 ? 1 : 0}>
                    <span>あした来ると</span>
                    <b>{tomorrow === 6 ? `白い紙 ${PAPERS}枚` : `ことだま ${STONES[tomorrow]}こ`}</b>
                    <small>{tomorrow === 6 ? '7日めの ごほうび' : `白い紙${PAPERS}枚まで あと${toPaper}日`}</small>
                </div>

                {/* e. 受け取る */}
                <button data-okaeri-go className="ok-go" onClick={go}>受け取って 旅へ</button>
            </div>
        </div>
    );
}

const CSS = `
.ok { position: fixed; inset: 0; z-index: 96; overflow-x: hidden; overflow-y: auto; display: flex; background: radial-gradient(circle at 50% 16%, #3A2A08, #1C160B 46%, #0B0907 78%); color: #FFF8E2; font-family: inherit; text-align: center; animation: ok-in .35s both; -webkit-tap-highlight-color: transparent; }
.ok-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.ok-rays { position: absolute; left: 50%; top: 13%; width: 200vmax; height: 200vmax; margin: -100vmax; background: repeating-conic-gradient(rgba(246,200,95,.1) 0 6deg, transparent 6deg 12deg); animation: ok-spin 40s linear infinite; }
.ok-in { position: relative; width: min(92vw, 420px); margin: auto; padding: 10px 0 12px; box-sizing: border-box; display: flex; flex-direction: column; gap: clamp(8px, 2vh, 18px); }

.ok-hi { font-family: ${serif}; font-size: clamp(13px, 2.4vh, 17px); font-weight: 900; letter-spacing: 7px; text-indent: 7px; color: #F6C85F; animation: ok-up .45s .05s both; }
.ok-big { margin-top: .4vh; font-family: ${serif}; font-size: clamp(22px, 4.4vh, 32px); font-weight: 900; letter-spacing: 2px; line-height: 1.15; color: #FFF6C8; text-shadow: 0 3px 0 #5A3F08, 0 0 30px rgba(246,200,95,.6); animation: ok-slam .5s .2s cubic-bezier(.2,1.3,.4,1) both; }
.ok-big b { margin-right: 4px; font-family: ${impact}; font-size: clamp(44px, 9.4vh, 72px); line-height: .95; letter-spacing: 0; vertical-align: -6%; }
.ok-sub { margin-top: .7vh; font-size: 11px; font-weight: 700; color: #E8D9A8; opacity: .8; animation: ok-up .45s .4s both; }

.ok-card { border-radius: 14px; background: rgba(11,9,7,.72); border: 1px solid rgba(246,200,95,.35); }
.ok-stamps { padding: clamp(8px, 1.5vh, 13px) 10px clamp(8px, 1.4vh, 12px); animation: ok-up .45s .45s both; }
.ok-cap { display: flex; align-items: center; justify-content: space-between; min-height: 20px; padding: 0 2px; font-size: 11.5px; font-weight: 900; letter-spacing: 2px; color: #F6C85F; }
.ok-have { letter-spacing: 0; font-weight: 700; color: #E8D9A8; }
.ok-have b { font-family: ${impact}; font-size: 14px; color: #FFF8E2; }
.ok-have em { display: inline-block; margin-left: 6px; padding: 1px 8px; border-radius: 99px; background: #22C55E; color: #052E16; font-style: normal; font-size: 11.5px; font-weight: 900; animation: ok-slam .4s cubic-bezier(.2,1.5,.4,1) both; }
.ok-row { position: relative; display: grid; grid-template-columns: repeat(7, 1fr); margin-top: clamp(6px, 1.2vh, 10px); }
.ok-row::before { content: ''; position: absolute; left: 7%; right: 7%; top: 17px; height: 2px; background: rgba(246,200,95,.22); }
.ok-st { position: relative; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.ok-disc { position: relative; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; box-sizing: border-box; background: #1C160B; border: 1.5px solid rgba(246,200,95,.32); }
.ok-disc b { font-family: ${impact}; font-size: 14px; color: #E8D9A8; opacity: .6; }
.ok-st em { font-style: normal; font-size: 10.5px; font-weight: 800; color: #E8D9A8; opacity: .7; white-space: nowrap; }
.ok-st[data-s="past"] .ok-disc { background: linear-gradient(180deg, #D9B04C, #A67C1E); border-color: #7A5A14; }
.ok-st[data-s="past"] em { opacity: .45; }
.ok-st[data-s="wait"] .ok-disc { border-color: #F6C85F; }
.ok-st[data-s="wait"] .ok-disc b, .ok-st[data-s="wait"] em { opacity: 1; color: #FFE9A0; }
.ok-st[data-s="now"] .ok-disc { background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); border-color: #FFF6C8; box-shadow: 0 0 16px rgba(246,200,95,.75); animation: ok-stamp .45s cubic-bezier(.2,1.4,.4,1) both; }
.ok-st[data-s="now"] .ok-disc::after { content: ''; position: absolute; inset: -3px; border-radius: 50%; border: 2px solid #FFE9A0; opacity: 0; animation: ok-ring .7s .12s ease-out both; }
.ok-st[data-s="now"] em { opacity: 1; color: #FFE9A0; }
.ok-chk { display: block; width: 8px; height: 15px; margin-top: -3px; border: solid #2A1F08; border-width: 0 3.5px 3.5px 0; transform: rotate(45deg); }
.ok-paper { position: relative; display: block; width: 17px; height: 21px; border-radius: 2px; background: linear-gradient(160deg, #FFFDF2, #E8D9A8); transform: rotate(-8deg); opacity: .9; }
.ok-paper::after { content: ''; position: absolute; right: 0; top: 0; width: 6px; height: 6px; background: #1C160B; border-bottom-left-radius: 3px; }
.ok-st[data-paper="1"][data-s="next"] .ok-disc, .ok-st[data-paper="1"][data-s="wait"] .ok-disc { border-color: #F6C85F; }
.ok-st[data-paper="1"][data-s="next"] em { opacity: 1; color: #FFE9A0; }
.ok-note { margin-top: clamp(6px, 1.2vh, 10px); padding-top: clamp(5px, 1vh, 8px); border-top: 1px solid rgba(246,200,95,.16); font-size: 10.5px; line-height: 1.55; color: #E8D9A8; opacity: .85; }

.ok-title { display: flex; align-items: center; gap: 10px; margin-bottom: clamp(5px, 1vh, 8px); font-size: 11.5px; font-weight: 900; letter-spacing: 3px; color: #F6C85F; animation: ok-up .45s .6s both; }
.ok-title::before, .ok-title::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(246,200,95,.5)); }
.ok-title::after { transform: scaleX(-1); }
.ok-goals .ok-card { padding: 0 12px; animation: ok-up .45s .65s both; }
.ok-g { display: grid; grid-template-columns: auto 1fr; align-items: baseline; column-gap: 8px; padding: clamp(6px, 1.25vh, 10px) 0 clamp(7px, 1.35vh, 11px); text-align: left; animation: ok-up .45s both; }
.ok-g + .ok-g { border-top: 1px solid rgba(246,200,95,.16); }
.ok-gl { font-size: 11.5px; font-weight: 900; letter-spacing: 1.5px; color: #F6C85F; white-space: nowrap; }
.ok-gv { justify-self: end; display: flex; align-items: baseline; gap: 5px; white-space: nowrap; }
.ok-gv b { font-family: ${impact}; font-size: clamp(21px, 3.9vh, 28px); line-height: 1; color: #FFF6C8; text-shadow: 0 2px 0 #5A3F08; }
.ok-gv small { font-size: 11px; font-weight: 800; color: #E8D9A8; opacity: .7; }
.ok-gv em { align-self: center; padding: 1px 8px; border-radius: 99px; background: #22C55E; color: #052E16; font-style: normal; font-family: ${impact}; font-size: 12px; animation: ok-slam .4s cubic-bezier(.2,1.5,.4,1) both; }
.ok-none { justify-self: end; font-size: 10.5px; font-weight: 700; color: #E8D9A8; opacity: .8; text-align: right; }
.ok-bar { grid-column: 1 / -1; display: block; height: 5px; margin-top: 6px; border-radius: 99px; background: rgba(255,255,255,.12); overflow: hidden; }
.ok-bar i { display: block; width: 100%; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #C8962E, #FFE9A0); transform-origin: 0 50%; will-change: transform; }

.ok-next { display: flex; align-items: baseline; justify-content: center; flex-wrap: wrap; gap: 2px 8px; font-size: 11.5px; font-weight: 800; color: #E8D9A8; animation: ok-up .45s 1.15s both; }
.ok-next b { font-family: ${serif}; font-size: 16px; font-weight: 900; letter-spacing: 1px; color: #FFE9A0; }
.ok-next small { font-size: 10.5px; font-weight: 700; opacity: .7; }
.ok-next[data-seven="1"] { align-self: center; padding: 6px 16px; border-radius: 99px; border: 1.5px solid #F6C85F; background: linear-gradient(180deg, rgba(120,90,20,.55), rgba(58,39,8,.55)); }
.ok-next[data-seven="1"] b { font-size: 19px; color: #FFF6C8; text-shadow: 0 0 14px rgba(246,200,95,.9); animation: ok-glow 1.5s 1.6s ease-in-out infinite; }
.ok-next[data-seven="1"] small { opacity: 1; color: #F6C85F; }

.ok-go { display: block; width: 100%; min-height: clamp(52px, 8vh, 60px); border: 0; border-radius: 16px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 18px; font-weight: 900; letter-spacing: 3px; cursor: pointer; box-shadow: 0 4px 0 #7A5A14, 0 0 26px rgba(246,200,95,.35); animation: ok-up .4s 1.3s both; touch-action: manipulation; }
.ok-go:active { transform: translateY(3px); box-shadow: 0 1px 0 #7A5A14; }

@media (max-height: 600px) { .ok-sub { display: none; } .ok-in { gap: 7px; padding: 6px 0 8px; } }
@media (prefers-reduced-motion: reduce) { .ok, .ok *, .ok *::before, .ok *::after { animation: none !important; } }
@keyframes ok-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes ok-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes ok-slam { from { opacity: 0; transform: scale(2.1); } to { opacity: 1; transform: none; } }
@keyframes ok-stamp { 0% { opacity: 0; transform: scale(2.6) rotate(-14deg); } 60% { opacity: 1; transform: scale(.9) rotate(2deg); } 100% { opacity: 1; transform: none; } }
@keyframes ok-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(2.3); } }
@keyframes ok-glow { 0%, 100% { opacity: 1; } 50% { opacity: .6; } }
@keyframes ok-spin { to { transform: rotate(360deg); } }
`;
