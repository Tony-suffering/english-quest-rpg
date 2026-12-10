'use client';

/**
 * 言の葉スロット(超デラックスの台: components/slot と lib/slot)を旅の中で出す枠。旅立ちの祝福と、野原のスロットの両方で使う。
 *   - 上の画面に単語カード。当てたかどうかで1回まわる(当てたときのほうが少し当たりやすい)
 *   - リールの絵はモンスター。pool を渡すと、その土地の子が回る
 *   - 当たり(BONUS / BIG / RUSH 直行)のたびに onHit。野原では、その土地の子が1体仲間になる
 * 上の帯(bar)は呼ぶ側が渡す。次へ・戻るはいつも画面の上(2026-12-10 本人「下にボタン出しちゃだめ」)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import SlotMachine, { type SlotMachineHandle, type StudyCard } from '@/components/slot/SlotMachine';
import { THEME_DUEL } from '@/components/slot/theme';
import { makeDealer, type SkinPools, type SkinRole } from '@/components/slot/skin';
import { createSlot, type Game, type Slot } from '@/lib/slot';

type DM = { id: string; rarity: string; art: string | null };
const MONS = (DEX as unknown as { mons: DM[] }).mons;
const img = (m: DM) => m.art || `/monster/${m.id}.webp`;
type W = { id: string; word: string; ja: string; band: number; extra?: boolean };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export default function DeluxeSlot({ app, band, pool, mute, bar, onHit }: { app: string; band: number; pool?: string[]; mute: boolean; bar: React.ReactNode; onHit?: (g: Game) => void }) {
    const [slot, setSlot] = useState<Slot | null>(null);
    useEffect(() => { setSlot(createSlot({ app })); }, [app]);
    const ref = useRef<SlotMachineHandle>(null);
    useEffect(() => { ref.current?.sound().save({ mute }); }, [mute, slot]);

    const [cards, setCards] = useState<W[] | null>(null);
    useEffect(() => { let dead = false; void import('@/data/english/duel-words-toeic.json').then(m => { if (!dead) setCards((m.default as unknown as { cards: W[] }).cards.filter(c => !c.extra)); }); return () => { dead = true; }; }, []);
    const deck = useMemo<StudyCard[]>(() => {
        if (!cards) return [];
        const here = cards.filter(c => c.band === band);
        return shuffle(here.length >= 20 ? here : cards).slice(0, 80).map(c => ({ en: c.word, ja: c.ja, src: `/duel/art-s/card-${c.id}.webp`, tag: `TOEIC ${c.band}` }));
    }, [cards, band]);

    // リール: 珍しいほど上の役。土地の子を渡されたら、その子たちを下の役にまぜる
    const deal = useMemo(() => {
        const pools: SkinPools = {}; let n = 0;
        const local = pool?.length ? MONS.filter(m => pool.includes(m.id)) : [];
        for (const x of MONS.filter(m => m.rarity !== 'myth')) {
            const k: SkinRole = x.rarity === 'legend' ? '7G' : x.rarity === 'rare' ? '7R' : x.rarity === 'partner' ? 'BAR' : x.rarity === 'uncommon' ? (n++ % 2 ? 'BELL' : 'CHERRY') : 'REPLAY';
            if (local.length && (k === 'REPLAY' || k === 'CHERRY' || k === 'BELL') && !local.includes(x)) continue;
            (pools[k] ||= []).push({ src: img(x), kind: 'monster' });
        }
        for (const x of local) { const k: SkinRole = x.rarity === 'uncommon' ? 'BELL' : 'REPLAY'; if (!(pools[k] || []).some(p => p.src === img(x))) (pools[k] ||= []).push({ src: img(x), kind: 'monster' }); }
        if (!pools.CHERRY?.length) pools.CHERRY = pools.BELL || pools.REPLAY;
        return makeDealer(pools);
    }, [pool]);

    const [ci, setCi] = useState(0);
    const flow = useRef(0);
    const nextCard = useCallback(() => deck.length ? deck[flow.current++ % deck.length] : null, [deck]);
    const onGame = useCallback((g: Game) => { if (g.hit) onHit?.(g); }, [onHit]);
    const onAnswer = (correct: boolean) => { if (ref.current?.busy()) return; setCi(i => i + 1); void ref.current?.spin({ correct }); };
    return (
        <div data-deluxe-slot style={{ position: 'absolute', inset: 0, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 66 }}>
            {slot && deck.length > 0 && <div style={{ width: 'min(100%, calc((100dvh - 66px) / 2))' }}><SlotMachine ref={ref} slot={slot} size="full" theme={THEME_DUEL} deal={deal} study={deck[ci % deck.length]} onAnswer={onAnswer} onGame={onGame} nextCard={nextCard} /></div>}
            {bar}
        </div>
    );
}
