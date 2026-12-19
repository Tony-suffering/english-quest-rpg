/** 600点級の言葉。相手の手や 自分の状態に 条件つきで効く */
import { addBlk, banNext, clearBad, cutNext, defOf, drawN, foeAct, heal, hit, isAtk, itText, setNext, stealNext, stripFoe, swapNext, type Def } from '../kit';

export const W600: Record<string, Def> = {
    protect: { cat: 'def', cost: 1, n: 6, d: '守りを積む', play: p => { addBlk(p.run, p.n); return `守り +${p.n}`; }, ai: a => a.inc > 0 ? 70 + Math.min(a.inc, 9) : 0 },
    deduct: { cat: 'deny', cost: 1, n: 8, d: '相手の次の攻撃から 差し引く', play: p => { cutNext(p.run, p.n); return `相手の次の攻撃から ${p.n} を差し引く`; }, ai: a => a.inc >= 6 ? 82 : a.inc > 0 ? 50 : 0 },
    extend: { cat: 'time', cost: 1, d: 'このターンの守りと一時の力、相手に付けた弱りが 次のターンまで延びる', play: p => { p.f.keep = p.f.keepPow = true; if (p.foe.vul > 0) p.foe.vul++; return 'このターンの守りと力が 次のターンまで延びる'; }, ai: a => a.f.blk - Math.max(0, a.inc + a.f.blk) >= 6 || a.f.interim ? 58 : 0 },
    expire: { cat: 'time', cost: 1, d: '相手の強化と守りの 期限が切れる', play: p => stripFoe(p.foe) ? '相手の強化と守りの 期限が切れた' : '切れる物が 相手に無かった', ai: a => a.foe.twice || a.foe.plus >= 2 || a.foe.esc > 0 || a.foe.blk >= 8 ? 86 : 0 },
    renew: { cat: 'card', cost: 1, d: '使い切った札を1枚 手札にもどす', play: p => { const c = p.f.exh.pop(); if (!c) return '使い切った札が まだ無い'; p.f.hand.push(c); return `使い切った「${c.ally ? c.ally.name : c.w}」を 更新して 手札にもどした`; }, ai: a => a.f.exh.length ? 60 : 0 },
    mandatory: { cat: 'deny', cost: 1, d: '相手の次の手は 必ず攻撃になる(ほかの手は 基本の攻撃に変わる)', play: p => { const it = p.foe.q[0]; if (isAtk(it)) return 'もともと攻撃だった。何も変わらない'; const t = itText(it); setNext(p.run, { w: 'damage', n: p.foe.base }); return `相手は「${t}」をやめて 必ず攻撃する(damage ${p.foe.base})`; }, ai: a => ['recover', 'escalate', 'cancel', 'confiscate', 'prohibit'].includes(a.q0.w) && a.f.blk + 6 >= a.foe.base ? 52 : 0 },
    prohibit: { cat: 'deny', cost: 2, x: true, d: '相手は次の番 攻撃を禁じられる(相手が使うと こちらが攻の札を出せない)', play: p => { banNext(p.run); return '相手は次の番 攻撃を禁じられた'; }, ai: a => a.inc >= 11 ? 86 : 0 },
    recover: { cat: 'def', cost: 1, x: true, n: 8, d: '体力が回復する', play: p => `体力が ${heal(p.run, p.n)} 回復した`, ai: a => a.run.max - a.run.hp >= 8 ? 80 : 0 },
    remove: { cat: 'deny', cost: 0, d: '自分に付いた悪い効果を 全部取り除く。1枚引く', play: p => { const k = clearBad(p.f); drawN(p.run, 1); return k ? `自分に付いた悪い効果 ${k}個を 取り除いた。1枚引いた` : '取り除く物は無かった。1枚引いた'; }, ai: () => 98 },
    interest: { cat: 'coin', cost: 1, x: true, d: '相手の借りに 利子が付く(毎ターン +30%)', play: p => { p.foe.interest = true; return '相手の借りに 利子が付くようになった(毎ターン +30%)'; }, ai: a => a.foe.debts.length ? 72 : 0 },
    fragile: { cat: 'deny', cost: 1, d: '相手が壊れやすくなる(2ターン 受ける傷 +50%)', play: p => { p.foe.vul = Math.max(p.foe.vul, 2); return '相手は 壊れやすくなった。2ターン 受ける傷 +50%'; }, ai: a => a.foe.vul > 0 ? 0 : 78 },
    'take over': { cat: 'deny', cost: 2, x: true, d: '相手の次の手を 乗っ取って こちらが使う', play: p => { const it = stealNext(p.run); return `相手の「${itText(it)}」を 乗っ取った。${foeAct(p.run, it, 'me')}`; }, ai: a => isAtk(a.q0) && a.inc >= 9 ? 92 : a.q0.w === 'recover' ? 60 : 0 },
    'run out of': { cat: 'atk', cost: -1, n: 7, d: '残りの気力を 使い果たして、その分だけ大きな傷', play: p => { const k = p.f.en; p.f.en = 0; return k ? `気力 ${k} を 使い果たして ${hit(p.run, p.n * k)} の傷` : '使い果たす気力が 残っていなかった'; }, ai: a => a.f.en >= 2 && !a.f.hand.some(x => x.id !== a.c.id && defOf(x.w).cost === 0) ? 47 + a.f.en : 0 },
    reschedule: { cat: 'time', cost: 0, d: '相手の次の手と その次の手の 順番が入れかわる', play: p => { const [a, b] = swapNext(p.run); return `相手の予定を変えた。「${a}」と「${b}」の順番が入れかわった`; }, ai: a => a.inc >= 8 && !isAtk(a.foe.q[1]) ? 83 : 0 },
};
