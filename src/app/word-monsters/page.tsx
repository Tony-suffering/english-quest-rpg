import type { Metadata } from 'next';
import DEX from '@/data/monster-dex.json';
import STORY from '@/data/quest-story.json';
import { MONSTER_GAME } from '@/lib/monster-game';
import Official, { type Mon, type Gym } from './Official';

/**
 * WORD MONSTERS(モンスターの旅)の公式サイト。/word-monsters
 * WORD DUEL(カードゲーム)とは別のゲーム。2026-12-11 本人「ポケモンとは別に作ってほしい」「ワードデュエルとおなじレヴェルで」。
 * 遊ぶ所は /word-duel/quest(MONSTER_GAME.play)。名前は src/lib/monster-game.ts で替える。
 * 図鑑と物語は旅と同じデータ(monster-dex.json / quest-story.json)から読む。ここで書き写さない。
 */

const SITE = 'https://www.toniolab.com';
const title = `${MONSTER_GAME.name} 公式サイト | TOEIC 990語の単語RPG`;
const description = '世界から消えた990の言葉を、相棒と取り戻す。151体を集める。TOEIC頻出990語の単語RPG。無料・広告なし・登録なし。';

export const metadata: Metadata = {
    title,
    description,
    openGraph: { title, description, url: `${SITE}${MONSTER_GAME.home}`, images: [{ url: `${SITE}/duel/lp/og-quest.jpg`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE}/duel/lp/og-quest.jpg`] },
};

type RawMon = { no: number; id: string; type: string; land: number; line: number; stage: number; stages: number; name: string; rarity: string; art: string | null; read: string };
type Cast = Record<string, { name: string; role: string }>;

export default function WordMonstersPage() {
    const d = DEX as unknown as { types: Record<string, { ja: string; color: string }>; mons: RawMon[] };
    const mons: Mon[] = d.mons.map(m => ({ no: m.no, id: m.id, name: m.name, type: m.type, land: m.land, rarity: m.rarity, read: m.read, line: m.line, stage: m.stage, art: m.art || `/monster/${m.id}.webp` }));
    const cast = (STORY as unknown as { cast: Cast }).cast;
    const quote = (k: string, i: number) => ((STORY as unknown as { scenes: Record<string, [string, string][]> }).scenes[k]?.[i]?.[1]) || '';
    const LAND_BG: Record<number, string> = { 500: '/study-monster/battle.webp', 600: '/quest/bg600.webp', 700: '/quest/bg700.webp', 800: '/quest/bg800.webp', 900: '/quest/bg900.webp' };
    const LAND_NAME: Record<number, string> = { 500: 'はじまりの森', 600: '港町', 700: '時計塔', 800: '雪の峠', 900: '王城' };
    const gyms: Gym[] = [500, 600, 700, 800, 900].map(b => ({
        band: b, land: LAND_NAME[b], bg: LAND_BG[b], img: `/quest/g${b}.webp`, name: cast[`g${b}`]?.name || '',
        role: (cast[`g${b}`]?.role || '').split('。').slice(0, 2).join('。'), line: quote(`gym_${b}_pre`, 1),
    }));
    const types = Object.fromEntries(Object.entries(d.types).map(([k, v]) => [k, { ja: v.ja, color: v.color }]));
    return <Official mons={mons} gyms={gyms} types={types} />;
}
