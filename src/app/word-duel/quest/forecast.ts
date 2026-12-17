/**
 * TOEIC の予想スコア (2026-12-17)。
 * 旅で当てた言葉・外した言葉、単語帳の「知ってる / 知らない」、SCOREPASS の模試の答えを、
 * 全部 同じ目盛り (実力 θ、項目反応理論) に乗せて 1つの点にする。
 *   - 言葉 1語 = 1問。帯 B の言葉は「合計 B 点の人が 7 割知っている」難しさ
 *   - 戦いで当てた = 本物の答え (重さ 1)。単語帳の自己申告は 重さ 0.4
 *   - 模試は 1問ずつの難しさで そのまま足す (いちばん重い材料)
 * 記録は全部この端末の中。とにおラボの模試と旅は同じ場所 (www.toniolab.com) なので、同じ記録を読む。
 */
import { estimate, formResponses, loadFormResults, thetaForTotal, wordItem, p3, type Estimate, type Response } from '@/components/toeic/toeicIrt';
import { loadStars, loadResp } from './wordStars';
import { readBook, type BookWord } from './WordBook';

export interface Forecast extends Estimate {
    words: number;          // 材料になった言葉の数
    exam: number;           // 材料になった模試の問題の数
    to730: BookWord[];      // 730 に届くまでに、まだ持っていない言葉 (やさしい順)
    gain: number;           // to730 の先頭20語を覚えたときの 予想の伸び
}

export function forecast(words: BookWord[]): Forecast {
    const stars = loadStars(), book = readBook(), log = loadResp();
    const resp: Response[] = [];
    const known = new Set<string>();
    let nWords = 0;
    for (const w of words) {
        const item = wordItem(w.b);
        const s = (stars[w.i] || []).length, [ok, miss] = log[w.i] || [0, 0], m = book.m[w.i];
        const hits = Math.max(s, ok);
        if (hits) resp.push({ item, ok: true, w: Math.min(3, hits) });
        if (miss) resp.push({ item, ok: false, w: Math.min(3, miss) });
        if (!hits && !miss && m !== undefined) resp.push({ item, ok: m === 1, w: 0.4 });
        if (hits || miss || m !== undefined) nWords++;
        if (hits || m === 1) known.add(w.i);
    }
    // 言葉は互いに似ているので、990語ぜんぶ答えても 模試60問ぶんより重くしない
    const sumW = resp.reduce((n, r) => n + (r.w ?? 1), 0);
    if (sumW > 60) for (const r of resp) r.w = (r.w ?? 1) * 60 / sumW;
    const exam = formResponses(loadFormResults());
    const e = estimate([...resp, ...exam]);
    // 730 点の人が 7 割以上知っている言葉で、まだ持っていないもの
    const t730 = thetaForTotal(730);
    const to730 = words.filter(w => !known.has(w.i) && p3(wordItem(w.b), t730) >= 0.7).sort((a, b) => a.b - b.b);
    const plus = to730.slice(0, 20).map(w => ({ item: wordItem(w.b), ok: true }) as Response);
    const gain = plus.length ? Math.max(0, estimate([...resp, ...exam, ...plus]).total - e.total) : 0;
    return { ...e, words: nWords, exam: exam.length, to730, gain };
}

/** θ の人が その言葉を知っている見込み (0〜1)。言葉の札に出す */
export const knowChance = (theta: number, band: number) => p3(wordItem(band), theta);
