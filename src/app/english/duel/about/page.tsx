import { redirect } from 'next/navigation';

/** 売り場は /word-duel に移した(/english の枠の外。枠の読み込みを待たずに出る) */
export default function WordDuelAboutMoved() {
    redirect('/word-duel');
}
