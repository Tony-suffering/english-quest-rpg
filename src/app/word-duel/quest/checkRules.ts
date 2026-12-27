/**
 * 旅の最初の力だめしと、王城までの難しさの決まり(2026-12-27 本人「最初に確認して王城までの難易度をきめるんでしょ？」)。
 *
 * それまでは 土地の点数が そのまま単語の帯の下限だった(時計塔 = 700点の語)。500点の人も 時計塔では 700点の語しか出ず、1時間かかっていた。
 * いまは 測った帯から始めて、旅の間に 2段だけ上がる。
 */
export const BANDS = [500, 600, 700, 800, 900];
/** 土地ごとに 何段上げるか: 森 0 / 港 0 / 時計塔 1 / 雪の峠 1 / 王城 2 */
const STEP = [0, 0, 1, 1, 2];

/** 測った帯の人に、その土地で出す言葉の帯。奥の場所(501 など)も その土地として数える */
export const planBand = (level: number, land: number) => {
    const at = Math.max(0, BANDS.indexOf(level)), i = Math.min(4, Math.max(0, Math.floor(land / 100) - 5));
    return BANDS[Math.min(4, at + STEP[i])];
};

/** 1つの帯で ASK問。MISS回 外したら そこで終わり。通った いちばん上の帯から始まる */
export const ASK = 5, MISS = 2;
export type CheckState = { band: number; ok: number; ng: number; n: number; result?: number };
export const newCheck = (): CheckState => ({ band: 500, ok: 0, ng: 0, n: 0 });
export function answerCheck(c: CheckState, ok: boolean): CheckState {
    const s = { ...c, ok: c.ok + (ok ? 1 : 0), ng: c.ng + (ok ? 0 : 1), n: c.n + 1 }, i = BANDS.indexOf(c.band);
    if (s.ng >= MISS) return { ...s, result: BANDS[Math.max(0, i - 1)] };
    if (s.ok > ASK - MISS) return i === BANDS.length - 1 ? { ...s, result: c.band } : { band: BANDS[i + 1], ok: 0, ng: 0, n: s.n };
    return s;
}
