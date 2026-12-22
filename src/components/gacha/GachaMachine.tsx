'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * ガチャの台(画面)。頭脳は lib/gacha、ここは見せるだけ。保存は呼ぶ側(onSave)が持つ
 *
 *   ふだん: 台の上で卵が浮いている。石の数・印(天井)・図鑑の数。1回 / 10連 のボタン
 *   引く:   単発は Reveal、10連は TenReveal。天井の印がたまったら好きな子と交換(Reveal)
 *   背後の群れ: crowd(fx) を渡すと、台の後ろと演出の中に出す。群れは図鑑に入った瞬間に1体増える
 */
import { BACK } from '@/app/word-duel/backBtn';
import { useEffect, useMemo, useState } from 'react';
import { CEILING, COST, RARITY_COLOR, draw, exchange, type Force, type Mon, type Pull, type Save } from '../../lib/gacha';
import { CREAM, GACHA_CSS, GLOW, GOLD, NIGHT, serif } from './css';
import { ART, Altar, Egg, Sky, Stars, preloadArt } from './parts';
import Reveal, { type Fx } from './Reveal';
import TenReveal from './TenReveal';
import { sfx, wake } from './sound';
import { WORDS } from './words';

type Show = { kind: 'one' | 'ten' | 'swap'; pulls: Pull[]; dex: number } | null;

export default function GachaMachine({ mons, save, onSave, force, onForceUsed, crowd, height = 720, back, onPull, also = [], note, guide, onClosed, glowTen, sound }: {
    mons: Mon[]; save: Save; onSave: (s: Save) => void;
    /** 試し引きの台から、次の1回の演出を指定する */
    force?: Force | null; onForceUsed?: () => void;
    /** 背後の群れ。fx = いまの演出の空気、seen = 群れに出してよい図鑑の数 */
    crowd?: (fx: Fx, seen: number) => React.ReactNode;
    height?: number | string;
    /** 左上の戻る(本番のページだけ) */
    back?: { label: string; href?: string; on?: () => void };
    /** 音の切りかえ(曲と効果音)。渡すと右上に「音」の札が出る */
    sound?: { on: boolean; toggle: () => void };
    /** 台の上に出す案内(旅立ちの祝福など) */
    guide?: React.ReactNode;
    /** 演出を閉じたとき(何を引いたあとか) */
    onClosed?: (kind: 'one' | 'ten' | 'swap') => void;
    /** 10連のボタンを光らせる */
    glowTen?: boolean;
    /** 引いたことを呼ぶ側へ(足あと) */
    onPull?: (kind: 'one' | 'ten' | 'swap') => void;
    /** ほかで仲間にした子(旅の仲間)。図鑑の数と図鑑の画面に入れる */
    /** 結果の下に出す一言(旅で何が起きるか) */
    note?: (p: Pull) => string | null;
    also?: string[];
}) {
    const [show, setShow] = useState<Show>(null);
    const [fx, setFx] = useState<Fx>({ mood: 'idle', heat: 0 });
    const [seen, setSeen] = useState(save.dex.length);
    const [pick, setPick] = useState<string | null>(null);
    const [swapOpen, setSwapOpen] = useState(false);
    const [dexOpen, setDexOpen] = useState(false);
    const [msg, setMsg] = useState('');
    useEffect(() => { preloadArt(); }, []);
    // 保存を外から差しかえたとき(初期化・読み込み)は群れも合わせる
    useEffect(() => { if (!show) setSeen(save.dex.length); }, [save.dex.length, show]);

    const go = (count: 1 | 10) => {
        wake(); sfx.tap();
        const r = draw(save, mons, count, { force: force ?? undefined, known: also });
        if (!r.ok) { setMsg(WORDS.noStone); window.setTimeout(() => setMsg(''), 1600); return; }
        if (force) onForceUsed?.();
        onSave(r.save); onPull?.(count === 1 ? 'one' : 'ten');
        setShow({ kind: count === 1 ? 'one' : 'ten', pulls: r.pulls, dex: new Set([...r.save.dex, ...also]).size });
    };
    const swap = () => {
        if (!pick) return;
        wake(); sfx.tap();
        const r = exchange(save, mons, pick, also);
        if (!r.ok) return;
        onSave(r.save); onPull?.('swap'); setSwapOpen(false); setPick(null);
        setShow({ kind: 'swap', pulls: [r.pull], dex: new Set([...r.save.dex, ...also]).size });
    };
    const done = () => { if (show) onClosed?.(show.kind); setShow(null); setFx({ mood: 'idle', heat: 0 }); setSeen(save.dex.length); };
    const onFx = (f: Fx) => { setFx(f); if (f.joined) setSeen(save.dex.length); };
    const backdrop = crowd ? crowd(fx, seen) : null;

    const marks = Math.min(save.marks, CEILING);
    const full = save.marks >= CEILING;
    const owned = new Set([...save.dex, ...also]).size;
    const byNo = useMemo(() => [...mons].sort((a, b) => a.no - b.no), [mons]);

    return (
        <div data-gacha className="gc-root" style={{ height, background: NIGHT, color: CREAM, borderRadius: 'inherit' }}>
            <style>{GACHA_CSS}</style>
            {/* 空(夜の祭壇) */}
            <Sky dark={.35} />
            {backdrop && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, height: '42%', zIndex: 0 }}>{backdrop}</div>}

            <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', padding: '14px 16px 16px' }}>
                {/* 上: 名前と数 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    {back && (back.on ? <button data-back className="gc-btn" onClick={() => { sfx.tap(); back.on?.(); }} style={{ ...BACK, minWidth: 0, padding: '0 13px' }}>← {back.label}</button> : <a data-back href={back.href} onClick={() => sfx.tap()} style={{ ...BACK, minWidth: 0, padding: '0 13px' }}>← {back.label}</a>)}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 9.5, fontWeight: 900, letterSpacing: sound ? 2 : 4, color: GOLD, whiteSpace: 'nowrap' }}>{WORDS.sub}</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: sound ? 17 : 19, letterSpacing: sound ? 1 : 2, lineHeight: 1.15, whiteSpace: 'nowrap', background: `linear-gradient(180deg, #FFF6C8, ${GOLD} 60%, #B8941E)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{WORDS.title}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        <button data-dexbtn className="gc-btn" onClick={() => { sfx.tap(); setDexOpen(true); }} style={chip}>{WORDS.dex} <b style={{ color: CREAM }}>{owned}</b><span style={{ opacity: .5 }}>/{mons.length}</span></button>
                        <div data-stones style={{ ...chip, gap: 6 }}><StoneIcon /> <b style={{ color: CREAM, fontVariantNumeric: 'tabular-nums' }}>{save.stones.toLocaleString()}</b></div>
                        {sound && <button data-sound className="gc-btn" aria-label={sound.on ? WORDS.mute : WORDS.unmute} onClick={() => { sound.toggle(); }} style={{ ...chip, flex: 'none', padding: '0 9px', color: sound.on ? GOLD : 'rgba(255,246,200,.45)', textDecoration: sound.on ? 'none' : 'line-through' }}>{WORDS.sound}</button>}
                    </div>
                </div>

                {/* 台と卵 */}
                <div style={{ flex: 1, position: 'relative', minHeight: 240 }}>
                    <div style={{ position: 'absolute', left: '50%', top: '58%', transform: 'translate(-50%, -44px)' }}><Altar w={290} glow="rgba(246,200,95,.45)" /></div>
                    <div style={{ position: 'absolute', left: '50%', top: '58%', width: 140, height: 260, transform: 'translate(-50%,-100%)', background: 'linear-gradient(0deg, rgba(246,200,95,.35), transparent)', filter: 'blur(10px)' }} />
                    <div style={{ position: 'absolute', left: '50%', top: '58%', transform: 'translate(-50%,-96%)' }}>
                        <div style={{ animation: 'gc-float 2.6s ease-in-out infinite' }}><Egg tier={1} size={128} /></div>
                    </div>
                    {guide && <div data-guide style={{ position: 'absolute', left: 0, right: 0, top: 6, zIndex: 2, display: 'flex', justifyContent: 'center' }}>{guide}</div>}
                    {msg && <div style={{ position: 'absolute', left: 0, right: 0, top: '8%', textAlign: 'center', fontWeight: 900, color: '#FCA5A5', animation: 'gc-rise .3s ease-out both' }}>{msg}</div>}
                </div>

                {/* 天井 */}
                <div data-ceiling style={{ position: 'relative', padding: '9px 12px', borderRadius: 14, background: 'rgba(20,14,30,.78)', border: `1px solid ${full ? GOLD : 'rgba(246,200,95,.3)'}`, boxShadow: full ? '0 0 20px rgba(246,200,95,.5)' : undefined, marginBottom: 10, backdropFilter: 'blur(2px)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12, fontWeight: 800 }}>
                        <span style={{ color: GOLD }}>{WORDS.mark} <b style={{ color: CREAM, fontVariantNumeric: 'tabular-nums' }}>{save.marks}</b><span style={{ opacity: .55 }}> / {CEILING}</span></span>
                        {full
                            ? <button data-swap className="gc-btn" onClick={() => { sfx.tap(); setSwapOpen(true); }} style={{ padding: '5px 12px', borderRadius: 99, fontWeight: 900, fontSize: 12, color: '#2A1A02', background: `linear-gradient(180deg, #FFF3B0, ${GOLD})`, animation: 'gc-blink 1.2s ease-in-out infinite' }}>{WORDS.exchange}</button>
                            : <span style={{ color: 'rgba(255,246,200,.6)' }}>{WORDS.toCeiling} {CEILING - save.marks}</span>}
                    </div>
                    <div style={{ height: 6, borderRadius: 9, background: 'rgba(255,255,255,.1)', marginTop: 6, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(marks / CEILING) * 100}%`, background: `linear-gradient(90deg, #B8941E, ${GOLD}, #FFF6C8)`, transition: 'width .4s' }} />
                    </div>
                </div>

                {/* ボタン */}
                <div style={{ display: 'flex', gap: 10 }}>
                    <button data-one className="gc-btn" onClick={() => go(1)} disabled={save.stones < COST.one} style={pull(false)}>
                        <span style={{ fontSize: 19, letterSpacing: 4 }}>{WORDS.one}</span>
                        <span style={cost}><StoneIcon s={11} /> {COST.one}</span>
                    </button>
                    <button data-ten-btn className="gc-btn" onClick={() => go(10)} disabled={save.stones < COST.ten} style={{ ...pull(true), ...(glowTen ? { animation: 'gc-blink 1.1s ease-in-out infinite', boxShadow: '0 0 26px rgba(246,200,95,.9)' } : {}) }}>
                        <span style={{ fontSize: 19, letterSpacing: 4 }}>{WORDS.ten}</span>
                        <span style={{ ...cost, color: '#5A3A02' }}><StoneIcon s={11} /> {COST.ten}</span>
                        <span style={{ fontSize: 10, fontWeight: 900, color: '#7A1010', marginTop: 1 }}>{WORDS.tenNote}</span>
                    </button>
                </div>
                <div style={{ textAlign: 'center', fontSize: 10, color: 'rgba(255,246,200,.45)', marginTop: 8 }}>{WORDS.stoneNote}</div>
            </div>

            {/* 交換の子を選ぶ */}
            {swapOpen && (
                <Sheet title={WORDS.exchangeTitle} onClose={() => { setSwapOpen(false); setPick(null); }}>
                    <Grid mons={byNo} save={save} pick={pick} onPick={id => { sfx.tap(); setPick(id); }} reveal />
                    <div style={{ position: 'sticky', bottom: 0, padding: '10px 0 4px', background: 'linear-gradient(0deg, #0B0A12 70%, transparent)', display: 'flex', gap: 10 }}>
                        <button className="gc-btn" onClick={() => { sfx.tap(); setSwapOpen(false); setPick(null); }} style={{ ...pull(false), flex: '0 0 30%', padding: '12px 0' }}>{WORDS.cancel}</button>
                        <button data-swap-go className="gc-btn" disabled={!pick} onClick={swap} style={{ ...pull(true), padding: '12px 0' }}>{pick ? `${mons.find(m => m.id === pick)?.name} ・ ` : ''}{WORDS.exchangeGo}</button>
                    </div>
                </Sheet>
            )}
            {/* 図鑑 */}
            {dexOpen && (
                <Sheet title={`${WORDS.dex} ${owned} / ${mons.length}`} onClose={() => setDexOpen(false)}>
                    <Grid mons={byNo} save={save} also={also} />
                </Sheet>
            )}

            {show?.kind === 'ten' && (
                <TenReveal pulls={show.pulls} dexCount={show.dex} total={mons.length} onFx={onFx} onDone={done} backdrop={backdrop} note={note}
                    canAgain={save.stones >= COST.ten} onAgain={() => { setShow(null); window.setTimeout(() => go(10), 30); }} />
            )}
            {(show?.kind === 'one' || show?.kind === 'swap') && (
                <Reveal key={show.pulls[0].mon.id + save.pulls + save.marks} pull={show.pulls[0]} dexCount={show.dex} total={mons.length} onFx={onFx} onDone={done} backdrop={backdrop} note={note} />
            )}
        </div>
    );
}

function StoneIcon({ s = 13 }: { s?: number }) {
    return <img src={ART.stone} alt="" draggable={false} style={{ display: 'inline-block', width: s * 1.45, height: s * 1.45, objectFit: 'contain', flex: 'none', filter: 'drop-shadow(0 0 4px rgba(125,211,252,.8))' }} />;
}
function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 650, background: 'rgba(5,4,8,.97)', overflowY: 'auto' }}>
            <div onClick={e => e.stopPropagation()} style={{ maxWidth: 460, margin: '0 auto', padding: '16px 14px 10px', minHeight: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 18, letterSpacing: 3, color: CREAM }}>{title}</div>
                    <button className="gc-btn" onClick={() => { sfx.tap(); onClose(); }} style={BACK}>{WORDS.close}</button>
                </div>
                {children}
            </div>
        </div>
    );
}
function Grid({ mons, save, pick, onPick, reveal, also = [] }: { mons: Mon[]; save: Save; pick?: string | null; onPick?: (id: string) => void; reveal?: boolean; also?: string[] }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
            {mons.map(m => {
                const n = save.got[m.id] ?? (also.includes(m.id) ? 1 : 0), on = pick === m.id;
                return (
                    <div key={m.id} data-mon={m.id} onClick={onPick ? () => onPick(m.id) : undefined} style={{ aspectRatio: '1 / 1.18', borderRadius: 9, position: 'relative', overflow: 'hidden', cursor: onPick ? 'pointer' : 'default', background: n ? 'rgba(255,246,200,.08)' : 'rgba(255,255,255,.03)', border: `${on ? 2 : 1}px solid ${on ? '#fff' : n || reveal ? RARITY_COLOR[m.rarity] : 'rgba(255,255,255,.08)'}`, boxShadow: on ? `0 0 16px ${GLOW[5]}` : undefined }}>
                        <img src={m.img} alt="" loading="lazy" style={{ position: 'absolute', left: '8%', top: '4%', width: '84%', height: '70%', objectFit: 'contain', filter: n || reveal ? undefined : 'brightness(0) opacity(.35)' }} />
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 2, textAlign: 'center' }}>
                            {n ? <Stars n={Math.min(5, n)} size={7} /> : <div style={{ fontSize: 8.5, fontWeight: 800, color: reveal ? RARITY_COLOR[m.rarity] : 'rgba(255,255,255,.3)' }}>{reveal ? WORDS.rarity[m.rarity] : String(m.no).padStart(3, '0')}</div>}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

const chip: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 3, padding: '5px 10px', borderRadius: 99, fontSize: 12, fontWeight: 800, color: GOLD, background: 'rgba(20,14,30,.8)', border: '1px solid rgba(246,200,95,.35)', whiteSpace: 'nowrap' };
const cost: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 900, color: 'rgba(255,246,200,.75)' };
const pull = (main: boolean): React.CSSProperties => ({
    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, padding: '10px 8px', minHeight: 70, borderRadius: 16, fontWeight: 900,
    color: main ? '#2A1A02' : CREAM, fontFamily: serif,
    background: main ? `linear-gradient(180deg, #FFF3B0, ${GOLD} 55%, #B8941E)` : 'linear-gradient(180deg, #2A2440, #15111F)',
    border: main ? '1px solid #FFF6C8' : '1px solid rgba(246,200,95,.45)',
    boxShadow: main ? '0 5px 0 #6B4E0A, 0 0 24px rgba(246,200,95,.5)' : '0 5px 0 #05040A',
});
