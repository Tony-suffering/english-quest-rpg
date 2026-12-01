import PACK from '@/data/english/duel-words-toeic.json';
import Catch, { type CatchWord } from '../catch/Catch';

/**
 * 英単語GO(仮の名前)。「つかまえる」だけを、1本のアプリとして出す入口。
 * 本人(2026-12-01)「英単語GO みたいなテーマで、すごくシンプルにカードを獲得するアプリはいいと思う」
 * 開いたらすぐ札が出ている。押す → 意味を選ぶ → つかまえる → 図鑑に入る。対戦や物語への入口は出さない。
 * 中身は ../catch/Catch.tsx(solo)。記録は WORD DUEL の本体と同じ場所なので、つかまえた札は本体の図鑑にも入る。
 * とにおラボでは、同じものを /word-go にも置く(/english の枠の外。開くのが速い)。
 */
type W = { id: string; word: string; pos: string; ja: string; line: string; lineJa: string; band: number; extra?: boolean };
const WORDS: CatchWord[] = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra).map(c => ({ id: c.id, w: c.word, ja: c.ja, b: c.band, p: c.pos, l: c.line, lj: c.lineJa }));

export default function WordGoPage() {
    return <Catch pack={(PACK as unknown as { id: string }).id} words={WORDS} solo />;
}
