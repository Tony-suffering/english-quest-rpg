import type { Metadata } from 'next';
import Story from './Story';
export const metadata: Metadata = { title: '物語 | WORD MONSTERS', description: '旅の物語だけを、英語の問題なしで通して見る。', robots: { index: false, follow: false } };
export default function StoryPage() { return <Story />; }
