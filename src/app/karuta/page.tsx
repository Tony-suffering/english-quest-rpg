import type { Metadata, Viewport } from 'next';
import { Zen_Maru_Gothic } from 'next/font/google';
import Karuta from './Karuta';

/**
 * えいごかるた(試作): 親子が端末をはさんで向かい合い、英語の声を聞いて絵の札を取る。
 * 本人(2026-12-04)「まったく新しく全部子供向けにしないといけない。親と一緒に遊べるとか。既存のやつを使ったらだめ」。
 * 中身は Karuta.tsx。語は src/data/english/karuta-words.json、絵と声は scripts/karuta-generate.mjs。
 * 記録は端末の中だけ(localStorage の karuta:v1)。
 */
const maru = Zen_Maru_Gothic({ weight: ['500', '700', '900'], subsets: ['latin'], display: 'swap', preload: false });

export const metadata: Metadata = { title: 'えいごかるた', description: 'えいごが きこえたら、えを タッチ。おやこで あそべる えいごの かるた。' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, userScalable: false, themeColor: '#FFFBEB' };

export default function KarutaPage() {
    return <div className={maru.className}><Karuta /></div>;
}
