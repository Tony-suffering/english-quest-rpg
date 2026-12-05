import type { Metadata } from 'next';
import PACK from '@/data/english/duel-words-toeic.json';
import Game, { type Q } from './Game';

/**
 * スタディモンスター(仮)の試作。2026-12-05。青木の提案(iwasaki の claudedocs/study-monster-aoki-proposal.md)を、15体・土地1つで形にしたもの。
 *   冒険・捕獲・進化・図鑑 = 集めて育てる。戦いは英語の4択。苦手の出し直しと「別の日に当てたら習得」は WORD DUEL から
 *   英語の難しさは話の進み具合と切り離し、直近の正解率で自動で上げ下げする(5段。いまは TOEIC の帯 500〜900 しか問題が無い)
 * 問題はここで作って渡す(990枚の箱をブラウザに送らない)。記録は端末の中だけ。
 */
type W = { id: string; word: string; ja: string; pos: string; band: number; extra?: boolean };
const CARDS = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra && c.pos !== 'phrase');

const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = rngOf(20261206);
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** 4択は、同じ点数帯・同じ品詞からえらぶ(意味がかぶるものは外す) */
function toQ(c: W): Q {
    const same = CARDS.filter(x => x.band === c.band && x.pos === c.pos && x.id !== c.id && x.ja !== c.ja);
    const others = shuffle(same).slice(0, 3);
    return { id: c.id, w: c.word, ja: c.ja, lv: (c.band - 500) / 100, wrongJa: others.map(x => x.ja), wrongEn: others.map(x => x.word) };
}
const POOL: Q[] = [500, 600, 700, 800, 900].flatMap(b => shuffle(CARDS.filter(c => c.band === b)).slice(0, 60)).map(toQ);

export const metadata: Metadata = {
    title: 'スタディモンスター(仮) | 図鑑を埋めていたら、英語ができるようになっていた',
    description: 'モンスターを集めて育てるRPG。戦いは英語の4択。登録なし・インストールなし。試作。',
    robots: { index: false },
};

export default function StudyMonsterPage() {
    return <Game pool={POOL} />;
}
