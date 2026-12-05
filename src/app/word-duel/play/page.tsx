import type { Metadata } from 'next';
import PACK from '@/data/english/duel-words-toeic.json';
import { wordSpec, type WordCard } from '@/lib/duel';
import Play, { type C } from './Play';

/**
 * WORD DUEL 最初の3戦。リンクを開いて1回押すと、1戦目が始まる。
 * 本編(/english/duel)とは別の、軽い入口。動画・物語・最初のテストは無い。
 *   1戦目: 1枚対1枚。意味を当てると攻撃
 *   2戦目: 2枚出す。相手の場が空いたら本体をたたく
 *   3戦目: 格上に負けかける → 助っ人が全部たおす
 * どこまで進んだ人が何人いるかは /duel-count に段の名前(mvp_*)だけ送る。見るのは /word-duel/play/stats?k=<LIFE_ADMIN_TOKEN>
 * 問題(4択)はここで作って渡す(990枚の箱をブラウザに送らない)。
 */
type W = WordCard & { band: number };
const ALL = (PACK as unknown as { cards: W[] }).cards;
const CARDS = ALL.filter(c => !c.extra);
const SITE = 'https://www.toniolab.com';

const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = <T,>(a: T[], r: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const R = rngOf(20261205);
/** 4択は、同じ点数帯・同じ品詞からえらぶ */
function toC(c: W): C {
    const inBand = CARDS.filter(x => x.band === c.band && x.id !== c.id && x.ja !== c.ja);
    const same = inBand.filter(x => x.pos === c.pos);
    const others = shuffle(same.length >= 3 ? same : inBand, R).slice(0, 3).map(x => x.ja);
    return { id: c.id, word: c.word, ja: c.ja, line: c.line, lineJa: c.lineJa, band: c.band, choices: [c.ja, ...others], spec: wordSpec(c, ALL.indexOf(c)) };   // spec = 本編の札と同じ値(枠の色・番号・画風)
}
const by = (id: string) => toC(CARDS.find(c => c.id === id) as W);

// 3戦で出る札は決めてある
const FIXED = {
    a: by('tw008'),        // deadline
    b: by('tw043'),        // colleague
    c: by('tw283'),        // estimate
    e1: by('tw007'),       // invoice
    e2: by('tw010'),       // warranty
    e3: by('tw009'),       // refund
    boss1: by('tw054'),    // formidable
    boss2: by('tw053'),    // inevitable
    helper: by('tw265'),   // unprecedented
};
const USED = new Set(Object.values(FIXED).map(c => c.id));
// 3戦のあとの札: 5つの点数帯から14枚ずつ(名詞と形容詞)。知らない言葉でデッキを作るのと、4戦目からの相手に使う
const POOL = [500, 600, 700, 800, 900].flatMap(b => shuffle(CARDS.filter(c => c.band === b && !USED.has(c.id) && (c.pos === 'noun' || c.pos === 'adjective')), R).slice(0, 14)).map(toC);

const title = 'WORD DUEL | 遊ぶだけで、TOEIC単語が身につく';
const description = '英単語の意味を当てると攻撃。3戦で5分。登録なし・インストールなし・無料。';
const img = `${SITE}/duel/lp/og-play.jpg`;   // 実際の対戦の画面を写した絵
export const metadata: Metadata = {
    title, description,
    openGraph: { title, description, url: `${SITE}/word-duel/play`, images: [{ url: img, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
};

export default function WordDuelPlayPage() {
    return <Play fixed={FIXED} pool={POOL} />;
}
