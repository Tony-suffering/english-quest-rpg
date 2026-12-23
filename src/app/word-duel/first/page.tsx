import type { Metadata } from 'next';
import First from './First';
import Rush from './Rush';

/** 最初の90秒(Rush.tsx)。仲間・レベルアップ・進化・言葉を 休みなく。1版め(First.tsx、3問で1勝)は ?old */
export const metadata: Metadata = {
    title: 'WORD MONSTERS | 覚えた英語が、この子の技になる',
    description: '相棒を1体えらんで、知っている英単語を当てる。相棒がその英語を叫んで撃つ。登録なし・無料、最初の進化まで1分。',
    alternates: { canonical: 'https://www.toniolab.com/word-duel/first' },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
    return 'old' in await searchParams ? <First /> : <Rush />;
}
