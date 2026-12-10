/**
 * ガチャの記録(この端末の中だけ。サーバーには送らない)。React に依存しない
 *
 *   duel:gacha:v1  石・印・図鑑(ガチャで出会った子)・乱数の種
 *
 * 石は WORD DUEL の旅で英語を当てるとたまる(Quest.tsx が earnStones を呼ぶ)。お金では買えない
 * ガチャの子は旅の図鑑に「祭壇で出会った」として載る。旅の仲間(party)には入れない
 * (仲間は土地ごとに野原で集めてジムを開ける仕組みなので、ガチャで埋めると旅がこわれる)
 */
import { freshSave, loadSave, type Save } from './engine';

export const STORE_KEY = 'duel:gacha:v1';

export function readGacha(): Save {
    try {
        const s = loadSave(JSON.parse(localStorage.getItem(STORE_KEY) || 'null'));
        if (s) return s;
    } catch { /* 読めなければ新しく始める */ }
    return freshSave((Math.random() * 2 ** 32) >>> 0, 0);
}
export function writeGacha(s: Save) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* 保存できなくても遊べる */ }
}
/** 石を足す(英語を当てた数など)。足したあとの石の数を返す */
export function earnStones(n: number): number {
    const k = Math.max(0, Math.round(n));
    const s = readGacha();
    if (!k) return s.stones;
    const next = { ...s, stones: s.stones + k };
    writeGacha(next);
    return next.stones;
}
/** ガチャで出会った子(図鑑に載せる)。id → 持っている数 */
export function gachaGot(): Record<string, number> {
    return readGacha().got;
}
