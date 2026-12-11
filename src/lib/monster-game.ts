/**
 * モンスターの旅(TOEIC の単語RPG)の呼び名と置き場。WORD DUEL(カードゲーム)とは別のゲーム。
 * 2026-12-11 本人「ポケモンとは別に作ってほしい。ワードデュエルはもともとこっち」で分けた。
 * 名前は仮。決まったら、ここの name / nameJa を書きかえれば、公式ページ・本編のメニューが全部替わる。
 */
export const MONSTER_GAME = {
    name: 'WORD MONSTERS',
    nameJa: 'ワードモンスター',
    tagline: '言葉を知れば、名を呼べる。',
    /** 公式ページ */
    home: '/word-monsters',
    /** 遊ぶ所(旅のはじまり) */
    play: '/word-duel/quest',
} as const;
