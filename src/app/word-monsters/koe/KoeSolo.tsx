'use client';
/* eslint-disable @next/next/no-img-element -- 絵は webp に縮めてある。画面いっぱいに敷いて使う */
/**
 * 声の国の「別の入口」(/word-monsters/koe。短い道は /koe)。2026-12-24
 * 本人「いいけど前のはのこしてよ？ストーリー別だから、別につくれば？ホサクとか関係ないでしょ　でも2部もいいストーリーだから」
 *
 * 第1部を遊んでいない人が、この頁を開いて ボタン1つで 第2部・第3部(7つの夜と終章)を 最後まで聞ける。
 * 物語の部品(quest/Koe.tsx ほか)は そのまま使い、solo の引数を渡すだけ。旅の記録は 読まないし書かない(進みは save.ts の鍵)。
 * 流れ: 入口 → 最初の瓶 → 前口上 → 夜ごとに[語り → 遊び → 日誌 → 引き](第六夜の前に 橋。第七夜は 日誌のあとに 七夜の覚え書き)→ 終章 → 最後の頁。進む所は いつも1か所で、戻る道も 地図も無い。
 * 語りの右上の English / 日本語 は 物語の部品の物(quest/koeEn.tsx。鍵は 第1部・旅と同じ duel:lang)。この入口が足した行の英語は script-en.ts。
 * 点の見積もりは この入口だけの数で出す(band.ts)。旅と共用の予想(toeic:items:v1)には 書かない。
 * 入口の画面だけ 先に出し、物語の部品は 押したあとで読む(見えている間に 先読みしておく)。
 */
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { track, trackWhere } from '@/lib/duel-track';
import { setTune } from '../../word-duel/first/tune';
import { sndForce, sndWarm } from '../../word-duel/quest/FxSound';
import type { Solo, SoloAnswer, SoloTale } from '../../word-duel/quest/solo';
import { loadListen, makeDraws } from './draw';
import { SOLO_CSS } from './look';
import { NIGHTS, SOLO_TALE_KEY, addFirst, addUsed, bump, clearSolo, fresh, partOf, readSolo, taleRead, writeSolo, type Save } from './save';
import { DOOR, LAST, NIGHT_NAME, RECAP, TALE_END, TALE_NAME, TALE_NOS, doorGo } from './script';
import { ZERO_K, zeroFetch, zeroUnlock } from './zero-audio';

/** 部品を読んでいる間の画面。字は出さない(暗い中に 細い線が1本 息をする) */
const Wait = () => <div aria-hidden className="ks-wait" />;
const Koe = dynamic(() => import('./KoeFirst'), { ssr: false, loading: Wait });
const Rai = dynamic(() => import('../../word-duel/quest/Rai'), { ssr: false, loading: Wait });
const Oto = dynamic(() => import('../../word-duel/quest/Oto'), { ssr: false, loading: Wait });
const Chiku = dynamic(() => import('../../word-duel/quest/Chiku'), { ssr: false, loading: Wait });
const Garan = dynamic(() => import('../../word-duel/quest/Garan'), { ssr: false, loading: Wait });
const Hino = dynamic(() => import('../../word-duel/quest/Hino'), { ssr: false, loading: Wait });
const Kori = dynamic(() => import('../../word-duel/quest/Kori'), { ssr: false, loading: Wait });
const KoeTale = dynamic(() => import('../../word-duel/quest/KoeTale'), { ssr: false, loading: Wait });
const KoeBridge = dynamic(() => import('./KoeBridge'), { ssr: false, loading: Wait });
const KoeLog = dynamic(() => import('./KoeLog'), { ssr: false, loading: Wait });
const KoeLast = dynamic(() => import('./KoeLog').then(m => m.KoeLast), { ssr: false, loading: Wait });
const KoeZero = dynamic(() => import('./KoeZero'), { ssr: false, loading: Wait });
const KoeSum = dynamic(() => import('./KoeSum'), { ssr: false, loading: Wait });

/** つぎに出す部品を 先に読む。鍵 = 保存の at(1〜7 夜 / 8 終章 / 9 日誌と最後の頁)。0 = 最初の瓶 / 10 = 七夜の覚え書き。読めなくても、出す時に もう一度読む */
const WARM: Record<number, () => Promise<unknown>> = {
    0: () => import('./KoeZero'), 10: () => import('./KoeSum'),
    1: () => import('./KoeFirst'), 2: () => import('../../word-duel/quest/Rai'), 3: () => import('../../word-duel/quest/Oto'), 4: () => import('../../word-duel/quest/Chiku'),
    5: () => import('../../word-duel/quest/Garan'), 6: () => import('../../word-duel/quest/Hino'), 7: () => import('../../word-duel/quest/Kori'), 8: () => import('../../word-duel/quest/KoeTale'), 9: () => import('./KoeLog'),
};
const warm = (at: number) => { const f = WARM[at]; if (f) void f().catch(() => 0); };
const see = (list: string[]) => { for (const s of list) { const im = new Image(); im.src = s; } };

/** 語りの下の曲。旅で この話の下に流れている曲と同じ(声が消える行で止まり、声が戻る行で帰ってくる) */
const TUNE = 'home';
/** 橋を出すのは この夜の前 */
const BRIDGE_AT = 6;
const SOLO_TALE: SoloTale = { part: TALE_NAME, nos: TALE_NOS, taleKey: SOLO_TALE_KEY, endLabel: TALE_END, noLeave: true };
type Act = 'open' | 'after';
/** 最初の瓶を出すのは、はじめて来て まだ 何も聞いていない人だけ */
const needZero = (s: Save) => s.zero === 0 && s.at === 1 && s.step === 'open' && !s.seen;

/** iPhone の消音スイッチで 英語まで消えないように、音の扱いを「再生」にする。この仕組みが無い端末は 何もしない */
const session = (type: 'playback' | 'auto') => { try { const a = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (a) a.type = type; } catch { /* 決められない端末は そのまま */ } };

/** 入口の画面。サーバーで描いて すぐ出す。画面の大きさを見て組みかえる事はしない(look.ts の形だけで 低い画面にも入る) */
function Door({ label, recap, under, onStart }: { label: string; /** 戻ってきた人への1行。無ければ '' */ recap: string; /** ボタンの下の1行 */ under: string; onStart: () => void }) {
    return (
        <div data-koe-door className="ks-door">
            <img className="ks-door-img" src={DOOR.img} alt="" />
            <div aria-hidden className="ks-door-veil" />
            <div className="ks-door-scroll">
                <div aria-hidden className="ks-door-gap" />
                <div className="ks-door-body">
                    <h1 className="ks-door-title">{DOOR.title}</h1>
                    <p className="ks-door-line">{DOOR.line}</p>
                    <p className="ks-door-form">{DOOR.form.map(t => <span key={t}>{t}</span>)}</p>
                    {recap && <p className="ks-door-recap"><b>{DOOR.sofar}</b>{recap}</p>}
                    <div className="ks-door-go"><button data-koe-start className="ks-go" onClick={onStart}>{label}</button></div>
                    <p className="ks-door-under">{under}</p>
                    <p className="ks-door-mark">{DOOR.mark}</p>
                </div>
            </div>
        </div>
    );
}

export default function KoeSolo() {
    // 開いた瞬間は はじめての人の形で描く(サーバーの描画と同じにする)。この端末の進みは、そのすぐあとで読む
    const [save, setSave] = useState<Save>(fresh), cur = useRef<Save>(save);
    const [view, setView] = useState<'door' | 'run'>('door'), [began, setBegan] = useState(false), [bridged, setBridged] = useState(false);
    const [on, setOn] = useState(false), [quiet, setQuiet] = useState(false), [lastOpen, setLastOpen] = useState(false);
    const want = useRef<string | null>(null), box = useRef<HTMLDivElement>(null);

    /** 進みを書きかえて、この端末に残す。続けて呼ばれても 前の書きかえを落とさないように、いちばん新しい形を cur に持つ(Rai は 3問ぶんの答えを 続けて返す) */
    const put = useCallback((f: (s: Save) => Save) => {
        const n = f(cur.current); if (n === cur.current) return;
        // この頁を もう1つ開いて 先の夜まで進めていた時は、古い方の中身で 上書きしない(進んでいる方を採って、そこから続ける)
        const disk = readSolo();
        if (disk && disk.at > cur.current.at) { cur.current = disk; setSave(disk); return; }
        cur.current = n; writeSolo(n); setSave(n);
    }, []);

    useEffect(() => {
        if (/[?&]new\b/.test(window.location.search)) clearSolo();   // 作者とテスター用: 最初から
        let s = readSolo();
        // 終章を読み終えて「おわり」の札の所で閉じた人(最後のボタンを押していない)は、読み終えた事にする。
        // そうしないと、開き直すたびに 終章を 一話めから 読み直す事になり、最後の頁(第1部への道)に着かない
        if (s && s.at === NIGHTS + 1 && taleRead(TALE_NOS.length)) { s = { ...s, at: NIGHTS + 2 }; writeSolo(s); track('quest', 'k_fin'); }
        const at = s ? s.at : 1;
        if (s) { cur.current = s; setSave(s); setBegan(s.at > 1 || s.step !== 'open' || s.seen || s.zero > 0); }
        track('quest', 'k_door');
        // 始めるボタンが見えている間に、つぎに出す部品と 第一夜の最初の絵を読んでおく(はじめての人は 最初の瓶と その声も。日誌や覚え書きから始まる人は その頁も)
        warm(at);
        if (s && s.step === 'log') warm(9);
        if (at > NIGHTS + 1 || (s && at === NIGHTS && s.step === 'after' && !s.sum)) warm(10);
        if (needZero(cur.current)) { warm(0); void zeroFetch(); }
        if (at <= NIGHTS) void loadListen().catch(() => 0);
        if (at === 1) see(['/quest/bg900.webp', '/quest/kai.webp', '/quest/haru.webp', '/monster/m152.webp']);
        return () => { setTune(null); sndForce(false); session('auto'); };
    }, []);

    // 曲: 部品が setQuiet(true) と言っている間は止める。鳴らせなかった時(操作の前・別の画面から戻った時)は、つぎに押した時に もう一度(first のやり方)
    useEffect(() => { if (!on) return; want.current = quiet ? null : TUNE; setTune(want.current); }, [on, quiet]);
    useEffect(() => {
        if (!on) return;
        const again = () => { if (want.current && !document.hidden) setTune(want.current); };
        const hide = () => { if (document.hidden) setTune(null); else again(); };
        // iPhone は 指を離した時(pointerup / touchend)でないと「人が押した」と見なさない。押した時だけ聞いていると、別のアプリから戻ったあと 曲が戻らない
        const evs = ['pointerdown', 'pointerup', 'touchend', 'keydown'] as const;
        evs.forEach(e => window.addEventListener(e, again, { passive: true })); document.addEventListener('visibilitychange', hide);
        return () => { evs.forEach(e => window.removeEventListener(e, again)); document.removeEventListener('visibilitychange', hide); };
    }, [on]);
    // まだ見えていないボタンは 押せないようにする。各夜の終わりのボタンは 2.6秒かけて出る(その前に 最後の一行と「つづく」が出る)。
    // 透明の間も 押せてしまうと、台詞を送っていた指が そのまま当たって、最後の一行を読む前に 次の夜へ飛ぶ。部品の側は変えず、この入口の箱で止める。
    // 止めるのは「出るのを待っている(animation の delay の間)」かつ「まだ透明」のボタンだけ。見えている物・わざと透明にしてある物には さわらない
    useEffect(() => {
        const el = box.current; if (!el) return;
        const stop = (e: Event) => {
            for (let x = (e.target as Element | null)?.closest?.('button,a,[role="button"]') ?? null; x && x !== el; x = x.parentElement) {
                if (typeof x.getAnimations !== 'function') return;
                if (Number(getComputedStyle(x).opacity) > .05) continue;
                const waiting = x.getAnimations().some(a => { const t = a.effect?.getComputedTiming(); return !!t && typeof t.localTime === 'number' && t.localTime < (t.delay || 0); });
                if (waiting) { e.stopPropagation(); e.preventDefault(); return; }
            }
        };
        el.addEventListener('click', stop, true);
        return () => el.removeEventListener('click', stop, true);
    }, []);

    /** 始めるボタン。音は 押した その手の中で 鳴らせるようにする(AudioContext の resume は 部品が 自分の操作でやる) */
    const start = useCallback(() => {
        session('playback'); sndForce(true); sndWarm(['stomp', 'vanish', 'pop', 'chime', 'rumble', 'charge', 'weak', 'tick']);
        // 最初の瓶の間は 曲を鳴らさない(英語の声に かぶせない)。瓶の声は、この手の中で 鳴らせるようにしておく
        if (needZero(cur.current)) { zeroUnlock(); want.current = null; setQuiet(true); } else { want.current = TUNE; setTune(TUNE); }
        setOn(true); setView('run'); track('quest', 'k_start');
    }, []);
    /** 最初の瓶が終わった(押した その手の中で呼ばれるので、曲は ここで鳴らし始める)。heard = 問いを聞いて選んだ */
    const endZero = useCallback((heard: boolean) => {
        put(s => (s.zero ? s : { ...s, zero: heard ? 2 : 1 }));
        want.current = TUNE; setTune(TUNE); setQuiet(false);
    }, [put]);

    // ── 部品へ渡す物。どれも 作り直さない(setQuiet と draw が変わると、部品が 鳴っている音を止めてしまう) ──
    const onSeen = useCallback(() => put(s => (s.seen ? s : { ...s, seen: true })), [put]);
    /** 出した問題を覚える。勝っても負けても呼ばれるので、ここでは「負けたかもしれない」の印だけ付ける(印は 保存に置く。負けの画面で閉じて 開き直した人も 数えられるように) */
    const onUsed = useCallback((ks: string[]) => put(s => ({ ...s, used: addUsed(s.used, ks), maybe: true })), [put]);
    /** 引くたびに呼ばれる。印が付いたまま もう一度 引いたなら、負けて やり直した(読みこみの失敗のやり直しは 印が無いので 数えない) */
    const onDraw = useCallback(() => { if (!cur.current.maybe) return; put(s => ({ ...s, maybe: false, loss: s.loss + 1 })); }, [put]);
    const draws = useMemo(() => makeDraws(() => cur.current.used, onDraw), [onDraw]);
    /** 勝った → 日誌へ */
    const onWin = useCallback(() => {
        const s = cur.current; if (s.at > NIGHTS || s.step !== 'open') return;
        track('quest', `k_n${s.at}_win`);
        put(x => ({ ...x, step: 'log', maybe: false }));
    }, [put]);
    const logNext = useCallback(() => {
        const s = cur.current; if (s.at > NIGHTS || s.step !== 'log') return;
        track('quest', `k_n${s.at}_log`);
        put(x => ({ ...x, step: 'after' }));
    }, [put]);
    /** 引きの終わりのボタン(onNext でも onAfter でも ここ)。2回押されても 夜を1つ飛ばさない */
    const onward = useCallback(() => {
        const s = cur.current; if (s.at > NIGHTS || s.step !== 'after') return;
        if (s.at === NIGHTS) track('quest', 'k_tale');
        put(x => ({ ...x, at: s.at + 1, step: 'open', seen: false, loss: 0, maybe: false }));
    }, [put]);
    const taleEnd = useCallback(() => { if (cur.current.at !== NIGHTS + 1) return; track('quest', 'k_fin'); setLastOpen(true); put(x => ({ ...x, at: NIGHTS + 2 })); }, [put]);
    /** 七夜の覚え書きのボタン。第七夜の日誌のあとなら 第七夜の引きへ。読み終えた人が 入口から開いた時は 最後の頁へ */
    const sumNext = useCallback(() => {
        if (cur.current.at > NIGHTS + 1) { setLastOpen(true); return; }
        track('quest', 'k_sum'); put(x => (x.sum ? x : { ...x, sum: true }));
    }, [put]);
    /** 入口へ戻る(いまは 離れるボタンを出していないので 呼ばれない。出した時は、入口のボタンが 続きの字になる) */
    const onLeave = useCallback(() => { setBegan(true); setView('door'); }, []);
    const endBridge = useCallback(() => setBridged(true), []);
    const toFirst = useCallback(() => { track('quest', 'k_first'); }, []);
    /** 答えるたびに 部品から届く。数えるのは その問いへの最初の答えだけ */
    const onAnswer = useCallback((a: SoloAnswer) => {
        const s = cur.current, n = s.at;
        if (!a.first || n > NIGHTS || s.step !== 'open') return;
        const id = `${n}/${a.k}`; if (s.first.includes(id)) return;   // 開き直したあとに 同じ問いが もう一度 出た時
        if (n === 1) track('quest', 'k_n1_ans');
        const kind = !a.ok ? 'ng' : a.replay > 0 ? 'again' : 'ok';
        // 見積もりに数えるのは「本番に近い形式の問いを 初めて聞いた時の答え」だけ。その夜の数には どれも入れる。数えないのは:
        //   本番に無い形の夜(第三夜・第四夜の鍵は partOf が 0)/ 前の夜に もう出た問い / 最初の瓶で 問いを先に聞いた1本め / 第四夜のレコードで もう聞いた放送
        const before = a.k in s.heard || s.first.some(x => x.slice(x.indexOf('/') + 1) === a.k);
        const bottle = a.k === ZERO_K && s.zero === 2;
        const talk = /^t10-p4-(\d+-\d+)/.exec(a.k), played = !!talk && s.used.includes(`disc-${talk[1]}`);
        const count = partOf(a.k) > 0 && !before && !bottle && !played;
        put(x => ({ ...x, first: addFirst(x.first, id), nights: x.nights.map((t, i) => (i === n - 1 ? bump(t, kind) : t)), heard: count ? { ...x.heard, [a.k]: kind === 'ok' ? 1 : 0 } : x.heard }));
    }, [put]);

    const n = save.at, act: Act = save.step === 'after' ? 'after' : 'open';
    // 七夜の覚え書きは 第七夜の日誌のすぐあと(七つの夜を聞き終えた所)。そのあとに 第七夜の引きが来て、終わりのボタン「このまま、狐のもとへ」が そのまま 終章へ つながる
    const screen = view === 'door' ? 'door' : n > NIGHTS + 1 ? (lastOpen ? 'last' : 'sum') : n > NIGHTS ? 'tale' : save.step === 'log' ? 'log' : n === NIGHTS && save.step === 'after' && !save.sum ? 'sum'
        : needZero(save) ? 'zero' : n === BRIDGE_AT && save.step === 'open' && !save.seen && !bridged ? 'bridge' : 'night';
    /** 検査が見る段の名前(door / zero / pre / n1〜n7 / log / bridge / sum / tale / last)。前口上は 第一夜の題の札を送るまで */
    const step = screen !== 'night' ? screen : n === 1 && save.step === 'open' && !save.seen ? 'pre' : `n${n}`;
    const solo = useMemo<Solo>(() => ({ part: NIGHT_NAME[n - 1], noSkip: true, noLeave: true, noStay: true, ease: Math.min(2, save.loss), onAnswer }), [n, save.loss, onAnswer]);

    // どこで離れたかが分かるように、いまの段を足あとの側へ伝える(管理画面で そのまま読める字で)
    useEffect(() => {
        const name = n <= NIGHTS ? NIGHT_NAME[n - 1] : '';
        trackWhere(`koe ${screen === 'door' ? '入口' : screen === 'zero' ? '最初の瓶' : screen === 'last' ? '最後の頁' : screen === 'sum' ? '七夜の覚え書き' : screen === 'tale' ? '終章' : screen === 'bridge' ? '橋' : screen === 'log' ? `${name} 日誌` : step === 'pre' ? '前口上' : act === 'after' ? `${name} 引き` : name}`);
    }, [screen, step, n, act]);
    // つぎの画面を 先に読んでおく(押した時に 待たせない)
    useEffect(() => {
        if (view !== 'run') return;
        if (n > NIGHTS) { warm(9); warm(8); if (n === NIGHTS + 1) see([LAST.img]); return; }
        if (save.step === 'open') { warm(9); return; }
        warm(n + 1); if (n === NIGHTS) warm(10);
        if (n + 1 === BRIDGE_AT) { void import('./KoeBridge').catch(() => 0); see(['/quest/kai.webp']); }
    }, [view, n, save.step]);

    const night = { act, skipNight: save.seen, onSeen, onUsed, onWin, onLeave, onAfter: onward, onNext: onward, setQuiet, solo };
    const heard = save.nights.reduce((sum, t) => sum + t.ok + t.again, 0), clean = save.nights.reduce((sum, t) => sum + t.ok, 0);
    return (
        <div ref={box} className="ks-root" data-koe-solo data-step={step}>
            <style>{SOLO_CSS}</style>
            {screen === 'door' && <Door label={doorGo(n, began)} recap={began ? RECAP[n] || '' : ''} under={began ? DOOR.underBack : DOOR.under} onStart={start} />}
            {screen === 'zero' && <KoeZero onEnd={endZero} />}
            {screen === 'bridge' && <KoeBridge onEnd={endBridge} />}
            {screen === 'night' && n === 1 && <Koe key={`1-${act}`} {...night} draw={draws.koe} />}
            {screen === 'night' && n === 2 && <Rai key={`2-${act}`} {...night} draw={draws.rai} />}
            {screen === 'night' && n === 3 && <Oto key={`3-${act}`} {...night} draw={draws.oto} />}
            {screen === 'night' && n === 4 && <Chiku key={`4-${act}`} {...night} draw={draws.chiku} />}
            {screen === 'night' && n === 5 && <Garan key={`5-${act}`} {...night} draw={draws.garan} />}
            {screen === 'night' && n === 6 && <Hino key={`6-${act}`} {...night} draw={draws.hino} />}
            {screen === 'night' && n === 7 && <Kori key={`7-${act}`} {...night} draw={draws.kori} soloTaleKey={SOLO_TALE_KEY} />}
            {screen === 'log' && <KoeLog key={n} night={n} tally={save.nights[n - 1]} heard={save.heard} bottle={save.zero === 2} onNext={logNext} />}
            {screen === 'sum' && <KoeSum nights={save.nights} heard={save.heard} done={n > NIGHTS + 1} onNext={sumNext} />}
            {screen === 'tale' && <KoeTale onEnd={taleEnd} onLeave={onLeave} setQuiet={setQuiet} solo={SOLO_TALE} />}
            {screen === 'last' && <KoeLast heard={heard} clean={clean} bottle={save.zero === 2} onFirst={toFirst} />}
        </div>
    );
}
