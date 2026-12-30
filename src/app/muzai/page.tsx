import type { Metadata } from 'next';
import Muzai from './Muzai';

const title = 'YouTube無罪 | 日本語の動画を見た罪悪感を、英語に変える裁判所', description = '日本語のYouTubeを見てしまった夜のための、1分の裁判。動画の中で本当に言った言葉が証拠になって、英語で言えたら無罪です。登録なし、無料。';
export const metadata: Metadata = {
    title, description, alternates: { canonical: '/muzai' },
    openGraph: { title, description, url: '/muzai', type: 'website', locale: 'ja_JP', images: [{ url: '/muzai/court.jpg', width: 1200, height: 630, alt: 'YouTube無罪' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/muzai/court.jpg'] },
};
export default function Page() { return <Muzai />; }
