// 野生との駆け引き(src/app/word-duel/quest/Hunt.tsx)の勝てる割合を測る。数字は huntRules.ts。
//   npx tsx scripts/duel-hunt-sim.mts
// 人の強さ = 段ごとに知っている割合(知らない語は3択の勘で 1/3)。選び方 = 弱い語だけ / 強い語だけ / 知っている語のうち一番強いもの
import { BETS, HP, TURNS, damage, firstTiers, nextTier, type Tier } from '../src/app/word-duel/quest/huntRules';

type Know = [number, number, number];
const PEOPLE: Record<string, Know> = { '初心者': [.75, .25, .1], 'ふつう': [.92, .5, .3], 'よく知る人': [.98, .8, .65] };
const STYLE = ['弱い語だけ', '強い語だけ', '知ってる中で最強'] as const;
const N = 40000;

function one(know: Know, style: typeof STYLE[number], seatsN: number, hp0: number) {
    const R = Math.random, deal = (tier: Tier) => ({ tier, knows: R() < know[tier], edge: R() < .2 ? 1 : R() < .25 ? -1 : 0, down: false });
    let s = firstTiers(seatsN).map(deal), hp = hp0, t = TURNS;
    while (t > 0 && hp > 0) {
        const live = s.map((x, i) => ({ ...x, i, pw: damage(x.tier, x.edge, 1, 1) })).filter(x => !x.down);
        if (!live.length) break;
        const by = (a: typeof live, d: number) => [...a].sort((x, y) => d * (x.pw - y.pw))[0];
        const known = live.filter(x => x.knows), p = style === '弱い語だけ' ? by(live, 1) : style === '強い語だけ' ? by(live, -1) : by(known.length ? known : live, -1);
        t--;
        if (p.knows || R() < 1 / 3) { hp -= p.pw; const e = s[p.i].edge; s[p.i] = { ...deal(nextTier(s.filter((x, j) => j !== p.i && !x.down).map(x => x.tier))), edge: e }; }
        else s[p.i].down = true;
    }
    const win = hp <= 0, bets = win ? Math.min(t, BETS.length) : 0;
    return { win, bets };
}
for (const [label, seats, hp] of [['最初の2回(2体) 体力70', 2, HP.first], ['2体 体力100', 2, HP.fresh], ['1体 体力70', 1, HP.first], ['3体 体力100', 3, HP.fresh], ['3体 珍しい子 120', 3, HP.rare], ['3体 もう仲間の子 60', 3, HP.had]] as [string, number, number][]) {
    console.log(`\n${label}`);
    for (const [who, k] of Object.entries(PEOPLE)) console.log(`  ${who}: ` + STYLE.map(st => { let w = 0, b = 0; for (let i = 0; i < N; i++) { const r = one(k, st, seats, hp); if (r.win) w++; if (r.bets) b++; } return `${st} 勝ち${(w / N * 100).toFixed(0)}% 賭けられる${(b / N * 100).toFixed(0)}%`; }).join(' | '));
}
