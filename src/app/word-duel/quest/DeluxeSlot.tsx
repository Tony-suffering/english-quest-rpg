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
import { SlotSound } from '@/components/slot/sound';

type DM = { id: string; rarity: string; art: string | null };
const MONS = (DEX as unknown as { mons: DM[] }).mons;
// リールと上の画面に出すのは、小さく作り直した版(public/monster/r/、1体およそ 19KB。元は 62KB)。作り方は scripts/slot-thumbs.mjs
const img = (m: DM) => `/monster/r/${m.id}.webp`;
type W = { id: string; word: string; ja: string; band: number; extra?: boolean };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export default function DeluxeSlot({ app, band, pool, mute, bar, onHit, onLoud, hidden, ids, onCard, onPay }: { app: string; band: number; pool?: string[]; mute: boolean; bar: React.ReactNode; onHit?: (g: Game) => void; onLoud?: (loud: boolean) => void; hidden?: boolean; /** めくる順(単語帳の復習から)。無ければ章からまぜて出す */ ids?: string[]; /** 1枚答えるたび(知ってた=true) */ onCard?: (id: string, known: boolean) => void; /** 払い出しがあったゲームごと(枚数) */ onPay?: (n: number) => void }) {
    const [slot, setSlot] = useState<Slot | null>(null);
    useEffect(() => { setSlot(createSlot({ app })); }, [app]);
    const ref = useRef<SlotMachineHandle>(null);
    // 台は作った時に音の設定を1回だけ読む。台より先に、旅の消音を書いておく(裏で組み立てる間も、音の札と中身がずれない)
    useState(() => { if (typeof window !== 'undefined') new SlotSound().save({ mute }); return 0; });
    useEffect(() => { ref.current?.sound().save({ mute }); }, [mute, slot]);

    const [cards, setCards] = useState<W[] | null>(null);
    useEffect(() => { let dead = false; void import('@/data/english/duel-words-toeic.json').then(m => { if (!dead) setCards((m.default as unknown as { cards: W[] }).cards.filter(c => !c.extra)); }); return () => { dead = true; }; }, []);
    const list = useMemo<W[]>(() => {
        if (!cards) return [];
        if (ids?.length) { const by = new Map(cards.map(c => [c.id, c])); return ids.map(id => by.get(id)).filter((c): c is W => !!c); }
        const here = cards.filter(c => c.band === band);
        return shuffle(here.length >= 20 ? here : cards).slice(0, 80);
    }, [cards, band, ids]);
    const deck = useMemo<StudyCard[]>(() => list.map(c => ({ en: c.word, ja: c.ja, src: `/duel/art-s/card-${c.id}.webp`, tag: `TOEIC ${c.band}` })), [list]);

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
    // 台が自分の曲を鳴らすのは BONUS・RUSH・FEVER の間だけ。その間は旅の曲を止めてもらう
    const onGame = useCallback((g: Game) => { onLoud?.(g.mode === 'BONUS' || g.mode === 'RUSH' || g.mode === 'FEVER'); if (g.payout > 0) onPay?.(g.payout); if (g.hit) onHit?.(g); }, [onHit, onLoud, onPay]);
    const onAnswer = (correct: boolean) => { if (ref.current?.busy()) return; const c = list[ci % Math.max(1, list.length)]; if (c) onCard?.(c.id, correct); setCi(i => i + 1); void ref.current?.spin({ correct }); };
    return (
        <div data-deluxe-slot data-own-sfx aria-hidden={hidden || undefined} style={{ position: 'absolute', inset: 0, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 66, ...(hidden ? { visibility: 'hidden', pointerEvents: 'none', zIndex: -1 } : {}) }}>
            {/* 台の絵がそろうまでの間(台は揃うまで透明)。台が出ると上にかぶさる */}
            <div aria-hidden style={{ position: 'absolute', inset: '66px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, color: '#F6C85F', fontWeight: 900, letterSpacing: 2, fontSize: 14 }}>
                <span style={{ width: 44, height: 44, borderRadius: '50%', border: '3px solid rgba(246,200,95,.25)', borderTopColor: '#F6C85F', animation: 'dx-spin .8s linear infinite' }} />
                台を組み立て中
                <style>{'@keyframes dx-spin { to { transform: rotate(360deg) } }'}</style>
            </div>
            {/* 単語の名簿(990語)を待たずに台を組み立てる。名簿は効果音や祭壇の絵の後ろで数秒待たされるので、待つと台が出るのがそのぶん遅れる */}
            {slot && <div style={{ position: 'relative', width: 'min(100%, calc((100dvh - 66px) / 2))' }}><SlotMachine ref={ref} slot={slot} size="full" theme={THEME_DUEL} deal={deal} study={deck.length ? deck[ci % deck.length] : null} onAnswer={onAnswer} onGame={onGame} nextCard={nextCard} /></div>}
            {bar}
        </div>
    );
}
