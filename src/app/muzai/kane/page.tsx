import type { Metadata } from 'next';
import Kane from './Kane';

const title = '英語で聞く、除夜の鐘 | 煩悩を1つ、英語で1打。見ているだけで108個', description = '大晦日の22時13分から、1分に1打。鐘が鳴るたびに、煩悩が1つ英語になります。108打めは、年が明ける瞬間。開いて、見ているだけ。登録なし、無料。';
export const metadata: Metadata = {
    title, description, alternates: { canonical: '/muzai/kane' },
    openGraph: { title, description, url: '/muzai/kane', type: 'website', locale: 'ja_JP', images: [{ url: '/muzai/court.jpg', width: 1200, height: 630, alt: '英語で聞く、除夜の鐘' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/muzai/court.jpg'] },
};
export default function Page() { return <Kane />; }
