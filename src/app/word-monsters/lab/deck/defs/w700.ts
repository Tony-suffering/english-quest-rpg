/** 700点級の言葉。先送り・賭け・借りの取り立てなど ひねりが1つ入る */
import { addBlk, debt, defOf, hurtFoe, isAtk, itText, sumDebt, voidNext, type Def } from '../kit';

export const W700: Record<string, Def> = {
    defer: { cat: 'time', cost: 1, d: '次の相手の番に受ける傷を 2ターン先に送る(借りになる)', play: p => { p.f.defer = true; return '次の相手の番に受ける傷は 2ターン先に 送られる'; }, ai: a => a.inc >= 9 ? 74 : 0 },
    reinforce: { cat: 'def', cost: 1, d: 'いまの守りが 2倍になる', play: p => { const a = p.f.blk; if (!a) return '補強する守りが まだ無い'; addBlk(p.run, a); return `守りを補強した(${a} → ${a * 2})`; }, ai: a => a.f.blk >= 5 && a.inc > 0 ? 84 : 0 },
    withstand: { cat: 'def', cost: 1, x: true, d: '次の相手の番 体力は 1より下がらない', play: p => { p.f.withstand = true; return '次の相手の番 どんな傷にも耐える(体力は 1より下がらない)'; }, ai: a => a.inc >= a.run.hp ? 500 : a.inc >= 16 ? 60 : 0 },
    retain: { cat: 'card', cost: 0, d: 'このターンの残りの手札を 捨てずに 次のターンへ持ちこす', play: p => { p.f.retain = true; return '残りの手札を 捨てずに 次のターンへ持ちこす'; }, ai: a => a.f.hand.length >= 3 ? 3 : 0 },
    boost: { cat: 'pow', cost: 1, x: true, n: 4, d: '与える傷を この戦いの間 大きく押し上げる', play: p => { p.f.plus += p.n; return `与える傷を この戦いの間 +${p.n} 押し上げた`; }, ai: () => 94 },
    pledge: { cat: 'pow', cost: 0, d: 'このターン 守らないと誓う。与える傷 2倍。盾の札を出すと 自分に 8 の傷', play: p => { p.f.pledge = true; return 'このターン 守らないと誓った。与える傷 2倍。盾の印の札を出すと 自分に 8 の傷'; }, ai: a => a.f.hand.some(x => x.id !== a.c.id && defOf(x.w).cat === 'atk') && a.inc < a.run.hp - 8 ? 97 : 0 },
    'call off': { cat: 'deny', cost: 1, x: true, d: '相手の次の手が攻撃なら 中止させる', play: p => { const it = p.foe.q[0]; if (!isAtk(it)) return `中止できるのは攻撃だけ。「${itText(it)}」は止まらない`; return `相手の攻撃「${voidNext(p.run)}」を 中止させた`; }, ai: a => a.inc >= 9 ? 89 : 0 },
    installment: { cat: 'coin', cost: 1, n: 5, d: '3回の分割で 毎ターン払わせる(守りを無視)', play: p => { const n = debt(p.run, p.n, 1); debt(p.run, p.n, 2); debt(p.run, p.n, 3); return `${n} の傷を 3回の分割で 毎ターン払わせる`; }, ai: a => a.foe.hp > 10 ? 61 : 20 },
    overdue: { cat: 'coin', cost: 1, d: '相手の借りを 期限切れとして 今すぐ全部取り立てる(+50%)', play: p => { if (!p.foe.debts.length) return '取り立てる借りが 相手に無い'; const s = Math.ceil(sumDebt(p.foe.debts) * 1.5); p.foe.debts = []; return `期限切れとして 借りを全部 今 取り立てた。${hurtFoe(p.run, s, true)} の傷`; }, ai: a => sumDebt(a.foe.debts) >= 10 ? 81 : 0 },
};
