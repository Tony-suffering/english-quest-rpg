/**
 * 台の顔ぶれ(アプリごと)。絵と音は public/slot/ だけを読む。
 * 画面に出す日本語は 2026-12-10 に GPT(gpt-5.1)に通して決めた。変えるときは、また通す。
 */
export type SlotTheme = {
    id: string;
    /** 筐体のロゴ */
    title: string; sub: string;
    /** 告知ランプに刻む文字 */
    crest: string;
    /** リールの「顔」の絵柄と、液晶の相棒 */
    face: string; partner: string;
    /** カットインに出る人物(弱い順) */
    cutin: [string, string, string];
    rival: string;
    panelTop: string; panelBottom: string;
};
export const LCD = { day: '/slot/lcd/day.webp', dusk: '/slot/lcd/dusk.webp', night: '/slot/lcd/night.webp', battle: '/slot/lcd/battle.webp', zone: '/slot/lcd/zone.webp' };
export const THEME_DUEL: SlotTheme = {
    id: 'duel', title: 'WORD RUSH', sub: 'TOEIC MONSTER QUEST', crest: '言',
    face: '/slot/duel/face.webp', partner: '/slot/duel/partner.webp',
    cutin: ['/slot/duel/c1.webp', '/slot/duel/c3.webp', '/slot/duel/c2.webp'], rival: '/slot/duel/rival.webp',
    panelTop: '/slot/panel/duel-top.webp', panelBottom: '/slot/panel/duel-bottom.webp',
};
export const THEME_TONIO: SlotTheme = {
    id: 'tonio', title: '英語魂', sub: 'DAILY RUSH SLOT', crest: '魂',
    face: '/slot/tonio/face.webp', partner: '/slot/tonio/partner.webp',
    cutin: ['/slot/tonio/c1.webp', '/slot/tonio/c2.webp', '/slot/tonio/c3.webp'], rival: '/slot/tonio/rival.webp',
    panelTop: '/slot/panel/tonio-top.webp', panelBottom: '/slot/panel/tonio-bottom.webp',
};
/** 画面に出す文言(GPT に通したもの) */
export const WORDS = {
    mode: { NORMAL: '通常', CZ: 'CHANCE ZONE', BONUS: 'BONUS', BIG: 'BIG BONUS', RUSH: 'RUSH', FEVER: 'FEVER', AFTER: '通常' },
    czIn: 'CHANCE ZONE', bonus: 'BONUS 確定', big: 'BIG BONUS 確定', rushIn: 'RUSH 突入', cont: '継続', feverIn: 'FEVER 突入',
    revive: '復活', giji: 'つづく', reach: 'リーチ',
    rushEnd: 'RUSH 終了', bonusEnd: 'BONUS 終了', gain: '獲得', chain: 'CHAIN', games: 'ゲーム',
    after: 'まだ終わらせるな',
    turn: 'めくる', knew: '覚えていた', forgot: '忘れていた', ask: '？',
    spin: 'まわす', stop: 'とめる', push: 'PUSH', hold: '長押し', mash: '連打',
    left: 'あと', payout: '払い出し', count: '回転数', ceiling: '天井まで',
};
/** 段の色: 無し・白・青・緑・赤・金・虹(虹は CSS で回す) */
export const TIER_COLOR = ['#00000000', '#f4f4f5', '#3b9dff', '#2fd45a', '#ff3b3b', '#ffcc33', '#ff5ad1'];
