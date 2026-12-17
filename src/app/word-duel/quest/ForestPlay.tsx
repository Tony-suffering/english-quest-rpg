'use client';
// 森の遊びの画面(2026-12-13): 釣り / 採掘 / 奥の3人(頼みごと・作る) / 森のチェッカー(5×5 の表)。
// 数字と文は forest.ts。Quest.tsx からは <FishGame> <MineGame> <Talk> <Checker> を重ねるだけ。
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Smash from './Smash';
import { lineOf } from './voice';
import { micClose } from './voiceMic';
import { SPELL_FIRST, spellImg, type Spell } from './forest';
import { FISH, FOLK, RARE_NAME, SPOT_NAME, THINGS, biteWindow, dailyDone, dailyOf, drawFish, fishCm, fishImg, give, has, oreGain, saveBag, today, type Bag, type Fish, type Folk, type Step } from './forest';

const GOLD = '#F6C85F', serif = '"Hiragino Mincho ProN", "Yu Mincho", serif';
/** 地図の上の札(上の帯・下のボタン)より手前に出す。地図の箱の中に置くと、その下に潜るため */
// 釣り・採掘・会話・チェッカーの動き。どの画面を先に開いても効くように、Layer がかならず置く
const FP_CSS = `
@keyframes fp-pop { 0% { transform: scale(.6); opacity: 0; } 100% { transform: none; opacity: 1; } }
@keyframes fp-sway { 0%,100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } }
@keyframes fp-flash { 0% { opacity: 0; transform: scale(.3); } 40% { opacity: 1; } 100% { opacity: 0; transform: scale(1.6); } }
@keyframes fg-ring { 0% { transform: scale(.4); opacity: .8; } 100% { transform: scale(2.6); opacity: 0; } }
@keyframes fg-bob { 0%, 100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(5px) rotate(3deg); } }
@keyframes fg-nib { 0% { transform: translateY(0); } 30% { transform: translateY(9px); } 100% { transform: translateY(0); } }
@keyframes fg-sink { to { transform: translateY(30px); } }
@keyframes fg-fight { 0%, 100% { transform: translate(-7px, 26px); } 50% { transform: translate(7px, 30px); } }
@keyframes fg-pop { from { transform: translateX(-50%) scale(.3); } to { transform: translateX(-50%) scale(1); } }
@keyframes fg-line { from { width: 100%; } to { width: 0; } }
@keyframes fg-jump { from { transform: translateY(70px) rotate(-40deg) scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes fg-swim { 0% { transform: translate(-90px, 34px) scaleX(-1); } 45% { transform: translate(70px, 50px); } 100% { transform: translate(-30px, 12px) scaleX(-1); } }
@keyframes fg-thrash { 0%, 100% { transform: translate(-12px, 6px) rotate(-14deg); } 50% { transform: translate(12px, 10px) rotate(14deg); } }
@keyframes fx-fly { from { transform: none; opacity: 1; } to { transform: translate(var(--dx), var(--dy)) scale(.3); opacity: 0; } }
@keyframes fx-spin { to { transform: rotate(360deg); } }
@keyframes fx-flash { from { opacity: .85; } to { opacity: 0; } }
@keyframes fx-word { 0% { transform: translate(-50%, 0) scale(.4) rotate(-12deg); opacity: 0; } 25% { transform: translate(-50%, -18px) scale(1.25) rotate(-6deg); opacity: 1; } 100% { transform: translate(-50%, -46px) scale(1) rotate(-6deg); opacity: 0; } }
@keyframes mg-move { from { left: 0; } to { left: calc(100% - 10px); } }
@keyframes mg-hit { 0% { transform: rotate(-50deg); } 50% { transform: rotate(18deg); } 100% { transform: rotate(-50deg); } }
@keyframes mg-shake { 0%, 100% { transform: none; } 25% { transform: translate(-4px, 2px); } 75% { transform: translate(4px, -2px); } }
`;
function Layer({ children, ...p }: React.HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string | number>) {
    const [host, setHost] = useState<Element | null>(null);
    useEffect(() => { setHost(document.querySelector('.q-map')?.parentElement || document.body); }, []);
    return host ? createPortal(<div {...p}>{children}<style>{FP_CSS}</style></div>, host) : null;
}
/** 飛び散るしぶき・火花。まんなかから n 個が四方へ */
const Burst = ({ n = 12, color, size = 7, far = 90 }: { n?: number; color: string; size?: number; far?: number }) => (
    <span aria-hidden style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, pointerEvents: 'none' }}>
        {Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (i % 2) * .3, d = far * (.55 + ((i * 37) % 10) / 20); return <span key={i} style={{ position: 'absolute', left: -size / 2, top: -size / 2, width: size, height: size * (i % 3 === 0 ? 1.8 : 1), borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}`, ['--dx' as string]: `${Math.cos(a) * d}px`, ['--dy' as string]: `${Math.sin(a) * d - 20}px`, animation: `fx-fly ${.5 + (i % 4) * .08}s cubic-bezier(.15,.7,.3,1) both` }} />; })}
    </span>
);
export type FQ = { id: string; word: string; ja: string; choices: string[] };
const wrap: React.CSSProperties = { position: 'fixed', inset: 0, zIndex: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(4,8,10,.82)', animation: 'q-fade .2s both', padding: 12, boxSizing: 'border-box' };
const card: React.CSSProperties = { width: '100%', maxWidth: 420, maxHeight: '94vh', overflowY: 'auto', boxSizing: 'border-box', borderRadius: 20, border: `2px solid ${GOLD}`, background: 'linear-gradient(180deg, #1C160B, #0B0907)', color: '#FFF8E2', padding: '14px 14px 16px', boxShadow: '0 20px 50px rgba(0,0,0,.6)' };
const big: React.CSSProperties = { width: '100%', minHeight: 54, border: 'none', borderRadius: 14, background: 'linear-gradient(180deg, #FFE9A0, #D9A93A)', color: '#2A1F08', fontSize: 17, fontWeight: 900, letterSpacing: 2, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 0 #8A6A1C' };
const ghost: React.CSSProperties = { minHeight: 46, padding: '0 16px', border: '1px solid rgba(255,246,200,.35)', borderRadius: 12, background: 'rgba(255,255,255,.05)', color: '#E8D9A8', fontSize: 13.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' };
const Img = ({ src, size, style }: { src: string; size: number; style?: React.CSSProperties }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain', flex: 'none', ...style }} />
);
export const Chip = ({ id, n, have, own }: { id: string; n: number; have?: number; own?: boolean }) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px 2px 4px', borderRadius: 99, background: 'rgba(255,255,255,.06)', border: `1px solid ${have === undefined || have >= n ? 'rgba(246,200,95,.5)' : 'rgba(248,113,113,.55)'}`, fontSize: 12, fontWeight: 800, color: have === undefined || have >= n ? '#FFF8E2' : '#FCA5A5', whiteSpace: 'nowrap' }}>
        <Img src={THINGS[id]?.img || ''} size={20} />{THINGS[id]?.name || id} {have === undefined ? `+${n}` : own ? `${n}` : `${have}/${n}`}
    </span>
);

// ── 釣り ───────────────────────────────────────────────
type Phase = 'ready' | 'wait' | 'bite' | 'reel' | 'got' | 'miss';
export function FishGame({ spot, bag, onBag, draw, earn, onWild, onClose, sfx, bg, at, boost, onWord }: {
    /** 水面に見せる所(絵の中の %)/ 魚の群れが来ている */
    at: [number, number]; boost?: boolean;
    /** 出た言葉を当てた / 外した(単語の記録に入れる) */
    onWord?: (id: string, ok: boolean) => void;
    spot: number; bag: Bag; onBag: (b: Bag) => void;
    /** 次の言葉(3択)。作れなければ null */
    draw: (rare: number) => FQ | null;
    earn: (stones: number) => void;
    /** 魚ではなく野生の子がかかった */
    onWild?: () => void;
    onClose: () => void; sfx: (n: string) => void; bg: string;
}) {
    const [ph, setPh] = useState<Phase>('ready');
    const [fish, setFish] = useState<Fish | null>(null);
    const [q, setQ] = useState<FQ | null>(null);
    const [left, setLeft] = useState(1);            // あと何語で上がるか
    const [pick, setPick] = useState<string | null>(null);
    const [res, setRes] = useState<{ cm: number; first: boolean; record: boolean; stones: number; key?: boolean; scale?: boolean } | null>(null);
    const [why, setWhy] = useState('');
    const [nib, setNib] = useState(0);
    const t = useRef<number[]>([]); const clear = () => { t.current.forEach(x => window.clearTimeout(x)); t.current = []; };
    const later = (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)); };
    useEffect(() => clear, []);
    const bagRef = useRef(bag); bagRef.current = bag;
    const total = Object.values(bag.fish).reduce((a, x) => a + x.n, 0);

    const miss = (w: string) => { clear(); sfx('die'); setWhy(w); setPh('miss'); };
    const cast = () => {
        if (bag.bait <= 0) return;
        clear(); const b = { ...bag, bait: bag.bait - 1 }; onBag(b); saveBag(b);
        const f = drawFish(spot, bag.rod, has(bag, 'hook') > 0 || !!boost); setFish(f); setPick(null); setRes(null); setLeft(f.rare >= 3 ? 2 : 1);
        sfx('swing'); setPh('wait');
        const wait = 1500 + Math.random() * 2600;
        // 食いつく前の、にせの当たり(0〜2回)
        for (let i = 0, n = Math.floor(Math.random() * 3); i < n; i++) later(() => { setNib(x => x + 1); sfx('click'); }, 500 + Math.random() * (wait - 800));
        later(() => {
            if (onWild && total >= 2 && Math.random() < .07) { sfx('draw'); setWhy('魚じゃない。なにか 大きいのが かかった!'); setPh('miss'); later(() => onWild(), 1100); return; }
            sfx('strike'); try { navigator.vibrate?.([30, 30, 60]); } catch { /* 震えない端末 */ }
            setPh('bite'); later(() => miss('おそい。えさだけ取られた'), biteWindow(f, has(bagRef.current, 'float') > 0));
        }, wait);
    };
    const pull = () => {
        if (ph === 'wait') { miss('早すぎた。魚が逃げた'); return; }
        if (ph !== 'bite') return;
        clear(); const nq = draw(fish?.rare || 0);
        if (!nq) { land(); return; }
        setQ(nq); setPick(null); setPh('reel'); sfx('draw');
        later(() => miss('糸が切れた。迷っている間に 逃げられた'), 8000);
    };
    const land = () => {
        const f = fish!, b0 = bagRef.current;
        // 渓流で3匹めは、魚のかわりに さびた鍵
        if (spot === 501 && !b0.got.includes('key') && Object.values(b0.fish).reduce((a, x) => a + x.n, 0) >= 2) {
            const b = give({ ...b0, got: [...b0.got, 'key'] }, { key: 1 }); onBag(b); saveBag(b); sfx('win'); setRes({ cm: 0, first: true, record: false, stones: 0, key: true }); setPh('got'); return;
        }
        const cm = fishCm(f), old = b0.fish[f.id], first = !old, record = !!old && cm > old.max, scale = f.rare >= 1 || Math.random() < .3;
        const stones = f.stones + (first ? 5 : 0);
        let b: Bag = { ...b0, caught: (b0.caught || 0) + 1, fish: { ...b0.fish, [f.id]: { n: (old?.n || 0) + 1, max: Math.max(old?.max || 0, cm) } } };
        if (scale) b = give(b, { scale: 1 });
        onBag(b); saveBag(b); earn(stones); sfx('win'); try { navigator.vibrate?.([20, 40, 20, 40, 80]); } catch { /* 同上 */ }
        setRes({ cm, first, record, stones, scale }); setPh('got');
    };
    const answer = (c: string) => {
        if (pick || !q) return;
        clear(); setPick(c); onWord?.(q.id, c === q.ja);
        if (c !== q.ja) { sfx('die'); later(() => { setWhy(`糸が切れた。${q.word} = ${q.ja}`); setPh('miss'); }, 900); return; }
        sfx('strike');
        if (left > 1) { later(() => { setLeft(left - 1); const nq = draw(fish?.rare || 0); if (!nq) { land(); return; } setQ(nq); setPick(null); later(() => miss('糸が切れた。迷っている間に 逃げられた'), 8000); }, 600); return; }
        later(land, 600);
    };

    const water = ph === 'wait' || ph === 'bite' || ph === 'ready';
    return (
        <Layer data-fish={ph} style={wrap}>
            <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px' }}>
                    <b style={{ fontFamily: serif, fontSize: 17, letterSpacing: 2 }}>{SPOT_NAME[spot]}{boost && <span data-boost style={{ marginLeft: 8, padding: '1px 8px', borderRadius: 99, background: '#0E7490', fontFamily: 'inherit', fontSize: 11, letterSpacing: 0, color: '#E0F2FE' }}>魚が はねている</span>}</b>
                    <span data-bait={bag.bait} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 900, color: bag.bait ? GOLD : '#FCA5A5' }}><Img src={THINGS.bait.img} size={22} />えさ {bag.bait}</span>
                </div>
                {/* 水面 */}
                {(water || ph === 'reel') && (
                    <div onPointerDown={() => { if (ph === 'wait' || ph === 'bite') pull(); }} style={{ position: 'relative', height: ph === 'reel' ? 120 : 250, backgroundImage: `linear-gradient(180deg, rgba(6,40,52,.25), rgba(4,22,34,.7)), url(${bg})`, backgroundSize: '520%', backgroundPosition: `${at[0]}% ${at[1]}%`, overflow: 'hidden', transition: 'height .25s', cursor: ph === 'wait' || ph === 'bite' ? 'pointer' : 'default' }}>
                        {[0, 1, 2].map(i => <span key={i} style={{ position: 'absolute', left: '50%', top: '58%', width: 60, height: 22, marginLeft: -30, marginTop: -11, borderRadius: '50%', border: '2px solid rgba(255,255,255,.55)', animation: `fg-ring ${ph === 'bite' ? .5 : 2.4}s ${i * (ph === 'bite' ? .16 : .8)}s ease-out infinite`, opacity: 0 }} />)}
                        {(ph === 'wait' || ph === 'bite' || ph === 'reel') && fish && <span data-shadow style={{ position: 'absolute', left: '50%', top: '58%', width: 46 + fish.rare * 22, height: 16 + fish.rare * 6, marginLeft: -(23 + fish.rare * 11), marginTop: 4, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(2,10,16,.75), rgba(2,10,16,.35) 60%, transparent 72%)', animation: ph === 'wait' ? 'fg-swim 3.2s ease-in-out infinite alternate' : ph === 'reel' ? 'fg-thrash .28s ease-in-out infinite' : 'none', transition: 'transform .2s' }} />}
                        {ph === 'bite' && <Burst key="b" n={10} color="#E0F2FE" size={5} far={46} />}
                        {ph === 'reel' && <span style={{ position: 'absolute', left: '50%', top: '58%' }}><Burst key={`r${q?.id}${pick || ''}`} n={pick && pick === q?.ja ? 16 : 8} color="#BAE6FD" size={5} far={pick && pick === q?.ja ? 80 : 40} /></span>}
                        {ph !== 'ready' && (
                            <div key={`${ph}${nib}`} data-float style={{ position: 'absolute', left: '50%', top: '58%', width: 16, height: 34, marginLeft: -8, marginTop: -26, animation: ph === 'bite' ? 'fg-sink .35s ease-in both' : ph === 'reel' ? 'fg-fight .3s ease-in-out infinite' : nib ? 'fg-nib .5s ease-out both' : 'fg-bob 1.8s ease-in-out infinite' }}>
                                <div style={{ width: 16, height: 16, borderRadius: '8px 8px 0 0', background: '#EF4444', border: '1.5px solid #fff', boxSizing: 'border-box' }} />
                                <div style={{ width: 16, height: 16, borderRadius: '0 0 8px 8px', background: '#fff', border: '1.5px solid #fff', boxSizing: 'border-box' }} />
                            </div>
                        )}
                        {ph === 'bite' && <div data-bite style={{ position: 'absolute', left: '50%', top: '18%', transform: 'translateX(-50%)', fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 64, color: '#FDE047', textShadow: '0 0 18px #F59E0B, 0 4px 0 #7C2D12', animation: 'fg-pop .18s ease-out both' }}>!</div>}
                        {ph === 'ready' && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontSize: 12.5, fontWeight: 800, color: '#E0F2FE', textShadow: '0 1px 4px #000' }}>ウキが沈んだら 引く。早くても 遅くても 逃げる</div>}
                        {ph === 'wait' && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontSize: 12.5, fontWeight: 800, color: '#E0F2FE', textShadow: '0 1px 4px #000' }}>まだ……</div>}
                    </div>
                )}
                <div style={{ padding: '12px 14px 16px' }}>
                    {ph === 'ready' && (
                        <>
                            <button data-cast disabled={!bag.bait} onClick={cast} style={{ ...big, opacity: bag.bait ? 1 : .4 }}>{bag.bait ? 'なげる' : 'えさが無い'}</button>
                            {!bag.bait && <div style={{ fontSize: 12, color: '#C9BB94', textAlign: 'center', marginTop: 8 }}>えさは 毎朝 5つに戻る。トチばあが きのこから団子を作ってくれる</div>}
                            <button data-fish-close onClick={onClose} style={{ ...ghost, width: '100%', marginTop: 10 }}>やめる</button>
                        </>
                    )}
                    {(ph === 'wait' || ph === 'bite') && <button data-pull onClick={pull} style={{ ...big, minHeight: 72, fontSize: 22, background: ph === 'bite' ? 'linear-gradient(180deg, #FDE047, #F59E0B)' : big.background }}>ひく</button>}
                    {ph === 'reel' && q && (
                        <div data-reel>
                            <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 800, color: GOLD, letterSpacing: 2 }}>かかった! この言葉で 引き上げろ{left > 1 ? '(大物・あと2語)' : ''}</div>
                            <div data-reel-word style={{ textAlign: 'center', fontFamily: 'Georgia, serif', fontWeight: 900, fontSize: 32, margin: '6px 0 4px' }}>{q.word}</div>
                            <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,.12)', overflow: 'hidden', marginBottom: 10 }}><div key={q.id} style={{ height: '100%', background: 'linear-gradient(90deg, #EF4444, #F6C85F)', animation: pick ? 'none' : 'fg-line 8s linear both' }} /></div>
                            <div style={{ display: 'grid', gap: 8 }}>
                                {q.choices.map(c => <button key={c} data-reel-choice={process.env.NODE_ENV !== 'production' ? (c === q.ja ? 'right' : 'wrong') : undefined /* 正解の印は検査用。本番では出さない */} onClick={() => answer(c)} style={{ minHeight: 50, borderRadius: 12, border: `2px solid ${pick && c === q.ja ? '#4ADE80' : pick === c ? '#EF4444' : 'rgba(246,200,95,.45)'}`, background: pick && c === q.ja ? 'rgba(22,101,52,.6)' : pick === c ? 'rgba(127,29,29,.6)' : 'rgba(255,255,255,.06)', color: '#FFF8E2', fontSize: 15.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', padding: '6px 10px' }}>{c}</button>)}
                            </div>
                        </div>
                    )}
                    {ph === 'got' && res && fish && (
                        <div data-fish-got={res.key ? 'key' : fish.id} style={{ textAlign: 'center', animation: 'q-in .3s both' }}>
                            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 3, color: GOLD }}>{res.key ? '魚じゃない' : res.first ? 'はじめて釣った' : res.record ? '記録更新' : '釣れた'}</div>
                            <div style={{ position: 'relative', height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {(res.key || fish.rare >= 2) && <span style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'repeating-conic-gradient(rgba(246,200,95,.34) 0 10deg, transparent 10deg 24deg)', WebkitMaskImage: 'radial-gradient(#000 20%, transparent 68%)', maskImage: 'radial-gradient(#000 20%, transparent 68%)', animation: 'fx-spin 9s linear infinite' }} />}
                                <span style={{ position: 'absolute', width: 170, height: 170, borderRadius: '50%', background: 'radial-gradient(rgba(246,200,95,.5), transparent 68%)', animation: 'pm-pulse 1.6s ease-in-out infinite' }} />
                                <Burst n={18} color="#BAE6FD" far={120} />
                                <span style={{ position: 'absolute', inset: -40, background: '#fff', animation: 'fx-flash .45s ease-out both', pointerEvents: 'none' }} />
                                <Img src={res.key ? THINGS.key.img : fishImg(fish.id)} size={res.key ? 110 : 96 + fish.rare * 18} style={{ position: 'relative', animation: 'fg-jump .5s cubic-bezier(.2,1.5,.4,1) both', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.6))' }} />
                            </div>
                            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 24, letterSpacing: 2 }}>{res.key ? 'さびた鍵' : fish.name}</div>
                            {res.key ? <div style={{ fontSize: 13, color: '#E8D9A8', margin: '6px 0 12px', lineHeight: 1.6 }}>葉の形をした、古い鍵。<br />森のどこかに、合う錠がある。</div> : (
                                <>
                                    <div style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 26, color: GOLD, marginTop: 2 }}>{res.cm}<span style={{ fontSize: 13 }}> cm</span></div>
                                    <div style={{ fontSize: 12, color: '#C9BB94', margin: '4px 0 8px' }}>{RARE_NAME[fish.rare]} ・ {fish.t}</div>
                                    <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                                        <span style={{ padding: '2px 10px', borderRadius: 99, background: 'rgba(246,200,95,.16)', border: `1px solid ${GOLD}`, fontSize: 12.5, fontWeight: 900, color: GOLD }}>石 +{res.stones}</span>
                                        {res.scale && <Chip id="scale" n={1} />}
                                    </div>
                                </>
                            )}
                            <button data-again onClick={() => setPh('ready')} style={big}>もう1回</button>
                            <button data-fish-close onClick={onClose} style={{ ...ghost, width: '100%', marginTop: 10 }}>やめる</button>
                        </div>
                    )}
                    {ph === 'miss' && (
                        <div data-fish-miss style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 15, fontWeight: 800, color: '#FCA5A5', margin: '14px 0 16px', lineHeight: 1.6 }}>{why}</div>
                            <button data-again onClick={() => setPh('ready')} style={big}>もう1回</button>
                            <button data-fish-close onClick={onClose} style={{ ...ghost, width: '100%', marginTop: 10 }}>やめる</button>
                        </div>
                    )}
                </div>
            </div>
        </Layer>
    );
}

// ── 採掘 ───────────────────────────────────────────────
/**
 * ことだま: こわれた物の前で、直すための英語を3つから選ぶ(日本語 → 英語)。
 * 当てると 相棒がその言葉を叫び、白く光って 直った姿に変わる。外した言葉は 意味が出て消え、残りから選び直す。
 */
export type SpellWord = { id: string; word: string; ja: string };
export function SpellGame({ spell, right, wrongs, buddy, onDone, onClose, sfx, say }: {
    spell: Spell; right: SpellWord; wrongs: SpellWord[];
    buddy: { id: string; img: string; name: string; color: string };
    onDone: (misses: number) => void; onClose: () => void; sfx: (n: string) => void; say: (id: string) => void;
}) {
    const [opts] = useState(() => [right, ...wrongs].sort(() => Math.random() - .5));
    const [out, setOut] = useState<string[]>([]), [ph, setPh] = useState<'ask' | 'cast' | 'flash' | 'done'>('ask');
    const [line, setLine] = useState(''), [why, setWhy] = useState('');
    const timers = useRef<number[]>([]); const later = (f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); };
    useEffect(() => { const t = timers.current; return () => t.forEach(x => window.clearTimeout(x)); }, []);
    const pick = (o: SpellWord) => {
        if (ph !== 'ask' || out.includes(o.id)) return;
        if (o.id !== right.id) { sfx('die'); setOut(a => [...a, o.id]); setWhy(`${o.word} は「${o.ja}」。何も起きなかった`); setLine(lineOf(buddy.id, 'miss')); return; }
        setWhy(''); setLine(lineOf(buddy.id, 'pick')); setPh('cast'); sfx('swing'); say(right.id);
    };
    // 唱える: 自分の声(か長押し)で 封じている岩を割ると、中から 直った物が出てくる(Smash.tsx)
    const broke = () => { setPh('done'); sfx('win'); setLine(lineOf(buddy.id, 'hit')); onDone(out.length); };
    useEffect(() => () => micClose(), []);
    const fixed = ph === 'done';
    return (
        <Layer data-spell-game={ph} style={{ ...wrap, background: 'rgba(4,8,10,.9)', flexDirection: 'column' }}>
            <div style={{ position: 'relative', width: 'min(400px, 100%)', textAlign: 'center', color: '#FFF8E2' }}>
                <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 5, color: '#F6C85F' }}>ことだま</div>
                <div style={{ fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", serif', fontSize: 24, fontWeight: 900, letterSpacing: 2, margin: '2px 0 0' }}>{fixed ? spell.after : spell.before}</div>
                <div style={{ position: 'relative', width: 'min(250px, 34vh)', height: 'min(250px, 34vh)', margin: '6px auto 0' }}>
                    <div style={{ position: 'absolute', inset: '12%', borderRadius: '50%', background: fixed ? 'radial-gradient(circle, rgba(246,200,95,.5), transparent 70%)' : 'radial-gradient(circle, rgba(120,140,160,.25), transparent 70%)', transition: 'background .6s' }} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img key={fixed ? 'b' : 'a'} data-spell-img={fixed ? 'b' : 'a'} src={spellImg(spell.id, fixed)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: fixed ? 'drop-shadow(0 0 18px rgba(246,200,95,.8))' : 'saturate(.7) drop-shadow(0 6px 8px rgba(0,0,0,.6))', animation: fixed ? 'fp-pop .6s cubic-bezier(.2,1.6,.4,1) both' : ph === 'ask' && out.length ? undefined : 'fp-sway 3s ease-in-out infinite' }} />
                    {ph === 'flash' && <div style={{ position: 'absolute', inset: '-20%', borderRadius: '50%', background: 'radial-gradient(circle, #fff, rgba(255,246,200,.9) 40%, transparent 70%)', animation: 'fp-flash .45s ease-out both' }} />}
                    {fixed && <Burst n={18} color="#F6C85F" size={8} far={130} />}
                </div>
                {line && <div key={line} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: '4px auto 0', padding: '4px 12px 4px 4px', borderRadius: 99, border: `1.5px solid ${buddy.color}`, background: 'rgba(11,9,7,.92)', fontSize: 14, fontWeight: 900, animation: 'q-in .25s both' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={buddy.img} alt="" style={{ width: 30, height: 30, objectFit: 'contain' }} />{line}</div>}
                <p data-spell-text style={{ minHeight: 44, margin: '8px 0 10px', fontSize: 15, fontWeight: 800, lineHeight: 1.5 }}>{fixed ? spell.done : spell.ask}</p>
                {!fixed && <>
                    <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: 2, color: '#E8D9A8', marginBottom: 8 }}>どの英語を となえる？</div>
                    <div style={{ display: 'grid', gap: 8 }}>
                        {opts.map(o => { const dead = out.includes(o.id); return (
                            <button key={o.id} data-spell-opt={process.env.NODE_ENV !== 'production' ? (o.id === right.id ? 'right' : 'wrong') : undefined /* 正解の印は検査用。本番では出さない */} disabled={dead || ph !== 'ask'} onClick={() => pick(o)} style={{ minHeight: 56, borderRadius: 15, border: `2px solid ${dead ? 'rgba(239,68,68,.5)' : 'rgba(246,200,95,.8)'}`, background: dead ? 'rgba(69,10,10,.6)' : 'linear-gradient(180deg, rgba(42,31,8,.96), rgba(20,14,4,.98))', color: dead ? '#FCA5A5' : '#FFFDF2', fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", Georgia, serif', fontSize: 26, fontWeight: 900, letterSpacing: 1, cursor: dead ? 'default' : 'pointer', opacity: dead ? .6 : 1 }}>{o.word}{dead && <span style={{ display: 'block', fontFamily: 'sans-serif', fontSize: 12, fontWeight: 800 }}>{o.ja}</span>}</button>); })}
                    </div>
                    <div style={{ minHeight: 20, marginTop: 8, fontSize: 12.5, fontWeight: 800, color: '#FCA5A5' }}>{why}</div>
                    <button data-spell-close onClick={onClose} style={{ marginTop: 2, minHeight: 40, padding: '0 20px', borderRadius: 12, border: '1px solid rgba(255,246,200,.3)', background: 'none', color: '#C9BB94', fontFamily: 'inherit', fontSize: 12.5, fontWeight: 800, cursor: 'pointer' }}>あとにする</button>
                </>}
                {fixed && <div style={{ animation: 'q-in .4s .5s both' }}>
                    <div style={{ display: 'inline-block', padding: '8px 16px', borderRadius: 14, border: '1px solid rgba(246,200,95,.6)', background: 'rgba(11,9,7,.85)', fontSize: 13.5, fontWeight: 800, lineHeight: 1.6 }}><b style={{ fontFamily: 'Georgia, serif', fontSize: 20, color: '#F6C85F' }}>{right.word}</b> = {right.ja}<br />石 +{SPELL_FIRST} ・ あしたから 毎日 石をくれる</div>
                    <button data-spell-ok onClick={onClose} style={{ display: 'block', width: '100%', minHeight: 56, marginTop: 12, border: 'none', borderRadius: 16, background: 'linear-gradient(180deg, #FFE9A0, #F6C85F 55%, #C8962E)', color: '#2A1F08', fontFamily: 'inherit', fontSize: 18, fontWeight: 900, letterSpacing: 3, cursor: 'pointer', boxShadow: '0 4px 0 #7A5A14' }}>もどる</button>
                </div>}
            </div>
            {ph === 'cast' && <Smash word={right.word} color={buddy.color} foe={spellImg(spell.id, true)} gems={0} tone={spell.area === 503 ? 'cave' : 'default'} sfx={sfx} onDone={broke} />}
        </Layer>
    );
}

/** 行き来する印を、まんなかの帯で止める。3回 */
export function MineGame({ lantern, onDone, sfx }: { lantern: boolean; onDone: (gain: number, dive?: boolean) => void; sfx: (n: string) => void }) {
    const [n, setN] = useState(0), [hits, setHits] = useState(0), [last, setLast] = useState<null | boolean>(null), [end, setEnd] = useState(false);
    const bar = useRef<HTMLDivElement>(null), mark = useRef<HTMLDivElement>(null);
    const ZONE = [.4, .6];
    const swing = () => {
        if (end || !bar.current || !mark.current) return;
        const b = bar.current.getBoundingClientRect(), m = mark.current.getBoundingClientRect(), at = (m.left + m.width / 2 - b.left) / b.width;
        const ok = at >= ZONE[0] && at <= ZONE[1], h = hits + (ok ? 1 : 0);
        sfx(ok ? 'strike' : 'click'); try { navigator.vibrate?.(ok ? 40 : 10); } catch { /* 震えない端末 */ }
        setLast(ok); setHits(h); setN(n + 1);
        if (n + 1 >= 3) { setEnd(true); window.setTimeout(() => { if (h) sfx('win'); }, 250); }
    };
    const gain = oreGain(hits, lantern);
    return (
        <Layer data-mine={end ? 'end' : n} style={wrap}>
            <div style={{ ...card, textAlign: 'center' }}>
                <b style={{ fontFamily: serif, fontSize: 17, letterSpacing: 2 }}>光る岩</b>
                <div key={n} style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, animation: last ? 'mg-shake .25s both' : 'none' }}>
                    <span style={{ position: 'relative', display: 'inline-flex' }}>
                        <Img src={THINGS.crystal.img} size={104} style={{ filter: `drop-shadow(0 0 ${8 + hits * 8}px #818CF8)` }} />
                        {n > 0 && last && <Burst key={`s${n}`} n={14} color="#C4B5FD" far={100} />}
                        {n > 0 && !last && <Burst key={`m${n}`} n={5} color="#9CA3AF" size={4} far={36} />}
                        {n > 0 && <span key={`w${n}`} style={{ position: 'absolute', left: '50%', top: 10, fontFamily: 'Arial Black, Arial, sans-serif', fontSize: last ? 34 : 20, color: last ? '#FDE047' : '#9CA3AF', textShadow: '0 2px 0 #1E1B4B, 0 0 12px rgba(253,224,71,.6)', whiteSpace: 'nowrap', animation: 'fx-word .7s ease-out both', pointerEvents: 'none' }}>{last ? 'カン!' : 'すかっ'}</span>}
                    </span>
                    <Img src={THINGS.pick.img} size={70} style={{ transformOrigin: '20% 80%', animation: n ? 'mg-hit .25s ease-out both' : 'none', transform: 'rotate(-50deg)' }} />
                </div>
                {!end ? (
                    <>
                        <div style={{ fontSize: 12.5, fontWeight: 800, color: '#E8D9A8', marginBottom: 8 }}>金色の帯で止めて打つ ・ {n + 1}/3{last !== null && <span style={{ color: last ? '#86EFAC' : '#FCA5A5' }}> ・ {last ? 'カン!' : 'すかっ'}</span>}</div>
                        <div ref={bar} data-mine-bar style={{ position: 'relative', height: 26, borderRadius: 13, background: 'rgba(255,255,255,.1)', overflow: 'hidden', marginBottom: 12 }}>
                            <div style={{ position: 'absolute', left: `${ZONE[0] * 100}%`, width: `${(ZONE[1] - ZONE[0]) * 100}%`, top: 0, bottom: 0, background: 'linear-gradient(180deg, #FFE9A0, #D9A93A)' }} />
                            <div ref={mark} data-mine-mark key={`m${n}`} style={{ position: 'absolute', top: 0, bottom: 0, width: 10, borderRadius: 5, background: '#fff', boxShadow: '0 0 8px #fff', animation: `mg-move ${[.9, .7, .52][n] || .5}s linear infinite alternate` }} />
                        </div>
                        <button data-swing onPointerDown={swing} style={{ ...big, minHeight: 72, fontSize: 22 }}>打つ</button>
                    </>
                ) : (
                    <div data-mine-gain={gain} style={{ animation: 'q-in .3s both' }}>
                        <div style={{ fontSize: 15, fontWeight: 900, margin: '4px 0 10px' }}>{gain ? '水晶のかけらを 掘り出した' : '岩は びくともしない。あした また光る'}</div>
                        {gain > 0 && <div style={{ marginBottom: 12 }}><Chip id="crystal" n={gain} /></div>}
                        <button data-mine-close onClick={() => onDone(gain)} style={big}>しまう</button>
                        <button data-mine-dive onClick={() => onDone(gain, true)} style={{ width: '100%', minHeight: 48, marginTop: 10, borderRadius: 14, border: `1px solid ${GOLD}`, background: 'none', color: '#FFF6C8', fontFamily: 'inherit', fontSize: 14, fontWeight: 900, cursor: 'pointer' }}>岩の奥に 深い縦穴。飛びこむ</button>
                    </div>
                )}
            </div>
        </Layer>
    );
}

// ── 奥の3人 ────────────────────────────────────────────
export type Checks = Record<NonNullable<Step['check']>, boolean>;
const ready = (b: Bag, s: Step, c: Checks) => Object.entries(s.need || {}).every(([k, n]) => has(b, k) >= n) && (!s.check || c[s.check]);
export const folkMark = (b: Bag, id: string, c: Checks) => { const f = FOLK[id], i = b.q[id] || 0, s = f.steps[i]; if (!s) return !dailyDone(b, id) && ready(b, dailyOf(id), c) ? '!' : ''; return !s.ask || ready(b, s, c) ? '!' : i === 0 ? '!' : ''; };
export function Talk({ folk, bag, checks, onBag, earn, onClose, sfx }: { folk: Folk; bag: Bag; checks: Checks; onBag: (b: Bag) => void; earn: (n: number) => void; onClose: () => void; sfx: (n: string) => void }) {
    const i = bag.q[folk.id] || 0, chain = folk.steps[i], daily = !chain && !dailyDone(bag, folk.id), s: Step | undefined = chain || (daily ? dailyOf(folk.id) : undefined);
    const [fin, setFin] = useState<Step | null>(null);   // いま終わった頼みごと(お礼の言葉を出す)
    const [made, setMade] = useState('');
    const ok = !!s && ready(bag, s, checks);
    const finish = () => {
        if (!s) return;
        let b: Bag = chain ? { ...bag, q: { ...bag.q, [folk.id]: i + 1 } } : { ...bag, daily: { day: today(), done: [...(bag.daily?.day === today() ? bag.daily.done : []), folk.id] } };
        if (s.take) b = give(b, Object.fromEntries(Object.entries(s.take).map(([k, n]) => [k, -n])));
        if (s.gift) b = give(b, s.gift);
        if (s.tool === 'rod1') b = { ...b, rod: Math.max(b.rod, 1) };
        if (s.tool === 'rod2') b = { ...b, rod: 2 };
        if (s.tool === 'pick') b = { ...b, pick: 1 };
        onBag(b); saveBag(b); if (s.stones) earn(s.stones); sfx('win'); setFin(s);
    };
    const make = (id: string) => {
        const r = folk.recipes.find(x => x.id === id); if (!r) return;
        if (!Object.entries(r.cost).every(([k, n]) => has(bag, k) >= n)) return;
        const b = give(give(bag, Object.fromEntries(Object.entries(r.cost).map(([k, n]) => [k, -n]))), r.out);
        onBag(b); saveBag(b); sfx('heal'); setMade(r.name);
    };
    const text = fin ? fin.done : s ? s.say : `${folk.after} ……今日の頼みは もう済んだ。また あした。`;
    return (
        <Layer data-talk={folk.id} data-talk-step={i} style={{ ...wrap, alignItems: 'flex-end', padding: 0 }} onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{ ...card, maxWidth: 560, borderRadius: '20px 20px 0 0', borderBottom: 'none', animation: 'q-in .25s both' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={folk.img} alt="" style={{ height: 124, width: 'auto', flex: 'none', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.6))' }} />
                    <div style={{ flex: 1, minWidth: 0, paddingBottom: 4 }}>
                        <div style={{ fontSize: 11.5, fontWeight: 800, color: GOLD, letterSpacing: 2 }}>{folk.role}</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 22, letterSpacing: 2 }}>{folk.name}</div>
                    </div>
                    <button data-talk-close onClick={onClose} style={{ ...ghost, minHeight: 40, alignSelf: 'flex-start' }}>とじる</button>
                </div>
                <div data-talk-text style={{ margin: '10px 0 12px', padding: '12px 14px', borderRadius: 14, background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,246,200,.18)', fontSize: 14.5, lineHeight: 1.75 }}>{text}</div>
                {fin ? (
                    <>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                            {fin.tool && <Chip id={fin.tool === 'pick' ? 'pick' : 'rod'} n={1} />}
                            {Object.entries(fin.gift || {}).map(([k, n]) => <Chip key={k} id={k} n={n} />)}
                            {!!fin.stones && <span style={{ padding: '2px 10px', borderRadius: 99, background: 'rgba(246,200,95,.16)', border: `1px solid ${GOLD}`, fontSize: 12.5, fontWeight: 900, color: GOLD }}>石 +{fin.stones}</span>}
                        </div>
                        <button data-talk-next onClick={() => setFin(null)} style={big}>つづき</button>
                    </>
                ) : s ? (
                    <>
                        {s.ask && (
                            <div data-ask style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12, padding: '8px 10px', borderRadius: 12, background: 'rgba(246,200,95,.1)', border: `1px solid ${ok ? '#4ADE80' : 'rgba(246,200,95,.45)'}` }}>
                                <span style={{ fontSize: 11, fontWeight: 900, color: '#2A1F08', background: ok ? '#4ADE80' : GOLD, borderRadius: 6, padding: '1px 7px' }}>{ok ? 'そろった' : chain ? '頼みごと' : '今日の頼み'}</span>
                                <b style={{ fontSize: 13.5 }}>{s.ask}</b>
                                {Object.entries(s.need || {}).map(([k, n]) => <Chip key={k} id={k} n={n} have={has(bag, k)} />)}
                            </div>
                        )}
                        {!s.ask ? <button data-talk-do onClick={finish} style={big}>{s.tool || s.gift || s.stones ? 'うけとる' : 'つづきを聞く'}</button> : ok ? <button data-talk-do onClick={finish} style={big}>{s.take ? 'わたす' : s.check === 'caught3' || s.check === 'doorToday' ? '報告する' : s.check?.startsWith('kd_') ? '知らせる' : '見せる'}</button> : <button data-talk-ok onClick={onClose} style={{ ...ghost, width: '100%' }}>わかった</button>}
                    </>
                ) : null}
                {/* 作ってもらう: 最初の頼みごとが済んでから */}
                {!fin && i >= 1 && folk.recipes.length > 0 && (
                    <div style={{ marginTop: 14 }}>
                        <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: 2, color: GOLD, marginBottom: 6 }}>作ってもらう{made && <span style={{ color: '#86EFAC', letterSpacing: 0 }}> ・ {made} ができた</span>}</div>
                        {folk.recipes.map(r => {
                            const own = r.once && Object.keys(r.out).every(k => has(bag, k) > 0), can = !own && Object.entries(r.cost).every(([k, n]) => has(bag, k) >= n);
                            return (
                                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderTop: '1px solid rgba(255,246,200,.12)' }}>
                                    <Img src={THINGS[Object.keys(r.out)[0]]?.img || ''} size={38} />
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: 14, fontWeight: 900 }}>{r.name}</div>
                                        <div style={{ fontSize: 11, color: '#C9BB94', margin: '1px 0 4px' }}>{THINGS[Object.keys(r.out)[0]]?.t}</div>
                                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{Object.entries(r.cost).map(([k, n]) => <Chip key={k} id={k} n={n} have={has(bag, k)} />)}</div>
                                    </div>
                                    <button data-make={r.id} disabled={!can} onClick={() => make(r.id)} style={{ ...ghost, minWidth: 64, borderColor: can ? GOLD : 'rgba(255,246,200,.2)', color: can ? GOLD : '#7A7055', opacity: can ? 1 : .6 }}>{own ? '持ってる' : '作る'}</button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </Layer>
    );
}

// ── 森のチェッカー ─────────────────────────────────────
export type Cell = { id: string; t: string; ok: boolean; now?: string; hint?: string };
export function Checker({ cells, bag, lines, onClose, next, bounty, lamps }: { cells: Cell[]; bag: Bag; lines: number; onClose: () => void; next?: Cell; bounty?: { where: string; name: string; img: string; done: boolean } | null; lamps?: { t: string; how: string; on: boolean }[] }) {
    const [sel, setSel] = useState<Cell | null>(null);
    const done = cells.filter(c => c.ok).length, pct = Math.round(done / cells.length * 100);
    return (
        <Layer data-sheet="checker" style={{ ...wrap, alignItems: 'flex-end', padding: 0 }} onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{ ...card, maxWidth: 560, maxHeight: '90vh', borderRadius: '20px 20px 0 0', borderBottom: 'none', animation: 'q-in .25s both' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <b style={{ fontFamily: serif, fontSize: 19, letterSpacing: 2 }}>森のチェッカー <span data-checker-pct={pct} style={{ fontFamily: 'Arial Black, Arial, sans-serif', color: GOLD }}>{pct}%</span></b>
                    <button data-sheet-close onClick={onClose} style={{ ...ghost, minHeight: 44 }}>とじる</button>
                </div>
                {lamps && (() => { const n = lamps.filter(l => l.on).length; return (
                    <div data-lamps={n} style={{ padding: '8px 10px', marginBottom: 8, borderRadius: 12, border: `1.5px solid ${n >= lamps.length ? GOLD : 'rgba(253,224,71,.45)'}`, background: 'rgba(120,90,20,.22)' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}><span style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: '#FDE047' }}>今日の 森めぐり</span><span style={{ fontFamily: 'Arial Black, Arial, sans-serif', fontSize: 15 }}>{n}<span style={{ fontSize: 11, color: '#C9BB94' }}> / {lamps.length}</span></span>{n > 0 && <span style={{ fontSize: 11.5, fontWeight: 900, color: GOLD }}>いま 何をしても 石 +{n}</span>}</div>
                        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${lamps.length}, 1fr)`, gap: 4, margin: '7px 0 6px' }}>
                            {lamps.map(l => <div key={l.t} title={l.how} style={{ textAlign: 'center' }}>
                                <span style={{ display: 'block', width: 16, height: 16, margin: '0 auto 3px', borderRadius: '50%', background: l.on ? 'radial-gradient(#FFFBEB, #FDE047 55%, #F59E0B)' : 'rgba(255,255,255,.1)', boxShadow: l.on ? '0 0 10px 2px rgba(253,224,71,.8)' : 'inset 0 0 0 1.5px rgba(255,255,255,.25)' }} />
                                <span style={{ fontSize: 9.5, fontWeight: 800, color: l.on ? '#FFF8E2' : '#9CA3AF', whiteSpace: 'nowrap' }}>{l.t}</span>
                            </div>)}
                        </div>
                        <div style={{ fontSize: 11, color: '#C9BB94', lineHeight: 1.5 }}>ちがうことをするたび 灯りが1つ。灯りの数だけ 石が上乗せ。野生に負けると 1つ消える。7つそろうと 石 +50 と かおり袋。あしたの朝 0 から</div>
                    </div>
                ); })()}
                {bounty && (
                    <div data-bounty={bounty.done ? 'done' : 'on'} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 8, borderRadius: 12, border: `1.5px solid ${bounty.done ? 'rgba(134,239,172,.6)' : '#F87171'}`, background: bounty.done ? 'rgba(20,83,45,.35)' : 'rgba(127,29,29,.35)' }}>
                        <Img src={bounty.img} size={46} style={{ filter: bounty.done ? 'grayscale(1) opacity(.6)' : 'drop-shadow(0 0 6px #F87171)' }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 2, color: bounty.done ? '#86EFAC' : '#FCA5A5' }}>今日の おたずね者{bounty.done ? ' ・ 倒した' : ''}</div>
                            <div style={{ fontSize: 14, fontWeight: 900 }}>{bounty.name} <span style={{ fontSize: 12, color: '#E8D9A8' }}>── {bounty.where}</span></div>
                            {!bounty.done && <div style={{ fontSize: 11, color: '#C9BB94' }}>ふつうより手ごわい。倒すと 石 +25 と素材 3つ。あしたは 別の子が 別の場所に出る</div>}
                        </div>
                    </div>
                )}
                {next && <div data-next style={{ padding: '7px 10px', marginBottom: 8, borderRadius: 12, background: 'rgba(246,200,95,.12)', border: '1px solid rgba(246,200,95,.45)', fontSize: 12.5, fontWeight: 800 }}><span style={{ color: GOLD }}>つぎの おすすめ</span> ・ {next.t}{next.hint && <span style={{ color: '#E8D9A8', fontWeight: 700 }}> ── {next.hint}</span>}</div>}
                <div style={{ fontSize: 12, color: '#C9BB94', marginBottom: 8 }}>マスを開けるたび 石 +10。たて・よこ・ななめが そろうと 石 +50({lines}/12 列)。半分で +100、ぜんぶで +300</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 5 }}>
                    {cells.map((c, i) => (
                        <button key={c.id} data-cell={c.id} data-cell-ok={c.ok ? 1 : 0} onClick={() => setSel(c)} style={{ aspectRatio: '1', borderRadius: 10, border: `1.5px solid ${sel?.id === c.id ? '#fff' : c.ok ? GOLD : 'rgba(255,246,200,.2)'}`, background: c.ok ? 'linear-gradient(135deg, #FFE9A0, #C8962E)' : 'rgba(255,255,255,.04)', color: c.ok ? '#2A1F08' : '#8E8363', fontSize: 10.5, fontWeight: 800, lineHeight: 1.25, padding: 3, cursor: 'pointer', fontFamily: 'inherit', overflow: 'hidden', animation: c.ok ? `q-in .3s ${i * 12}ms both` : 'none' }}>{c.t}</button>
                    ))}
                </div>
                <div data-cell-info style={{ minHeight: 40, margin: '8px 0 12px', padding: '8px 12px', borderRadius: 12, background: 'rgba(255,255,255,.05)', fontSize: 13, fontWeight: 800 }}>{sel ? <>{sel.t}{sel.hint && !sel.ok && <span style={{ color: '#E8D9A8', fontWeight: 700 }}> ── {sel.hint}</span>}{sel.now && <span style={{ color: GOLD }}> ・ いま {sel.now}</span>}<span style={{ color: sel.ok ? '#86EFAC' : '#C9BB94' }}> ・ {sel.ok ? '開いた' : 'まだ'}</span></> : <span style={{ color: '#C9BB94' }}>マスを押すと、中身が見える</span>}</div>

                <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: 2, color: GOLD, margin: '4px 0 6px' }}>釣った魚 {FISH.filter(f => bag.fish[f.id]).length}/{FISH.length}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                    {FISH.map(f => { const g = bag.fish[f.id]; return (
                        <div key={f.id} data-dex-fish={f.id} style={{ padding: '6px 4px', borderRadius: 12, border: `1px solid ${g ? 'rgba(246,200,95,.5)' : 'rgba(255,246,200,.14)'}`, background: 'rgba(255,255,255,.04)', textAlign: 'center' }}>
                            <Img src={fishImg(f.id)} size={54} style={{ margin: '0 auto', filter: g ? 'none' : 'brightness(0) opacity(.45)' }} />
                            <div style={{ fontSize: 12, fontWeight: 900 }}>{g ? f.name : '？？？'}</div>
                            <div style={{ fontSize: 10.5, color: '#C9BB94' }}>{g ? `${g.max} cm ・ ${g.n}匹` : `${SPOT_NAME[f.spot]}`}</div>
                        </div>
                    ); })}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: 2, color: GOLD, margin: '14px 0 6px' }}>もちもの</div>
                <div data-bag style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <Chip id="bait" n={bag.bait} have={bag.bait} own />
                    {bag.rod > 0 && <span style={{ fontSize: 12, fontWeight: 800, padding: '3px 9px', borderRadius: 99, border: '1px solid rgba(246,200,95,.5)' }}>{bag.rod >= 2 ? '大物ざお' : '釣りざお'}</span>}
                    {bag.pick > 0 && <span style={{ fontSize: 12, fontWeight: 800, padding: '3px 9px', borderRadius: 99, border: '1px solid rgba(246,200,95,.5)' }}>つるはし</span>}
                    {Object.entries(bag.items).filter(([, n]) => n > 0).map(([k, n]) => <Chip key={k} id={k} n={n} have={n} own />)}
                    {!bag.rod && !bag.pick && !Object.values(bag.items).some(n => n > 0) && <span style={{ fontSize: 12, color: '#C9BB94' }}>まだ何も無い。森の奥に、道具をくれる人がいる</span>}
                </div>
            </div>
        </Layer>
    );
}
