import type { Metadata } from 'next';
import Ep from './Ep';

/** 1日1話の縦読み漫画(2026-12-24 試作)。今ある物語の台詞をそのままコマに並べ、消えた言葉を英語で当てると続きが出る。まだ どこからも つないでいない */
export const metadata: Metadata = {
    title: 'WORD MONSTERS 第1話 990番の紙',
    description: '1日1話、3分。消えた言葉を英語で当てると、続きのコマが出る。',
    robots: { index: false },
};

export default function Page() { return <Ep />; }
