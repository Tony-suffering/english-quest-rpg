'use client';

/**
 * WORD DUEL KIDS(試作): 子ども向けの箱で、同じ対戦を動かす。
 * 本人(2026-12-04)「小学生から高校生までが学べる教材をつくればいい」「まずは MVP を作って見せて」。
 * 中身は src/data/english/duel-words-kids.json(scripts/duel-word-build-kids.cjs が作る。60語、やさしい順の5段)。
 * 記録は、箱ごとに別(端末の中だけ)。能力と呪文は外してある。自分の番を進める「おまかせ」がある。
 */
import DuelGame from '../DuelGame';
import PACK from '@/data/english/duel-words-kids.json';
import type { WordPack } from '@/lib/duel';

export default function WordDuelKidsPage() {
    return <DuelGame pack={PACK as unknown as WordPack} />;
}
