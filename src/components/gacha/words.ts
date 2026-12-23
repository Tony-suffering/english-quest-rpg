/**
 * ガチャの画面に出す日本語。2026-12-10 に GPT(gpt-5.1)に通して決めた。変えるときは、また通す
 * 採らなかった案: 題「精英の祭壇」(硬い)・石を「英石」(別の意味の語がある)
 *
 * v2 = 名呼びの祭壇(2版め)の言葉、story = 祭壇の物語の文(土地・札守の一言・暗転の地の文)。
 * 英語で出すサイトは、画面を出す前に setGachaWords(WORDS_EN) を1回呼ぶ(スロットの setSlotWords と同じ形)
 */
import type { Rarity } from '../../lib/gacha';

type Who = 'haru' | 'narr';
type ShrineText = { place: string; name: string; line: string };

export const WORDS = {
    title: '紙の祠',
    sub: 'WORD MONSTERS',
    stone: 'ことだま',
    stoneNote: 'ことだまは 旅で英語に正解すると出る。10こで 紙を1枚 開ける',
    one: '1枚',
    ten: '10枚',
    tenNote: 'レア以上 1体つき',
    mark: '開いた紙',
    toCeiling: '好きな子を選べるまで あと',
    exchange: '好きな子を選ぶ',
    exchangeTitle: '図鑑にのせる子を選ぶ',
    exchangeGo: 'この子にする',
    noStone: 'ことだまが足りない',
    isNew: 'NEW',
    dexIn: '図鑑にのった',
    starUp: '星が育った',
    starMax: '星が最大',
    tapNext: 'タップでつぎへ',
    flipAll: '全部めくる',
    last: '最後の1体',
    again: 'もう一度',
    close: 'とじる',
    dex: '図鑑',
    skip: 'とばす',
    cancel: 'やめる',
    back: '旅へ',
    /** 音のボタン */
    sound: '音',
    mute: '音を消す',
    unmute: '音を出す',
    /** 珍しさの名(src/lib/gacha/table.ts の RARITY_JA と同じ) */
    rarity: { common: 'ノーマル', uncommon: 'レア', rare: '激レア', partner: '相棒', legend: '伝説', myth: '幻' } as Record<Rarity, string>,
    /** 名呼びの祭壇(2版め)の言葉。題と台詞は scripts/gacha-ja-review.mjs で別のモデルに通す */
    v2: {
        title: '紙の祠',
        rite: 'ことだまで 紙を開く',
        sub: 'WORD MONSTERS',
        one: '1枚',
        ten: '10枚',
        call: '紙を開く',
        tenNote: 'レア以上 1体つき',
        up: 'この土地の子が出やすい ・ 見つけた数',
        sealed: '旅で この土地に着くと開く',
        stoneNote: 'ことだまは、旅で英語の問題に正解すると出る 言葉の光。10こで 紙を1枚 開ける',
        mark: '開いた紙',
        toCeiling: '好きな子を選べるまで あと',
        exchange: '好きな子を選ぶ',
        exchangeTitle: '図鑑にのせる子を選ぶ',
        exchangeGo: 'この子にする',
        noStone: 'ことだまが足りない',
        isNew: 'NEW',
        dexIn: '図鑑にのった ・ めざせ 全部',
        starUp: '星が増えた',
        starMax: '星は最大',
        next: 'つぎへ',
        skip: 'SKIP',
        flipAll: '全部めくる',
        last: '最後の1枚',
        again: 'もう一度',
        close: 'とじる',
        dex: '図鑑',
        cancel: 'やめる',
        back: '旅へ',
        result: '見つけた子',
        tapCard: '札をタップで大きく見られる',
        here: 'この土地の子',
        hint: '札にさわって、かたむける',
        /** 札守の名札 */
        keeperName: '札守 ホサク',
        /** 札守の台詞をくくる括弧 */
        quoteOpen: '「',
        quoteClose: '」',
        /** 閉じている祭壇の印 */
        sealMark: '未',
        /** 現れた子が、この土地の子のときの札。{place} に土地の名が入る */
        fromPlace: '{place}の子',
    },
    /** 祭壇の物語の文。中身の決め方は v2/story.ts の頭 */
    story: {
        shrines: {
            500: { place: 'はじまりの森', name: '森の奥の祠', line: '消えた言葉は、白い紙の中に閉じこめられている。ことだまで紙を開くと、その言葉を持った子が見つかる。' },
            600: { place: '港町', name: '止まった船着き場', line: '「届ける」という言葉が消えた港。届かなかった荷物の中に、白い紙がまざっている。' },
            700: { place: '時計塔', name: '止まった鐘の間', line: '時計は あの朝の時刻のまま。紙を1枚開くたびに、針が少し動く。' },
            800: { place: '雪の峠', name: '雪峠の祠', line: '吹雪で声は届かない。それでも、取り戻した言葉は消えない。' },
            900: { place: '王城', name: '言葉の塔', line: '白紙団が集めた白い紙が、天井まで積まれている。990 の言葉の、最後の山。' },
        } as Record<500 | 600 | 700 | 800 | 900, ShrineText>,
        keeper: {
            0: { who: 'haru', lines: ['ことだまで紙を開くと、新しい子が図鑑にのる。旅で会えるようになるぞ。', '会ったら、つかまえろ。それで仲間だ。図鑑を ぜんぶ埋めてみろ。'] },
            1: { who: 'haru', lines: ['荷車が直ったか。次は港だ。', '白い服の連中より先に、紙を開いてやれ。'] },
            2: { who: 'haru', lines: ['港の荷を見たか。届け先のねえ荷だ。', '言葉が戻りゃ、船は出る。'] },
            3: { who: 'haru', lines: ['時計が止まった町でも、取り戻した言葉は消えねえ。', '針を動かすのは、おめえの言葉だ。'] },
            4: { who: 'haru', lines: ['峠を越えたか。呼びつづけたやつの声は、届く。', '塔は もうすぐだ。'] },
            5: { who: 'haru', lines: ['おれは 989 まで行った。', '茶を飲んだら行け。……その前に、もう一枚、開いてやれ。'] },
            6: { who: 'narr', lines: ['祠の脇に、茶碗が三つ並んでいる。湯気が立っている。', '言葉は戻った。自分の言葉にするのは、これからだ。'] },
        } as Record<0 | 1 | 2 | 3 | 4 | 5 | 6, { who: Who; lines: string[] }>,
        omen: {
            m147: ['海面が盛り上がる。', '村の灯りを背にのせた鯨が浮かび上がる。'],
            m148: ['時計塔の鐘が、ひとりでに鳴り出した。'],
            m149: ['吹雪の向こうに、', '氷でできた大きな鹿が立っている。'],
            m150: ['王城の地下で、札の鎧がこすれる音がする。'],
            m151: ['星の光でできた小さな子が、', 'こちらを見ている。'],
        } as Record<string, string[]>,
        /** 物語に場面の無い子の暗転 */
        omenDefault: ['……札が、ひとりでに白く光った。'],
        titleOf: {
            m147: '海峡の主',
            m149: '峠の主',
            m151: '島で最初に言葉を話した子',
        } as Record<string, string>,
        /** 属性の石に書く字。空なら monster-dex-lite.json の ja を使う */
        types: {} as Record<string, string>,
        /** 札の下の図鑑の文。null なら monster-charm.json の dex を使う。表に無い子は空 */
        dex: null as Record<string, string> | null,
    },
};

/** 英語の文言(2026-12-11 本人の個人アプリで全部英語にする)。setGachaWords(WORDS_EN) を祭壇を出す前に1回呼ぶ */
export const WORDS_EN: typeof WORDS = {
    title: 'Altar of Wisdom',
    sub: 'WORD MONSTERS',
    stone: 'Stones',
    stoneNote: 'Earn stones by getting words right on your journey. They cannot be bought.',
    one: '1 Pull',
    ten: '10-Pull',
    tenNote: 'Rare+ guaranteed',
    mark: 'Marks',
    toCeiling: 'Trade in',
    exchange: 'Trade for any one',
    exchangeTitle: 'Choose who to trade for',
    exchangeGo: 'Trade for this one',
    noStone: 'Not enough stones',
    isNew: 'NEW',
    dexIn: 'Added to the Dex',
    starUp: 'Star up!',
    starMax: 'Max stars',
    tapNext: 'Tap to continue',
    flipAll: 'Flip all',
    last: 'The final one',
    again: 'Another',
    close: 'Close',
    dex: 'Dex',
    skip: 'Skip',
    cancel: 'Cancel',
    back: 'Back to Journey',
    sound: 'SOUND',
    mute: 'Mute',
    unmute: 'Sound on',
    rarity: { common: 'Normal', uncommon: 'Rare', rare: 'Super Rare', partner: 'Partner', legend: 'Legend', myth: 'Mythic' },
    v2: {
        title: 'Altar of Wisdom',
        rite: 'Rite of Naming',
        sub: 'WORD MONSTERS',
        one: '1 Pull',
        ten: '10-Pull',
        call: 'CALL A NAME',
        tenNote: 'Rare+ guaranteed',
        up: 'Local rate-up',
        sealed: 'Opens once you reach it on your journey',
        stoneNote: 'Stones come from getting words right on your journey. They cannot be bought.',
        mark: 'Marks',
        toCeiling: 'Free pick in',
        exchange: 'Call any one',
        exchangeTitle: 'Choose who to call',
        exchangeGo: 'Call this one',
        noStone: 'Not enough stones',
        isNew: 'NEW',
        dexIn: 'Added to the Dex',
        starUp: 'Star up!',
        starMax: 'Max stars',
        next: 'Next',
        skip: 'SKIP',
        flipAll: 'Flip all',
        last: 'The final card',
        again: 'Another',
        close: 'Close',
        dex: 'Dex',
        cancel: 'Cancel',
        back: 'Back to Journey',
        result: 'Names called',
        tapCard: 'Tap a card to see it up close',
        here: 'Local',
        hint: 'Touch the card to tilt it',
        keeperName: 'HOSAKU, CARDKEEPER',
        quoteOpen: '"',
        quoteClose: '"',
        sealMark: 'Sealed',
        fromPlace: 'From {place}',
    },
    story: {
        shrines: {
            500: { place: 'Forest of Beginnings', name: 'Shrine in the Deep Woods', line: 'The night before he lost his name, Kodama watched this shrine until dawn.' },
            600: { place: 'Port Town', name: 'The Name-Sending Pier', line: 'Last year, one boat came back. No one aboard. Sailing against the tide.' },
            700: { place: 'Clock Tower', name: 'Hall of the Thirteenth Bell', line: 'When the Name-Sending draws near, the thirteenth bell tolls.' },
            800: { place: 'Snowy Pass', name: 'Snowpass Shrine', line: 'A forgotten word comes back, as long as someone remembers it.' },
            900: { place: 'Royal Castle', name: 'Tower of Words', line: 'The names cast away are being copied onto cards, one by one.' },
        },
        keeper: {
            0: { who: 'haru', lines: ['So, you made it. Set down your stones. When a name rises on the card, call it out loud.', 'A name written on a card stays. A name only spoken fades away someday.'] },
            1: { who: 'haru', lines: ['Through the forest, huh? The white cards are waiting to be called.', 'Write their names down before the ones in white get to them.'] },
            2: { who: 'haru', lines: ['You saw the boats at the harbor? Those boats never come back.', 'Write a name before it drifts away, and it stays right here.'] },
            3: { who: 'haru', lines: ['Even in a town where the clocks have stopped, the names on the cards hold.', '...Even when the thirteenth bell rings, keep your hand moving.'] },
            4: { who: 'haru', lines: ['Over the pass already? Keep calling, and your voice will reach them.', 'Even a forgotten name stays, once it is on a card.'] },
            5: { who: 'haru', lines: ['The names on the cards. That is all that stays here.', 'Finish your tea, then go. ...But first, call one more.'] },
            6: { who: 'narr', lines: ['Beside the altar, a teacup lies face down. Whose was it? No one can remember.', 'The white card in your hand feels a little warm.'] },
        },
        omen: {
            m147: ['The sea begins to swell.', 'A whale rises, the village lights on its back.'],
            m148: ['The clock tower bell starts to ring on its own.'],
            m149: ['Beyond the blizzard,', 'a great stag of ice stands waiting.'],
            m150: ['Deep beneath the castle, armor made of cards scrapes in the dark.'],
            m151: ['A small child made of starlight', 'is watching you.'],
        },
        omenDefault: ['...The card begins to glow white on its own.'],
        titleOf: {
            m147: 'Lord of the Strait',
            m149: 'Lord of the Pass',
            m151: 'The First to Speak on the Island',
        },
        types: { fire: 'FIR', water: 'WTR', grass: 'GRS', thunder: 'THN', dark: 'DRK', ice: 'ICE', poison: 'PSN', earth: 'ERT', sky: 'WND', spirit: 'SPR' },
        /** 英語の図鑑の文は無いので出さない。持っているサイトは id → 文 の表をここに渡す */
        dex: {},
    },
};

type Bag = Record<string, unknown>;
const isBag = (v: unknown): v is Bag => !!v && typeof v === 'object' && !Array.isArray(v);
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
/** dst を src の形に、その場で書きかえる(中の表も同じ入れ物のまま。import した先がそのまま新しい言葉を読む) */
function fill(dst: Bag, src: Bag) {
    for (const k of Object.keys(dst)) if (!(k in src)) delete dst[k];
    for (const [k, v] of Object.entries(src)) {
        const d = dst[k];
        if (isBag(v) && isBag(d)) fill(d, v);
        else dst[k] = v && typeof v === 'object' ? copy(v) : v;
    }
}

/** 日本語の元の表(英語にしたあと戻すとき用) */
export const WORDS_JA: typeof WORDS = copy(WORDS);

/** 言葉を入れかえる。画面を出す前に1回呼ぶ(WORDS・W2・SHRINES・KEEPER・OMEN・TITLE_OF がそろって替わる) */
export function setGachaWords(w: typeof WORDS) { fill(WORDS as unknown as Bag, w as unknown as Bag); }
