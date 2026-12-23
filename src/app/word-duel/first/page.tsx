import type { Metadata } from 'next';
import { preload } from 'react-dom';
import Entry from './Entry';

/** 最初の90秒(Rush.tsx)。仲間・レベルアップ・進化・言葉を 休みなく。1版め(First.tsx、3問で1勝)は ?old */
export const metadata: Metadata = {
    title: 'WORD MONSTERS | 覚えた英語が、この子の技になる',
    description: '相棒を1体えらんで、知っている英単語を当てる。相棒がその英語を叫んで撃つ。登録なし・無料、最初の進化まで1分。',
    alternates: { canonical: 'https://www.toniolab.com/word-duel/first' },
};

/** 作り置きの頁にして、すぐ返す(前は ?old を見るために 開くたびサーバーで作っていて、返事だけで1秒かかっていた) */
export const dynamic = 'force-static';
export default function Page() {
    preload('/duel/story/o1.webp', { as: 'image', fetchPriority: 'high' });
    return <><style>{'html,body{background:#07050C}'}</style><Entry /></>;
}
