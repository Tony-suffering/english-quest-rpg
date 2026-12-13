import type { Metadata } from 'next';
import First from './First';

/** 最初の1分: 相棒を1体さわる → 知っている言葉を当てる → 相棒がその英語を叫んで撃つ → 旅へ(First.tsx) */
export const metadata: Metadata = {
    title: 'WORD MONSTERS | 覚えた英語が、この子の技になる',
    description: '相棒を1体えらんで、知っている英単語を当てる。相棒がその英語を叫んで撃つ。登録なし・無料、最初の勝ちまで1分。',
    alternates: { canonical: 'https://www.toniolab.com/word-duel/first' },
};

export default function Page() {
    return <First />;
}
