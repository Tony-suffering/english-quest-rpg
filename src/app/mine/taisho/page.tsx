import type { Metadata } from 'next';
import { Shippori_Mincho, Cormorant_Garamond } from 'next/font/google';
import MineApp, { type MineData } from '../MineApp';
import DATA from '@/data/english/mine/taisho.json';

/**
 * その人専用のアプリの見本: /mine/taisho
 *
 * 架空の寿司屋の大将が AI と話した聞き取りの記録から、その人だけのために組んだアプリ。
 * カード20枚(絵と声つき)・営業中(お客さんの声に一言で返すゲーム)・映画・聞き取りの記録。
 * 中身は src/data/english/mine/taisho.json、絵と声は public/mine/taisho(scripts/mine-generate.mjs)。
 * 通信しない。進み具合は端末の中だけ。大将は実在しない(画面にもそう書いてある)。
 */

const mincho = Shippori_Mincho({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-mine-ja', display: 'swap', preload: false });
const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], style: ['normal', 'italic'], variable: '--font-mine-en', display: 'swap', preload: false });

export const metadata: Metadata = {
    title: '大将の英語 | 鮨 まこと',
    description: 'カウンターの中から言う一言だけを集めた、大将ひとりのための英語アプリ(見本)。',
    robots: { index: false, follow: false },
};

export default function TaishoPage() {
    return (
        <div className={`${mincho.variable} ${serif.variable}`}>
            <MineApp data={DATA as unknown as MineData} />
        </div>
    );
}
