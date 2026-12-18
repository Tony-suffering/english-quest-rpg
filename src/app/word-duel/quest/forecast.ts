/**
 * TOEIC の予想スコア (2026-12-17)。
 * 旅で当てた言葉・外した言葉、単語帳の「知ってる / 知らない」、SCOREPASS の模試の答えを、
 * 全部 同じ目盛り (実力 θ、項目反応理論) に乗せて 1つの点にする。
 *   - 言葉 1語 = 1問。帯 B の言葉は「合計 B 点の人が 7 割知っている」難しさ
 *   - 戦いで当てた = 本物の答え (重さ 1)。単語帳の自己申告は 重さ 0.4
 *   - 模試は 1問ずつの難しさで そのまま足す (いちばん重い材料)
 * 記録は全部この端末の中。とにおラボの模試と旅は同じ場所 (www.toniolab.com) なので、同じ記録を読む。
 */
import { estimate, thetaForTotal, wordItem, p3, type Estimate, type Response } from '@/components/toeic/toeicIrt';
import { measure } from '@/components/toeic/scoreMeter';
import type { BookWord } from './WordBook';

export interface Forecast extends Estimate {
    words: number;          // 材料になった言葉の数
    exam: number;           // 材料になった模試の問題の数
    to730: BookWord[];      // 730 に届くまでに、まだ持っていない言葉 (やさしい順)
    gain: number;           // to730 の先頭20語を覚えたときの 予想の伸び
}

/** 2026-12-18 から、材料はサイト全体 (scoreMeter.ts) から集める。旅の外で当てた言葉も、ここに効く */
export function forecast(words: BookWord[]): Forecast {
    const m = measure();
    // 730 点の人が 7 割以上知っている言葉で、まだ持っていないもの
    const t730 = thetaForTotal(730);
    const to730 = words.filter(w => !m.known.has(w.i) && p3(wordItem(w.b), t730) >= 0.7).sort((a, b) => a.b - b.b);
    const plus = to730.slice(0, 20).map(w => ({ item: wordItem(w.b), ok: true }) as Response);
    const gain = plus.length ? Math.max(0, estimate([...m.resp, ...plus]).total - m.total) : 0;
    return { ...m, to730, gain };
}

/** θ の人が その言葉を知っている見込み (0〜1)。言葉の札に出す */
export const knowChance = (theta: number, band: number) => p3(wordItem(band), theta);
