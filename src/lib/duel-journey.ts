/**
 * 旅(/word-duel/quest)と町(/english/duel)をひとつの話にするための、共通の小さな部品。
 * 本人(2026-12-07)「これを融合させないと。ポケモンベースで物語は進めて、でもカード図鑑とかモンスター図鑑とか、仕組みはいい。
 *   いまの糸の方の物語は意味不明。うまく融合させたい。そうすれば導入から一直線」
 *   - 旅の記録(duel:quest:v1)がある人には、町を「言の葉島の ことのは町」として見せる。呼び名と案内だけを替え、仕組みは本編のまま
 *   - 元の町(糸の物語)は消さない。duel:classic:v1 を立てると、いつでも元の町に戻る
 * Quest.tsx は DuelGame.tsx を読みこんでいるので、DuelGame から Quest は読みこめない。両方が使う物はここに置く。
 */

export const J_KEY = 'duel:quest:v1';
export const J_CLASSIC = 'duel:classic:v1';
export const J_TOWN_SEEN = 'duel:quest:town:v1';
export const J_BANDS = [500, 600, 700, 800, 900];
export const J_LANDS = ['はじまりの森', '港町', '時計塔', '雪の峠', '王城'];
export const J_BADGE = ['森', '港', '塔', '峠', '城'];
export const J_TOWN = 'ことのは町';
/** 道場で向かい合う人。旅で会った順に増える(ジムに勝つと、そのリーダーが道場に来る) */
export const J_PEOPLE: { key: string; name: string; art: string; band?: number }[] = [
    { key: 'kai', name: 'トワキ', art: '/study-monster/rival.webp' },
    { key: 'haru', name: 'ホサク', art: '/quest/haru.webp' },
    { key: 'g500', name: 'セノエ', art: '/quest/g500.webp', band: 500 },
    { key: 'g600', name: 'ゴウザク', art: '/quest/g600.webp', band: 600 },
    { key: 'g700', name: 'リセネ', art: '/quest/g700.webp', band: 700 },
    { key: 'g800', name: 'ユキマサ', art: '/quest/g800.webp', band: 800 },
    { key: 'g900', name: 'ヴァレナ', art: '/quest/g900.webp', band: 900 },
];

export type Journey = {
    /** いまいる土地の番号(0〜4)と名前 */
    li: number; land: string;
    badges: number[];
    party: number;
    lead: string | null;
    /** 先頭の相棒の絵(旅の側が町へ出るときに書く) */
    leadArt?: string;
    /** 町の建物がどこまで開いているか。0 = 森のジムの前、1 = 森のバッジ、2 = 港、3 = 塔、4 = 峠、5 = 城 */
    tier: number;
};

/** 旅の記録を読む。無い人・元の町を選んだ人は null */
export function readJourney(): Journey | null {
    try {
        if (localStorage.getItem(J_CLASSIC)) return null;
        const s = JSON.parse(localStorage.getItem(J_KEY) || 'null') as { start?: number; land?: number; badges?: number[]; party?: string[] } | null;
        if (!s || typeof s.start !== 'number') return null;
        const badges = (s.badges || []).filter(b => J_BANDS.includes(b));
        const li = Math.max(0, J_BANDS.indexOf(s.land || s.start));
        const top = badges.reduce((m, b) => Math.max(m, J_BANDS.indexOf(b) + 1), 0);
        let leadArt: string | undefined;
        try { leadArt = (JSON.parse(localStorage.getItem('duel:quest:lead:v1') || 'null') as { art?: string } | null)?.art; } catch { /* 絵が無くても町は開く */ }
        return { li, land: J_LANDS[li], badges, party: (s.party || []).length, lead: s.party?.[0] || null, leadArt, tier: Math.max(top, Math.max(0, J_BANDS.indexOf(s.start))) };
    } catch { return null; }
}
/** 旅の記録そのものがあるか(元の町を選んでいても true) */
export function hasJourney(): boolean {
    try { const s = JSON.parse(localStorage.getItem(J_KEY) || 'null'); return !!s && typeof s.start === 'number'; } catch { return false; }
}

let ON = false;
/** 町の言葉を、島の言葉で出すか。DuelGame が旅の記録を見て切りかえる */
export function setJourneyWords(on: boolean) { ON = on; }
export function journeyWords() { return ON; }

/** 町の言い回しを、島の言い回しに。旅の人にだけ効く。順番に意味がある(長い言い回しが先) */
const SWAP: [RegExp, string][] = [
    [/依頼を1つ果たす\(1勝\)/g, '道場で1勝する'],
    [/依頼を果たした/g, '道場で勝った'],
    [/きょうの依頼/g, 'きょうの稽古'],
    [/最初の依頼へ/g, '最初の一戦へ'],
    [/最後の依頼/g, '最後の一戦'],
    [/依頼を受けると、言葉が入る/g, '道場で戦うと、言葉が入る'],
    [/依頼を受けて、言葉を増やそう/g, '道場で戦って、言葉を増やそう'],
    [/依頼を受ける/g, '道場で戦う'],
    [/依頼所/g, '道場'],
    [/依頼へ/g, '道場へ'],
    [/次の依頼/g, '次の一戦'],
    [/依頼 (\d+)件目/g, '道場 $1戦目'],
    [/依頼/g, '稽古'],
    [/糸が1本通る/g, '言の葉が1枚ふえる'],
    [/全部に糸が通れば/g, '全部が言の葉になれば'],
    [/この地区/g, 'この土地'],
    [/ほつれ直し/g, 'おさらい'],
    [/ほつれている言葉/g, 'おさらいする言葉'],
    [/糸/g, '言の葉'],
];
export function jw(s: string): string {
    if (!ON) return s;
    let o = s;
    for (const [a, b] of SWAP) o = o.replace(a, b);
    return o;
}
