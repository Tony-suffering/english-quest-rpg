/* 700点級の 足した言葉。書き方は README.md。 */
import { HAND, HAND_MAX, NASTY, addBlk, badCount, clearBad, cutNext, debt, defOf, delayNext, drawN, dumpHand, halveNext, heal, hit, hurtFoe, isAtk, itText, loseHp, numOf, setNext, shuffle, sumDebt, voidNext, type AI, type Card, type Def, type Foe } from '../kit';

/** 相手の次の攻撃で 来る傷の合計(守りを引く前) */
const coming = (foe: Foe): number => {
    const it = foe.q[0]; if (!isAtk(it) || foe.m.noAtk) return 0;
    let h = Math.max(0, (it.n || 0) + foe.plus) * (foe.twice ? 2 : 1); if (foe.m.half) h = Math.ceil(h / 2);
    return Math.max(0, h * (it.x || 1) - foe.m.sub);
};
/** ほかの札の値打ちを聞く(聞いた先が また聞き返して 終わらなくなるのを止める) */
let asking = false;
const ask = (a: AI, c: Card): number => { if (asking) return 0; asking = true; try { return defOf(c.w).ai({ ...a, c }); } finally { asking = false; } };
const nameOf = (c: Card) => c.ally ? c.ally.name : c.w;
/** 手札に ほかの攻の札があるか */
const otherAtk = (a: AI) => a.f.hand.some(x => x.id !== a.c.id && defOf(x.w).cat === 'atk');

export const X700: Record<string, Def> = {
    /* ---------- 封: 相手の次の手 ---------- */
    mitigate: { cat: 'deny', cost: 1, d: '相手の次の攻撃を 軽くする(半分になる)', play: p => { halveNext(p.run); return '相手の次の攻撃を 軽くした(半分になる)'; }, ai: a => a.foe.m.half ? 0 : a.inc >= 10 ? 80 : a.inc >= 6 ? 52 : 0 },
    compromise: { cat: 'deny', cost: 0, d: 'お互いに歩み寄る。相手の次の攻撃は半分、こちらも このターンの残り 与える傷が半分', play: p => { halveNext(p.run); p.f.half = true; return 'お互いに歩み寄った。相手の次の攻撃は半分、こちらも このターンの残り 与える傷が半分'; }, ai: a => a.foe.m.half ? 0 : a.inc >= 10 && !otherAtk(a) ? 81 : a.inc >= 15 ? 55 : 0 },
    halt: { cat: 'deny', cost: 2, x: true, d: '相手の次の手を 止める。毎ターン伸びていた攻撃も そこで止まる', play: p => { const t = voidNext(p.run), e = p.foe.esc > 0; if (e) p.foe.esc = 0; return `相手の「${t}」を 止めた` + (e ? '。毎ターン伸びていた攻撃も 止まった' : ''); }, ai: a => a.inc >= 12 ? 90 : NASTY.includes(a.q0.w) ? 61 : 0 },
    suspend: { cat: 'time', cost: 0, x: true, d: '相手の次の手を 一時停止する(1ターン先に延びる)', play: p => `相手の「${delayNext(p.run)}」を 一時停止した。1ターン先に延びる`, ai: a => a.inc >= 10 ? 88 : a.inc > 4 ? 45 : 0 },
    disrupt: {
        cat: 'deny', cost: 1, d: '相手の次の手を 途中で中断させる(連続の攻撃は 1回で終わる。準備の2倍も消える)',
        play: p => {
            const it = p.foe.q[0], multi = isAtk(it) && (it.x || 1) > 1, tw = p.foe.twice; if (!multi && !tw) return '中断させる物が無かった(連続の攻撃と 準備の2倍に効く)';
            if (multi) it.x = 1; p.foe.twice = false; p.run.ev.push({ k: 'intent', how: 'break' });
            return (multi ? '相手の連続の攻撃を 中断させた。1回で終わる' : '') + (multi && tw ? '。' : '') + (tw ? '相手の準備を 混乱させた。2倍は消えた' : '');
        },
        ai: a => a.foe.twice && a.inc > 0 || (a.q0.x || 1) > 1 && a.inc >= 8 ? 84 : 0,
    },
    hinder: {
        cat: 'deny', cost: 1, n: 10, d: '相手の次の手を 妨げる(攻撃なら 数字を引く。守りや回復なら 半分になる)',
        play: p => {
            const it = p.foe.q[0]; if (isAtk(it)) { cutNext(p.run, p.n); return `相手の次の攻撃を 妨げた(${p.n} を引く)`; }
            if (!it.n) return `「${itText(it)}」には 妨げる数字が無かった`;
            const t = itText(it); it.n = Math.ceil(it.n / 2); p.run.ev.push({ k: 'intent', how: 'cut' }); return `相手の「${t}」を 妨げた。半分しか効かない`;
        },
        ai: a => a.inc >= 8 ? 83 : a.inc > 0 ? 50 : ['recover', 'protect'].includes(a.q0.w) && (a.q0.n || 0) >= 10 ? 40 : 0,
    },
    'turn down': { cat: 'deny', cost: 1, d: '相手の次の手が 攻撃でなければ 断る(請求・没収・回復などを 無かった事にする)', play: p => { const it = p.foe.q[0]; if (!it.w) return '相手は何もしない。断る物が無い'; if (isAtk(it)) return `攻撃は 断れない。「${itText(it)}」は止まらない`; return `相手の「${voidNext(p.run)}」を 断った`; }, ai: a => NASTY.includes(a.q0.w) ? 80 : 0 },
    compulsory: { cat: 'deny', cost: 0, d: '相手の次の手は 強制で攻撃になる(ほかの手は 基本の攻撃に変わる)', play: p => { const it = p.foe.q[0]; if (isAtk(it)) return 'もともと攻撃だった。何も変わらない'; const t = itText(it); setNext(p.run, { w: 'damage', n: p.foe.base }); return `相手は「${t}」をやめて 強制で攻撃する(damage ${p.foe.base})`; }, ai: a => ['recover', 'escalate', 'cancel', 'confiscate', 'prohibit'].includes(a.q0.w) && a.f.blk + 6 >= a.foe.base ? 56 : 0 },
    'phase out': { cat: 'deny', cost: 1, x: true, n: 1, d: '相手の攻撃を 段階的に無くしていく(毎ターン 少しずつ下がる)', play: p => { p.foe.esc -= p.n; p.run.ev.push({ k: 'intent', how: 'cut' }); return `相手の攻撃を 段階的に無くしていく(毎ターン -${p.n} ずつ)`; }, ai: a => a.f.turn <= 2 && a.foe.tier >= 1 ? 70 : a.foe.hp > 30 ? 30 : 0 },
    vulnerable: { cat: 'deny', cost: 1, d: '相手が弱くなる(3ターン 受ける傷 +50%)', play: p => { p.foe.vul = Math.max(p.foe.vul, 3); return '相手は 弱くなった。3ターン 受ける傷 +50%'; }, ai: a => a.foe.vul > 0 ? 0 : 80 },
    exacerbate: { cat: 'deny', cost: 1, x: true, d: '相手の具合を 悪化させる(毎ターン傷を受け、ターンごとに ひどくなる。弱りも 1ターン長引く)', play: p => { const had = p.foe.dot > 0; p.foe.dot += 2; if (p.foe.vul > 0) p.foe.vul++; return had ? '相手の具合を さらに悪化させた(毎ターンの傷 +2)' : '相手の具合を 悪化させた。毎ターン 2 の傷を受け、ターンごとに ひどくなる'; }, ai: a => a.foe.hp > 20 ? 90 : 0 },

    /* ---------- 守 ---------- */
    robust: { cat: 'def', cost: 1, n: 8, d: '頑丈な守り。次のターンまで 残る', play: p => { addBlk(p.run, p.n); p.f.keep = true; return `頑丈な守り +${p.n}。このターンの守りは 次のターンまで残る`; }, ai: a => a.inc > 0 ? 72 + Math.min(a.inc, 9) : 28 },
    tailor: { cat: 'def', cost: 1, n: 12, d: '相手の次の攻撃に ぴったり合わせた守りを作る(攻撃して来ないなら 何も作れない)', play: p => { const need = Math.max(0, coming(p.foe) - p.f.blk); if (!need) return coming(p.foe) ? 'いまの守りで もう足りている' : '相手は攻撃して来ない。合わせる物が無い'; const k = Math.min(p.n, need); addBlk(p.run, k); return `相手の攻撃に 合わせて 守り +${k}` + (k < need ? `(まだ ${need - k} 足りない)` : '(ぴったり)'); }, ai: a => a.inc >= 7 ? 75 + Math.min(a.inc, 12) : 0 },
    refrain: { cat: 'def', cost: 1, n: 12, d: 'このターン 攻撃を控える(攻の札を出せなくなる)。代わりに 大きな守り', play: p => { p.f.noAtk = true; addBlk(p.run, p.n); return `このターン 攻撃を控える(攻の札は出せない)。守り +${p.n}`; }, ai: a => a.inc >= 9 ? (otherAtk(a) ? 40 : 78) : 0 },
    sustain: { cat: 'time', cost: 0, d: 'このターンの守りと一時の力を 次のターンまで維持する', play: p => { p.f.keep = p.f.keepPow = true; return 'このターンの守りと力を 次のターンまで維持する'; }, ai: a => a.f.blk - coming(a.foe) >= 6 || a.f.interim || a.f.pledge ? 58 : 0 },
    compensate: { cat: 'def', cost: 1, x: true, d: '前の相手の番に失った体力を 相手に補償させる(同じ数の傷を払わせ、半分が自分に戻る)', play: p => { const a = p.f.lastTaken; if (!a) return '前の番に 何も失っていない。補償させる物が無い'; const k = hurtFoe(p.run, a, true); return `前の番に失った ${a} を 補償させた。相手に ${k} の傷、体力 +${heal(p.run, Math.ceil(a / 2))}`; }, ai: a => a.f.lastTaken >= 7 ? 88 : 0 },
    'make up for': { cat: 'def', cost: 0, x: true, d: '前の相手の番に 失った体力を 埋め合わせる(全部戻る)', play: p => p.f.lastTaken ? `前の番に失った体力を 埋め合わせた(+${heal(p.run, p.f.lastTaken)})` : '前の番に 何も失っていない。埋め合わせる物が無い', ai: a => Math.min(a.f.lastTaken, a.run.max - a.run.hp) >= 6 ? 90 : 0 },
    turnaround: { cat: 'def', cost: 1, x: true, n: 14, d: '落ち込みからの回復。体力が半分以下の時だけ 大きく回復する', play: p => p.run.hp * 2 <= p.run.max ? `落ち込みから 持ち直した。体力 +${heal(p.run, p.n)}` : `まだ落ち込んでいない(体力が半分以下で 大きく回復)。体力 +${heal(p.run, 3)}`, ai: a => a.run.hp * 2 <= a.run.max ? 89 : 0 },
    resolve: { cat: 'def', cost: 1, x: true, d: '抱えている問題を 全部解決する(自分に付いた悪い効果と 自分の借りが消える)', play: p => { const k = clearBad(p.f), s = sumDebt(p.f.debts); p.f.debts = []; return k || s ? `問題を解決した(悪い効果 ${k}個、借り ${s} が消えた)` : '解決する問題が 無かった'; }, ai: a => sumDebt(a.f.debts) >= 6 || badCount(a.f) >= 2 ? 95 : 0 },

    /* ---------- 攻 ---------- */
    commence: { cat: 'atk', cost: 1, n: 13, d: '開始の一撃。戦いの最初のターンに出すと 大きな傷。あとからだと 小さな傷', play: p => p.f.turn === 1 ? `戦いを開始した。${hit(p.run, p.n)} の傷` : `もう始まっている(最初のターンだけ 大きい)。${hit(p.run, 4)} の傷`, ai: a => a.f.turn === 1 ? 78 : 20 },
    surpass: { cat: 'atk', cost: 2, n: 2, d: '相手の次の攻撃の数字を 上回る傷を与える(攻撃して来ないなら 小さな傷)', play: p => { const it = p.foe.q[0]; if (!isAtk(it)) return `相手は攻撃して来ない。上回る数字が無く ${hit(p.run, 4)} の傷`; const v = Math.max(0, (it.n || 0) + p.foe.plus); return `相手の攻撃 ${v} を 上回る ${hit(p.run, v + p.n)} の傷`; }, ai: a => isAtk(a.q0) && (a.q0.n || 0) + a.foe.plus >= 10 ? 58 : 0 },
    breakthrough: { cat: 'atk', cost: 1, n: 8, d: '相手の守りを 突破する(守りを全部壊してから 傷)', play: p => { const b = p.foe.blk; p.foe.blk = 0; const n = hit(p.run, p.n); return b ? `相手の守り ${b} を突破して ${n} の傷` : `${n} の傷(突破する守りは無かった)`; }, ai: a => a.foe.blk >= 5 ? 85 : 44 },
    'at the expense of': { cat: 'atk', cost: 1, n: 16, d: '自分の体力 5 を犠牲にして 大きな傷', play: p => { if (p.run.hp <= 5) return '犠牲にできる体力が 残っていない'; loseHp(p.run, 5); return `体力 5 を犠牲にして ${hit(p.run, p.n)} の傷`; }, ai: a => a.run.hp >= 20 && a.inc < a.run.hp - 12 ? 57 : 0 },
    mutual: {
        cat: 'atk', cost: 1, n: 12, d: 'お互いに 同じ数の傷を受ける(自分の分は 守りで防げる)',
        play: p => {
            const ab = Math.min(p.f.blk, p.n), mine = p.n - ab; if (mine >= p.run.hp) return 'いま出すと 自分が倒れる。やめておいた';
            const n = hit(p.run, p.n); p.f.blk -= ab; loseHp(p.run, mine, ab); return `お互いに傷。相手に ${n}、自分に ${mine}` + (ab ? `(守りで ${ab} 防いだ)` : '');
        },
        ai: a => { const mine = 12 - Math.min(a.f.blk, 12); return mine <= 3 && a.inc <= 0 ? 76 : a.foe.hp <= 14 && a.run.hp > mine + a.inc ? 50 : 0; },
    },
    solely: { cat: 'atk', cost: 1, n: 16, d: '手札が この1枚だけの時に出すと 大きな傷。ほかに札があると 小さな傷', play: p => p.f.hand.length ? `手札に ほかの札がある(この1枚だけの時に 大きい)。${hit(p.run, 4)} の傷` : `この1枚だけで ${hit(p.run, p.n)} の傷`, ai: a => a.f.hand.length === 1 ? 86 : 0 },
    quota: { cat: 'atk', cost: 1, n: 15, d: 'ノルマ: このターン 先に札を3枚出していれば 達成。大きな傷', play: p => p.f.played >= 4 ? `ノルマ達成(先に3枚)。${hit(p.run, p.n)} の傷` : `ノルマに届いていない(先に3枚 出してから)。${hit(p.run, 3)} の傷`, ai: a => a.f.played >= 3 ? 88 : 0 },
    diversify: { cat: 'atk', cost: 1, n: 4, d: 'このターンに出した札の 印の種類が多いほど 大きな傷(この札も数える)', play: p => { const k = Math.max(1, new Set(p.f.words.map(w => defOf(w).cat)).size); return `印 ${k}種類。${hit(p.run, p.n * k)} の傷`; }, ai: a => { const k = new Set([...a.f.words.map(w => defOf(w).cat), 'atk']).size; return k >= 2 ? 26 + 12 * k : 0; } },
    accordingly: { cat: 'pow', cost: 1, n: 8, d: '相手の次の手に応じて変わる。攻撃して来るなら 守り、ちがえば 傷', play: p => { if (coming(p.foe) > 0) { addBlk(p.run, p.n); return `相手は攻撃して来る。それに応じて 守り +${p.n}`; } return `相手は攻撃して来ない。それに応じて ${hit(p.run, p.n)} の傷`; }, ai: a => a.inc > 0 ? 71 + Math.min(a.inc, 8) : coming(a.foe) > 0 ? 0 : 52 },

    /* ---------- 金 ---------- */
    liability: { cat: 'coin', cost: 1, d: '前の相手の番に受けた傷を 相手の負債にする(2倍の借り。2ターン後に 守りを無視して払わせる)', play: p => { const a = p.f.lastTaken; return a ? `前の番に受けた傷 ${a} の責任を取らせる。相手に ${debt(p.run, a * 2, 2)} の負債(2ターン後)` : '前の番に 傷を受けていない。責任を問えない'; }, ai: a => a.f.lastTaken >= 6 && a.foe.hp > 12 ? 70 : 0 },
    'in the long run': { cat: 'coin', cost: 1, n: 22, d: '今は何も起きない。4ターン後に 大きな傷(守りを無視)', play: p => `今は何も起きない。長い目で見れば 4ターン後に ${debt(p.run, p.n, 4)} の傷`, ai: a => a.foe.tier >= 2 && a.foe.hp > 30 ? 63 : 0 },
    expedite: { cat: 'coin', cost: 0, d: '相手の借りの支払いを 早める(全部 このターンの終わりに払わせる)', play: p => { if (!p.foe.debts.length) return '早める借りが 相手に無い'; for (const x of p.foe.debts) x.t = 1; return `相手の借り ${sumDebt(p.foe.debts)} の支払いを 早めた。このターンの終わりに 全部払わせる`; }, ai: a => sumDebt(a.foe.debts.filter(x => x.t > 1)) >= 8 ? 80 : 0 },
    generate: { cat: 'coin', cost: 0, x: true, n: 2, d: '気力を 生み出す', play: p => { p.f.en += p.n; return `気力を ${p.n} 生み出した`; }, ai: a => a.f.hand.reduce((s, x) => s + Math.max(0, defOf(x.w).cost), 0) > a.f.en ? 96 : 0 },

    /* ---------- 力 ---------- */
    foster: { cat: 'pow', cost: 1, x: true, n: 1, d: '力を育む。与える傷が 毎ターン 少しずつ育つ', play: p => { p.f.esc += p.n; return `与える傷が 毎ターン +${p.n} ずつ 育っていく`; }, ai: a => a.f.turn <= 2 ? 93 : 25 },
    emphasize: { cat: 'pow', cost: 0, x: true, d: '次に出す札を 強調する(もう1回 効く)', play: p => { p.f.dbl++; return '次に出す札を 強調する(もう1回 効く)'; }, ai: a => a.f.hand.some(x => x.id !== a.c.id && ['atk', 'coin'].includes(defOf(x.w).cat) && defOf(x.w).cost >= 1 && defOf(x.w).cost <= a.f.en) ? 85 : 0 },

    /* ---------- 札 ---------- */
    replenish: { cat: 'card', cost: 1, d: `減った手札を 補充する(${HAND}枚になるまで引く)`, play: p => { const need = HAND - p.f.hand.length; return need > 0 ? `手札を ${drawN(p.run, need)}枚 補充した` : '手札は 減っていない。補充する分が無い'; }, ai: a => { const need = HAND - (a.f.hand.length - 1); return a.f.en >= 2 && need >= 3 ? 96 : a.f.en >= 2 && need >= 2 ? 60 : 0; } },
    retrieve: {
        cat: 'card', cost: 0, d: 'このターン 直前に出した札を 手札に取り戻す',
        play: p => {
            const u = p.f.used, i = u.map(c => c.id !== p.c.id).lastIndexOf(true); if (i < 0) return '取り戻す札が まだ無い(このターンに出した札を 取り戻す)';
            if (p.f.hand.length >= HAND_MAX) return '手札がいっぱいで 取り戻せなかった';
            const c = u.splice(i, 1)[0]; p.f.hand.push(c); return `直前に出した「${nameOf(c)}」を 手札に取り戻した`;
        },
        ai: a => { const c = [...a.f.used].reverse().find(x => x.id !== a.c.id); if (!c) return 0; const d = defOf(c.w); return d.cost >= 1 && d.cost <= a.f.en && ask(a, c) >= 50 ? 70 : 0; },
    },
    procure: {
        cat: 'card', cost: 1, d: 'いま要る札を 山から調達する(相手が攻撃して来るなら 守か封の札、ちがえば 攻の札)',
        play: p => {
            const want = coming(p.foe) > 0 ? ['def', 'deny'] : ['atk'], dr = p.f.draw; let i = dr.length - 1; while (i >= 0 && !want.includes(defOf(dr[i].w).cat)) i--;
            if (i < 0 || p.f.hand.length >= HAND_MAX) return `要る札は 山に見つからなかった。代わりに ${drawN(p.run, 1)}枚引いた`;
            const c = dr.splice(i, 1)[0]; p.f.hand.push(c); p.run.ev.push({ k: 'draw', n: 1 }); return `いま要る「${nameOf(c)}」を 山から調達した`;
        },
        ai: a => a.f.en >= 2 ? (a.inc >= 8 ? 72 : 40) : 0,
    },
    'come across': { cat: 'card', cost: 0, d: '捨て札の中から 偶然 1枚見つける(どれかは選べない)', play: p => { const ds = p.f.disc; if (!ds.length) return '捨て札が まだ無い。何も見つからなかった'; if (p.f.hand.length >= HAND_MAX) return '手札がいっぱいで 拾えなかった'; const c = ds.splice(Math.floor(p.run.rnd() * ds.length), 1)[0]; p.f.hand.push(c); p.run.ev.push({ k: 'draw', n: 1 }); return `捨て札の中で 偶然「${nameOf(c)}」を見つけた`; }, ai: a => a.f.disc.length ? 97 : 0 },
    scrutinize: { cat: 'time', cost: 0, d: '相手の手を 精査する(4手先まで 見えるようになる)。1枚引く', play: p => { p.f.see = Math.max(p.f.see, 4); drawN(p.run, 1); return '相手の4手先まで 精査した。1枚引いた'; }, ai: () => 99 },
    'set aside': { cat: 'card', cost: 0, tgt: true, d: '手札の札を1枚 取っておく(次のターン 最初に引く)', play: p => { const t = p.t; if (!t) return '取っておく札が 手札に無かった'; p.f.hand = p.f.hand.filter(c => c.id !== t.id); p.f.draw.push(t); return `「${nameOf(t)}」を 取っておいた。次のターン 最初に引く`; }, ai: a => a.f.en === 0 && a.f.hand.some(x => x.id !== a.c.id && defOf(x.w).cost >= 1) ? 35 : 0 },
    // 機械は 選ぶ札を うまく決められないので 自分からは出さない
    streamline: { cat: 'card', cost: 0, tgt: true, d: '手札の札を1枚 この戦いの間 省く。1枚引く(山が 簡素になる)', play: p => { const t = p.t; if (!t) return `省く札が 手札に無かった。${drawN(p.run, 1)}枚引いた`; p.f.hand = p.f.hand.filter(c => c.id !== t.id); p.f.exh.unshift(t); drawN(p.run, 1); return `「${nameOf(t)}」を この戦いの間 省いた。1枚引いた`; }, ai: () => 0 },
    overhaul: { cat: 'card', cost: 0, x: true, d: '全面的に見直す。手札・山・捨て札を 全部まぜ直して、手札より1枚多く引く', play: p => { const f = p.f, k = dumpHand(p.run); f.draw = shuffle([...f.draw, ...f.disc], p.run.rnd); f.disc = []; return `手札・山・捨て札を 全部見直した。${drawN(p.run, k + 1)}枚引いた`; }, ai: a => !asking && a.f.played === 0 && a.f.hand.filter(x => x.id !== a.c.id && ask(a, x) > 40).length <= 1 ? 72 : 0 },
    outsource: {
        cat: 'card', cost: 1, d: '外に任せる。山のいちばん上の札が 気力なしで 代わりに働く',
        play: p => {
            const f = p.f; if (!f.draw.length) { if (!f.disc.length) return '任せる札が 山に無かった'; f.draw = shuffle(f.disc, p.run.rnd); f.disc = []; }
            const c = f.draw.pop() as Card, d = defOf(c.w), m = d.play({ ...p, c, n: numOf(c), t: undefined }); (d.x ? f.exh : f.disc).push(c);
            return `山の上の「${nameOf(c)}」に 任せた。${m}`;
        },
        ai: a => a.f.draw.length + a.f.disc.length ? 51 : 0,
    },
};
/** 例文が 魔王・勇者の口調の言葉だけ、職場の真顔の調子に差しかえる */
export const LINES_X700: Record<string, { l: string; lj: string }> = {
    mitigate: { l: 'To mitigate the damage, I replied to everyone again. It did not help.', lj: '被害を軽減するため、もう一度 全員に返信しました。効果はありませんでした。' },
    halt: { l: 'Please halt the printer. It has been printing my resignation letter since nine.', lj: 'プリンターを止めてください。9時からずっと 私の退職届を刷っています。' },
    disrupt: { l: 'I did not mean to disrupt the meeting. I only asked what it was for.', lj: '会議を混乱させるつもりはありませんでした。何のための会議か 聞いただけです。' },
    procure: { l: 'We need to procure forty chairs, six desks, and one person who knows the plan.', lj: '椅子を40脚、机を6台、それと計画を知っている人を1人、調達しないといけません。' },
    'come across': { l: 'If you come across my motivation, please leave it at the front desk.', lj: '私のやる気を見かけたら、受付に預けておいてください。' },
    resolve: { l: 'We resolve every complaint within one day. We do it by closing the ticket.', lj: '苦情はすべて1日以内に解決します。受付票を閉じる、という方法で。' },
    diversify: { l: 'We must diversify our excuses. Traffic has been used eleven times this month.', lj: '言い訳を多様化しないといけません。「渋滞」は今月もう11回使いました。' },
    liability: { l: 'The new intern is a liability. He keeps reading the contracts out loud.', lj: '新しい研修生は 会社の負債になりかねません。契約書を声に出して読むんです。' },
    robust: { l: 'This is a robust schedule. It has survived three managers and zero progress.', lj: '頑丈な日程表です。部長が3人替わり、進み具合がゼロでも、びくともしません。' },
    accordingly: { l: 'Nobody read my report. I have reduced my effort accordingly.', lj: '私の報告書は 誰も読みませんでした。それに応じて、努力を減らしました。' },
};
