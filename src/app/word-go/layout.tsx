import type { Metadata } from 'next';

/** 英単語GO(仮)の題 */
export const metadata: Metadata = {
    title: '英単語GO',
    description: '街に出ている英単語の札を、つかまえて集める。990枚、全部絵柄がちがう。登録なし・無料。',
};

export default function WordGoLayout({ children }: { children: React.ReactNode }) {
    return children;
}
