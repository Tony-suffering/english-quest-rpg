'use client';

import { useMemo, useRef, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import Reels, { rollSlot, type ReelsHandle, type Sym } from '../../spin/Reels';
import Crowd, { type Heat, type Mood, type Mon } from './Crowd';

/** 背後の群れ お試し版(2026-12-10)。台の後ろに集めたモンスターが並び、回すたびに反応する。白いカード画面版もある */
type M = { id: string; rarity: string; art: string | null };
const MONS = (DEX as unknown as { mons: M[] }).mons.filter(m => m.rarity !== 'myth');
const img = (m: M) => m.art || `/monster/${m.id}.webp`;
const HEATS: Heat[] = ['white', 'blue', 'green', 'red', 'gold', 'rainbow'];
const HEAT_JA: Record<Heat, string> = { none: '', white: '白', blue: '青', green: '緑', red: '赤', gold: '金', rainbow: '虹' };
const HEAT_C: Record<Heat, string> = { none: '#999', white: '#E7E5E4', blue: '#3B82F6', green: '#22C55E', red: '#EF4444', gold: '#F6C85F', rainbow: '#C084FC' };
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export default function CrowdLab() {
    const [n, setN] = useState(40);
    const [view, setView] = useState<'slot' | 'card'>('slot');
    const [mood, setMood] = useState<Mood>('idle');
    const [heat, setHeat] = useState<Heat>('none');
    const [parade, setParade] = useState(0);
    const [rush, setRush] = useState(0);
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState('');
    const reels = useRef<ReelsHandle>(null);
    const mons: Mon[] = useMemo(() => MONS.slice(0, n).map(m => ({ id: m.id, img: img(m) })), [n]);
    const strip: Sym[] = useMemo(() => MONS.slice(0, 8).map(m => ({ id: m.id, img: img(m) })), []);
    const base: Mood = rush > 0 ? 'rush' : 'idle';

    async function spin(force?: 'jack' | 'reach' | 'parade') {
        if (busy || !reels.current) return;
        setBusy(true); setMsg('');
        const r = Math.random();
        const h: Heat = force === 'parade' ? 'gold' : force ? HEATS[2 + Math.floor(Math.random() * 3)] : r < .55 ? 'none' : HEATS[Math.min(5, Math.floor((r - .55) / .09))];
        const hi = HEATS.indexOf(h);
        const pJack = rush > 0 ? .5 : [.04, .08, .15, .3, .55, 1][hi] ?? .02;
        const res = force === 'jack' || force === 'parade' ? rollSlot(strip, 1, 0) : force === 'reach' ? rollSlot(strip, 0, 1, undefined, true) : rollSlot(strip, pJack, h === 'none' ? .08 : .45);
        setHeat(h);
        if (h !== 'none' && rush === 0) setMood('stir');
        if (force === 'parade' || (res.kind === 'jack' && hi >= 3 && Math.random() < .6)) { setParade(p => p + 1); setMsg('群予告'); }
        const run = reels.current.run(res);
        if (res.kind !== 'miss') { await sleep(900); if (rush === 0) setMood('reach'); }
        await run;
        if (res.kind === 'jack') {
            setMood('win'); setMsg(rush > 0 ? 'RUSH 継続' : '大当たり'); await sleep(2200);
            setRush(x => (x > 0 ? x + 3 : 8));
            setMood('rush');
        } else {
            if (rush === 0) { setMood('miss'); await sleep(1100); }
            setRush(x => Math.max(0, x - 1));
            setMood(rush > 1 ? 'rush' : 'idle');
        }
        setHeat('none'); setBusy(false);
    }

    const [flip, setFlip] = useState(0);
    async function tapCard() {
        setFlip(f => f + 1);
        const ok = Math.random() < .7;
        setMood(ok ? 'win' : 'miss'); await sleep(ok ? 700 : 900); setMood(base);
    }

    const btn = (label: string, on: () => void, gold = false, dis = false) => (
        <button onClick={on} disabled={dis} style={{ flex: 1, padding: '11px 6px', borderRadius: 12, border: gold ? 'none' : '1px solid rgba(255,255,255,.25)', background: gold ? 'linear-gradient(180deg,#F6D77A,#C99A2E)' : 'rgba(255,255,255,.08)', color: gold ? '#2A1A00' : '#F5F5F4', fontWeight: 800, fontSize: 14, opacity: dis ? .5 : 1 }}>{label}</button>
    );

    return (
        <div data-crowd-lab style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', flexDirection: 'column', fontFamily: 'system-ui, sans-serif', background: view === 'slot' ? 'radial-gradient(ellipse at 50% 30%, #3B1F5E 0%, #170B2A 55%, #08040F 100%)' : 'linear-gradient(180deg,#FFFBEB,#F0FDF4)' }}>
            {/* 上の切りかえ */}
            <div style={{ display: 'flex', gap: 6, padding: '10px 12px 0', zIndex: 5, position: 'relative' }}>
                {(['slot', 'card'] as const).map(v => (
                    <button key={v} data-crowd-view={v} onClick={() => { setView(v); setMood('idle'); setRush(0); }} style={{ padding: '6px 12px', borderRadius: 99, border: '1px solid ' + (view === 'slot' ? 'rgba(255,255,255,.3)' : '#D6D3D1'), background: view === v ? '#F6C85F' : 'transparent', color: view === v ? '#2A1A00' : view === 'slot' ? '#E7E5E4' : '#57534E', fontWeight: 700, fontSize: 12 }}>{v === 'slot' ? '台' : 'カード'}</button>
                ))}
                <div style={{ flex: 1 }} />
                {[10, 40, 80, 150].map(k => (
                    <button key={k} data-crowd-n={k} onClick={() => setN(k)} style={{ padding: '6px 9px', borderRadius: 99, border: '1px solid ' + (view === 'slot' ? 'rgba(255,255,255,.3)' : '#D6D3D1'), background: n === k ? (view === 'slot' ? 'rgba(255,255,255,.2)' : '#E7E5E4') : 'transparent', color: view === 'slot' ? '#E7E5E4' : '#57534E', fontSize: 11, fontWeight: 700 }}>{k}体</button>
                ))}
            </div>

            {view === 'slot' ? (
                <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 250, bottom: 112 }}><Crowd mons={mons} mood={mood} heat={heat} parade={parade} top={78} bottom={0} /></div>
                    <div style={{ position: 'relative', zIndex: 3, marginTop: 34, textAlign: 'center' }}>
                        <div style={{ fontSize: 11, letterSpacing: '.3em', color: '#F6C85F', fontWeight: 800 }}>{rush > 0 ? 'RUSH' : 'WORD SLOT'}</div>
                        <div style={{ height: 30, marginTop: 4, fontSize: 22, fontWeight: 900, color: heat === 'none' ? '#fff' : HEAT_C[heat], textShadow: '0 0 16px currentColor' }}>
                            {msg || (heat !== 'none' ? `${HEAT_JA[heat]}の予告` : rush > 0 ? `残り ${rush}` : '')}
                        </div>
                    </div>
                    <div style={{ position: 'relative', zIndex: 3, marginTop: 10, boxShadow: rush > 0 ? '0 0 40px #F6C85F' : '0 18px 40px rgba(0,0,0,.6)', borderRadius: 20 }}>
                        <Reels ref={reels} strip={strip} size={96} />
                    </div>
                    <div style={{ flex: 1 }} />
                    <div style={{ position: 'relative', zIndex: 1000, width: '100%', padding: '0 12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ display: 'flex', gap: 8 }}>{btn(busy ? '回転中' : '回す', () => spin(), true, busy)}</div>
                        <div style={{ display: 'flex', gap: 6 }}>
                            {btn('リーチ', () => spin('reach'), false, busy)}
                            {btn('群予告', () => spin('parade'), false, busy)}
                            {btn('当たり', () => spin('jack'), false, busy)}
                        </div>
                    </div>
                </div>
            ) : (
                <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '18px 16px' }}>
                    <div style={{ position: 'absolute', inset: 0, opacity: .38 }}><Crowd mons={mons} mood={mood} top={26} bottom={0} /></div>
                    <div style={{ position: 'relative', zIndex: 3, width: '100%', fontFamily: 'serif', fontSize: 26, letterSpacing: '.12em', fontWeight: 800, color: '#1C1917' }}>CARD DUEL</div>
                    <button data-crowd-card onClick={tapCard} style={{ position: 'relative', zIndex: 3, marginTop: 24, width: '100%', minHeight: 220, borderRadius: 22, border: '1px solid #E7E5E4', background: 'rgba(255,255,255,.92)', boxShadow: '0 12px 30px rgba(0,0,0,.08)', padding: 22, textAlign: 'center' }}>
                        <div style={{ fontSize: 12, letterSpacing: '.3em', color: '#A8A29E', fontWeight: 700 }}>TAP</div>
                        <div key={flip} style={{ marginTop: 26, fontSize: 24, fontWeight: 800, color: '#1C1917' }}>{['It\'s like a cheat code.', 'There\'s curry in the fridge.', 'Just heat it up.', 'I\'m running late.'][flip % 4]}</div>
                        <div style={{ marginTop: 18, fontSize: 13, color: '#78716C' }}>めくると後ろの群れが反応する</div>
                    </button>
                </div>
            )}
        </div>
    );
}
