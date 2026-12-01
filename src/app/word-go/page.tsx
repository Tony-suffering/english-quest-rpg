import PACK from '@/data/english/duel-words-toeic.json';
import Catch, { type CatchWord } from '../english/duel/catch/Catch';

/**
 * 英単語GO(仮の名前)。「つかまえる」だけを、1本のアプリとして出す入口。/english の枠の外に置く(開くのが速い)。
 * 本人(2026-12-01)「英単語GO みたいなテーマで、すごくシンプルにカードを獲得するアプリはいいと思う」
 * 中身は ../english/duel/catch/Catch.tsx(solo)。同じものが /english/duel/go にもある。
 */
type W = { id: string; word: string; pos: string; ja: string; line: string; lineJa: string; band: number; extra?: boolean };
const WORDS: CatchWord[] = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra).map(c => ({ id: c.id, w: c.word, ja: c.ja, b: c.band, p: c.pos, l: c.line, lj: c.lineJa }));

export default function WordGoPage() {
    return <Catch pack={(PACK as unknown as { id: string }).id} words={WORDS} solo />;
}
