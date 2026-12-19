'use client';

import DuelGame from '../../english/duel/DuelGame';
import PACK from '@/data/english/duel-words-toeic.json';
import type { WordPack } from '@/lib/duel';

/** だれでも入れる席で、相手を待つ側。/battle で「戦う」を押して、待っている人がいなかったときに来る。 */
export default function BattleSeatPage() {
    return <DuelGame pack={PACK as unknown as WordPack} openMatch />;
}
