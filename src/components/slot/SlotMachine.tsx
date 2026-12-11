'use client';
/**
 * 超デラックス スロットの台(見た目)。頭脳は lib/slot。とにおラボ(WORD DUEL)と英語魂の両方で、この同じ部品を使う。
 *
 *   const slot = useMemo(() => createSlot({ app: 'word-duel' }), []);
 *   const ref = useRef<SlotMachineHandle>(null);
 *   <SlotMachine ref={ref} slot={slot} size="full" />          // 画面いっぱいの台
 *   <SlotMachine ref={ref} slot={slot} size="mini" />          // カードの上に重ねる小さい台
 *   ref.current?.spin({ correct: true });                      // カードを1枚めくった / 言葉を当てた
 *
 * full は真ん中の大きなボタン1つで打てる(片手・親指)。まわす / 演出の PUSH / 目押しの停止 / 早送り を、同じボタンが受ける。
 * onLever を渡すと、ボタンを押しても勝手には回らない(呼ぶ側が、英語の1枚を出してから spin を呼ぶ)。
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Slot } from '../../lib/slot/engine';
import type { BetOpt, Game } from '../../lib/slot/types';
import { SLOT_CSS } from './css';
import { Director, type Hud, type RushCard, type SlotCue } from './director';
export type { SlotCue } from './director';
import { ReelSet, loadImages, loadSkin, type LoadedSkin, type ReelSkin } from './reels';
export type { ReelSkin, SymArt } from './reels';
import { SlotSound } from './sound';
import { LCD, THEME_DUEL, WORDS, type SlotTheme } from './theme';

/** 大きいボタンの横の小さいボタン。tone = 'red' は消す系 */
export type SubBtn = { label: string; sub?: string; on?: boolean; tone?: 'red'; /** 大きく出す(その側に1つだけのとき) */ big?: boolean; onPress: () => void };

export type SlotMachineHandle = {
    /** 1ゲーム回す。演出が終わったら結果を返す。回っている最中なら null */
    spin: (o?: BetOpt) => Promise<Game | null>;
    busy: () => boolean;
    sound: () => SlotSound;
    /** 頭脳の状態を外から変えたとき(reset など)に、画面を合わせ直す */
    sync: () => void;
    /** 直近の描画の間隔(ms)。60fps の確かめ用 */
    frames: () => number[];
};
type Props = {
    slot: Slot;
    size?: 'full' | 'mini';
    theme?: SlotTheme;
    onLever?: () => void;
    /** 大きいボタンの左右の小さいボタンを差しかえる(片側2つまで)。渡さなければ 目押し と 音 */
    subs?: { l?: SubBtn[]; r?: SubBtn[] };
    onGame?: (g: Game) => void;
    /** 演出の合図(予告の段の色・リーチ・当たり・状態の出入り)。台のうしろで騒ぐものが聞く */
    onCue?: (c: SlotCue) => void;
    /** リールの絵をカードやモンスターにする。台を出したときと、1ゲーム終わるたびに呼ばれる(次のゲームの絵を返す)。無ければ元の絵柄 */
    deal?: () => ReelSkin | null;
    /**
     * 英語の1枚を、台の上の画面に出す(めくる → 覚えていた / 忘れていた)。答えたら onAnswer。呼ぶ側が spin({ correct }) を呼び、次の札を渡す。
     * 渡さなければ出さない(札は台の外でめくる形)。RUSH 中と、回っているあいだは出ない。小さい台では出ない
     */
    study?: StudyCard | null;
    onAnswer?: (correct: boolean) => void;
    /** 札は英語だけ。めくる・覚えていた/忘れていた を出さず、1回押すとそのまま回る(onAnswer(true) が呼ばれる) */
    oneTap?: boolean;
    /** 1ゲーム終わるたびに、リールの上に出す一言(何がそろって、何が入ったか)。渡さなければ小役の名前と払い出し。null を返すと出さない */
    callout?: (g: Game) => SlotCall | null;
    /** RUSH で流す札(今日まわしたカード)。1ゲームごとに1枚もらう */
    nextCard?: () => RushCard | null;
    className?: string;
};
export type SlotCall = { title: string; sub?: string; hot?: boolean };
const baseCall = (g: Game): SlotCall | null => (g.flag === 'bell' ? { title: 'BELL', sub: `+${g.payout}` } : g.flag === 'cherry' ? { title: 'CHERRY', sub: `+${g.payout}` } : g.flag === 'replay' ? { title: 'REPLAY' } : null);
export type StudyCard = { en: string; ja: string; src?: string; tag?: string };
const pad = (n: number, w: number) => String(Math.max(0, Math.floor(n))).padStart(w, '0');

const SlotMachine = forwardRef<SlotMachineHandle, Props>(function SlotMachine({ slot, size = 'full', theme = THEME_DUEL, onLever, subs, onGame, onCue, deal, study, onAnswer, oneTap, callout, nextCard, className }, ref) {
    const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
    const dir = useRef<Director | null>(null), reels = useRef<ReelSet | null>(null), snd = useRef<SlotSound | null>(null);
    const meoshi = useRef(false), queued = useRef(false);
    const cb = useRef({ onLever, onGame, onCue, deal, nextCard, callout }); cb.current = { onLever, onGame, onCue, deal, nextCard, callout };
    const [call, setCall] = useState<(SlotCall & { k: number; combo: number }) | null>(null), callT = useRef(0), combo = useRef(0);
    const [flip, setFlip] = useState(false);
    const studyOn = useRef(false), flipRef = useRef(false), cb2 = useRef<((ok: boolean) => void) | undefined>(undefined);
    useEffect(() => { setFlip(false); }, [study?.en]);
    const skinWait = useRef<LoadedSkin | null>(null);   // 読みこめた次の絵。回っている最中には帯を作らない(重いので、止まってから)
    const [hud, setHudState] = useState<Hud>(() => { const s = slot.state(); return { mode: s.mode, big: s.bonusBig, since: s.since, credit: s.credit, win: 0, czLeft: s.czLeft, rushLeft: s.rushLeft, chain: s.chain, result: null, btn: '', busy: false }; });
    const [ready, setReady] = useState(false), [mute, setMute] = useState(false), [eye, setEye] = useState(false);
    const mini = size === 'mini';

    useEffect(() => {
        const el = root.current, canvas = cv.current; if (!el || !canvas) return;
        let dead = false;
        const sound = new SlotSound(); snd.current = sound; setMute(sound.set.mute);
        const fit = () => {
            const w = el.clientWidth; el.style.setProperty('--u', `${w / 390}px`);
            const win = canvas.parentElement; if (win && reels.current) reels.current.layout(win.clientWidth, win.clientHeight, reels.current.positions());
            dir.current?.resize(w, el.clientHeight);
        };
        el.style.setProperty('--u', `${el.clientWidth / 390}px`);
        // 最初のリールの絵(カード・モンスター)は、絵柄と同時に読みはじめる(順番に読むと、そのぶん台が出るのが遅れる)
        const first = cb.current.deal?.(); const firstSkin = first ? loadSkin(first) : null;
        loadImages(theme.face).then(images => {
            if (dead) return;
            const rs = new ReelSet(canvas, images); reels.current = rs;
            const win = canvas.parentElement;
            rs.layout(win?.clientWidth || 300, win?.clientHeight || 200, [1, 3, 5]);
            const d = new Director({ root: el, reels: rs, snd: sound, theme, mini, setHud: p => setHudState(h => ({ ...h, ...p })), meoshi: () => meoshi.current, nextCard: () => cb.current.nextCard?.() ?? null, onCue: c => cb.current.onCue?.(c) });
            dir.current = d; d.resize(el.clientWidth, el.clientHeight); d.sync(slot.state());
            if (firstSkin) firstSkin.then(sk => { if (!dead) rs.setSkin(sk, 'now'); setReady(true); });
            else setReady(true);
        }).catch(() => { /* 絵が読めなければ、台は出さない */ });
        const ro = new ResizeObserver(fit); ro.observe(el);
        return () => { dead = true; ro.disconnect(); dir.current?.destroy(); dir.current = null; reels.current?.destroy(); reels.current = null; sound.dispose(); snd.current = null; };
    }, [slot, theme, mini]);

    const spin = useCallback(async (o?: BetOpt): Promise<Game | null> => {
        const d = dir.current; if (!d || d.busy) return null;
        snd.current?.unlock();
        const g = slot.bet(o);
        await d.play(g);
        cb.current.onGame?.(g);
        const sc = cb.current.callout ? cb.current.callout(g) : baseCall(g);
        window.clearTimeout(callT.current);
        // 一言が続いた回数(札が上がりつづける・小役がつづく)。途切れたら 0 に戻る
        if (sc) { combo.current += 1; setCall({ ...sc, k: g.n, combo: combo.current }); d.cheer(combo.current, !!sc.hot); callT.current = window.setTimeout(() => setCall(null), 1900); } else { combo.current = 0; setCall(null); }
        // 次のゲームの絵を用意する。回りだして、ぶれて見えなくなったところで入れかわる
        const nx = cb.current.deal?.();
        if (nx) void loadSkin(nx).then(sk => { if (dir.current !== d) return; if (d.busy) skinWait.current = sk; else reels.current?.setSkin(sk, 'spin'); });
        if (skinWait.current && !d.busy) { reels.current?.setSkin(skinWait.current, 'spin'); skinWait.current = null; }
        if (queued.current) { queued.current = false; window.setTimeout(() => lever.current(), 0); }
        return g;
    }, [slot]);
    const lever = useRef(() => { /* 下で入れる */ });
    lever.current = () => { if (cb.current.onLever) cb.current.onLever(); else void spin(); };

    useImperativeHandle(ref, () => ({
        spin,
        busy: () => !!dir.current?.busy,
        sound: () => snd.current as SlotSound,
        sync: () => dir.current?.sync(slot.state()),
        frames: () => reels.current?.frames ?? [],
    }), [spin, slot]);

    const answer = (ok: boolean) => { snd.current?.unlock(); if (!dir.current || dir.current.busy) return; cb2.current?.(ok); };
    const turn = () => { snd.current?.unlock(); snd.current?.buttonTick(4); setFlip(true); };
    const down = () => {
        snd.current?.unlock();
        const d = dir.current; if (!d) return;
        // 上の画面に札が出ているあいだは、大きいボタンが めくる → 覚えていた になる
        if (studyOn.current) { if (!flipRef.current && !oneTap) turn(); else answer(true); return; }
        if (d.press(true)) { if (d.busy && (hud.mode === 'RUSH' || hud.mode === 'FEVER' || hud.mode === 'BONUS')) queued.current = true; return; }
        lever.current();
    };
    const up = () => { dir.current?.press(false); };
    const toggleMute = () => { const s = snd.current; if (!s) return; s.unlock(); s.save({ mute: !s.set.mute }); setMute(s.set.mute); if (s.set.mute) s.bgm(null); else dir.current?.sync(slot.state()); };
    const toggleEye = () => { meoshi.current = !meoshi.current; setEye(meoshi.current); };

    const rushy = hud.mode === 'RUSH' || hud.mode === 'FEVER';
    const showStudy = !!study && !!onAnswer && !mini && !hud.busy && !rushy && ready;
    studyOn.current = showStudy; flipRef.current = flip; cb2.current = onAnswer;
    const label = hud.btn ? WORDS.push : showStudy ? (oneTap ? WORDS.spin : flip ? WORDS.knew : WORDS.turn) : hud.busy && eye ? WORDS.stop : WORDS.spin;
    const modeWord = hud.mode === 'BONUS' && hud.big ? WORDS.mode.BIG : WORDS.mode[hud.mode];
    const ceil = Math.max(0, slot.table().ceiling - hud.since);
    return (
        <div ref={root} className={`sx ${mini ? 'mini' : ''} ${className || ''}`} data-mode={hud.mode} data-heat="0" style={{ visibility: ready ? 'visible' : 'hidden' }}
            onPointerDown={mini ? down : undefined} onPointerUp={mini ? up : undefined} onPointerLeave={mini ? up : undefined}>
            <style>{SLOT_CSS}</style>
            <div className="sx-body" data-k="body">
                <div className="sx-top" style={{ backgroundImage: `url(${theme.panelTop})` }}>
                    <div className="sx-logo"><b>{theme.title}</b><i>{theme.sub}</i></div>
                    <div className="sx-bulbs">{Array.from({ length: 24 }, (_, i) => <s key={i} style={{ animationDelay: `${-(i % 6) * (1 / 6) * 1.6}s` }} />)}</div>
                </div>

                <div className="sx-reelw">
                    <div className="sx-leds l">{Array.from({ length: 7 }, (_, i) => <s key={i} style={{ animationDelay: `${-i * .07}s` }} />)}</div>
                    <div className="sx-leds r">{Array.from({ length: 7 }, (_, i) => <s key={i} style={{ animationDelay: `${-i * .07}s` }} />)}</div>
                    {call && <div key={call.k} className={`sx-call ${call.hot ? 'hot' : ''} ${call.combo >= 10 ? 'c3' : call.combo >= 5 ? 'c2' : ''}`}>{call.combo >= 2 && <em>×{call.combo}</em>}<b>{call.title}</b>{call.sub && <i>{call.sub}</i>}</div>}
                    <div className="sx-win">
                        <canvas ref={cv} className="sx-cv" />
                        <div className="sx-shade" />
                        <div className="sx-pay" />
                        <div className="sx-rflash" data-k="rflash" />
                    </div>
                </div>

                <div className="sx-lcdw">
                    <div className="sx-lcd" data-k="lcd" data-bg="day" data-crack="0">
                        {(Object.keys(LCD) as (keyof typeof LCD)[]).map(k => <img key={k} className="sx-bg" data-s={k} src={ready || k === 'day' ? LCD[k] : undefined} alt="" />)}
                        <svg className="sx-crack" viewBox="0 0 364 222" preserveAspectRatio="none" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
                            <g className="c1" strokeWidth="1.6" opacity=".9"><path d="M364 30 L318 52 L300 44 L270 70 L276 96" /><path d="M318 52 L326 84" /></g>
                            <g className="c2" strokeWidth="2"><path d="M276 96 L232 112 L214 98 L176 128 L150 120 L120 150" /><path d="M232 112 L240 150 L222 176" /><path d="M176 128 L170 164" /><path d="M300 44 L286 14" /></g>
                            <g className="c3" strokeWidth="2.6"><path d="M120 150 L84 146 L60 176 L20 170 L0 196" /><path d="M84 146 L70 108 L40 96 L24 60" /><path d="M222 176 L250 200 L246 222" /><path d="M150 120 L138 84 L160 52 L150 20 L170 0" /></g>
                        </svg>
                        <div className="sx-dim" />
                        <div className="sx-pal" data-k="pal"><img src={theme.partner} alt="" /></div>
                        <div className="sx-riv" data-k="riv"><img src={ready ? theme.rival : undefined} alt="" /></div>
                        {/* 止まった中段のカード・モンスターを、上の画面に大きく並べる(リールの絵を差しかえているときだけ) */}
                        <div className="sx-shelf" data-k="shelf">{[0, 1, 2].map(i => <div key={i} className="sx-sh"><b /><span /></div>)}</div>
                        <div className="sx-hit" data-k="hit" />
                        <video className="sx-mov" data-k="mov" muted playsInline preload="none" />
                        {/* 英語の1枚。回っていないあいだ、上の画面いっぱいに出る */}
                        <div className={`sx-study ${showStudy ? 'on' : ''} ${flip ? 'fl' : ''} ${study?.src ? '' : 'noart'}`} style={{ transitionDelay: showStudy ? (hud.result ? '3.2s' : hud.win > 0 || hud.mode !== 'NORMAL' ? '1.3s' : '.9s') : '0s' }}>
                            {study && <>
                                {study.src && <div className="art" style={{ backgroundImage: `url(${study.src})` }} />}
                                <div className="tx">
                                    {study.tag && <small>{study.tag}</small>}
                                    <b className={study.en.length > 90 ? 's4' : study.en.length > 45 ? 's3' : study.en.length > 15 ? 's2' : study.en.length > 10 ? 's1' : ''}>{study.en}</b>
                                    {!oneTap && <i key={flip ? 'a' : 'q'}>{flip ? study.ja : WORDS.ask}</i>}
                                    <div className="bt">
                                        {oneTap
                                            ? <button type="button" onClick={() => answer(true)}>{WORDS.spin}</button>
                                            : !flip
                                            ? <button type="button" onClick={turn}>{WORDS.turn}</button>
                                            : <><button type="button" className="ng" onClick={() => answer(false)}>{WORDS.forgot}</button><button type="button" onClick={() => answer(true)}>{WORDS.knew}</button></>}
                                    </div>
                                </div>
                            </>}
                        </div>
                        <div className="sx-vig" />
                        <div className="sx-glow" data-k="glow" />
                        <div className="sx-mode">{modeWord}</div>
                        <div className="sx-cz">{WORDS.left}<b>{hud.czLeft}</b>{WORDS.games}</div>
                        <div className="sx-rush">
                            <span className="l">{WORDS.left}</span><span className="n" data-k="rushn">{hud.rushLeft}</span><span className="l">{WORDS.games}</span>
                            <div className="c">{WORDS.chain}<b>{hud.chain}</b></div>
                        </div>
                        <div className="sx-card" data-k="card"><b /><span /></div>
                        <div className="sx-orbs"><span className="sx-orb ghost" /><span className="sx-orb" data-k="orb" data-t="1" /><span className="sx-orb ghost" /></div>
                        <div className="sx-after">{WORDS.after}</div>
                        <div className="sx-cut" data-k="cut"><img src={ready ? theme.cutin[0] : undefined} alt="" /></div>
                        <div className="sx-adds" data-k="adds" />
                        <div className="sx-word" data-k="word" />
                        <div className="sx-btnp" data-k="btnp"><b>{WORDS.push}</b><i /></div>
                        <div className={`sx-res ${hud.result ? 'on' : ''}`} data-k="res">
                            {hud.result && <>
                                <h4>{hud.result.title}</h4>
                                <div className="big"><small>{WORDS.gain}</small>{hud.result.gain}</div>
                                {hud.result.games > 0 && <p>{WORDS.chain}<b>{hud.result.chain}</b>{hud.result.games}{WORDS.games}</p>}
                            </>}
                        </div>
                        <div className="sx-yaku" data-k="yaku"><span className="w l" /><span className="w r" /><span className="g" /><em>{theme.crest}</em></div>
                    </div>
                </div>

                <div className="sx-info">
                    <span>{WORDS.count}<b>{pad(hud.since, 3)}</b></span>
                    <span>{WORDS.ceiling}<b>{rushy || hud.mode === 'BONUS' ? '---' : pad(ceil, 3)}</b></span>
                    <span>{WORDS.payout}<b>{pad(hud.win, 2)}</b></span>
                </div>

                <div className="sx-lampglow" data-k="lampglow" />
                <div className="sx-lampw">
                    <div className="sx-seg"><span>CREDIT</span><b>{pad(hud.credit, 5)}</b></div>
                    <div className="sx-lamp" data-k="lamp"><em>{theme.crest}</em></div>
                    <div className="sx-seg g" data-k="winseg"><span>{rushy ? WORDS.chain : 'WIN'}</span><b>{rushy ? pad(hud.chain, 3) : pad(hud.win, 3)}</b></div>
                </div>

                <div className="sx-deck" style={{ backgroundImage: `url(${theme.panelBottom})` }}>
                    {subs ? (['l', 'r'] as const).flatMap(sd => (subs[sd] ?? []).slice(0, 2).map((b, i, arr) => <button key={sd + i} type="button" data-sx-sub={b.label} className={`sx-sub ${sd} ${arr.length > 1 ? (i ? 'b' : 'a') : ''} ${b.on ? 'on' : ''} ${b.tone === 'red' ? 'red' : ''} ${b.big && arr.length === 1 ? 'xl' : ''}`} onClick={b.onPress}>{b.label}{b.sub ? <i>{b.sub}</i> : null}</button>))
                        : <button type="button" className={`sx-sub l ${eye ? 'on' : ''}`} onClick={toggleEye}>{WORDS.eye}<i>{eye ? 'ON' : 'OFF'}</i></button>}
                    <button type="button" className="sx-big" data-k="big" onPointerDown={e => { e.preventDefault(); down(); }} onPointerUp={up} onPointerLeave={up} onContextMenu={e => e.preventDefault()}><b style={label.length > 4 ? { fontSize: 'calc(var(--u) * 17)' } : undefined}>{label}</b></button>
                    {!subs && <button type="button" className={`sx-sub r ${mute ? '' : 'on'}`} onClick={toggleMute}>{WORDS.sound}<i>{mute ? 'OFF' : 'ON'}</i></button>}
                </div>
            </div>
            <div className="sx-black" data-k="black" />
            <div className="sx-edge" data-k="edge" />
            <div className="sx-ring" />
            <div className="sx-flash" data-k="flash" />
            <canvas className="sx-fx" data-k="fx" />
        </div>
    );
});
export default SlotMachine;
