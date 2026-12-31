import type { Metadata } from 'next';
import Kane from './Kane';

const title = '英語で撞く、除夜の鐘 | 鐘は世界に1つ、全員で108打', description = '煩悩を1つ、英語で声に出すと、鐘が1打鳴ります。鐘は世界に1つ。全員で108打そろうと、今年見た日本語の動画は全員無罪。登録なし、無料。';
export const metadata: Metadata = {
    title, description, alternates: { canonical: '/muzai/kane' },
    openGraph: { title, description, url: '/muzai/kane', type: 'website', locale: 'ja_JP', images: [{ url: '/muzai/court.jpg', width: 1200, height: 630, alt: '英語で撞く、除夜の鐘' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/muzai/court.jpg'] },
};
export default function Page() { return <Kane />; }
