'use client';

/**
 * 叡智の祭壇(WORD DUEL のガチャ)。旅の図鑑から来る。台本 claudedocs/slot-deluxe-script.md 10章(iwasaki)
 *   石は旅で英語を当てるとたまる(Quest.tsx → earnStones)。お金では買えない
 *   出た子は旅の図鑑に「祭壇で出会った」として載る。旅の仲間には入らない(野原で仲間にする)
 *   記録はこの端末の中(duel:gacha:v1)。背後の群れは、旅の仲間と祭壇で出会った子
 */
import { useCallback, useEffect, useState } from 'react';
import DEX from '@/data/monster-dex-lite.json';
import GachaMachine from '@/components/gacha/GachaMachine';
import { NIGHT } from '@/components/gacha/css';
import { setSound, sfx, wake } from '@/components/gacha/sound';
import { setBgm } from '@/app/english/duel/DuelGame';
import { WORDS } from '@/components/gacha/words';
import { monsFromDex, readGacha, writeGacha, type Pull, type Save } from '@/lib/gacha';
import { track } from '@/lib/duel-track';
import Crowd, { type Heat } from '../admin/crowd/Crowd';

const MONS = monsFromDex(DEX as Parameters<typeof monsFromDex>[0]);
const BY = Object.fromEntries(MONS.map(m => [m.id, m]));
const LAND: Record<number, string> = { 500: 'はじまりの森', 600: '港町', 700: '時計塔', 800: '雪の峠', 900: '王城' };
const RAW = (DEX as { mons: { id: string; land: number; line: number; rarity: string }[] }).mons;
const LINE = Object.fromEntries(RAW.map(m => [m.id, m]));
const HEAT: Heat[] = ['none', 'white', 'blue', 'green', 'red', 'gold', 'rainbow'];

export default function Gacha() {
    const [save, setSave] = useState<Save | null>(null);
    const [party, setParty] = useState<string[]>([]);
    const [on, setOn] = useState<boolean | null>(null);   // 音(旅と同じ消音の記録を使う)。読むまでは null で、何も鳴らさない
    useEffect(() => {
        setSave(readGacha());
        try { setParty((JSON.parse(localStorage.getItem('duel:quest:v1') || 'null')?.party as string[]) || []); } catch { /* 旅の記録が無くても遊べる */ }
        try { setOn(localStorage.getItem('duel:quest:mute:v1') !== '1'); } catch { /* 同上 */ }
        track('quest', 'gacha_open');
    }, []);
    // 曲: 祭壇は旅立ちの祝福と同じ home。最初に押すまでは鳴らせない端末が多いので、押すたびに合わせる(2026-12-10 本人「すべてに適切に音」)
    useEffect(() => {
        if (on === null) return;
        setSound(on);
        const sync = () => setBgm(on ? 'home' : null);
        sync();
        window.addEventListener('pointerdown', sync);
        return () => window.removeEventListener('pointerdown', sync);
    }, [on]);
    useEffect(() => () => setBgm(null), []);
    const toggle = useCallback(() => {
        const n = !on; setOn(n);
        try { localStorage.setItem('duel:quest:mute:v1', n ? '0' : '1'); } catch { /* 残せなくても切りかわる */ }
        if (n) { wake(); window.setTimeout(() => sfx.tap(), 30); }
    }, [on]);
    // 旅で何が起きるか(Quest.tsx の altarStars と同じ決まり: 一族が野原で出やすくなり、仲間にすると星の数だけ Lv が上がる)
    const note = useCallback((p: Pull) => {
        const m = LINE[p.mon.id];
        if (!m || !LAND[m.land] || ['legend', 'myth', 'partner'].includes(m.rarity)) return null;
        if (party.some(id => LINE[id]?.line === m.line)) return null;
        const st = Math.max(...Object.entries(save?.got || {}).filter(([id]) => LINE[id]?.line === m.line).map(([, n]) => Math.min(5, n)), p.stars);
        return `旅の${LAND[m.land]}で出やすくなる ・ 仲間にすると Lv +${st}`;
    }, [party, save?.got]);
    const onSave = useCallback((s: Save) => { setSave(s); writeGacha(s); }, []);
    const crowd = useCallback(function CrowdLayer(fx: { mood: 'idle' | 'stir' | 'reach' | 'win' | 'miss'; heat: number }, seen: number) {
        const ids = [...new Set([...party, ...(save?.dex || []).slice(0, seen)])].filter(id => BY[id]).slice(-36);
        return <Crowd mons={ids.map(id => ({ id, img: BY[id].img }))} mood={fx.mood} heat={HEAT[fx.heat] ?? 'none'} top={34} />;
    }, [party, save?.dex]);

    return (
        <main style={{ minHeight: '100dvh', background: NIGHT, display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: 460 }}>
                {save && <GachaMachine mons={MONS} save={save} onSave={onSave} crowd={crowd} height="100dvh" back={{ label: WORDS.back, href: '/word-duel/quest?dex' }} onPull={k => track('quest', `gacha_${k}`)} also={party} note={note} sound={{ on: !!on, toggle }} />}
            </div>
        </main>
    );
}
