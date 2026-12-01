import Figures from './Figures';

/**
 * WORD DUEL フィギュアの棚(試作)。
 * キャラの3Dの像を、指で回して眺める。糸(覚えた言葉)がたまると、次の像が棚に並ぶ。
 * 本人(2026-12-01)「(3Dの対戦は)商品レベルにはなかなかならない。でもあきらめない。使い道があるはず」→ 止まっている像と、一瞬の決めポーズに使う。
 */
export const metadata = { title: 'フィギュアの棚 | WORD DUEL' };

export default function FiguresPage() {
    return <Figures />;
}
