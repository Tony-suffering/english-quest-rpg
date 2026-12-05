import type { Metadata } from 'next';
import TakamaroApp, { type TakamaroData } from './TakamaroApp';
import DATA from '@/data/english/mine/takamaro.json';

/**
 * その人専用のアプリ 1人目: /mine/takamaro
 *
 * 本人が自分の AI と話した聞き取りシートから組んだ。スキル20枚(アニメの絵と声)と、段が上がる「星見の塔」。
 * 中身は src/data/english/mine/takamaro.json、絵と声は public/mine/takamaro(scripts/mine-generate.mjs)。
 * 本名と仕事の話はどこにも書かない。呼び名だけ。検索には出さない。
 */

export const metadata: Metadata = {
    title: 'たかまろの英語',
    description: 'たかまろさん1人のために作った英語アプリ。',
    robots: { index: false, follow: false },
};

export default function TakamaroPage() {
    return <TakamaroApp data={DATA as unknown as TakamaroData} />;
}
