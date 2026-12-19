/**
 * 言葉の札で 組む旅(試作)。中身だけ。画面は Deck.tsx。
 * クイズは1つも出ない。英単語の意味そのものが 札の効果になる(postpone = 相手の次の手が1ターン延びる)。
 * 札には英単語と印しか書かない。意味を知っている人だけが 何が起きる札か分かる。相手も同じ言葉を使ってくる。
 * 1回の旅 = 6つの場所(戦い・戦い・ごほうび・強敵・泉・ぬし)。戦いの前に「誓い」を1つ立てられる。
 * 乱数は種から作る。調整用の自動プレイ simulate() も ここにある。
 */
import { DEFS } from './defs';
import { F, HAND, IDLE, addBlk, canUp, drawN, fill, foeAct, has, heal, hurtFoe, isAtk, itText, loseHp, numOf, pickOne, shuffle, vowOn, type Card, type Cat, type Ev, type Fight, type Foe, type Intent, type Mon, type Run, type Say, type W } from './kit';
export { DEFS, canUp, itText };
export type { Ally, Card, Cat, Ev, Fight, Foe, Intent, IntentFx, Mon, Phase, Run, Say, W } from './kit';

export const NODES = ['fight', 'fight', 'gift', 'elite', 'rest', 'boss'] as const;
export const NODE_JA: Record<string, string> = { fight: '戦い', gift: 'ごほうび', elite: '強敵', rest: '泉', boss: 'ぬし' };
export const START_HP = 45, EN = 3, REST_HEAL = 18, TOTAL = 990;
export const CAT: Record<Cat, { ja: string; color: string }> = {
    atk: { ja: '攻', color: '#F2705A' }, def: { ja: '守', color: '#5AA9F2' }, time: { ja: '時', color: '#B98CF5' }, deny: { ja: '封', color: '#F28AC0' },
    coin: { ja: '金', color: '#F6C85F' }, card: { ja: '札', color: '#6FD98A' }, pow: { ja: '力', color: '#FF9A3C' },
};
export const RELIC: Record<string, { ja: string; d: string }> = {
    shield: { ja: '石のたて', d: '毎ターン 守り 4 から始まる' },
    spark: { ja: '火打ち石', d: '戦いの最初のターン 気力 +2' },
    whet: { ja: 'とぎ石', d: '与える傷 すべて +2' },
    fruit: { ja: '命の実', d: '戦いに勝つたび 体力 +8' },
    thorn: { ja: 'とげの衣', d: '攻撃を1回 受けるたび 相手に 3 の傷' },
    prism: { ja: '七色の石', d: '700点級から上の札を出すたび 守り +3' },
    ledger: { ja: '取り立て帳', d: '相手に付ける借りが すべて +50%' },
    glass: { ja: '砂時計', d: '使い切りの札を出すたび 1枚引く' },
    lens: { ja: '見通しの眼鏡', d: '相手の手が いつも 2手先まで見える' },
    echo: { ja: 'やまびこ', d: '毎ターン 最初に出した札が 2回 効く' },
};
export const VOW: Record<string, { ja: string; d: string; g: string; lose: string }> = {
    light: { ja: '身軽の誓い', d: '毎ターン 手札を2枚 少なく引く', g: '与える傷 +40%', lose: '' },
    once: { ja: '一度きりの誓い', d: '同じターンに 同じ言葉を 2回 出さない', g: '毎ターン 気力 +1', lose: '破ると その札を 旅から失う' },
    clean: { ja: '無傷の誓い', d: 'この戦いで 体力を 8より多く 失わない', g: 'ごほうびの札を 2枚 取れる', lose: '破ると いちばん新しい札を 失う' },
    swift: { ja: '速攻の誓い', d: '決まったターン数の内に 倒す', g: '勝つと 体力 +12', lose: '破ると 最大体力 -8' },
    bare: { ja: '捨て身の誓い', d: '盾の印の札を 出さない', g: '与える傷 +50%', lose: '破ると 最大体力 -8' },
};
export const swiftTurns = (tier: number) => tier >= 3 ? 7 : tier === 2 ? 5 : 4;

export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** 相手だけが使う言葉(説明は ことば帳用) */
export const FOE_ONLY: Record<string, { cat: Cat; d: string }> = {
    restrict: { cat: 'deny', d: '相手が使う: 次のターン こちらが出せる札は 3枚までに制限される' },
    shortage: { cat: 'card', d: '相手が使う: 次のターン こちらの手札が 2枚 不足する' },
    surcharge: { cat: 'coin', d: '相手が使う: 次のターン 最初に出す札の気力に 追加料金 +1' },
    deteriorate: { cat: 'atk', d: '相手が使う: 毎ターン傷を受け、ターンごとに 悪化していく' },
};
export const catOf = (w: string): Cat => DEFS[w]?.cat || FOE_ONLY[w]?.cat || 'atk';
export const descOf = (w: string): string => DEFS[w]?.d || FOE_ONLY[w]?.d || '';
/** 札の気力(-1 = 残り全部) */
export function costOf(c: Card, f?: Fight | null): number {
    const d = DEFS[c.w]; if (d.cost < 0) return -1;
    let k = d.cost - (d.n == null ? c.up : 0); if (k < 0) k = 0;
    if (f && f.sur && f.played === 0) k++;
    return k;
}
/** いま出せるか */
export function canPlay(run: Run, c: Card): boolean {
    const f = run.fight; if (!f || run.phase !== 'fight') return false;
    const k = costOf(c, f); if (k > f.en) return false;
    if (f.noAtk && DEFS[c.w].cat === 'atk') return false;
    if (f.cap > 0 && f.played >= f.cap) return false;
    return true;
}

/* ---------- 相手の手 ---------- */
const A = (n: number, x?: number): Intent => ({ w: 'damage', n, x }), I = (w: string, n?: number): Intent => ({ w, n });
const TIERS: { hp: [number, number]; rar: string[]; base: number; pats: Intent[][] }[] = [
    { hp: [30, 34], rar: ['common'], base: 7, pats: [[A(13), I('protect', 6), A(7), I('prepare'), A(8)], [A(12), A(6), I('increase'), A(5, 2), I('protect', 6)], [A(14), I('protect', 5), A(6), I('prepare'), A(7)]] },
    { hp: [40, 46], rar: ['uncommon'], base: 9, pats: [[A(10), I('restrict'), A(12), I('protect', 8), I('invoice', 10)], [A(6, 2), I('shortage'), A(11), I('prepare'), A(9)], [I('postpone'), A(10), I('deteriorate'), I('protect', 9), A(13)]] },
    { hp: [64, 72], rar: ['rare'], base: 11, pats: [[A(12), I('prepare'), I('inevitable', 10), I('protect', 12), I('prohibit'), A(7, 3)], [I('escalate'), A(8, 2), I('confiscate'), A(13), I('surcharge'), I('recover', 10)]] },
    { hp: [112, 122], rar: ['legend', 'myth'], base: 13, pats: [[A(11), I('cancel'), I('prepare'), A(13), I('protect', 14), I('expire'), A(7, 3), I('recover', 12)], [I('escalate'), A(7, 2), I('postpone'), I('inevitable', 12), I('confiscate'), I('prepare'), A(14), I('prohibit')]] },
];
function makeFoe(run: Run): Foe {
    const kind = NODES[run.node], tier = kind === 'boss' ? 3 : kind === 'elite' ? 2 : run.node === 0 ? 0 : 1, T = TIERS[tier];
    const cand = run.mons.filter(m => T.rar.includes(m.rarity)), mon = cand.length ? pickOne(cand, run.rnd) : run.mons[0];
    const hp = T.hp[0] + Math.floor(run.rnd() * (T.hp[1] - T.hp[0] + 1)), pat = pickOne(T.pats, run.rnd);
    const sig = pat.map(x => x.w).find(w => DEFS[w] && w !== 'damage' && w !== 'protect') || 'damage';
    const foe: Foe = { mon, tier, hp, max: hp, blk: 0, plus: 0, esc: 0, vul: 0, twice: false, dot: 0, debts: [], interest: false, q: [], pat, pi: 0, done: 0, sig, base: T.base, m: { sub: 0, half: false, divert: false, noAtk: false } };
    fill(foe);
    return foe;
}
/** 相手の手の見え方(いまの数字)。first = すぐ次の手 */
export function intentView(run: Run, i: number): { w: string; n: number; num: boolean; x: number; cat: Cat; off: boolean } {
    const f = F(run), foe = f.foe, it = foe.q[i] || IDLE; let n = it.n || 0; const first = i === 0;
    if (isAtk(it)) { n = Math.max(0, n + foe.plus) * (first && foe.twice ? 2 : 1); if (first && foe.m.half) n = Math.ceil(n / 2); if (first) n = Math.max(0, n - Math.ceil(foe.m.sub / (it.x || 1))); }
    else if (n && first && foe.twice) n *= 2;
    return { w: it.w, n, num: it.n != null, x: it.x || 1, cat: catOf(it.w), off: first && isAtk(it) && foe.m.noAtk };
}
/* ---------- 旅の流れ ---------- */
/** だれでも持って出る札 と 相棒ごとの3語 */
export const BASE = ['damage', 'damage', 'protect', 'deduct', 'postpone', 'refund', 'supply'];
export const KIT: string[][] = [['consecutive', 'complete', 'prepare'], ['reduce', 'inevitable', 'additional'], ['invoice', 'deposit', 'estimate']];
const say = (run: Run, by: Say['by'], w: string, text: string) => {
    const s: Say = { by, w, j: w ? run.dict[w]?.j || '' : '', text }; run.log.push(s); run.ev.push({ k: 'say', s });
    if (w) { const b = run.book[w] || (run.book[w] = { n: 0, last: '' }); b.n++; b.last = (by === 'foe' ? '相手: ' : '') + text; }
};
const out = (run: Run): Ev[] => run.ev.splice(0);
/** 記録と発言に使う言葉(仲間の札は そのモンスターの言葉) */
const wordOf = (c: Card) => c.ally ? c.ally.sig : c.w;

export function newRun(words: W[], mons: Mon[], partner: number, seed: number): Run {
    const dict: Record<string, W> = {}; for (const w of words) dict[w.w] = w;
    const run: Run = {
        rnd: rng(seed), dict, mons, partner, hp: START_HP, max: START_HP, deck: [], relics: [], node: 0, phase: 'vow', fight: null, next: null, vows: [],
        offer: [], picks: 1, relicOffer: [], pickMode: null, book: {}, log: [], ev: [], kills: 0, nid: 1, turns: 0, plays: 0, kept: 0,
    };
    run.deck = [...BASE, ...(KIT[partner] || KIT[0])].map(w => ({ id: run.nid++, w, up: 0, g: 0 }));
    toVow(run);
    return run;
}
function toVow(run: Run) { run.next = makeFoe(run); run.vows = shuffle(Object.keys(VOW), run.rnd).slice(0, 3); run.phase = 'vow'; run.fight = null; }
/** 誓いを選ぶ(-1 = 誓わない)と 戦いが始まる */
export function chooseVow(run: Run, i: number): Ev[] {
    if (run.phase !== 'vow' || !run.next) return [];
    const foe = run.next; run.next = null;
    run.fight = {
        foe, draw: shuffle([...run.deck], run.rnd), hand: [], disc: [], used: [], exh: [], en: 0, blk: 0, turn: 0, pend: null,
        plus: 0, esc: 0, vul: 0, dot: 0, debts: [], guard: 0, dbl: 0, prepNext: false, halfNext: false, half: false,
        interim: false, pledge: false, keep: false, keepPow: false, withhold: false, withstand: false, defer: false, retain: false, delayed: [],
        saved: 0, played: 0, dealt: 0, ab: 0, lastTaken: 0, lost: 0, see: has(run, 'lens') ? 2 : 1, dl: 0, words: [],
        fPost: false, fCancel: false, cap: 0, short: 0, sur: false, noAtk: false, vow: i >= 0 ? run.vows[i] || null : null, broken: false, renege: false, recruited: false,
    };
    // 最初の戦いの1ターンめは 相手の大きな手に 言葉で応えられる手札にする
    if (run.node === 0) { const f = run.fight; for (const w of ['damage', 'deduct', 'postpone']) { const k = f.draw.findIndex(c => c.w === w); if (k >= 0) f.draw.push(f.draw.splice(k, 1)[0]); } }
    run.phase = 'fight';
    startTurn(run);
    return out(run);
}
function breakVow(run: Run, why: string, card?: Card) {
    const f = F(run); if (!f.vow || f.broken || f.renege) return;
    f.broken = true; let lost = '';
    if (f.vow === 'once' && card) { run.deck = run.deck.filter(c => c.id !== card.id); for (const k of ['hand', 'draw', 'disc', 'used', 'exh'] as const) f[k] = f[k].filter(c => c.id !== card.id); lost = `札「${card.w}」を 旅から失った`; }
    else if (f.vow === 'clean') { const c = run.deck[run.deck.length - 1]; if (c) { run.deck = run.deck.filter(x => x.id !== c.id); for (const k of ['hand', 'draw', 'disc', 'used', 'exh'] as const) f[k] = f[k].filter(x => x.id !== c.id); lost = `いちばん新しい札「${c.w}」を 失った`; } }
    else if (f.vow === 'swift' || f.vow === 'bare') { run.max -= 8; run.hp = Math.min(run.hp, run.max); lost = '最大体力 -8'; }
    run.ev.push({ k: 'vowBroken' }); say(run, 'sys', '', `${VOW[f.vow].ja}を破った(${why})。${lost}。誓いの力も消えた`);
}
function startTurn(run: Run) {
    const f = F(run);
    f.turn++; run.turns++;
    f.en = EN + (vowOn(f, 'once') ? 1 : 0) + f.saved + (f.turn === 1 && has(run, 'spark') ? 2 : 0); f.saved = 0;
    f.blk = (f.keep ? f.blk : 0) + (has(run, 'shield') ? 4 : 0); f.keep = false;
    if (!f.keepPow) { f.interim = false; f.pledge = false; } f.keepPow = false;
    f.half = f.halfNext; f.halfNext = false; f.plus += f.esc;
    f.dbl = (f.prepNext ? 1 : 0) + (has(run, 'echo') ? 1 : 0); f.prepNext = false;
    f.played = 0; f.dealt = 0; f.withhold = false; f.pend = null; f.words = [];
    f.retain = false;
    drawN(run, Math.max(1, HAND - f.short - (vowOn(f, 'light') ? 2 : 0))); f.short = 0;
    if (f.vow === 'swift' && f.turn > swiftTurns(f.foe.tier)) breakVow(run, `${swiftTurns(f.foe.tier)}ターンを過ぎた`);
    if (f.dl > 0 && --f.dl === 0) { say(run, 'sys', 'deadline', '締め切りを過ぎた。自分に 10 の傷'); loseHp(run, 10); if (run.hp <= 0) { run.phase = 'lose'; run.ev.push({ k: 'dead' }); return; } }
    // 保留・延期されていた札が ここで効く
    const dl = f.delayed; f.delayed = [];
    for (const d of dl) { if (run.phase !== 'fight') break; const msg = effect(run, d.c, d.mul); say(run, 'me', wordOf(d.c), `(遅れて効いた) ${msg}`); if (f.foe.hp <= 0) { winFight(run); return; } }
}
function effect(run: Run, c: Card, reps: number, t?: Card): string {
    const f = F(run), d = DEFS[c.w]; let msg = '';
    f.ab = 0;
    for (let i = 0; i < reps; i++) { msg = d.play({ run, f, foe: f.foe, n: numOf(c), c, t }); if (f.foe.hp <= 0) break; }
    if (f.ab > 0) msg += `(相手の守りが ${f.ab} 防いだ)`;
    return reps > 1 ? `${msg}(${reps}回 効いた)` : msg;
}
/** 札を出す。相手を選ぶ札(promote)は 1回めで選ぶ待ちになり、2回めに選んだ札の id を渡す */
export function play(run: Run, id: number): Ev[] {
    const f = run.fight; if (!f || run.phase !== 'fight') return [];
    let c: Card | undefined, t: Card | undefined;
    if (f.pend != null) {
        c = f.hand.find(x => x.id === f.pend); t = f.hand.find(x => x.id === id); f.pend = null;
        if (!c || !t || t.id === c.id) return out(run);
    } else {
        c = f.hand.find(x => x.id === id); if (!c || !canPlay(run, c)) return [];
        if (DEFS[c.w].tgt && f.hand.length > 1) { f.pend = c.id; return out(run); }
    }
    const d = DEFS[c.w], k = costOf(c, f), cw = wordOf(c);
    if (k > 0) f.en -= k;
    f.hand = f.hand.filter(x => x.id !== (c as Card).id); (d.x ? f.exh : f.used).push(c); run.plays++;
    if (f.vow === 'once' && f.words.includes(c.w)) breakVow(run, `「${c.w}」を 2回 出した`, c);
    if (f.vow === 'bare' && d.cat === 'def') breakVow(run, '盾の印の札を出した');
    f.words.push(c.w);
    if (f.pledge && d.cat === 'def') { f.pledge = false; say(run, 'sys', 'pledge', '守らないという誓いを破った。自分に 8 の傷'); loseHp(run, 8); if (run.hp <= 0) { run.phase = 'lose'; run.ev.push({ k: 'dead' }); return out(run); } }
    const first = f.played === 0; f.played++;
    if (f.fCancel && first) { f.fCancel = false; run.ev.push({ k: 'fizz' }); say(run, 'me', cw, '相手の cancel で 取り消されて 不発に終わった'); }
    else if (f.fPost && first) { f.fPost = false; f.delayed.push({ c, mul: 1 }); run.ev.push({ k: 'fizz' }); say(run, 'me', cw, '相手の postpone で 延期された。次のターンの始めに効く'); }
    else if (f.withhold && c.w !== 'withhold') { f.withhold = false; f.delayed.push({ c, mul: 2 }); say(run, 'me', cw, '保留にした。次のターンの始めに 2倍で効く'); }
    else {
        const reps = f.dbl > 0 ? 2 : 1; if (f.dbl > 0) f.dbl--;
        say(run, 'me', cw, effect(run, c, reps, t));
        if (d.x && has(run, 'glass')) drawN(run, 1);
        if ((run.dict[c.w]?.b || 500) >= 700 && has(run, 'prism')) addBlk(run, 3);
    }
    if (f.foe.hp <= 0) winFight(run);
    return out(run);
}
export function cancelPend(run: Run) { if (run.fight) run.fight.pend = null; }
/** ターンを終える → 相手の番 */
export function endTurn(run: Run): Ev[] {
    const f = run.fight; if (!f || run.phase !== 'fight') return [];
    const foe = f.foe; f.pend = null;
    f.noAtk = f.sur = f.fCancel = f.fPost = false; f.cap = 0;   // 相手に掛けられた「次のターン」の縛りは ここで終わる
    if (f.retain) { f.disc.push(...f.used); } else { f.disc.push(...f.hand, ...f.used); f.hand = []; } f.used = [];
    // 相手の借り・悪化
    if (foe.debts.length) {
        let pay = 0; for (const d of foe.debts) { d.t--; if (d.t <= 0) pay += d.n; else if (foe.interest) d.n = Math.ceil(d.n * 1.3); }
        foe.debts = foe.debts.filter(d => d.t > 0);
        if (pay) { say(run, 'sys', '', `相手が 借り ${pay} を払った(守りを無視)`); hurtFoe(run, pay, true); }
    }
    if (foe.dot > 0 && foe.hp > 0) { hurtFoe(run, foe.dot, true); foe.dot++; }
    if (foe.hp <= 0) { winFight(run); return out(run); }
    // 相手の手
    f.lastTaken = 0; foe.blk = 0;
    const it = foe.q.shift() as Intent; fill(foe);
    say(run, 'foe', it.w, foeAct(run, it, 'foe'));
    foe.m = { sub: 0, half: false, divert: false, noAtk: false };
    foe.plus += foe.esc; if (foe.vul > 0) foe.vul--;
    if (it.w && ++foe.done % foe.pat.length === 0) foe.plus += foe.tier >= 3 ? 3 : 2;   // 手がひと回りするたび 攻撃が上がる
    // 自分の借り・悪化
    if (f.debts.length) { let pay = 0; for (const d of f.debts) { d.t--; if (d.t <= 0) pay += d.n; } f.debts = f.debts.filter(d => d.t > 0); if (pay) { say(run, 'sys', '', `借り ${pay} を 払わされた(守りを無視)`); loseHp(run, pay); f.lastTaken += pay; } }
    if (f.dot > 0) { loseHp(run, f.dot); f.lastTaken += f.dot; f.dot++; }
    if (f.vul > 0) f.vul--;
    f.defer = false;
    if (run.hp <= 0 && f.withstand) { run.hp = 1; say(run, 'sys', 'withstand', '耐えた。体力 1 で 踏みとどまった'); }
    f.withstand = false;
    if (foe.hp <= 0) { winFight(run); return out(run); }
    if (run.hp <= 0) { run.phase = 'lose'; run.ev.push({ k: 'dead' }); return out(run); }
    if (f.vow === 'clean' && f.lost > 8) breakVow(run, '体力を 8より多く失った');
    startTurn(run); run.ev.push({ k: 'turn' });
    return out(run);
}
const POOL = Object.keys(DEFS).filter(w => w !== 'damage' && w !== 'protect' && w[0] !== '@');
function winFight(run: Run) {
    const f = F(run); if (run.phase !== 'fight') return;
    run.kills++; run.ev.push({ k: 'won' }); run.picks = 1;
    if (has(run, 'fruit')) heal(run, 8);
    if (f.dl > 0) { run.picks++; say(run, 'sys', 'deadline', '締め切りに間に合った。ごほうびの札が 1枚ふえる'); }
    if (f.vow && !f.broken) {
        run.kept++;
        if (f.vow === 'clean') { run.picks++; say(run, 'sys', '', '無傷の誓いを守った。ごほうびの札を 2枚 取れる'); }
        if (f.vow === 'swift') { heal(run, 12); say(run, 'sys', '', '速攻の誓いを守った。体力 +12'); }
    }
    if (NODES[run.node] === 'boss') { run.phase = 'win'; return; }
    const bands = run.node === 0 ? [500, 500, 500, 600, 600, 700] : run.node === 1 ? [500, 600, 600, 700, 700, 800] : [700, 800, 800, 900, 900], seen = new Set<string>(), offer: Card[] = [];
    let guard = 0;
    while (offer.length < 2 + run.picks && guard++ < 300) { const b = pickOne(bands, run.rnd), c = POOL.filter(w => run.dict[w]?.b === b && !seen.has(w)); if (!c.length) continue; const w = pickOne(c, run.rnd); seen.add(w); offer.push({ id: run.nid++, w, up: 0, g: 0 }); }
    run.offer = offer; run.phase = 'reward';
}
function offerRelics(run: Run) { run.relicOffer = shuffle(Object.keys(RELIC).filter(id => !has(run, id)), run.rnd).slice(0, 3); run.phase = 'relic'; }
function advance(run: Run) {
    run.node++; run.fight = null; run.offer = []; run.relicOffer = []; run.pickMode = null;
    const kind = NODES[run.node];
    if (kind === 'gift') offerRelics(run); else if (kind === 'rest') run.phase = 'rest'; else toVow(run);
}
/** ごほうびの札を取る(-1 = もう取らない) */
export function takeCard(run: Run, i: number) {
    if (run.phase !== 'reward') return;
    if (i >= 0 && run.offer[i]) { run.deck.push(run.offer[i]); run.offer.splice(i, 1); run.picks--; } else run.picks = 0;
    if (run.picks > 0 && run.offer.length) return;
    if (NODES[run.node] === 'elite') offerRelics(run); else advance(run);
}
export function takeRelic(run: Run, i: number) { if (run.phase !== 'relic' || !run.relicOffer[i]) return; run.relics.push(run.relicOffer[i]); advance(run); }
/** 泉: 休む / みがく(札を選ぶ) / 手放す(札を選ぶ) */
export function rest(run: Run, opt: 'heal' | 'up' | 'cut') {
    if (run.phase !== 'rest') return;
    if (opt === 'heal') { run.hp = Math.min(run.max, run.hp + REST_HEAL); advance(run); } else { run.pickMode = opt; run.phase = 'pick'; }
}
export function pickBack(run: Run) { if (run.phase === 'pick') { run.pickMode = null; run.phase = 'rest'; } }
export function pickCard(run: Run, id: number) {
    if (run.phase !== 'pick') return; const c = run.deck.find(x => x.id === id); if (!c) return;
    if (run.pickMode === 'up') { if (!canUp(c)) return; c.up++; } else run.deck = run.deck.filter(x => x.id !== id);
    advance(run);
}

/* ---------- 機械の判断(調整と検査に使う) ---------- */
export type Move = { t: 'play'; id: number } | { t: 'end' };
/** 次の一手。knows(言葉) = その言葉の意味を知っているか。知らない札は 当てずっぽうで出す */
export function botMove(run: Run, knows: (w: string) => boolean, r: () => number): Move {
    const f = F(run), foe = f.foe;
    if (f.pend != null) { const c = f.hand.filter(x => x.id !== f.pend && canUp(x)).sort((a, b) => (run.dict[b.w]?.b || 0) + numOf(b) - (run.dict[a.w]?.b || 0) - numOf(a))[0] || f.hand.find(x => x.id !== f.pend); return c ? { t: 'play', id: c.id } : { t: 'end' }; }
    const q0 = foe.q[0] || IDLE, v = intentView(run, 0), seen = knows(q0.w) || !q0.w;
    // 読めない言葉は「たぶん攻撃」として見る
    let inc = seen ? (isAtk(q0) && !foe.m.noAtk ? v.n * v.x - foe.m.sub : 0) : foe.base;
    if (foe.m.divert) inc = Math.ceil(inc / 2);
    if (f.guard > 0 && (q0.x || 1) === 1) inc = 0;
    inc = Math.max(0, inc - f.blk);
    const view: Intent = seen ? q0 : { w: 'damage', n: foe.base };
    let best: Card | null = null, bs = 0;
    for (const c of f.hand) {
        if (!canPlay(run, c)) continue;
        const d = DEFS[c.w]; let s: number;
        if (knows(c.w)) {
            s = d.ai({ run, f, foe, q0: view, inc, c });
            if (f.pledge && d.cat === 'def') s = 0;
            if (vowOn(f, 'bare') && !f.renege && d.cat === 'def') s = 0;
            if (vowOn(f, 'once') && !f.renege && f.words.includes(c.w)) s = 0;
            if (d.cat === 'atk' && s > 0) { if (f.fCancel && f.played === 0) s = 1; s += foe.hp <= 14 ? 40 : 0; }
            if ((f.fCancel || f.fPost) && f.played === 0 && d.cost >= 2) s = 0;
        } else s = d.x && r() < .5 ? 0 : 10 + r() * 60;
        if (s > bs) { bs = s; best = c; }
    }
    return best ? { t: 'play', id: best.id } : { t: 'end' };
}
export type Skill = Record<number, number>;
export const SKILLS: Record<string, Skill> = {
    '全部読める': { 500: 1, 600: 1, 700: 1, 800: 1, 900: 1 },
    '730点くらい': { 500: .95, 600: .9, 700: .75, 800: .5, 900: .3 },
    '600点くらい': { 500: .85, 600: .65, 700: .4, 800: .2, 900: .1 },
    '読めない(基本の2語だけ)': { 500: 0, 600: 0, 700: 0, 800: 0, 900: 0 },
};
export type SimOut = { win: boolean; node: number; hp: number; turns: number; plays: number; deck: number; relics: string[]; vows: number };
export function simulate(words: W[], mons: Mon[], sk: Skill, seed: number, vowOf?: (vows: string[], tier: number) => number, partner?: number): SimOut {
    const r = rng(seed ^ 0x9E3779B9), run = newRun(words, mons, partner ?? Math.floor(r() * 3), seed), mem = new Map<string, boolean>([['damage', true], ['protect', true], ['', true]]);
    const knows = (w: string) => { let v = mem.get(w); if (v == null) { v = r() < (sk[run.dict[w]?.b || 500] ?? .5); mem.set(w, v); } return v; };
    let guard = 0, vows = 0;
    while (run.phase !== 'win' && run.phase !== 'lose' && guard++ < 6000) {
        if (run.phase === 'vow') {
            // 知っている人は 身軽・速攻(ふつうの相手)を選ぶ。ほかは誓わない
            const i = run.vows.findIndex(v => v === 'light' || (v === 'swift' && (run.next?.tier || 0) <= 1)), go = i >= 0 && r() < sk[500] * .7;
            if (go) vows++; chooseVow(run, vowOf ? vowOf(run.vows, run.next?.tier || 0) : go ? i : -1);
        } else if (run.phase === 'fight') {
            const m = botMove(run, knows, r); if (m.t === 'end') endTurn(run); else { const f = F(run), before = run.plays, pend = f.pend; play(run, m.id); if (run.plays === before && run.phase === 'fight' && F(run).pend == null && pend == null) endTurn(run); }
        } else if (run.phase === 'reward') {
            const i = run.offer.findIndex(c => knows(c.w)); takeCard(run, run.deck.length >= 15 ? -1 : i >= 0 ? i : r() < .5 ? 0 : -1);
        } else if (run.phase === 'relic') takeRelic(run, Math.floor(r() * run.relicOffer.length));
        else if (run.phase === 'rest') rest(run, run.hp <= run.max * .65 ? 'heal' : r() < .5 ? 'up' : 'cut');
        else if (run.phase === 'pick') {
            const c = run.pickMode === 'up' ? [...run.deck].filter(canUp).sort((a, b) => numOf(b) - numOf(a))[0] : run.deck.find(x => x.w === 'protect') || run.deck[0];
            pickCard(run, c.id);
        }
    }
    return { win: run.phase === 'win', node: run.node, hp: run.hp, turns: run.turns, plays: run.plays, deck: run.deck.length, relics: run.relics, vows: run.kept };
}
