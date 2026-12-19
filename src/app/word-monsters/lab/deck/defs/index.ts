/**
 * 札にできる言葉の一覧。言葉を足す時は defs/ にファイルを1つ作り、ここに1行足す(書き方は README.md)。
 * キーは /quest/words.json の w と同じつづり。'@' で始まる物は 言葉ではない特別な札。
 */
import { foeAct, hit, register, type Def } from '../kit';
import { W500 } from './w500';
import { W600 } from './w600';
import { W700 } from './w700';
import { W800 } from './w800';
import { W900 } from './w900';
import { X500 } from './x500';
import { X600 } from './x600';
import { X700 } from './x700';
import { X800 } from './x800';
import { X900 } from './x900';

/** 採用(recruit)した仲間を 1回呼ぶ札。傷を与えて、そのモンスターの言葉を こちらのために使う */
const SPECIAL: Record<string, Def> = {
    '@ally': {
        cat: 'atk', cost: 0, x: true, d: '仲間を1回 呼ぶ。相手に傷を与え、そのモンスターの言葉を こちらのために使う',
        play: p => { const a = p.c.ally; if (!a) return ''; const n = hit(p.run, 8 + 4 * a.tier), m = foeAct(p.run, { w: a.sig, n: a.n }, 'me'); p.run.deck = p.run.deck.filter(c => c.id !== p.c.id); return `${a.name} が来た。相手に ${n} の傷。${m}`; },
        ai: () => 96,
    },
};
export const DEFS: Record<string, Def> = {
    ...W500,
    ...W600,
    ...W700,
    ...W800,
    ...W900,
    ...X500,
    ...X600,
    ...X700,
    ...X800,
    ...X900,
    ...SPECIAL,
};
register(DEFS);
