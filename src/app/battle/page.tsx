import type { Metadata } from 'next';
import Battle from './Battle';

/** 人と人の英語バトルの入口。「戦う」を押すと、待っている人の席に座る。いなければ自分が待つ(/battle/seat)。 */
export const metadata: Metadata = {
    title: '英語でバトルしようぜ | WORD DUEL',
    description: '押すと、いま待っている人と英単語のカード対戦が始まる。登録なし・無料。札はこちらで配る。',
    alternates: { canonical: 'https://www.toniolab.com/battle' },
    openGraph: { title: '英語でバトルしようぜ', description: '押すと、いま待っている人と始まる。登録なし・無料。', images: ['https://www.toniolab.com/battle/og.jpg'] },
    twitter: { card: 'summary_large_image', images: ['https://www.toniolab.com/battle/og.jpg'] },
};

export default function Page() {
    return <Battle />;
}
