/** 500点級の言葉。素直に効く。基本の札もここ */
import { canUp, debt, defOf, delayNext, drawN, dumpHand, halveNext, heal, hit, hurtFoe, isAtk, NASTY, sumDebt, voidNext, type Def } from '../kit';

export const W500: Record<string, Def> = {
    damage: { cat: 'atk', cost: 1, n: 6, d: '相手に傷を与える', play: p => `相手に ${hit(p.run, p.n)} の傷`, ai: () => 50 },
    postpone: { cat: 'time', cost: 1, x: true, d: '相手の次の手が 1ターン先に延びる', play: p => `相手の「${delayNext(p.run)}」が 1ターン先に延びた`, ai: a => a.inc >= 10 ? 88 : a.inc > 4 ? 45 : 0 },
    cancel: { cat: 'deny', cost: 2, x: true, d: '相手の次の手を 取り消す', play: p => `相手の「${voidNext(p.run)}」を 取り消した`, ai: a => a.inc >= 12 ? 90 : NASTY.includes(a.q0.w) ? 60 : 0 },
    refund: { cat: 'def', cost: 1, x: true, d: '前の相手の番に 失った体力が 全部返ってくる', play: p => `前の番に失った体力が 返ってきた(+${heal(p.run, p.f.lastTaken)})`, ai: a => Math.min(a.f.lastTaken, a.run.max - a.run.hp) >= 7 ? 90 : 0 },
    invoice: { cat: 'coin', cost: 1, n: 14, d: '相手に請求する。3ターン後に 守りを無視して払わせる', play: p => `相手に ${debt(p.run, p.n, 3)} を請求した。3ターン後に 守りを無視して払わせる`, ai: a => a.foe.hp > 14 ? 62 : 20 },
    deadline: { cat: 'time', cost: 0, x: true, d: '3ターンの締め切り。間に合って倒せば ごほうびの札が1枚ふえる。過ぎると 自分に 10 の傷', play: p => { p.f.dl = 3; return '締め切りは3ターン。間に合って倒せば ごほうびの札が1枚ふえる。過ぎると 自分に 10 の傷'; }, ai: a => a.foe.hp <= 24 ? 80 : 0 },
    warranty: { cat: 'def', cost: 1, x: true, d: '次に受ける攻撃 1回を 無かった事にする', play: p => { p.f.guard++; return '次に受ける攻撃 1回を 無かった事にする'; }, ai: a => isAtk(a.q0) && (a.q0.x || 1) === 1 && a.inc >= 9 ? 93 : 0 },
    negotiate: { cat: 'deny', cost: 1, d: '相手の次の攻撃が半分になる。代わりに 次の自分のターン こちらの傷も半分', play: p => { halveNext(p.run); p.f.halfNext = true; return '相手の次の攻撃は半分。代わりに 次の自分のターン こちらの傷も半分'; }, ai: a => a.inc >= 12 ? 55 : 0 },
    estimate: { cat: 'time', cost: 0, d: '相手の3手先まで 見えるようになる。1枚引く', play: p => { p.f.see = Math.max(p.f.see, 3); drawN(p.run, 1); return '相手の3手先まで 見積もった。1枚引いた'; }, ai: () => 99 },
    recruit: {
        cat: 'card', cost: 1, x: true, d: '体力が3割より少ない相手を 仲間にする(戦いに勝ち、そのモンスターを 次から1回呼べる札になる。ぬしは1割半)',
        play: p => {
            const lim = p.foe.max * (p.foe.tier >= 3 ? .15 : .3); if (p.foe.hp > lim) return `まだ元気で 断られた(体力が ${Math.floor(lim)} 以下なら 仲間になる)`;
            p.foe.hp = 0; p.f.recruited = true;
            p.run.deck.push({ id: p.run.nid++, w: '@ally', up: 0, g: 0, ally: { id: p.foe.mon.id, name: p.foe.mon.name, sig: p.foe.sig, n: p.foe.pat.find(x => x.w === p.foe.sig)?.n, tier: p.foe.tier } });
            p.run.ev.push({ k: 'hit', n: 0, dead: true }); return `${p.foe.mon.name} を採用した。仲間の札が 山に入った(1回 呼べる)`;
        },
        ai: a => a.foe.hp <= a.foe.max * (a.foe.tier >= 3 ? .15 : .3) ? 400 : 0,
    },
    promote: { cat: 'pow', cost: 1, x: true, tgt: true, d: '手札の札を1枚 昇進させる(旅の間ずっと 1段強い)', play: p => { if (!p.t) return '昇進させる札が 手札に無かった'; if (!canUp(p.t)) return `「${p.t.w}」は これ以上 昇進できない`; p.t.up++; return `「${p.t.w}」を 昇進させた(旅の間ずっと 1段強い)`; }, ai: a => a.f.hand.some(x => x.id !== a.c.id && canUp(x)) ? 64 : 0 },
    replace: { cat: 'card', cost: 0, d: '手札を全部 取り替える', play: p => { const k = dumpHand(p.run); drawN(p.run, k); return `手札 ${k}枚を 全部 取り替えた`; }, ai: a => a.f.played === 0 && a.f.hand.filter(x => x.w !== 'replace' && defOf(x.w).ai({ ...a, c: x }) > 40).length <= 1 ? 70 : 0 },
    reduce: { cat: 'deny', cost: 1, x: true, n: 3, d: '相手の攻撃を この戦いの間 減らす', play: p => { p.foe.plus -= p.n; p.run.ev.push({ k: 'intent', how: 'cut' }); return `相手の攻撃を この戦いの間 ${p.n} 減らした`; }, ai: a => a.f.turn <= 2 ? 66 : 42 },
    increase: { cat: 'pow', cost: 1, x: true, n: 2, d: '与える傷が この戦いの間 増える', play: p => { p.f.plus += p.n; return `与える傷が この戦いの間 +${p.n}`; }, ai: a => a.f.turn <= 2 ? 92 : 48 },
    deposit: { cat: 'coin', cost: 0, d: '残りの気力を預ける。次のターン 利子1つを付けて戻る', play: p => { const k = p.f.en; if (!k) return '預ける気力が 残っていなかった'; p.f.saved += k + 1; p.f.en = 0; return `気力 ${k} を預けた。次のターン 利子が付いて ${k + 1} 戻る`; }, ai: a => a.f.en > 0 ? 1 : 0 },
    complete: { cat: 'atk', cost: 1, n: 9, d: '弱った相手を 仕上げる(体力が少なければ とどめ。多ければ 小さな傷)', play: p => { if (p.foe.hp <= p.n) { hurtFoe(p.run, p.foe.hp + p.foe.blk, true); return '仕上げの一撃で 倒した'; } return `まだ仕上げには早い(体力 ${p.n} 以下で とどめ)。${hit(p.run, 4)} の傷`; }, ai: a => a.foe.hp <= Math.round(9 * (1 + .5 * a.c.up)) ? 300 : 18 },
    consecutive: { cat: 'atk', cost: 1, n: 4, d: 'このターン 先に出した札の数だけ 連続で当たる(あとに出すほど 大きい)', play: p => { const k = p.f.played; return k ? `先に出した札 ${k}枚に続けて ${k}回 連続で当てた。合わせて ${hit(p.run, p.n * k)} の傷` : 'このターン 最初の札だったので 連続にならなかった(先に出した札の数だけ当たる)'; }, ai: a => a.f.played ? 30 + 14 * a.f.played : 0 },
    inevitable: { cat: 'atk', cost: 2, n: 10, d: '守りでは避けられない傷', play: p => `守りでは避けられない ${hit(p.run, p.n, true)} の傷`, ai: a => a.foe.blk >= 5 ? 80 : 46 },
    supply: { cat: 'card', cost: 1, n: 2, d: '札を供給する(引く)', play: p => `札を ${drawN(p.run, p.n)}枚 供給した`, ai: () => 95 },
    prepare: { cat: 'pow', cost: 1, d: '準備する。次のターン 最初に出す札が 2回効く(相手が使うと 次の手が2倍)', play: p => { p.f.prepNext = true; return '準備した。次のターン 最初に出す札が 2回 効く'; }, ai: a => a.inc <= 0 ? 30 : 6 },
    additional: { cat: 'pow', cost: 1, d: '次に出す札が 追加でもう1回 効く', play: p => { p.f.dbl++; return '次に出す札が 追加でもう1回 効く'; }, ai: a => a.f.en >= 2 && a.f.hand.some(x => x.id !== a.c.id && ['atk', 'coin'].includes(defOf(x.w).cat) && defOf(x.w).cost <= a.f.en - 1) ? 84 : 0 },
    waive: { cat: 'coin', cost: 1, x: true, d: '自分の借り(先送りした傷・請求)を すべて免除にする', play: p => { const s = sumDebt(p.f.debts); p.f.debts = []; return s ? `自分の借り ${s} を 免除にした` : '免除する借りが 無かった'; }, ai: a => sumDebt(a.f.debts) >= 6 ? 96 : 0 },
};
