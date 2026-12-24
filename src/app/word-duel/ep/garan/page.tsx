import type { Metadata } from 'next';
import Ep from '../Ep';

/** 漫画「海は、静かですか」前編(声の国・ガランドン。2026-12-25)。台詞は 旅の物語(quest/Garan.tsx)のまま。まだ どこからも つないでいない */
export const metadata: Metadata = {
    title: 'WORD MONSTERS 海は、静かですか 前編',
    description: '3分の漫画。消えた言葉を英語で当てると、続きのコマが出る。',
    robots: { index: false },
};

export default function Page() { return <Ep ep={3} />; }
