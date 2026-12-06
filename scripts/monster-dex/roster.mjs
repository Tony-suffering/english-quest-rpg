// WORD DUEL の旅のモンスター 151体(初代の数へのオマージュ。中身は全部オリジナル)。
// 名前は下書き(別のAIに通して直す)。brief は絵の注文書(英語)。
// 系統 = 進化の並び。土地 = 点数帯(500 はじまりの森 / 600 港町 / 700 時計塔 / 800 雪の峠 / 900 王城)。
// 既存の絵(/study-monster/<key>.webp)を使う系統は art: 'study' と old: [...] を持つ。redo: true は似すぎを避けて描き直す。
//
// 著作権の線: 種の発想(鳥・亀・鼠など)ではなく、見た目の組み合わせで既存の作品に寄らないこと。
// 避ける型(このファイルに入れない): 黄色い電気ねずみ / 甲羅に砲台の亀 / 背中に球根の生き物 / 尾に炎のとかげ→竜 /
// 炎・氷・雷の伝説の鳥3羽組 / 人型の念力猫 / 桃色の小さな猫の幻 / 鯉→竜 / 進化先が枝分かれする小獣 / 寝てばかりの巨体 /
// 姿を写す不定形 / 首長竜の渡し舟 / 九尾の狐 / 鎌の蟷螂 / 角が挟みの甲虫 / 骨をかぶる子 / 卵の房 / 球体の爆弾 / 磁石の球。

export const TYPES = {
    fire: { ja: '炎', color: '#EF4444', cls: 'dragon' },
    water: { ja: '水', color: '#3B82F6', cls: 'legion' },
    grass: { ja: '草', color: '#22C55E', cls: 'bastion' },
    thunder: { ja: '雷', color: '#EAB308', cls: 'storm' },
    dark: { ja: '闇', color: '#8B5CF6', cls: 'shadow' },
    ice: { ja: '氷', color: '#67E8F9', cls: 'frost' },
    poison: { ja: '毒', color: '#C026D3', cls: 'venom' },
    earth: { ja: '地', color: '#A16207', cls: 'aegis' },
    sky: { ja: '風', color: '#38BDF8', cls: 'laststand' },
    spirit: { ja: '霊', color: '#818CF8', cls: 'omen' },
};

// [type, land, [[name, brief], ...], opts]
export const LINES = [
    // ── 相棒3系統 + 最初の野生2系統(絵は既存) ──
    ['fire', 500, [['ヒダネ', 'existing'], ['ホムラ', 'existing'], ['グレン', 'existing']], { art: 'study', old: 'fire', partner: true }],
    ['water', 500, [
        ['シズク', 'a small round baby axolotl-like water creature with feathery coral-pink gill fronds, glossy teal body, a single droplet-shaped crest and tiny webbed paws'],
        ['ナミカゼ', 'existing'], ['ワダツミ', 'existing']], { art: 'study', old: 'water', partner: true, redo: [1] }],
    ['grass', 500, [['フタバ', 'existing'], ['ワカバジカ', 'existing'], ['タイジュ', 'existing']], { art: 'study', old: 'grass', partner: true }],
    ['thunder', 500, [
        ['ピリ', 'a small round fluffy tanuki-raccoon-dog cub creature with a cloud-grey coat, a lightning-shaped white blaze on its forehead, a thick ringed tail that crackles with tiny blue sparks'],
        ['ライハ', 'a lean agile raccoon-dog creature with storm-blue fur, a long ringed tail charged with blue lightning, small cloud puffs around its paws'],
        ['ゴウライ', 'a large powerful raccoon-dog beast standing on a thundercloud, mane of dark storm cloud, huge ringed tail crackling with blue lightning, drum-like markings on its belly']],
        { art: 'study', old: 'thunder', redo: [1, 2, 3] }],
    ['dark', 500, [['ヨツユ', 'existing'], ['タソガレ', 'existing'], ['ゲッショク', 'existing']], { art: 'study', old: 'dark' }],

    // ── 3段の系統 ──
    ['sky', 500, [
        ['ワタボウ', 'a tiny round dandelion-puff creature with two leaf-shaped wings, a little seed-shaped beak and big dark eyes, drifting on the breeze'],
        ['カザフク', 'a fluffy kite-shaped bird creature whose wings are wide sheets of white seed-down, with a long ribbon-like tail'],
        ['ソラワタリ', 'a large majestic gliding creature with vast translucent seed-down wings trailing glittering fluff, a long neck and calm golden eyes']]],
    ['grass', 500, [
        ['コナラ', 'a small round squirrel creature wearing an acorn cap as a helmet, with an oversized leaf-shaped tail'],
        ['カシワリス', 'a nimble flying-squirrel creature with leaf membranes between its limbs and an acorn-cup chest plate'],
        ['カシノオサ', 'a huge ancient squirrel guardian whose tail is a full leafy oak canopy, with bark armor and an acorn crown']]],
    ['poison', 500, [
        ['ホコリタケ', 'a small round hedgehog creature whose spines are tiny spotted mushrooms puffing purple spores'],
        ['マダラハリ', 'a bigger hedgehog creature with tall violet-and-cream mushroom spines and glowing spore sacs on its sides'],
        ['ベニカサ', 'a large armored hedgehog with one giant crimson mushroom cap like a parasol over its back and glowing toxic spots']]],
    ['water', 600, [
        ['カラコ', 'a tiny hermit crab creature living in a white porcelain teacup, one big claw and curious eyes'],
        ['カネヤド', 'a hermit crab creature living in an old brass ship bell covered in barnacles, two sturdy claws'],
        ['トウダイガニ', 'a giant hermit crab carrying a small white stone lighthouse with a glowing lamp on its back, heavy claws']]],
    ['thunder', 600, [
        ['ホタリ', 'a small firefly creature with a round glowing yellow abdomen and stubby round wings'],
        ['アンドン', 'a beetle-like insect whose body is a paper-lantern shell glowing with electric light, crackling antennae'],
        ['ライトウ', 'a large storm-lantern insect with dark metal wing cases and a core of crackling lightning inside its lantern body']]],
    ['earth', 600, [
        ['コイワ', 'a small piglet creature whose body is made of rounded beach pebbles, with a pink snout'],
        ['イワシシ', 'a sturdy wild boar creature with rock plates on its back, stone tusks and moss on its shoulders'],
        ['ヤマノシシ', 'a massive boar whose back is a craggy mountain ridge with tiny pine trees, with huge stone tusks']]],
    ['spirit', 700, [
        ['リン', 'a small glowing blue wisp living inside a tiny bronze handbell, only its round eyes peek out'],
        ['スズネ', 'a floating cluster of three bronze bells linked by ribbons of ghostly blue light, with a gentle face on the middle bell'],
        ['オオガネ', 'a huge floating temple bell creature with an ethereal blue flame inside and long drifting ribbon arms']]],
    ['poison', 700, [
        ['ヤモリン', 'a small gecko creature whose skin looks like colorful stained glass panes'],
        ['イロトカゲ', 'a slender chameleon-like creature with a stained-glass frill and a curled tail dripping violet venom'],
        ['バジリカ', 'a large majestic basilisk lizard with a crest shaped like a cathedral rose window and stained-glass scales glowing with venom']]],
    ['ice', 800, [
        ['ユキウサ', 'a small round snow hare creature whose long ears are tipped with icicles'],
        ['シモウサギ', 'a lithe hare creature with frost-crystal fur along its back and long icy ears'],
        ['オーロラビ', 'a large elegant hare whose very long ears and tail trail aurora-colored ribbons of light']]],
    ['earth', 800, [
        ['コヤギ', 'a small fluffy mountain kid goat with tiny stone horn nubs'],
        ['イワヤギ', 'a sure-footed goat with thick curled granite horns and a heavy wool mane'],
        ['ミネノヌシ', 'a giant ancient mountain goat with spiral horns of crystal-veined rock and a snowy mane']]],
    ['dark', 900, [
        ['ホウ', 'a small round owlet creature with a black-violet coat and huge moon-yellow eyes'],
        ['ヨミフクロ', 'a sleek dark owl with crescent-moon feather tufts and starry patterns on its wings'],
        ['ヤミノオサ', 'a massive regal night owl with a cloak of star-speckled feathers and a crescent crown']]],
    ['fire', 900, [
        ['フイゴ', 'a small grub creature shaped like a little iron bellows with an ember glowing in its back'],
        ['カジムシ', 'a beetle creature with hammer-shaped forelegs and an orange-hot glowing shell like a forge'],
        ['カエンカブト', 'a huge armored beetle with a single anvil-shaped horn and a molten furnace core visible through cracks in its shell']]],

    // ── 2段の系統 ──
    ['grass', 500, [['コケマイ', 'a small snail creature with a tiny moss garden growing on its shell'], ['コケヤカタ', 'a large snail creature carrying a little moss-roofed cottage as its shell']]],
    ['grass', 500, [['エダムシ', 'a stick insect creature that looks like a twig with leaf feet'], ['エダノカミ', 'a towering stick insect creature like a living sapling covered in blossoms']]],
    ['water', 500, [['イモリ', 'a small orange newt creature with a leaf-shaped tail'], ['ミズイモリ', 'a larger newt creature with flowing gill fronds and lily pads on its back']]],
    ['sky', 500, [['ミミカゼ', 'a small rabbit-like creature with long feathery ears it spreads like wings'], ['カゼミミ', 'a large creature gliding on huge wing-like feathered ears, with a streamer tail']]],
    ['earth', 500, [['ムジナ', 'a small badger creature with big digging claws and a striped face'], ['オオムジナ', 'a large badger creature with stone gauntlet claws and a striped back like rock strata']]],
    ['poison', 500, [['ガマコ', 'a small toad creature with a spotted mushroom-patterned back'], ['オオガマ', 'a big toad creature with a back covered in glowing violet toadstools']]],
    ['water', 600, [['トビウオ', 'a flying fish creature with wide fin wings'], ['カゼトビ', 'a large flying fish creature with sail-like fins that glides over waves']]],
    ['water', 600, [['ウミウシ', 'a colorful sea slug creature with frilly gills'], ['ハナウミウシ', 'a large sea slug creature with flower-like frills in many colors']]],
    ['thunder', 600, [['ナマズン', 'a small round catfish creature with sparking whiskers'], ['ライナマズ', 'a huge catfish creature with lightning whiskers and storm-cloud fins']]],
    ['earth', 600, [['フジツボ', 'a small cluster of barnacles with tiny legs and peeking eyes'], ['イカリツボ', 'a large creature encrusted with barnacles holding an old iron anchor']]],
    ['sky', 600, [['ペリコ', 'a small pelican chick creature with a big pouch beak'], ['オオペリカ', 'a large pelican creature whose pouch beak carries parcels, wearing a sailor-blue neck ruff of feathers']]],
    ['dark', 600, [['アライ', 'a small raccoon creature with webbed paws and a wave-striped tail'], ['ヨルアライ', 'a large sly raccoon creature with a night-blue coat and a mask of shadow']]],
    ['spirit', 700, [['カゲエ', 'a small flat creature made of layered black paper-cut silhouettes shaped like a round-eared kitten, glowing white eyes, ribbon-like paper edges, no hat, no clothing'], ['カゲボウシ', 'a tall slender floating creature made of layered paper-cut shadow silhouettes like a folding paper lantern, two glowing white eyes, long ribbon arms of paper, no hat, no clothing, no robe']]],
    ['poison', 700, [['ハグモ', 'a small spider creature with a gear-shaped body'], ['トケイグモ', 'a large spider creature whose legs are long clock hands and whose body is a clock face']]],
    ['thunder', 700, [['ゼンマイ', 'a small tin wind-up bird with a winding key on its back'], ['ゼンマイワシ', 'a large clockwork eagle with brass feathers and a sparking winding key']]],
    ['dark', 700, [['カギガラス', 'a crow creature with a key-shaped tail'], ['クラガラス', 'a large raven creature with feathers like old iron keys and a keyring crest']]],
    ['spirit', 700, [['ソラクラゲ', 'a small jellyfish creature floating in the air with a soft lantern glow'], ['ヨゾラクラゲ', 'a large sky jellyfish creature with starry trailing tendrils']]],
    ['earth', 700, [['ガーゴ', 'a small stone gargoyle pup with stubby wings'], ['ガルゴン', 'a large winged stone gargoyle hound']]],
    ['ice', 800, [['オコジョ', 'a small white ermine creature with a frost-tipped tail'], ['ユキオコジョ', 'a long elegant ermine creature with crystal fur along its spine']]],
    ['ice', 800, [['シモガ', 'a small frost moth creature with feathery antennae'], ['ヒョウガ', 'a large ice moth creature with crystal wings']]],
    ['earth', 800, [['ヤクン', 'a small yak calf creature with a shaggy coat'], ['オオヤク', 'a giant yak creature with a snowy mane and boulder horns']]],
    ['sky', 800, [['ツルリ', 'a small crane chick creature'], ['ユキヅル', 'an elegant crane creature with ice-blue wings and a snowflake crest']]],
    ['ice', 800, [['キララ', 'a small lizard creature whose back is lined with quartz crystals'], ['ショウセキ', 'a large lizard creature encrusted with huge glowing crystal clusters']]],
    ['dark', 800, [['コロウ', 'a small snow wolf pup with a dark mask'], ['ユキオオカミ', 'a large wolf creature with a night-black back and a snow-white mane']]],
    ['fire', 900, [['ヒツジビ', 'a small lamb creature with ember-glowing wool'], ['ホノオヒツジ', 'a large ram creature with burning curled horns and smoldering wool']]],
    ['dark', 900, [['ヤミネコ', 'a lynx kitten creature with shadow ear tufts'], ['カゲヒョウ', 'a panther creature with a ruff of shadow mist']]],
    ['sky', 900, [['カゲロウ', 'a small mayfly creature with long delicate wings'], ['ツルギトンボ', 'a knight-like dragonfly creature with a lance-shaped tail and armored head']]],
    ['thunder', 900, [['カマイタチ', 'a small storm weasel creature with sickle-shaped wind fur on its tail'], ['オオカマイタチ', 'a large storm weasel creature riding a whirlwind with crackling tail blades']]],
    ['spirit', 900, [['コマ', 'a small chess-knight horse spirit carved of pale wood with glowing eyes'], ['キシノコマ', 'a large armored chess-knight horse spirit with a ghostly mane']]],
    ['water', 900, [['シラトリ', 'a small swan cygnet creature with water-drop feathers'], ['オオシラトリ', 'a great swan creature with a crown of fountain water']]],
];

// 1段だけの子
export const SINGLES = [
    ['grass', 500, 'ツユクサ', 'a small blue flower creature with dew-drop eyes'],
    ['sky', 500, 'ハチドリ', 'a hummingbird creature with petal wings'],
    ['earth', 500, 'ビーバ', 'a beaver creature with log-plated armor and a paddle tail'],
    ['poison', 500, 'ヤドクガエル', 'a small poison-dart tree frog creature with bright warning patterns'],
    ['water', 500, 'カワセミ', 'a kingfisher creature with a dagger beak and river-blue feathers'],
    ['thunder', 500, 'セミ', 'a cicada creature whose wings buzz with static electricity'],
    ['dark', 500, 'ウロ', 'a tiny imp creature living in a tree hollow, only glowing eyes and twig horns'],
    ['water', 600, 'イッカク', 'a narwhal creature with a spiral horn'],
    ['water', 600, 'チョウチン', 'an anglerfish creature with a harbor lamp lure'],
    ['thunder', 600, 'ウニ', 'a sea urchin creature with spark-tipped spines'],
    ['earth', 600, 'モヤイ', 'a stout creature like a mooring post with rope coiled around it'],
    ['sky', 600, 'ウミツバメ', 'a storm petrel creature skimming waves'],
    ['fire', 600, 'ハナビ', 'a firework flower creature that bursts in colorful sparks'],
    ['poison', 600, 'ミノカサゴ', 'a lionfish creature with venomous fan fins'],
    ['spirit', 700, 'カガミ', 'a ghost living inside an ornate hand mirror'],
    ['spirit', 700, 'ラッパ', 'a snail creature with a phonograph-horn shell'],
    ['poison', 700, 'スナドケイ', 'a scorpion creature with an hourglass body'],
    ['thunder', 700, 'ヒライシン', 'a lizard creature with a lightning-rod spine'],
    ['dark', 700, 'フリコ', 'a bat creature hanging like a pendulum'],
    ['earth', 700, 'レンガ', 'a small golem pup made of red bricks'],
    ['fire', 700, 'トウユガ', 'a lamp-oil moth creature with flickering flame wings'],
    ['ice', 800, 'ユキグマ', 'a polar bear cub creature with snowflake fur'],
    ['ice', 800, 'ツララ', 'a bat creature with icicle wings'],
    ['earth', 800, 'ライチョウ', 'a rock ptarmigan creature with stone-patterned plumage'],
    ['sky', 800, 'イヌワシ', 'a golden eagle creature with mountain wind swirling around its wings'],
    ['dark', 800, 'クズリ', 'a black-ice wolverine creature'],
    ['ice', 800, 'ジャコウ', 'a musk ox creature with frost horns'],
    ['poison', 800, 'トリカブト', 'a deer creature with monkshood flowers for antlers'],
    ['fire', 900, 'クジャク', 'a fire peacock creature with a fan of flame-eyed feathers'],
    ['earth', 900, 'ジョウヘキ', 'a castle-rook golem creature'],
    ['spirit', 900, 'ガクブチ', 'a ghost living in a gilded portrait frame'],
    ['thunder', 900, 'グリフォ', 'a storm griffin creature'],
    ['water', 900, 'シンジュ', 'a pearl oyster knight creature'],
    ['sky', 900, 'カザミドリ', 'a weathervane rooster creature that spins in the wind'],
    ['fire', 600, 'カマド', 'a stout creature shaped like a clay cooking hearth with a cheerful fire in its belly'],
];

// 伝説4体 + 幻1体
export const LEGENDS = [
    ['water', 600, 'ウミノオサ', 'a colossal ancient whale with a coral reef and the lights of a tiny fishing village on its back, legendary guardian of the strait', 'legend'],
    ['spirit', 700, 'トキノハネ', 'a gigantic ethereal moth whose wings are covered in glowing clock-face patterns, legendary guardian of the clock tower', 'legend'],
    ['ice', 800, 'ヒョウカク', 'a glacier stag of living ice with antlers that shimmer like the aurora, legendary guardian of the snowy pass', 'legend'],
    ['dark', 900, 'フダノオロチ', 'a vast armored serpent whose scales are thousands of stolen playing-card plates, created by the villains, menacing', 'legend'],
    ['spirit', 0, 'コトダマ', 'a tiny floating seal-like creature made of soft starlight with a glowing card-shaped mark on its forehead, rarely seen', 'myth'],
];
