import type { Metadata } from 'next';

/** WORD DUEL の売り場の題と、SNS に貼ったときの絵 */
export const metadata: Metadata = {
    title: 'WORD DUEL | 990の糸で紡ぐ物語',
    description: 'TOEICの990語を、カードゲームで全部おぼえる。990枚、全部絵柄がちがう。登録なし・インストールなし・無料。',
    openGraph: {
        title: 'WORD DUEL | 990の糸で紡ぐ物語',
        description: 'TOEICの990語を、カードゲームで全部おぼえる。990枚、全部絵柄がちがう。',
        images: [{ url: 'https://www.toniolab.com/duel/lp/og.jpg', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: 'WORD DUEL | 990の糸で紡ぐ物語', description: 'TOEICの990語を、カードゲームで全部おぼえる。990枚、全部絵柄がちがう。', images: ['https://www.toniolab.com/duel/lp/og.jpg'] },
};

export default function WordDuelAboutLayout({ children }: { children: React.ReactNode }) {
    return children;
}
