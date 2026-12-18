import type { Metadata } from 'next';
import Eater from './Eater';

/** 言葉喰い(2026-12-18)。/word-monsters/eater。模試の Part 5 を1問ずつ戦う。画面は Eater.tsx、問題は public/duel/eater/p5.json */
const title = '言葉喰い | WORD MONSTERS', description = '文から一語を喰う魔物。喰われた言葉を4つから当てて取り戻す。1問ごとに TOEIC 予想が動く。無料・登録なし。';
export const metadata: Metadata = {
    title, description,
    openGraph: { title, description, url: 'https://www.toniolab.com/word-monsters/eater', images: [{ url: 'https://www.toniolab.com/duel/eater/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description },
};
export default function EaterPage() { return <Eater />; }
