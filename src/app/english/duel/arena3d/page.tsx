import PACK from '@/data/english/duel-words-toeic.json';
import Arena3D, { type ArenaWord } from './Arena3D';

/**
 * WORD DUEL 3Dの対戦(試作)。
 * 本人(2026-12-01)「キャラが3Dになって戦うの」。絵のキャラを本物の3Dモデルにして、骨と動きを付けて、ブラウザの中で殴り合わせる。
 * モデルは Meshy で作った(全身の絵 → 3D → 骨入れ → 動き6つ。作り方は iwasaki 側の scripts/duel-video/make-3d.cjs)。
 * ここは見た目と軽さを確かめる試作。攻撃1回が、単語1枚にあたる(技の名前として単語と意味が出る)。本体の対戦には、まだつないでいない。
 */
export const dynamic = 'force-dynamic';

type W = { id: string; word: string; ja: string; band: number; extra?: boolean };
const CARDS = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra && c.word.length <= 12);

export default function Arena3DPage() {
    const words: ArenaWord[] = [...CARDS].map(c => ({ c, r: Math.random() })).sort((a, b) => a.r - b.r).slice(0, 30).map(x => ({ word: x.c.word, ja: x.c.ja }));
    return <Arena3D words={words} />;
}
