/**
 * ガチャの設定表(台本 claudedocs/slot-deluxe-script.md 10章。iwasaki レポにある)
 * 数字はここだけにある。画面と検査はここを読む。React に依存しない。
 *
 * 段の色は スロット(src/components/slot/theme.ts の TIER_COLOR)と同じ値・同じ順: 白 → 青 → 緑 → 赤 → 金 → 虹
 * 光の色は「下限の約束」。出た色より下の珍しさは絶対に出ない(=台がうそをつかない)。
 */
export type Rarity = 'common' | 'uncommon' | 'rare' | 'partner' | 'legend' | 'myth';
export const RARITIES: readonly Rarity[] = ['common', 'uncommon', 'rare', 'partner', 'legend', 'myth'];
export const rank = (r: Rarity) => RARITIES.indexOf(r);

/** 1回あたりの出やすさ(合計100)。word-duel/spin/Spin.tsx の RANK と同じ値 */
export const RATE: Record<Rarity, number> = { common: 52, uncommon: 33, rare: 10, partner: 4, legend: 0.9, myth: 0.1 };
export const RARITY_JA: Record<Rarity, string> = { common: 'ノーマル', uncommon: 'レア', rare: '激レア', partner: '相棒', legend: '伝説', myth: '幻' };
/** 珍しさの色(図鑑・札の縁)。Spin.tsx の RANK と同じ */
export const RARITY_COLOR: Record<Rarity, string> = { common: '#C9BB94', uncommon: '#5CC8F5', rare: '#C084FC', partner: '#F6C85F', legend: '#FB7185', myth: '#FFFFFF' };

/** 段: 1白 2青 3緑 4赤 5金 6虹 */
export type Tier = 1 | 2 | 3 | 4 | 5 | 6;
export const TIERS: readonly Tier[] = [1, 2, 3, 4, 5, 6];
export const TIER_JA = ['', '白', '青', '緑', '赤', '金', '虹'] as const;
/** スロットと同じ値(0 は「無し」) */
export const TIER_COLOR = ['#00000000', '#f4f4f5', '#3b9dff', '#2fd45a', '#ff3b3b', '#ffcc33', '#ff5ad1'] as const;
export const RAINBOW = 'conic-gradient(from 0deg, #ff3b3b, #ffcc33, #2fd45a, #3b9dff, #a970ff, #ff5ad1, #ff3b3b)';

/** その色が出たら、少なくともこの珍しさ(約束) */
export const TIER_FLOOR: Record<Tier, Rarity> = { 1: 'common', 2: 'uncommon', 3: 'uncommon', 4: 'rare', 5: 'partner', 6: 'legend' };

/** 結果の珍しさごとに、最後に何色で光るか([色, 重み])。どれも TIER_FLOOR を守る。低めに見せる(逆転)のはうそではない */
export const FINAL_TIER: Record<Rarity, readonly (readonly [Tier, number])[]> = {
    common: [[1, 1]],
    uncommon: [[2, 0.72], [3, 0.28]],
    rare: [[3, 0.3], [4, 0.7]],
    partner: [[4, 0.15], [5, 0.85]],
    legend: [[5, 0.2], [6, 0.8]],
    myth: [[6, 1]],
};
/** 昇格: 最後の色から何段さげて光り始めるか([段数, 重み])。白より下には行かない。虹で始まることはない(虹は最後に来る) */
export const DROP: readonly (readonly [number, number])[] = [[0, 0.5], [1, 0.27], [2, 0.14], [3, 0.09]];
/** 揺れ(ひび)の回数。昇格はこの揺れのどれかで起こる。昇格しない揺れ(ガセ)もある */
export const SHAKES_MIN = 2, SHAKES_MAX = 4;
/** 暗転(フリーズ)。伝説以上の約束。それより下では絶対に出ない */
export const FREEZE: Record<Rarity, number> = { common: 0, uncommon: 0, rare: 0, partner: 0, legend: 0.3, myth: 1 };
export const FREEZE_FLOOR: Rarity = 'legend';

/** 10連の10枠目は「レア以上」から引く */
export const TEN_FLOOR: Rarity = 'uncommon';

/**
 * 土地の祭壇(名呼び)。その土地の祭壇で呼ぶと、同じ珍しさの中で、その土地の子が出る割合。
 * 珍しさの出やすさ(RATE)は変えない。その土地にその珍しさの子がいなければ、ふつうに選ぶ
 */
export const PICKUP = 0.5;

/** 石(英語でたまる。お金では買えない) */
export const COST = { one: 10, ten: 100 } as const;
/** 1回引くごとに印が1つ。これだけたまると好きな子1体と交換できる */
export const CEILING = 100;
/** かぶりは星になる。1体目で星1、最大で星5 */
export const STAR_MAX = 5;

/**
 * 石の落ち方
 *   card: 旅(Quest.tsx)で単語を1つ当てるたびに。つないである
 *   ほか: スロットの BONUS・BIG・RUSH の上乗せ。スロットを本番につなぐときに使う(まだつないでいない)
 */
export const EARN = {
    card: 1,
    bonus: 30,
    big: 60,
    rushAdd: 10,
} as const;
