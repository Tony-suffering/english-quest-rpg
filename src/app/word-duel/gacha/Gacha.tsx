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
import { setSound } from '@/components/gacha/sound';
import { WORDS } from '@/components/gacha/words';
import { monsFromDex, readGacha, writeGacha, type Save } from '@/lib/gacha';
import { track } from '@/lib/duel-track';
import Crowd, { type Heat } from '../admin/crowd/Crowd';

const MONS = monsFromDex(DEX as Parameters<typeof monsFromDex>[0]);
const BY = Object.fromEntries(MONS.map(m => [m.id, m]));
const HEAT: Heat[] = ['none', 'white', 'blue', 'green', 'red', 'gold', 'rainbow'];

export default function Gacha() {
    const [save, setSave] = useState<Save | null>(null);
    const [party, setParty] = useState<string[]>([]);
    useEffect(() => {
        setSave(readGacha());
        try { setParty((JSON.parse(localStorage.getItem('duel:quest:v1') || 'null')?.party as string[]) || []); } catch { /* 旅の記録が無くても遊べる */ }
        try { setSound(localStorage.getItem('duel:quest:mute:v1') !== '1'); } catch { /* 同上 */ }
        track('quest', 'gacha_open');
    }, []);
    const onSave = useCallback((s: Save) => { setSave(s); writeGacha(s); }, []);
    const crowd = useCallback(function CrowdLayer(fx: { mood: 'idle' | 'stir' | 'reach' | 'win' | 'miss'; heat: number }, seen: number) {
        const ids = [...new Set([...party, ...(save?.dex || []).slice(0, seen)])].filter(id => BY[id]).slice(-36);
        return <Crowd mons={ids.map(id => ({ id, img: BY[id].img }))} mood={fx.mood} heat={HEAT[fx.heat] ?? 'none'} top={34} />;
    }, [party, save?.dex]);

    return (
        <main style={{ minHeight: '100dvh', background: NIGHT, display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: 460 }}>
                {save && <GachaMachine mons={MONS} save={save} onSave={onSave} crowd={crowd} height="100dvh" back={{ label: WORDS.back, href: '/word-duel/quest?dex' }} onPull={k => track('quest', `gacha_${k}`)} also={party} />}
            </div>
        </main>
    );
}
