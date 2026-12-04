import type { Metadata } from 'next';
import { Shippori_Mincho, Cormorant_Garamond } from 'next/font/google';
import StartGuide from './StartGuide';

/**
 * 「自分専用の英語アプリ」を作ってほしい人の手順: /mine/start
 *
 * 見本を触る → 手を挙げる → 自分の AI に聞き取りの文を貼って話す → シートを送る → アプリが届く → 30日。
 * 上から順にたどるだけで終わるように、1歩ずつ「やること」と「画面に出るもの」を書いてある。
 * AI に貼る文は src/data/english/mine/hearing-brief.ts。通信しない。印は端末の中だけ。
 */

const mincho = Shippori_Mincho({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-mine-ja', display: 'swap', preload: false });
const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], style: ['normal', 'italic'], variable: '--font-mine-en', display: 'swap', preload: false });

export const metadata: Metadata = {
    title: 'あなた専用の英語アプリができるまで',
    description: '見本を触る、手を挙げる、自分の AI と30分話す、送る。上から順にたどるだけの手順。',
    robots: { index: false, follow: false },
};

export default function MineStartPage() {
    return (
        <div className={`${mincho.variable} ${serif.variable}`}>
            <StartGuide />
        </div>
    );
}
