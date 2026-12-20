import type { Metadata } from 'next';
import Versus from './Versus';

/** 人と人の相棒バトル。相棒を1体さわると、待っている人の席に座る。いなければ自分が待つ。カードの対戦は /battle/cards。 */
export const metadata: Metadata = {
    title: '英語でバトルしようぜ | WORD DUEL',
    description: '相棒を1体さわると、いま待っている人との英語バトルが始まる。当てたほうの相棒が、その英語を叫んで撃つ。登録なし・無料。',
    alternates: { canonical: 'https://www.toniolab.com/battle' },
    openGraph: { title: '英語でバトルしようぜ', description: '相棒を1体さわると、いま待っている人と始まる。登録なし・無料。', images: ['https://www.toniolab.com/battle/og.jpg'] },
    twitter: { card: 'summary_large_image', images: ['https://www.toniolab.com/battle/og.jpg'] },
};

export default function Page() {
    return <Versus />;
}
