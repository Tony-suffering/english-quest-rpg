import type { Metadata } from 'next';
import FlickLab from './FlickLab';

/**
 * はじく場面(Flick.tsx)だけを、相手・隊・土地を替えながら何度でも触るための場所。
 * どこからもリンクしない。検索にも出さない。本編に戻すかどうかは、本人がここで触って決める。
 */
export const metadata: Metadata = { title: 'WORD DUEL はじく', robots: { index: false, follow: false } };

export default function Page() { return <FlickLab />; }
