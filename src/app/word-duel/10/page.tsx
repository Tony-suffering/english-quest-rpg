import type { Metadata } from 'next';
import PACK from '@/data/english/duel-words-toeic.json';
import Ten, { type TenQ } from './Ten';

/**
 * WORD DUEL きょうの10問。
 * その日は全員が同じ10問を解く(日付で決まる)。終わると、点と時間が入ったリンクを友だちに送れる。
 * 受け取った人は、同じ10問を解いて勝ち負けがつく。登録なし。記録は端末の中だけ。
 *   ?d=20261130      その日の10問(無ければきょう)
 *   ?v=8-41          送ってきた友だちの記録(8問・41秒)
 * 問題はサーバーで作って渡す(990枚の箱をブラウザに送らない)。
 */
type W = { id: string; word: string; pos: string; ja: string; line: string; lineJa: string; band: number; extra?: boolean };
const CARDS = (PACK as unknown as { cards: W[] }).cards.filter(c => !c.extra);
const BANDS = [500, 600, 700, 800, 900];
const SITE = 'https://www.toniolab.com';

const today = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '');   // 日本時間
const rngOf = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = <T,>(a: T[], r: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function questions(d: string): TenQ[] {
    const r = rngOf(Number(d));
    const out: TenQ[] = [];
    for (const band of BANDS) {
        const inBand = CARDS.filter(c => c.band === band);
        for (const c of shuffle(inBand, r).slice(0, 2)) {
            const same = inBand.filter(x => x.id !== c.id && x.ja !== c.ja && x.pos === c.pos);
            const others = shuffle(same.length >= 3 ? same : inBand.filter(x => x.id !== c.id && x.ja !== c.ja), r).slice(0, 3).map(x => x.ja);
            out.push({ id: c.id, word: c.word, ja: c.ja, line: c.line, lineJa: c.lineJa, band, choices: shuffle([c.ja, ...others], r) });
        }
    }
    return out;
}
const dayOf = (d?: string) => (d && /^20\d{6}$/.test(d) && d <= today()) ? d : today();
const vsOf = (v?: string) => { const m = /^(\d{1,2})-(\d{1,4})$/.exec(v || ''); if (!m) return null; const s = Number(m[1]), t = Number(m[2]); return s <= 10 && t > 0 ? { s, t } : null; };

type SP = Promise<{ d?: string; v?: string }>;
export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
    const sp = await searchParams;
    const vs = vsOf(sp.v);
    const title = vs ? `友だちは10問中${vs.s}問、${vs.t}秒。超えられる？ | WORD DUEL` : 'きょうの10問 | WORD DUEL';
    const description = 'きょうは全員、同じ10問。英単語の意味を選ぶだけ、1分で終わる。登録なし・無料。';
    const img = `${SITE}/word-duel/10/og?d=${dayOf(sp.d)}${vs ? `&v=${vs.s}-${vs.t}` : ''}`;   // 点と時間が入った絵
    return { title, description, openGraph: { title, description, images: [{ url: img, width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', title, description, images: [img] } };
}

export default async function WordDuelTenPage({ searchParams }: { searchParams: SP }) {
    const sp = await searchParams;
    const d = dayOf(sp.d);
    return <Ten d={d} isToday={d === today()} qs={questions(d)} vs={vsOf(sp.v)} />;
}
