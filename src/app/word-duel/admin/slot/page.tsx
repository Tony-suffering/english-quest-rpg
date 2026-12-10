'use client';
/**
 * スロットの試し打ち(開発室の中。本番の導線には出さない)。
 * 台本: iwasaki-naisou-website の claudedocs/slot-deluxe-script.md。
 *   - 台を打つ(真ん中のボタン1つ)。「台だけ表示」でスマホの画面いっぱいになる
 *   - 英語のカードをめくると1ゲーム回る(ダミーのカード)。覚えていたときは少し当たりやすい
 *   - 演出を1つずつ出すボタン、状態を飛ばすボタン、設定(確率)のつまみ、信頼度の表
 * ここは本番の記録(D1)には何も送らない。台の状態は localStorage の slot:v1:admin-slot だけ。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createSlot, type Slot, fxDefs, fxIds, preDefs, preTrust, simulate, trust, TABLES, type BetOpt, type Force, type Game, type Notice, type Plan, type SimStats, type State, type Table } from '@/lib/slot';
import SlotMachine, { type SlotCue, type SlotMachineHandle, type StudyCard } from '@/components/slot/SlotMachine';
import { THEME_DUEL, THEME_TONIO } from '@/components/slot/theme';
import { makeDealer, type SkinPools, type SkinRole } from '@/components/slot/skin';
import type { ReelSkin } from '@/components/slot/SlotMachine';
import { INK, SUB, LINE, GOLD } from '../Shell';

const CARDS: { en: string; ja: string }[] = [
    { en: 'reimburse', ja: '払い戻す' }, { en: 'itinerary', ja: '旅程' }, { en: 'on behalf of', ja: '〜の代わりに' }, { en: 'eligible', ja: '資格がある' },
    { en: 'postpone', ja: '延期する' }, { en: 'invoice', ja: '請求書' }, { en: 'comply with', ja: '〜に従う' }, { en: 'renovate', ja: '改装する' },
    { en: 'in advance', ja: '前もって' }, { en: 'attendee', ja: '出席者' }, { en: 'merchandise', ja: '商品' }, { en: 'take over', ja: '引き継ぐ' },
    { en: 'due to', ja: '〜のために' }, { en: 'warranty', ja: '保証' }, { en: 'apply for', ja: '〜に申しこむ' }, { en: 'estimate', ja: '見積もり' },
];
const one = (p: number) => (p > 0 ? `1/${(1 / p).toFixed(p > .1 ? 1 : 0)}` : '-');
const pct = (x: number) => `${(x * 100).toFixed(x > .995 || x < .005 ? 0 : 1)}%`;
const btn = (on = false): React.CSSProperties => ({ padding: '8px 10px', borderRadius: 9, border: `1px solid ${on ? GOLD : LINE}`, background: on ? '#FEF9E7' : '#fff', color: INK, fontSize: 12.5, fontWeight: 700, cursor: 'pointer', lineHeight: 1.2 });
const H = ({ children }: { children: React.ReactNode }) => <h2 style={{ fontSize: 14, fontWeight: 900, margin: '22px 0 8px', letterSpacing: 1 }}>{children}</h2>;
const Note = ({ children }: { children: React.ReactNode }) => <p style={{ fontSize: 12, color: SUB, margin: '0 0 8px', lineHeight: 1.7 }}>{children}</p>;

export default function SlotTrialPage() {
    // 台の状態は localStorage にあるので、ブラウザに出てから作る
    const [slot, setSlot] = useState<Slot | null>(null);
    useEffect(() => { setSlot(createSlot({ app: 'admin-slot' })); }, []);
    if (!slot) return <div style={{ fontSize: 13, color: SUB }}>台を用意しています…</div>;
    return <Trial slot={slot} />;
}

function Trial({ slot }: { slot: Slot }) {
    const [table, setTable] = useState<Table>(TABLES[0]);
    const ref = useRef<SlotMachineHandle>(null);
    const [size, setSize] = useState<'full' | 'mini'>('full'), [who, setWho] = useState<'duel' | 'tonio'>('duel'), [solo, setSolo] = useState(false);
    const [hitOn, setHitOn] = useState(true);
    // リールに回す絵: もとの絵柄 / 単語カード990枚 / モンスター。カードとモンスターは、選んだときに名簿を読みこむ
    const [reel, setReel] = useState<'classic' | 'card' | 'monster'>('classic');
    const [deal, setDeal] = useState<null | { kind: string; fn: () => ReelSkin }>(null);
    const [deck, setDeck] = useState<StudyCard[]>(CARDS);
    // 英語の札の置き場: 上の画面に出す(台の中でめくる) / 右のパネル(前の形)
    const [place, setPlace] = useState<'lcd' | 'side'>('lcd');
    // 演出の動画(RUSH 突入・BONUS 確定・スーパーリーチ・CZ)を流すか、絵だけ(前の形)か
    const [film, setFilm] = useState(true);
    // 990枚の名簿は最初に読む(札に絵を付けるため)。読めるまでは見本の8枚
    useEffect(() => { let dead = false; void import('@/data/english/duel-words-toeic.json').then(m => { if (dead) return; const cards = (m.default as unknown as { cards: { id: string; word: string; ja: string; band?: number; extra?: boolean }[] }).cards.filter(c => !c.extra); setDeck(cards.map(c => ({ en: c.word, ja: c.ja, src: `/duel/art-s/card-${c.id}.webp`, tag: c.band ? `TOEIC ${c.band}` : undefined }))); }); return () => { dead = true; }; }, []);
    const [poolNote, setPoolNote] = useState('');
    useEffect(() => {
        let dead = false;
        if (reel === 'classic') { setDeal(null); setPoolNote(''); return; }
        if (reel === 'card') void import('@/data/english/duel-words-toeic.json').then(m => {
            if (dead) return;
            const cards = (m.default as unknown as { cards: { id: string; word: string; ja: string; level: number; cost?: number; extra?: boolean }[] }).cards.filter(c => !c.extra);
            // コストの高い札ほど上の役。6 = 金の7(BIG)、5 = 赤の7、4 = BAR、3 = ベル、2 = チェリー、1 = リプレイ
            const ROLE: SkinRole[] = ['REPLAY', 'REPLAY', 'CHERRY', 'BELL', 'BAR', '7R', '7G'];
            const pools: SkinPools = {};
            for (const c of cards) { const k = ROLE[Math.max(1, Math.min(6, c.cost ?? c.level))]; (pools[k] ||= []).push({ src: `/duel/art-s/card-${c.id}.webp`, kind: 'card', label: c.word, sub: c.ja }); }
            setDeal({ kind: 'card', fn: makeDealer(pools) });
            setPoolNote(`単語カード ${cards.length}枚。コスト 6 = 金の7、5 = 赤の7、4 = BAR、3 = ベル、2 = チェリー、1 = リプレイ。1ゲームごとに2つの役の札が入れかわる`);
        });
        if (reel === 'monster') void import('@/data/monster-dex-lite.json').then(m => {
            if (dead) return;
            const mons = (m.default as unknown as { mons: { id: string; name: string; rarity: string; art: string | null }[] }).mons.filter(x => x.rarity !== 'myth');
            // 珍しいほど上の役。伝説 = 金の7、レア = 赤の7、相棒 = BAR、あとはベル・チェリー・リプレイ
            const pools: SkinPools = {}; let n = 0;
            for (const x of mons) {
                const k: SkinRole = x.rarity === 'legend' ? '7G' : x.rarity === 'rare' ? '7R' : x.rarity === 'partner' ? 'BAR' : x.rarity === 'uncommon' ? (n++ % 2 ? 'BELL' : 'CHERRY') : 'REPLAY';
                (pools[k] ||= []).push({ src: x.art || `/monster/${x.id}.webp`, kind: 'monster' });
            }
            setDeal({ kind: 'monster', fn: makeDealer(pools) });
            setPoolNote(`モンスター ${mons.length}体。伝説 = 金の7、レア = 赤の7、相棒 = BAR、ほかはベル・チェリー・リプレイ。1ゲームごとに2つの役が入れかわる`);
        });
        return () => { dead = true; };
    }, [reel]);
    const [log, setLog] = useState<Game[]>([]), [st, setSt] = useState<State>(() => slot.state());
    const [stats, setStats] = useState<SimStats | null>(null), [simming, setSimming] = useState(false);
    const [vol, setVol] = useState(.7), [vib, setVib] = useState(true), [fps, setFps] = useState('');
    const [ci, setCi] = useState(0), [open, setOpen] = useState(false);
    const seen = useRef<{ en: string; ja: string }[]>([]), flow = useRef(0);

    useEffect(() => { slot.setTable(table); }, [slot, table]);
    // 検査の道具(scripts/slot-screen-check.mjs)が外から見るための窓
    useEffect(() => { const w = window as unknown as { __slotBusy?: () => boolean; __slotFrames?: () => number[] }; w.__slotBusy = () => !!ref.current?.busy(); w.__slotFrames = () => ref.current?.frames() || []; return () => { delete w.__slotBusy; delete w.__slotFrames; }; }, []);
    useEffect(() => { try { const j = JSON.parse(localStorage.getItem('slot:v1:sound') || 'null') as { vol?: number; vib?: boolean } | null; if (j) { if (typeof j.vol === 'number') setVol(j.vol); if (typeof j.vib === 'boolean') setVib(j.vib); } } catch { /* 既定のまま */ } }, []);
    /** 台が外へ出す合図を、確かめ用に溜めておく(うしろで騒ぐ層は、これと同じものを聞く) */
    const onCue = useCallback((c: SlotCue) => { const w = window as unknown as { __slotCues?: string[] }; (w.__slotCues ||= []).push(c.t + (c.tier != null ? ':' + c.tier : '') + (c.n != null ? ':' + c.n : '') + (c.mode ? ':' + c.mode : '') + (c.ev ? ':' + c.ev.t : '')); if (w.__slotCues.length > 300) w.__slotCues.splice(0, 100); }, []);
    const onGame = useCallback((g: Game) => { setLog(l => [g, ...l].slice(0, 14)); setSt(g.state); const f = ref.current?.frames() || []; if (f.length > 30) { const a = f.slice(-240), avg = a.reduce((x, y) => x + y, 0) / a.length, worst = Math.max(...a); setFps(`平均 ${(1000 / avg).toFixed(0)}fps / いちばん遅い1コマ ${worst.toFixed(0)}ms`); } }, []);
    /** RUSH で流す札: 今日めくった札を順に。まだ無ければ見本の札 */
    const nextCard = useCallback(() => { const list = seen.current.length ? seen.current : deck; const c = list[flow.current++ % list.length]; return c; }, [deck]);

    const spin = (o?: BetOpt) => { void ref.current?.spin(o); };
    /** 状態を書きかえてから回す(演出を1つずつ見るため) */
    const go = (patch: Partial<State> | null, force: Force) => {
        if (ref.current?.busy()) return;
        if (patch) { slot.patch(patch); ref.current?.sync(); setSt(slot.state()); }
        spin({ force });
    };
    const NORMAL: Partial<State> = { mode: 'NORMAL', zencho: null, czLeft: 0, bonusLeft: 0, rushLeft: 0, feverLeft: 0, afterLeft: 0 };
    const RUSH: Partial<State> = { mode: 'RUSH', zencho: null, rushLeft: 6, chain: st.mode === 'RUSH' ? st.chain : 1, feverLeft: 0, afterLeft: 0 };
    const fx = (plan: Partial<Plan>, o: { prem?: boolean; sure?: boolean } = {}) => go(st.mode === 'NORMAL' ? { zencho: null } : NORMAL, { flag: o.prem ? 'big' : o.sure || hitOn ? 'bonus' : 'miss', plan: { lever: 'normal', cutin: 0, giji: 0, button: '', sup: false, yaku: false, revive: false, freeze: false, pre: false, stopHigh: false, reach: false, ...plan } });

    const runSim = () => { setSimming(true); window.setTimeout(() => { setStats(simulate(table, 300_000, { correct: .7, seed: 3 })); setSimming(false); }, 30); };
    const flip = (correct: boolean) => { if (ref.current?.busy()) return; seen.current.push(deck[ci % deck.length]); setOpen(false); setCi(i => i + 1); spin({ correct }); };
    const setNum = (k: keyof Table, v: number) => setTable(t => ({ ...t, name: 'つまみで変えた', [k]: v }));
    const card = deck[ci % deck.length];
    const base = who === 'duel' ? THEME_DUEL : THEME_TONIO;
    const theme = useMemo(() => film ? base : { ...base, video: undefined }, [base, film]);

    const machine = <SlotMachine key={`${size}-${who}-${deal?.kind || 'classic'}-${film}`} ref={ref} slot={slot} size={size} theme={theme} onGame={onGame} onCue={onCue} nextCard={nextCard} deal={deal?.fn} study={place === 'lcd' && size === 'full' ? card : null} onAnswer={flip} />;
    const all = stats ? stats.normal.hit + stats.normal.miss : 0;
    const ph = stats ? (stats.normal.hit - stats.normal.prem) / all : 0, pp = stats ? stats.normal.prem / all : 0, pm = stats ? stats.normal.miss / all : 0;
    const czAll = stats ? stats.czStage.hit + stats.czStage.miss : 0;
    const real = stats ? stats.zencho.real / Math.max(1, stats.zencho.real + stats.zencho.fake) : 0;
    const th: React.CSSProperties = { textAlign: 'left', padding: '6px 8px', borderBottom: `2px solid ${LINE}`, fontSize: 11.5, color: SUB, whiteSpace: 'nowrap' };
    const td: React.CSSProperties = { padding: '6px 8px', borderBottom: `1px solid ${LINE}`, fontSize: 12.5, whiteSpace: 'nowrap' };

    return (
        <div style={{ maxWidth: 980 }}>
            <h1 style={{ fontSize: 20, fontWeight: 900, margin: '0 0 4px' }}>スロットの試し打ち</h1>
            <Note>とにおラボと英語魂の両方で使う台。ここで打って、演出を1つずつ確かめる。本番の画面(旅・森・単語スロット・英語魂のカード)には、まだつないでいない。</Note>

            {solo && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: size === 'mini' ? 'min(100vw, 430px)' : 'min(100vw, calc(100dvh / 2))' }}>{machine}</div>
                    <button type="button" onClick={() => setSolo(false)} style={{ position: 'fixed', right: 8, top: 8, zIndex: 101, padding: '6px 12px', borderRadius: 99, border: '1px solid #57534e', background: 'rgba(0,0,0,.6)', color: '#fff', fontSize: 12, fontWeight: 700 }}>とじる</button>
                </div>
            )}

            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                {/* 左: 台(画面に残る)。右: 実験のボタンを全部。スマホでは下に回りこむ */}
                <style>{'@media (min-width: 900px) { .slot-left { position: sticky; top: 8px; align-self: flex-start; } }'}</style>
                <div className="slot-left" style={{ width: 'min(100%, 390px)', flex: 'none' }}>
                    {!solo && machine}
                </div>

                <div style={{ flex: 1, minWidth: 280 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                        <button type="button" style={btn()} onClick={() => setSolo(true)}>台だけ表示(スマホ用)</button>
                        <button type="button" style={btn(size === 'full')} onClick={() => setSize('full')}>大きい台</button>
                        <button type="button" style={btn(size === 'mini')} onClick={() => setSize('mini')}>小さい台</button>
                        <button type="button" style={btn(who === 'duel')} onClick={() => setWho('duel')}>WORD DUEL</button>
                        <button type="button" style={btn(who === 'tonio')} onClick={() => setWho('tonio')}>英語魂</button>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: SUB }}>リールの絵</span>
                        <button type="button" style={btn(reel === 'classic')} onClick={() => setReel('classic')}>もとの絵柄</button>
                        <button type="button" style={btn(reel === 'card')} onClick={() => setReel('card')}>カード990枚</button>
                        <button type="button" style={btn(reel === 'monster')} onClick={() => setReel('monster')}>モンスター</button>
                    </div>
                    {poolNote && <p style={{ margin: '6px 0 0', fontSize: 11.5, lineHeight: 1.7, color: SUB }}>{poolNote}</p>}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: SUB }}>英語の札</span>
                        <button type="button" style={btn(place === 'lcd')} onClick={() => setPlace('lcd')}>上の画面に出す</button>
                        <button type="button" style={btn(place === 'side')} onClick={() => setPlace('side')}>右のパネル(前の形)</button>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 800, color: SUB }}>演出の動画</span>
                        <button type="button" style={btn(film)} onClick={() => setFilm(true)}>動画あり</button>
                        <button type="button" style={btn(!film)} onClick={() => setFilm(false)}>絵だけ(前の形)</button>
                        <span style={{ fontSize: 11.5, color: SUB }}>RUSH 突入・BONUS 確定・スーパーリーチ・CZ の4本(WORD DUEL の台だけ)</span>
                    </div>
                    <details style={{ marginTop: 8 }}>
                        <summary style={{ cursor: 'pointer', fontSize: 12.5, fontWeight: 800 }}>動画だけ見る(4本)</summary>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8, marginTop: 8 }}>
                            {([['rush', 'RUSH 突入'], ['bonus', 'BONUS 確定'], ['battle', 'スーパーリーチ'], ['zone', 'CZ']] as const).map(([k, t]) => (
                                <div key={k}>
                                    <div style={{ fontSize: 11.5, fontWeight: 800, color: SUB, marginBottom: 3 }}>{t}</div>
                                    <video src={`/slot/video/duel-${k}.mp4`} controls muted loop playsInline preload="none" style={{ display: 'block', width: '100%', aspectRatio: '16 / 9', borderRadius: 10, background: '#0b0a12' }} />
                                </div>
                            ))}
                        </div>
                    </details>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 10, fontSize: 12.5, fontWeight: 700 }}>
                        音量
                        <input type="range" min={0} max={1} step={.05} value={vol} onChange={e => { const v = Number(e.target.value); setVol(v); ref.current?.sound()?.save({ vol: v }); }} style={{ flex: 1 }} />
                        <label style={{ display: 'flex', gap: 4, alignItems: 'center' }}><input type="checkbox" checked={vib} onChange={e => { setVib(e.target.checked); ref.current?.sound()?.save({ vib: e.target.checked }); }} />振動</label>
                    </div>
                    <Note>消音は台の右下の「音」。消音でも演出は全部見える。振動は Android だけ。</Note>
                    {size === 'mini' && <button type="button" style={{ ...btn(), width: '100%', padding: 14, fontSize: 15 }} onClick={() => spin({ correct: true })}>まわす(小さい台は、カードをめくると回る)</button>}
                    <H>英語のカードをめくると1ゲーム回る</H>
                    <Note>覚えていたら、外したときより少し当たりやすい(BONUS と CZ の確率が {table.correctBoost} 倍)。RUSH に入ったら、台の真ん中のボタンを押すだけで、めくった札が流れる。</Note>
                    {place === 'lcd' && size === 'full' ? <Note>いまは、札が台の上の画面に出る。画面の「めくる」か、台の大きいボタンで進む(大きいボタンは めくる → 覚えていた)。</Note> : (
                    <div style={{ border: `1px solid ${LINE}`, borderRadius: 14, background: '#fff', padding: 16, textAlign: 'center' }}>
                        <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: .5 }}>{card.en}</div>
                        <div style={{ fontSize: 15, color: open ? INK : 'transparent', fontWeight: 700, margin: '6px 0 12px', minHeight: 22 }}>{card.ja}</div>
                        {!open
                            ? <button type="button" style={{ ...btn(true), padding: '12px 28px', fontSize: 14 }} onClick={() => setOpen(true)}>めくる</button>
                            : <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                                <button type="button" style={{ ...btn(true), padding: '12px 20px', fontSize: 14 }} onClick={() => flip(true)}>覚えていた</button>
                                <button type="button" style={{ ...btn(), padding: '12px 20px', fontSize: 14 }} onClick={() => flip(false)}>忘れていた</button>
                            </div>}
                    </div>
                    )}

                    <H>いまの状態</H>
                    <div style={{ fontSize: 12.5, lineHeight: 1.9, border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff', padding: '8px 12px' }}>
                        状態 <b>{st.mode}</b>{st.zencho ? `(前兆 あと${st.zencho.left} ${st.zencho.real ? '本物' : 'ガセ'})` : ''} ・ 回転数 <b>{st.since}</b> / 天井 {table.ceiling} ・ 合計 {st.games} ゲーム<br />
                        BONUS {st.counts.bonus}(うち BIG {st.counts.big}) ・ CZ {st.counts.cz} ・ RUSH {st.counts.rush} ・ 払い出しの合計 {st.credit}
                        {st.mode === 'RUSH' || st.mode === 'FEVER' ? <><br />RUSH あと {st.rushLeft} ゲーム ・ CHAIN {st.chain} ・ 獲得 {st.rushGain}</> : null}
                        {fps && <><br />リールの描画: {fps}</>}
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                        <button type="button" style={btn()} onClick={() => { if (ref.current?.busy()) return; slot.reset(); ref.current?.sync(); setSt(slot.state()); setLog([]); }}>最初からにする</button>
                        <button type="button" style={btn()} onClick={() => { if (ref.current?.busy()) return; slot.reset(20261210); ref.current?.sync(); setSt(slot.state()); setLog([]); }}>同じ流れを再現(種 20261210)</button>
                    </div>

            <H>演出を1つずつ出す(通常時)</H>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, alignItems: 'center', fontSize: 12.5, fontWeight: 700 }}>
                <span style={{ flex: 'none' }}>結果:</span>
                <button type="button" style={{ ...btn(hitOn), flex: 'none', whiteSpace: 'nowrap' }} onClick={() => setHitOn(true)}>当たり</button>
                <button type="button" style={{ ...btn(!hitOn), flex: 'none', whiteSpace: 'nowrap' }} onClick={() => setHitOn(false)}>外れ</button>
                <span style={{ color: SUB, fontWeight: 600 }}>確定の演出は、外れを選んでいても当たりで出る(台がうそをつかないため)</span>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" style={btn()} onClick={() => fx({ lever: 'heavy' })}>レバー 重い</button>
                <button type="button" style={btn()} onClick={() => fx({ lever: 'silent' }, { sure: true })}>レバー 無音(確定)</button>
                <button type="button" style={btn()} onClick={() => fx({ pre: true }, { sure: true })}>先告知(確定)</button>
                <button type="button" style={btn()} onClick={() => fx({}, { sure: true })}>後告知だけ(確定)</button>
                <button type="button" style={btn()} onClick={() => fx({ freeze: true, cutin: 6 }, { prem: true })}>フリーズ(RUSH 確定)</button>
                {(['白', '青', '緑', '赤'] as const).map((n, i) => <button key={n} type="button" style={btn()} onClick={() => fx({ cutin: (i + 1) as Plan['cutin'] })}>カットイン {n}</button>)}
                <button type="button" style={btn()} onClick={() => fx({ cutin: 5 }, { sure: true })}>カットイン 金(確定)</button>
                <button type="button" style={btn()} onClick={() => fx({ cutin: 6 }, { prem: true })}>カットイン 虹(RUSH 確定)</button>
                <button type="button" style={btn()} onClick={() => fx({ stopHigh: true })}>第1停止 高い音</button>
                <button type="button" style={btn()} onClick={() => fx({ giji: 1 })}>擬似連 1回</button>
                <button type="button" style={btn()} onClick={() => fx({ giji: 2 })}>擬似連 2回</button>
                <button type="button" style={btn()} onClick={() => fx({ giji: 3 }, { sure: true })}>擬似連 3回(確定)</button>
                <button type="button" style={btn()} onClick={() => fx({ reach: true })}>リーチ</button>
                <button type="button" style={btn()} onClick={() => fx({ reach: true, button: 'push' })}>ボタン PUSH</button>
                <button type="button" style={btn()} onClick={() => fx({ reach: true, button: 'hold' })}>ボタン 長押し</button>
                <button type="button" style={btn()} onClick={() => fx({ reach: true, button: 'mash' })}>ボタン 連打</button>
                <button type="button" style={btn()} onClick={() => fx({ sup: true })}>スーパーリーチ</button>
                <button type="button" style={btn()} onClick={() => fx({ sup: true, yaku: true })}>役物が落ちる</button>
                <button type="button" style={btn()} onClick={() => fx({ revive: true }, { sure: true })}>復活(確定)</button>
                <button type="button" style={btn()} onClick={() => fx({ sup: true, yaku: true, button: 'mash', giji: 2, cutin: 4, lever: 'heavy', revive: true }, { sure: true })}>全部のせ(当たり)</button>
            </div>
            <H>先読み(前兆)と小役</H>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { zencho: 'real' })}>前兆を始める(本物)</button>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { zencho: 'fake' })}>前兆を始める(ガセ)</button>
                {(['青', '緑', '赤', '金', '虹'] as const).map((n, i) => <button key={n} type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'replay', plan: { hold: (i + 2) as Plan['hold'] } })}>保留 {n}</button>)}
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'replay', plan: { stage: 1 } })}>ステージ 夕</button>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'replay', plan: { stage: 2 } })}>ステージ 夜</button>
                {[1, 2, 3].map(n => <button key={n} type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'replay', plan: { crack: n as Plan['crack'] } })}>{n === 3 ? 'ひび 割れる' : `ひび ${n}`}</button>)}
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'bell' })}>ベル</button>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'replay' })}>リプレイ</button>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'cherry' })}>チェリー</button>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'chance' })}>チャンス目</button>
            </div>
            <Note>保留・ステージ・ひびのボタンは、見た目だけを1ゲーム出す(本物の前兆は「前兆を始める」から、そのまま打つ)。</Note>
            <H>状態を飛ばす</H>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'cz' })}>CZ に入る</button>
                <button type="button" style={btn()} onClick={() => go({ ...NORMAL, mode: 'CZ', czLeft: 5 }, { flag: 'rush' })}>CZ で当てる(RUSH 突入)</button>
                <button type="button" style={btn()} onClick={() => go({ ...NORMAL, mode: 'CZ', czLeft: 1 }, { flag: 'miss' })}>CZ を外して終わる</button>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'bonus', plan: { sup: true } })}>BONUS</button>
                <button type="button" style={btn()} onClick={() => go(NORMAL, { flag: 'big', plan: { cutin: 6 } })}>BIG BONUS</button>
                <button type="button" style={btn()} onClick={() => go({ ...NORMAL, mode: 'BONUS', bonusLeft: 1, bonusBig: false, bonusGain: 60 }, { rush: true })}>BONUS 終わり → RUSH</button>
                <button type="button" style={btn()} onClick={() => go({ ...NORMAL, mode: 'BONUS', bonusLeft: 1, bonusBig: false, bonusGain: 60 }, { rush: false })}>BONUS 終わり → 通常</button>
                <button type="button" style={btn()} onClick={() => go(RUSH, { flag: 'bell' })}>RUSH の1ゲーム</button>
                {[5, 10, 30, 100].map(a => <button key={a} type="button" style={btn()} onClick={() => go(RUSH, { flag: 'add', amt: a })}>上乗せ +{a}</button>)}
                <button type="button" style={btn()} onClick={() => go(RUSH, { flag: 'fever' })}>FEVER に入る</button>
                <button type="button" style={btn()} onClick={() => go({ ...RUSH, rushLeft: 1 }, { flag: 'bell', cont: true })}>RUSH 継続</button>
                <button type="button" style={btn()} onClick={() => go({ ...RUSH, rushLeft: 1 }, { flag: 'bell', cont: false })}>RUSH 終わり</button>
                <button type="button" style={btn()} onClick={() => go({ ...NORMAL, mode: 'AFTER', afterLeft: 4 }, { flag: 'rush' })}>引き戻し</button>
                <button type="button" style={btn()} onClick={() => { if (ref.current?.busy()) return; slot.patch({ ...NORMAL, since: table.ceiling - 3 }); ref.current?.sync(); setSt(slot.state()); }}>天井の3ゲーム前へ</button>
            </div>
                </div>
            </div>

            <H>設定(確率のつまみ)</H>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {TABLES.map(t => <button key={t.name} type="button" style={btn(table.name === t.name)} onClick={() => { setTable(t); setStats(null); }}>{t.name}</button>)}
                {table.name === 'つまみで変えた' && <span style={{ ...btn(true), cursor: 'default' }}>つまみで変えた</span>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '8px 18px', fontSize: 12.5, fontWeight: 700 }}>
                {([
                    ['BONUS 合算', 'pBonus', 40, 400, true], ['CZ', 'pCz', 10, 200, true], ['CZ 中の当たり', 'czHit', 4, 40, true], ['天井', 'ceiling', 30, 600, false],
                    ['BONUS から RUSH(%)', 'rushFromBonus', 0, 100, false], ['RUSH 継続(%)', 'rushContinue', 0, 95, false], ['RUSH 1セットのゲーム数', 'rushSet', 3, 30, false], ['上乗せ', 'pAdd', 5, 200, true],
                    ['当てたときの倍率', 'correctBoost', 1, 2, false], ['引き戻し', 'pBack', 5, 100, true],
                ] as [string, keyof Table, number, number, boolean][]).map(([label, k, min, max, inv]) => {
                    const raw = table[k] as number, isPct = String(label).includes('%'), v = inv ? Math.round(1 / raw) : isPct ? Math.round(raw * 100) : raw;
                    return (
                        <label key={k} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 2 }}>
                            <span>{label}</span><span style={{ color: GOLD }}>{inv ? `1/${v}` : isPct ? `${v}%` : v}</span>
                            <input type="range" min={min} max={max} step={k === 'correctBoost' ? .05 : 1} value={v} style={{ gridColumn: '1 / 3' }}
                                onChange={e => { const n = Number(e.target.value); setNum(k, inv ? 1 / n : isPct ? n / 100 : n); setStats(null); }} />
                        </label>
                    );
                })}
                <label style={{ display: 'grid', gap: 4 }}>告知のしかた
                    <select value={table.notice} onChange={e => { setTable(t => ({ ...t, notice: e.target.value as Notice })); setStats(null); }} style={{ padding: 6, borderRadius: 8, border: `1px solid ${LINE}` }}>
                        <option value="mix">まぜる(先告知 15% + 後告知)</option><option value="pre">先告知(レバーで光る)</option><option value="post">後告知(止まってから光る)</option><option value="full">完全告知(予告なし。最後に光るだけ)</option>
                    </select>
                </label>
            </div>

            <H>信頼度の表</H>
            <Note>いまの設定で30万ゲーム回して数える(当てる率 70%)。「計算」は設定表の数字から出した値、「実測」は回して数えた値。確定の演出は、外れでは1回も出ない。</Note>
            <button type="button" style={btn(true)} onClick={runSim} disabled={simming}>{simming ? '回しています…' : stats ? 'もう一度数える' : '30万ゲーム回して数える'}</button>
            {stats && (
                <>
                    <div style={{ fontSize: 12.5, lineHeight: 1.9, margin: '10px 0', border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff', padding: '8px 12px' }}>
                        台のうそ: <b style={{ color: stats.lies.length ? '#B91C1C' : '#15803D' }}>{stats.lies.length ? `${stats.lies.length} 件 ${stats.lies[0]}` : '0 件'}</b> ・
                        BONUS 合算 {one(stats.bonus / stats.modeGames.NORMAL)} ・ CZ {one(stats.cz / stats.modeGames.NORMAL)}(成功 {pct(stats.czWin / Math.max(1, stats.cz))}) ・ いちばんハマった {stats.maxSince} ゲーム<br />
                        RUSH 初当たり {one(stats.rush / (stats.modeGames.NORMAL + stats.modeGames.CZ + stats.modeGames.AFTER))} ・ 1回の平均 {(stats.rushGames / Math.max(1, stats.rushSets)).toFixed(0)} ゲーム ・ 引き戻し {pct(stats.back / Math.max(1, stats.afterRuns))}<br />
                        1日 100 枚めくると: RUSH に平均 <b>{stats.days.rushMean.toFixed(2)}</b> 回 ・ 1回も入らない日 {pct(stats.days.rush0 / Math.max(1, stats.days.n))} ・ 熱い場面 平均 {stats.days.heatMean.toFixed(1)} 回
                    </div>
                    <div style={{ overflowX: 'auto', border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff' }}>
                        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                            <thead><tr><th style={th}>演出</th><th style={th}>出る時点</th><th style={th}>段</th><th style={th}>当たりで出る</th><th style={th}>外れで出る</th><th style={th}>信頼度(計算)</th><th style={th}>信頼度(実測)</th><th style={th}>RUSH まで</th><th style={th}>CZ 中</th></tr></thead>
                            <tbody>
                                {fxDefs(table).map(d => {
                                    const c = stats.fx[d.id], z = stats.fxCz[d.id], w = trust(d, ph, pp, pm), wz = trust(d, 0, czAll ? stats.czStage.prem / czAll : 0, czAll ? stats.czStage.miss / czAll : 0);
                                    return <tr key={d.id}><td style={{ ...td, fontWeight: 800 }}>{d.label}</td><td style={td}>{d.when}</td><td style={td}>{d.tier}</td><td style={td}>{pct(d.pHit || d.pPrem)}</td><td style={td}>{d.pMiss ? pct(d.pMiss) : '出ない'}</td><td style={{ ...td, fontWeight: 800, color: w.hit >= .999 ? '#B45309' : INK }}>{pct(w.hit)}</td><td style={td}>{c ? `${pct(c.hit / c.shown)}(${c.shown}回)` : '-'}</td><td style={td}>{pct(w.rush)}</td><td style={td}>{z ? pct(wz.hit) : '-'}</td></tr>;
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div style={{ overflowX: 'auto', border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff', marginTop: 10 }}>
                        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                            <thead><tr><th style={th}>先読み(前兆のうち本物 {pct(real)})</th><th style={th}>本物で出る</th><th style={th}>ガセで出る</th><th style={th}>信頼度(計算)</th><th style={th}>信頼度(実測)</th></tr></thead>
                            <tbody>
                                {preDefs(table).map(d => {
                                    const c = stats.pre[d.id];
                                    const holds = Object.entries(stats.pre).filter(([k]) => k.startsWith('hold_')).reduce((x, [, v]) => ({ s: x.s + v.shown, r: x.r + v.real }), { s: 0, r: 0 });
                                    const w = preTrust(d, d.id.startsWith('hold_') ? holds.r / Math.max(1, holds.s) : real);
                                    return <tr key={d.id}><td style={{ ...td, fontWeight: 800 }}>{d.label}</td><td style={td}>{pct(d.pReal)}</td><td style={td}>{d.pFake ? pct(d.pFake) : '出ない'}</td><td style={{ ...td, fontWeight: 800, color: w >= .999 ? '#B45309' : INK }}>{pct(w)}</td><td style={td}>{c ? `${pct(c.real / c.shown)}(${c.shown}回)` : '-'}</td></tr>;
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            <H>直近のゲーム</H>
            <div style={{ fontSize: 12, lineHeight: 1.8, border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff', padding: '8px 12px', minHeight: 40 }}>
                {log.length === 0 && <span style={{ color: SUB }}>まだ回していない</span>}
                {log.map(g => <div key={g.n}>#{g.n} {g.modeBefore}{g.mode !== g.modeBefore ? ` → ${g.mode}` : ''} ・ {g.flag}{g.payout ? ` +${g.payout}` : ''}{g.correct ? '' : '(外した札)'} {fxIds(g.plan).length ? `・ ${fxIds(g.plan).join(' ')}` : ''} {g.events.map(e => e.t).join(' ')}</div>)}
            </div>
        </div>
    );
}
