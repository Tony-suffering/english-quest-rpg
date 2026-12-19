/** 900点級の言葉。さかのぼって消す・約束を破る・旅の間ずっと育つ */
import { badCount, clearBad, drawN, heal, hit, isAtk, NASTY, voidNext, type Def } from '../kit';

export const W900: Record<string, Def> = {
    revoke: { cat: 'deny', cost: 1, x: true, d: '相手が直前にやった事を 取り消す(失った体力が戻り、悪い効果と相手の守りが消える)', play: p => { const k = heal(p.run, p.f.lastTaken); clearBad(p.f); p.foe.blk = 0; p.foe.twice = false; return `相手が直前にやった事を 取り消した(体力 +${k}、悪い効果と相手の守りも消えた)`; }, ai: a => Math.min(a.f.lastTaken, a.run.max - a.run.hp) >= 8 || badCount(a.f) >= 1 || a.foe.blk >= 8 ? 92 : 0 },
    nullify: { cat: 'deny', cost: 1, x: true, d: '相手の次の手を 無効にする', play: p => `相手の「${voidNext(p.run)}」を 無効にした`, ai: a => a.inc >= 9 ? 90 : NASTY.includes(a.q0.w) ? 62 : 0 },
    incremental: { cat: 'atk', cost: 1, n: 4, d: '傷を与える。出すたびに 段階的に強くなる(旅の間ずっと)', play: p => { const n = hit(p.run, p.n + 2 * p.c.g); p.c.g++; return `${n} の傷。出すたびに 段階的に +2(旅の間ずっと残る)`; }, ai: () => 56 },
    preemptive: { cat: 'atk', cost: 1, n: 14, d: '相手が攻撃して来るなら 先手を打って大きな傷。ちがえば 小さな傷', play: p => isAtk(p.foe.q[0]) && !p.foe.m.noAtk ? `相手の攻撃に 先手を打って ${hit(p.run, p.n)} の傷` : `相手は攻撃して来ない。先手にならず ${hit(p.run, 4)} の傷`, ai: a => isAtk(a.q0) ? 75 : 24 },
    punitive: { cat: 'atk', cost: 1, d: '前の相手の番に 受けた傷の 2倍を 罰として返す', play: p => { const a = p.f.lastTaken; return a ? `前の番に受けた傷 ${a} の 2倍を 罰として返した。${hit(p.run, a * 2)} の傷` : '前の番に 傷を受けていない。罰する物が無い'; }, ai: a => a.f.lastTaken >= 4 ? 50 + a.f.lastTaken * 3 : 0 },
    renege: { cat: 'pow', cost: 0, x: true, d: '約束を破る。この戦いの間 誓いを破っても 罰を受けない(誓いの力は残る)。1枚引く', play: p => { p.f.renege = true; drawN(p.run, 1); return p.f.vow ? 'この戦いの間 誓いを破っても 罰を受けない(誓いの力は残る)。1枚引いた' : '破る誓いを 立てていない。1枚引いた'; }, ai: () => 97 },
    redress: { cat: 'def', cost: 1, x: true, d: '失った体力の半分が 救済で戻る', play: p => `失った体力の半分が 救済で戻った(+${heal(p.run, Math.ceil((p.run.max - p.run.hp) / 2))})`, ai: a => a.run.max - a.run.hp >= 16 ? 88 : 0 },
};
