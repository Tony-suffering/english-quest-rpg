import type { Metadata, Viewport } from 'next';
import { preload } from 'react-dom';
import KoeSolo from './KoeSolo';

/** 声の国の別の入口。第1部を遊んでいない人が、ここから 第2部・第3部を 最後まで聞ける(短い道は /koe)。検索にも出す */
const title = '声の国｜今夜の海は、静かです。 - WORD MONSTERS';
const description = '音の消えた島に、英語の声だけが瓶で残っている。TOEIC L&R のリスニング形式(Part 1〜4)を、物語の中で聞く。全七夜。無料・登録なし。';
const url = 'https://www.toniolab.com/word-monsters/koe', image = 'https://www.toniolab.com/duel/koe/og.jpg';

export const metadata: Metadata = {
    title, description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#05050E' };

export default function Page() {
    // 入口の絵は 最初の画面の ほとんどを占める。ほかの物より先に読ませる
    preload('/duel/hino/fleet.webp', { as: 'image', fetchPriority: 'high' });
    return <><style>{'html,body{background:#05050E}'}</style><KoeSolo /></>;
}
