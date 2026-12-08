import type { Metadata } from 'next';
import Reel from './Reel';

/**
 * 旅の戦いの演出を、順に流して見るための場所(本人が実機で、目と耳で確かめる用)。
 * どこからもリンクしない。検索にも出さない。
 */
export const metadata: Metadata = { title: 'WORD DUEL 演出', robots: { index: false, follow: false } };

export default function Page() { return <Reel />; }
