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
 */
import { convertListening } from '@/components/toeic/toeicIrt';
import { partOf } from './save';

/** 本番の問題数(Part 1〜4)。合わせて 100 */
const WEIGHT = [6, 25, 39, 30] as const;
/**
 * これより少ない間は 幅を出さない。第二夜を聞き終えた所で 数えた問いは 8〜13問(負けずに いちばん早く抜けた人が 8問 = 第一夜 2 + 第二夜 6)。
 * 10 にしていた時は、いちばん よく聞き取れた人ほど 幅が出るのが 第五夜まで遅れた(第三夜と第四夜は 見積もりを出さない)。全員に 第二夜の日誌で出るように 8 から
 */
export const BAND_FROM = 8;
/** 見積もりを出す夜(本番に近い形式の夜)。第三夜と第四夜は 本番に無い形なので、その夜の数だけ出す */
export const SCORED = [1, 2, 5, 6, 7];

/** n = 数えた問い / k = そのうち 一度で聞き取れた数 / wait = あと何問で出るか(0 = 出ている) / low〜high = リスニングの幅(5〜495) */
export type Band = { n: number; k: number; wait: number; low: number; high: number };

/** heard = 問いの鍵 → 1(一度で聞き取れた)/ 0(聞き直した・外した)。鍵ごとに 最初の1回だけ入っている */
export function bandOf(heard: Record<string, 0 | 1>): Band {
    const per = [0, 1, 2, 3].map(() => ({ n: 0, k: 0 }));
    let n = 0, k = 0;
    for (const [key, v] of Object.entries(heard)) { const p = partOf(key); if (!p) continue; per[p - 1].n++; per[p - 1].k += v ? 1 : 0; n++; k += v ? 1 : 0; }
    if (n < BAND_FROM) return { n, k, wait: BAND_FROM - n, low: 0, high: 0 };
    // 全体の割合。全問当てた人・全問外した人でも 幅が つぶれないように、当たりと外れを 2問ずつ足しておく
    const all = (k + 2) / (n + 4);
    // Part ごとの割合。問数が少ない Part は 全体の割合に寄せる(まだ1問も無い Part は 全体の割合そのもの)
    const raw = per.reduce((s, x, i) => s + WEIGHT[i] * ((x.k + 2 * all) / (x.n + 2)), 0);
    // 問数が少ないあいだは 幅が広い(割合の ばらつき ±1つ分)
    const spread = Math.sqrt(all * (1 - all) / (n + 4)) * 100;
    const read = (x: number) => convertListening(Math.min(100, Math.max(0, x))).mid;
    return { n, k, wait: 0, low: read(raw - spread), high: read(raw + spread) };
}
