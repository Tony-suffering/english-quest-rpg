import type { Metadata } from 'next';
import PACK from '@/data/english/duel-words-toeic.json';
import Listen, { type LCard } from './Listen';

/**
 * WORD DUEL 聞き流し。
 * 覚えたい語だけを、10分・30分・60分、流しっぱなしにする。
 *   単語 → (意味を思い出す間) → 意味 → 単語 → (口に出す間) → 例文
 * 声は、カードの声(public/duel/voice)をそのまま使う。意味の日本語は、端末の読み上げ(切れる)。
 * 何を流すかは、端末の中の記録(対戦で鍛えている語)から決める。記録が無ければ、点数の帯で選ぶ。
 */
type W = { id: string; word: string; pos: string; ja: string; line: string; lineJa: string; band: number; extra?: boolean };
const CARDS: LCard[] = (PACK as unknown as { id: string; cards: W[] }).cards.filter(c => !c.extra).map(c => ({ id: c.id, word: c.word, ja: c.ja, line: c.line, lineJa: c.lineJa, band: c.band }));
const PACK_ID = (PACK as unknown as { id: string }).id;

export const metadata: Metadata = {
    title: '聞き流し | WORD DUEL',
    description: '覚えたい英単語だけを、流しっぱなしで聞く。単語、意味、例文の順。登録なし・無料。',
};

export default function WordDuelListenPage() {
    return <Listen cards={CARDS} packId={PACK_ID} />;
}
