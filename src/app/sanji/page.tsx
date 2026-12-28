import type { Metadata } from 'next';
import MangaMosi from '@/components/toeic/manga/MangaMosi';

const title = '三時の町 | TOEIC形式の200問を、漫画で解く', description = '全員が同じ二時間をくり返している町。返事をすると、その人に色が戻る。TOEIC L&R と同じ形の200問が、1冊の漫画になった。無料・登録なし。';
export const metadata: Metadata = {
    title, description, alternates: { canonical: '/sanji' },
    openGraph: { title, description, url: '/sanji', type: 'website', locale: 'ja_JP', images: [{ url: '/toeic/mosi/og.jpg', width: 1200, height: 630, alt: '三時の町' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/toeic/mosi/og.jpg'] },
};

/** 漫画「三時の町」(2026-12-28)。TikTok などでも手で打てる短い住所。/sanji?q=88 で、その問いの1枚から始まる */
export default function Page() { return <MangaMosi />; }
