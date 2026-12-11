/**
 * 名呼びの祭壇と、旅の物語「名送り」のつなぎ目。
 *
 * 物語(src/data/quest-story.json)では、言の葉島では口にした言葉が生き物になり、白い札に名を書くとその子が残る。
 * 「札に書いた名は残る。声だけの名は、いつか消える」(ホサク)。祭壇はその続き: 旅で当てた言葉が石になり、石を置くと白い札が降り、名が書かれて、その子が現れる。
 *
 *   - 祭壇は土地ごとに1つ(旅でその土地に着くと開く)。場所は物語に出てくる所
 *   - その土地の祭壇では、その土地の子が出やすい(src/lib/gacha/table.ts の PICKUP。珍しさの出やすさは変えない)
 *   - 札守(ホサク)の一言は、旅の進み(バッジの数)で変わる。名送りの夜のあとは、ホサクはもういない
 *   - 伝説と幻の子は、物語でその子が出る場面の地の文を、暗転に出す(台詞は物語から写したもの。ここで新しく書いていない)
 *   - 札の下の文は monster-charm.json の dex(図鑑の文)
 */
import CHARM from '../../../data/monster-charm.json';
import LITE from '../../../data/monster-dex-lite.json';

export const LANDS = [500, 600, 700, 800, 900] as const;
export type Land = (typeof LANDS)[number];

export type Shrine = {
    land: Land;
    /** 土地の名(旅と同じ) */
    place: string;
    /** 祭壇の名 */
    name: string;
    /** 物語から写した1行 */
    line: string;
    bg: string;
    /** 絵の中で、石の台の上面がある高さ(0〜1) */
    dais: number;
    /** 光の色(R,G,B 0〜1) */
    tint: [number, number, number];
};
export const SHRINES: Record<Land, Shrine> = {
    500: { land: 500, place: 'はじまりの森', name: '森の奥の祠', line: '名を失う前の晩、コダマは朝までこの祠を見ていた。', bg: '/gacha/v2/bg-500.webp', dais: .775, tint: [.62, .86, .66] },
    600: { land: 600, place: '港町', name: '名送りの舟着き場', line: '去年、一艘だけ戻ってきた。誰も乗せずに、潮に逆らって。', bg: '/gacha/v2/bg-600.webp', dais: .715, tint: [.55, .78, 1] },
    700: { land: 700, place: '時計塔', name: '十三回目の鐘の間', line: '名送りが近づくと、十三回目の鐘が鳴る。', bg: '/gacha/v2/bg-700.webp', dais: .78, tint: [1, .82, .5] },
    800: { land: 800, place: '雪の峠', name: '雪峠の祠', line: '忘れられた言葉は、だれかが覚えていれば戻ってくる。', bg: '/gacha/v2/bg-800.webp', dais: .78, tint: [.7, .92, 1] },
    900: { land: 900, place: '王城', name: '言葉の塔', line: '流された名が、一枚ずつ札に書き写されている。', bg: '/gacha/v2/bg-900.webp', dais: .83, tint: [.84, .7, 1] },
};
/** 札の絵の後ろに敷く、土地の小さな絵 */
export const cardBg = (land?: number) => (land && land in SHRINES ? `/gacha/v2/card-${land}.webp` : '/gacha/v2/card-0.webp');

/** 旅の進み。0 = 旅立ち前、1〜5 = バッジの数、6 = 名送りの夜のあと */
export type Chapter = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** 旅の記録(duel:quest:v1)から、進みと、開いている祭壇を読む */
export function journey(raw: unknown): { chapter: Chapter; open: Land[]; at: Land } {
    const s = (raw || {}) as { badges?: number[]; start?: number; full?: boolean; land?: number; beat?: string[] };
    const badges = s.badges || [];
    const first = s.full ? 500 : Math.max(500, Math.min(900, s.start || 500));
    const opened = (i: number): boolean => LANDS[i] <= first || (i > 0 && opened(i - 1) && badges.includes(LANDS[i - 1]));
    const open = LANDS.filter((_, i) => opened(i));
    const done = (s.beat || []).includes('boss900');
    const chapter = (done ? 6 : Math.min(5, badges.length)) as Chapter;
    const at = (open.includes(s.land as Land) ? s.land : open[open.length - 1] || 500) as Land;
    return { chapter, open: open.length ? [...open] : [500], at };
}

/**
 * 札守の一言。祭壇に立つたびに出る。who = 'haru' はホサクの顔つき、'narr' は地の文(顔なし)
 * 名送りの夜のあと(6)は、島の誰もホサクを覚えていない(物語の結び)。祭壇には茶碗だけが残る
 */
export const KEEPER: Record<Chapter, { who: 'haru' | 'narr'; lines: string[] }> = {
    0: { who: 'haru', lines: ['おう、来たか。石を置け。札に名が浮いたら、声に出して呼んでやれ。', '札に書いた名は残る。声だけの名は、いつか消える。'] },
    1: { who: 'haru', lines: ['森を抜けたか。白い札は、呼ばれるのを待ってる。', '白い服の連中より先に、名を書いてやれ。'] },
    2: { who: 'haru', lines: ['港の舟を見たか。あれは帰りのねえ舟だ。', '流れる前に書いた名は、ここに残る。'] },
    3: { who: 'haru', lines: ['時計が止まった町でも、札の名は消えねえ。', '……十三回目の鐘が鳴っても、手を止めるな。'] },
    4: { who: 'haru', lines: ['峠を越えたか。呼びつづけたやつの声は、届く。', '忘れられた名でも、札に書きゃ残る。'] },
    5: { who: 'haru', lines: ['ここに残るのは、札の名だけだ。', '茶を飲んだら行け。……その前に、もう一枚、呼んでやれ。'] },
    6: { who: 'narr', lines: ['祭壇の脇に、茶碗がひとつ伏せてある。誰のものか、思い出せない。', '手の中の白い札が、少しあたたかい。'] },
};

/** 伝説と幻の子が現れる前(暗転)に出す地の文。物語のその場面から写した(m150 だけは物語に場面が無いので、図鑑の文から) */
export const OMEN: Record<string, string[]> = {
    m147: ['海面が盛り上がる。', '村の灯りを背にのせた鯨が浮かび上がる。'],
    m148: ['時計塔の鐘が、ひとりでに鳴り出した。'],
    m149: ['吹雪の向こうに、', '氷でできた大きな鹿が立っている。'],
    m150: ['王城の地下で、札の鎧がこすれる音がする。'],
    m151: ['星の光でできた小さな子が、', 'こちらを見ている。'],
};
/** 現れたあとに添える一言(物語の台詞) */
export const TITLE_OF: Record<string, string> = {
    m147: '海峡の主',
    m149: '峠の主',
    m151: '島で最初に言葉を話した子',
};

type CharmRow = { trait: string; quirk: string; dex: string };
/** 図鑑の文 */
export const flavor = (id: string): string => (CHARM as Record<string, CharmRow>)[id]?.dex || '';
export const TYPES = (LITE as { types: Record<string, { ja: string; color: string }> }).types;
export const landName = (land?: number) => (land && land in SHRINES ? SHRINES[land as Land].place : '');

/** 画面の言葉。題と台詞は scripts/gacha-ja-review.mjs で別のモデルに通す */
export const W2 = {
    title: '叡智の祭壇',
    rite: '名呼びの儀',
    sub: 'WORD DUEL',
    one: '1回',
    ten: '10連',
    call: '名を呼ぶ',
    tenNote: 'レア以上が1体',
    up: 'この土地の子が出やすい',
    sealed: '旅で訪れると開く',
    stoneNote: '石は、旅で言葉を当てるとたまる。お金では買えない',
    mark: '印',
    toCeiling: '選べるまで あと',
    exchange: '好きな子を呼ぶ',
    exchangeTitle: '呼ぶ子を選ぶ',
    exchangeGo: 'この子を呼ぶ',
    noStone: '石が足りない',
    isNew: 'NEW',
    dexIn: '図鑑に登録',
    starUp: '星が増えた',
    starMax: '星は最大',
    next: 'つぎへ',
    skip: 'SKIP',
    flipAll: '全部めくる',
    last: '最後の1枚',
    again: 'もう一度',
    close: '閉じる',
    dex: '図鑑',
    cancel: 'やめる',
    back: '旅へ',
    result: '呼ばれた名',
    tapCard: '札をタップで大きく見られる',
    here: 'この土地の子',
    hint: '札にさわって、かたむける',
};
