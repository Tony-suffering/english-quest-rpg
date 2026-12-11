import type { Metadata } from 'next';
import Gacha from './Gacha';

/** 叡智の祭壇(WORD DUEL のガチャ)。入口は旅の図鑑。検索には出さない */
export const metadata: Metadata = { title: '叡智の祭壇 | WORD MONSTERS', robots: { index: false, follow: false } };
export default function Page() { return <Gacha />; }
