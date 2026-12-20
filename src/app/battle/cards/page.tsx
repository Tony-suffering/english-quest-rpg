import type { Metadata } from 'next';
import Cards from './Cards';

/** カード対戦(WORD DUEL)の、だれでも入れる席。相棒バトル(/battle)の脇に置く。 */
export const metadata: Metadata = { title: 'カードで戦う | WORD DUEL', description: '英単語のカード対戦。押すと、いま待っている人と始まる。登録なし・無料。', alternates: { canonical: 'https://www.toniolab.com/battle/cards' } };

export default function Page() {
    return <Cards />;
}
