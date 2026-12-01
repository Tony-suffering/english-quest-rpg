import PACK from '@/data/english/duel-words-toeic.json';
import Rush, { type RushQ } from './Rush';

/**
 * WORD DUEL 1分勝負(試作)。
 * 本人(2026-12-01)「なんかつまんないんだよなあ、ゲームがまだ」→ 足すのをやめて、1分で終わる1本を芯にする案の試作。
 * 言葉が1枚ずつ迫ってくる。意味を2択で斬る。速いほど点が高い。外すと時間が減る。だんだん速くなる。
 * 並びは日付で決まる(その日は全員同じ)。やさしい帯から始まって、8枚ごとに1段むずかしくなる。
 * 問題はサーバーで作って渡す(990枚の箱をブラウザに送らない)。iwasaki とトニオラボで同じファイルを置く。
 */
export const dynamic = 'force-dynamic';

type W = { id: string; word: string; pos: string; ja: string; band: number; extra?: boolean };
const CARDS = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra);
const BANDS = [500, 600, 700, 800, 900];
const today = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '');   // 日本時間
const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = <T,>(a: T[], r: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function questions(d: string): RushQ[] {
    const r = rngOf(Number(d) + 7);
    const per = BANDS.map(band => shuffle(CARDS.filter(c => c.band === band), r));
    const out: RushQ[] = [];
    // 8枚ずつ、やさしい帯から。5つの帯を1周したら、また頭から(次の8枚)
    for (let lap = 0; lap < 4; lap++) for (let b = 0; b < BANDS.length; b++) for (const c of per[b].slice(lap * 8, lap * 8 + 8)) {
        const same = per[b].filter(x => x.id !== c.id && x.ja !== c.ja && x.pos === c.pos);
        const wrong = (same.length ? same : per[b].filter(x => x.id !== c.id && x.ja !== c.ja))[Math.floor(r() * (same.length || per[b].length - 1))].ja;
        out.push({ id: c.id, word: c.word, ja: c.ja, wrong, band: c.band, left: r() < 0.5 });
    }
    return out;
}

export default function RushPage() {
    const d = today();
    return <Rush day={d} qs={questions(d)} />;
}
