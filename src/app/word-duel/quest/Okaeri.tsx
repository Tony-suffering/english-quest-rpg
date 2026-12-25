'use client';
/**
 * おかえり(1日に1回、地図に着いた時に出る)
 *
 * 本人(2026-12-23): 3つの目標がいつも見えて、伸びが分かり、毎日ひらく理由が無いと 人は戻ってこない。
 *   3つの目標 = TOEIC 予想(990まで) / 取り戻した言葉(990) / 図鑑(151)
 *   毎日ひらく理由 = 7日でひと回りのスタンプ。石 10,10,20,20,30,30、7日めは 白い紙3枚
 * 日の境目は日本時間。続かなかった日は 1日めから(責めない)。
 * 受け取りは 保存が先、渡すのが後(途中で落ちても 2回は渡らない)。保存できない時は渡さずに閉じる。
 *
 * 毎日ひらいてもらうための しかけ(どれも 渡された時だけ出る。渡されなければ 前のまま):
 *   相棒が待っている(lead) / 前の言葉を1つ たしかめる(review、当たれば ことだま +5) /
 *   1日だけ来られなくても スタンプを消さない(3日以上つづいた人、7日に1回) / 次の節目まで あといくつ / つづけた日と最高
 */
import { useEffect, useRef, useState } from 'react';

type Snap = { toeic: number | null; words: number; dex: number };
/** saved = 来られなかった1日を 相棒が取っておいてくれた日(その日から7日は もう1回は使えない) */
type Store = { day: number; streak: number; best: number; snap: Snap; total: number; saved?: number };
type View = { first: boolean; broken: boolean; streak: number; best: number; total: number; prev: Snap | null; d: number; gap: number; rescued: boolean; savedDay?: number };

const KEY = 'duel:okaeri:v1';
const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);
/** 7日でひと回り。7日めは 石でなく 白い紙 */
const STONES = [10, 10, 20, 20, 30, 30, 0], PAPERS = 3, GOAL = 990;
/** 前の言葉を おぼえていた時の ことだま / 1日あいても消さないのは 何日つづいた人からか / 何日に1回か */
const REVIEW_BONUS = 5, SAFE_FROM = 3, SAFE_EVERY = 7;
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
/** 日の番号から いつも同じ並びを作る(開き直しても 並びは変わらない) */
const shuffled = <T,>(list: T[], seed: number): T[] => {
    const a = list.slice();
    let x = Math.abs(seed) % 233280;
    for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
};
/** 相棒のひとこと。はじめての日 1つ / つづけて来た日 4つ / 2日以上あいた日 3つ。責める言い方は 1つも入れない */
const leadLine = (name: string, v: View): string => {
    if (v.first) return `${name}が きょうから いっしょに歩く`;
    if (v.gap >= 2) return [
        `${name}は 毎朝 戸の前で 待っていた`,
        `${name}が 顔を上げた。待っていたらしい`,
        `また いっしょに歩けるのを ${name}は よろこんでいる`,
    ][v.d % 3];
    return [
        `${name}は けさも 戸の前で 待っていた`,
        `${name}が 走って むかえに来た`,
        `${name}は きのうの言葉を まだ おぼえている`,
        `${name}は もう 出かける したくが できている`,
    ][v.d % 4];
};
/** 次の節目。TOEIC は50点ごと、言葉は50語ごと、図鑑は10体ごと。残りの割合が いちばん小さいものを1つ */
const milestone = (toeic: number | null, words: number, dex: number, dexTotal: number): { left: string; what: string; at: number } | null => {
    const c: { f: number; left: string; what: string; at: number }[] = [];
    const add = (now: number, step: number, cap: number, unit: string, what: string) => {
        if (now < 0 || now >= cap) return;
        const at = Math.min(cap, (Math.floor(now / step) + 1) * step);
        c.push({ f: (at - now) / step, left: `${at - now}${unit}`, what, at });
    };
    if (toeic !== null) add(toeic, 50, GOAL, '点', 'TOEIC 予想');
    add(words, 50, GOAL, '語', '言葉');
    add(dex, 10, dexTotal, '体', '図鑑');
    return c.sort((a, b) => a.f - b.f)[0] || null;
};

type Props = {
    /** いまいる土地(500〜900)。旅が どこまで進んだかを 5つの土地で見せる(2026-12-25 本人「なにをすればいいか明確に」「いまどれくらい進んでいるのか」) */
    land?: number;
    /** TOEIC 予想。まだ測っていなければ null */
    toeic: number | null;
    /** 取り戻した言葉の数(990まで) */
    words: number;
    /** 図鑑にのった数 と 全部の数 */
    dex: number; dexTotal: number;
    /** いま持っている石 */
    stones: number;
    /** 受け取り。スタンプの分は 石と紙の どちらか片方(7日めは 石0・紙3)。前の言葉を おぼえていた時は 石に +5 が足される */
    onClaim: (stones: number, papers: number) => void;
    onClose: () => void;
    sfx?: (n: string) => void;
    /** 待っていた相棒(名前と絵)。無ければ 相棒の絵とひとことは出ない */
    lead?: { name: string; img: string };
    /** 前に答えた言葉を1つ。en = 英語、ja = 正しい意味、wrong = ちがう意味(2つ使う)。無ければ 出ない */
    review?: { en: string; ja: string; wrong: string[] };
};

export default function Okaeri({ toeic, words, dex, dexTotal, stones, onClaim, onClose, sfx, lead, review, land }: Props) {
    const [view, setView] = useState<View | null>(null), [stamped, setStamped] = useState(false), [k, setK] = useState(0);
    /** 前の言葉で 押した答え(1回だけ)。まだなら null */
    const [picked, setPicked] = useState<string | null>(null), [noPic, setNoPic] = useState(false);
    const sfxRef = useRef(sfx), closeRef = useRef(onClose), gone = useRef(false);
    useEffect(() => { sfxRef.current = sfx; closeRef.current = onClose; });

    useEffect(() => {
        const s = load(), d = today();
        if (s && s.day >= d) { closeRef.current(); return; }   // きょうは もう受け取った
        // 1日だけ来られなかった人(3日以上つづいていた)は スタンプを消さない。7日に1回まで
        const gap = s ? d - s.day : 0;
        const rescued = !!s && gap === 2 && s.streak >= SAFE_FROM && !(typeof s.saved === 'number' && d - s.saved < SAFE_EVERY);
        const kept = !!s && (gap === 1 || rescued), streak = kept ? s.streak + 1 : 1;
        let calm = false;
        try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* 古い端末は 動きありで */ }
        let f = 0;
        const t0 = performance.now() + 900, ms = 1000;
        const run = (t: number) => { const p = Math.max(0, Math.min(1, (t - t0) / ms)); setK(calm ? 1 : 1 - (1 - p) ** 3); if (p < 1 && !calm) f = requestAnimationFrame(run); };
        const begin = requestAnimationFrame(t => {
            setView({ first: !s, broken: !!s && !kept, streak, best: Math.max(s?.best || 0, streak), total: (s?.total || 0) + 1, prev: s?.snap || null, d, gap, rescued, savedDay: typeof s?.saved === 'number' ? s.saved : undefined });
            sfxRef.current?.('win');
            run(t);
        });
        const stamp = window.setTimeout(() => { setStamped(true); sfxRef.current?.('select'); }, calm ? 60 : 800);
        return () => { cancelAnimationFrame(begin); cancelAnimationFrame(f); window.clearTimeout(stamp); };
    }, []);

    if (!view) return null;
    const { first, broken, streak, prev, rescued } = view, pos = (streak - 1) % 7, mine = reward(pos), tomorrow = (pos + 1) % 7, toPaper = (6 - pos + 7) % 7 || 7, done = k >= 1;

    // 前の言葉: 正しい意味 + ちがう意味2つ。並びは 日の番号で決まる
    const wrongs = review ? review.wrong.filter((w, i, a) => !!w && w !== review.ja && a.indexOf(w) === i).slice(0, 2) : [];
    const choices = review && review.en && review.ja && wrongs.length ? shuffled([review.ja, ...wrongs], view.d) : [];
    const hit = !!review && picked === review.ja, bonus = hit ? REVIEW_BONUS : 0;
    const pick = (c: string) => {
        if (picked !== null || gone.current || !review) return;
        setPicked(c);
        sfx?.(c === review.ja ? 'select' : 'click');
    };
    const mile = milestone(toeic, words, dex, dexTotal);
    const partner = lead?.name || '相棒';

    const go = () => {
        if (gone.current) return;
        gone.current = true;
        sfx?.('click');
        const d = today(), cur = load();
        if (cur && cur.day >= d) { onClose(); return; }   // ほかの画面で もう受け取っていた
        const saved = rescued ? d : view.savedDay;
        if (!save({ day: d, streak, best: view.best, snap: { toeic, words, dex }, total: view.total, ...(saved === undefined ? {} : { saved }) })) { onClose(); return; }
        onClaim(mine.stones + bonus, mine.papers);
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
            <div className="ok-scroll"><div className="ok-in">
                {/* a. あいさつ(相棒がいれば 絵を左に) */}
                <div className="ok-head" data-lead={lead ? 1 : 0}>
                    {lead && <div className="ok-lead" data-okaeri-lead>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {!noPic && lead.img ? <img src={lead.img} alt={lead.name} draggable={false} onError={() => setNoPic(true)} /> : <i className="ok-lead-none" />}
                    </div>}
                    <div className="ok-head-t">
                    {first ? <>
                        <div className="ok-hi">WORD MONSTERS</div>
                        <div className="ok-big">旅の はじまり</div>
                        <div className="ok-sub">来た日は ここで ことだまがもらえる</div>
                    </> : <>
                        <div className="ok-hi">おかえり</div>
                        {broken ? <div className="ok-big">また来てくれた</div> : <div className="ok-big"><b>{streak}</b>日 つづけて来た</div>}
                        <div className="ok-sub">{broken ? 'きょうから また 1日め' : `いちばん長い記録 ${view.best}日`} ・ 来た日 あわせて {view.total}日</div>
                    </>}
                    {lead && <div className="ok-say" data-okaeri-say>{leadLine(lead.name, view)}</div>}
                    </div>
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
                    {rescued && <div className="ok-saved" data-okaeri-saved>きのうの分は {partner} が 取っておいてくれた</div>}
                    {streak >= 2 && <div className="ok-keep" data-okaeri-best>つづけた日 {streak}日 ・ 最高 {view.best}日</div>}
                    <div className="ok-note">ことだま10こで 白い紙を1枚 開ける。紙を開くと 新しい子が図鑑にのる。</div>
                </div>

                {/* b2. 前の言葉を1つ たしかめる(押せるのは1回。答えなくても 受け取れる) */}
                {review && choices.length > 1 && <div className="ok-card ok-rev" data-okaeri-review data-okaeri-answered={picked === null ? 0 : hit ? 'right' : 'wrong'}>
                    <div className="ok-cap"><span>{view.gap >= 2 ? '前の言葉、おぼえてる？' : 'きのうの言葉、おぼえてる？'}</span></div>
                    <div className="ok-rev-en" lang="en">{review.en}</div>
                    <div className="ok-rev-row">
                        {choices.map(c => {
                            const right = c === review.ja, s = picked === null ? 'open' : right ? (hit ? 'hit' : 'ans') : c === picked ? 'miss' : 'off';
                            return <button key={c} type="button" className="ok-ch" data-okaeri-choice={right ? 'right' : 'wrong'} data-s={s} disabled={picked !== null} onClick={() => pick(c)}>{s === 'hit' && <i className="ok-mk" />}{c}</button>;
                        })}
                    </div>
                    <div className="ok-rev-res" data-okaeri-result data-r={picked === null ? 'open' : hit ? 'right' : 'wrong'}>
                        {picked === null ? `おぼえていたら ことだま +${REVIEW_BONUS}` : hit ? <><i className="ok-mk" />おぼえていた ことだま +{REVIEW_BONUS}</> : `${review.en} = ${review.ja}`}
                    </div>
                </div>}

                {land && <div className="ok-road" data-okaeri-road={land}>
                    <div className="ok-title"><span>旅の行き先</span></div>
                    <div className="ok-card">
                        <div className="ok-road-row">{([[500, '森'], [600, '港町'], [700, '時計塔'], [800, '雪の峠'], [900, '王城']] as const).map(([b, n]) => <div key={b} data-at={b === land ? 1 : b < land ? 2 : 0}><i>{b < land ? '済' : b === land ? 'いま' : ''}</i><span>{n}</span></div>)}</div>
                        <p>5つの土地で ジムに勝ち、王城へ。仲間を集めて、990の言葉を ぜんぶ 取り戻す。</p>
                    </div>
                </div>}

                {/* c. 3つの目標と のび */}
                <div className="ok-goals">
                    <div className="ok-title"><span>{first ? 'この旅の 3つの目標' : broken || rescued ? '前に来た時からの のび' : 'きのうからの のび'}</span></div>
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
                    {mile && <div className="ok-mile" data-okaeri-next>あと <b>{mile.left}</b>で {mile.what} <b>{mile.at}</b></div>}
                </div>

                {/* d. あした */}
                <div className="ok-next" data-seven={tomorrow === 6 ? 1 : 0}>
                    <span>あした来ると</span>
                    <b>{tomorrow === 6 ? `白い紙 ${PAPERS}枚` : `ことだま ${STONES[tomorrow]}こ`}</b>
                    <small>{tomorrow === 6 ? '7日めの ごほうび' : `白い紙${PAPERS}枚まで あと${toPaper}日`}</small>
                </div>

            </div></div>

            {/* e. 受け取る(いつも画面の下に見えている) */}
            <div className="ok-foot">
                <button data-okaeri-go className="ok-go" onClick={go}>受け取って 旅へ</button>
            </div>
        </div>
    );
}

const CSS = `
.ok { position: fixed; inset: 0; z-index: 96; overflow: hidden; display: flex; flex-direction: column; background: radial-gradient(circle at 50% 16%, #3A2A08, #1C160B 46%, #0B0907 78%); color: #FFF8E2; font-family: inherit; text-align: center; animation: ok-in .35s both; -webkit-tap-highlight-color: transparent; }
.ok-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.ok-rays { position: absolute; left: 50%; top: 13%; width: 200vmax; height: 200vmax; margin: -100vmax; background: repeating-conic-gradient(rgba(246,200,95,.1) 0 6deg, transparent 6deg 12deg); animation: ok-spin 40s linear infinite; }
.ok-scroll { position: relative; flex: 1 1 auto; min-height: 0; display: flex; overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
.ok-foot { position: relative; flex: none; width: min(92vw, 420px); margin: 0 auto; padding: 8px 0 max(10px, env(safe-area-inset-bottom)); box-sizing: border-box; }
.ok-foot::before { content: ''; position: absolute; left: -4vw; right: -4vw; bottom: 100%; height: 18px; background: linear-gradient(180deg, transparent, rgba(11,9,7,.85)); pointer-events: none; }
.ok-in { position: relative; width: min(92vw, 420px); margin: auto; padding: 10px 0 14px; box-sizing: border-box; display: flex; flex-direction: column; gap: clamp(8px, 2vh, 18px); }

.ok-hi { font-family: ${serif}; font-size: clamp(13px, 2.4vh, 17px); font-weight: 900; letter-spacing: 7px; text-indent: 7px; color: #F6C85F; animation: ok-up .45s .05s both; }
.ok-big { margin-top: .4vh; font-family: ${serif}; font-size: clamp(22px, 4.4vh, 32px); font-weight: 900; letter-spacing: 2px; line-height: 1.15; color: #FFF6C8; text-shadow: 0 3px 0 #5A3F08, 0 0 30px rgba(246,200,95,.6); animation: ok-slam .5s .2s cubic-bezier(.2,1.3,.4,1) both; }
.ok-big b { margin-right: 4px; font-family: ${impact}; font-size: clamp(44px, 9.4vh, 72px); line-height: .95; letter-spacing: 0; vertical-align: -6%; }
.ok-sub { margin-top: .7vh; font-size: 11px; font-weight: 700; color: #E8D9A8; opacity: .8; animation: ok-up .45s .4s both; }

.ok-head[data-lead="1"] { display: flex; align-items: center; gap: 10px; text-align: left; }
.ok-head-t { min-width: 0; flex: 1; }
.ok-lead { flex: none; width: 84px; height: 84px; animation: ok-up .45s .1s both; }
.ok-lead img { display: block; width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 5px 6px rgba(0,0,0,.55)) drop-shadow(0 0 14px rgba(246,200,95,.35)); animation: ok-bob 2.8s ease-in-out infinite; user-select: none; -webkit-user-drag: none; }
.ok-lead-none { display: block; width: 56px; height: 56px; margin: 14px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #FFF6C8, #F6C85F 45%, rgba(200,150,46,0) 72%); animation: ok-bob 2.8s ease-in-out infinite; }
.ok-head[data-lead="1"] .ok-hi { letter-spacing: 5px; text-indent: 0; }
.ok-head[data-lead="1"] .ok-big { font-size: clamp(18px, 3.4vh, 23px); letter-spacing: 1px; transform-origin: 0 50%; }
.ok-head[data-lead="1"] .ok-big b { font-size: clamp(34px, 6.4vh, 46px); }
.ok-say { margin-top: .6vh; font-size: 11.5px; font-weight: 800; line-height: 1.45; color: #FFE9A0; animation: ok-up .45s .5s both; }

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

.ok-saved { margin-top: clamp(6px, 1.2vh, 10px); font-size: 11px; font-weight: 800; color: #FFE9A0; }
.ok-keep { margin-top: clamp(5px, 1vh, 8px); font-size: 10.5px; font-weight: 700; color: #E8D9A8; opacity: .85; }
.ok-saved + .ok-keep { margin-top: 3px; }

.ok-rev { padding: clamp(8px, 1.5vh, 12px) 10px clamp(7px, 1.3vh, 10px); animation: ok-up .45s .55s both; }
.ok-rev .ok-cap { justify-content: center; }
.ok-rev-en { margin: 2px 0 clamp(6px, 1.2vh, 9px); font-family: ${impact}; font-size: clamp(22px, 4vh, 28px); line-height: 1.15; color: #FFF6C8; text-shadow: 0 2px 0 #5A3F08; overflow-wrap: anywhere; }
.ok-rev-row { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 6px; }
.ok-ch { min-width: 0; min-height: 44px; padding: 4px 5px; border-radius: 10px; border: 1.5px solid rgba(246,200,95,.45); background: rgba(58,39,8,.6); color: #FFF8E2; font-family: inherit; font-size: 12px; font-weight: 800; line-height: 1.3; overflow-wrap: anywhere; cursor: pointer; touch-action: manipulation; transition: opacity .2s, background .2s, border-color .2s; }
.ok-ch:active { transform: translateY(1px); }
.ok-ch:disabled { cursor: default; transform: none; }
.ok-ch[data-s="hit"] { background: #22C55E; border-color: #86EFAC; color: #052E16; }
.ok-ch[data-s="ans"] { background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); border-color: #FFF6C8; color: #2A1F08; }
.ok-ch[data-s="miss"], .ok-ch[data-s="off"] { opacity: .4; }
.ok-mk { display: inline-block; width: 5px; height: 10px; margin: 0 7px 1px 2px; border: solid currentColor; border-width: 0 2.5px 2.5px 0; transform: rotate(45deg); }
.ok-rev-res { margin-top: clamp(5px, 1vh, 8px); min-height: 16px; font-size: 11px; font-weight: 800; line-height: 1.45; color: #E8D9A8; opacity: .85; overflow-wrap: anywhere; }
.ok-rev-res[data-r="right"] { color: #86EFAC; opacity: 1; }
.ok-rev-res[data-r="wrong"] { color: #FFE9A0; opacity: 1; }

.ok-title { display: flex; align-items: center; gap: 10px; margin-bottom: clamp(5px, 1vh, 8px); font-size: 11.5px; font-weight: 900; letter-spacing: 3px; color: #F6C85F; animation: ok-up .45s .6s both; }
.ok-title::before, .ok-title::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(246,200,95,.5)); }
.ok-title::after { transform: scaleX(-1); }
.ok-road { margin-bottom: clamp(8px, 1.6vh, 14px); } .ok-road .ok-card { padding: 10px 10px 9px; animation: ok-up .45s .55s both; } .ok-road-row { position: relative; display: grid; grid-template-columns: repeat(5, 1fr); } .ok-road-row::before { content: ''; position: absolute; left: 10%; right: 10%; top: 13px; height: 2px; background: rgba(246,200,95,.3); } .ok-road-row > div { position: relative; display: grid; justify-items: center; gap: 4px; } .ok-road-row i { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: #1A1408; border: 1.5px solid rgba(246,200,95,.4); font-style: normal; font-size: 9px; font-weight: 900; color: #F6C85F; } .ok-road-row span { font-size: 11px; font-weight: 800; opacity: .6; white-space: nowrap; } .ok-road-row > div[data-at="2"] i { background: #6B5210; color: #FFE9A0; } .ok-road-row > div[data-at="2"] span { opacity: .85; } .ok-road-row > div[data-at="1"] i { width: 34px; height: 34px; margin-top: -3px; background: linear-gradient(180deg, #FFE9A0, #C8962E); border-color: #FFF6C8; color: #2A1F08; box-shadow: 0 0 14px rgba(246,200,95,.8); } .ok-road-row > div[data-at="1"] span { opacity: 1; color: #FFE9A0; } .ok-road p { margin: 8px 2px 0; font-size: 12px; font-weight: 700; line-height: 1.6; text-align: center; opacity: .9; }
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

.ok-mile { margin-top: clamp(5px, 1vh, 8px); font-size: 11.5px; font-weight: 800; color: #E8D9A8; animation: ok-up .45s 1.05s both; }
.ok-mile b { font-family: ${impact}; font-size: 13px; font-weight: 400; color: #FFE9A0; }

.ok-next { display: flex; align-items: baseline; justify-content: center; flex-wrap: wrap; gap: 2px 8px; font-size: 11.5px; font-weight: 800; color: #E8D9A8; animation: ok-up .45s 1.15s both; }
.ok-next b { font-family: ${serif}; font-size: 16px; font-weight: 900; letter-spacing: 1px; color: #FFE9A0; }
.ok-next small { font-size: 10.5px; font-weight: 700; opacity: .7; }
.ok-next[data-seven="1"] { align-self: center; padding: 6px 16px; border-radius: 99px; border: 1.5px solid #F6C85F; background: linear-gradient(180deg, rgba(120,90,20,.55), rgba(58,39,8,.55)); }
.ok-next[data-seven="1"] b { font-size: 19px; color: #FFF6C8; text-shadow: 0 0 14px rgba(246,200,95,.9); animation: ok-glow 1.5s 1.6s ease-in-out infinite; }
.ok-next[data-seven="1"] small { opacity: 1; color: #F6C85F; }

.ok-go { display: block; width: 100%; min-height: clamp(50px, 8vh, 60px); border: 0; border-radius: 16px; background: linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E); color: #2A1F08; font-family: inherit; font-size: 18px; font-weight: 900; letter-spacing: 3px; cursor: pointer; box-shadow: 0 4px 0 #7A5A14, 0 0 26px rgba(246,200,95,.35); animation: ok-up .4s 1.3s both; touch-action: manipulation; }
.ok-go:active { transform: translateY(3px); box-shadow: 0 1px 0 #7A5A14; }

@media (max-height: 600px) { .ok-sub { display: none; } .ok-in { gap: 7px; padding: 6px 0 10px; } .ok-lead { width: 68px; height: 68px; } .ok-lead-none { width: 44px; height: 44px; margin: 12px; } .ok-foot { padding-top: 6px; } }
@media (prefers-reduced-motion: reduce) { .ok, .ok *, .ok *::before, .ok *::after { animation: none !important; } }
@keyframes ok-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes ok-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes ok-slam { from { opacity: 0; transform: scale(2.1); } to { opacity: 1; transform: none; } }
@keyframes ok-stamp { 0% { opacity: 0; transform: scale(2.6) rotate(-14deg); } 60% { opacity: 1; transform: scale(.9) rotate(2deg); } 100% { opacity: 1; transform: none; } }
@keyframes ok-ring { 0% { opacity: .9; transform: scale(1); } 100% { opacity: 0; transform: scale(2.3); } }
@keyframes ok-glow { 0%, 100% { opacity: 1; } 50% { opacity: .6; } }
@keyframes ok-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@keyframes ok-spin { to { transform: rotate(360deg); } }
`;
