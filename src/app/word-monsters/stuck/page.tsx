import type { Metadata } from 'next';
import Stuck from './Stuck';

/** つまずき帳 (2026-12-18)。/word-monsters/stuck。単語帳で引っかかった語を打ちこみ、とにおラボの声と模試の問題で出し直す。画面は Stuck.tsx */
const title = 'つまずき帳 | WORD MONSTERS', description = '単語帳で引っかかった語を打ちこむだけ。本物の声と模試の問題で、忘れかけたころに出し直す。1問ごとに TOEIC 予想が動く。無料・登録なし。';
export const metadata: Metadata = {
    title, description,
    openGraph: { title, description, url: 'https://www.toniolab.com/word-monsters/stuck', images: [{ url: 'https://www.toniolab.com/duel/eater/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description },
};
export default function StuckPage() { return <Stuck />; }
