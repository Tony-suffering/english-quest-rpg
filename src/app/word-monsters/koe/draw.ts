/**
 * 7つの夜の問題の引き方。旅(quest/Quest.tsx の koeDraw 〜 koriDraw、1370〜1381行)と同じ選び方を、ここに写してある。
 * 旅は 出した問題を save.qdone で覚える。ここは 別の入口の保存(used)を見る。Quest.tsx は 旅の全部が入った重い部品なので、ここからは読みこまない。
 * 読む束も 旅と同じ: /quest/listen.json(模試10の Part 1〜4)・/quest/oto.json・/quest/disc.json。
 */
import { readPack } from '../../word-duel/quest/pack';
import type { KoeQ } from '../../word-duel/quest/Koe';
import type { RaiSet } from '../../word-duel/quest/Rai';
import type { OtoQ } from '../../word-duel/quest/Oto';
import type { Disc } from '../../word-duel/quest/Chiku';
import type { Look } from '../../word-duel/quest/Garan';
import type { Reply } from '../../word-duel/quest/Hino';
import type { Cast } from '../../word-duel/quest/Kori';
import { ZERO_K } from './zero-audio';

type Listen = { p1: Look[]; p2: KoeQ[]; p34: RaiSet[] };
/** 聞く問題の束(1回だけ読む。つながりが切れた時のやり直しは readPack がやる) */
export const loadListen = () => readPack<Listen>('/quest/listen.json');

const mix = <T>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** まだ出していない物を先に、出した物を後ろに */
const newFirst = <T extends { k: string }>(a: T[], d: string[]): T[] => [...a.filter(x => !d.includes(x.k)), ...a.filter(x => d.includes(x.k))];

/**
 * used = いままでに出した問題の鍵(呼ばれた時の いちばん新しい物を返す)/ onDraw = 引くたびに呼ぶ。
 * 部品は 負けたあとのやり直しで もう一度 引くので、入口の側は onDraw で 負けを数える。
 */
export function makeDraws(used: () => string[], onDraw: () => void) {
    return {
        /** 第一夜 ナカヌガ: Part 2 から 瓶5本。初めての時の1本めは、入口のすぐあとで拾った瓶と同じ問い(最初の瓶では 問いだけを聞いている) */
        koe: async (): Promise<KoeQ[]> => {
            onDraw();
            const l = await loadListen(), d = used(), rest = newFirst(mix(l.p2), d), z = d.includes(ZERO_K) ? undefined : l.p2.find(x => x.k === ZERO_K);
            return (z ? [z, ...rest.filter(x => x !== z)] : rest).slice(0, 5);
        },
        /** 第二夜 ライゴク: Part 3 の会話から 3本(1本に3問)。旅は Part 4 も混ぜるが、ここは 日誌に「Part 3」と書くので 会話だけにする(Part 4 は 第七夜) */
        rai: async (): Promise<RaiSet[]> => { onDraw(); const l = await loadListen(), p3 = l.p34.filter(x => x.k.includes('-p3-')); return newFirst(mix(p3.length >= 3 ? p3 : l.p34), used()).slice(0, 3); },
        /** 第三夜 オトヌキ: 短い文から始めて、だんだん長く。同じ音からは1つだけ */
        oto: async (): Promise<{ list: OtoQ[]; noise: string[] }> => {
            onDraw();
            const all = await readPack<OtoQ[]>('/quest/oto.json'), pool = newFirst(mix(all), used());
            const list: OtoQ[] = [];
            for (const [lo, hi, n] of [[4, 5, 3], [6, 7, 1], [6, 9, 2]]) { let k = 0; for (const x of pool) { if (k >= n) break; if (x.w.length < lo || x.w.length > hi || list.some(y => y.au === x.au)) continue; list.push(x); k++; } }
            return { list, noise: mix([...new Set(all.filter(x => !list.includes(x)).flatMap(x => x.w))].filter(x => /^[a-z']{2,7}$/.test(x))).slice(0, 60) };
        },
        /** 第四夜 チクオンジ: まだ かけていないレコードを1枚 */
        chiku: async (): Promise<Disc> => { onDraw(); const all = await readPack<Disc[]>('/quest/disc.json'), d = used(); return all.find(x => !d.includes(x.k)) || all[0]; },
        /** 第五夜 ガランドン: Part 1 から 写真5枚 */
        garan: async (): Promise<Look[]> => { onDraw(); const l = await loadListen(); return newFirst(mix(l.p1), used()).slice(0, 5); },
        /** 第六夜 ヒノカゲ: 音のひっかけがある Part 2 から5つ(選び方は部品の hinoPick) */
        hino: async (): Promise<Reply[]> => { onDraw(); const [l, m] = await Promise.all([loadListen(), import('../../word-duel/quest/Hino')]); return m.hinoPick(l.p2, used()); },
        /** 第七夜 コオリノスケ: Part 4 から 放送3つ(選び方は部品の koriPick)。第四夜のレコード(disc-83-85 など)は 同じ放送の音なので、聞いた放送は 後ろに回す */
        kori: async (): Promise<Cast[]> => {
            onDraw();
            const [l, m] = await Promise.all([loadListen(), import('../../word-duel/quest/Kori')]), d = used();
            return m.koriPick(l.p34, [...d, ...d.filter(k => k.startsWith('disc-')).map(k => `t10-p4-${k.slice(5)}`)]);
        },
    };
}
