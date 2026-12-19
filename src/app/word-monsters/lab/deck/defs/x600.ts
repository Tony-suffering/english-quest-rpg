/* 600点級の 足した言葉。書き方は README.md。 */
import { addBlk, cutNext, debt, defOf, delayNext, drawN, dumpHand, heal, hit, hurtFoe, isAtk, itText, NASTY, numOf, setNext, sumDebt, voidNext, type AI, type Card, type Def, type P } from '../kit';

/** 相手の次の手が 本当に攻撃として来るか */
const coming = (p: P) => isAtk(p.foe.q[0]) && !p.foe.m.noAtk;
/** 相手の次の攻撃の 1回ぶんの数字(準備・強化・半分こみ) */
const perHit = (p: P) => {
    const it = p.foe.q[0], tw = p.foe.twice;
    let n = Math.max(0, (it.n || 0) * (tw ? 2 : 1) + p.foe.plus * (tw ? 2 : 1));
    if (p.foe.m.half) n = Math.ceil(n / 2);
    return n;
};
/** 相手の次の攻撃を 1回につき cap までに抑える。返り値 = 起きた事 */
const capNext = (p: P, cap: number) => {
    const it = p.foe.q[0]; if (!coming(p)) return `制限できるのは攻撃だけ。「${itText(it)}」は そのまま来る`;
    const over = perHit(p) - cap; if (over <= 0) return `相手の次の攻撃は もともと ${cap} 以下だった`;
    cutNext(p.run, over * (it.x || 1)); return `相手の次の攻撃を 1回につき ${cap} までに 制限した`;
};
const capAi = (cap: number) => (a: AI) => isAtk(a.q0) && a.inc >= cap + 5 ? 84 : 0;
const missing = (a: AI) => a.run.max - a.run.hp;
const nameOf = (c: Card) => c.ally ? c.ally.name : c.w;

export const X600: Record<string, Def> = {
    /* ---------- 守る ---------- */
    anticipate: { cat: 'def', cost: 1, n: 9, d: '相手の攻撃を予期して備える。攻撃が来るなら 大きな守り。来ないなら 小さな守り',
        play: p => { if (coming(p)) { addBlk(p.run, p.n); return `攻撃を予期していた。守り +${p.n}`; } addBlk(p.run, 3); return '攻撃は来ない。予期が外れて 守り +3'; },
        ai: a => isAtk(a.q0) && a.inc > 0 ? 72 + Math.min(a.inc, 9) : 0 },
    respond: { cat: 'def', cost: 1, n: 7, d: '相手の出方に対応する。攻撃が来るなら 守り。来ないなら 傷',
        play: p => { if (coming(p)) { addBlk(p.run, p.n); return `攻撃に対応して 守り +${p.n}`; } return `攻撃が来ないので こちらから ${hit(p.run, p.n)} の傷`; },
        ai: a => isAtk(a.q0) ? (a.inc > 0 ? 71 + Math.min(a.inc, 7) : 0) : 52 },
    emergency: { cat: 'def', cost: 1, n: 14, d: '緊急事態(体力が4割以下)の時だけ 大きな守り',
        play: p => { if (p.run.hp > p.run.max * .4) return '緊急事態ではない(体力が4割以下の時だけ効く)'; addBlk(p.run, p.n); return `緊急事態。守り +${p.n}`; },
        ai: a => a.run.hp <= a.run.max * .4 && a.inc > 0 ? 90 : 0 },
    alleviate: { cat: 'def', cost: 1, d: '前の相手の番に受けた傷を 和らげる(半分が戻る)',
        play: p => { const k = Math.ceil(p.f.lastTaken / 2); return k ? `前の番の傷を和らげた(体力 +${heal(p.run, k)})` : '前の番に 傷を受けていない。和らげる物が無い'; },
        ai: a => Math.min(Math.ceil(a.f.lastTaken / 2), missing(a)) >= 4 ? 76 : 0 },
    maintain: { cat: 'def', cost: 0, d: 'いまの守りを 次のターンまで維持する',
        play: p => { p.f.keep = true; return `いまの守り ${p.f.blk} を 次のターンまで維持する`; },
        ai: a => a.inc <= 0 && a.f.blk >= 6 && !isAtk(a.q0) && !a.f.keep ? 60 : 0 },
    durable: { cat: 'def', cost: 1, n: 5, d: '長持ちする守りを積む(次のターンにも残る)',
        play: p => { addBlk(p.run, p.n); p.f.keep = true; return `丈夫な守り +${p.n}。次のターンにも残る`; },
        ai: a => a.inc > 0 ? 69 + Math.min(a.inc, 5) : isAtk(a.q0) ? 0 : 30 },
    accumulate: { cat: 'def', cost: 1, n: 4, d: '守りを積む。出すたびに 1 ずつ たまっていく(旅の間ずっと)',
        play: p => { const n = p.n + p.c.g; addBlk(p.run, n); p.c.g++; return `守り +${n}。出すたびに +1 たまる(旅の間ずっと残る)`; },
        ai: a => a.inc > 0 ? 68 + Math.min(a.inc, 9) : 12 },
    prevent: { cat: 'def', cost: 1, x: true, d: '次に受ける攻撃 1回を 防ぐ(無かった事になる)',
        play: p => { p.f.guard++; return '次に受ける攻撃 1回を 防ぐ'; },
        ai: a => isAtk(a.q0) && (a.q0.x || 1) === 1 && a.inc >= 9 ? 93 : 0 },
    exchange: { cat: 'deny', cost: 1, d: '自分の守りと 相手の守りを 交換する',
        play: p => { const a = p.f.blk, b = p.foe.blk; if (!a && !b) return '交換する守りが どちらにも無い'; p.f.blk = 0; p.foe.blk = a; if (b) addBlk(p.run, b); return `守りを交換した(こちら ${a} → ${b}、相手 ${b} → ${a})`; },
        ai: a => a.foe.blk - a.f.blk >= 6 ? 80 : 0 },

    /* ---------- 攻める ---------- */
    opportunity: { cat: 'atk', cost: 1, n: 10, d: '相手が攻撃して来ない番は 好機。大きな傷。攻撃して来るなら 小さな傷',
        play: p => !coming(p) ? `相手は攻撃して来ない。好機を逃さず ${hit(p.run, p.n)} の傷` : `相手は攻撃の構え。好機ではなく ${hit(p.run, 4)} の傷`,
        ai: a => !isAtk(a.q0) ? 74 : 22 },
    exceed: { cat: 'atk', cost: 1, n: 5, d: '相手の守りを 上回る傷(守りの数より 多く当てる)',
        play: p => { const b = p.foe.blk; return b ? `相手の守り ${b} を上回って ${hit(p.run, b + p.n)} の傷` : `${hit(p.run, p.n)} の傷(上回る守りが 相手に無かった)`; },
        ai: a => a.foe.blk >= 4 ? 76 : 40 },
    enhance: { cat: 'pow', cost: 1, x: true, n: 3, d: '与える傷を この戦いの間 高める',
        play: p => { p.f.plus += p.n; return `与える傷を この戦いの間 +${p.n} 高めた`; },
        ai: a => a.f.turn <= 2 ? 93 : 48 },

    /* ---------- 相手の次の手 ---------- */
    amend: { cat: 'deny', cost: 1, d: '相手の次の手の数字を 半分に修正する(攻撃でも 守りでも 回復でも)',
        play: p => { const it = p.foe.q[0]; if (!it.n) return `「${itText(it)}」には 修正する数字が無い`; const t = itText(it), n = Math.ceil(it.n / 2); setNext(p.run, { ...it, n }); return `相手の「${t}」を 修正した。数字は ${it.n} → ${n}`; },
        ai: a => a.inc >= 10 ? 80 : ['recover', 'protect', 'invoice'].includes(a.q0.w) && (a.q0.n || 0) >= 10 ? 55 : 0 },
    adjust: { cat: 'deny', cost: 0, n: 3, d: '相手の次の手の数字を 少し下げて調整する',
        play: p => { const it = p.foe.q[0]; if (!it.n) return `「${itText(it)}」には 調整する数字が無い`; const t = itText(it), n = Math.max(0, it.n - p.n); setNext(p.run, { ...it, n }); return `相手の「${t}」を 調整した。数字は ${it.n} → ${n}`; },
        ai: a => isAtk(a.q0) && a.inc > 0 ? 85 : 0 },
    limit: { cat: 'deny', cost: 1, x: true, d: '相手の次の攻撃に 限度を付ける(1回につき 7 まで)', play: p => capNext(p, 7), ai: capAi(7) },
    restrict: { cat: 'deny', cost: 1, x: true, d: '相手の次の攻撃を 制限する(1回につき 6 まで)。相手が使うと 次のターン こちらが出せる札は 3枚まで', play: p => capNext(p, 6), ai: capAi(6) },
    convince: { cat: 'deny', cost: 1, x: true, d: '相手を説得する。次の手が攻撃なら やめて 守りに変えさせる',
        play: p => { const it = p.foe.q[0]; if (!isAtk(it)) return `説得できるのは攻撃だけ。「${itText(it)}」は止まらない`; const t = itText(it); setNext(p.run, { w: 'protect', n: p.foe.base }); return `相手を説得した。「${t}」をやめて 守りに回る(protect ${p.foe.base})`; },
        ai: a => a.inc >= 10 ? 88 : 0 },
    reject: { cat: 'deny', cost: 1, x: true, d: '相手の次の手が 攻撃でなければ 却下する',
        play: p => { const it = p.foe.q[0]; if (!it.w) return '却下する手が 相手に無い'; if (isAtk(it)) return '攻撃は 却下できない(却下できるのは 攻撃のほかの手)'; return `相手の「${voidNext(p.run)}」を 却下した`; },
        ai: a => NASTY.includes(a.q0.w) ? 85 : 0 },
    cancellation: { cat: 'deny', cost: 2, x: true, d: '相手の次の手が 取り消しになる',
        play: p => `相手の「${voidNext(p.run)}」は 取り消しになった`,
        ai: a => a.inc >= 12 ? 90 : NASTY.includes(a.q0.w) ? 60 : 0 },
    detour: { cat: 'time', cost: 0, x: true, d: '相手の次の攻撃が 回り道をして 1ターン遅れて来る',
        play: p => { const it = p.foe.q[0]; if (!isAtk(it)) return `回り道させられるのは攻撃だけ。「${itText(it)}」は そのまま来る`; return `相手の「${delayNext(p.run)}」は 回り道をして 1ターン遅れる`; },
        ai: a => a.inc >= 10 ? 87 : 0 },
    terminate: { cat: 'time', cost: 0, x: true, d: '相手の続いている強化(攻撃の上乗せ・拡大・準備)を 打ち切る',
        play: p => { const foe = p.foe, had = foe.twice || foe.plus > 0 || foe.esc > 0; foe.twice = false; foe.plus = Math.min(0, foe.plus); foe.esc = Math.min(0, foe.esc); return had ? '相手の続いていた強化を 打ち切った' : '打ち切る強化が 相手に無かった'; },
        ai: a => a.foe.twice || a.foe.plus >= 2 || a.foe.esc > 0 ? 87 : 0 },
    decline: { cat: 'deny', cost: 1, x: true, d: '相手の攻撃が 毎ターン 1 ずつ 減少していく',
        play: p => { p.foe.esc -= 1; p.run.ev.push({ k: 'intent', how: 'cut' }); return '相手の攻撃が 毎ターン 1 ずつ 減少していく'; },
        ai: a => a.foe.esc > 0 ? 88 : a.f.turn <= 2 ? 68 : 30 },
    predict: { cat: 'time', cost: 0, d: '相手の4手先まで 予測できるようになる。1枚引く',
        play: p => { p.f.see = Math.max(p.f.see, 4); drawN(p.run, 1); return '相手の4手先まで 予測した。1枚引いた'; },
        ai: () => 99 },

    /* ---------- 金(借り・気力) ---------- */
    penalty: { cat: 'coin', cost: 1, d: '前の相手の番に受けた傷と同じ額を 罰金として請求する(2ターン後に 守りを無視して払わせる)',
        play: p => { const a = p.f.lastTaken; return a ? `前の番に受けた傷 ${a} を 罰金として請求した(${debt(p.run, a, 2)}。2ターン後に払わせる)` : '前の番に 傷を受けていない。罰金を取る理由が無い'; },
        ai: a => a.f.lastTaken >= 5 ? 50 + a.f.lastTaken * 2 : 0 },
    commission: { cat: 'coin', cost: 0, d: 'このターン与えた傷の 4分の1を 手数料として受け取る(体力)',
        play: p => { const k = Math.ceil(p.f.dealt / 4); return k ? `このターン与えた傷 ${p.f.dealt} の手数料を受け取った(体力 +${heal(p.run, k)})` : 'このターン まだ傷を与えていない。手数料は出ない'; },
        ai: a => Math.min(Math.ceil(a.f.dealt / 4), missing(a)) >= 3 ? 45 : 0 },
    surcharge: { cat: 'coin', cost: 1, n: 4, d: '相手の借り 1件ごとに 追加料金を上乗せする。相手が使うと 次のターン 最初に出す札の気力 +1',
        play: p => { const k = p.foe.debts.length; if (!k) return '追加料金を乗せる借りが 相手に無い'; for (const d of p.foe.debts) d.n += p.n; return `相手の借り ${k}件に 追加料金 ${p.n} ずつを上乗せした(合わせて +${p.n * k})`; },
        ai: a => a.foe.debts.length >= 2 ? 70 : a.foe.debts.length ? 45 : 0 },
    reminder: { cat: 'coin', cost: 0, d: '相手に催促する。借りを払う日が 1ターン早まる',
        play: p => { const late = p.foe.debts.filter(d => d.t > 1); if (!late.length) return p.foe.debts.length ? '相手の借りは もう このターンの終わりに払われる' : '催促する借りが 相手に無い'; for (const d of late) d.t--; return `催促した。相手の借り ${late.length}件を払う日が 1ターン早まった`; },
        ai: a => a.foe.debts.some(d => d.t > 1) ? 66 : 0 },
    consolidate: { cat: 'coin', cost: 1, d: '相手の借りを 1つに統合する(いちばん早い期限に まとめて払わせる)',
        play: p => { const ds = p.foe.debts; if (ds.length < 2) return '統合するには 相手の借りが 2件は要る'; const s = sumDebt(ds), t = Math.min(...ds.map(d => d.t)); p.foe.debts = [{ n: s, t }]; return `相手の借り ${ds.length}件を 1つに統合した(${s} を ${t === 1 ? 'このターンの終わり' : t + 'ターン後'}に まとめて払わせる)`; },
        ai: a => a.foe.debts.length >= 2 && sumDebt(a.foe.debts) >= 10 && new Set(a.foe.debts.map(d => d.t)).size > 1 ? 79 : 0 },
    insolvency: { cat: 'coin', cost: 1, d: '相手の借りが 残りの体力以上なら 支払い不能で 倒れる',
        play: p => { const s = sumDebt(p.foe.debts); if (!s) return '相手に借りが無い'; if (s < p.foe.hp) return `相手は まだ払える(借り ${s} / 体力 ${p.foe.hp})`; hurtFoe(p.run, p.foe.hp + p.foe.blk, true); return `借り ${s} を払えず 相手は 支払い不能で倒れた`; },
        ai: a => sumDebt(a.foe.debts) >= a.foe.hp ? 300 : 0 },
    deficit: { cat: 'coin', cost: 0, d: '赤字を出す。いま 気力 +2。次のターンの気力が 2 足りなくなる',
        play: p => { if (p.f.saved < 0) return 'もう赤字だ。これ以上は出せない'; p.f.en += 2; p.f.saved -= 2; return '赤字を出した。いま 気力 +2。次のターンは 気力が 2 足りない'; },
        ai: a => a.f.saved >= 0 && a.foe.hp <= 20 && a.f.hand.some(x => x.id !== a.c.id && defOf(x.w).cat === 'atk' && defOf(x.w).cost > a.f.en) ? 75 : 0 },
    bonus: { cat: 'coin', cost: 0, x: true, d: '賞与が出る。気力 +1、札を1枚 おまけで引く',
        play: p => { p.f.en += 1; drawN(p.run, 1); return '賞与が出た。気力 +1、おまけで 1枚引いた'; },
        ai: () => 96 },
    invest: { cat: 'coin', cost: -1, d: '残りの気力を 全部 投資する。次のターン 1.5倍になって戻る',
        play: p => { const k = p.f.en; if (!k) return '投資する気力が 残っていなかった'; const r = Math.ceil(k * 1.5); p.f.saved += r; p.f.en = 0; return `気力 ${k} を投資した。次のターン ${r} になって戻る`; },
        ai: a => a.f.en > 0 ? 1 : 0 },

    /* ---------- 札 ---------- */
    procurement: { cat: 'card', cost: 1, n: 3, d: '札を調達する(引く)',
        play: p => `札を ${drawN(p.run, p.n)}枚 調達した`,
        ai: () => 95 },
    revamp: { cat: 'card', cost: 0, d: '手札を一新する(全部捨てて 1枚多く引き直す)',
        play: p => { const k = dumpHand(p.run); return `手札 ${k}枚を 一新した(${drawN(p.run, k + 1)}枚 引き直した)`; },
        ai: a => a.f.played === 0 && a.f.hand.filter(x => x.id !== a.c.id && defOf(x.w).cost >= 0 && defOf(x.w).cost <= a.f.en).length <= 1 ? 70 : 0 },
    delegate: { cat: 'card', cost: 0, d: '山のいちばん上の札に 仕事を任せる(引いて その場で 気力なしで出す。何が出るかは選べない)',
        play: p => {
            if (!drawN(p.run, 1)) return '任せる札が 山に無い(か 手札がいっぱい)';
            const c = p.f.hand.pop() as Card, d = defOf(c.w), msg = d.play({ ...p, c, n: numOf(c), t: undefined });
            (d.x ? p.f.exh : p.f.disc).push(c);
            return `「${nameOf(c)}」に任せた。${msg}`;
        },
        ai: () => 70 },
};
/** 例文が 魔王・勇者の口調の言葉だけ、職場の真顔の調子に差しかえる */
export const LINES_X600: Record<string, { l: string; lj: string }> = {
    anticipate: { l: 'We did not anticipate that anyone would read the manual. Page nine is blank.', lj: '誰かが説明書を読むとは予期していませんでした。9ページは白紙です。' },
    prevent: { l: 'To prevent mistakes, every email now needs three approvals. Nobody has sent one since May.', lj: 'ミスを防ぐため、メールはすべて3人の承認が必要になりました。5月から誰も送っていません。' },
    opportunity: { l: 'This is a rare opportunity. The boss is on vacation and the good chair is empty.', lj: 'めったにない好機だ。部長は休暇中で、いい椅子が空いている。' },
    amend: { l: 'We will amend the overtime rule. From today, overtime is called passion.', lj: '残業の規則を改正します。今日から残業は「情熱」と呼びます。' },
    decline: { l: 'I must decline your invitation to the team-building weekend. My reason is the weekend.', lj: 'チームづくりの週末合宿へのお誘いは、お断りします。理由は、週末だからです。' },
    cancellation: { l: 'There was a cancellation, so the boss can see me today. I preferred the waiting.', lj: 'キャンセルが出て、今日にも部長に会えるそうだ。私は待っているほうがよかった。' },
    consolidate: { l: 'We will consolidate the two departments. They will also share one chair.', lj: '2つの部署を統合します。椅子も1つを共用してもらいます。' },
    insolvency: { l: 'The company declared insolvency on Friday. The vending machine is still making a profit.', lj: '会社は金曜に支払い不能を宣言した。自動販売機だけは今も黒字だ。' },
    procurement: { l: 'It took procurement three weeks and four signatures to approve one pen.', lj: '調達部がペン1本を承認するのに、3週間と署名4つがかかった。' },
};
