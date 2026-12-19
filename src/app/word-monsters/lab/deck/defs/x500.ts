/* 500点級の 足した言葉。書き方は README.md。最初に出会う言葉なので、効き方は 素直な1つだけ。 */
import { addBlk, banNext, badCount, clearBad, debt, defOf, delayNext, drawN, dumpHand, heal, hit, hurtFoe, isAtk, loseHp, NASTY, sumDebt, voidNext, type AI, type Def, type P } from '../kit';

/** 相手の手が 先まで見えるようになり、1枚引く(confirm / verify / schedule / itinerary) */
const look = (k: number, verb: string): Pick<Def, 'play' | 'ai'> => ({
    play: (p: P) => { p.f.see = Math.max(p.f.see, k); drawN(p.run, 1); return `相手の${k}手先まで ${verb}。1枚引いた`; },
    ai: () => 99,
});
/** 請求する(claim / bill): 2ターン後に 守りを無視して払わせる */
const charge: Pick<Def, 'play' | 'ai'> = {
    play: (p: P) => `相手に ${debt(p.run, p.n, 2)} を請求した。2ターン後に 守りを無視して払わせる`,
    ai: (a: AI) => a.foe.hp > 10 ? 60 : 20,
};
/** 届ける(deliver / drop off): ターンの終わりに 守りを無視して届く */
const send: Pick<Def, 'play' | 'ai'> = {
    play: (p: P) => `${debt(p.run, p.n, 1)} の傷を 届けに出した。ターンの終わりに 守りを無視して届く`,
    ai: (a: AI) => a.foe.blk >= 4 ? 64 : 52,
};
/** 相手の次の攻撃が このままだと こちらに通る数(守りを引いた後) */
const coming = (p: P): number => {
    const foe = p.foe, it = foe.q[0];
    if (!isAtk(it) || foe.m.noAtk) return -1;
    let n = Math.max(0, (it.n || 0) + foe.plus) * (foe.twice ? 2 : 1); if (foe.m.half) n = Math.ceil(n / 2);
    let all = Math.max(0, n * (it.x || 1) - foe.m.sub); if (foe.m.divert) all = Math.ceil(all / 2);
    return Math.max(0, all - p.f.blk);
};

export const X500: Record<string, Def> = {
    /* ---- 見る ---- */
    confirm: { cat: 'time', cost: 0, d: '相手の2手先まで 確認できるようになる。1枚引く', ...look(2, '確認した') },
    verify: { cat: 'time', cost: 0, d: '相手の2手先まで 確認できるようになる。1枚引く', ...look(2, '確認した') },
    schedule: { cat: 'time', cost: 0, d: '相手の予定が 4手先まで 見えるようになる。1枚引く', ...look(4, '予定が見えた') },
    itinerary: { cat: 'time', cost: 0, d: '相手の日程が 4手先まで 見えるようになる。1枚引く', ...look(4, '日程が見えた') },

    /* ---- お金 ---- */
    claim: { cat: 'coin', cost: 1, n: 10, d: '相手に請求する。2ターン後に 守りを無視して払わせる', ...charge },
    bill: { cat: 'coin', cost: 1, n: 10, d: '相手に請求書を出す。2ターン後に 守りを無視して払わせる', ...charge },
    fee: {
        cat: 'coin', cost: 1, n: 3, d: 'このターン 出した札 1枚ごとに 手数料を取る(この札もふくむ。ターンの終わりに 守りを無視して払わせる)',
        play: p => { const k = Math.max(1, p.f.played); return `このターン出した札 ${k}枚ぶんの手数料 ${debt(p.run, p.n * k, 1)} を、ターンの終わりに払わせる`; },
        ai: a => a.f.played >= 1 ? 40 + 10 * a.f.played : 20,
    },
    rent: {
        cat: 'coin', cost: 1, n: 3, d: '相手に 3ターンの間 毎ターン 家賃を払わせる(守りを無視)',
        play: p => { const n = debt(p.run, p.n, 1); debt(p.run, p.n, 2); debt(p.run, p.n, 3); return `相手に 家賃 ${n} を 3ターンの間 毎ターン払わせる`; },
        ai: a => a.foe.hp > 10 ? 58 : 20,
    },
    immediately: {
        cat: 'coin', cost: 0, d: '相手の借り(請求・家賃・手数料)を ただちに 全部払わせる',
        play: p => { const s = sumDebt(p.foe.debts); if (!s) return 'ただちに払わせる借りが 相手に無い'; p.foe.debts = []; return `相手の借りを ただちに 全部払わせた。${hurtFoe(p.run, s, true)} の傷`; },
        ai: a => { const s = sumDebt(a.foe.debts); return s >= a.foe.hp ? 300 : s >= 8 && a.f.dl > 0 ? 70 : 0; },
    },
    discount: { cat: 'coin', cost: 0, x: true, n: 1, d: '割引。このターンの気力が 増える(その分 札が安く出せる)', play: p => { p.f.en += p.n; return `割引で 気力 +${p.n}`; }, ai: () => 94 },
    purchase: {
        cat: 'card', cost: 0, n: 2, d: '体力 3 を払って 札を買う(引く)',
        play: p => { if (p.run.hp <= 3) return '払う体力が 足りなくて 買えなかった'; loseHp(p.run, 3); return `体力 3 を払って 札を ${drawN(p.run, p.n)}枚 買った`; },
        ai: a => a.run.hp >= 16 && a.run.hp - a.inc >= 12 ? 93 : 0,
    },
    transfer: {
        cat: 'coin', cost: 2, x: true, d: '自分の借り(先送りした傷・請求)と 毎ターンの傷を 相手に移す',
        play: p => {
            const s = sumDebt(p.f.debts), dot = p.f.dot; if (!s && !dot) return '相手に移す物が 自分に無かった';
            p.foe.debts.push(...p.f.debts); p.f.debts = []; if (dot) { p.foe.dot = Math.max(p.foe.dot, dot); p.f.dot = 0; }
            return (s ? `自分の借り ${s} ` : '') + (s && dot ? 'と ' : '') + (dot ? '毎ターンの傷 ' : '') + 'を 相手に移した';
        },
        ai: a => sumDebt(a.f.debts) >= 8 || a.f.dot > 0 ? 96 : 0,
    },

    /* ---- 攻める ---- */
    deliver: { cat: 'atk', cost: 1, n: 7, d: '傷を届ける。ターンの終わりに 守りを無視して届く', ...send },
    'drop off': { cat: 'atk', cost: 1, n: 7, d: '傷を置いていく。ターンの終わりに 守りを無視して届く', ...send },
    fluctuate: {
        cat: 'atk', cost: 1, n: 7, d: '与える傷が 出すたびに 変動する(小さい時も 大きい時もある)',
        play: p => { const v = Math.max(1, p.n - 5 + Math.floor(p.run.rnd() * 11)); return `今回の値は ${v}。相手に ${hit(p.run, v)} の傷`; },
        ai: () => 49,
    },
    frequently: {
        cat: 'atk', cost: 1, n: 2, d: '小さな傷を 3回 続けて当てる',
        play: p => { let s = 0, k = 0; for (; k < 3 && p.foe.hp > 0; k++) s += hit(p.run, p.n); return `${k}回 当てた。合わせて ${s} の傷`; },
        ai: a => a.foe.blk >= 6 ? 30 : 51,
    },
    versatile: {
        cat: 'atk', cost: 1, n: 5, d: '万能。相手が攻撃して来るなら 守りになり、来ないなら 傷になる',
        play: p => { if (isAtk(p.foe.q[0]) && !p.foe.m.noAtk) { addBlk(p.run, p.n); return `相手は攻撃して来る。守りになった(守り +${p.n})`; } return `相手は攻撃して来ない。傷になった(${hit(p.run, p.n)} の傷)`; },
        ai: a => isAtk(a.q0) ? (a.inc > 0 ? 66 : 5) : 48,
    },
    deteriorate: {
        cat: 'atk', cost: 2, x: true, n: 2, d: '相手は 毎ターン傷を受け、ターンごとに 悪化していく(相手が使うと こちらが悪化する)',
        play: p => { if (p.foe.dot >= p.n) return '相手は もう悪化している'; p.foe.dot = p.n; return `相手は 毎ターン ${p.n} の傷を受け、ターンごとに 悪化していく(守りを無視)`; },
        ai: a => a.foe.dot > 0 ? 0 : a.foe.hp >= 30 && a.f.turn <= 3 ? 89 : a.foe.hp >= 20 ? 46 : 0,
    },
    hire: {
        cat: 'card', cost: 1, x: true, d: '体力が4分の1より少ない相手を 雇って 仲間にする(戦いに勝ち、次から1回呼べる札になる。ぬしは1割)',
        play: p => {
            const lim = p.foe.max * (p.foe.tier >= 3 ? .1 : .25); if (p.foe.hp > lim) return `まだ元気で 断られた(体力が ${Math.floor(lim)} 以下なら 雇える)`;
            p.foe.hp = 0; p.f.recruited = true;
            p.run.deck.push({ id: p.run.nid++, w: '@ally', up: 0, g: 0, ally: { id: p.foe.mon.id, name: p.foe.mon.name, sig: p.foe.sig, n: p.foe.pat.find(x => x.w === p.foe.sig)?.n, tier: p.foe.tier } });
            p.run.ev.push({ k: 'hit', n: 0, dead: true }); return `${p.foe.mon.name} を雇った。仲間の札が 山に入った(1回 呼べる)`;
        },
        ai: a => a.foe.hp <= a.foe.max * (a.foe.tier >= 3 ? .1 : .25) ? 400 : 0,
    },

    /* ---- 守る・直す ---- */
    adequate: {
        cat: 'def', cost: 1, n: 9, d: '相手の次の攻撃を防ぐのに ちょうど十分なだけ 守りを積む(上限あり)',
        play: p => {
            const need = coming(p); if (need < 0) return '相手は攻撃して来ない。守りは いまのままで十分';
            if (!need) return '守りは もう十分ある';
            const k = Math.min(need, p.n); addBlk(p.run, k); return k >= need ? `次の攻撃に ちょうど十分な 守り +${k}` : `守り +${k}(十分には あと ${need - k} 足りない)`;
        },
        ai: a => a.inc > 0 ? 71 + Math.min(a.inc, 9) : 0,
    },
    urgent: {
        cat: 'def', cost: 0, n: 6, d: '緊急の時(体力が半分以下)だけ 効く。気力なしで 守りを積む',
        play: p => { if (p.run.hp * 2 > p.run.max) return 'まだ緊急ではない(体力が半分以下の時だけ 効く)'; addBlk(p.run, p.n); return `緊急の守り +${p.n}`; },
        ai: a => a.run.hp * 2 <= a.run.max && a.inc > 0 ? 90 : 0,
    },
    allocate: {
        cat: 'def', cost: -1, n: 6, d: '残りの気力を 全部 守りに割り当てる(気力1につき 守りが付く)',
        play: p => { const k = p.f.en; if (!k) return '割り当てる気力が 残っていなかった'; p.f.en = 0; addBlk(p.run, p.n * k); return `気力 ${k} を 守りに割り当てた(守り +${p.n * k})`; },
        ai: a => a.f.en >= 2 && a.inc >= 5 * a.f.en ? 72 : 0,
    },
    'in advance': {
        cat: 'def', cost: 1, n: 4, d: '前もって守る。守りを積み、いまの守りが 次のターンまで残る',
        play: p => { addBlk(p.run, p.n); p.f.keep = true; return `前もって 守り +${p.n}。いまの守りは 次のターンまで残る`; },
        ai: a => a.inc > 0 ? 68 : 25,
    },
    reserve: {
        cat: 'def', cost: 0, d: 'いまの守りを 次のターンまで 取っておく',
        play: p => { if (!p.f.blk) return '取っておく守りが まだ無い'; p.f.keep = true; return `いまの守り ${p.f.blk} を 次のターンまで 取っておく`; },
        ai: a => !a.f.keep && a.inc === 0 && a.f.blk >= 6 ? 40 : 0,
    },
    guarantee: { cat: 'def', cost: 1, x: true, d: '次に受ける攻撃 1回を 無かった事にする', play: p => { p.f.guard++; return '保証を付けた。次に受ける攻撃 1回を 無かった事にする'; }, ai: a => isAtk(a.q0) && (a.q0.x || 1) === 1 && a.inc >= 9 ? 93 : 0 },
    absent: {
        cat: 'def', cost: 1, x: true, d: '不在にする。残りの手札を全部捨てて、次に受ける攻撃 1回を 受けない',
        play: p => { const k = dumpHand(p.run); p.f.guard++; return `不在にした(手札 ${k}枚を捨てた)。次に受ける攻撃 1回は 当たらない`; },
        ai: a => isAtk(a.q0) && (a.q0.x || 1) === 1 ? (a.inc >= 13 ? 91 : a.inc >= 9 ? 44 : 0) : 0,
    },
    repair: { cat: 'def', cost: 1, x: true, n: 6, d: '傷を修理する(体力がもどる)', play: p => `傷を修理した。体力 +${heal(p.run, p.n)}`, ai: a => a.run.max - a.run.hp >= 6 ? 78 : 0 },
    vacation: {
        cat: 'def', cost: -1, x: true, n: 5, d: '休暇を取る。残りの気力を 全部 休みに使い、その分だけ 体力がもどる',
        play: p => { const k = p.f.en; if (!k) return '休みに使う気力が 残っていなかった'; p.f.en = 0; return `気力 ${k} を 休みに使った。体力 +${heal(p.run, p.n * k)}`; },
        ai: a => a.f.en >= 2 && a.run.max - a.run.hp >= 5 * a.f.en && a.inc <= 6 ? 76 : 0,
    },
    eliminate: {
        cat: 'deny', cost: 0, d: '自分に付いた悪い効果を 全部 取り除く',
        play: p => { const k = clearBad(p.f); return k ? `自分に付いた悪い効果 ${k}個を 取り除いた` : '取り除く物は 無かった'; },
        ai: a => badCount(a.f) >= 1 ? 97 : 0,
    },

    /* ---- 相手の手を止める・弱める ---- */
    delay: { cat: 'time', cost: 1, x: true, d: '相手の次の手が 1ターン遅れる', play: p => `相手の「${delayNext(p.run)}」が 1ターン遅れた`, ai: a => a.inc >= 10 ? 88 : a.inc > 4 ? 45 : 0 },
    'out of order': { cat: 'deny', cost: 2, x: true, d: '相手の次の手が 故障して 動かない', play: p => `相手の「${voidNext(p.run)}」は 故障して 動かなかった`, ai: a => a.inc >= 12 ? 90 : NASTY.includes(a.q0.w) ? 60 : 0 },
    decrease: { cat: 'deny', cost: 1, x: true, n: 3, d: '相手の攻撃が この戦いの間 減少する', play: p => { p.foe.plus -= p.n; p.run.ev.push({ k: 'intent', how: 'cut' }); return `相手の攻撃が この戦いの間 ${p.n} 減少した`; }, ai: a => a.f.turn <= 2 ? 66 : 42 },
    agreement: {
        cat: 'deny', cost: 1, x: true, d: '合意する。相手は次の番 攻撃しない。こちらも このターンは もう攻の札を出せない',
        play: p => { banNext(p.run); p.f.noAtk = true; return '合意した。相手は次の番 攻撃しない。こちらも このターンは もう攻の札を出せない'; },
        ai: a => a.inc >= 11 ? 87 : 0,
    },

    /* ---- 気力と札 ---- */
    distribute: { cat: 'card', cost: 1, n: 2, d: '札を配る(引く)', play: p => `札を ${drawN(p.run, p.n)}枚 配った`, ai: () => 95 },
    overtime: {
        cat: 'pow', cost: 0, n: 2, d: '残業する。このターンの気力が増える。代わりに 次のターン 手札が 2枚 少ない',
        play: p => { p.f.en += p.n; p.f.short = Math.max(p.f.short, 2); return `残業した。気力 +${p.n}。次のターンは 手札が 2枚 少ない`; },
        ai: a => a.f.short === 0 && a.f.hand.reduce((s, x) => s + (x.id !== a.c.id && !x.ally ? Math.max(0, defOf(x.w).cost) : 0), 0) >= a.f.en + 2 ? 93 : 0,
    },
};
/** 例文が 魔王・勇者の口調の言葉だけ、職場の真顔の調子に差しかえる */
export const LINES_X500: Record<string, { l: string; lj: string }> = {
    itinerary: { l: "Today's itinerary has nine meetings. Lunch was removed to make room.", lj: '本日の日程表には 会議が9つあります。場所を空けるため、昼食は削除しました。' },
    fee: { l: 'There is a small fee for asking questions. Asking about it costs extra.', lj: '質問には少額の手数料がかかります。その件についての質問は別料金です。' },
    allocate: { l: 'We will allocate one chair to each team. Please decide who sits.', lj: '各チームに椅子を1脚ずつ割り当てます。誰が座るかは 話し合って決めてください。' },
    repair: { l: 'I can repair the printer. I just need a new printer.', lj: 'プリンターは修理できます。新しいプリンターさえあれば。' },
    hire: { l: 'We had to hire someone to count our staff. Now the number is wrong again.', lj: '社員の人数を数える人を雇った。おかげで また人数が合わなくなった。' },
    agreement: { l: 'We reached an agreement after six hours. Nobody remembers what it was.', lj: '6時間かけて合意に達しました。何に合意したのかは 誰も覚えていません。' },
};
