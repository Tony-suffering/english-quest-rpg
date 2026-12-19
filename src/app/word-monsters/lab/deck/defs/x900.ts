/* 900点級の 足した言葉。書き方は README.md。 */
import { IDLE, NASTY, addBlk, badCount, banNext, clearBad, cutNext, debt, defOf, delayNext, drawN, dumpHand, foeAct, halveNext, heal, hit, hurtFoe, isAtk, itText, myDebt, numOf, stealNext, stripFoe, sumDebt, voidNext, type AI, type Card, type Def, type Fight, type P } from '../kit';

/** 相手が 自分のために使う手(横領できる物) */
const SELF = ['protect', 'prepare', 'increase', 'escalate', 'recover'];
/** もう一度 効かせてよい札か(選ぶ札・仲間・くり返す札そのものは除く) */
const again = (c: Card, me: Card) => c.id !== me.id && !c.ally && c.w !== 'invoke' && c.w !== 'precedent' && !defOf(c.w).tgt;
/** 使い切った札のうち いちばん新しい物 */
const lastSpent = (f: Fight, me: Card): Card | undefined => { for (let i = f.exh.length - 1; i >= 0; i--) if (again(f.exh[i], me)) return f.exh[i]; };
/** このターン 直前に出した札(prev = その言葉) */
const prevCard = (f: Fight, me: Card, prev?: string): Card | undefined => prev ? [...f.used, ...f.exh].reverse().find(c => c.w === prev && again(c, me)) : undefined;
/** 札の効果を もう一度起こす(くり返しの中から さらに くり返さない) */
let deep = 0;
const replay = (p: P, c: Card): string => { if (deep > 0) return 'くり返しの中では もう くり返せない'; deep++; try { return defOf(c.w).play({ ...p, c, n: numOf(c), t: undefined }); } finally { deep--; } };
/** 手札の残りを出すのに 気力が足りないか */
const short = (a: AI) => a.f.hand.filter(x => x.id !== a.c.id).reduce((s, x) => s + Math.max(0, defOf(x.w).cost), 0) > a.f.en;
const mediate: Def = {
    cat: 'deny', cost: 1, x: true, d: '間に入って 双方を止める。相手は次の番 攻撃できない。こちらも このターン 攻の札を出せない',
    play: p => { banNext(p.run); p.f.noAtk = true; return '間に入って 双方を止めた。相手は次の番 攻撃できない。こちらも このターン 攻の札を出せない'; },
    ai: a => a.inc >= 10 ? 85 : 0,
};

export const X900: Record<string, Def> = {
    /* ---------- 攻 ---------- */
    circumvent: { cat: 'atk', cost: 1, n: 9, d: '相手の守りを 回避して 傷を与える', play: p => `相手の守りを 回避して ${hit(p.run, p.n, true)} の傷`, ai: a => a.foe.blk >= 4 ? 84 : 52 },
    enumerate: { cat: 'atk', cost: 1, n: 3, d: '残りの手札を 1枚ずつ数え上げる。1枚につき 傷', play: p => { const k = p.f.hand.length; return k ? `手札 ${k}枚を 数え上げて ${hit(p.run, p.n * k)} の傷` : '数え上げる手札が 残っていなかった'; }, ai: a => a.f.hand.length - 1 >= 3 ? 44 + 5 * (a.f.hand.length - 1) : 20 },
    prorate: { cat: 'atk', cost: 1, n: 3, d: '日割りで計算する。この戦いの 過ぎたターンの数だけ 傷が大きい', play: p => `${p.f.turn}ターンぶんを 日割りで計算して ${hit(p.run, p.n * p.f.turn)} の傷`, ai: a => a.f.turn >= 3 ? Math.min(40 + 6 * a.f.turn, 120) : 22 },
    inexorable: { cat: 'atk', cost: 2, n: 15, d: '守りでは 止められない傷', play: p => `守りでは止められない ${hit(p.run, p.n, true)} の傷`, ai: a => a.foe.blk >= 5 ? 82 : 49 },
    attrition: { cat: 'atk', cost: 2, x: true, d: '相手の体力が 毎ターン 少しずつ減っていく(ターンごとに 減り方が増える)', play: p => { p.foe.dot = Math.max(p.foe.dot, 2); return '相手の体力が 毎ターン 少しずつ減っていく(ターンごとに 減り方が増える)'; }, ai: a => a.foe.dot > 0 ? 0 : a.foe.hp >= 40 ? 93 : 30 },

    /* ---------- 守 ---------- */
    obstruct: { cat: 'def', cost: 1, n: 13, d: '相手が攻撃して来るなら 道を塞ぐ大きな守り。来ないなら 小さな守り', play: p => { if (isAtk(p.foe.q[0]) && !p.foe.m.noAtk) { addBlk(p.run, p.n); return `相手の攻撃の道を 塞いだ。守り +${p.n}`; } addBlk(p.run, 4); return '相手は攻撃して来ない。塞ぐ物が無く 守り +4'; }, ai: a => isAtk(a.q0) && a.inc > 0 ? 72 + Math.min(a.inc, 12) : 0 },
    uphold: { cat: 'def', cost: 1, n: 8, d: '守りを積む。いまの守りは 次のターンまで 保たれる', play: p => { addBlk(p.run, p.n); p.f.keep = true; return `守り +${p.n}。守りは 次のターンまで 保たれる`; }, ai: a => a.inc > 0 ? 74 + Math.min(a.inc, 9) : 0 },
    ameliorate: { cat: 'def', cost: 1, x: true, n: 8, d: '状況が良くなる。体力が戻り、自分に付いた悪い効果が消える', play: p => { const k = clearBad(p.f), h = heal(p.run, p.n); return `状況を改善した。体力 +${h}` + (k ? `、悪い効果 ${k}個も消えた` : ''); }, ai: a => badCount(a.f) >= 1 ? 90 : a.run.max - a.run.hp >= 8 ? 78 : 0 },
    indemnify: { cat: 'def', cost: 1, x: true, d: '前の相手の番に 失った体力が 補償で全部戻る。自分の借りも 免責になる', play: p => { const k = heal(p.run, p.f.lastTaken), s = sumDebt(p.f.debts); p.f.debts = []; return `前の番に失った体力を 補償させた(+${k})` + (s ? `。借り ${s} も 免責になった` : ''); }, ai: a => Math.min(a.f.lastTaken, a.run.max - a.run.hp) >= 7 || sumDebt(a.f.debts) >= 8 ? 91 : 0 },
    tenacious: { cat: 'def', cost: 0, x: true, d: '次の相手の番 粘りぬく(体力は 1より下がらない)', play: p => { p.f.withstand = true; return '次の相手の番 どんな傷でも 粘りぬく(体力は 1より下がらない)'; }, ai: a => a.inc >= a.run.hp ? 500 : 0 },

    /* ---------- 封 ---------- */
    annul: { cat: 'deny', cost: 1, x: true, d: '相手の次の手を 無効にする', play: p => `相手の「${voidNext(p.run)}」を 無効にした`, ai: a => a.inc >= 9 ? 90 : NASTY.includes(a.q0.w) ? 62 : 0 },
    obviate: { cat: 'deny', cost: 0, x: true, d: '相手の次の手が攻撃なら 未然に防ぐ', play: p => { const it = p.foe.q[0]; if (!isAtk(it)) return `未然に防げるのは攻撃だけ。「${itText(it)}」は止まらない`; return `相手の攻撃「${voidNext(p.run)}」を 未然に防いだ`; }, ai: a => a.inc >= 9 ? 89 : 0 },
    preclude: { cat: 'deny', cost: 1, x: true, d: '相手は次の番 攻撃が できなくなる', play: p => { banNext(p.run); return '相手は次の番 攻撃が できなくなった'; }, ai: a => a.inc >= 10 ? 88 : 0 },
    injunction: {
        cat: 'deny', cost: 2, x: true, d: '相手の攻撃を 差し止める。次の番と その次の番 攻撃できない',
        play: p => { banNext(p.run); const two = isAtk(p.foe.q[1]); if (two) p.foe.q[1] = { ...IDLE }; return `相手の攻撃を 差し止めた。次の番${two ? 'も その次の番も' : ''} 攻撃できない`; },
        ai: a => a.inc >= 10 && isAtk(a.foe.q[1]) ? 93 : a.inc >= 14 ? 80 : 0,
    },
    mediate,
    arbitration: mediate,
    abate: { cat: 'deny', cost: 1, x: true, n: 4, d: '相手の攻撃が この戦いの間 弱まる。拡大も止まる', play: p => { p.foe.plus -= p.n; const e = p.foe.esc; p.foe.esc = 0; p.run.ev.push({ k: 'intent', how: 'cut' }); return `相手の攻撃が この戦いの間 ${p.n} 弱まった` + (e ? '。拡大も止まった' : ''); }, ai: a => a.foe.esc > 0 ? 90 : a.f.turn <= 2 ? 68 : 44 },
    allay: { cat: 'deny', cost: 1, d: '相手の次の攻撃を 和らげる(半分になる)', play: p => { halveNext(p.run); return '相手の次の攻撃を 和らげた(半分になる)'; }, ai: a => a.inc >= 12 ? 80 : a.inc >= 8 ? 56 : 0 },
    plummet: { cat: 'deny', cost: 1, n: 14, d: '相手の次の攻撃が 急落する', play: p => { cutNext(p.run, p.n); return `相手の次の攻撃が 急落する(-${p.n})`; }, ai: a => a.inc >= 10 ? 84 : a.inc >= 6 ? 55 : 0 },
    dispel: { cat: 'deny', cost: 1, d: '一掃する。自分に付いた悪い効果と 相手の強化・守りが 全部消える', play: p => { const k = clearBad(p.f), h = stripFoe(p.foe); return k || h ? '一掃した。' + (k ? `自分の悪い効果 ${k}個` : '') + (k && h ? 'と ' : '') + (h ? '相手の強化と守り' : '') + 'が消えた' : '一掃する物が 無かった'; }, ai: a => badCount(a.f) >= 1 || a.foe.twice || a.foe.plus >= 2 || a.foe.esc > 0 || a.foe.blk >= 8 ? 88 : 0 },
    embezzle: {
        cat: 'deny', cost: 1, x: true, d: '相手が 自分のために使う手(守り・回復・強化)を 横取りして 自分の物にする',
        play: p => { const it = p.foe.q[0]; if (!SELF.includes(it.w)) return `横領できるのは 相手が自分のために使う手だけ。「${itText(it)}」は取れない`; const s = stealNext(p.run); return `相手の「${itText(s)}」を 横領した。${foeAct(p.run, s, 'me')}`; },
        ai: a => ['escalate', 'recover', 'increase', 'prepare'].includes(a.q0.w) ? 88 : a.q0.w === 'protect' ? 55 : 0,
    },

    /* ---------- 時 ---------- */
    encumber: { cat: 'time', cost: 0, x: true, d: '相手に重荷を負わせる。次の手が 1ターン遅れる', play: p => `相手に重荷を負わせた。「${delayNext(p.run)}」が 1ターン遅れる`, ai: a => a.inc >= 9 ? 87 : 0 },
    extrapolate: { cat: 'time', cost: 0, d: '相手の4手先まで 推定する。1枚引く', play: p => { p.f.see = Math.max(p.f.see, 4); drawN(p.run, 1); return '相手の4手先まで 推定した。1枚引いた'; }, ai: () => 99 },
    abridge: {
        cat: 'time', cost: 1, d: '相手の借りの期限を 短縮する。このターンの終わりに 全部払わせる',
        play: p => { if (!p.foe.debts.some(d => d.t > 1)) return '短縮する期限が 相手の借りに無い'; for (const d of p.foe.debts) d.t = 1; return `相手の借り ${sumDebt(p.foe.debts)} の期限を 短縮した。このターンの終わりに 全部払わせる`; },
        ai: a => a.foe.debts.some(d => d.t > 1) && sumDebt(a.foe.debts) >= 8 ? 80 : 0,
    },
    abstain: {
        cat: 'time', cost: 0, d: 'このターンを棄権する。もう札を出せない。残りの気力と手札は 次のターンへ持ちこす',
        play: p => { const k = p.f.en; p.f.saved += k; p.f.en = 0; p.f.retain = true; p.f.cap = p.f.played; return `このターンを棄権した。気力 ${k} と 残りの手札を 次のターンへ持ちこす`; },
        ai: a => a.inc <= 0 && (a.f.half || a.f.noAtk) && a.f.en >= 2 ? 60 : 0,
    },
    moratorium: {
        cat: 'time', cost: 1, d: '支払いの猶予。自分の借りと 締め切りが 2ターン延びる',
        play: p => { const s = sumDebt(p.f.debts), dl = p.f.dl > 0; if (!s && !dl) return '猶予する借りも 締め切りも 無い'; for (const d of p.f.debts) d.t += 2; if (dl) p.f.dl += 2; return (s ? `借り ${s} の支払い` : '') + (s && dl ? 'と ' : '') + (dl ? '締め切り' : '') + 'が 2ターン 猶予された'; },
        ai: a => sumDebt(a.f.debts) >= 8 || (a.f.dl === 1 && a.foe.hp > 20) ? 75 : 0,
    },

    /* ---------- 金 ---------- */
    levy: { cat: 'coin', cost: 1, n: 10, d: '相手に課す。このターンの終わりに 守りを無視して 徴収する', play: p => `相手に ${debt(p.run, p.n, 1)} を課した。このターンの終わりに 守りを無視して 徴収する`, ai: a => a.foe.blk >= 5 ? 70 : 58 },
    repercussion: { cat: 'coin', cost: 1, d: 'このターン与えた傷の半分が 余波として 次のターンにも届く(守りを無視)', play: p => { const k = p.f.dealt; if (!k) return 'このターン まだ傷を与えていない。余波が無い'; return `このターン与えた傷の余波 ${debt(p.run, Math.ceil(k / 2), 2)} が 次のターンに届く`; }, ai: a => a.f.dealt >= 12 ? 64 : 0 },
    subsidize: { cat: 'coin', cost: 0, x: true, n: 2, d: '気力を補助する', play: p => { p.f.en += p.n; return `気力を 補助した(+${p.n})`; }, ai: a => short(a) ? 96 : 0 },
    overdraft: { cat: 'coin', cost: 0, d: '残高を超えて 気力を 2 引き出す。2ターン後に 6 の借りを払う', play: p => { p.f.en += 2; myDebt(p.run, 6, 2); return '残高を超えて 気力を 2 引き出した。次のターンの終わりに 6 の借りを払う'; }, ai: a => short(a) && a.run.hp > 20 && sumDebt(a.f.debts) < 6 ? 60 : 0 },
    liquidate: { cat: 'coin', cost: 0, d: '残りの手札を全部 現金化する。2枚につき 次のターンの気力 +1', play: p => { const k = dumpHand(p.run); if (!k) return '現金化する手札が 残っていなかった'; const g = Math.ceil(k / 2); p.f.saved += g; return `手札 ${k}枚を 現金化した。次のターン 気力 +${g}`; }, ai: a => a.f.en === 0 && a.f.hand.length - 1 >= 2 ? 30 : 0 },
    default: { cat: 'coin', cost: 0, x: true, d: '自分の借り(先送りした傷・請求)を 踏み倒す', play: p => { const s = sumDebt(p.f.debts); p.f.debts = []; return s ? `自分の借り ${s} を 踏み倒した(払わない)` : '踏み倒す借りが 無かった'; }, ai: a => sumDebt(a.f.debts) >= 6 ? 96 : 0 },
    amortize: {
        cat: 'coin', cost: 0, d: '自分の借りを 3回の分割返済に 組み直す',
        play: p => {
            const s = sumDebt(p.f.debts); if (!s) return '分割にする借りが 無かった';
            const t0 = Math.min(...p.f.debts.map(d => d.t)), a = Math.ceil(s / 3), b = Math.ceil((s - a) / 2);
            p.f.debts = [a, b, s - a - b].map((n, i) => ({ n, t: t0 + i })).filter(d => d.n > 0);
            return `借り ${s} を 3回の分割返済に 組み直した(${p.f.debts.map(d => d.n).join('・')})`;
        },
        ai: a => sumDebt(a.f.debts) >= 9 && a.f.debts.length < 3 ? 70 : 0,
    },
    defray: {
        cat: 'coin', cost: 0, d: '自分の借りを いまの守りで まかなう',
        play: p => {
            const s = sumDebt(p.f.debts); if (!s) return 'まかなう借りが 無かった'; if (!p.f.blk) return '借りをまかなう守りが 無い';
            let pay = Math.min(p.f.blk, s); const paid = pay; p.f.blk -= pay;
            for (const d of p.f.debts) { const k = Math.min(d.n, pay); d.n -= k; pay -= k; }
            p.f.debts = p.f.debts.filter(d => d.n > 0);
            return `借りのうち ${paid} を いまの守りで まかなった`;
        },
        ai: a => sumDebt(a.f.debts) >= 5 && a.f.blk >= 5 && !isAtk(a.q0) ? 66 : 0,
    },

    /* ---------- 札 ---------- */
    garner: { cat: 'card', cost: 1, n: 3, d: '札を集める(引く)', play: p => `札を ${drawN(p.run, p.n)}枚 集めた`, ai: () => 95 },
    proliferate: { cat: 'card', cost: 1, x: true, d: '手札が急増する(いまの手札と 同じ枚数を引く)', play: p => { const k = p.f.hand.length; return k ? `手札が 急増した。${drawN(p.run, k)}枚 引いた` : '増やす手札が 残っていなかった'; }, ai: a => a.f.hand.length - 1 >= 2 ? 95 : 0 },
    invoke: {
        cat: 'card', cost: 1, x: true, d: '使い切った札を1枚 もう一度 発動する(手札にはもどらない)',
        play: p => { const c = lastSpent(p.f, p.c); if (!c) return '発動できる 使い切った札が まだ無い'; return `使い切った「${c.w}」を もう一度 発動した。${replay(p, c)}`; },
        ai: a => { const c = lastSpent(a.f, a.c); return c && ['atk', 'coin', 'pow', 'def'].includes(defOf(c.w).cat) ? 72 : 0; },
    },

    /* ---------- 力 ---------- */
    precedent: {
        cat: 'pow', cost: 1, d: '前例にならう。このターン 直前に出した札と 同じ事が もう一度起きる',
        play: p => { const ws = p.f.words, c = prevCard(p.f, p.c, ws[ws.length - 2]); if (!c) return 'このターン 前例になる札を まだ出していない'; return `直前の「${c.w}」を 前例にして もう一度。${replay(p, c)}`; },
        ai: a => { const ws = a.f.words, c = prevCard(a.f, a.c, ws[ws.length - 1]); return c && ['atk', 'coin'].includes(defOf(c.w).cat) ? 78 : 0; },
    },
    addendum: { cat: 'pow', cost: 0, x: true, d: '次に出す札が 追加で もう1回 効く', play: p => { p.f.dbl++; return '次に出す札が 追加で もう1回 効く'; }, ai: a => a.f.hand.some(x => x.id !== a.c.id && ['atk', 'coin'].includes(defOf(x.w).cat) && Math.max(0, defOf(x.w).cost) <= a.f.en) ? 85 : 0 },
    retroactive: {
        cat: 'pow', cost: 1, x: true, n: 3, d: '与える傷が この戦いの間 増える。このターン 先に出した攻の札にも さかのぼって効く',
        play: p => { p.f.plus += p.n; const k = p.f.words.slice(0, -1).filter(w => defOf(w)?.cat === 'atk').length; return `与える傷が この戦いの間 +${p.n}` + (k ? `。先に出した攻の札 ${k}枚にも さかのぼって ${hurtFoe(p.run, p.n * k)} の傷` : ''); },
        ai: a => a.f.turn <= 2 ? 93 : 50,
    },
};
/** 例文が 魔王・勇者の口調の言葉だけ、職場の真顔の調子に差しかえる */
export const LINES_X900: Record<string, { l: string; lj: string }> = {
    arbitration: { l: 'The dispute over the office thermostat has gone to arbitration. Both sides are wearing coats.', lj: '事務所の温度設定をめぐる争いは 仲裁に入りました。双方ともコートを着ています。' },
    enumerate: { l: 'Let me enumerate the reasons I was late. First, I left the house late.', lj: '遅刻の理由を順に挙げます。第一に、家を出るのが遅れました。' },
    invoke: { l: 'I would like to invoke the rule that meetings end at five. I wrote it this morning.', lj: '会議は5時に終わる、という規則を発動します。今朝、私が書きました。' },
    encumber: { l: 'Please do not encumber the new hire with details. He still thinks we have a plan.', lj: '新人に細かい話を背負わせないでください。彼はまだ、うちに計画があると思っています。' },
    subsidize: { l: 'The company will subsidize your lunch, up to the price of one napkin.', lj: '会社が昼食代を補助します。上限は紙ナプキン1枚ぶんです。' },
    attrition: { l: 'We do not lay people off. We reduce headcount through attrition, and by moving the office without telling them.', lj: '当社は解雇をしません。自然減で人を減らします。あとは、知らせずに事務所を移転します。' },
    injunction: { l: 'Accounting has obtained an injunction against my expense report. I only claimed the one boat.', lj: '経理が 私の経費精算に 差し止め命令を取りました。請求した船は1そうだけなのに。' },
};
