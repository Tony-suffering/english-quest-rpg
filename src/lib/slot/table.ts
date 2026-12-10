/**
 * 設定表。確率はここだけに置く。試し打ちの台のつまみは、この表を書きかえる。
 * 「英語の速さ」が標準。英語の1ゲームは1枚めくるのに数秒かかるので、本物の台より当たりを近くしてある。
 * 「本物寄り」は台本の目安どおり(BONUS 1/200・CZ 1/80・天井 400)。
 */
import type { Notice } from './types';

export type FxRates = {
    /** [当たりのとき, 純ハズレのとき] */
    leverHeavy: [number, number];
    leverSilent: number;
    /** フリーズ: RUSH 確定の当たりのときだけ */
    freeze: number;
    /** カットインの色(無し・白・青・緑・赤・金)の出る率。虹は別(cutRainbow) */
    cutHit: number[];
    cutMiss: number[];
    /** RUSH 確定の当たりのとき、カットインが虹に化ける率 */
    cutRainbow: number;
    reachMiss: number;
    superHit: number; superMiss: number;
    /** ボタン(PUSH・長押し・連打) */
    btnHit: [number, number, number]; btnMiss: [number, number, number];
    stopHigh: [number, number];
    /** 擬似連の回数(0〜3) */
    gijiHit: number[]; gijiMiss: number[];
    revive: number;
    yakuHit: number; yakuMiss: number;
    /** 先告知(告知が mix のとき) */
    preNotice: number;
    /** 前兆の先読み: 保留の色(白・青・緑・赤・金・虹)。本前兆 / ガセ前兆 */
    holdReal: number[]; holdFake: number[];
    /** ステージ(昼・夕・夜) */
    stageReal: number[]; stageFake: number[];
    /** ひび(0〜3) */
    crackReal: number[]; crackFake: number[];
};

export type Table = {
    name: string;
    /** 通常時の1ゲームあたり */
    pBonus: number; bigShare: number;
    pCz: number; pChance: number; pBell: number; pReplay: number; pCherry: number;
    /** 当てたとき(覚えていたとき)に、BONUS と CZ の確率に掛ける。設定が1段上がる程度 */
    correctBoost: number;
    ceiling: number;
    /** 当たりが前兆を経由する率、前兆の長さ(このあと何ゲームで告知か) */
    zenchoReal: number; zenchoMin: number; zenchoMax: number;
    czFromChance: number; fakeFromChance: number; pFakePlain: number;
    czGames: number; czHit: number;
    bonusGames: number; bigGames: number; bonusPay: number;
    rushFromBonus: number;
    rushSet: number; rushContinue: number; rushPay: number;
    pAdd: number; add: [number, number][];
    pFever: number; feverGames: number; feverAdd: [number, number][];
    afterGames: number; pBack: number;
    pay: { bell: number; cherry: number; replay: number; chance: number };
    notice: Notice;
    fx: FxRates;
};

export const FX_DEFAULT: FxRates = {
    leverHeavy: [.25, .03],
    leverSilent: .08,
    freeze: .2,
    cutHit: [.10, .05, .10, .20, .30, .25],
    cutMiss: [.90, .06, .025, .012, .003, 0],
    cutRainbow: .2,
    reachMiss: .06,
    superHit: .6, superMiss: .008,
    btnHit: [.2, .15, .1], btnMiss: [.02, .005, .0015],
    stopHigh: [.3, .015],
    gijiHit: [.5, .15, .2, .15], gijiMiss: [.976, .02, .004, 0],
    revive: .12,
    yakuHit: .18, yakuMiss: .0005,
    preNotice: .15,
    holdReal: [.10, .25, .32, .23, .08, .02], holdFake: [.20, .50, .24, .06, 0, 0],
    stageReal: [.20, .45, .35], stageFake: [.24, .70, .06],
    crackReal: [.30, .30, .25, .15], crackFake: [.60, .30, .10, 0],
};

export const TABLE_ENGLISH: Table = {
    name: '英語の速さ',
    pBonus: 1 / 120, bigShare: .2,
    pCz: 1 / 36, pChance: 1 / 30, pBell: 1 / 8, pReplay: 1 / 7.3, pCherry: 1 / 40,
    correctBoost: 1.25,
    ceiling: 120,
    zenchoReal: .7, zenchoMin: 1, zenchoMax: 3,
    czFromChance: .15, fakeFromChance: .5, pFakePlain: 1 / 150,
    czGames: 8, czHit: 1 / 16,
    bonusGames: 5, bigGames: 8, bonusPay: 15,
    rushFromBonus: .4,
    rushSet: 8, rushContinue: .8, rushPay: 3,
    pAdd: 1 / 30, add: [[5, .6], [10, .3], [30, .085], [100, .015]],
    pFever: 1 / 300, feverGames: 5, feverAdd: [[5, .7], [10, .25], [30, .05]],
    afterGames: 6, pBack: 1 / 20,
    pay: { bell: 8, cherry: 2, replay: 1, chance: 0 },
    notice: 'mix',
    fx: FX_DEFAULT,
};

export const TABLE_REAL: Table = {
    ...TABLE_ENGLISH,
    name: '本物寄り',
    pBonus: 1 / 200, pCz: 1 / 80, ceiling: 400,
};

export const TABLES: Table[] = [TABLE_ENGLISH, TABLE_REAL];

/** 演出1つぶんの定義。当たりのとき・RUSH 確定の当たりのとき・純ハズレのときに出る率 */
export type FxDef = { id: string; label: string; when: string; tier: string; pHit: number; pPrem: number; pMiss: number };

export function fxDefs(t: Table): FxDef[] {
    const f = t.fx, mix = t.notice === 'mix' ? f.preNotice : t.notice === 'pre' ? 1 : 0;
    const names = ['', '白', '青', '緑', '赤', '金'];
    const rows: FxDef[] = [
        { id: 'lever_heavy', label: 'レバーの音が重い', when: 'レバー', tier: '強', pHit: f.leverHeavy[0], pPrem: f.leverHeavy[0], pMiss: f.leverHeavy[1] },
        { id: 'lever_silent', label: 'レバーの音が鳴らない', when: 'レバー', tier: '確定', pHit: f.leverSilent, pPrem: f.leverSilent, pMiss: 0 },
        { id: 'pre', label: '先告知(レバーでランプ)', when: 'レバー', tier: '確定', pHit: mix, pPrem: mix, pMiss: 0 },
        { id: 'freeze', label: 'フリーズ', when: 'レバー', tier: 'RUSH 確定', pHit: 0, pPrem: f.freeze, pMiss: 0 },
    ];
    for (let c = 1; c <= 5; c++) rows.push({ id: `cutin_${c}`, label: `カットイン ${names[c]}`, when: '回転中', tier: names[c], pHit: f.cutHit[c], pPrem: f.cutHit[c] * (1 - f.cutRainbow), pMiss: f.cutMiss[c] });
    rows.push({ id: 'cutin_6', label: 'カットイン 虹', when: '回転中', tier: 'RUSH 確定', pHit: 0, pPrem: f.cutRainbow, pMiss: 0 });
    rows.push(
        { id: 'stop_high', label: '第1停止の音が高い', when: '第1停止', tier: '中', pHit: f.stopHigh[0], pPrem: f.stopHigh[0], pMiss: f.stopHigh[1] },
        { id: 'giji_1', label: '擬似連 1回', when: '停止', tier: '弱', pHit: f.gijiHit[1], pPrem: f.gijiHit[1], pMiss: f.gijiMiss[1] },
        { id: 'giji_2', label: '擬似連 2回', when: '停止', tier: '強', pHit: f.gijiHit[2], pPrem: f.gijiHit[2], pMiss: f.gijiMiss[2] },
        { id: 'giji_3', label: '擬似連 3回', when: '停止', tier: '確定', pHit: f.gijiHit[3], pPrem: f.gijiHit[3], pMiss: f.gijiMiss[3] },
        { id: 'reach', label: 'リーチ', when: '第2停止', tier: '弱', pHit: 1, pPrem: 1, pMiss: f.reachMiss },
        { id: 'btn_push', label: 'ボタン PUSH', when: 'リーチ中', tier: '中', pHit: f.btnHit[0], pPrem: f.btnHit[0], pMiss: f.btnMiss[0] },
        { id: 'btn_hold', label: 'ボタン 長押し', when: 'リーチ中', tier: '強', pHit: f.btnHit[1], pPrem: f.btnHit[1], pMiss: f.btnMiss[1] },
        { id: 'btn_mash', label: 'ボタン 連打', when: 'リーチ中', tier: '激アツ', pHit: f.btnHit[2], pPrem: f.btnHit[2], pMiss: f.btnMiss[2] },
        { id: 'super', label: 'スーパーリーチ', when: 'リーチ中', tier: '強', pHit: f.superHit, pPrem: f.superHit, pMiss: f.superMiss },
        { id: 'yaku', label: '役物が落ちる', when: 'スーパーリーチ中', tier: '激アツ', pHit: f.yakuHit, pPrem: f.yakuHit, pMiss: f.yakuMiss },
        { id: 'revive', label: '復活', when: '第3停止のあと', tier: '確定', pHit: f.revive, pPrem: f.revive, pMiss: 0 },
    );
    return rows;
}

/** 信頼度 = その演出が出たとき、当たっている割合。ph・pp・pm は 当たり・RUSH 確定の当たり・純ハズレ の起きる率 */
export function trust(d: FxDef, ph: number, pp: number, pm: number): { hit: number; rush: number } {
    const a = ph * d.pHit, b = pp * d.pPrem, c = pm * d.pMiss, sum = a + b + c;
    return sum > 0 ? { hit: (a + b) / sum, rush: b / sum } : { hit: 0, rush: 0 };
}

/** 先読み(前兆)の信頼度 = その色・ステージ・ひびが出たとき、本前兆である割合。real = 前兆のうち本前兆の割合 */
export type PreDef = { id: string; label: string; pReal: number; pFake: number };
export function preDefs(t: Table): PreDef[] {
    const f = t.fx, hold = ['白', '青', '緑', '赤', '金', '虹'], stage = ['昼のまま', '夕', '夜'], crack = ['ひび無し', 'ひび 小', 'ひび 大', '割れる'];
    return [
        ...hold.map((n, i) => ({ id: `hold_${i + 1}`, label: `保留 ${n}`, pReal: f.holdReal[i], pFake: f.holdFake[i] })),
        ...stage.map((n, i) => ({ id: `stage_${i}`, label: `ステージ ${n}`, pReal: f.stageReal[i], pFake: f.stageFake[i] })),
        ...crack.map((n, i) => ({ id: `crack_${i}`, label: n, pReal: f.crackReal[i], pFake: f.crackFake[i] })),
    ];
}
export function preTrust(d: PreDef, real: number): number {
    const a = real * d.pReal, b = (1 - real) * d.pFake;
    return a + b > 0 ? a / (a + b) : 0;
}
