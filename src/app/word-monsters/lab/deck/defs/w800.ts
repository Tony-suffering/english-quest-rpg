/** 800点級の言葉。相手の物を奪う・向きを変える・後で大きく効く */
import { addBlk, cutNext, defOf, divertNext, dumpHand, hit, isAtk, itText, skipNext, sumDebt, type Def } from '../kit';

export const W800: Record<string, Def> = {
    condense: { cat: 'atk', cost: 1, n: 5, d: '残りの手札を全部捨てて 1つの大きな傷に凝縮する', play: p => { const k = dumpHand(p.run); return k ? `手札 ${k}枚を 1つに凝縮して ${hit(p.run, p.n * k)} の傷` : '凝縮する手札が 残っていなかった'; }, ai: a => a.f.en <= 1 && a.f.hand.length >= 3 ? 68 : 0 },
    confiscate: { cat: 'deny', cost: 2, x: true, d: '相手の守りを没収して 自分の守りにする', play: p => { const b = p.foe.blk; p.foe.blk = 0; if (b) addBlk(p.run, b); return b ? `相手の守り ${b} を没収して 自分の守りにした` : '没収する守りが 相手に無かった'; }, ai: a => a.foe.blk >= 6 ? 90 : 0 },
    divert: { cat: 'deny', cost: 1, x: true, d: '相手の次の攻撃を そらす。半分は 相手自身に当たる', play: p => { divertNext(p.run); return '相手の次の攻撃を そらす。半分は 相手自身に当たる'; }, ai: a => a.inc >= 9 ? 91 : 0 },
    escalate: { cat: 'pow', cost: 1, x: true, n: 2, d: '与える傷が 毎ターン 拡大していく', play: p => { p.f.esc += p.n; return `与える傷が 毎ターン +${p.n} ずつ 拡大していく`; }, ai: a => a.f.turn <= 3 ? 95 : 30 },
    inflate: { cat: 'coin', cost: 1, x: true, d: '相手の借りを 2倍に膨らませる', play: p => { const a = sumDebt(p.foe.debts); for (const d of p.foe.debts) d.n *= 2; return a ? `相手の借りを 水増しした(${a} → ${a * 2})` : '膨らませる借りが 相手に無い'; }, ai: a => sumDebt(a.foe.debts) >= 10 ? 87 : 0 },
    offset: { cat: 'def', cost: 1, d: 'このターン与えた傷の分だけ 相手の次の攻撃を相殺する', play: p => { if (!p.f.dealt) return 'このターン まだ傷を与えていない。相殺する分が無い'; cutNext(p.run, p.f.dealt); return `このターン与えた傷 ${p.f.dealt} の分、相手の次の攻撃を 相殺する`; }, ai: a => a.inc > 0 && a.f.dealt >= 6 ? 79 : 0 },
    omit: { cat: 'time', cost: 1, d: '相手の次の手を抜かす(その次の手が すぐ来る)', play: p => { const t = skipNext(p.run); return `相手の「${t}」を 抜かした。次は「${itText(p.foe.q[0])}」`; }, ai: a => (a.inc >= 10 || ['prepare', 'recover', 'escalate'].includes(a.q0.w)) && !isAtk(a.foe.q[1]) ? 85 : 0 },
    interim: { cat: 'pow', cost: 1, d: 'このターンだけの仮の力。与える傷 2倍', play: p => { p.f.interim = true; return 'このターンだけ 与える傷 2倍(仮の力。ターンが終わると消える)'; }, ai: a => a.f.en >= 3 && a.f.hand.filter(x => defOf(x.w).cat === 'atk').length >= 2 ? 91 : 0 },
    withhold: { cat: 'time', cost: 0, d: '次に出す札を保留にする。次のターンの始めに 2倍で効く', play: p => { p.f.withhold = true; return '次に出す札を 保留にする。次のターンの始めに 2倍で効く'; }, ai: a => a.inc <= 0 && a.f.en >= 1 && a.foe.hp > 20 ? 40 : 0 },
};
