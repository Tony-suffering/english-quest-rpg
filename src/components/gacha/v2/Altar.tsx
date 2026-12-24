'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * 名呼びの祭壇(ガチャの台 2版め)。頭脳は lib/gacha のまま。ここは見せるだけ。保存は呼ぶ側(onSave)が持つ
 *
 *   物語とのつながり(story.ts): 祭壇は土地ごとに1つ。旅でその土地に着くと開く。その土地の子が出やすい。
 *   札守ホサクの一言は旅の進みで変わり、名送りの夜のあとは茶碗だけが残る。
 *   ふだん: 土地の祭壇の絵の上に白い札が浮き、その土地の子が左右に控える。石・印(天井)・図鑑。1回 / 10連
 *   引く:   単発は Summon、10連は TenSummon。印がたまったら好きな子を呼ぶ(Summon)
 *   広い画面(820px〜)では横に広げる。細い画面は縦1列
 *   操作: 1 = 1回、0 = 10連、←→ = 祭壇を替える
 */
import { BACK } from '@/app/word-duel/backBtn';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CEILING, COST, RARITY_COLOR, draw, exchange, rank, type Force, type Mon, type Pull, type Save } from '../../../lib/gacha';
import { GACHA_CSS } from '../css';
import { ART, preloadArt } from '../parts';
import { CSS2, CREAM, GOLD, NIGHT, fitBg, serif, useBox } from './look';
import { MonCard, Stars2 } from './MonCard';
import { play, wake2 } from './sound';
import { Stage } from './stage';
import { KEEPER, LANDS, SHRINES, W2, type Chapter, type Land } from './story';
import { WORDS } from '../words';
import Summon from './Summon';
import TenSummon from './TenSummon';

type Show = { kind: 'one' | 'ten' | 'swap'; pulls: Pull[]; dex: number } | null;
export type Journey = { chapter: Chapter; open: Land[]; at: Land };
const SHRINE_KEY = 'duel:gacha:shrine:v1';

export default function Altar({ mons, save, onSave, force, onForceUsed, height = 720, back, onPull, also = [], note, guide, onClosed, glowTen, sound, story }: {
    mons: Mon[]; save: Save; onSave: (s: Save) => void;
    /** 試し引きの台から、次の1回の演出を指定する */
    force?: Force | null; onForceUsed?: () => void;
    height?: number | string;
    back?: { label: string; href?: string; on?: () => void };
    sound?: { on: boolean; toggle: () => void };
    guide?: React.ReactNode;
    onClosed?: (kind: 'one' | 'ten' | 'swap') => void;
    glowTen?: boolean;
    onPull?: (kind: 'one' | 'ten' | 'swap') => void;
    note?: (p: Pull) => string | null;
    /** ほかで仲間にした子(旅の仲間)。図鑑の数に入れ、NEW にしない */
    also?: string[];
    /** 旅の進み。無ければ旅立ち前で、はじまりの森の祠だけ */
    story?: Journey;
}) {
    const jr = story || { chapter: 0 as Chapter, open: [500 as Land], at: 500 as Land };
    const [land, setLand] = useState<Land>(jr.at);
    const [show, setShow] = useState<Show>(null);
    const [pick, setPick] = useState<string | null>(null);
    const [swapOpen, setSwapOpen] = useState(false);
    const [dexOpen, setDexOpen] = useState(false);
    const [look, setLook] = useState<Mon | null>(null);
    const [msg, setMsg] = useState('');
    const root = useRef<HTMLDivElement>(null);
    const stage = useRef<Stage | null>(null);
    const box = useBox(root);
    const shrine = SHRINES[land];
    const openKey = jr.open.join(',');

    useEffect(() => {
        preloadArt();
        [1, 2, 3, 4, 5, 6].forEach(n => { const i = new Image(); i.src = `/gacha/v2/frame-${n}.webp`; });
        const f = new Image(); f.src = '/gacha/v2/flare.webp';
    }, []);
    // 前に選んだ祭壇(開いているものだけ)。無ければ旅でいまいる土地
    useEffect(() => {
        try { const v = Number(localStorage.getItem(SHRINE_KEY)) as Land; if (jr.open.includes(v)) { setLand(v); return; } } catch { /* 無ければいまいる土地 */ }
        setLand(jr.at);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openKey, jr.at]);
    const choose = useCallback((l: Land) => {
        if (!jr.open.includes(l)) { setMsg(`${SHRINES[l].place} ・ ${W2.sealed}`); window.setTimeout(() => setMsg(''), 1800); return; }
        wake2(); play('flip'); setLand(l);
        try { localStorage.setItem(SHRINE_KEY, String(l)); } catch { /* 残せなくても替わる */ }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openKey]);

    const wide = box.w >= 820;
    /** 低い画面(X の中のブラウザなど): 札の間とボタンを詰めて、押す所を画面に入れる */
    const low = !wide && box.h > 0 && box.h < 600;
    // 細い画面: 上の見出しと下の操作のあいだ(free)に札と台を収める
    const gap = useRef<HTMLDivElement>(null);
    const [free, setFree] = useState({ top: 0, h: 0 });
    const narrowFit = !wide && free.h > 0 && box.h > 0;
    const bg = useMemo(() => fitBg(box.w || 390, box.h || 720, shrine.dais, narrowFit ? (free.top + free.h - 4) / box.h : wide ? .8 : .6, wide ? 1 : 1.18), [box.w, box.h, shrine.dais, wide, narrowFit, free.top, free.h]);
    // 細い画面では台が操作の裏に入るので、札は空いた所の真ん中に浮かせる
    const floor = narrowFit ? Math.min(bg.daisY, free.top + free.h - 2) : bg.daisY;
    const cardW = Math.round(Math.max(56, narrowFit ? Math.min(112, (floor - free.top - 14) / 1.72) : Math.min(wide ? 150 : 112, (box.h || 720) * .15)));
    const cardY = narrowFit ? floor - cardW * 1.5 - cardW * .14 : bg.daisY - cardW * 1.5 - cardW * .32;

    // 祭壇の光
    useEffect(() => {
        const host = root.current; if (!host) return;
        const st = stage.current = new Stage(host, { z: 1 });
        return () => { st.destroy(); stage.current = null; };
    }, []);
    useEffect(() => {
        stage.current?.set({ color: shrine.tint, rays: .16, fog: .3, dust: 1, core: .22, rainbow: 0, pull: 0, focus: [.5, box.h ? (cardY + cardW * .75) / box.h : .45] }, 2.5);
    }, [shrine, box.h, cardY, cardW, show]);

    const go = useCallback((count: 1 | 10) => {
        // 押したボタンに印が残ると、演出を Space で送ったあと、もう1回引いてしまう
        (document.activeElement as HTMLElement | null)?.blur?.();
        wake2(); play('tap');
        const r = draw(save, mons, count, { force: force ?? undefined, known: also, land });
        if (!r.ok) { setMsg(W2.noStone); window.setTimeout(() => setMsg(''), 1600); return; }
        if (force) onForceUsed?.();
        onSave(r.save); onPull?.(count === 1 ? 'one' : 'ten');
        setShow({ kind: count === 1 ? 'one' : 'ten', pulls: r.pulls, dex: new Set([...r.save.dex, ...also]).size });
    }, [save, mons, force, also, land, onForceUsed, onSave, onPull]);
    const swap = () => {
        if (!pick) return;
        wake2(); play('tap');
        const r = exchange(save, mons, pick, also);
        if (!r.ok) return;
        onSave(r.save); onPull?.('swap'); setSwapOpen(false); setPick(null);
        setShow({ kind: 'swap', pulls: [r.pull], dex: new Set([...r.save.dex, ...also]).size });
    };
    const done = () => { if (show) onClosed?.(show.kind); setShow(null); };

    useEffect(() => {
        const key = (e: KeyboardEvent) => {
            if (show || swapOpen || dexOpen || look) return;
            const t = e.target as HTMLElement | null; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
            if (e.key === '1') go(1); else if (e.key === '0') go(10);
            else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = LANDS.indexOf(land) + (e.key === 'ArrowRight' ? 1 : -1); if (LANDS[i]) choose(LANDS[i]); }
        };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [show, swapOpen, dexOpen, look, go, choose, land]);

    const marks = Math.min(save.marks, CEILING), full = save.marks >= CEILING;
    const ownedSet = useMemo(() => new Set([...save.dex, ...also]), [save.dex, also]);
    const byNo = useMemo(() => [...mons].sort((a, b) => a.no - b.no), [mons]);
    // この土地の顔ぶれ(珍しい順に3体)
    const stars = useMemo(() => mons.filter(m => m.land === land).sort((a, b) => rank(b.rarity) - rank(a.rarity) || a.no - b.no).slice(0, 3), [mons, land]);
    const hereN = useMemo(() => mons.filter(m => m.land === land), [mons, land]);
    const hereGot = hereN.filter(m => ownedSet.has(m.id)).length;
    const keeper = KEEPER[jr.chapter], line = keeper.lines[save.pulls % keeper.lines.length];
    const fw = wide ? Math.min(210, box.h * .26) : Math.min(104, box.w * .25, cardW * 1.25);
    useEffect(() => {
        const el = gap.current; if (!el) return;
        const t = el.offsetTop, h = el.offsetHeight;
        setFree(p => (Math.abs(p.top - t) < 1 && Math.abs(p.h - h) < 1 ? p : { top: t, h }));
    }, [box.w, box.h, land, wide, line, save.marks, guide]);

    const buttons = (
        <div style={{ display: 'flex', gap: 10 }}>
            <button data-one className="g2-btn" onClick={() => go(1)} disabled={save.stones < COST.one} style={{ ...pull(false), ...(low ? LOW : {}) }}>
                <span style={{ fontSize: 10.5, letterSpacing: '.4em', color: 'rgba(255,246,200,.7)' }}>{W2.call}</span>
                <span style={{ fontSize: low ? 19 : 22, letterSpacing: '.2em' }}>{W2.one}</span>
                <span style={cost}><Stone s={12} /> {COST.one}</span>
            </button>
            <button data-ten-btn className="g2-btn" onClick={() => go(10)} disabled={save.stones < COST.ten} style={{ ...pull(true), ...(low ? LOW : {}), ...(glowTen ? { animation: 'g2-blink 1.1s ease-in-out infinite' } : {}) }}>
                <span style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '30%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent)', animation: 'g2-sheen 2.8s ease-in-out infinite', pointerEvents: 'none' }} />
                <span style={{ fontSize: 10.5, letterSpacing: '.3em', color: '#6B4A06' }}>{W2.tenNote}</span>
                <span style={{ fontSize: low ? 19 : 22, letterSpacing: '.2em' }}>{W2.ten}</span>
                <span style={{ ...cost, color: '#5A3A02' }}><Stone s={12} /> {COST.ten}</span>
            </button>
        </div>
    );
    const ceiling = (
        <div data-ceiling style={{ position: 'relative', padding: '9px 13px', borderRadius: 14, background: 'rgba(14,10,24,.72)', border: `1px solid ${full ? GOLD : 'rgba(246,200,95,.28)'}`, boxShadow: full ? '0 0 22px rgba(246,200,95,.55)' : undefined, backdropFilter: 'blur(5px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontSize: 12, fontWeight: 800 }}>
                <span style={{ color: GOLD }}>{W2.mark} <b style={{ color: CREAM, fontVariantNumeric: 'tabular-nums' }}>{save.marks}</b><span style={{ opacity: .55 }}> / {CEILING}</span></span>
                {full
                    ? <button data-swap className="g2-btn" onClick={() => { play('tap'); setSwapOpen(true); }} style={{ padding: '5px 13px', borderRadius: 99, fontWeight: 900, fontSize: 12, color: '#2A1A02', background: `linear-gradient(180deg, #FFF3B0, ${GOLD})`, animation: 'g2-blink 1.2s ease-in-out infinite' }}>{W2.exchange}</button>
                    : <span style={{ color: 'rgba(255,246,200,.6)' }}>{W2.toCeiling} {CEILING - save.marks}</span>}
            </div>
            <div style={{ height: 5, borderRadius: 9, background: 'rgba(255,255,255,.1)', marginTop: 6, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(marks / CEILING) * 100}%`, background: `linear-gradient(90deg, #B8941E, ${GOLD}, #FFF6C8)`, transition: 'width .5s' }} />
            </div>
        </div>
    );
    const keeperBox = (
        <div data-keeper key={line} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: keeper.who === 'haru' ? '8px 14px 8px 8px' : '9px 14px', borderRadius: 16, background: 'rgba(14,10,24,.74)', border: '1px solid rgba(246,200,95,.3)', backdropFilter: 'blur(5px)', animation: 'g2-rise .45s ease-out both' }}>
            {keeper.who === 'haru' && !wide && <div style={{ width: 46, height: 46, flex: 'none', borderRadius: '50%', border: `1.5px solid ${GOLD}`, background: '-26px -7px / 95px auto no-repeat url(/quest/haru.webp), #1B1430', boxShadow: '0 0 12px rgba(246,200,95,.4)' }} />}
            <div style={{ minWidth: 0 }}>
                {keeper.who === 'haru' && <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: '.3em', color: GOLD, marginBottom: 2 }}>{W2.keeperName}</div>}
                <div style={{ fontFamily: serif, fontWeight: 700, fontSize: wide ? 15 : 13.5, lineHeight: 1.6, color: keeper.who === 'haru' ? '#FFF8E2' : 'rgba(255,246,200,.78)', fontStyle: keeper.who === 'narr' ? 'italic' : undefined }}>{keeper.who === 'haru' ? `${W2.quoteOpen}${line}${W2.quoteClose}` : line}</div>
            </div>
        </div>
    );

    return (
        <div ref={root} data-gacha data-gacha-v2 data-land={land} className="g2" style={{ height, background: NIGHT, borderRadius: 'inherit' }}>
            <style>{GACHA_CSS}{CSS2}</style>
            {/* 土地の祭壇 */}
            <div key={land} style={{ position: 'absolute', left: bg.left, top: bg.top, width: bg.width, height: bg.height, background: `center / 100% 100% no-repeat url(${shrine.bg})`, animation: 'g2-bg .7s ease-out both', zIndex: 0 }} />
            <div style={{ position: 'absolute', inset: 0, zIndex: 0, background: 'linear-gradient(180deg, rgba(5,4,12,.78) 0%, rgba(5,4,12,.1) 26%, rgba(5,4,12,0) 52%, rgba(5,4,12,.88) 100%)' }} />

            {/* 控えている子と、浮かぶ白い札 */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
                {stars.map((m, i) => {
                    // いちばん珍しい子は右、次が左、3体目は左の奥(小さく)
                    const side = i === 0 ? 1 : -1, s = i === 0 ? fw : i === 1 ? fw * .86 : fw * .58;
                    const x = box.w / 2 + side * (wide ? Math.min(box.w * .18, 240) : box.w * .31) * (i === 2 ? 1.75 : 1) - s / 2;
                    const y = floor - s * (i === 2 ? 1.5 : wide ? 1.02 : 1.06);
                    if (i === 2 && !wide) return null;
                    const got = ownedSet.has(m.id);
                    return (
                        <div key={m.id} style={{ position: 'absolute', left: x, top: y, width: s, height: s, animation: `g2-float ${3.4 + i * .7}s ease-in-out ${i * .5}s infinite` }}>
                            <div style={{ position: 'absolute', inset: '8%', borderRadius: '50%', background: `radial-gradient(circle, ${RARITY_COLOR[m.rarity]}66 0%, transparent 68%)` }} />
                            <img src={m.img} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', opacity: i === 0 ? .96 : .9, filter: got ? `drop-shadow(0 0 14px ${RARITY_COLOR[m.rarity]})` : `brightness(.16) saturate(.4) drop-shadow(0 0 12px ${RARITY_COLOR[m.rarity]})` }} />
                        </div>
                    );
                })}
                <div style={{ position: 'absolute', left: box.w / 2 - cardW * .9, top: 0, width: cardW * 1.8, height: floor, background: 'linear-gradient(0deg, rgba(255,246,220,.3), transparent 80%)', filter: 'blur(12px)' }} />
                <div style={{ position: 'absolute', left: box.w / 2 - cardW / 2, top: cardY, animation: 'g2-float 3s ease-in-out infinite' }}>
                    <div style={{ position: 'absolute', left: '50%', top: '50%', width: cardW * 2.6, height: cardW * 2.6, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,246,220,.5) 0%, transparent 62%)', animation: 'g2-breath 2.4s ease-in-out infinite' }} />
                    <img data-white-card src="/duel/quest/blank.webp" alt="" draggable={false} style={{ position: 'relative', display: 'block', width: cardW, height: cardW * 1.5, objectFit: 'contain', filter: 'drop-shadow(0 0 18px rgba(255,246,220,.85)) drop-shadow(0 12px 16px rgba(0,0,0,.6))' }} />
                </div>
            </div>
            {/* 広い画面: ホサクが脇に立つ */}
            {wide && keeper.who === 'haru' && <img src="/quest/haru.webp" alt="" draggable={false} style={{ position: 'absolute', zIndex: 2, left: Math.max(8, box.w * .03), bottom: -box.h * .06, height: box.h * .62, filter: 'drop-shadow(0 0 24px rgba(0,0,0,.8)) brightness(.92)', pointerEvents: 'none', animation: 'g2-fade .8s ease-out both' }} />}

            <div style={{ position: 'relative', zIndex: 3, height: '100%', display: 'flex', flexDirection: 'column', padding: wide ? '18px 26px 22px' : '12px 14px 14px' }}>
                {/* 上: 名前と数 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    {back && (back.on ? <button data-back className="g2-btn" onClick={() => { play('tap'); back.on?.(); }} style={{ ...BACK, minWidth: 0, padding: wide ? '0 20px' : '0 13px' }}>← {back.label}</button> : <a data-back href={back.href} onClick={() => play('tap')} style={{ ...BACK, minWidth: 0, padding: wide ? '0 20px' : '0 13px' }}>← {back.label}</a>)}
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 9.5, fontWeight: 900, letterSpacing: '.3em', color: GOLD, whiteSpace: 'nowrap' }}>{wide ? `${W2.sub} ・ ${W2.rite}` : W2.rite}</div>
                        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: wide ? 24 : 16.5, letterSpacing: wide ? '.12em' : '.06em', lineHeight: 1.15, whiteSpace: 'nowrap', background: `linear-gradient(180deg, #FFF6C8, ${GOLD} 60%, #B8941E)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{W2.title}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        <button data-dexbtn className="g2-btn" onClick={() => { play('tap'); setDexOpen(true); }} style={{ ...chip, minHeight: 46, borderRadius: 14, fontSize: 13 }}>{W2.dex} <b style={{ color: CREAM }}>{ownedSet.size}</b>{wide && <span style={{ opacity: .5 }}>/{mons.length}</span>}</button>
                        <div data-stones style={{ ...chip, gap: 6, minHeight: 46, boxSizing: 'border-box', borderRadius: 14, fontSize: 13 }}><Stone /> <b style={{ color: CREAM, fontVariantNumeric: 'tabular-nums' }}>{save.stones.toLocaleString()}</b></div>
                        {sound && <button data-sound className="g2-btn" aria-label={sound.on ? WORDS.mute : WORDS.unmute} onClick={() => sound.toggle()} style={{ ...chip, flex: 'none', minWidth: 44, minHeight: 46, justifyContent: 'center', borderRadius: 14, fontSize: 13, padding: '0 10px', color: sound.on ? GOLD : 'rgba(255,246,200,.45)', textDecoration: sound.on ? 'none' : 'line-through' }}>{WORDS.sound}</button>}
                    </div>
                </div>

                {/* 祭壇を選ぶ */}
                <div data-shrines style={{ display: 'flex', gap: 6, justifyContent: wide ? 'center' : 'flex-start', marginTop: wide ? 14 : 10, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 2 }}>
                    {LANDS.map(l => {
                        const on = l === land, open = jr.open.includes(l);
                        return (
                            <button key={l} data-shrine={l} data-open={open} className="g2-btn" onClick={() => choose(l)} style={{ flex: 'none', minHeight: 44, padding: wide ? '0 20px' : '0 14px', borderRadius: 14, fontFamily: serif, fontWeight: 900, fontSize: wide ? 15 : 13.5, letterSpacing: '.1em', whiteSpace: 'nowrap', color: on ? '#2A1A02' : open ? CREAM : 'rgba(255,246,200,.32)', background: on ? `linear-gradient(180deg, #FFF3B0, ${GOLD} 60%, #C9A12A)` : 'rgba(14,10,24,.66)', border: `1px solid ${on ? '#FFF6C8' : open ? 'rgba(246,200,95,.4)' : 'rgba(255,246,200,.14)'}`, boxShadow: on ? '0 0 16px rgba(246,200,95,.6)' : undefined, backdropFilter: 'blur(4px)' }}>
                                {!open && <span style={{ marginRight: 5, fontSize: '.8em', opacity: .8 }}>{W2.sealMark}</span>}{SHRINES[l].place}
                            </button>
                        );
                    })}
                </div>
                <div key={land} data-shrine-head style={{ textAlign: 'center', marginTop: wide ? 16 : 10, animation: 'g2-rise .5s ease-out both' }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: wide ? 34 : 23, letterSpacing: '.18em', color: '#FFF8E2', textShadow: '0 0 22px rgba(246,200,95,.55), 0 2px 0 rgba(0,0,0,.7)' }}>{shrine.name}</div>
                    <div style={{ fontFamily: serif, fontSize: wide ? 14 : 12, color: 'rgba(255,246,200,.82)', marginTop: 4, lineHeight: 1.6, textShadow: '0 1px 6px #000' }}>{shrine.line}</div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 7, padding: '3px 12px', borderRadius: 99, fontSize: 11, fontWeight: 900, letterSpacing: '.12em', color: GOLD, background: 'rgba(14,10,24,.6)', border: '1px solid rgba(246,200,95,.35)' }}>
                        {W2.up}<span style={{ color: CREAM, fontVariantNumeric: 'tabular-nums' }}>{hereGot}<span style={{ opacity: .5 }}> / {hereN.length}</span></span>
                    </div>
                </div>

                <div ref={gap} style={{ flex: 1, position: 'relative', minHeight: low ? 64 : 120 }}>
                    {guide && <div data-guide style={{ position: 'absolute', left: 0, right: 0, top: 6, zIndex: 2, display: 'flex', justifyContent: 'center' }}>{guide}</div>}
                    {msg && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontWeight: 900, color: '#FCA5A5', textShadow: '0 1px 6px #000', animation: 'g2-rise .3s ease-out both' }}>{msg}</div>}
                </div>

                {wide ? (
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20 }}>
                        <div style={{ maxWidth: 400, marginLeft: keeper.who === 'haru' ? Math.min(230, box.h * .26) : 0 }}>{keeperBox}</div>
                        <div style={{ width: 400, display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {ceiling}{buttons}
                            <div style={{ textAlign: 'center', fontSize: 10.5, color: 'rgba(255,246,200,.5)' }}>{W2.stoneNote}</div>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                        {keeperBox}{ceiling}{buttons}
                        <div style={{ textAlign: 'center', fontSize: 10, color: 'rgba(255,246,200,.5)' }}>{W2.stoneNote}</div>
                    </div>
                )}
            </div>

            {/* 交換の子を選ぶ */}
            {swapOpen && (
                <Sheet title={W2.exchangeTitle} onClose={() => { setSwapOpen(false); setPick(null); }}>
                    <Grid mons={byNo} save={save} pick={pick} onPick={id => { play('tap'); setPick(id); }} reveal />
                    <div style={{ position: 'sticky', bottom: 0, padding: '10px 0 4px', background: 'linear-gradient(0deg, #07060D 70%, transparent)', display: 'flex', gap: 10 }}>
                        <button className="g2-btn" onClick={() => { play('tap'); setSwapOpen(false); setPick(null); }} style={{ ...pull(false), flex: '0 0 30%', minHeight: 0, padding: '13px 0', fontSize: 15 }}>{W2.cancel}</button>
                        <button data-swap-go className="g2-btn" disabled={!pick} onClick={swap} style={{ ...pull(true), minHeight: 0, padding: '13px 0', fontSize: 15 }}>{pick ? `${mons.find(m => m.id === pick)?.name} ・ ` : ''}{W2.exchangeGo}</button>
                    </div>
                </Sheet>
            )}
            {/* 図鑑 */}
            {dexOpen && (
                <Sheet title={`${W2.dex} ${ownedSet.size} / ${mons.length}`} onClose={() => setDexOpen(false)}>
                    <Grid mons={byNo} save={save} also={also} onPick={id => { const m = mons.find(x => x.id === id); if (m && ownedSet.has(id)) { play('tap'); setLook(m); } }} />
                </Sheet>
            )}
            {look && (
                <div data-look onClick={() => setLook(null)} style={{ position: 'fixed', inset: 0, zIndex: 700, background: 'rgba(4,3,10,.9)', backdropFilter: 'blur(6px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, animation: 'g2-fade .2s ease-out both' }}>
                    <div onClick={e => e.stopPropagation()} style={{ animation: 'g2-pop .3s cubic-bezier(.2,1.3,.4,1) both' }}>
                        <MonCard mon={look} w={Math.round(Math.min(340, window.innerWidth * .72, (window.innerHeight * .66) / 1.5))} stars={Math.min(5, save.got[look.id] ?? 1)} tilt />
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,246,200,.55)' }}>{W2.hint}</div>
                </div>
            )}

            {show?.kind === 'ten' && (
                <TenSummon key={save.pulls} pulls={show.pulls} shrine={shrine} dexCount={show.dex} total={mons.length} onDone={done} note={note}
                    canAgain={save.stones >= COST.ten} onAgain={() => { setShow(null); window.setTimeout(() => go(10), 30); }} />
            )}
            {(show?.kind === 'one' || show?.kind === 'swap') && (
                <Summon key={show.pulls[0].mon.id + save.pulls + save.marks} pull={show.pulls[0]} shrine={shrine} dexCount={show.dex} total={mons.length} onDone={done} note={note} />
            )}
        </div>
    );
}

function Stone({ s = 13 }: { s?: number }) {
    return <img src={ART.stone} alt="" draggable={false} style={{ display: 'inline-block', width: s * 1.45, height: s * 1.45, objectFit: 'contain', flex: 'none', filter: 'drop-shadow(0 0 4px rgba(125,211,252,.8))' }} />;
}
function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    return (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 650, background: 'rgba(5,4,10,.97)', overflowY: 'auto', animation: 'g2-fade .2s ease-out both' }}>
            <div onClick={e => e.stopPropagation()} style={{ maxWidth: 760, margin: '0 auto', padding: '16px 14px 10px', minHeight: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 19, letterSpacing: '.18em', color: CREAM }}>{title}</div>
                    <button className="g2-btn" onClick={() => { play('tap'); onClose(); }} style={BACK}>{W2.close}</button>
                </div>
                {children}
            </div>
        </div>
    );
}
function Grid({ mons, save, pick, onPick, reveal, also = [] }: { mons: Mon[]; save: Save; pick?: string | null; onPick?: (id: string) => void; reveal?: boolean; also?: string[] }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 7 }}>
            {mons.map(m => {
                const n = save.got[m.id] ?? (also.includes(m.id) ? 1 : 0), on = pick === m.id, lit = n > 0 || reveal;
                return (
                    <div key={m.id} data-mon={m.id} onClick={onPick ? () => onPick(m.id) : undefined} style={{ aspectRatio: '1 / 1.22', borderRadius: 10, position: 'relative', overflow: 'hidden', cursor: onPick && (lit || reveal) ? 'pointer' : 'default', background: lit ? `radial-gradient(circle at 50% 38%, ${RARITY_COLOR[m.rarity]}44 0%, rgba(18,14,30,.95) 72%)` : 'rgba(255,255,255,.03)', border: `${on ? 2 : 1}px solid ${on ? '#fff' : lit ? RARITY_COLOR[m.rarity] : 'rgba(255,255,255,.08)'}`, boxShadow: on ? '0 0 18px rgba(255,246,200,.9)' : undefined, transition: 'transform .12s', transform: on ? 'scale(1.05)' : undefined }}>
                        <img src={m.img} alt="" loading="lazy" style={{ position: 'absolute', left: '8%', top: '5%', width: '84%', height: '66%', objectFit: 'contain', filter: lit ? 'drop-shadow(0 2px 3px rgba(0,0,0,.6))' : 'brightness(0) opacity(.35)' }} />
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 3, textAlign: 'center' }}>
                            {n ? <><div style={{ fontSize: 8.5, fontWeight: 800, color: CREAM, whiteSpace: 'nowrap', overflow: 'hidden' }}>{m.name}</div><Stars2 n={Math.min(5, n)} size={7.5} /></> : <div style={{ fontSize: 9, fontWeight: 800, color: reveal ? RARITY_COLOR[m.rarity] : 'rgba(255,255,255,.3)' }}>{reveal ? WORDS.rarity[m.rarity] : `No.${String(m.no).padStart(3, '0')}`}</div>}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

const chip: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 3, padding: '6px 11px', borderRadius: 99, fontSize: 12, fontWeight: 800, color: GOLD, background: 'rgba(14,10,24,.72)', border: '1px solid rgba(246,200,95,.35)', whiteSpace: 'nowrap', backdropFilter: 'blur(4px)' };
const cost: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, fontWeight: 900, color: 'rgba(255,246,200,.8)', fontFamily: 'inherit' };
const LOW: React.CSSProperties = { minHeight: 64, padding: '4px 8px' };
const pull = (main: boolean): React.CSSProperties => ({
    position: 'relative', overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, padding: '9px 8px', minHeight: 82, borderRadius: 18, fontWeight: 900,
    color: main ? '#2A1A02' : CREAM, fontFamily: serif,
    background: main ? `linear-gradient(180deg, #FFF7C4, ${GOLD} 50%, #B8941E)` : 'linear-gradient(180deg, rgba(52,44,84,.92), rgba(20,16,36,.95))',
    border: main ? '1px solid #FFF6C8' : '1px solid rgba(246,200,95,.5)',
    boxShadow: main ? '0 5px 0 #6B4E0A, 0 0 28px rgba(246,200,95,.55)' : '0 5px 0 #05040A, 0 0 14px rgba(120,100,220,.25)',
});
