/**
 * 第2部「声の国」の図鑑。王城のあと、遊べる場面ができた子から1体ずつ足す(絵は public/duel/koe に12体ある)。
 * 祭壇・カード対戦・検査は 151体の図鑑(monster-dex-lite.json)を数えているので、そちらには混ぜない。
 */
export const KOE_LAND = 1000;
export const NAKANUGA = 'm152', RAIGOKU = 'm153';
export const KOE_DEX = [
    { id: NAKANUGA, no: 152, name: 'ナカヌガ', type: 'dark', land: KOE_LAND, line: 152, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: RAIGOKU, no: 153, name: 'ライゴク', type: 'thunder', land: KOE_LAND, line: 153, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
];
export const KOE_CHARM: Record<string, { trait: string; quirk: string; dex: string }> = {
    [NAKANUGA]: { trait: '黙って守る', quirk: '眠るとき、胸の奥で だれかの寝言が聞こえる', dex: '島じゅうの声をのみこんだ狼。盗んだと言われても、一度も言い返さなかった。' },
    [RAIGOKU]: { trait: '光が先', quirk: '吠える前に、かならず まわりを見る', dex: '声がでかすぎると、千年つながれていた雷の虎。ほんとうは、船に嵐を知らせていた。' },
};
