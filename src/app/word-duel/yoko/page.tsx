import type { Metadata } from 'next';
import Yoko from './Yoko';

/** スマホを横に持って遊ぶ版(2026-12-23 本人「せっかくの絵を台無しにしないように 横画面でスマホプレイのほうがいいかね？ そのバージョンも別で」)。縦の版は /word-duel/first に そのまま */
export const metadata: Metadata = { title: 'WORD MONSTERS | 横で遊ぶ', robots: { index: false } };
export const dynamic = 'force-static';
export default function Page() { return <><style>{'html,body{background:#07050C}'}</style><Yoko /></>; }
