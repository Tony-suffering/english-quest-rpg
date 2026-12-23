import type { Metadata, Viewport } from 'next';
import Chawan from './Chawan';

/** 第0話「さめた茶碗」。登録なしで だれでも読める。旅の入口へつなぐ */
const title = '第0話「さめた茶碗」 | WORD MONSTERS', description = '森のはずれに、茶碗を焼く人と、言葉を集める人がいた。三分で読める、旅がはじまる前の話。';
const url = 'https://www.toniolab.com/word-monsters/chawan', image = 'https://www.toniolab.com/duel/story/chawan/og.jpg';
export const metadata: Metadata = { title, description, alternates: { canonical: url }, openGraph: { title, description, url, images: [{ url: image, width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', title, description, images: [image] } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0A0810' };

export default function Page() { return <Chawan />; }
