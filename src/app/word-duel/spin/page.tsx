import type { Metadata } from 'next';
import Spin from './Spin';

/**
 * WORD DUEL 単語スロット(試作)。本人(2026-12-08)「なぜ人はパチンコを何時間も打ち続けるの？ガチャ要素だよね？」。
 * 単語を1つ当てる = 1回まわす。抽選・リーチ・大当たり・確変・天井。外した語は「リベンジ」で戻ってきて、当てるとリーチ確定。
 * 台帳は iwasaki の claudedocs/word-duel-rpg-plan.md「続き20」。
 */
const SITE = 'https://www.toniolab.com';
const title = 'WORD DUEL 単語スロット | TOEIC L&R 頻出990語';
const description = '単語を1つ当てるたびに、1回まわる。3つそろえば、モンスターが出てくる。登録なし・無料。';
export const metadata: Metadata = {
    title, description, robots: { index: false, follow: false },
    openGraph: { title, description, url: `${SITE}/word-duel/spin`, images: [{ url: `${SITE}/duel/lp/og-quest.jpg`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE}/duel/lp/og-quest.jpg`] },
};
export default function Page() { return <Spin />; }
