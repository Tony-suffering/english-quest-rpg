import type { Metadata } from 'next';
import Dig from './Dig';

/** 叫んで掘れ(2026-12-17)。/word-monsters/dig。WORD MONSTERS の縦穴。単体でも遊べる。中身は engine.ts、画面は Dig.tsx */
const title = '叫んで掘れ | WORD MONSTERS', description = '英語を叫ぶと、地面が抜ける。静けさから逃げながら、地の底に沈んだ990の言葉を取り戻す。無料・登録なし。';
export const metadata: Metadata = {
    title, description,
    openGraph: { title, description, url: 'https://www.toniolab.com/word-monsters/dig', images: [{ url: 'https://www.toniolab.com/duel/dig/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description },
};
export default function DigPage() { return <Dig />; }
