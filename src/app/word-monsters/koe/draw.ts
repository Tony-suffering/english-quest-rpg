/**
 * 7つの夜の問題の引き方。旅(quest/Quest.tsx の koeDraw 〜 koriDraw)と同じ束から引く。
 * 旅は 出した問題を save.qdone で覚える。ここは 別の入口の保存(used)を見る。Quest.tsx は 旅の全部が入った重い部品なので、ここからは読みこまない。
 * 読む束も 旅と同じ: /quest/listen.json(模試10の Part 1〜4)・/quest/oto.json・/quest/disc.json。
 * 旅と違う所は2つ: 第一夜の瓶は 並びが決まっていて、負けの画面なしで 足していける(FREE_P2)。第三夜は その瓶と同じ音から切った文だけを出す。
 */
import { readPack } from '../../word-duel/quest/pack';
import type { KoeQ } from '../../word-duel/quest/Koe';
import type { RaiSet } from '../../word-duel/quest/Rai';
import type { OtoQ } from '../../word-duel/quest/Oto';
import type { Disc } from '../../word-duel/quest/Chiku';
import type { Look } from '../../word-duel/quest/Garan';
import type { Reply } from '../../word-duel/quest/Hino';
import type { Cast } from '../../word-duel/quest/Kori';

type Listen = { p1: Look[]; p2: KoeQ[]; p34: RaiSet[] };
/** 聞く問題の束(1回だけ読む。つながりが切れた時のやり直しは readPack がやる) */
export const loadListen = () => readPack<Listen>('/quest/listen.json');

/**
 * 第一夜の瓶(模試10 の Part 2 の番号。この順に出す)。最初の5本 → 足りない人に足す5本 → 最後の1本。
 * 11本とも、第六夜のひっかけ(Hino.tsx の ECHO の14本)に使わない瓶。合わせると Part 2 の25本ちょうどで、第六夜の問いを 先に聞かせない。
 * 第三夜(速い声)も この11本の音から切った文だけを出す。問いの頭のかたまり(script.ts の HEAD)も この11本ぶん
 */
export const FREE_P2 = [7, 28, 11, 13, 10, 31, 8, 20, 24, 29, 30];
/** 1回に渡す瓶の数 */
const HAND = 5;
const p2Key = (n: number) => `t10-p2-${n}`;
/** 音のファイル名から Part 2 の番号(/toeic/10/p2-7.mp3 → 7)。ちがう形なら -1 */
const p2No = (au: string) => { const m = /p2-(\d+)\.mp3$/.exec(au); return m ? Number(m[1]) : -1; };

const mix = <T>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** まだ出していない物を先に、出した物を後ろに */
const newFirst = <T extends { k: string }>(a: T[], d: string[]): T[] => [...a.filter(x => !d.includes(x.k)), ...a.filter(x => d.includes(x.k))];

/**
 * 第一夜の つぎの瓶(鍵の並び)。have = いま手に持っている瓶の鍵(出た順。出し直した瓶は 同じ鍵が2度入る)/ caught = もう狼に届いた瓶 / used = 前に出した瓶。
 *   have が空: FREE_P2 の順に5本(前に出した物は後ろへ)
 *   まだ出していない瓶がある: その瓶を FREE_P2 の順に5本まで
 *   11本とも出した: まだ届いていない瓶を、最後に出たのが古い順に5本まで(届いた瓶は 二度出さない。遠吠えに 同じ声が2組入らない)
 */
export function koeNext(have: string[], caught: string[], used: string[]): string[] {
    const all = FREE_P2.map(p2Key);
    if (!have.length) return [...all.filter(k => !used.includes(k)), ...all.filter(k => used.includes(k))].slice(0, HAND);
    const rest = all.filter(k => !have.includes(k));
    if (rest.length) return rest.slice(0, HAND);
    return all.filter(k => !caught.includes(k)).sort((a, b) => have.lastIndexOf(a) - have.lastIndexOf(b)).slice(0, HAND);
}

/**
 * used = いままでに出した問題の鍵 / caught = 第一夜で 届いた瓶の鍵(どちらも 呼ばれた時の いちばん新しい物を返す)。
 * onDraw = 夜の問題を 頭から引くたびに呼ぶ(部品は 負けたあとのやり直しで もう一度 引くので、入口の側は ここで 負けを数える)。
 * onFresh = 第一夜を 0 から引いた時に呼ぶ(届いた瓶の覚えを 空に戻す)
 */
export function makeDraws({ used, caught, onDraw, onFresh }: { used: () => string[]; caught: () => string[]; onDraw: () => void; onFresh: () => void }) {
    return {
        /**
         * 第一夜 ナカヌガ: Part 2 の瓶。have を渡さない時は 最初の5本(部品が 0 から読む時)。
         * have を渡した時は 足す分(部品が 手持ちを使い切った時。負けの画面は無く、3本届くまで 瓶が足される)。ここでは 覚えを持たない
         */
        koe: async (have?: string[]): Promise<KoeQ[]> => {
            if (!have || !have.length) { onDraw(); onFresh(); }
            const l = await loadListen(), by = new Map(l.p2.map(x => [x.k, x] as const));
            const list = koeNext(have || [], caught(), used()).map(k => by.get(k)).filter((x): x is KoeQ => !!x);
            // 束の中身が変わって 決めた瓶が見つからない時は、束の頭から渡す(止まらないように)
            return list.length ? list : newFirst(l.p2, have || []).slice(0, HAND);
        },
        /** 第二夜 ライゴク: Part 3 の会話から 3本(1本に3問)。旅は Part 4 も混ぜるが、ここは 日誌に「Part 3 形式」と書くので 会話だけにする(Part 4 は 第七夜) */
        rai: async (): Promise<RaiSet[]> => { onDraw(); const l = await loadListen(), p3 = l.p34.filter(x => x.k.includes('-p3-')); return newFirst(mix(p3.length >= 3 ? p3 : l.p34), used()).slice(0, 3); },
        /**
         * 第三夜 オトヌキ: 短い文から始めて、だんだん長く。同じ音からは1つだけ。
         * 第一夜の瓶と同じ音(FREE_P2)から切った文を先に使う(95文のうち 42文。いつも6本そろう)。第六夜の問いの音を ここで先に聞かせない。足りない時だけ ほかの音から足す
         */
        oto: async (): Promise<{ list: OtoQ[]; noise: string[] }> => {
            onDraw();
            const all = await readPack<OtoQ[]>('/quest/oto.json'), d = used(), free = all.filter(x => FREE_P2.includes(p2No(x.au)));
            const list: OtoQ[] = [];
            for (const pool of [newFirst(mix(free), d), newFirst(mix(all), d)]) {
                let at = 0;
                for (const [lo, hi, n] of [[4, 5, 3], [6, 7, 1], [6, 9, 2]]) {
                    at += n;
                    for (const x of pool) { if (list.length >= at) break; if (x.w.length < lo || x.w.length > hi || list.some(y => y.au === x.au)) continue; list.push(x); }
                }
                if (list.length >= 6) break;
            }
            return { list, noise: mix([...new Set(all.filter(x => !list.includes(x)).flatMap(x => x.w))].filter(x => /^[a-z']{2,7}$/.test(x))).slice(0, 60) };
        },
        /** 第四夜 チクオンジ: まだ かけていないレコードを1枚 */
        chiku: async (): Promise<Disc> => { onDraw(); const all = await readPack<Disc[]>('/quest/disc.json'), d = used(); return all.find(x => !d.includes(x.k)) || all[0]; },
        /** 第五夜 ガランドン: Part 1 から 写真5枚 */
        garan: async (): Promise<Look[]> => { onDraw(); const l = await loadListen(); return newFirst(mix(l.p1), used()).slice(0, 5); },
        /** 第六夜 ヒノカゲ: 音のひっかけがある Part 2 から5つ(選び方は部品の hinoPick)。第三夜で 同じ音を聞いていた問いは 後ろに回す(ふつうは無い。第三夜が ほかの音から足した時だけ) */
        hino: async (): Promise<Reply[]> => {
            onDraw();
            const [l, m] = await Promise.all([loadListen(), import('../../word-duel/quest/Hino')]), d = used();
            return m.hinoPick(l.p2, [...d, ...d.filter(k => k.startsWith('oto-')).map(k => p2Key(Number(k.split('-')[1])))]);
        },
        /** 第七夜 コオリノスケ: Part 4 から 放送3つ(選び方は部品の koriPick)。第四夜のレコード(disc-83-85 など)は 同じ放送の音なので、聞いた放送は 後ろに回す */
        kori: async (): Promise<Cast[]> => {
            onDraw();
            const [l, m] = await Promise.all([loadListen(), import('../../word-duel/quest/Kori')]), d = used();
            return m.koriPick(l.p34, [...d, ...d.filter(k => k.startsWith('disc-')).map(k => `t10-p4-${k.slice(5)}`)]);
        },
    };
}
