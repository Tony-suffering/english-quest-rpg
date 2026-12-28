import type { Metadata } from 'next';
import Sion from './Sion';

const title = 'シオンの書庫 | 英文を1つ、毎日直してくれる人', description = '英語のコーチ、シオンが、あなたの英文を1つだけ直します。つまずいたところを覚えていて、次に来た日に、別の文で聞いてくれます。登録なし、無料。';
export const metadata: Metadata = {
    title, description, alternates: { canonical: '/sion' },
    openGraph: { title, description, url: '/sion', type: 'website', locale: 'ja_JP', images: [{ url: '/sion/og.jpg', width: 1200, height: 630, alt: 'シオンの書庫' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/sion/og.jpg'] },
};
export default function Page() { return <Sion />; }
