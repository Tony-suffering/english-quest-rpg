'use client';
/**
 * はじく場面の試し場。1回終わるたびに結果を出して、相手を替えて次へ。
 * ?land=700 ?foe=m125 ?mute で固定できる。音は元からある録音(/duel/sfx)だけ。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Flick, { type CapRes } from '../Flick';
import type { BUnit } from '../Battle';
import DEX from '@/data/monster-dex-lite.json';

type DM = { id: string; type: string; land: number; stage: number; name: string; art: string | null };
const D = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: DM[] };
const img = (m: DM) => m.art || `/monster/${m.id}.webp`;
const unit = (m: DM, lv: number): BUnit => ({ id: m.id, name: m.name, img: img(m), type: m.type, el: D.types[m.type]?.ja || '', color: D.types[m.type]?.color || '#F6C85F', lv });
const BG: Record<number, string> = { 500: '/study-monster/battle.webp', 600: '/quest/bg600.webp', 700: '/quest/bg700.webp', 800: '/quest/bg800.webp', 900: '/quest/bg900.webp' };
const LAND_JA: Record<number, string> = { 500: '森', 600: '港', 700: '時計塔', 800: '雪原', 900: '王城' };
const GIM: Record<number, string> = { 500: '結晶', 600: '渡り門', 700: 'ゆれる盾', 800: '割れる氷', 900: '渡り門とゆれる盾' };
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const GOLD = '#F6C85F';

export default function FlickLab() {
    const [round, setRound] = useState(0), [land, setLand] = useState(500), [mute, setMute] = useState(false), [res, setRes] = useState<CapRes | null>(null), [on, setOn] = useState(false);
    const [fix, setFix] = useState<{ foe?: string }>({});
    const bufs = useRef<Record<string, HTMLAudioElement[]>>({});
    useEffect(() => {
        const q = new URLSearchParams(location.search);
        const l = Number(q.get('land')); if (BG[l]) setLand(l);
        if (q.has('mute')) setMute(true);
        if (q.get('foe')) setFix({ foe: q.get('foe') || undefined });
        if (q.has('go')) setOn(true);
    }, []);
    const sfx = (n: string) => {
        if (mute) return;
        try { const pool = (bufs.current[n] ||= []); let a = pool.find(x => x.paused || x.ended); if (!a) { if (pool.length >= 4) return; a = new Audio(`/duel/sfx/${n}.mp3`); a.volume = n === 'click' ? .35 : .6; pool.push(a); } a.currentTime = 0; void a.play().catch(() => { /* 鳴らせない端末 */ }); } catch { /* 同上 */ }
    };
    const cast = useMemo(() => {
        const pool = D.mons.filter(m => m.land === land), foe = D.mons.find(m => m.id === fix.foe) || pick(pool.length ? pool : D.mons);
        const others = D.mons.filter(m => m.id !== foe.id && m.stage >= 2), team: DM[] = [];
        while (team.length < 3) { const m = pick(others); if (!team.some(t => t.type === m.type)) team.push(m); }
        return { foe: unit(foe, 3 + Math.floor(Math.random() * 30)), team: team.map(m => unit(m, 12)), strip: [foe, ...team, ...pool.slice(0, 3)].map(m => ({ id: m.id, img: img(m) })) };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [round, land, fix.foe]);

    if (on) return <Flick key={round} debug mode="bonus" land={land} foe={cast.foe} team={cast.team} kind="wild" bonus={0} sure={false} fresh strip={cast.strip} bg={BG[land]} prize="経験 +30" sfx={sfx} onDone={r => { setRes(r); setOn(false); }} />;
    return (
        <div style={{ minHeight: '100dvh', background: `linear-gradient(180deg, rgba(8,7,12,.72), rgba(8,7,12,.94)), url(${BG[land]}) center/cover`, color: '#FFF6C8', fontFamily: '"Hiragino Sans", "Noto Sans JP", sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 20, boxSizing: 'border-box' }}>
            <div style={{ fontSize: 12, letterSpacing: 4, color: GOLD, fontWeight: 900 }}>WORD DUEL ・ はじく</div>
            {res && <div data-lab-res style={{ textAlign: 'center', padding: '12px 22px', borderRadius: 16, border: `1px solid ${GOLD}88`, background: 'rgba(0,0,0,.5)' }}>
                <div style={{ fontSize: 26, fontWeight: 900, color: res.slot === 'jack' ? GOLD : '#fff' }}>{res.slot === 'jack' ? '大当たり' : res.slot === 'reach' ? 'おしい' : 'はずれ'}</div>
                <div style={{ fontSize: 13, marginTop: 4, color: '#E8D9A8' }}>目盛り {res.gauge}% ・ {res.hits} HIT ・ 最大 {res.maxCombo} 連続</div>
            </div>}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                {[500, 600, 700, 800, 900].map(l => <button key={l} type="button" onClick={() => setLand(l)} style={{ padding: '8px 12px', borderRadius: 12, border: `1.5px solid ${l === land ? GOLD : 'rgba(255,255,255,.2)'}`, background: l === land ? 'rgba(246,200,95,.18)' : 'rgba(255,255,255,.05)', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>{LAND_JA[l]}</button>)}
            </div>
            <div style={{ fontSize: 12, color: '#C9BB94' }}>この土地の仕掛け: {GIM[land]}</div>
            <button type="button" data-lab-go onClick={() => { setRound(r => r + 1); setOn(true); }} style={{ padding: '16px 44px', borderRadius: 99, border: '2px solid #fff', background: 'linear-gradient(180deg,#FFE9A8,#D4AF37)', color: '#1c1917', fontWeight: 900, fontSize: 19, letterSpacing: 3, cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,.5), 0 0 24px rgba(246,200,95,.5)' }}>{res ? 'もう1回' : 'はじめる'}</button>
            <button type="button" onClick={() => setMute(m => !m)} style={{ padding: '6px 14px', borderRadius: 99, border: '1px solid rgba(255,255,255,.25)', background: 'transparent', color: '#C9BB94', fontSize: 12, cursor: 'pointer' }}>音 {mute ? 'なし' : 'あり'}</button>
        </div>
    );
}
