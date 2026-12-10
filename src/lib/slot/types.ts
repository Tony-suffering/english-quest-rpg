/**
 * 超デラックス スロットの頭脳で使う型。React にも画面にも依存しない。
 * 状態の名前は英語魂の台にそろえる(NORMAL / CZ / RUSH / FEVER)。
 */
export type Mode = 'NORMAL' | 'CZ' | 'BONUS' | 'RUSH' | 'FEVER' | 'AFTER';
/** 演出の段。全部の演出で共通の色の順: 無し → 白 → 青 → 緑 → 赤 → 金 → 虹 */
export type Tier = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const TIER_NAME = ['', '白', '青', '緑', '赤', '金', '虹'] as const;
export type Sym = '7R' | '7G' | 'BAR' | 'BELL' | 'CHERRY' | 'REPLAY' | 'FACE';
/** 内部の抽選で決まる役 */
export type Flag = 'miss' | 'replay' | 'bell' | 'cherry' | 'chance' | 'cz' | 'bonus' | 'big' | 'rush' | 'add' | 'fever';
/** 呼ぶ側に返す、結果の大きな分類 */
export type Kind = 'miss' | 'small' | 'chance' | 'cz' | 'bonus' | 'rush' | 'rush_add';
export type Notice = 'mix' | 'pre' | 'post' | 'full';

/** 1ゲームの演出の予定。結果が先に決まり、これは後から決まる。 */
export type Plan = {
    lever: 'normal' | 'heavy' | 'silent';
    freeze: boolean;
    /** 先告知(レバーを叩いた瞬間にランプ) */
    pre: boolean;
    cutin: Tier;
    button: '' | 'push' | 'hold' | 'mash';
    stopHigh: boolean;
    reach: boolean;
    sup: boolean;
    giji: 0 | 1 | 2 | 3;
    revive: boolean;
    yaku: boolean;
    /** 保留の色(先読み) */
    hold: Tier;
    /** 液晶のステージ 0=昼 1=夕 2=夜 */
    stage: 0 | 1 | 2;
    /** 背景のひび 0〜3(3 は割れる) */
    crack: 0 | 1 | 2 | 3;
    /** 当たりのランプ(全部止まったあとに点く。pre のときはレバーで点く) */
    lamp: boolean;
};

export type Ev =
    | { t: 'ceiling' }
    | { t: 'zencho_in'; real: boolean }
    | { t: 'cz_in' }
    | { t: 'cz_end' }
    | { t: 'bonus_in'; big: boolean }
    | { t: 'bonus_end'; rush: boolean; gain: number }
    | { t: 'rush_in'; from: 'cz' | 'bonus' | 'back' }
    | { t: 'rush_add'; amt: number; fever: boolean }
    | { t: 'fever_in' }
    | { t: 'fever_end' }
    | { t: 'rush_continue'; chain: number }
    | { t: 'rush_end'; gain: number; chain: number; games: number }
    | { t: 'after_end' };

export type State = {
    mode: Mode;
    games: number;
    /** 最後の当たり(BONUS / RUSH)から、通常時を何ゲーム回したか。天井まで数える */
    since: number;
    credit: number;
    zencho: null | { left: number; real: boolean; kind: 'bonus' | 'big'; stage: 0 | 1 | 2; crackTo: number; crack: number };
    czLeft: number;
    bonusLeft: number; bonusBig: boolean; bonusGain: number;
    rushLeft: number; chain: number; rushGain: number; rushGames: number;
    feverLeft: number;
    afterLeft: number;
    counts: { bonus: number; big: number; cz: number; rush: number };
};

export type Game = {
    n: number;
    correct: boolean;
    modeBefore: Mode;
    mode: Mode;
    flag: Flag;
    kind: Kind;
    payout: number;
    /** このゲームで当たりがそろった(BONUS / BIG / RUSH 直行) */
    hit: boolean;
    /** RUSH が確定している当たり(BIG・CZ 成功・引き戻し) */
    prem: boolean;
    /** 予告の抽選をしたゲームか(当たり、または純ハズレ)。小役のゲームは予告なし */
    staged: boolean;
    /** この回が前兆の中か。null = 前兆ではない */
    zencho: null | { real: boolean; first: boolean; stage: 0 | 1 | 2; crackTo: number };
    /** リールの止まる位置(中段に来るコマの番号)。最後の1つが最終。前にあるのは擬似連・復活の途中の止まり方 */
    steps: [number, number, number][];
    /** そろった、またはリーチになった絵柄 */
    lineSym: Sym | null;
    plan: Plan;
    events: Ev[];
    state: State;
};

export type Force = {
    flag?: Flag;
    plan?: Partial<Plan>;
    zencho?: 'real' | 'fake';
    /** BONUS 終わりの RUSH 抽選、RUSH の継続抽選を決め打ちする */
    rush?: boolean;
    cont?: boolean;
    amt?: number;
};
export type BetOpt = { correct?: boolean; force?: Force };
