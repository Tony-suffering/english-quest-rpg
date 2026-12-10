'use client';

/**
 * 旅立ちの祝福: 物語の前に、いちばん派手な遊びを先に全部さわらせる(2026-12-10 本人「最初から盛沢山で全部経験させてからストーリー」「全部音もつけて」)
 *   1. 叡智の祭壇 … 石100を一度だけ贈って10連
 *   2. 言の葉スロット(超デラックスの台) … 単語カードを当てるたびに1回まわる
 *   3. はじく … 相棒3体をはじいて、時計塔の伝説級に当てる(Flick.tsx、モンスト風の元の案)
 * 次へ・とばすは、いつも画面の上に出す(下に置くと見えない端末がある)。言葉は GPT で直した
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import GachaMachine from '@/components/gacha/GachaMachine';
import { setSound } from '@/components/gacha/sound';
import DeluxeSlot from './DeluxeSlot';
import { earnStones, readGacha, writeGacha } from '@/lib/gacha/store';
import { monsFromDex, type Save as GSave } from '@/lib/gacha/engine';
import Flick, { type CapRes } from './Flick';
import type { BUnit } from './Battle';

type DM = { id: string; type: string; land: number; stage: number; name: string; rarity: string; art: string | null };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: DM[] };
const GMONS = monsFromDex(DEX as Parameters<typeof monsFromDex>[0]);
const img = (m: DM) => m.art || `/monster/${m.id}.webp`;
const unit = (m: DM, lv: number): BUnit => ({ id: m.id, name: m.name, img: img(m), type: m.type, el: D.types[m.type]?.ja || '', color: D.types[m.type]?.color || '#F6C85F', lv });
const GOLD = '#F6C85F';
const serif = '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif';
export const TOUR_KEY = 'duel:quest:tour:v1';

type Step = 'gacha' | 'slot' | 'pool-how' | 'pool' | 'end';

/** 上に出す帯: 見出し・一言・次へ・とばす。どの段でも同じ場所 */
export function Bar({ title, sub, next, onNext, onSkip, flow, skip = 'とばす' }: { title: string; sub?: string; next?: string; onNext?: () => void; onSkip?: () => void; flow?: boolean; skip?: string }) {
    return (
        <div data-tour-bar style={{ position: flow ? 'relative' : 'absolute', flex: 'none', left: 0, right: 0, top: 0, zIndex: flow ? 1 : 700, padding: 'calc(env(safe-area-inset-top) + 8px) 10px 10px', background: flow ? 'linear-gradient(180deg, #120c1e, #0b0814)' : 'linear-gradient(180deg, rgba(7,5,12,.96), rgba(7,5,12,.85) 70%, transparent)', borderBottom: flow ? '1px solid rgba(246,200,95,.35)' : undefined, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 16, letterSpacing: 1, lineHeight: 1.3, color: '#FFF6C8', textShadow: `0 0 12px ${GOLD}` }}>{title}</div>
                {sub && <div style={{ fontSize: 11.5, fontWeight: 800, lineHeight: 1.4, color: GOLD, marginTop: 2 }}>{sub}</div>}
            </div>
            {next && onNext && <button data-tour-next onClick={onNext} style={{ flex: 'none', minHeight: 44, padding: '0 14px', borderRadius: 12, border: '2px solid #FFF6C8', background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, color: '#2A1A02', fontWeight: 900, fontSize: 14, letterSpacing: 1, cursor: 'pointer', animation: 'q-glow 1.6s ease-in-out infinite' }}>{next}</button>}
            {onSkip && <button data-tour-skip onClick={onSkip} style={{ flex: 'none', minHeight: 44, padding: '0 10px', borderRadius: 12, border: '1px solid rgba(255,246,200,.35)', background: 'rgba(0,0,0,.4)', color: '#E8D9A8', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>{skip}</button>}
        </div>
    );
}

export default function Tour({ mute, track, onDone, onStep }: { mute: boolean; track: (step: string) => void; onDone: () => void; onStep?: (s: string) => void }) {
    const [step, setStep] = useState<Step>('gacha');
    const [g, setG] = useState<GSave | null>(null);
    const [ten, setTen] = useState(false);
    const [res, setRes] = useState<CapRes | null>(null);
    // 石100は一度だけ
    useEffect(() => {
        let given = false;
        try { given = localStorage.getItem(TOUR_KEY) === '1'; localStorage.setItem(TOUR_KEY, '1'); } catch { /* 書けなくても進む */ }
        if (!given) earnStones(100);
        const now = readGacha();
        // 途中で閉じて戻った人: 石はもう使ってある。「10連を引こう」で止めず、引いた後の画面から(次はスロット)
        if (given && now.stones < 100) setTen(true);
        setG(now);
        setSound(!mute);
    }, [mute]);


    // 効果音(はじく)。旅の消音に合わせる
    const bufs = useRef<Record<string, HTMLAudioElement[]>>({});
    const sfx = useCallback((n: string) => {
        if (mute) return;
        try { const pool = (bufs.current[n] ||= []); let a = pool.find(x => x.paused || x.ended); if (!a) { if (pool.length >= 4) return; a = new Audio(`/duel/sfx/${n}.mp3`); a.volume = n === 'click' ? .35 : .6; pool.push(a); } a.currentTime = 0; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ }
    }, [mute]);

    const go = (s: Step) => { track(`q_tour_${s}`); window.scrollTo(0, 0); setStep(s); onStep?.(s); if (s === 'end') sfx('win'); };
    const skip = () => { track('q_tour_skip'); onDone(); };

    return (
        <div data-tour data-step={step} style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#07050C', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: 460, height: '100%', position: 'relative', overflow: 'hidden' }}>
                {step === 'gacha' && g && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
                        <Bar flow title={ten ? '出会いが君の旅路になる' : '旅立ちの祝福'} sub={ten ? '出会った一族は、野原で見つかりやすくなる' : '石100個進呈。10連を引こう'}
                            next={ten ? '次はスロット' : undefined} onNext={() => go('slot')} onSkip={skip} />
                        <div data-own-sfx style={{ flex: 1, minHeight: 0 }}>
                            <GachaMachine mons={GMONS} save={g} onSave={s => { writeGacha(s); setG(s); }} height="100%" glowTen={!ten}
                                onPull={k => track(`q_tour_${k}`)} onClosed={k => { if (k === 'ten') setTen(true); }} />
                        </div>
                    </div>
                )}
                {/* 台は絵と字が重く、本番では開くまで10秒ほど黒い。祭壇の間に裏で組み立てておく */}
                {(step === 'gacha' || step === 'slot') && <DeluxeSlot app="quest-tour" band={500} mute={mute} hidden={step !== 'slot'} onLoud={l => onStep?.(l ? 'slot-loud' : 'slot')} bar={<Bar title="言の葉スロット" sub="めくるたびに回る、祝祭スロット" next="次ははじく" onNext={() => go('pool-how')} onSkip={skip} />} />}
                {step === 'pool-how' && (
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,7,12,.55), rgba(8,7,12,.92)), center / cover url(/quest/bg900.webp)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'calc(env(safe-area-inset-top) + 24px) 22px 24px', color: '#FFF6C8', textAlign: 'center' }}>
                        <div style={{ fontSize: 11, letterSpacing: 5, color: GOLD, fontWeight: 900 }}>旅立ちの祝福 3 / 3</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 40, letterSpacing: 6, marginTop: 8, textShadow: `0 0 22px ${GOLD}` }}>はじく</div>
                        <div style={{ fontSize: 15, fontWeight: 900, color: GOLD, marginTop: 6 }}>相棒をはじいて 伝説を撃ち抜け</div>
                        <div style={{ fontSize: 13, lineHeight: 1.7, color: '#E8D9A8', marginTop: 10 }}>引っぱって離して撃て。当てるほど大当たり</div>
                        <button data-tour-play onClick={() => go('pool')} style={{ marginTop: 22, width: '100%', maxWidth: 320, minHeight: 58, borderRadius: 16, border: '2px solid #FFF6C8', background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, color: '#2A1A02', fontWeight: 900, fontSize: 20, letterSpacing: 4, cursor: 'pointer', boxShadow: '0 0 30px rgba(246,200,95,.6)' }}>はじめる</button>
                        <button data-tour-skip onClick={skip} style={{ marginTop: 12, minHeight: 44, padding: '0 18px', borderRadius: 12, border: '1px solid rgba(255,246,200,.35)', background: 'rgba(0,0,0,.4)', color: '#E8D9A8', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>とばして物語へ</button>
                    </div>
                )}
                {step === 'pool' && <div data-own-sfx><TourFlick sfx={sfx} onDone={r => { track('q_tour_flick_done'); setRes(r); go('end'); }} /></div>}
                {step === 'end' && (
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,7,12,.5), rgba(8,7,12,.92)), center / cover url(/duel/official/hero-tall.webp)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'calc(env(safe-area-inset-top) + 40px) 22px 24px', color: '#FFF6C8', textAlign: 'center' }}>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 32, letterSpacing: 6, textShadow: `0 0 22px ${GOLD}`, animation: 'q-in .6s both' }}>扉が開かれる</div>
                        {res && <div data-tour-score style={{ marginTop: 14, padding: '10px 22px', borderRadius: 14, border: `1px solid ${GOLD}88`, background: 'rgba(0,0,0,.5)' }}>
                            <div style={{ fontSize: 28, fontWeight: 900, color: res.slot === 'jack' ? GOLD : '#FFF6C8' }}>{res.slot === 'jack' ? '大当たり' : res.slot === 'reach' ? 'おしい' : 'はずれ'}</div>
                            <div style={{ fontSize: 12.5, color: '#E8D9A8', marginTop: 2 }}>最大 {res.maxCombo} HIT</div>
                        </div>}
                        <button data-tour-story onClick={() => { track('q_tour_done'); onDone(); }} style={{ marginTop: 22, width: '100%', maxWidth: 320, minHeight: 58, borderRadius: 16, border: '2px solid #FFF6C8', background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, color: '#2A1A02', fontWeight: 900, fontSize: 20, letterSpacing: 3, cursor: 'pointer', boxShadow: '0 0 30px rgba(246,200,95,.6)' }}>物語をはじめる</button>
                    </div>
                )}
            </div>
        </div>
    );
}

/** はじく(Flick.tsx の元の案、モンスト風): 時計塔の伝説級を相手に、相棒3体ではじく */
function TourFlick({ sfx, onDone }: { sfx: (n: string) => void; onDone: (r: CapRes) => void }) {
    const cast = useMemo(() => {
        const by = (id: string) => D.mons.find(m => m.id === id)!;
        const foe = unit(by('m036'), 10), team = ['m003', 'm006', 'm009'].map(id => unit(by(id), 12));
        const strip = [foe, ...team].map(u => ({ id: u.id, img: u.img }));
        return { foe, team, strip };
    }, []);
    return <Flick mode="bonus" land={700} foe={cast.foe} team={cast.team} kind="wild" bonus={0} sure={false} fresh strip={cast.strip} bg="/quest/bg700.webp" prize="祝福の一撃" sfx={sfx} onDone={onDone} />;
}
