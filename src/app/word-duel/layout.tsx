import type { Metadata, Viewport } from 'next';

/** WORD DUEL の売り場の題と、SNS に貼ったときの絵 */
export const metadata: Metadata = {
    title: 'WORD DUEL | TOEIC L&R の単語RPG',
    description: '相棒と、TOEIC頻出990語の旅に出る。最初の1戦で、あなたの点数帯が決まる。登録なし・無料。',
    // アプリとして入れられる形(ホーム画面に置くと、枠なしで開く)。Android のストア版も、この同じ一覧を読んで包む
    manifest: '/word-duel.webmanifest',
    icons: { icon: '/word-duel-app/icon-192.png', apple: '/word-duel-app/icon-192.png' },
    appleWebApp: { capable: true, title: 'WORD DUEL', statusBarStyle: 'black-translucent' },
    openGraph: {
        title: 'WORD DUEL | TOEIC L&R の単語RPG',
        description: '相棒と、TOEIC頻出990語の旅に出る。最初の1戦で、あなたの点数帯が決まる。',
        images: [{ url: 'https://www.toniolab.com/duel/lp/og-quest.jpg', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: 'WORD DUEL | TOEIC L&R の単語RPG', description: '相棒と、TOEIC頻出990語の旅に出る。最初の1戦で、あなたの点数帯が決まる。', images: ['https://www.toniolab.com/duel/lp/og-quest.jpg'] },
};

export const viewport: Viewport = { themeColor: '#0B0907' };

export default function WordDuelAboutLayout({ children }: { children: React.ReactNode }) {
    return children;
}
