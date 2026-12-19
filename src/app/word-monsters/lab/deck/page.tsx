import type { Metadata } from 'next';
import Deck from './Deck';

/** 言葉の札で 組む旅(試作 2026-12-18)。/word-monsters/lab/deck。中身は engine.ts、画面は Deck.tsx */
export const metadata: Metadata = { title: '言葉の札で 組む旅 | WORD MONSTERS 試作', robots: { index: false } };
export default function DeckPage() { return <Deck />; }
