/**
 * 言葉の札で 組む旅: 札の効果を書くのに要る 型と道具は 全部ここにある。
 * 言葉を足す人は このファイルだけを import して defs/ の下に Record<string, Def> を書く(書き方は defs/README.md)。
 * 旅の流れ(ターン・ごほうび・機械の判断)は engine.ts。
 */
export type W = { i: string; w: string; j: string; b: number; p: string; l?: string; lj?: string };
export type Mon = { id: string; type: string; name: string; rarity: string; art?: string };
/** 札の印: 攻・守・時(順番や先送り)・封(相手の手を止める)・金(借り・気力)・札(山と手札)・力(強化) */
export type Cat = 'atk' | 'def' | 'time' | 'deny' | 'coin' | 'card' | 'pow';
export type Ally = { id: string; name: string; sig: string; n?: number; tier: number };
export type Card = { id: number; w: string; up: number; g: number; ally?: Ally };
export type Intent = { w: string; n?: number; x?: number };
export type Debt = { n: number; t: number };
export type Foe = {
    mon: Mon; tier: number; hp: number; max: number; blk: number; plus: number; esc: number; vul: number; twice: boolean; dot: number;
    debts: Debt[]; interest: boolean; q: Intent[]; pat: Intent[]; pi: number; done: number; sig: string; base: number;
    /** 次の1手だけに掛かる物: sub 差し引く数 / half 半分 / divert そらす / noAtk 攻撃禁止 */
    m: { sub: number; half: boolean; divert: boolean; noAtk: boolean };
};
export type Fight = {
    foe: Foe; draw: Card[]; hand: Card[]; disc: Card[]; used: Card[]; exh: Card[]; en: number; blk: number; turn: number; pend: number | null;
    plus: number; esc: number; vul: number; dot: number; debts: Debt[]; guard: number; dbl: number; prepNext: boolean; halfNext: boolean; half: boolean;
    interim: boolean; pledge: boolean; keep: boolean; keepPow: boolean; withhold: boolean; withstand: boolean; defer: boolean; retain: boolean; delayed: { c: Card; mul: number }[];
    saved: number; played: number; dealt: number; ab: number; lastTaken: number; lost: number; see: number; dl: number; words: string[];
    fPost: boolean; fCancel: boolean; cap: number; short: number; sur: boolean; noAtk: boolean;
    vow: string | null; broken: boolean; renege: boolean; recruited: boolean;
};
export type Phase = 'vow' | 'fight' | 'reward' | 'relic' | 'rest' | 'pick' | 'win' | 'lose';
export type Say = { by: 'me' | 'foe' | 'sys'; w: string; j: string; text: string };
/** 相手の「次の手」の札に起きた事(画面の動き用): break 割れる / shift ずれる / steal こちらへ飛ぶ / cut 数字が削れる */
export type IntentFx = 'break' | 'shift' | 'steal' | 'cut';
export type Ev =
    | { k: 'hit'; n: number; dead: boolean } | { k: 'blk'; n: number } | { k: 'heal'; n: number } | { k: 'hurt'; n: number; blocked: number }
    | { k: 'foeBlk'; n: number } | { k: 'foeHeal'; n: number } | { k: 'say'; s: Say } | { k: 'fizz' } | { k: 'turn' } | { k: 'won' } | { k: 'dead' } | { k: 'vowBroken' } | { k: 'draw'; n: number }
    | { k: 'intent'; how: IntentFx };
export type Run = {
    rnd: () => number; dict: Record<string, W>; mons: Mon[];
    partner: number; hp: number; max: number; deck: Card[]; relics: string[]; node: number; phase: Phase; fight: Fight | null; next: Foe | null; vows: string[];
    offer: Card[]; picks: number; relicOffer: string[]; pickMode: 'up' | 'cut' | null;
    book: Record<string, { n: number; last: string }>; log: Say[]; ev: Ev[]; kills: number; nid: number; turns: number; plays: number; kept: number;
};
/** 札を出す時に渡る物: n = その札の数字(みがき込み)、c = 出した札、t = 選んだ手札(tgt の札だけ) */
export type P = { run: Run; f: Fight; foe: Foe; n: number; c: Card; t?: Card };
/** 機械の判断に渡る物: q0 = 相手の次の手(読めない時は「たぶん攻撃」)、inc = このままだと受ける傷 */
export type AI = { run: Run; f: Fight; foe: Foe; q0: Intent; inc: number; c: Card };
/**
 * 札1枚の決まり。cost 気力(-1 = 残り全部) / x 使い切り(1戦に1回) / n 数字(みがくと1.5倍。無い札は みがくと気力-1) / tgt 手札を1枚選ぶ
 * d = 効き方の説明(ことば帳に出る) / play = 効果。起きた事を日本語1文で返す / ai = いま出す値打ち(0 = 出さない、50 = ふつうの攻撃、90より上 = 最優先)
 */
export type Def = { cat: Cat; cost: number; x?: boolean; n?: number; tgt?: boolean; d: string; play: (p: P) => string; ai: (a: AI) => number };

export const HAND = 5, HAND_MAX = 8;
export const IDLE: Intent = { w: '' };
export const shuffle = <T,>(a: T[], r: () => number) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pickOne = <T,>(a: T[], r: () => number) => a[Math.floor(r() * a.length)];
export const has = (run: Run, id: string) => run.relics.includes(id);
export const F = (run: Run) => run.fight as Fight;
export const vowOn = (f: Fight, id: string) => f.vow === id && !f.broken;
export const isAtk = (it?: Intent) => !!it && (it.w === 'damage' || it.w === 'inevitable');
/** 相手の手を 文字にする */
export const itText = (it?: Intent) => !it || !it.w ? '何もしない' : it.w + (it.n ? ' ' + it.n : '') + ((it.x || 1) > 1 ? ' x' + it.x : '');
export const sumDebt = (d: Debt[]) => d.reduce((s, x) => s + x.n, 0);
/** 読めると やっかいな相手の手 */
export const NASTY = ['cancel', 'postpone', 'prohibit', 'confiscate', 'escalate', 'recover', 'prepare', 'restrict', 'shortage', 'expire', 'deteriorate', 'increase', 'surcharge', 'invoice'];

/* ---------- 札の登録(defs/index.ts が入れる) ---------- */
const REG: Record<string, Def> = {};
/* ai が ほかの札の ai を聞く形(replace など)が 呼び合って終わらなくなるのを ここで止める: 2段より深い聞き返しは 0 */
let aiDepth = 0;
export function register(defs: Record<string, Def>) {
    for (const [w, d] of Object.entries(defs)) {
        const ai = d.ai;
        REG[w] = { ...d, ai: a => { if (aiDepth >= 2) return 0; aiDepth++; try { return ai(a); } finally { aiDepth--; } } };
    }
}
export const defOf = (w: string): Def => REG[w];
export const allDefs = (): Record<string, Def> => REG;
/** みがく・昇進の意味がある札か(数字が伸びる か 気力が下がる) */
export const canUp = (c: Card) => !c.ally && c.up < 2 && (REG[c.w].n != null || REG[c.w].cost - c.up > 0);
export const numOf = (c: Card) => { const d = REG[c.w]; return d.n == null ? 0 : Math.round(d.n * (1 + .5 * c.up)); };

/* ---------- 傷・守り・体力・引く ---------- */
/** 相手に そのままの傷(力や誓いは掛けない)。pierce = 守りを無視。返り値 = 実際に減った体力 */
export function hurtFoe(run: Run, n: number, pierce = false): number {
    const f = F(run), foe = f.foe, d = Math.max(0, Math.round(n * (foe.vul > 0 ? 1.5 : 1))), ab = pierce ? 0 : Math.min(foe.blk, d);
    foe.blk -= ab; f.ab += ab; foe.hp = Math.max(0, foe.hp - (d - ab)); f.dealt += d - ab; run.ev.push({ k: 'hit', n: d - ab, dead: foe.hp <= 0 }); return d - ab;
}
/** 自分の札で与える傷(力・誓い・一時の倍率こみ)。攻める札は これを使う */
export function hit(run: Run, base: number, pierce = false): number {
    const f = F(run);
    let n = base + f.plus + (has(run, 'whet') ? 2 : 0);
    n *= (f.interim ? 2 : 1) * (f.pledge ? 2 : 1) * (f.half ? .5 : 1) * (vowOn(f, 'light') ? 1.4 : 1) * (vowOn(f, 'bare') ? 1.5 : 1);
    return hurtFoe(run, n, pierce);
}
export function addBlk(run: Run, n: number) { F(run).blk += n; run.ev.push({ k: 'blk', n }); }
/** 体力を戻す。返り値 = 実際に戻った数 */
export function heal(run: Run, n: number): number { const k = Math.max(0, Math.min(n, run.max - run.hp)); run.hp += k; run.ev.push({ k: 'heal', n: k }); return k; }
export function loseHp(run: Run, n: number, blocked = 0) { const f = F(run); run.hp = Math.max(0, run.hp - n); f.lost += n; run.ev.push({ k: 'hurt', n, blocked }); }
/** 札を引く。返り値 = 引けた枚数 */
export function drawN(run: Run, n: number): number {
    const f = F(run); let got = 0;
    for (let i = 0; i < n; i++) {
        if (f.hand.length >= HAND_MAX) break;
        if (!f.draw.length) { if (!f.disc.length) break; f.draw = shuffle(f.disc, run.rnd); f.disc = []; }
        f.hand.push(f.draw.pop() as Card); got++;
    }
    if (got) run.ev.push({ k: 'draw', n: got });
    return got;
}
/** 残りの手札を全部捨てる。返り値 = 捨てた枚数 */
export function dumpHand(run: Run): number { const f = F(run), k = f.hand.length; f.disc.push(...f.hand); f.hand = []; return k; }

/* ---------- 借り(あとで効く傷) ---------- */
/** 相手に借りを付ける。t ターン後に 守りを無視して払わせる。返り値 = 付いた数(持ち物こみ) */
export function debt(run: Run, n: number, t: number): number { const k = Math.round(n * (has(run, 'ledger') ? 1.5 : 1)); F(run).foe.debts.push({ n: k, t }); return k; }
/** 自分に借りを付ける(先送りした傷など) */
export function myDebt(run: Run, n: number, t: number) { F(run).debts.push({ n, t }); }

/* ---------- 相手の「次の手」をいじる ---------- */
const fx = (run: Run, how: IntentFx) => { run.ev.push({ k: 'intent', how }); };
/** 相手の手の列を 4手先まで埋める */
export function fill(foe: Foe) { while (foe.q.length < 4) { foe.q.push({ ...foe.pat[foe.pi % foe.pat.length] }); foe.pi++; } }
/** 次の手を消す(取り消す・無効にする)。返り値 = 消した手の文字 */
export function voidNext(run: Run): string { const foe = F(run).foe, t = itText(foe.q[0]); foe.q[0] = { ...IDLE }; fx(run, 'break'); return t; }
/** 次の手を1ターン先に延ばす(その手は残る) */
export function delayNext(run: Run): string { const foe = F(run).foe, t = itText(foe.q[0]); foe.q.unshift({ ...IDLE }); fx(run, 'shift'); return t; }
/** 次の手を抜かす(その次の手が すぐ来る) */
export function skipNext(run: Run): string { const foe = F(run).foe, t = itText(foe.q.shift()); fill(foe); fx(run, 'shift'); return t; }
/** 次の手と その次の手を入れかえる */
export function swapNext(run: Run): [string, string] { const q = F(run).foe.q, a = itText(q[0]), b = itText(q[1]);[q[0], q[1]] = [q[1], q[0]]; fx(run, 'shift'); return [a, b]; }
/** 次の手を奪う(相手の列からは消える)。返した手を foeAct(run, it, 'me') に渡すと こちらが使える */
export function stealNext(run: Run): Intent { const foe = F(run).foe, it = foe.q[0]; foe.q[0] = { ...IDLE }; fx(run, 'steal'); return it; }
/** 次の攻撃から n を引く */
export function cutNext(run: Run, n: number) { F(run).foe.m.sub += n; fx(run, 'cut'); }
/** 次の攻撃を半分にする */
export function halveNext(run: Run) { F(run).foe.m.half = true; fx(run, 'cut'); }
/** 次の攻撃を そらす(半分は相手自身へ) */
export function divertNext(run: Run) { F(run).foe.m.divert = true; fx(run, 'steal'); }
/** 次の番 攻撃を禁じる */
export function banNext(run: Run) { F(run).foe.m.noAtk = true; fx(run, 'break'); }
/** 次の手を 別の手に書きかえる */
export function setNext(run: Run, it: Intent) { F(run).foe.q[0] = it; fx(run, 'shift'); }

/* ---------- 自分に付いた悪い効果 ---------- */
export const badCount = (f: Fight) => [f.fPost, f.fCancel, f.cap > 0, f.short > 0, f.sur, f.noAtk, f.vul > 0, f.dot > 0, f.half || f.halfNext].filter(Boolean).length;
export function clearBad(f: Fight): number { const k = badCount(f); f.fPost = f.fCancel = f.sur = f.noAtk = f.half = f.halfNext = false; f.cap = f.short = f.vul = f.dot = 0; return k; }
/** 相手の強化と守りを消す。返り値 = 消す物があったか */
export function stripFoe(foe: Foe): boolean { const had = foe.twice || foe.plus > 0 || foe.esc > 0 || foe.blk > 0; foe.twice = false; foe.plus = Math.min(0, foe.plus); foe.esc = 0; foe.blk = 0; return had; }

/* ---------- 相手の手(相手も同じ言葉を使う) ---------- */
/** 相手の手を実行する。by = 'me' は 乗っ取り・仲間(こちらが使う) */
export function foeAct(run: Run, it: Intent, by: 'foe' | 'me'): string {
    const f = F(run), foe = f.foe, mine = by === 'me', tw = !mine && foe.twice && !!it.n;
    let n = it.n || 0; if (tw) { n *= 2; foe.twice = false; }
    switch (it.w) {
        case '': return '相手は 何もしなかった';
        case 'damage': case 'inevitable': {
            const pierce = it.w === 'inevitable', x = it.x || 1;
            if (mine) { let s = 0; for (let i = 0; i < x; i++) s += hurtFoe(run, n, pierce); return `相手に ${s} の傷`; }
            if (foe.m.noAtk) return '相手は 攻撃を禁じられていて 何もできなかった';
            n = Math.max(0, n + foe.plus * (tw ? 2 : 1)); if (foe.m.half) n = Math.ceil(n / 2);
            let taken = 0, blocked = 0, back = 0, voided = 0, cut = 0;
            for (let i = 0; i < x; i++) {
                let h = n; const sub = Math.min(foe.m.sub, h); foe.m.sub -= sub; h -= sub; cut += sub;
                if (foe.m.divert) { const b = Math.floor(h / 2); back += b; h -= b; }
                if (h > 0 && f.guard > 0) { f.guard--; voided++; h = 0; }
                if (f.vul > 0) h = Math.round(h * 1.5);
                const ab = pierce ? 0 : Math.min(f.blk, h); f.blk -= ab; blocked += ab; taken += h - ab;
                if (has(run, 'thorn')) hurtFoe(run, 3, true);
            }
            if (back) hurtFoe(run, back, true);
            let tail = '';
            if (taken > 0 && f.defer) { myDebt(run, taken, 2); tail = `。${taken} の傷は 2ターン先に 送られた`; taken = 0; }
            if (taken > 0) { loseHp(run, taken, blocked); f.lastTaken += taken; } else run.ev.push({ k: 'hurt', n: 0, blocked: blocked + cut + voided });
            return (pierce ? '守りでは避けられない攻撃' : x > 1 ? `${x}回の攻撃` : '攻撃') + `。${taken} の傷を受けた` + (cut ? `(${cut} は 差し引いてあった)` : '') + (blocked ? `(守りで ${blocked} 防いだ)` : '') + (voided ? '(保証で 1回 無かった事にした)' : '') + (back ? `(そらした ${back} は相手に当たった)` : '') + tail;
        }
        case 'protect': if (mine) { addBlk(run, n); return `こちらの守り +${n}`; } foe.blk += n; run.ev.push({ k: 'foeBlk', n }); return `相手は 守り ${n} を積んだ`;
        case 'prepare': if (mine) { f.dbl++; return '次に出す札が 2回 効く'; } foe.twice = true; return '相手は準備した。次の手が 2倍になる';
        case 'increase': if (mine) { f.plus += 2; return 'こちらの与える傷 +2'; } foe.plus += 2; return '相手の攻撃が この戦いの間 +2';
        case 'escalate': if (mine) { f.esc += 2; return 'こちらの傷が 毎ターン +2 ずつ拡大する'; } foe.esc += 2; return '相手の攻撃が 毎ターン +2 ずつ 拡大していく';
        case 'recover': if (mine) return `こちらの体力が ${heal(run, n)} 回復した`; { const k = Math.min(n, foe.max - foe.hp); foe.hp += k; run.ev.push({ k: 'foeHeal', n: k }); return `相手の体力が ${k} 回復した`; }
        case 'invoice': if (mine) return `相手に ${debt(run, n, 3)} を請求した`; myDebt(run, n, 3); return `${n} の請求が来た。3ターン後に 守りを無視して払わされる`;
        case 'deteriorate': if (mine) { foe.dot = Math.max(foe.dot, 2); return '相手は 毎ターン傷を受け、悪化していく'; } f.dot = Math.max(f.dot, 2); return '毎ターン 2 の傷を受け、ターンごとに 悪化していく';
        case 'confiscate': if (mine) { const b = foe.blk; foe.blk = 0; if (b) addBlk(run, b); return `相手の守り ${b} を没収した`; } { const b = f.blk; f.blk = 0; foe.blk += b; return b ? `こちらの守り ${b} を没収して 相手の守りにした` : '没収される守りは無かった'; }
        case 'expire': if (mine) { stripFoe(foe); return '相手の強化と守りの期限が切れた'; } f.plus = 0; f.esc = 0; f.dbl = 0; f.prepNext = false; f.guard = 0; f.blk = 0; f.keep = false; return 'こちらの強化と守りの 期限が切れた';
        case 'postpone': if (mine) { foe.q.splice(1, 0, { ...IDLE }); return '相手の その次の手が 1ターン延びた'; } f.fPost = true; return 'あなたが次に出す札は 1ターン遅れて効く';
        case 'cancel': if (mine) { foe.q[1] = { ...IDLE }; return '相手の その次の手も取り消した'; } f.fCancel = true; return 'あなたが次に出す札は 取り消される(不発)';
        case 'restrict': if (mine) { foe.q[1] = { ...IDLE }; return '相手の その次の手を封じた'; } f.cap = 3; return '次のターン 出せる札は 3枚までに制限された';
        case 'shortage': if (mine) { foe.q[1] = { ...IDLE }; return '相手の その次の手を封じた'; } f.short = 2; return '次のターン 手札が 2枚 不足する';
        case 'surcharge': if (mine) { foe.q[1] = { ...IDLE }; return '相手の その次の手を封じた'; } f.sur = true; return '次のターン 最初に出す札の気力に 追加料金 +1';
        case 'prohibit': if (mine) { if (isAtk(foe.q[1])) foe.q[1] = { ...IDLE }; return '相手は その次の番も 攻撃できない'; } f.noAtk = true; return '次のターン 攻の印の札を 出すことを禁じられた';
    }
    return '';
}
