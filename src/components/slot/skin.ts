/**
 * リールに回す絵を配る係。カードやモンスターの山から、役ごとに1枚ずつ選ぶ。
 *
 *   役と山の対応は呼ぶ側が決める(例: カードはコストの高い札ほど上の役、モンスターは珍しいほど上の役)
 *   1ゲームごとに perGame 個の役だけ入れかえる。全部いっぺんに変えると、絵の読みこみが重く、目も追えない
 *   同じ絵が2つの役に同時に出ないようにする
 */
import type { Sym } from '../../lib/slot/types';
import type { ReelSkin, SymArt } from './reels';

export type SkinRole = Exclude<Sym, 'FACE'>;
export type SkinPools = Partial<Record<SkinRole, SymArt[]>>;
const ORDER: SkinRole[] = ['REPLAY', 'BELL', 'CHERRY', 'BAR', '7R', '7G'];

export function makeDealer(pools: SkinPools, o: { perGame?: number; rnd?: () => number } = {}): () => ReelSkin {
    const rnd = o.rnd ?? Math.random, per = o.perGame ?? 2;
    const roles = ORDER.filter(k => (pools[k]?.length ?? 0) > 0);
    const cur: ReelSkin = {};
    let at = 0;
    const pick = (k: SkinRole) => {
        const list = pools[k] || [], used = new Set(Object.values(cur).map(a => a?.src));
        for (let t = 0; t < 12; t++) { const a = list[Math.floor(rnd() * list.length)]; if (a && !used.has(a.src)) return a; }
        return list[Math.floor(rnd() * list.length)];
    };
    return () => {
        if (!Object.keys(cur).length) roles.forEach(k => { cur[k] = pick(k); });
        else for (let n = 0; n < Math.min(per, roles.length); n++) { const k = roles[at++ % roles.length]; cur[k] = pick(k); }
        return { ...cur };
    };
}
