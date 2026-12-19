/* 800点級の 足した言葉。書き方は README.md。 */
import { addBlk, badCount, clearBad, cutNext, debt, defOf, delayNext, drawN, dumpHand, halveNext, heal, hit, hurtFoe, IDLE, isAtk, itText, loseHp, NASTY, numOf, stripFoe, sumDebt, voidNext, type AI, type Def, type Foe, type Intent } from '../kit';

/** 相手の次の攻撃の 1回あたりの大きさ(攻撃でなければ 0) */
const perHit = (foe: Foe, it?: Intent) => !it || !isAtk(it) || foe.m.noAtk ? 0 : (() => { const n = Math.max(0, ((it.n || 0) + foe.plus) * (foe.twice ? 2 : 1)); return foe.m.half ? Math.ceil(n / 2) : n; })();
/** 相手の次の攻撃の 合計(差し引きこみ) */
const incoming = (foe: Foe) => { const it = foe.q[0]; return Math.max(0, perHit(foe, it) * (it?.x || 1) - foe.m.sub); };
const foeBuffed = (foe: Foe) => foe.twice || foe.plus >= 2 || foe.esc > 0;
/** reiterate が 自分自身を呼び続けないための目印 */
let again = false;

export const X800: Record<string, Def> = {
    /* ---- 守る・戻す ---- */
    reimburse: { cat: 'def', cost: 0, x: true, d: '前の相手の番に 失った体力が 払い戻される', play: p => `前の番に失った体力が 払い戻された(+${heal(p.run, p.f.lastTaken)})`, ai: a => Math.min(a.f.lastTaken, a.run.max - a.run.hp) >= 7 ? 90 : 0 },
    exempt: {
        cat: 'coin', cost: 1, x: true, d: '自分の借りと 自分に付いた悪い効果が すべて免除になる',
        play: p => { const s = sumDebt(p.f.debts), k = clearBad(p.f); p.f.debts = []; return s || k ? `免除された(借り ${s}、悪い効果 ${k}個が 消えた)` : '免除してもらう物が 無かった'; },
        ai: a => sumDebt(a.f.debts) >= 6 || badCount(a.f) >= 2 ? 96 : badCount(a.f) >= 1 ? 60 : 0,
    },
    precaution: { cat: 'def', cost: 1, x: true, n: 4, d: '用心として 次に受ける攻撃 1回を 無かった事にする。守りも少し積む', play: p => { p.f.guard++; addBlk(p.run, p.n); return `用心した。次に受ける攻撃 1回を 無かった事にする。守り +${p.n}`; }, ai: a => isAtk(a.q0) && (a.q0.x || 1) === 1 && a.inc >= 9 ? 93 : 0 },
    foresee: {
        cat: 'def', cost: 1, n: 8, d: '相手の手が 4手先まで見える。次の手が攻撃なら 見越して 守りを積む',
        play: p => { p.f.see = Math.max(p.f.see, 4); if (!isAtk(p.foe.q[0])) return '4手先まで 見越した。次の手は 攻撃ではない'; addBlk(p.run, p.n); return `攻撃を見越して 守り +${p.n}。4手先まで見える`; },
        ai: a => a.inc > 0 ? 71 + Math.min(a.inc, 9) : 0,
    },
    bolster: { cat: 'def', cost: 1, n: 4, d: '守りを足してから、守り全体を 2倍に強化する', play: p => { addBlk(p.run, p.n); const b = p.f.blk; addBlk(p.run, b); return `守りを強化した(${b} → ${b * 2})`; }, ai: a => a.inc > 0 ? (a.f.blk >= 4 ? 88 : 69) : 0 },
    vigilant: { cat: 'def', cost: 1, n: 5, d: '油断しない。守りを積み、守りは 次のターンまで残る', play: p => { addBlk(p.run, p.n); p.f.keep = true; return `守り +${p.n}。油断せず 守りを 次のターンまで残す`; }, ai: a => a.inc > 0 ? 71 + Math.min(a.inc, 9) : 26 },
    commensurate: {
        cat: 'def', cost: 1, x: true, d: '相手の次の攻撃と ちょうど釣り合う守りを積む',
        play: p => {
            if (p.foe.q[0]?.w === 'inevitable') return '守りでは避けられない攻撃なので 釣り合う守りが無い';
            const need = Math.max(0, Math.round(incoming(p.foe) * (p.f.vul > 0 ? 1.5 : 1)) - p.f.blk);
            if (!need) return '釣り合わせる攻撃が 来ない(守りは もう足りている)'; addBlk(p.run, need); return `相手の攻撃と釣り合うように 守り +${need}`;
        },
        ai: a => a.q0.w === 'damage' && a.inc >= 11 ? 92 : 0,
    },
    conserve: {
        cat: 'def', cost: 0, n: 3, d: '残りの気力を節約して 次のターンに回す。回した気力 1つにつき 守りも積む',
        play: p => { const k = p.f.en; if (!k) return '節約する気力が 残っていなかった'; p.f.saved += k; p.f.en = 0; addBlk(p.run, p.n * k); return `気力 ${k} を節約して 次のターンに回した。守り +${p.n * k}`; },
        ai: a => a.f.en > 0 ? (a.inc > 0 ? 35 : 1) : 0,
    },

    /* ---- 相手の手を止める・弱める ---- */
    avert: { cat: 'deny', cost: 0, x: true, d: '相手の次の手が攻撃なら 回避する(無かった事になる)', play: p => { const it = p.foe.q[0]; if (!isAtk(it)) return `回避できるのは攻撃だけ。「${itText(it)}」は止まらない`; return `相手の攻撃「${voidNext(p.run)}」を 回避した`; }, ai: a => a.inc >= 9 ? 90 : 0 },
    'fall through': {
        cat: 'deny', cost: 0, x: true, d: '相手の次の手が 攻撃でなければ 計画倒れになる',
        play: p => { const it = p.foe.q[0]; if (!it || !it.w) return '相手は 何も計画していなかった'; if (isAtk(it)) return 'ただの攻撃は 計画ではないので 止まらない'; return `相手の「${voidNext(p.run)}」は 計画倒れになった`; },
        ai: a => NASTY.includes(a.q0.w) ? 84 : 0,
    },
    override: { cat: 'deny', cost: 2, x: true, d: '相手の次の手を無効にして、相手の守りも くつがえす', play: p => { const b = p.foe.blk; p.foe.blk = 0; return `相手の「${voidNext(p.run)}」を 無効にした` + (b ? `。守り ${b} も くつがえした` : ''); }, ai: a => a.inc >= 12 ? 91 : NASTY.includes(a.q0.w) ? 61 : 0 },
    abolish: {
        cat: 'deny', cost: 2, x: true, d: '相手の次の手を 廃止する。この戦いの間 その手は 二度と出て来ない',
        play: p => {
            const it = p.foe.q[0]; if (!it || !it.w) return '廃止する手が 無い(相手は 何もしない)';
            const same = (x: Intent) => x.w === it.w && x.n === it.n && x.x === it.x, rest = p.foe.pat.filter(x => !same(x));
            if (rest.length) { p.foe.pat = rest; p.foe.q = p.foe.q.map((x, i) => i > 0 && same(x) ? { ...IDLE } : x); }
            return `相手の「${voidNext(p.run)}」を 廃止した。この戦いの間 二度と出て来ない`;
        },
        ai: a => a.inc >= 12 ? 93 : ['escalate', 'recover', 'prepare', 'confiscate', 'cancel', 'prohibit'].includes(a.q0.w) ? 70 : 0,
    },
    impede: { cat: 'time', cost: 0, x: true, d: '相手の次の手を 妨げて 1ターン遅らせる', play: p => `相手の「${delayNext(p.run)}」を 妨げた。1ターン遅れる`, ai: a => a.inc >= 10 ? 88 : a.inc > 4 ? 45 : 0 },
    hamper: { cat: 'deny', cost: 1, d: '相手の次の攻撃を 妨げて 半分にする', play: p => { if (p.foe.m.half) return 'もう半分になっている。これ以上は 妨げられない'; halveNext(p.run); return '相手の次の攻撃を 妨げた。半分になる'; }, ai: a => a.foe.m.half ? 0 : a.inc >= 10 ? 81 : a.inc >= 6 ? 55 : 0 },
    negligible: {
        cat: 'deny', cost: 1, n: 8, d: '相手の次の攻撃が 1回あたり この数以下なら 無視できる(無かった事になる)',
        play: p => {
            const it = p.foe.q[0]; if (!isAtk(it) || p.foe.m.noAtk) return '相手は攻撃して来ない。無視する物が無い';
            const k = perHit(p.foe, it); if (k > p.n) return `1回 ${k} は 無視できる大きさではない(${p.n} 以下なら 無視できる)`;
            return `相手の「${voidNext(p.run)}」は 小さいので 無視した`;
        },
        ai: a => { const k = perHit(a.foe, a.q0); return a.inc > 0 && k > 0 && k <= numOf(a.c) ? 86 : 0; },
    },
    shortfall: { cat: 'deny', cost: 1, n: 11, d: '相手の次の攻撃に 不足が出る(その分 差し引かれる)', play: p => { cutNext(p.run, p.n); return `相手の次の攻撃に ${p.n} の不足が出る`; }, ai: a => a.inc >= 8 ? 83 : a.inc > 0 ? 50 : 0 },
    curtail: { cat: 'deny', cost: 1, x: true, n: 4, d: '相手の攻撃を この戦いの間 削減する', play: p => { p.foe.plus -= p.n; p.run.ev.push({ k: 'intent', how: 'cut' }); return `相手の攻撃を この戦いの間 ${p.n} 削減した`; }, ai: a => a.f.turn <= 2 ? 68 : 44 },
    dwindle: { cat: 'deny', cost: 1, x: true, n: 1, d: '相手の攻撃が 毎ターン だんだん減っていく', play: p => { p.foe.esc -= p.n; p.run.ev.push({ k: 'intent', how: 'cut' }); return `相手の攻撃が 毎ターン ${p.n} ずつ だんだん減っていく`; }, ai: a => a.f.turn <= 2 ? 84 : a.foe.hp > 30 ? 50 : 0 },
    cease: {
        cat: 'deny', cost: 0, d: '続いている物を やめさせる(相手の毎ターンの拡大、自分が毎ターン受ける傷)',
        play: p => { const a = p.foe.esc > 0, b = p.f.dot > 0; if (!a && !b) return 'やめさせる物が 無かった'; if (a) p.foe.esc = 0; p.f.dot = 0; return (a ? '相手の拡大が 止まった' : '') + (a && b ? '。' : '') + (b ? '毎ターン受けていた傷が 止まった' : ''); },
        ai: a => a.foe.esc > 0 || a.f.dot > 0 ? 89 : 0,
    },
    rescind: {
        cat: 'deny', cost: 1, d: '相手の強化(準備・増加・拡大)を 撤回させる。自分に付いた悪い効果も 撤回される',
        play: p => { const had = p.foe.twice || p.foe.plus > 0 || p.foe.esc > 0, k = clearBad(p.f); p.foe.twice = false; p.foe.plus = Math.min(0, p.foe.plus); p.foe.esc = Math.min(0, p.foe.esc); return had || k ? `撤回させた(${had ? '相手の強化' : ''}${had && k ? ' と ' : ''}${k ? `自分の悪い効果 ${k}個` : ''}が 消えた)` : '撤回させる物が 無かった'; },
        ai: a => foeBuffed(a.foe) ? 87 : badCount(a.f) >= 1 ? 70 : 0,
    },
    lapse: { cat: 'time', cost: 0, d: '相手の強化と守りが 失効する', play: p => stripFoe(p.foe) ? '相手の強化と守りが 失効した' : '失効する物が 相手に無かった', ai: a => foeBuffed(a.foe) || a.foe.blk >= 8 ? 86 : 0 },
    susceptible: { cat: 'deny', cost: 0, d: '相手が 傷を受けやすくなる(2ターン 受ける傷 +50%)', play: p => { p.foe.vul = Math.max(p.foe.vul, 2); return '相手は 傷を受けやすくなった。2ターン 受ける傷 +50%'; }, ai: a => a.foe.vul > 0 ? 0 : 79 },
    jeopardize: { cat: 'deny', cost: 1, d: '相手を 危険にさらす(4ターン 受ける傷 +50%)', play: p => { p.foe.vul = Math.max(p.foe.vul, 4); return '相手を 危険にさらした。4ターン 受ける傷 +50%'; }, ai: a => a.foe.vul > 0 ? 0 : a.foe.hp > 30 ? 80 : 60 },
    detrimental: { cat: 'deny', cost: 1, x: true, n: 2, d: '相手に害が出る。毎ターン 傷を受け、ターンごとに重くなる', play: p => { if (p.foe.dot >= p.n) return 'もう害が出ている。これ以上は 重ならない'; p.foe.dot = p.n; return `相手に害が出た。毎ターン ${p.n} の傷を受け、ターンごとに重くなる`; }, ai: a => a.foe.dot > 0 ? 0 : a.foe.hp > 18 ? 80 : 25 },

    /* ---- 攻める ---- */
    bypass: { cat: 'atk', cost: 1, n: 8, d: '相手の守りを 迂回して 傷を与える(守りを無視)', play: p => `守りを迂回して ${hit(p.run, p.n, true)} の傷`, ai: a => a.foe.blk >= 4 ? 82 : 51 },
    dismantle: { cat: 'atk', cost: 1, n: 6, d: '相手の守りを 全部 解体してから 傷を与える', play: p => { const b = p.foe.blk; p.foe.blk = 0; return (b ? `相手の守り ${b} を解体して ` : '解体する守りは無かった。') + `${hit(p.run, p.n)} の傷`; }, ai: a => a.foe.blk >= 5 ? 86 : 48 },
    'wrap up': { cat: 'atk', cost: 1, n: 12, d: '弱った相手を 終わらせる(体力が少なければ とどめ。多ければ 小さな傷)', play: p => { if (p.foe.hp <= p.n) { hurtFoe(p.run, p.foe.hp + p.foe.blk, true); return 'この戦いを 終わらせた'; } return `まだ終わらせるには早い(体力 ${p.n} 以下で とどめ)。${hit(p.run, 5)} の傷`; }, ai: a => a.foe.hp <= numOf(a.c) ? 300 : 20 },
    spearhead: { cat: 'atk', cost: 1, n: 13, d: 'このターン 最初に出すと 先頭に立って 大きな傷。あとから出すと 小さな傷', play: p => p.f.played <= 1 ? `先頭に立って ${hit(p.run, p.n)} の傷` : `先頭ではなかった(このターン 最初に出すと大きい)。${hit(p.run, 5)} の傷`, ai: a => a.f.played === 0 ? 99.5 : 22 },
    culminate: { cat: 'atk', cost: 1, n: 5, d: 'このターン 先に札を出すほど 大きくなる。最後に出すと 最高潮', play: p => { const k = Math.max(1, p.f.played); return `このターン ${k}枚めで 最高潮に達した。${hit(p.run, p.n * k)} の傷`; }, ai: a => a.f.played ? 32 + 15 * a.f.played : 0 },
    outweigh: { cat: 'atk', cost: 1, n: 14, d: '自分の体力が 相手の体力を 上回っていれば 大きな傷。ちがえば 小さな傷', play: p => p.run.hp > p.foe.hp ? `体力で上回っている。${hit(p.run, p.n)} の傷` : `体力で上回っていない。${hit(p.run, 5)} の傷`, ai: a => a.run.hp > a.foe.hp ? 76 : 20 },
    volatile: { cat: 'atk', cost: 1, n: 11, d: '傷の大きさが 激しく変動する(1 から この数の2倍まで)', play: p => { const v = 1 + Math.floor(p.run.rnd() * 2 * p.n); return `今回は ${v} に振れた。${hit(p.run, v)} の傷`; }, ai: () => 52 },
    deplete: { cat: 'atk', cost: -1, n: 9, d: '残りの気力を 使い果たして、その分だけ大きな傷', play: p => { const k = p.f.en; p.f.en = 0; return k ? `気力 ${k} を 使い果たして ${hit(p.run, p.n * k)} の傷` : '使い果たす気力が 残っていなかった'; }, ai: a => a.f.en >= 2 && !a.f.hand.some(x => x.id !== a.c.id && defOf(x.w).cost === 0) ? 48 + a.f.en : 0 },
    relinquish: { cat: 'atk', cost: 0, d: '自分の守りを 全部 手放す。手放した分の傷を 相手に与える', play: p => { const b = p.f.blk; if (!b) return '手放す守りが 無かった'; p.f.blk = 0; return `守り ${b} を手放して ${hit(p.run, b)} の傷`; }, ai: a => a.f.blk >= 5 && !isAtk(a.q0) ? 72 : 0 },
    reiterate: {
        cat: 'pow', cost: 1, d: 'このターン 直前に出した札を もう一度 繰り返す',
        play: p => {
            const w = p.f.words[p.f.words.length - 2];
            if (!w) return 'このターン まだ何も出していない。繰り返す物が無い';
            const c = [...p.f.exh, ...p.f.used].reverse().find(x => x.w === w && x.id !== p.c.id);
            if (again || w === 'reiterate' || w[0] === '@' || !c) return `「${w}」は 繰り返せなかった`;
            again = true;
            try { return `直前の「${w}」を 繰り返した。${defOf(w).play({ ...p, c, n: numOf(c), t: undefined })}`; } finally { again = false; }
        },
        ai: a => { const w = a.f.words[a.f.words.length - 1], d = w && w !== 'reiterate' && w[0] !== '@' ? defOf(w) : null; return d && (d.cat === 'atk' || d.cat === 'coin') && d.cost >= 1 ? 79 : 0; },
    },

    /* ---- 力・時 ---- */
    augment: { cat: 'pow', cost: 1, x: true, n: 5, d: '与える傷を この戦いの間 増強する', play: p => { p.f.plus += p.n; return `与える傷を この戦いの間 +${p.n} 増強した`; }, ai: () => 94 },
    devote: {
        cat: 'pow', cost: 0, x: true, n: 3, d: '体力を 4 捧げて、与える傷を この戦いの間 増やす',
        play: p => { if (p.run.hp <= 4) return '捧げる体力が 足りなかった'; loseHp(p.run, 4); p.f.plus += p.n; return `体力 4 を捧げた。与える傷が この戦いの間 +${p.n}`; },
        ai: a => a.f.turn <= 2 && a.run.hp >= 20 && a.inc < a.run.hp - 10 ? 93 : 0,
    },
    provisional: { cat: 'pow', cost: 1, d: 'このターンだけの 仮の力。与える傷 2倍', play: p => { p.f.interim = true; return 'このターンだけ 与える傷 2倍(仮の力。ターンが終わると消える)'; }, ai: (a: AI) => !a.f.interim && a.f.en >= 3 && a.f.hand.filter(x => defOf(x.w).cat === 'atk').length >= 2 ? 91 : 0 },
    prolong: { cat: 'time', cost: 0, d: 'このターンの守りと一時の力、相手に付けた弱りを 次のターンまで長引かせる', play: p => { p.f.keep = p.f.keepPow = true; if (p.foe.vul > 0) p.foe.vul++; return 'このターンの守りと力を 次のターンまで 長引かせる'; }, ai: a => a.f.blk - Math.max(0, a.inc + a.f.blk) >= 6 || a.f.interim ? 59 : 0 },
    pending: { cat: 'time', cost: 0, d: '次に出す札を 保留中にする。次のターンの始めに 2倍で効く', play: p => { p.f.withhold = true; return '次に出す札は 保留中になる。次のターンの始めに 2倍で効く'; }, ai: a => !a.f.withhold && a.inc <= 0 && a.f.en >= 1 && a.foe.hp > 20 ? 40 : 0 },
    adjourn: {
        cat: 'time', cost: 0, x: true, d: '休会にする。相手の次の手は 1ターン先に延び、こちらの残りの手札も 流れる',
        play: p => { const t = delayNext(p.run), k = dumpHand(p.run); return `休会にした。相手の「${t}」は 1ターン先へ。こちらの手札 ${k}枚も 流れた`; },
        ai: a => a.inc >= 10 && (a.f.en === 0 || a.f.hand.length <= 2) ? 89 : 0,
    },
    disclose: { cat: 'time', cost: 0, d: '相手の手が 4手先まで 明かされる。1枚引く', play: p => { p.f.see = Math.max(p.f.see, 4); drawN(p.run, 1); return '相手の手を 4手先まで 明かした。1枚引いた'; }, ai: () => 99 },

    /* ---- 金(気力・借り)・札 ---- */
    subsidy: { cat: 'coin', cost: 0, x: true, n: 2, d: '補助金が出る。気力が増える', play: p => { p.f.en += p.n; return `補助金が出た。気力 +${p.n}`; }, ai: a => a.f.hand.length >= 3 ? 96 : 0 },
    rebate: { cat: 'coin', cost: 0, d: 'このターン 先に札を2枚出していれば 払った気力のうち 1 が戻る', play: p => { if (p.f.played < 3) return 'まだ割戻しは無い(このターン 先に2枚 出してから)'; p.f.en += 1; return '割戻しで 気力が 1 戻った'; }, ai: a => a.f.played >= 2 ? 96 : 0 },
    earmark: { cat: 'coin', cost: 0, d: '残りの気力を 次のターンのために取っておく。次のターン 2 増えて戻る', play: p => { const k = p.f.en; if (!k) return '取っておく気力が 残っていなかった'; p.f.saved += k + 2; p.f.en = 0; return `気力 ${k} を取っておいた。次のターン ${k + 2} になって戻る`; }, ai: a => a.f.en > 0 ? 1 : 0 },
    exorbitant: { cat: 'coin', cost: 2, n: 32, d: '法外な額を 請求する。3ターン後に 守りを無視して払わせる', play: p => `法外な ${debt(p.run, p.n, 3)} を請求した。3ターン後に 守りを無視して払わせる`, ai: a => a.foe.hp > 26 ? 66 : 15 },
    accrue: {
        cat: 'coin', cost: 1, x: true, d: '相手の借りに 利息がたまる(今すぐ +30%、そのあとも 毎ターン +30%)',
        play: p => { const a = sumDebt(p.foe.debts); for (const d of p.foe.debts) d.n = Math.ceil(d.n * 1.3); p.foe.interest = true; return a ? `相手の借りに 利息がたまった(${a} → ${sumDebt(p.foe.debts)})。このあとも 毎ターン +30%` : '相手の借りは まだ無い。これから付く借りには 毎ターン 利息がたまる'; },
        ai: a => a.foe.debts.length ? 76 : 0,
    },
    accelerate: {
        cat: 'coin', cost: 0, d: '相手の借りの期限を 早める。全部 このターンの終わりに払わせる',
        play: p => { if (!p.foe.debts.length) return '期限を早める借りが 相手に無い'; for (const d of p.foe.debts) d.t = 1; return `相手の借り ${sumDebt(p.foe.debts)} の期限を早めた。このターンの終わりに 払わせる`; },
        ai: a => a.foe.debts.some(d => d.t > 1) && sumDebt(a.foe.debts) >= 8 ? 75 : 0,
    },
    liable: {
        cat: 'coin', cost: 1, d: '前の相手の番に受けた傷の 責任を取らせる(1.5倍を 次の番に 守りを無視して払わせる)',
        play: p => { const a = p.f.lastTaken; return a ? `前の番に受けた傷 ${a} の責任を取らせる。${debt(p.run, Math.ceil(a * 1.5), 1)} を 次の番に払わせる` : '前の番に 傷を受けていない。責任を問えない'; },
        ai: a => a.f.lastTaken >= 5 ? 55 + a.f.lastTaken * 2 : 0,
    },
    validate: {
        cat: 'card', cost: 0, d: '使い切った札を1枚 もう一度 有効にして 手札にもどす',
        play: p => { let i = p.f.exh.length - 1; while (i >= 0 && p.f.exh[i].ally) i--; if (i < 0) return '使い切った札が まだ無い'; const c = p.f.exh.splice(i, 1)[0]; p.f.hand.push(c); return `使い切った「${c.w}」を もう一度 有効にして 手札にもどした`; },
        ai: a => a.f.exh.some(c => !c.ally) ? 62 : 0,
    },
};
/** 例文が 魔王・勇者の口調の言葉だけ、職場の真顔の調子に差しかえる */
export const LINES_X800: Record<string, { l: string; lj: string }> = {
    reimburse: { l: 'We will reimburse your taxi fare. Please submit the receipt, the route, and a short apology.', lj: 'タクシー代は払い戻します。領収書と経路と、短いおわびを提出してください。' },
    exempt: { l: 'Managers are exempt from the no-meeting rule. That is why we still have meetings.', lj: '管理職は 会議禁止のルールを免除されています。だから まだ会議があるんです。' },
    provisional: { l: 'This is a provisional schedule. The final one will be decided after the deadline.', lj: 'これは仮の日程です。正式な日程は 締め切りのあとに決まります。' },
    avert: { l: 'We managed to avert a crisis this morning. Someone refilled the coffee machine.', lj: '今朝は危機を回避できました。誰かがコーヒーマシンに補充したんです。' },
    jeopardize: { l: 'I do not want to jeopardize the project. That is why I have not touched it.', lj: 'この企画を危険にさらしたくないんです。だから手をつけていません。' },
    vigilant: { l: 'Please stay vigilant near the shared fridge. My yogurt had my name on it.', lj: '共用の冷蔵庫のそばでは 油断しないでください。私のヨーグルトには 名前が書いてありました。' },
    override: { l: 'The manager can override any decision. He usually does it right after we finish the work.', lj: '部長はどんな決定でも覆せます。たいてい 私たちが作業を終えた直後に覆します。' },
    liable: { l: 'The company is not liable for lunches left in the fridge. Neither is whoever ate mine, apparently.', lj: '冷蔵庫に置いた昼食について 会社は責任を負いません。私のを食べた人も 負わないようです。' },
    subsidy: { l: 'The company offers a lunch subsidy. It covers the napkin.', lj: '会社から昼食の補助金が出ます。ナプキン代がまかなえます。' },
    prolong: { l: 'I do not want to prolong this meeting. I have only nine more slides about being brief.', lj: 'この会議を長引かせたくはありません。手短に話すことについてのスライドが あと9枚あるだけです。' },
};
