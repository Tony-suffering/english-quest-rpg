import DuelGame from '../DuelGame';
import PACK from '@/data/english/duel-words-toeic.json';
import type { WordPack } from '@/lib/duel';

// WORD DUEL の友だち対戦の、招待リンクの入口。?room=合言葉 で部屋に入る。登録もデッキもいらない(山札は、部屋を作った側が決めて置いてある)
export const metadata = { title: 'WORD DUEL | 友だち対戦', robots: { index: false, follow: false } };

export default async function WordDuelGuestPage({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
    const { room } = await searchParams;
    const code = (room || '').slice(0, 6) || 'NONE';
    return <DuelGame guestRoom={code} pack={PACK as unknown as WordPack} />;
}
