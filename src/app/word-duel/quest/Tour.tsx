'use client';

/**
 * 旅立ちの祝福: 物語の前に、いちばん派手な遊びを先に全部さわらせる(2026-12-10 本人「最初から盛沢山で全部経験させてからストーリー」「全部音もつけて」)
 *   1. 名呼びの儀(叡智の祭壇 v2) … 石100を一度だけ贈って10連(2026-12-11 本人「最新のいいやつにして」。前は卵の台 GachaMachine)
 *   2. 言の葉スロット(大きい札の台) … 単語を見て、知ってたら回す
 *   3. はじく … 相棒3体をはじいて、時計塔の伝説級に当てる(Flick.tsx、モンスト風の元の案)
 * 次へ・とばすは、いつも画面の上に出す(下に置くと見えない端末がある)。
 * どの段も、入った時に「これは何 / 旅でどう効く / いまやること」の札を1枚出す(2026-12-11 本人「導線と説明がだめだめ」)。
 * 最後は結果のよしあしでなく、手に入れたものとこの先を見せる(本人「おしいからはじまる物語なんてない」)
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import Altar from '@/components/gacha/v2/Altar';
import { journey } from '@/components/gacha/v2/story';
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

// 上の帯は TourBar.tsx へ移した(旅の画面が、帯のためにこの重い部品ごと読みこまないように)。前の名前でも使えるよう、そのまま出す
import { Bar } from './TourBar';
export { Bar };

/** 段の入口に出す説明の札: これは何 / 旅でどう効く / いまやること */
type Guide = { no: number; name: string; catch: string; what: string; why: string; todo: string; go: string; pic: string };
const GUIDES: Record<'gacha' | 'slot' | 'pool', Guide> = {
    gacha: { no: 1, name: '紙の祠', catch: 'まずは 紙を10枚 開く', pic: '/gacha/altar.webp',
        what: 'ことだまで 白い紙を開く場所。開くと モンスターが1体 図鑑にのる',
        why: 'ことだまは 英語に正解すると出る。図鑑にのった子には 旅で会える。つかまえると 仲間になる',
        todo: 'ことだまを 100こ おくった。下の「10枚」を押して 紙を開く', go: '紙の祠へ' },
    slot: { no: 2, name: '言の葉スロット', catch: '単語を見て、まわす', pic: '/slot/sym/7g.webp',
        what: '大きい札に TOEIC の英単語が出る。知ってたら大きいボタンで回す。知らなかったら左の「まだ」',
        why: '野原では毎日の「単語帳」になる。知らなかった単語は復習に回り、そろえばその土地のモンスターが仲間になる',
        todo: '5回くらい回したら、上の「次へ」で進む', go: 'スロットへ' },
    pool: { no: 3, name: 'はじく', catch: '相棒で、伝説を撃ち抜く', pic: '/duel/flick/gem.webp',
        what: '相棒3体を引っぱって離すと、はじかれて飛ぶ。敵や光る玉に当てるほど上の目盛りがたまる',
        why: '野原の単語帳で大当たりすると、この遊びが始まる。うまく当てるほど ことだまが多く出る',
        todo: '3回撃てる。相棒を後ろへ引いて、敵に向けて離す', go: 'はじめる' },
};
function StepGuide({ g, onGo, onSkip }: { g: Guide; onGo: () => void; onSkip: () => void }) {
    const row = (k: string, t: string, c: string) => (
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', textAlign: 'left', padding: '10px 12px', borderRadius: 12, background: 'rgba(0,0,0,.45)', border: '1px solid rgba(246,200,95,.22)' }}>
            <span style={{ flex: 'none', minWidth: 62, fontSize: 10.5, fontWeight: 900, letterSpacing: 1, color: c, paddingTop: 2 }}>{k}</span>
            <span style={{ fontSize: 13.5, lineHeight: 1.6, color: '#FFF6C8', fontWeight: 700 }}>{t}</span>
        </div>
    );
    return (
        <div data-tour-guide={g.no} style={{ position: 'absolute', inset: 0, zIndex: 900, background: 'radial-gradient(120% 70% at 50% 0%, rgba(120,70,220,.35), rgba(7,5,12,.97) 60%), #07050C', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'calc(env(safe-area-inset-top) + 18px) 18px 20px', color: '#FFF6C8', textAlign: 'center', overflowY: 'auto', animation: 'tg-in .35s ease-out both' }}>
            <div style={{ display: 'flex', gap: 6 }}>{[1, 2, 3].map(i => <span key={i} style={{ width: i === g.no ? 26 : 8, height: 8, borderRadius: 99, background: i <= g.no ? GOLD : 'rgba(255,255,255,.2)', transition: 'width .3s' }} />)}</div>
            <div style={{ fontSize: 11, letterSpacing: 4, color: GOLD, fontWeight: 900, marginTop: 10 }}>旅のまえに {g.no} / 3</div>
            <img src={g.pic} alt="" style={{ width: 120, height: 120, objectFit: 'contain', margin: '8px 0 0', filter: `drop-shadow(0 0 24px ${GOLD})`, animation: 'tg-float 2.6s ease-in-out infinite' }} />
            <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 34, letterSpacing: 4, marginTop: 4, textShadow: `0 0 22px ${GOLD}` }}>{g.name}</div>
            <div style={{ fontSize: 15, fontWeight: 900, color: GOLD, marginTop: 4 }}>{g.catch}</div>
            <div style={{ width: '100%', maxWidth: 380, display: 'grid', gap: 8, marginTop: 16 }}>
                {row('これは', g.what, '#C4B5FD')}
                {row('旅で効く', g.why, '#86EFAC')}
                {row('いまやる', g.todo, GOLD)}
            </div>
            <button data-tour-go onClick={onGo} style={{ position: 'sticky', bottom: 0, zIndex: 2, marginTop: 18, width: '100%', maxWidth: 340, minHeight: 58, flex: 'none', borderRadius: 16, border: '2px solid #FFF6C8', background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, color: '#2A1A02', fontWeight: 900, fontSize: 20, letterSpacing: 4, cursor: 'pointer', boxShadow: '0 0 30px rgba(246,200,95,.6)' }}>{g.go}</button>
            <button data-tour-skip onClick={onSkip} style={{ marginTop: 10, minHeight: 40, flex: 'none', padding: '0 18px', borderRadius: 12, border: '1px solid rgba(255,246,200,.3)', background: 'transparent', color: '#A8A29E', fontWeight: 800, fontSize: 12.5, cursor: 'pointer' }}>ぜんぶとばして相棒えらびへ</button>
            <style>{'@keyframes tg-in { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } } @keyframes tg-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }'}</style>
        </div>
    );
}

export default function Tour({ mute, track, onDone, onStep }: { mute: boolean; track: (step: string) => void; onDone: () => void; onStep?: (s: string) => void }) {
    // はじく場面の絵(相手・相棒3体・弾く道具・背景)を、祭壇で遊んでいるあいだに読んでおく。
    // 2026-12-10 本人の画面: はじく場面に入った時点で相棒の絵が届いておらず、玉が色だけで出ていた。祭壇の絵を先に取らせるため、少し待ってから
    useEffect(() => {
        const t = window.setTimeout(() => {
            const srcs = ['m036', 'm003', 'm006', 'm009'].map(id => { const m = D.mons.find(x => x.id === id); return m ? img(m) : ''; })
                .concat(['gem', 'shield', 'orb', 'portal', 'ice', 'weak', 'ring', 'circle'].map(n => `/duel/flick/${n}.webp`), ['/quest/bg700.webp', '/quest/bg900.webp']);
            srcs.filter(Boolean).forEach(src => { const im = new Image(); im.src = src; });
        }, 2500);
        return () => window.clearTimeout(t);
    }, []);
    const [step, setStep] = useState<Step>('gacha');
    /** いま説明の札を出している段 */
    const [guide, setGuide] = useState<null | 'gacha' | 'slot' | 'pool'>('gacha');
    const [g, setG] = useState<GSave | null>(null);
    const g0 = useRef<GSave | null>(null);
    const [ten, setTen] = useState(false);
    const [res, setRes] = useState<CapRes | null>(null);
    // スロットで見た単語・知ってた数・出たコイン(最後の画面で見せる)
    const [words, setWords] = useState({ seen: 0, known: 0, coin: 0 });
    // 石100は一度だけ
    useEffect(() => {
        let given = false;
        try { given = localStorage.getItem(TOUR_KEY) === '1'; localStorage.setItem(TOUR_KEY, '1'); } catch { /* 書けなくても進む */ }
        if (!given) earnStones(100);
        const now = readGacha();
        // 途中で閉じて戻った人: 石はもう使ってある。「10連を引こう」で止めず、引いた後の画面から(次はスロット)
        if (given && now.stones < 100) { setTen(true); setGuide(null); }
        if (!g0.current) g0.current = now;
        setG(now);
        setSound(!mute);
    }, [mute]);
    /** 祭壇で出会った子(引く前より数が増えた子) */
    const met = useMemo(() => {
        if (!g || !g0.current) return [] as DM[];
        const was = g0.current.got;
        const now = Object.keys(g.got).filter(id => (g.got[id] || 0) > (was[id] || 0));
        // 途中で閉じて戻った人は、引く前を覚えていない。図鑑に入った最後の10体を出す
        const ids = now.length ? now : g.dex.slice(-10);
        return ids.map(id => D.mons.find(m => m.id === id)).filter((m): m is DM => !!m);
    }, [g]);

    // 効果音(はじく)。旅の消音に合わせる
    const bufs = useRef<Record<string, HTMLAudioElement[]>>({});
    const sfx = useCallback((n: string) => {
        if (mute) return;
        try { const pool = (bufs.current[n] ||= []); let a = pool.find(x => x.paused || x.ended); if (!a) { if (pool.length >= 4) return; a = new Audio(`/duel/sfx/${n}.mp3`); a.volume = n === 'click' ? .35 : .6; pool.push(a); } a.currentTime = 0; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ }
    }, [mute]);

    const go = (s: Step) => {
        track(`q_tour_${s}`); window.scrollTo(0, 0); setStep(s); onStep?.(s);
        if (s === 'slot') setGuide('slot');
        if (s === 'pool-how') { setGuide('pool'); }
        if (s === 'end') { sfx('win'); window.setTimeout(() => onStep?.('end-loop'), 7000); }
    };
    const skip = () => { track('q_tour_skip'); onDone(); };
    const N = D.mons.length;

    return (
        <div data-tour data-step={step} style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#07050C', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: 460, height: '100%', position: 'relative', overflow: 'hidden' }}>
                {step === 'gacha' && g && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
                        <Bar flow title={ten ? `${met.length || 10}体が 図鑑にのった` : '1 / 3 紙の祠'} sub={ten ? '図鑑にのった子には 旅で会える' : 'ことだま 100こで「10枚」を押そう'}
                            next={ten ? '次: スロット' : undefined} onNext={() => go('slot')} onSkip={skip} />
                        <div data-own-sfx style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                            <Altar mons={GMONS} save={g} onSave={s => { writeGacha(s); setG(s); }} height="max(100%, clamp(490px, calc(490px + (360px - 100vw) * 1.25), 540px))" /* 低い画面では 祠を 490px ぶん組んで 中を送る。幅 360 未満は 字が1行多く折れるので その分 高くする */ glowTen={!ten} story={journey(null)}
                                note={() => 'この子には 旅で会える'}
                                onPull={k => track(`q_tour_${k}`)} onClosed={k => { if (k === 'ten') setTen(true); }} />
                        </div>
                    </div>
                )}
                {/* 台は絵と字が重く、本番では開くまで10秒ほど黒い。祭壇の間に裏で組み立てておく */}
                {(step === 'gacha' || step === 'slot') && <DeluxeSlot app="quest-tour" band={500} mute={mute} hidden={step !== 'slot'} onLoud={l => onStep?.(l ? 'slot-loud' : 'slot')}
                    onCard={(_, k) => setWords(w => ({ ...w, seen: w.seen + 1, known: w.known + (k ? 1 : 0) }))} onPay={n => setWords(w => ({ ...w, coin: w.coin + n }))}
                    bar={<Bar title="2 / 3 言の葉スロット" sub={words.seen ? `${words.seen}語 見た。知ってたら回す、知らなければ まだ` : '知ってたら下の大きいボタン、知らなければ左の まだ'} next={words.seen >= 3 ? '次: はじく' : undefined} onNext={() => go('pool-how')} onSkip={skip} />} />}
                {step === 'pool-how' && <div style={{ position: 'absolute', inset: 0, background: '#07050C' }} />}
                {step === 'pool' && <div data-own-sfx><TourFlick sfx={sfx} onDone={r => { track('q_tour_flick_done'); setRes(r); go('end'); }} /></div>}
                {step === 'end' && <TourEnd met={met} words={words} res={res} total={N} onGo={() => { track('q_tour_done'); onDone(); }} />}
                {guide && <StepGuide g={GUIDES[guide]} onSkip={skip} onGo={() => { track(`q_tour_guide_${guide}`); if (guide === 'pool') go('pool'); setGuide(null); }} />}
            </div>
        </div>
    );
}

/** 旅立ちの祝福のしめ: 手に入れたものを並べ、この先で手に入るものを見せる。結果のよしあしは言わない */
function TourEnd({ met, words, res, total, onGo }: { met: DM[]; words: { seen: number; known: number; coin: number }; res: CapRes | null; total: number; onGo: () => void }) {
    const got = [
        { n: met.length, u: '体', t: '図鑑にのった' },
        { n: words.seen, u: '語', t: 'スロットで見た単語' },
        { n: res?.maxCombo || 0, u: 'HIT', t: 'はじいた最大コンボ' },
    ];
    const next = [
        ['相棒が育つ', '単語を当てるたびに経験。Lv が上がると姿が変わる'],
        ['5つの土地とジム', 'TOEIC 500 から 900 まで。ジムを破るとバッジ'],
        [`図鑑 ${total} 体`, '紙を開くと 図鑑にのる。旅で会って つかまえる'],
        ['990語が残る', '知らなかった単語は単語帳で何度でも'],
    ];
    const show = met.slice(0, 10);
    return (
        <div data-tour-end style={{ position: 'absolute', inset: 0, overflowY: 'auto', color: '#FFF6C8', textAlign: 'center', background: '#07050C' }}>
            <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,5,12,.15), rgba(7,5,12,.55) 38%, rgba(7,5,12,.96) 70%), center top / cover url(/quest/bg900.webp)' }} />
            <div aria-hidden className="te-rays" />
            <div style={{ position: 'relative', minHeight: '100%', boxSizing: 'border-box', padding: 'calc(env(safe-area-inset-top) + 26px) 18px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: 11, letterSpacing: 5, color: GOLD, fontWeight: 900, animation: 'te-in .5s both' }}>3つとも クリア</div>
                <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 34, letterSpacing: 4, lineHeight: 1.25, marginTop: 6, textShadow: `0 0 24px ${GOLD}, 0 3px 0 #000`, animation: 'te-pop .7s cubic-bezier(.2,1.5,.4,1) .15s both' }}>旅の準備が<br />ととのった</div>
                {show.length > 0 && (
                    <div data-tour-met style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2, marginTop: 14, maxWidth: 360 }}>
                        {show.map((m, i) => <img key={m.id} src={img(m)} alt={m.name} style={{ width: 62, height: 62, objectFit: 'contain', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,.8))', animation: `te-mon .5s cubic-bezier(.2,1.6,.4,1) ${.5 + i * .08}s both, tg-float ${2.2 + (i % 3) * .3}s ${1.4 + i * .1}s ease-in-out infinite` }} />)}
                    </div>
                )}
                <div data-tour-score style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, width: '100%', maxWidth: 380, marginTop: 14 }}>
                    {got.map((x, i) => (
                        <div key={x.t} style={{ padding: '10px 4px', borderRadius: 14, background: 'rgba(0,0,0,.6)', border: `1px solid ${GOLD}66`, animation: `te-in .4s ${1 + i * .15}s both` }}>
                            <div style={{ fontFamily: '"Arial Black", Arial, sans-serif', fontSize: 26, fontWeight: 900, color: '#fff', textShadow: `0 0 10px ${GOLD}` }}>{x.n}<span style={{ fontSize: 12, color: GOLD, marginLeft: 2 }}>{x.u}</span></div>
                            <div style={{ fontSize: 10.5, fontWeight: 800, color: '#E8D9A8', marginTop: 2 }}>{x.t}</div>
                        </div>
                    ))}
                </div>
                <div style={{ width: '100%', maxWidth: 380, marginTop: 18, textAlign: 'left', animation: 'te-in .5s 1.5s both' }}>
                    <div style={{ fontSize: 11, letterSpacing: 4, color: GOLD, fontWeight: 900, textAlign: 'center', marginBottom: 8 }}>この先で手に入るもの</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        {next.map(([t, s]) => (
                            <div key={t} style={{ padding: '10px 11px', borderRadius: 12, background: 'rgba(16,185,129,.12)', border: '1px solid rgba(134,239,172,.35)' }}>
                                <div style={{ fontSize: 14, fontWeight: 900, color: '#fff' }}>{t}</div>
                                <div style={{ fontSize: 11.5, lineHeight: 1.5, color: '#D6D3D1', marginTop: 2 }}>{s}</div>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#E8D9A8', marginTop: 18, animation: 'te-in .5s 1.8s both' }}>次は、いっしょに旅をする相棒を1体えらぶ</div>
                <button data-tour-story onClick={onGo} style={{ marginTop: 10, width: '100%', maxWidth: 340, minHeight: 60, borderRadius: 16, border: '2px solid #FFF6C8', background: `linear-gradient(180deg, #FFE9A8, ${GOLD})`, color: '#2A1A02', fontWeight: 900, fontSize: 20, letterSpacing: 3, cursor: 'pointer', boxShadow: '0 0 30px rgba(246,200,95,.6)', animation: 'te-in .5s 2s both, q-glow 1.6s 2.5s ease-in-out infinite' }}>相棒をえらびに行く</button>
            </div>
            <style>{`
                @keyframes te-in { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
                @keyframes te-pop { 0% { opacity: 0; transform: scale(1.6); filter: blur(6px) } 100% { opacity: 1; transform: none; filter: none } }
                @keyframes te-mon { 0% { opacity: 0; transform: translateY(30px) scale(.3) } 100% { opacity: 1; transform: none } }
                @keyframes tg-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
                @keyframes te-spin { to { transform: translate(-50%, -50%) rotate(360deg) } }
                .te-rays { position: absolute; left: 50%; top: 26%; width: 900px; height: 900px; transform: translate(-50%, -50%); background: repeating-conic-gradient(rgba(255,233,168,.16) 0 8deg, transparent 8deg 20deg); mask-image: radial-gradient(circle, #000 10%, transparent 60%); -webkit-mask-image: radial-gradient(circle, #000 10%, transparent 60%); animation: te-spin 40s linear infinite; pointer-events: none; }
            `}</style>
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
    return <Flick mode="bonus" land={700} foe={cast.foe} team={cast.team} kind="wild" bonus={0} sure={false} fresh strip={cast.strip} bg="/quest/bg700.webp" prize="大当たり" sfx={sfx} onDone={onDone} />;
}
