import wordClash from '@/data/duel-word-clash.json';

/**
 * 選択肢に「もう1つの正解」を出さない(2026-12-16 通しで遊んだら、client の選択肢に「客、顧客」と「顧客、依頼人」が並んでいた)。
 * 似た意味の語の表(duel-word-clash.json)に載っている組と、訳を区切った かたまりが1つでも同じ組は、同じ問いに並べない。
 */
const CLASH = wordClash as Record<string, string[]>;
type W = { i: string; j: string; w?: string };
const chunks = (j: string) => j.split(/[、,，・/／()（）]/).map(t => t.trim()).filter(Boolean);
export const nearWord = (a: W, b: W) => a.i === b.i || a.j === b.j || (!!a.w && a.w === b.w) || !!CLASH[a.i]?.includes(b.i) || !!CLASH[b.i]?.includes(a.i) || chunks(a.j).some(t => chunks(b.j).includes(t));
/** 答え x と、たがいに 近くない語を n 個 */
export function farFrom<T extends W>(x: T, pool: T[], n: number): T[] {
    const out: T[] = [];
    for (const y of pool) { if (out.length >= n) break; if (!nearWord(x, y) && !out.some(o => nearWord(o, y))) out.push(y); }
    return out;
}
