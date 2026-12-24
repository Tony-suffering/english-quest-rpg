import type { Metadata } from 'next';
import Ep from '../Ep';

/** 1日1話の縦読み漫画 第2話(2026-12-24)。まだ どこからも つないでいない(第1話を読んだ次の日に、第1話の最後から入れる) */
export const metadata: Metadata = {
    title: 'WORD MONSTERS 第2話 百回呼んだ名前',
    description: '1日1話、3分。消えた言葉を英語で当てると、続きのコマが出る。',
    robots: { index: false },
};

export default function Page() { return <Ep ep={2} />; }
