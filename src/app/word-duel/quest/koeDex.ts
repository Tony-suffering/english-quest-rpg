/**
 * 第2部「声の国」の図鑑。王城のあと、遊べる場面ができた子から1体ずつ足す(絵は public/duel/koe に12体ある)。
 * 祭壇・カード対戦・検査は 151体の図鑑(monster-dex-lite.json)を数えているので、そちらには混ぜない。
 */
export const KOE_LAND = 1000;
export const NAKANUGA = 'm152', RAIGOKU = 'm153', OTONUKI = 'm154', CHIKUONJI = 'm155', GARANDON = 'm156', HINOKAGE = 'm157', KOORINOSUKE = 'm158';
/** 話の順。前の子を仲間にすると、次の話が始まる */
export const KOE_STORY = [
    { act: 'open', id: NAKANUGA, seen: 'koe_night', qc: 'koe' },
    { act: 'rai', id: RAIGOKU, seen: 'rai_night', qc: 'rai' },
    { act: 'oto', id: OTONUKI, seen: 'oto_dawn', qc: 'oto' },
    { act: 'chiku', id: CHIKUONJI, seen: 'chiku_night', qc: 'chiku' },
    { act: 'garan', id: GARANDON, seen: 'garan_night', qc: 'garan' },
    { act: 'hino', id: HINOKAGE, seen: 'hino_dusk', qc: 'hino' },   // ここから第3部「声の王」
    { act: 'kori', id: KOORINOSUKE, seen: 'kori_sea', qc: 'kori' },
] as const;
export type KoeAct = typeof KOE_STORY[number]['act'];
export const koeNext = (party: string[] = []) => KOE_STORY.find(s => !party.includes(s.id));
export const KOE_DEX = [
    { id: NAKANUGA, no: 152, name: 'ナカヌガ', type: 'dark', land: KOE_LAND, line: 152, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: RAIGOKU, no: 153, name: 'ライゴク', type: 'thunder', land: KOE_LAND, line: 153, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: OTONUKI, no: 154, name: 'オトヌキ', type: 'sky', land: KOE_LAND, line: 154, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: CHIKUONJI, no: 155, name: 'チクオンジ', type: 'spirit', land: KOE_LAND, line: 155, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: GARANDON, no: 156, name: 'ガランドン', type: 'spirit', land: KOE_LAND, line: 156, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: HINOKAGE, no: 157, name: 'ヒノカゲ', type: 'fire', land: KOE_LAND, line: 157, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: KOORINOSUKE, no: 158, name: 'コオリノスケ', type: 'ice', land: KOE_LAND, line: 158, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
];
export const KOE_CHARM: Record<string, { trait: string; quirk: string; dex: string }> = {
    [NAKANUGA]: { trait: '黙って守る', quirk: '眠るとき、胸の奥で だれかの寝言が聞こえる', dex: '島じゅうの声をのみこんだ狼。盗んだと言われても、一度も言い返さなかった。' },
    [RAIGOKU]: { trait: '光が先', quirk: '吠える前に、かならず まわりを見る', dex: '声がでかすぎると、千年つながれていた雷の虎。ほんとうは、船に嵐を知らせていた。' },
    [OTONUKI]: { trait: '振り返る', quirk: '名前を呼ばれると、うれしくて 輪をかいて飛ぶ', dex: '音より速く飛ぶ空のエイ。速すぎて、名前を呼ぶ声も 届いたことがなかった。' },
    [CHIKUONJI]: { trait: '捨てられない', quirk: 'トワキの寝言を、百八枚 集めている', dex: '捨てられた声を拾って、棚にしまうふくろう。どろぼうと呼ばれても、1枚も売らなかった。' },
    [GARANDON]: { trait: 'ひとりだけ守る', quirk: 'たたくと、かならず 同じ数だけ たたき返す', dex: '海の底を、何十年も歩いて帰ってきた鎧。中は からっぽなのに、抱いた子を 一度も落とさなかった。' },
    [KOORINOSUKE]: { trait: '一歩も引かない', quirk: '放送が「静かです」と言うまで、寝ない', dex: '凍った声を足にのせ、四十年 立っていた北の海の大将軍。名乗りが長いので、最後まで聞いた者はいない。' },
    [HINOKAGE]: { trait: 'かならず返事する', quirk: '「おい」と呼ぶと、コハクより先に来る', dex: '相棒の足もとで、百回の呼び声を ぜんぶ聞いていた影。いるよ、と百回 返事をしていた。' },
};
