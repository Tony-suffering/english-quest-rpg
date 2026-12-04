import type { Metadata } from 'next';

/** WORD DUEL 公式サイトの題と、SNS に貼ったときの絵 */
const title = 'WORD DUEL 公式サイト | 990の糸で紡ぐ物語';
const description = '英単語カード対戦 WORD DUEL の公式サイト。お知らせ、住人、1日1枚の札引き、主題歌。無料・広告なし・登録なし。';

export const metadata: Metadata = {
    title,
    description,
    openGraph: { title, description, images: [{ url: 'https://www.toniolab.com/duel/lp/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: ['https://www.toniolab.com/duel/lp/og.jpg'] },
};

export default function WordDuelOfficialLayout({ children }: { children: React.ReactNode }) {
    return children;
}
