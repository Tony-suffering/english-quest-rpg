'use client';

/**
 * 言の葉スロット(超デラックスの台: components/slot と lib/slot)を旅の中で出す枠。旅立ちの祝福と、野原の単語帳の両方で使う。
 *   - 台の上の画面からリールの下までを、単語の大きい札1枚で覆う(2026-12-11 本人「スロットも最新のものに」。iwasaki の SlotHall と同じ形)
 *   - 下の大きいボタンを押すと、札が上下に割れて開き、台が回る。止まると次の札が降りてくる
 *   - 左の「まだ」は、知らなかった札として回す(単語帳の復習にもどる)
 *   - リールの絵はモンスター。pool を渡すと、その土地の子が回る
 *   - 当たり(BONUS / BIG / RUSH 直行)のたびに onHit。野原では、その土地の子が1体仲間になる
 * 上の帯(bar)は呼ぶ側が渡す。次へ・戻るはいつも画面の上(2026-12-10 本人「下にボタン出しちゃだめ」)
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import SlotMachine, { type SlotCall, type SlotMachineHandle } from '@/components/slot/SlotMachine';
import { THEME_DUEL } from '@/components/slot/theme';
import { makeDealer, type SkinPools, type SkinRole } from '@/components/slot/skin';
import { createSlot, type Game, type Slot } from '@/lib/slot';
import { SlotSound } from '@/components/slot/sound';

type DM = { id: string; rarity: string; art: string | null };
const MONS = (DEX as unknown as { mons: DM[] }).mons;
// リールに出すのは、小さく作り直した版(public/monster/r/、1体およそ 19KB。元は 62KB)。作り方は scripts/slot-thumbs.mjs
const img = (m: DM) => `/monster/r/${m.id}.webp`;
type W = { id: string; word: string; ja: string; band: number; pos?: string; extra?: boolean };
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const GOLD = '#F6C85F';
const POS: Record<string, string> = { verb: '動詞', noun: '名詞', adjective: '形容詞', adverb: '副詞', preposition: '前置詞', conjunction: '接続詞', phrase: '熟語' };
const TOP = 66;
/** 札の画面: 台の枠と同じ銀のふちに、暗い画面がはめ込まれている形(iwasaki SlotHall と同じ) */
const CHROME = 'linear-gradient(180deg,#f4f4fb 0%,#8b8b99 22%,#fdfdff 45%,#6c6c7a 62%,#d9d9e6 82%,#55555f 100%)';
const screen = (w: number): CSSProperties => {
    const k = w / 374;
    return {
        border: `${(5 * k).toFixed(1)}px solid transparent`, borderRadius: 12 * k,
        background: `radial-gradient(120% 90% at 80% 0%, rgba(120,70,220,.42), rgba(0,0,0,0) 60%) padding-box, linear-gradient(160deg, #1e1438, #080512) padding-box, ${CHROME} border-box`,
        boxShadow: `0 ${3 * k}px ${8 * k}px rgba(0,0,0,.7), inset 0 0 0 1.5px #000, inset 0 0 ${18 * k}px rgba(0,0,0,.8)`,
    };
};

/** 大きい札の高さのうち、上の画面(液晶)が占める割合。css.ts の sx-lcdw(232)と、sx-reelw の下まで(498) */
const LCD = 232 / 498;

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
    const cur = list.length ? list[ci % list.length] : null;
    const [gm, setGm] = useState('NORMAL');
    // 台が自分の曲を鳴らすのは BONUS・RUSH・FEVER の間だけ。その間は旅の曲を止めてもらう
    const onGame = useCallback((g: Game) => { setGm(g.mode); onLoud?.(g.mode === 'BONUS' || g.mode === 'RUSH' || g.mode === 'FEVER'); if (g.payout > 0) onPay?.(g.payout); if (g.hit) onHit?.(g); }, [onHit, onLoud, onPay]);
    /** リールの上に出す一言。何がそろって、何が起きたか(パチスロの言葉だけにしない) */
    const callout = useCallback((g: Game): SlotCall | null => {
        if (g.hit) return { title: '大当たり', sub: 'モンスターが1体 仲間になる', hot: true };
        if (g.flag === 'bell') return { title: 'ベル', sub: 'コインが出た' };
        if (g.flag === 'cherry') return { title: 'チェリー', sub: 'コインが出た' };
        if (g.flag === 'replay') return { title: 'リプレイ', sub: 'もう1回 タダで回る' };
        return null;
    }, []);

    // 大きい札: 台の上の画面からリールの下までに重ねる
    const wrap = useRef<HTMLDivElement>(null), fitBox = useRef<HTMLDivElement>(null), fitIn = useRef<HTMLDivElement>(null);
    const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
    const [fs, setFs] = useState(40);
    const [show, setShow] = useState(true);
    const [out, setOut] = useState<null | { en: string; fs: number; k: number }>(null);
    const [covered, setCovered] = useState(false);
    useEffect(() => {
        if (!(show && box)) { setCovered(false); return; }
        const t = window.setTimeout(() => setCovered(true), 440); return () => window.clearTimeout(t);
    }, [show, box]);
    useEffect(() => {
        const w = wrap.current; if (!w || !slot || hidden) return;
        const read = () => { const l = w.querySelector('.sx-lcdw'), lw = w.querySelector('.sx-reelw'); if (!l) return; const a0 = l.getBoundingClientRect(), b = w.getBoundingClientRect(); if (a0.width < 10) return; const bot = lw ? lw.getBoundingClientRect().bottom : a0.bottom; const a = { left: a0.left, top: a0.top, width: a0.width, height: Math.max(a0.height, bot - a0.top) }; setBox(p => (p && Math.abs(p.x - (a.left - b.left)) < .5 && Math.abs(p.y - (a.top - b.top)) < .5 && Math.abs(p.w - a.width) < .5 && Math.abs(p.h - a.height) < .5 ? p : { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height })); };
        read(); const t = window.setInterval(read, 500); window.addEventListener('resize', read);
        return () => { window.clearInterval(t); window.removeEventListener('resize', read); };
    }, [slot, hidden]);
    // 英単語は枠に入るいちばん大きい字
    useLayoutEffect(() => {
        const o = fitBox.current, en = fitIn.current?.firstElementChild as HTMLElement | null; if (!o || !en) return;
        let f = 64; for (; f > 22; f -= 1) { en.style.fontSize = `${f}px`; if (en.offsetWidth <= o.clientWidth - 12) break; }
        setFs(f);
    }, [cur?.id, box?.w, show]);

    const spin = (known: boolean) => {
        if (ref.current?.busy() || !cur) return;
        onCard?.(cur.id, known);
        if (show) { const k = Date.now(); setOut({ en: cur.word, fs, k }); window.setTimeout(() => setOut(o => (o && o.k === k ? null : o)), 520); }
        setCi(i => i + 1); setShow(false);
        void ref.current?.spin({ correct: known }).then(g => { window.setTimeout(() => setShow(true), g?.hit ? 3200 : g && g.mode !== 'NORMAL' ? 750 : g && g.payout > 0 ? 1400 : 500); });
    };
    // big: 低い画面(X の中 375x495)では ふつうの大きさだと 32x22 になって 指で押せなかった。1つだけなので 大きい形で出す
    const subs = { l: [{ label: 'まだ', sub: '知らなかった', big: true, onPress: () => spin(false) }], r: [] };
    const rushy = gm === 'RUSH' || gm === 'FEVER' || gm === 'BONUS';

    return (
        <div data-deluxe-slot data-own-sfx aria-hidden={hidden || undefined} style={{ position: 'absolute', inset: 0, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: TOP, ...(hidden ? { visibility: 'hidden', pointerEvents: 'none', zIndex: -1 } : {}) }}>
            {/* 台の絵がそろうまでの間(台は揃うまで透明)。台が出ると上にかぶさる */}
            <div aria-hidden style={{ position: 'absolute', inset: `${TOP}px 0 0`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, color: GOLD, fontWeight: 900, letterSpacing: 2, fontSize: 14 }}>
                <span style={{ width: 44, height: 44, borderRadius: '50%', border: '3px solid rgba(246,200,95,.25)', borderTopColor: GOLD, animation: 'dx-spin .8s linear infinite' }} />
                台を組み立て中
            </div>
            {slot && (
                <div ref={wrap} data-dx-cover={covered ? '' : undefined} style={{ position: 'relative', width: `min(100%, calc((100dvh - ${TOP}px) / 2))` }}>
                    <SlotMachine ref={ref} slot={slot} size="full" theme={THEME_DUEL} deal={deal} study={null} oneTap callout={callout} onAnswer={() => spin(true)} onLever={() => spin(true)} subs={subs} onGame={onGame} nextCard={() => null} />
                    {/* 押した札は、上下に割れて開き、うしろの台が出てくる */}
                    {out && box && (['up', 'down'] as const).map(side => (
                        <div key={out.k + side} style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, zIndex: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', overflow: 'hidden', pointerEvents: 'none', ...screen(box.w), clipPath: side === 'up' ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)', animation: `dx-${side} .5s cubic-bezier(.6,0,.85,.35) both` }}>
                            <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: out.fs, fontWeight: 800, color: '#fff' }}>{out.en}</div>
                        </div>
                    ))}
                    {/* RUSH・BONUS の間: 台の演出は見せたまま、画面の下のふちに 細い帯で(上のふちは 残りゲーム数と CHAIN) 言葉を出す。前は何も出ず、見ていない言葉に「知ってた」が付いていた */}
                    {cur && box && rushy && (
                        <div data-dx-band key={cur.id} style={{ position: 'absolute', left: box.x + 8, top: box.y + box.h * LCD - 8, translate: '0 -100%', width: box.w - 16, zIndex: 6, display: 'flex', alignItems: 'baseline', justifyContent: 'center', flexWrap: 'wrap', gap: '0 12px', boxSizing: 'border-box', padding: '5px 10px 6px', borderRadius: 10, border: `1.5px solid ${GOLD}`, background: 'rgba(10,6,20,.88)', pointerEvents: 'none', animation: 'dx-band .18s ease-out both' }}>
                            <b data-dx-en style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: cur.word.length > 14 ? 20 : 26, lineHeight: 1.15, color: '#fff' }}>{cur.word}</b>
                            <span data-dx-ja style={{ fontSize: 15, fontWeight: 800, color: '#FFF6C8' }}>{cur.ja}</span>
                        </div>
                    )}
                    {/* 大きい札: 英単語と意味。押すのは下の大きいボタン(知ってた)か、左の「まだ」 */}
                    {cur && show && box && !rushy && (
                        <div data-dx-big style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, zIndex: 6, display: 'flex', flexDirection: 'column', boxSizing: 'border-box', padding: '10px 12px', overflow: 'hidden', ...screen(box.w), animation: 'dx-card .42s cubic-bezier(.2,1.15,.35,1) both', transformOrigin: '50% 0%', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif' }}>
                            <span style={{ position: 'absolute', inset: 0, pointerEvents: 'none', backgroundImage: `linear-gradient(180deg, rgba(10,6,20,.8), rgba(10,6,20,.6) 45%, rgba(10,6,20,.88)), url(/duel/art-s/card-${cur.id}.webp)`, backgroundSize: 'cover', backgroundPosition: '50% 25%' }} />
                            <span style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '45%', pointerEvents: 'none', background: 'linear-gradient(100deg, rgba(255,255,255,0), rgba(255,236,170,.5), rgba(255,255,255,0))', animation: 'dx-sheen .6s .12s ease-out both' }} />
                            <div style={{ position: 'relative', fontSize: 10.5, letterSpacing: 3, color: GOLD, fontWeight: 900, textAlign: 'center' }}>TOEIC {cur.band}{cur.pos ? ` ・ ${POS[cur.pos] || cur.pos}` : ''}</div>
                            <div ref={fitBox} style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div ref={fitIn} style={{ width: '100%', textAlign: 'center' }}>
                                    <div data-dx-en style={{ display: 'inline-block', maxWidth: 'none', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: fs, lineHeight: 1.1, fontWeight: 800, color: '#fff', textShadow: '0 2px 0 #3b1c00, 0 0 14px rgba(255,205,100,.4)', whiteSpace: 'nowrap' }}>{cur.word}</div>
                                    <div data-dx-ja style={{ marginTop: 10, fontSize: Math.max(16, Math.round(fs * .42)), fontWeight: 800, color: '#FFF6C8' }}>{cur.ja}</div>
                                </div>
                            </div>
                            <div style={{ position: 'relative', fontSize: 11.5, color: '#E8D9A8', textAlign: 'center', lineHeight: 1.5 }}>知ってたら <b style={{ color: GOLD }}>まわす</b> ・ 知らなかったら左の <b style={{ color: '#FFF6C8' }}>まだ</b></div>
                        </div>
                    )}
                </div>
            )}
            {bar}
            <style>{`
                @keyframes dx-spin { to { transform: rotate(360deg) } }
                [data-dx-cover] .sx-lcdw, [data-dx-cover] .sx-info, [data-dx-cover] .sx-reelw { visibility: hidden; }
                @keyframes dx-card { 0% { opacity: 0; transform: perspective(600px) translateY(-28%) rotateX(-70deg); } 60% { opacity: 1; } 100% { opacity: 1; transform: perspective(600px) translateY(0) rotateX(0); } }
                @keyframes dx-band { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
                @keyframes dx-sheen { from { transform: translateX(-120%); } to { transform: translateX(340%); } }
                @keyframes dx-up { 0% { transform: none; filter: brightness(1); } 25% { transform: none; filter: brightness(1.8); } 100% { transform: translateY(-52%); opacity: 0; filter: brightness(1.4); } }
                @keyframes dx-down { 0% { transform: none; filter: brightness(1); } 25% { transform: none; filter: brightness(1.8); } 100% { transform: translateY(52%); opacity: 0; filter: brightness(1.4); } }
            `}</style>
        </div>
    );
}
