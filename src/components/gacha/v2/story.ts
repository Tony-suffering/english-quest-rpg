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
import { WORDS } from '../words';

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
/** 土地の名・祭壇の名・1行は WORDS.story.shrines から、読むたびに引く(setGachaWords で替わる) */
const shrine = (land: Land, bg: string, dais: number, tint: [number, number, number]): Shrine => ({
    land,
    get place() { return WORDS.story.shrines[land].place; },
    get name() { return WORDS.story.shrines[land].name; },
    get line() { return WORDS.story.shrines[land].line; },
    bg, dais, tint,
});
export const SHRINES: Record<Land, Shrine> = {
    500: shrine(500, '/gacha/v2/bg-500.webp', .775, [.62, .86, .66]),
    600: shrine(600, '/gacha/v2/bg-600.webp', .715, [.55, .78, 1]),
    700: shrine(700, '/gacha/v2/bg-700.webp', .78, [1, .82, .5]),
    800: shrine(800, '/gacha/v2/bg-800.webp', .78, [.7, .92, 1]),
    900: shrine(900, '/gacha/v2/bg-900.webp', .83, [.84, .7, 1]),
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
export const KEEPER: Record<Chapter, { who: 'haru' | 'narr'; lines: string[] }> = WORDS.story.keeper;

/** 伝説と幻の子が現れる前(暗転)に出す地の文。物語のその場面から写した(m150 だけは物語に場面が無いので、図鑑の文から) */
export const OMEN: Record<string, string[]> = WORDS.story.omen;
/** 現れたあとに添える一言(物語の台詞) */
export const TITLE_OF: Record<string, string> = WORDS.story.titleOf;

type CharmRow = { trait: string; quirk: string; dex: string };
/** 図鑑の文 */
export const flavor = (id: string): string => (WORDS.story.dex ? WORDS.story.dex[id] : (CHARM as Record<string, CharmRow>)[id]?.dex) || '';
export const TYPES = (LITE as { types: Record<string, { ja: string; color: string }> }).types;
/** 属性の石に書く字 */
export const typeLabel = (type: string): string => WORDS.story.types[type] || TYPES[type]?.ja || '';
export const landName = (land?: number) => (land && land in SHRINES ? SHRINES[land as Land].place : '');

/** 画面の言葉(WORDS.v2 と同じ入れ物。setGachaWords で替わる)。題と台詞は scripts/gacha-ja-review.mjs で別のモデルに通す */
export const W2 = WORDS.v2;
