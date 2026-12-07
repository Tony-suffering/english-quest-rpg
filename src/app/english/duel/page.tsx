'use client';

/**
 * WORD DUEL: 1枚が1語のカード対戦(試作の20語)。
 * 中身は src/data/english/duel-words-toeic.json に同梱。通信しない(/api を呼ばない)ので、端末だけで動く。
 * 絵と声は public/duel。作るのは scripts/duel-word-generate.mjs(鍵と sharp が要る)。
 *
 * 入口は旅(/word-duel/quest)。本人(2026-12-07)「融合させたい。そうすれば導入から一直線」
 *   - はじめての人(町の記録も旅の記録も無い・行き先の指定も無い)は、旅のはじまりへ送る。森のジムに勝つと、地図の門からこの町に入れる
 *   - 町で遊んできた人、?classic などの指定つきで来た人は、そのまま町
 */

import { useEffect, useState } from 'react';
import DuelGame from './DuelGame';
import PACK from '@/data/english/duel-words-toeic.json';
import type { WordPack } from '@/lib/duel';

export default function WordDuelPage() {
    const [ok, setOk] = useState(false);
    useEffect(() => {
        try {
            const fresh = !window.location.search && !window.location.hash
                && !localStorage.getItem('duel:quest:v1') && !localStorage.getItem('duel:classic:v1')
                && !(JSON.parse(localStorage.getItem('duel:progress:v1:toeic-500') || 'null') as { placed?: boolean } | null)?.placed;
            if (fresh) { window.location.replace('/word-duel/quest'); return; }
            if (/[?&]classic\b/.test(window.location.search)) localStorage.setItem('duel:classic:v1', '1');
        } catch { /* 読めなければ、そのまま町 */ }
        setOk(true);
    }, []);
    if (!ok) return <div style={{ position: 'fixed', inset: 0, background: '#0B0907' }} />;
    return <DuelGame pack={PACK as unknown as WordPack} worldHref="/english/duel/world" />;
}
