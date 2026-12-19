import type { Metadata } from 'next';
import Hunt from './Hunt';

/** 大物狩り(試作)。/word-monsters/lab/hunt。英単語の札を切ると 意味のとおりの事が起きる。中身は engine.ts、画面は Hunt.tsx */
export const metadata: Metadata = { title: '大物狩り(試作) | WORD MONSTERS', robots: { index: false } };
export default function HuntLabPage() { return <Hunt />; }
