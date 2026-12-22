/**
 * 第2部「声の国」の図鑑。王城のあと、遊べる場面ができた子から1体ずつ足す(絵は public/duel/koe に12体ある)。
 * 祭壇・カード対戦・検査は 151体の図鑑(monster-dex-lite.json)を数えているので、そちらには混ぜない。
 */
export const KOE_LAND = 1000;
export const NAKANUGA = 'm152', RAIGOKU = 'm153', OTONUKI = 'm154';
/** 話の順。前の子を仲間にすると、次の話が始まる */
export const KOE_STORY = [
    { act: 'open', id: NAKANUGA, seen: 'koe_night', qc: 'koe' },
    { act: 'rai', id: RAIGOKU, seen: 'rai_night', qc: 'rai' },
    { act: 'oto', id: OTONUKI, seen: 'oto_dawn', qc: 'oto' },
] as const;
export type KoeAct = typeof KOE_STORY[number]['act'];
export const koeNext = (party: string[] = []) => KOE_STORY.find(s => !party.includes(s.id));
export const KOE_DEX = [
    { id: NAKANUGA, no: 152, name: 'ナカヌガ', type: 'dark', land: KOE_LAND, line: 152, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: RAIGOKU, no: 153, name: 'ライゴク', type: 'thunder', land: KOE_LAND, line: 153, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: OTONUKI, no: 154, name: 'オトヌキ', type: 'sky', land: KOE_LAND, line: 154, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
];
export const KOE_CHARM: Record<string, { trait: string; quirk: string; dex: string }> = {
    [NAKANUGA]: { trait: '黙って守る', quirk: '眠るとき、胸の奥で だれかの寝言が聞こえる', dex: '島じゅうの声をのみこんだ狼。盗んだと言われても、一度も言い返さなかった。' },
    [RAIGOKU]: { trait: '光が先', quirk: '吠える前に、かならず まわりを見る', dex: '声がでかすぎると、千年つながれていた雷の虎。ほんとうは、船に嵐を知らせていた。' },
    [OTONUKI]: { trait: '振り返る', quirk: '名前を呼ばれると、うれしくて 輪をかいて飛ぶ', dex: '音より速く飛ぶ空のエイ。速すぎて、名前を呼ぶ声も 届いたことがなかった。' },
};
