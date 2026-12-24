/**
 * リスニングの見積もり。この入口だけの数で出す。旅と共用の予想(scoreMeter.ts の toeic:items:v1)には 入れない。
 *
 * なぜ分けるか: あの予想は Reading の問題で作った物差しで、聞く問題の難しさは まだ測っていない。
 * 仮の難しさで混ぜると、第1部を遊んでいる人の予想まで動く。聞く力の数は 別に持つ。
 *
 * 数えるのは「本番に近い形式の問い(模試10 の Part 1〜4)を 初めて聞いて、聞き直さずに選んだ 最初の答え」だけ。
 * 本番の音声は 一度しか流れない。聞き直して当てた答えは 日誌には数えるが、ここには 当たりとして入れない。
 * 出し方(仮): Part ごとの「一度で聞き取れた割合」を 本番の問題数の比(6・25・39・30)で 100問あたりに直し、
 * 自作模試の換算表(toeicIrt.ts の convertListening)で 5〜495 に読みかえて、幅で出す。真ん中の1点は出さない。
 * 問題の難しさを測っていないので、本番より やさしければ高く、難しければ低く出る。日誌の「この数字について」に 同じ事を書いてある。
 *
 * 言いすぎない・追い出さないための 4つの止め(上から順に当てはめる):
 *   few   問数が BAND_FROM に届かない → 出さない
 *   one   Part が1つしか入っていない(第一夜で 瓶を多く使った人)→ 出さない。Part 2 だけの数を 開いて3分で見せない
 *   thin  幅の下の端が FLOOR(100問あたり 30)より下 → 幅は出さず、一度で聞き取れた数だけ言う。
 *         3〜4択を当てずっぽうで選んだ時の正答数(25〜33)より下は、聞く力の話ではない(全部 聞き直して当てた人に「5〜65」と出ていた)
 *   floor 幅の上の端が CEIL(85)を越える → 上の端は言わず、「◯ 以上」だけ。数問ぜんぶ当てただけの人に 495 を見せない。
 *         言うのは、同じ幅の帯を CEIL に当てた時の下の端(CEIL − 2×spread)。range との境で つながり、当たりが増えて 数が下がる事は無い
 */
import { convertListening } from '@/components/toeic/toeicIrt';
import { partOf } from './save';

/** 本番の問題数(Part 1〜4)。合わせて 100 */
const WEIGHT = [6, 25, 39, 30] as const;
/**
 * これより少ない間は 幅を出さない。第二夜を聞き終えた所で 数えた問いは 8問以上になる
 * (第一夜は 3〜11問。第一夜で2本外した人は 第二夜が1束 = 3問で終わる事があり、5 + 3 = 8。負けずに いちばん早く抜けた人は 3 + 6 = 9)。
 * 全員に 第二夜の日誌で出るように 8 から(第三夜と第四夜は 見積もりを出さないので、ここで出ないと 第五夜まで遅れる)
 */
export const BAND_FROM = 8;
/** 上の端が これ(100問あたりの正答数)を越えたら、上の端は言わない */
export const CEIL = 85;
/** 下の端が これより下なら、幅を出さない */
export const FLOOR = 30;
/** 見積もりを出す夜(本番に近い形式の夜)。第三夜と第四夜は 本番に無い形なので、その夜の数だけ出す */
export const SCORED = [1, 2, 5, 6, 7];

/**
 * n = 数えた問い / k = そのうち 一度で聞き取れた数 / state = 出し方(上の説明)。
 * low〜high = リスニングの幅(5〜495)。range の時だけ 両方入る。floor の時は low だけ(「low 以上」)。ほかは 0
 */
export type Band = { n: number; k: number; state: 'few' | 'one' | 'thin' | 'range' | 'floor'; low: number; high: number };

/** heard = 問いの鍵 → 1(一度で聞き取れた)/ 0(聞き直した・外した)。鍵ごとに 最初の1回だけ入っている */
export function bandOf(heard: Record<string, 0 | 1>): Band {
    const per = [0, 1, 2, 3].map(() => ({ n: 0, k: 0 }));
    let n = 0, k = 0;
    for (const [key, v] of Object.entries(heard)) { const p = partOf(key); if (!p) continue; per[p - 1].n++; per[p - 1].k += v ? 1 : 0; n++; k += v ? 1 : 0; }
    const none = { n, k, low: 0, high: 0 };
    if (n < BAND_FROM) return { ...none, state: 'few' };
    if (per.filter(x => x.n > 0).length < 2) return { ...none, state: 'one' };
    // 全体の割合。全問当てた人・全問外した人でも 幅が つぶれないように、当たりと外れを 2問ずつ足しておく
    const all = (k + 2) / (n + 4);
    // Part ごとの割合。問数が少ない Part は 全体の割合に寄せる(まだ1問も無い Part は 全体の割合そのもの)
    const raw = per.reduce((s, x, i) => s + WEIGHT[i] * ((x.k + 2 * all) / (x.n + 2)), 0);
    // 問数が少ないあいだは 幅が広い(割合の ばらつき ±1つ分)
    const spread = Math.sqrt(all * (1 - all) / (n + 4)) * 100;
    const read = (x: number) => convertListening(Math.min(100, Math.max(0, x))).mid;
    if (raw - spread < FLOOR) return { ...none, state: 'thin' };
    if (raw + spread > CEIL) return { ...none, state: 'floor', low: read(CEIL - 2 * spread) };
    return { n, k, state: 'range', low: read(raw - spread), high: read(raw + spread) };
}
