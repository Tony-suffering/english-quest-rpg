/**
 * 大物狩り(試作 2版め)。/word-monsters/lab/hunt の中身。画面は Hunt.tsx。
 * 1体の大物と 2〜3分 向き合う。クイズは1問も出さない。
 * 手もとに英単語の命令札が6枚あり、言葉の意味そのものが 起きる事になる(postpone = 構えている攻撃が延びる)。
 *   - 相棒は 狙った部位を自分で斬り続ける。札は それを助けるか、相手の行動を受ける。
 *   - 相手は行動の前に予兆を見せる(一撃 / なぎ払い / 大技の溜め / 守りを固める / 巻き戻し)。予兆に合う言葉を切る。
 *   - 札は切ると数秒戻らない。切った直後は すきがあり、ほかの札を切れない(攻めの札ほど長い)。
 *   - 部位を壊すと その部位の行動が消え、よろめく(たたみかけ: 札がすぐ戻り、切るほど倍率が上がる)。
 *   - 体力が半分を切ると怒る。予兆が短くなり、二連で来て、札が1つ上の点数帯の言葉に入れかわる。
 * ここは時計と数字だけ。絵と音は 出来事(ev)を画面が読んで出す。
 */
export type W = { i: string; w: string; j: string; b: number; p: string; l?: string; lj?: string };
export type Role = 'delay' | 'cancel' | 'freeze' | 'block' | 'half' | 'move' | 'disrupt' | 'skip' | 'heal' | 'weak' | 'see' | 'power' | 'haste' | 'extend' | 'crack' | 'break' | 'strip' | 'finish';
/** n = 効きの大きさ(秒・倍・割合)、cd = 戻るまでの秒、swing = 切った後のすき(ミリ秒)、how = 一覧に出す効き方 */
export type Def = { w: string; b: number; role: Role; n: number; cd: number; swing: number; how: string };
const D = (b: number, w: string, role: Role, n: number, cd: number, swing: number, how: string): Def => ({ w, b, role, n, cd, swing, how });
export const DEFS: Def[] = [
    D(500, 'postpone', 'delay', 3, 7, 250, '構えている行動が 3秒 先に延びる'),
    D(500, 'cancel', 'cancel', 0, 18, 300, '構えを消す(戻りが遅い)'),
    D(500, 'reduce', 'half', 8, 5, 250, '次に食らう分が半分になる(8秒)'),
    D(500, 'transfer', 'move', 0, 3, 200, '立ち位置を反対側へ移す。なぎ払いの外へ出られる'),
    D(500, 'repair', 'heal', 2, 22, 1000, '体力を1もどす(すきが大きい)'),
    D(500, 'inspect', 'weak', 2, 14, 600, 'いちばん もろい部位が分かる。そこへの傷が2倍(10秒)'),
    D(500, 'expand', 'crack', .25, 10, 900, '狙っている部位のひびを広げる'),
    D(500, 'eliminate', 'strip', 0, 10, 500, '相手の守りをはがす'),

    D(600, 'reschedule', 'delay', 3.5, 7, 250, '構えている行動が 3.5秒 後ろへずれる'),
    D(600, 'prevent', 'block', 6, 10, 250, '次の1回を防ぐ(6秒)'),
    D(600, 'recover', 'heal', 2, 20, 1000, '体力を1もどす(すきが大きい)'),
    D(600, 'predict', 'see', 20, 12, 500, '次の2つの行動が見える(20秒)'),
    D(600, 'enhance', 'power', 2, 16, 700, '相棒の力が2倍(8秒)'),
    D(600, 'remove', 'strip', 0, 10, 500, '相手の守りをはがす'),
    D(600, 'exceed', 'finish', .2, 10, 800, '相手の体力が残り2割を切っていれば とどめ'),
    D(600, 'extend', 'extend', 5, 14, 400, 'いま効いている効果が 5秒 延びる'),
    D(600, 'analyze', 'weak', 2, 14, 600, 'いちばん もろい部位が分かる。そこへの傷が2倍(10秒)'),

    D(700, 'defer', 'delay', 4, 7, 250, '構えている行動が 4秒 先送りになる'),
    D(700, 'call off', 'cancel', 0, 17, 300, '構えを中止させる(戻りが遅い)'),
    D(700, 'suspend', 'freeze', 4, 18, 300, '相手が 4秒 止まる。相棒は斬り続ける'),
    D(700, 'reinforce', 'half', 12, 6, 250, '次に食らう分が半分になる(12秒)'),
    D(700, 'scrutinize', 'weak', 2.5, 14, 600, 'いちばん もろい部位が分かる。そこへの傷が2.5倍(12秒)'),
    D(700, 'boost', 'power', 2.2, 16, 700, '相棒の力が2.2倍(8秒)'),
    D(700, 'disrupt', 'disrupt', 2, 9, 300, '溜め(大技・守り・巻き戻し)を中断させ、よろけさせる。速い一撃には効かない'),
    D(700, 'surpass', 'finish', .2, 10, 800, '相手の体力が残り2割を切っていれば とどめ'),

    D(800, 'impede', 'delay', 4.5, 7, 250, '構えている行動が 4.5秒 遅れる'),
    D(800, 'rescind', 'cancel', 0, 16, 300, '構えを取り消す(戻りが遅い)'),
    D(800, 'avert', 'block', 6, 9, 250, '次の1回を完全によける(6秒)'),
    D(800, 'foresee', 'see', 20, 10, 500, '次の2つの行動が見える(20秒)'),
    D(800, 'accelerate', 'haste', 8, 20, 600, '札の戻りが 2.5倍 速くなる(8秒)'),
    D(800, 'dismantle', 'break', .5, 18, 1200, 'ひびが半分まで入った部位を 壊しきる(すきが大きい)'),
    D(800, 'augment', 'power', 2.4, 16, 700, '相棒の力が2.4倍(8秒)'),
    D(800, 'wrap up', 'finish', .22, 10, 800, '相手の体力が残り2割を切っていれば 終わらせる'),

    D(900, 'nullify', 'cancel', 0, 15, 300, '構えを無効にする(戻りが遅い)'),
    D(900, 'circumvent', 'block', 6, 9, 250, '次の1回を完全によける(6秒)'),
    D(900, 'allay', 'half', 10, 5, 250, '次に食らう分が半分になる(10秒)'),
    D(900, 'dispel', 'strip', 0, 9, 500, '相手の守りを一掃する'),
    D(900, 'extrapolate', 'see', 20, 10, 500, '次の2つの行動が見える(20秒)'),
    D(900, 'liquidate', 'finish', .25, 10, 800, '相手の体力が残り2割半を切っていれば とどめ'),
    D(900, 'obviate', 'skip', 0, 14, 400, '構える前に切ると、次の行動を未然に防ぐ'),
];
const GUARDS: Role[] = ['delay', 'cancel', 'freeze', 'block', 'half', 'skip'], ATTACKS: Role[] = ['weak', 'power', 'crack', 'break'];

export type ActK = 'hit' | 'sweep' | 'big' | 'guard' | 'regen';
export const ACT: Record<ActK, { ja: string; dmg: number; slow: boolean }> = {
    hit: { ja: '一撃', dmg: 2, slow: false },
    sweep: { ja: 'なぎ払い', dmg: 2, slow: false },
    big: { ja: '大技の溜め', dmg: 4, slow: true },
    guard: { ja: '守りを固める', dmg: 0, slow: true },
    regen: { ja: '巻き戻し', dmg: 0, slow: true },
};
export type PartDef = { k: string; name: string; x: number; y: number; gauge: number; act: ActK };
export type Boss = {
    id: string; mon: string; name: string; el: string; band: number; hp: number;
    /** 予兆の長さ・行動の間・怒った時に二連で来る割合・だましの割合 */
    tele: number; gap: number; twin: number; feint: number;
    title: string; note: string; parts: PartDef[];
};
export const BOSSES: Boss[] = [
    {
        id: 'nada', mon: 'm147', name: 'ナダクオン', el: 'water', band: 500, hp: 5400, tele: 1500, gap: 6800, twin: .45, feint: 0,
        title: '沈んだ都の主', note: '動きは重い。予兆が長い',
        parts: [
            { k: 'a', name: '尾', x: 26, y: 13, gauge: 960, act: 'sweep' },
            { k: 'b', name: '背の都', x: 62, y: 36, gauge: 1060, act: 'guard' },
            { k: 'c', name: '頭', x: 68, y: 67, gauge: 1160, act: 'big' },
        ],
    },
    {
        id: 'chrono', mon: 'm148', name: 'クロノガク', el: 'spirit', band: 600, hp: 4600, tele: 1400, gap: 6400, twin: .6, feint: 0,
        title: '時を巻き戻す羽', note: '放っておくと 体力を巻き戻す',
        parts: [
            { k: 'a', name: '右の羽', x: 72, y: 16, gauge: 1020, act: 'sweep' },
            { k: 'b', name: '左の羽', x: 28, y: 40, gauge: 1120, act: 'regen' },
            { k: 'c', name: '尾羽', x: 56, y: 78, gauge: 1220, act: 'big' },
        ],
    },
    {
        id: 'hyou', mon: 'm149', name: 'ヒョウルガ', el: 'ice', band: 700, hp: 6400, tele: 1300, gap: 6200, twin: .6, feint: 0,
        title: '凍った森の王', note: '速い。予兆が短い',
        parts: [
            { k: 'a', name: '角', x: 40, y: 12, gauge: 1080, act: 'big' },
            { k: 'b', name: '胸の氷', x: 66, y: 50, gauge: 1200, act: 'guard' },
            { k: 'c', name: '蹄', x: 36, y: 84, gauge: 1300, act: 'sweep' },
        ],
    },
    {
        id: 'fuda', mon: 'm150', name: 'フダノヅチ', el: 'dark', band: 800, hp: 6600, tele: 1450, gap: 7000, twin: .45, feint: .25,
        title: '札を呑む大蛇', note: '構えを 途中で変えてくる',
        parts: [
            { k: 'a', name: '頭', x: 32, y: 22, gauge: 1160, act: 'big' },
            { k: 'b', name: '胴', x: 68, y: 50, gauge: 1260, act: 'guard' },
            { k: 'c', name: '尾', x: 30, y: 80, gauge: 1360, act: 'sweep' },
        ],
    },
];

export const ME = 8, HAND = 6, LIMIT = 210000, PEEK = 450;
const AUTO_MS = 900, AUTO = 10, ARMOR = .4, ARMOR_MS = 14000, BROKEN = 1.3, RUSH_MS = 6500, RUSH_TOP = 6, RUSH_HIT = 6, REGEN = .07;

export type Part = PartDef & { left: number; broken: boolean };
export type Card = { n: number; d: Def; w: W; cd: number; cdMax: number; used: number; ok: number; born: number };
export type Act = { k: ActK; part: string | null };
export type Tele = { act: Act; t0: number; dur: number; side: number; feint: Act | null; feintAt: number };
export type Ev =
    | { k: 'auto'; part: string; dmg: number; big: boolean }
    | { k: 'card'; slot: number; w: W; role: Role; ok: boolean; line: string }
    | { k: 'note'; w: W; line: string }
    | { k: 'tele'; act: Act } | { k: 'feint'; act: Act }
    | { k: 'hurt'; act: Act; dmg: number; halved: boolean } | { k: 'dodge'; act: Act; how: 'block' | 'move' }
    | { k: 'guardUp' } | { k: 'regen'; n: number } | { k: 'stagger' }
    | { k: 'break'; part: string } | { k: 'rushHit'; part: string; dmg: number; mult: number } | { k: 'rushEnd'; n: number } | { k: 'rage' }
    | { k: 'kill'; by: string } | { k: 'down' } | { k: 'flee' };
export type G = {
    boss: Boss; t: number; hp: number; hpMax: number; me: number; side: number; parts: Part[]; hand: Card[]; target: string;
    phase: 'fight' | 'won' | 'lost' | 'fled'; rage: boolean; band: number;
    tele: Tele | null; plan: Act[]; nextAt: number; gapFrom: number; twinNext: boolean; second: boolean; frozen: number;
    rush: { t0: number; until: number; mult: number; n: number } | null; lock: number; lockFrom: number; autoAt: number;
    /** 効いている効果(終わる時刻)。block / half は 効いた言葉も持つ */
    armor: number; power: { until: number; n: number }; weak: { until: number; n: number; part: string }; haste: number; see: number;
    block: { until: number; w: W | null }; half: { until: number; w: W | null };
    hits: number; taken: number; dodged: number; breaks: number; cuts: number; whiffs: number; bestHit: number; killBy: string;
    learned: Map<string, { w: W; d: Def; used: number; ok: number }>;
    freeze: number; ev: Ev[]; words: Map<string, W>; seq: number; rnd: () => number;
};

const shuffle = <T,>(a: T[], rnd: () => number) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const partOf = (g: G, k: string) => g.parts.find(p => p.k === k)!;
const actName = (g: G, a: Act) => (a.part ? partOf(g, a.part).name + 'の' : '') + ACT[a.k].ja;

/** その点数帯の束から 6枚。受ける札を2枚より少なくしない。攻めを助ける札を1枚は入れる。とどめの札は 怒った後の手にだけ入る */
function deal(g: G, band: number, needFinish: boolean): Card[] {
    const pool = DEFS.filter(d => d.b === band && g.words.has(d.w) && (needFinish || d.role !== 'finish')), hasAtk = pool.some(d => ATTACKS.includes(d.role));
    for (let n = 0; n < 40; n++) {
        const pick = shuffle(pool, g.rnd).slice(0, HAND);
        if (pick.filter(d => GUARDS.includes(d.role)).length < 2) continue;
        if (needFinish && !pick.some(d => d.role === 'finish')) continue;
        if (hasAtk && !pick.some(d => ATTACKS.includes(d.role))) continue;
        return pick.map(d => ({ n: ++g.seq, d, w: g.words.get(d.w)!, cd: 0, cdMax: d.cd * 1000, used: 0, ok: 0, born: g.t }));
    }
    return pool.slice(0, HAND).map(d => ({ n: ++g.seq, d, w: g.words.get(d.w)!, cd: 0, cdMax: d.cd * 1000, used: 0, ok: 0, born: g.t }));
}

function pickAct(g: G, prev: Act | null): Act {
    const c: { a: Act; w: number }[] = [{ a: { k: 'hit', part: null }, w: 2.2 }];
    for (const p of g.parts) {
        if (p.broken) continue;
        if (p.act === 'guard' && (g.armor > g.t || g.plan.some(a => a.k === 'guard') || prev?.k === 'guard')) continue;
        if (p.act === 'regen' && (g.hp > g.hpMax * .88 || prev?.k === 'regen')) continue;
        if (p.act === 'big' && prev?.k === 'big') continue;
        c.push({ a: { k: p.act, part: p.k }, w: p.act === 'sweep' ? 1.6 : 1.2 });
    }
    let r = g.rnd() * c.reduce((s, x) => s + x.w, 0);
    for (const x of c) { r -= x.w; if (r <= 0) return x.a; }
    return c[0].a;
}
function fillPlan(g: G) { while (g.plan.length < 2) g.plan.push(pickAct(g, g.plan[g.plan.length - 1] || g.tele?.act || null)); }

export function create(boss: Boss, words: W[], rnd: () => number = Math.random): G {
    const g: G = {
        boss, t: 0, hp: boss.hp, hpMax: boss.hp, me: ME, side: 0, parts: boss.parts.map(d => ({ ...d, left: d.gauge, broken: false })), hand: [], target: boss.parts[0].k,
        phase: 'fight', rage: false, band: boss.band, tele: null, plan: [], nextAt: 5000, gapFrom: 0, twinNext: false, second: false, frozen: 0,
        rush: null, lock: 0, lockFrom: 0, autoAt: 1200, armor: 0, power: { until: 0, n: 1 }, weak: { until: 0, n: 1, part: '' }, haste: 0, see: 0,
        block: { until: 0, w: null }, half: { until: 0, w: null },
        hits: 0, taken: 0, dodged: 0, breaks: 0, cuts: 0, whiffs: 0, bestHit: 0, killBy: '', learned: new Map(),
        freeze: 0, ev: [], words: new Map(words.map(w => [w.w, w] as [string, W])), seq: 0, rnd,
    };
    g.hand = deal(g, boss.band, false); fillPlan(g);
    return g;
}

function scheduleNext(g: G, extra = 0) {
    const gap = g.boss.gap * (g.rage ? .75 : 1) * (.8 + g.rnd() * .4);
    g.gapFrom = g.t; g.nextAt = g.t + gap + extra;
}
function afterAct(g: G, extra = 0) {
    if (g.twinNext) { g.twinNext = false; g.second = true; g.gapFrom = g.t; g.nextAt = g.t + 800; } else scheduleNext(g, extra);
}

/** 相手を傷つける。部位のひびも進む。壊れたら たたみかけ */
function wound(g: G, partKey: string, raw: number): number {
    const p = partOf(g, partKey);
    let m = 1;
    if (g.power.until > g.t) m *= g.power.n;
    if (g.weak.until > g.t && g.weak.part === p.k) m *= g.weak.n;
    if (g.armor > g.t) m *= ARMOR;
    if (p.broken) m *= BROKEN;
    const dmg = Math.max(1, Math.round(raw * m));
    g.hp = Math.max(0, g.hp - dmg); g.bestHit = Math.max(g.bestHit, dmg);
    if (!p.broken) { p.left = Math.max(0, p.left - dmg); if (p.left <= 0 && g.hp > 0) shatter(g, p); }
    return dmg;
}
function shatter(g: G, p: Part) {
    p.broken = true; p.left = 0; g.breaks++; if (g.weak.part === p.k) g.weak.until = 0; g.ev.push({ k: 'break', part: p.k });
    g.tele = null;
    g.plan = g.plan.filter(a => a.part !== p.k); g.twinNext = false; g.second = false; g.freeze = 220;
    g.rush = { t0: g.t, until: g.t + RUSH_MS, mult: 2, n: 0 };
    for (const c of g.hand) c.cd = 0;
    g.lock = 0; g.gapFrom = g.t + RUSH_MS; g.nextAt = g.t + RUSH_MS + 2200; fillPlan(g);
}
function win(g: G, by: string) { g.phase = 'won'; g.hp = 0; g.tele = null; g.rush = null; g.freeze = 0; g.killBy = by; g.ev.push({ k: 'kill', by }); }

/** 狙う部位を変える(部位の名札を押す) */
export function aim(g: G, k: string) { if (g.phase === 'fight' && g.parts.some(p => p.k === k)) g.target = k; }

/** 札を切る。意味のとおりの事が起きる。合わない時に切っても 札は戻り待ちになる */
export function cut(g: G, slot: number) {
    if (g.phase !== 'fight' || g.t < g.lock) return;
    const c = g.hand[slot]; if (!c || c.cd > 0) return;
    const d = c.d, t = g.tele, tp = partOf(g, g.target);
    let ok = true, line = '';
    switch (d.role) {
        case 'delay': if (t) { t.dur += d.n * 1000; if (t.feint) t.feintAt += d.n * 1000; line = `${actName(g, t.act)}が ${d.n}秒 先に延びた`; } else { ok = false; line = '延ばす構えが無かった'; } break;
        case 'cancel': if (t) { line = `${actName(g, t.act)}の構えが消えた`; g.tele = null; g.dodged++; afterAct(g, 600); } else { ok = false; line = '消す構えが無かった'; } break;
        case 'freeze': g.frozen = Math.max(g.frozen, g.t) + d.n * 1000; line = `相手が ${d.n}秒 止まった`; break;
        case 'block': g.block = { until: g.t + d.n * 1000, w: c.w }; line = `次の1回を受けない(${d.n}秒)`; break;
        case 'half': g.half = { until: g.t + d.n * 1000, w: c.w }; line = `次に食らう分が半分になる(${d.n}秒)`; break;
        case 'move': g.side = 1 - g.side; line = t && t.act.k === 'sweep' && t.side !== g.side ? 'なぎ払いの外へ移った' : '立ち位置を反対側へ移した'; break;
        case 'disrupt':
            if (t && ACT[t.act.k].slow) { line = `${actName(g, t.act)}を中断させた。相手がよろけた`; g.tele = null; g.dodged++; g.ev.push({ k: 'stagger' }); wound(g, t.act.part || g.target, 40); afterAct(g, d.n * 1000); }
            else { ok = false; line = t ? '速い一撃は 中断できない' : '中断させる溜めが無かった'; }
            break;
        case 'skip':
            if (!t && g.plan.length) { const a = g.plan.shift()!; fillPlan(g); line = `次の${actName(g, a)}を 未然に防いだ`; g.dodged++; scheduleNext(g); }
            else { ok = false; line = 'もう構えている。未然には防げない'; }
            break;
        case 'heal': if (g.me < ME) { g.me = Math.min(ME, g.me + d.n); line = '体力が1もどった'; } else { ok = false; line = '体力は満タンだった'; } break;
        case 'weak': {
            const open = g.parts.filter(p => !p.broken), p = (open.length ? open : g.parts).slice().sort((a, z) => a.left / a.gauge - z.left / z.gauge)[0];
            g.weak = { until: g.t + (d.n > 2 ? 12000 : 10000), n: d.n, part: p.k }; line = `${p.name}が もろいと分かった(傷が${d.n}倍)`; break;
        }
        case 'see': g.see = g.t + d.n * 1000; line = '次の2つの行動が見えた'; break;
        case 'power': g.power = { until: g.t + 8000, n: d.n }; line = `相棒の力が${d.n}倍になった(8秒)`; break;
        case 'haste': g.haste = g.t + d.n * 1000; line = `札の戻りが速くなった(${d.n}秒)`; break;
        case 'extend': {
            let n = 0; const add = d.n * 1000;
            if (g.power.until > g.t) { g.power.until += add; n++; } if (g.weak.until > g.t) { g.weak.until += add; n++; } if (g.haste > g.t) { g.haste += add; n++; }
            if (g.block.until > g.t) { g.block.until += add; n++; } if (g.half.until > g.t) { g.half.until += add; n++; } if (g.see > g.t) { g.see += add; n++; }
            if (n) line = `効いている効果が ${d.n}秒 延びた`; else { ok = false; line = '延ばす効果が無かった'; } break;
        }
        case 'crack': if (!tp.broken) { const x = wound(g, tp.k, tp.gauge * d.n); line = `${tp.name}のひびが広がった(${x})`; } else { ok = false; line = `${tp.name}は もう壊れている`; } break;
        case 'break':
            if (!tp.broken && tp.left <= tp.gauge * d.n) { const x = tp.left; g.hp = Math.max(1, g.hp - x); line = `${tp.name}を分解した`; shatter(g, tp); }
            else { ok = false; line = tp.broken ? `${tp.name}は もう壊れている` : `${tp.name}のひびが まだ浅い(半分から)`; }
            break;
        case 'strip': if (g.armor > g.t) { g.armor = 0; line = '相手の守りをはがした'; } else { ok = false; line = 'はがす守りが無かった'; } break;
        case 'finish': if (g.hp <= g.hpMax * d.n) line = 'とどめを刺した'; else { ok = false; line = `まだ体力が多い(残り${Math.round(d.n * 100) / 10}割から)`; } break;
    }
    // よろめいている間は 合わない札でも 追い打ちになる(外れに数えない)
    const chase = !!g.rush && !ok;
    if (chase) line = '追い打ちをかけた';
    c.used++; g.cuts++; if (ok) c.ok++; else if (!chase) g.whiffs++;
    const L = g.learned.get(c.w.w) || { w: c.w, d, used: 0, ok: 0 }; L.used++; if (ok) L.ok++; g.learned.set(c.w.w, L);
    g.ev.push({ k: 'card', slot, w: c.w, role: d.role, ok: ok || chase, line });
    if (g.rush) {
        // よろめいている間: 何を切っても相棒が追い打ちをかけ、倍率が上がる。札はすぐ戻る
        const dmg = wound(g, g.target, RUSH_HIT * g.rush.mult);
        g.ev.push({ k: 'rushHit', part: g.target, dmg, mult: g.rush.mult });
        if (g.rush) { g.rush.n++; g.rush.mult = Math.min(RUSH_TOP, g.rush.mult + 1); }
        c.cdMax = 1100; c.cd = 1100; g.lockFrom = g.t; g.lock = g.t + 140;
    } else { c.cdMax = d.cd * 1000; c.cd = c.cdMax; g.lockFrom = g.t; g.lock = g.t + d.swing; }
    if (d.role === 'finish' && ok) { win(g, c.w.w); return; }
    if (g.hp <= 0) win(g, '');
}

function startTele(g: G) {
    fillPlan(g);
    const act = g.plan.shift()!; fillPlan(g);
    const base = ACT[act.k].slow ? (act.k === 'big' ? g.boss.tele * 2.2 : 1900) : g.boss.tele;
    const dur = Math.max(950, base * (g.rage ? .75 : 1));
    let feint: Act | null = null;
    if (!ACT[act.k].slow && g.rnd() < g.boss.feint) feint = act.k === 'hit' ? (g.parts.find(p => p.act === 'sweep' && !p.broken) ? { k: 'sweep', part: g.parts.find(p => p.act === 'sweep')!.k } : null) : { k: 'hit', part: null };
    g.tele = { act, t0: g.t, dur, side: g.side, feint, feintAt: g.t + dur * .4 };
    if (g.second) { g.second = false; g.twinNext = false; } else g.twinNext = g.rage && g.rnd() < g.boss.twin;
    g.ev.push({ k: 'tele', act });
}
function resolve(g: G, t: Tele) {
    const a = t.act, A = ACT[a.k]; g.tele = null;
    if (a.k === 'guard') { g.armor = g.t + ARMOR_MS; g.ev.push({ k: 'guardUp' }); afterAct(g); return; }
    if (a.k === 'regen') { const n = Math.round(g.hpMax * REGEN); g.hp = Math.min(g.hpMax, g.hp + n); g.ev.push({ k: 'regen', n }); afterAct(g); return; }
    if (a.k === 'sweep' && g.side !== t.side) { g.dodged++; g.ev.push({ k: 'dodge', act: a, how: 'move' }); afterAct(g); return; }
    if (g.block.until > g.t) {
        const w = g.block.w; g.block = { until: 0, w: null }; g.dodged++; g.ev.push({ k: 'dodge', act: a, how: 'block' });
        if (w) g.ev.push({ k: 'note', w, line: `${actName(g, a)}を 受けずに済んだ` });
        afterAct(g); return;
    }
    let dmg = A.dmg, halved = false;
    if (g.half.until > g.t) { const w = g.half.w; g.half = { until: 0, w: null }; dmg = Math.ceil(dmg / 2); halved = true; if (w) g.ev.push({ k: 'note', w, line: `${actName(g, a)}が 半分で済んだ` }); }
    g.me = Math.max(0, g.me - dmg); g.hits++; g.taken += dmg; g.freeze = 160;
    g.ev.push({ k: 'hurt', act: a, dmg, halved });
    if (g.me <= 0) { g.phase = 'lost'; g.ev.push({ k: 'down' }); return; }
    afterAct(g);
}

/** 時計を進める。dt はミリ秒 */
export function step(g: G, dt: number) {
    if (g.phase !== 'fight') return;
    if (g.freeze > 0) { g.freeze -= dt; return; }
    g.t += dt;
    if (g.t >= LIMIT) { g.phase = 'fled'; g.tele = null; g.ev.push({ k: 'flee' }); return; }
    const tick = dt * (g.rush ? 1 : g.haste > g.t ? 2.5 : 1);
    for (const c of g.hand) if (c.cd > 0) c.cd = Math.max(0, c.cd - tick);
    // 相棒は 狙った部位を斬り続ける
    if (g.t >= g.autoAt) {
        g.autoAt = g.t + AUTO_MS;
        const big = (g.power.until > g.t) || (g.weak.until > g.t && g.weak.part === g.target);
        const dmg = wound(g, g.target, AUTO); g.ev.push({ k: 'auto', part: g.target, dmg, big });
        if (g.hp <= 0) { win(g, ''); return; }
    }
    if (g.rush) { if (g.t >= g.rush.until) { g.ev.push({ k: 'rushEnd', n: g.rush.n }); g.rush = null; } return; }
    // 止められている間は 相手の時計だけ進まない
    if (g.frozen > g.t) { if (g.tele) { g.tele.t0 += dt; g.tele.feintAt += dt; } g.nextAt += dt; g.gapFrom += dt; if (g.armor > g.t) g.armor += dt; return; }
    if (!g.rage && g.hp <= g.hpMax / 2 && !g.tele) {
        g.rage = true; g.band = Math.min(900, g.boss.band + 100); g.twinNext = false; g.second = false;
        g.hand = deal(g, g.band, true); g.lock = g.t + 500; g.lockFrom = g.t;
        g.gapFrom = g.t; g.nextAt = g.t + 3600; g.freeze = 260; g.ev.push({ k: 'rage' });
        return;
    }
    const t = g.tele;
    if (t) {
        if (t.feint && g.t >= t.feintAt) { t.act = t.feint; t.feint = null; t.dur = (g.t - t.t0) + Math.max(900, g.boss.tele * (g.rage ? .75 : 1) * .8); t.side = g.side; g.ev.push({ k: 'feint', act: t.act }); return; }
        if (g.t >= t.t0 + t.dur) resolve(g, t);
        return;
    }
    if (g.t >= g.nextAt) startTele(g);
}

/** 狩りの評価。時間と 食らった数で決める */
export function rank(g: G): 'S' | 'A' | 'B' | 'C' {
    if (g.phase !== 'won') return 'C';
    if (g.hits === 0 && g.t <= 120000) return 'S';
    if (g.hits <= 1 && g.t <= 160000) return 'A';
    return 'B';
}
