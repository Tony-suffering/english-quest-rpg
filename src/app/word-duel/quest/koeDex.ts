/**
 * 第2部「声の国」の図鑑。王城のあと、遊べる場面ができた子から1体ずつ足す(絵は public/duel/koe に12体ある)。
 * 祭壇・カード対戦・検査は 151体の図鑑(monster-dex-lite.json)を数えているので、そちらには混ぜない。
 */
export const KOE_LAND = 1000;
export const NAKANUGA = 'm152', RAIGOKU = 'm153', OTONUKI = 'm154', CHIKUONJI = 'm155', GARANDON = 'm156', HINOKAGE = 'm157', KOORINOSUKE = 'm158';
/** 続きの話(KoeTale)で 仲間になる5体。話を読み終えると 戦わずに ついてくる */
export const KIKITSUNE = 'm159', OREBAMI = 'm160', HOTOGIRI = 'm161', HANAMORIGAN = 'm162', GOUON = 'm163';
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
    { id: KIKITSUNE, no: 159, name: 'キキツネ', type: 'spirit', land: KOE_LAND, line: 159, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: OREBAMI, no: 160, name: 'オレバミ', type: 'ice', land: KOE_LAND, line: 160, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: HOTOGIRI, no: 161, name: 'ホトギリ', type: 'fire', land: KOE_LAND, line: 161, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: HANAMORIGAN, no: 162, name: 'ハナモリガン', type: 'spirit', land: KOE_LAND, line: 162, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
    { id: GOUON, no: 163, name: 'ゴウオン', type: 'thunder', land: KOE_LAND, line: 163, stage: 1, stages: 1, rarity: 'legend', art: null as string | null },
];
export const KOE_CHARM: Record<string, { trait: string; quirk: string; dex: string }> = {
    [NAKANUGA]: { trait: '黙って守る', quirk: '眠るとき、胸の奥で だれかの寝言が聞こえる', dex: '島じゅうの声をのみこんだ狼。盗んだと言われても、一度も言い返さなかった。' },
    [RAIGOKU]: { trait: '光が先', quirk: '吠える前に、かならず まわりを見る', dex: '声がでかすぎると、千年つながれていた雷の虎。ほんとうは、船に嵐を知らせていた。' },
    [OTONUKI]: { trait: '振り返る', quirk: '名前を呼ばれると、うれしくて 輪をかいて飛ぶ', dex: '音より速く飛ぶ空のエイ。速すぎて、名前を呼ぶ声も 届いたことがなかった。' },
    [CHIKUONJI]: { trait: '捨てられない', quirk: 'トワキの寝言を、百八枚 集めている', dex: '捨てられた声を拾って、棚にしまうふくろう。どろぼうと呼ばれても、1枚も売らなかった。' },
    [GARANDON]: { trait: 'ひとりだけ守る', quirk: 'たたくと、かならず 同じ数だけ たたき返す', dex: '海の底を、何十年も歩いて帰ってきた鎧。中は からっぽなのに、抱いた子を 一度も落とさなかった。' },
    [KOORINOSUKE]: { trait: '一歩も引かない', quirk: '放送が「静かです」と言うまで、寝ない', dex: '凍った声を足にのせ、四十年 立っていた北の海の大将軍。名乗りが長いので、最後まで聞いた者はいない。' },
    [KIKITSUNE]: { trait: 'いちばん小さい音を聞く', quirk: 'なくし物の話をすると、しっぽの鈴が ひとつ鳴る', dex: '目は見えないが、島でいちばん 耳のいい狐。四十年、たのまれごとを 待っていた。' },
    [OREBAMI]: { trait: '泣いている者は通す', quirk: '負けた夜は、剣を 枕にして寝る', dex: '折れた剣をくわえた 橋の門番。負けた数だけ 刃がのびる。勝った夜は、のびない。' },
    [HOTOGIRI]: { trait: '抜くのは一度だけ', quirk: '聞き返されると、少し うれしそうにする', dex: '戸の前で 音を切る剣士。同じ声は 二度 切れない。四十年、聞き返す者は いなかった。' },
    [HANAMORIGAN]: { trait: '大きい腕で囲う', quirk: '小さいほうの腕で、毎朝 花に水をやる', dex: '泣いて流れ着いた人を 背中にのせて守った山。四十年 にぎっていた手を、朝日のために ひらいた。' },
    [GOUON]: { trait: '順番を待つ', quirk: '放送のあいだ、マイクの下で 丸くなっている', dex: '聞いてもらえなかった声が 何万も集まった王。聞いてもらってからは、手のひらに のるほど 小さい。' },
    [HINOKAGE]: { trait: 'かならず返事する', quirk: '「おい」と呼ぶと、コハクより先に来る', dex: '相棒の足もとで、百回の呼び声を ぜんぶ聞いていた影。いるよ、と百回 返事をしていた。' },
};
