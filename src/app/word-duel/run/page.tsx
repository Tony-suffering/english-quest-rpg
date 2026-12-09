import type { Metadata } from 'next';
import Run from './Run';

/**
 * 言葉の塔(WORD DUEL のローグライク)。本人(2026-12-09)「バラトロのようなローグライクがいいのでは？ ショップとかもつくれば毎回違うようになるでしょ？」。
 * 台帳は iwasaki の claudedocs/word-duel-rpg-plan.md「続き57」。
 */
const SITE = 'https://www.toniolab.com';
const title = '言葉の塔 | WORD DUEL ・ TOEIC 単語のローグライク';
const description = '手札の英単語で役を作って、意味を当てた札だけが力になる。勝てば店でお守りを買って、8階の主まで登る。登録なし・無料。';
export const metadata: Metadata = {
    title, description, robots: { index: false, follow: false },
    openGraph: { title, description, url: `${SITE}/word-duel/run`, images: [{ url: `${SITE}/duel/lp/og-quest.jpg`, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [`${SITE}/duel/lp/og-quest.jpg`] },
};
export default function Page() { return <Run />; }
