import type { Metadata } from 'next';
import { mincho, serif } from './fonts';
import MineShelf from './MineShelf';

/**
 * 「その人専用の英語アプリ」の入口: /mine
 *
 * どんなレベルの人でも歓迎、の呼びかけと、見本の棚。
 * 棚: 大将の英語(大人・仕事) / えいごかるた(子ども・親子、/karuta が出たら自動で開く) / WORD DUEL(ネタ枠、歌の動画つき)。
 * その下に、作者が毎日使っている本物(/english/home)と、作ってもらう手順(/mine/start)。
 */


export const metadata: Metadata = {
    title: 'あなた専用の英語アプリ、作ります',
    description: 'ネイティブを目指す人から、小学生、大人のやり直しまで。1人のために組んだ英語アプリの見本を並べた。',
    robots: { index: false, follow: false },
};

export default function MinePage() {
    return (
        <div className={`${mincho.variable} ${serif.variable}`}>
            <MineShelf />
        </div>
    );
}
