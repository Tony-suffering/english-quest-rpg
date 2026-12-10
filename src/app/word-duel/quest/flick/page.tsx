import type { Metadata } from 'next';
import PACK from '@/data/english/duel-words-toeic.json';
import FlickLab from './FlickLab';
import type { Q } from './kit';

/**
 * はじく場面の試し場。元の案(Flick.tsx)と、趣旨を変えた別案3つ(玉突き・ボウリング・すべらせて止める)を並べて触る。
 * どこからもリンクしない。検索にも出さない。本編に戻すかどうか・どの案にするかは、本人がここで触って決める。
 * 別案は単語を使う: 正しい意味が、当てる・落とす・止める物そのものになっている。札は開くたびに入れ替わる。
 */
export const metadata: Metadata = { title: 'WORD DUEL はじく', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type W = { id: string; word: string; ja: string; pos: string; band: number; extra?: boolean };
const CARDS = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra && c.ja.length <= 9);
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export default function Page() {
    // やさしい帯から順に。はずれは同じ帯・同じ品詞から
    const qs: Q[] = [500, 500, 600, 600, 700, 700, 800, 900].flatMap(b => shuffle(CARDS.filter(c => c.band === b)).slice(0, 5)).map(c => {
        const same = CARDS.filter(x => x.band === c.band && x.pos === c.pos && x.id !== c.id && x.ja !== c.ja);
        return { id: c.id, word: c.word, ja: c.ja, choices: [c.ja, ...shuffle(same).slice(0, 2).map(x => x.ja)] };
    }).filter(q => q.choices.length === 3);
    return <FlickLab qs={qs} />;
}
