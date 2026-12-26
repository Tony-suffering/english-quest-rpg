/**
 * 151体それぞれの個性。2026-12-11 本人「ポケモンごとの個性とか技の名前(英語版も)、根元的に考えて」。
 * それまでは 技も動きも属性ごとに1つで、同じ属性ならどの子も同じだった。
 * 1体ごとに: 英語の名前 / その子だけの技(日本語・英語) / 技の型(FxMoves の振り付け) / 飛ばす物の形 / 気性(待っている間の動き)。
 * 英語の名前は音の写しではなく、その子の姿から付け直した。
 */
import type { Shape } from './FxGL';

/** 気性: b はずむ / c おだやか / p 堂々 / s ひそやか / h どっしり / f ふわふわ / j せわしない / x 荒々しい */
export type Temper = 'b' | 'c' | 'p' | 's' | 'h' | 'f' | 'j' | 'x';
export type Kit = { en: string; sig: string; sigEn: string; form: string; shape: Shape; temper: Temper };
type Row = [en: string, sig: string, sigEn: string, form: string, shape: Shape, temper: Temper];

const K: Record<string, Row> = {
    // はじまりの森 ── 相棒
    k001: ['Kohaku', '種火はじき', 'Kindle Pop', 'ember', 'ember', 'b'], k002: ['Kohaku', '猛り火', 'Raging Flame', 'fireBreath', 'ember', 'x'], k003: ['Kohaku', '紅蓮轟砲', 'Crimson Roar', 'meteor', 'ember', 'p'],   // ライバルの相棒コハク(前の獅子の絵)
    m001: ['Kindlet', '種火はじき', 'Kindle Pop', 'ember', 'ember', 'b'],
    m002: ['Flarion', '猛り火', 'Raging Flame', 'fireBreath', 'ember', 'x'],
    m003: ['Scarlava', '紅蓮轟砲', 'Crimson Roar', 'meteor', 'ember', 'p'],
    m004: ['Dewlim', 'しずく鉄砲', 'Droplet Shot', 'bubble', 'drop', 'b'],
    m005: ['Surflim', '風呼びの波', 'Galecrest', 'jet', 'drop', 'c'],
    m006: ['Maregrand', '大海原の束ね', 'Ocean Bind', 'tidal', 'drop', 'p'],
    m007: ['Sproutle', '芽吹きの一打', 'Sprout Snap', 'seedBarrage', 'leaf', 'b'],
    m008: ['Fawnleaf', '若葉の角', 'Leafhorn Rush', 'hornCharge', 'leaf', 'c'],
    m009: ['Arbortaiga', '大樹のうねり', 'Elderwood Surge', 'rootSpike', 'leaf', 'h'],
    // はじまりの森
    m010: ['Zaptan', '火花しっぽ', 'Spark Tail', 'spark', 'star', 'j'],
    m011: ['Voltanuki', '稲妻尾', 'Bolt Tail', 'chain', 'star', 'b'],
    m012: ['Drumgora', '雷鼓', 'Thunder Drum', 'thunderDrum', 'star', 'h'],
    m013: ['Dewshade', '夜露の爪', 'Dew Claw', 'shadowClaw', 'feather', 's'],
    m014: ['Duskreep', '黄昏しのび', 'Dusk Sneak', 'shadowSneak', 'feather', 's'],
    m015: ['Mooneater', '月喰らい', 'Moon Devour', 'moonBite', 'feather', 'x'],
    m016: ['Fluffling', 'わた毛とばし', 'Fluff Toss', 'fluffBomb', 'petal', 'f'],
    m017: ['Kitepuff', '凧風', 'Kite Gust', 'gust', 'petal', 'f'],
    m018: ['Cottonsoar', '綿毛の大空', 'Cotton Sky', 'tornado', 'petal', 'p'],
    m019: ['Acornip', 'どんぐり連射', 'Acorn Volley', 'seedBarrage', 'leaf', 'j'],
    m020: ['Oakglide', '滑空の葉刃', 'Gliding Leafblade', 'dive', 'leaf', 'b'],
    m021: ['Grandoak', '樫の長槌', 'Elder Oak Hammer', 'slamDown', 'leaf', 'h'],
    m022: ['Shroomquill', '茸針', 'Shroom Needle', 'needleVolley', 'needle', 'j'],
    m023: ['Mottlequill', 'まだら胞子', 'Mottle Spore', 'sporeCloud', 'bubble', 's'],
    m024: ['Crimsocap', '真紅の毒傘', 'Scarlet Parasol', 'miasma', 'bubble', 'h'],
    // 港町
    m025: ['Cuplim', '茶碗しぶき', 'Teacup Splash', 'bubble', 'drop', 'c'],
    m026: ['Bellshell', '鐘うち', 'Brass Toll', 'bellToll', 'note', 'c'],
    m027: ['Pharoshell', '灯台の光', 'Lighthouse Beam', 'solar', 'drop', 'h'],
    m028: ['Glowmite', '黄灯り', 'Yellow Glimmer', 'lantern', 'star', 'f'],
    m029: ['Lampod', '行灯ショック', 'Lamp Shock', 'chain', 'star', 'c'],
    m030: ['Lanternvolt', '雷灯籠', 'Storm Lantern', 'railgun', 'star', 'h'],
    m031: ['Pebblet', '石ころがり', 'Pebble Roll', 'rollout', 'rock', 'b'],
    m032: ['Bouldoar', '石牙突き', 'Stone Tusk', 'hornCharge', 'rock', 'x'],
    m033: ['Ridgeboar', '岩稜崩し', 'Ridge Breaker', 'quake', 'rock', 'h'],
    // 時計塔
    m034: ['Chimelet', '小鈴の音', 'Tiny Chime', 'soundWave', 'note', 'f'],
    m035: ['Trichime', '三連鈴', 'Triple Chime', 'wisp', 'note', 'f'],
    m036: ['Grandgong', '大鐘轟', 'Great Toll', 'bellToll', 'note', 'h'],
    m037: ['Glasko', '色硝子のかけら', 'Glass Sliver', 'needleVolley', 'shard', 'j'],
    m038: ['Vitrail', '毒尾の一閃', 'Venom Tail Flash', 'tailWhip', 'shard', 's'],
    m039: ['Rosedome', '薔薇窓の光', 'Rose Window', 'prism', 'shard', 'p'],
    // 雪の峠
    m040: ['Snowbun', '氷柱耳', 'Icicle Ears', 'icicleRain', 'shard', 'b'],
    m041: ['Frostbun', '霜柱', 'Frost Pillar', 'crystalBloom', 'shard', 'b'],
    m042: ['Aurorabbit', '極光の跳躍', 'Aurora Leap', 'aurora', 'snow', 'p'],
    m043: ['Hornkid', '石角づき', 'Stone Butt', 'hornCharge', 'rock', 'b'],
    m044: ['Granihorn', '花崗岩の巻き角', 'Granite Coil', 'rollout', 'rock', 'x'],
    m045: ['Peakhorn', '晶脈の峰', 'Crystal Vein Peak', 'stoneSpike', 'shard', 'p'],
    // 王城
    m046: ['Moonchick', '月の瞳', 'Moon Gaze', 'lantern', 'star', 'c'],
    m047: ['Lunowl', '夜空の翼', 'Night Sky Wing', 'nightWing', 'feather', 's'],
    m048: ['Starmantle', '月蝕', 'Lunar Eclipse', 'eclipse', 'star', 'p'],
    m049: ['Bellowbug', 'ふいご火', 'Bellows Puff', 'fireBreath', 'ember', 'j'],
    m050: ['Forgeback', '鎚うち', 'Hammer Strike', 'forge', 'ember', 'h'],
    m051: ['Anvilord', '溶鉱炉', 'Blast Furnace', 'flamePillar', 'ember', 'h'],
    // はじまりの森 ── 2段
    m052: ['Mossnail', '苔玉', 'Moss Ball', 'rollout', 'leaf', 'c'],
    m053: ['Mosslodge', '苔屋根おとし', 'Mossroof Drop', 'slamDown', 'leaf', 'h'],
    m054: ['Twigleg', '小枝うち', 'Twig Snap', 'vineWhip', 'leaf', 'j'],
    m055: ['Blossomtwig', '花吹雪', 'Blossom Storm', 'petalDance', 'petal', 'c'],
    m056: ['Leafnewt', '葉の尾うち', 'Leaf Tail Slap', 'tailWhip', 'drop', 'b'],
    m057: ['Lotusmander', '蓮の渦', 'Lotus Whirl', 'whirlpool', 'petal', 'c'],
    m058: ['Earwing', '耳はばたき', 'Ear Flap', 'gust', 'feather', 'f'],
    m059: ['Earsoar', '渡りの急降下', 'Migrant Dive', 'dive', 'feather', 'p'],
    m060: ['Stripedig', '掘り爪', 'Dig Claw', 'clawSwipe', 'rock', 'j'],
    m061: ['Stratabadger', '地層砕き', 'Strata Crush', 'quake', 'rock', 'x'],
    m062: ['Toadcap', '茸の粉', 'Shroom Dust', 'sporeCloud', 'bubble', 'c'],
    m063: ['Violetoad', '紫灯の毒', 'Violet Lamp Venom', 'venomSpit', 'drop', 'h'],
    // 港町 ── 2段
    m064: ['Wavehop', '波間とび', 'Wave Skip', 'pounce', 'drop', 'b'],
    m065: ['Sailfin', '帆走斬り', 'Sail Slash', 'airCross', 'drop', 'p'],
    m066: ['Seafrill', 'ひだの舞', 'Frill Dance', 'petalDance', 'petal', 'f'],
    m067: ['Frillusia', '海の花束', 'Sea Bouquet', 'firework', 'petal', 'p'],
    m068: ['Whiskark', '火花ひげ', 'Spark Whisker', 'spark', 'star', 'c'],
    m069: ['Whiskvolt', '高圧ひげ', 'High Voltage Whisker', 'chain', 'star', 'h'],
    m070: ['Potleg', '壺あたり', 'Pot Bump', 'dash', 'rock', 'j'],
    m071: ['Anchorpot', '錨おとし', 'Anchor Drop', 'slamDown', 'rock', 'h'],
    m072: ['Pelipouch', '羽とばし', 'Feather Toss', 'featherDarts', 'feather', 'b'],
    m073: ['Peliboat', '荷おとし', 'Cargo Drop', 'wallSlam', 'card', 'h'],
    m074: ['Ripplotter', '波縞の尾', 'Ripple Tail', 'tailWhip', 'drop', 'b'],
    m075: ['Maskotter', '影の仮面', 'Shadow Mask', 'shadowSneak', 'feather', 's'],
    // 時計塔 ── 2段
    m076: ['Cutshade', '切り絵', 'Paper Cut', 'airCross', 'card', 's'],
    m077: ['Lanternshade', '影灯り', 'Shade Lantern', 'lantern', 'star', 's'],
    m078: ['Cogspider', '歯車噛み', 'Gear Bite', 'clockwork', 'gear', 'j'],
    m079: ['Tickspider', '秒針刺し', 'Second Hand Sting', 'needleVolley', 'needle', 'j'],
    m080: ['Keychirp', 'ねじ巻き突き', 'Wind-up Peck', 'dash', 'gear', 'j'],
    m081: ['Brasseagle', '火花の鍵', 'Spark Key', 'railgun', 'gear', 'p'],
    m082: ['Keycrow', '鍵尾の一閃', 'Key Tail Flash', 'nightWing', 'feather', 's'],
    m083: ['Vaultcrow', '鉄鍵の雨', 'Iron Key Rain', 'rainLance', 'needle', 'p'],
    m084: ['Glowjelly', '海月灯', 'Jelly Lamp', 'wisp', 'bubble', 'f'],
    m085: ['Starjelly', '星つなぎ', 'Star Chain', 'starfall', 'star', 'f'],
    m086: ['Gargpup', '石の甘噛み', 'Stone Nip', 'clawSwipe', 'rock', 'b'],
    m087: ['Gargvane', '石翼の急襲', 'Stonewing Raid', 'dive', 'rock', 'p'],
    // 雪の峠 ── 2段
    m088: ['Frostail', '霜の尾', 'Frost Tail', 'tailWhip', 'shard', 'b'],
    m089: ['Rimelynx', '氷晶の爪', 'Ice Crystal Claw', 'clawSwipe', 'shard', 's'],
    m090: ['Frostmoth', '霜の鱗粉', 'Frost Dust', 'sporeCloud', 'snow', 'f'],
    m091: ['Glaciamoth', '氷翅の嵐', 'Icewing Storm', 'blizzard', 'snow', 'f'],
    m092: ['Yakfluff', 'もこもこ体当たり', 'Fluffy Tackle', 'dash', 'rock', 'c'],
    m093: ['Cragyak', '岩角の突進', 'Crag Horn Charge', 'hornCharge', 'rock', 'h'],
    m094: ['Cranelet', 'すらり突き', 'Slender Peck', 'featherDarts', 'feather', 'c'],
    m095: ['Snowcrane', '雪華の舞', 'Snowflower Dance', 'tornado', 'snow', 'p'],
    m096: ['Quartzling', '石英のきらめき', 'Quartz Glint', 'mirror', 'shard', 'c'],
    m097: ['Geodrake', '晶洞開き', 'Geode Burst', 'crystalBloom', 'shard', 'h'],
    m098: ['Snowpup', '雪の牙', 'Snow Fang', 'clawSwipe', 'snow', 'b'],
    m099: ['Nightfang', '夜黒の遠吠え', 'Black Howl', 'soundWave', 'feather', 'x'],
    // 王城 ── 2段
    m100: ['Emberlamb', '熾火の綿毛', 'Ember Fleece', 'ember', 'ember', 'c'],
    m101: ['Blazeram', '炎角の突進', 'Flame Horn Charge', 'hornCharge', 'ember', 'x'],
    m102: ['Nightear', '夜影ひっかき', 'Night Scratch', 'shadowClaw', 'feather', 's'],
    m103: ['Nightveil', '夜霧の狩り', 'Mist Hunt', 'shadowSneak', 'feather', 's'],
    m104: ['Hazefly', 'かげろう', 'Heat Haze', 'gust', 'feather', 'j'],
    m105: ['Lancefly', '槍尾突き', 'Lance Tail', 'dive', 'needle', 'x'],
    m106: ['Sicklegust', '鎌風', 'Sickle Wind', 'airCross', 'star', 'j'],
    m107: ['Stormsickle', '雷の尾刃', 'Thunder Tailblade', 'boltDrop', 'star', 'x'],
    m108: ['Knightfoal', '霊火の駒', 'Spirit Gambit', 'wisp', 'star', 'c'],
    m109: ['Wraithknight', '霊気の突撃', 'Phantom Charge', 'phantomRush', 'star', 'p'],
    m110: ['Dewcygnet', '雫の羽', 'Dew Feather', 'featherDarts', 'drop', 'c'],
    m111: ['Fountswan', '噴水の冠', 'Fountain Crown', 'geyser', 'drop', 'p'],
    // 1段だけの子
    m112: ['Dewbloom', '朝露の瞳', 'Morning Dew Gaze', 'bubble', 'petal', 'c'],
    m113: ['Petalwing', '花びら羽ばたき', 'Petal Flutter', 'petalDance', 'petal', 'f'],
    m114: ['Timbertail', '櫂の尾うち', 'Paddle Slap', 'tailWhip', 'rock', 'h'],
    m115: ['Warnhue', '警告色', 'Warning Colors', 'prism', 'drop', 'j'],
    m116: ['Kingdart', '短剣くちばし', 'Dagger Beak', 'dive', 'drop', 'x'],
    m117: ['Buzzcada', 'じり鳴き', 'Static Buzz', 'soundWave', 'star', 'j'],
    m118: ['Hollowstag', '樹洞の目', 'Hollow Eyes', 'lantern', 'leaf', 's'],
    m119: ['Narvalis', '螺旋角', 'Spiral Horn', 'hornCharge', 'drop', 'p'],
    m120: ['Harborlure', '港の灯', 'Harbor Light', 'lantern', 'bubble', 'f'],
    m121: ['Sparkurchin', '棘火花', 'Spine Spark', 'needleVolley', 'needle', 'c'],
    m122: ['Moorgon', 'もやい縄', 'Mooring Lash', 'vineWhip', 'rock', 'h'],
    m123: ['Wavewing', '波すれすれ', 'Wave Skimmer', 'dive', 'feather', 'x'],
    m124: ['Bloomspark', '色火', 'Color Fire', 'firework', 'petal', 'b'],
    m125: ['Fanlion', '毒扇', 'Venom Fan', 'gust', 'needle', 'p'],
    m126: ['Glasswraith', 'うつし返し', 'Mirror Return', 'mirror', 'shard', 'f'],
    m127: ['Hornphone', '蓄音の調べ', 'Gramophone Tune', 'soundWave', 'note', 'c'],
    m128: ['Hourscorp', '砂時計の針', 'Hourglass Sting', 'clockwork', 'gear', 's'],
    m129: ['Voltspine', '避雷針', 'Lightning Rod', 'boltDrop', 'needle', 'c'],
    m130: ['Pendubat', '振り子斬り', 'Pendulum Slash', 'airCross', 'feather', 'f'],
    m131: ['Brickpup', '煉瓦積み', 'Brick Stack', 'wallSlam', 'card', 'b'],
    m132: ['Lampmoth', '灯油の火', 'Lamp Oil Flame', 'wisp', 'ember', 'f'],
    m133: ['Flakecub', '雪華の掌', 'Snowflake Paw', 'clawSwipe', 'snow', 'b'],
    m134: ['Iciclebat', '氷柱おとし', 'Icicle Drop', 'icicleRain', 'shard', 'f'],
    m135: ['Rockgrouse', '岩つぶて', 'Rock Scatter', 'rockThrow', 'rock', 'c'],
    m136: ['Goldgale', '山風', 'Mountain Gale', 'tornado', 'feather', 'p'],
    m137: ['Blackverine', '黒氷の爪', 'Black Ice Claw', 'shadowClaw', 'shard', 'x'],
    m138: ['Muskrime', '霜角', 'Rime Horn', 'hornCharge', 'shard', 'h'],
    m139: ['Banestag', '附子の花', 'Aconite Bloom', 'miasma', 'petal', 'p'],
    m140: ['Embertail', '火の目', 'Fire Eyes', 'firework', 'feather', 'p'],
    m141: ['Rookwall', '城壁', 'Rampart', 'wallSlam', 'card', 'h'],
    m142: ['Framewraith', '肖像の檻', 'Portrait Cage', 'portrait', 'card', 's'],
    m143: ['Grifvolt', '雷雲駆け', 'Stormcloud Run', 'pounce', 'feather', 'x'],
    m144: ['Shellgallant', '真珠の盾突き', 'Pearl Bash', 'hornCharge', 'bubble', 'p'],
    m145: ['Vanecock', '風見まわし', 'Weathervane Spin', 'airCross', 'feather', 'j'],
    m146: ['Kilnjoy', '竈の火', 'Hearth Fire', 'flamePillar', 'ember', 'b'],
    // 伝説
    m147: ['Nadaquon', '灘の大うねり', 'Abyssal Swell', 'tidal', 'drop', 'h'],
    m148: ['Chronowing', '刻止め', 'Time Stop', 'timeStop', 'gear', 'f'],
    m149: ['Glaciorn', '氷河の極光', 'Glacier Aurora', 'aurora', 'snow', 'p'],
    m150: ['Sealserpent', '奪い札の嵐', 'Stolen Card Storm', 'cardStorm', 'card', 'x'],
    m151: ['Starfluff', '星明かり', 'Starlight', 'starfall', 'star', 'f'],
    // 第2部 声の国(koeDex.ts)
    m152: ['Hushfang', '日食の遠吠え', 'Eclipse Howl', 'soundWave', 'star', 'p'],
    m153: ['Stormgaol', '千年遅れの雷', 'Late Thunder', 'boltDrop', 'star', 'x'],
    m154: ['Machanta', '音置き去り', 'Leave Sound Behind', 'dash', 'feather', 'f'],
    m155: ['Gramowl', '最後の溝', 'The Last Groove', 'soundWave', 'feather', 'c'],
    m156: ['Hollowguard', '三千六つめの戸', 'The Last Door', 'wallSlam', 'petal', 'p'],
    m158: ['Tuxedread', '四十年ぶりの一歩', 'First Step in Forty', 'aurora', 'snow', 'p'],
    m157: ['Duskmane', '百回ぶんの返事', 'A Hundred Replies', 'soundWave', 'star', 'p'],
};

export const kitOf = (id?: string): Kit | null => { const r = id ? K[id] : undefined; return r ? { en: r[0], sig: r[1], sigEn: r[2], form: r[3], shape: r[4], temper: r[5] } : null; };

/** 属性ごとの技と、戦いの中の言葉の英語。日本語の名前を鍵にして引く */
const EN: Record<string, string> = {
    火花: 'Spark', 業火: 'Inferno', 紅炎: 'Prominence', 乱れ火: 'Wildfire Flurry', 焦がす: 'Scorch', 紅蓮の一節: 'Crimson Verse',
    水しぶき: 'Splash', 激流: 'Torrent', 大渦: 'Maelstrom', 連波: 'Wave Chain', うるおい: 'Soothe', 大うねり: 'Great Swell',
    葉の刃: 'Leaf Blade', 大樹の鞭: 'Elder Whip', 千年樹: 'Millennium Tree', 葉の嵐: 'Leaf Storm', 吸いとる: 'Drain', 森の合唱: 'Forest Chorus',
    いなずま: 'Lightning', 雷鳴: 'Thunderclap', 天雷: 'Skybolt', 連雷: 'Bolt Chain', しびれ: 'Numb', 落雷: 'Thunderfall',
    氷つぶて: 'Ice Shard', 氷柱: 'Icicle', 絶対零度: 'Absolute Zero', 氷の雨: 'Hail', 凍てつく息: 'Frozen Breath', 吹雪: 'Blizzard',
    石つぶて: 'Pebble Shot', 岩くずし: 'Rock Break', 大地震: 'Great Quake', 岩なだれ: 'Rockslide', 身を固める: 'Brace', 地割れ: 'Fissure',
    風切り: 'Wind Cut', 突風: 'Gale', 天空裂: 'Sky Rend', 乱気流: 'Turbulence', 追い風: 'Tailwind', 竜巻: 'Tornado',
    毒のとげ: 'Venom Barb', 毒しぶき: 'Venom Spray', 腐蝕: 'Corrosion', 毒針の雨: 'Needle Rain', 毒霧: 'Toxic Mist', 猛毒の牙: 'Deadly Fang',
    闇つぶて: 'Shadow Shot', 黒い爪: 'Black Claw', 深淵: 'Abyss', 影の乱舞: 'Shadow Dance', おどかす: 'Spook', 奈落: 'Perdition',
    光の粒: 'Light Mote', 光の矢: 'Light Arrow', 天光: 'Heavenlight', 光の連弾: 'Light Volley', 祈り: 'Prayer', 言霊: 'Word Soul',
    ぶつかる: 'Tackle',
    炎: 'Fire', 水: 'Water', 草: 'Grass', 雷: 'Thunder', 闇: 'Dark', 氷: 'Ice', 毒: 'Poison', 地: 'Earth', 風: 'Wind', 霊: 'Spirit',
};
for (const r of Object.values(K)) EN[r[1]] = r[2];

/** 戦いの言葉。'en' にすると、名前・技・掛け声がすべて英語になる(本人の個人用のカードの戦い) */
let lang: 'ja' | 'en' = 'ja';
export const setDuelLang = (l: 'ja' | 'en') => { lang = l; };
export const duelLang = () => lang;
export const isEn = () => lang === 'en';
/** 日本語と英語の2つを渡して、今の言葉のほうを返す */
export const tx = (ja: string, en: string) => (lang === 'en' ? en : ja);
/** 技・属性の名前 */
export const mvName = (ja: string) => (lang === 'en' ? EN[ja] || ja : ja);
/** モンスターの名前 */
export const monName = (id: string | undefined, ja: string) => (lang === 'en' ? (id && K[id]?.[0]) || ja : ja);
/** その子だけの技の名前(育ちの段 0〜2) */
export const sigName = (id: string | undefined, grown = 0): string | null => {
    const r = id ? K[id] : undefined; if (!r) return null;
    if (lang === 'en') return grown >= 2 ? `True ${r[2]}` : grown === 1 ? `${r[2]} +` : r[2];
    return grown >= 2 ? `真・${r[1]}` : grown === 1 ? `${r[1]}・改` : r[1];
};
export const KIT_IDS = Object.keys(K);

/** 戦いの画面に出る言葉の英語。そのまま引けるもの */
const UI: Record<string, string> = {
    会心の一撃: 'Critical hit!', 効果ばつぐん: "It's super effective!", 効きはいまひとつ: "It's not very effective...",
    '次に出す子を えらべ': 'Choose who goes next', 'だれと交代する？(1手使う)': 'Switch to who? (uses your turn)',
    '本気: 日本語を見て英語を選ぶ。当てれば威力 x1.5': 'All-Out: read the Japanese, pick the English. Land it for x1.5 power',
    逃げる: 'Run', '負けになる。やめるなら、もう一度': 'This counts as a loss. Tap again to quit', やめる: 'Quit', 野生: 'Wild', 相手: 'the rival',
    必殺が来る: 'ULTIMATE INCOMING', 次の手: 'NEXT MOVE', こちらに効く: 'Strong against you', こちらは平気: 'Weak against you',
    '勝った ・ 白い札で、言葉を刻む': 'You won · carve a word on a blank card', 'その場を はなれた': 'Got away safely', '隊が 全員たおれた': 'Your whole team fainted',
    '本気 ON x1.5': 'ALL-OUT ON x1.5', '本気 x1.5': 'All-Out x1.5', 無: 'None', 変化: 'Status', 効果抜群: 'Super effective', いまひとつ: 'Not very effective',
    '覚醒 ・ 5連続正解': 'Awakened · 5 in a row', 交代する: 'Switch', 攻: 'ATK ', 防: ' DEF ', 速: ' SPD ', ' ・ 先手': ' · moves first', たおれた: 'Fainted', 出ている: 'In battle', もどる: 'Back',
    '3秒': '3 sec', 正解: 'Correct', 時間切れ: 'Time up', ちがう: 'Wrong', わかった: 'Got it', 勝利: 'VICTORY', 撤退: 'RETREAT', 惜しい: 'SO CLOSE', 敗北: 'DEFEAT',
    'あと一撃だった ・ 相手の体力 残り': 'One hit away · foe HP left ', '威力 x': 'Power x', 'ことば +1': 'word +1', '会心 ・ 確変 3回': 'Critical · fever x3', 気: 'Ki', '気: 当てるたびに1つ。3つで必殺技': 'Ki: +1 per correct answer. 3 for the ultimate', とどめ: 'FINISH',
    やけど: 'Burn', しびれ: 'Para', 凍り: 'Frozen', 守り: 'Guard', '力↑': 'Power↑', 弱り: 'Weak',
    '3択 ・ 当て続けると技が育つ': '3 choices · grows as your streak grows', '3秒で3問 ・ 当てた数だけ殴る': '3 questions in 3 sec · one hit per answer',
    '気を3つ使う ・ 日本語から英語': 'Costs 3 Ki · Japanese to English', '別の属性 ・ 苦手な相手を返す': 'Off-type · answers your bad matchups',
    やけどで毎ターン削る: 'Burns the foe every turn', 体力を4割回復: 'Heals 40% of HP', 与えた傷の半分回復: 'Heals half the damage dealt', 相手がときどき動けない: "Foe sometimes can't move",
    相手の次の番を飛ばす: "Skips the foe's next turn", '3ターン 受ける傷を半減': 'Halves damage taken for 3 turns', '3ターン 技の威力が1.5倍': 'x1.5 power for 3 turns',
    毒で毎ターン削る: 'Poisons the foe every turn', 相手の技を弱める: "Weakens the foe's moves", '力が上がり、少し回復': 'Raises power, heals a little',
};
/** 名前や数が入る言葉。上から順に当てる */
const RULES: [RegExp, string][] = [
    [/^(.+)は どうする？$/, 'What will $1 do?'],
    [/^野生の (.+)が あらわれた$/, 'A wild $1 appeared!'],
    [/^相手が 勝負をしかけてきた$/, 'A rival wants to battle!'],
    [/^(.+)が 勝負をしかけてきた$/, '$1 wants to battle!'],
    [/^(.+)は (.+)を くり出した$/, '$1 sent out $2!'],
    [/^\s*(.+)を くり出した$/, '$1 was sent out!'],
    [/^いけっ (.+)$/, 'Go, $1!'],
    [/^(.+)を戻して、(.+)を出した$/, 'Come back, $1! Go, $2!'],
    [/^(.+)は 倒れた$/, '$1 fainted!'],
    [/^気が足りない\((\d+) \/ (\d+)\) ・ 当てるたびに 1つ溜まる$/, 'Not enough Ki ($1 / $2) · each correct answer adds 1'],
    [/^(.+)は やけどを負った$/, '$1 was burned!'],
    [/^(.+)に 毒がまわった$/, '$1 was poisoned!'],
    [/^(.+)の 体力が回復した$/, '$1 recovered HP!'],
    [/^(.+)は 体力を吸いとった$/, '$1 drained HP!'],
    [/^(.+)は しびれた ・ 持ち時間が半分$/, '$1 is paralyzed · answer time halved'],
    [/^(.+)は しびれた$/, '$1 is paralyzed!'],
    [/^(.+)は 凍りかけて すぐ溶けた$/, '$1 almost froze, but thawed out'],
    [/^(.+)は 凍りついた$/, '$1 was frozen solid!'],
    [/^(.+)は 凍えた ・ 持ち時間が半分$/, '$1 is chilled · answer time halved'],
    [/^(.+)は 守りを固めた$/, '$1 braced itself!'],
    [/^(.+)は 追い風に乗った$/, '$1 caught a tailwind!'],
    [/^(.+)に 力がみなぎった$/, '$1 is brimming with power!'],
    [/^(.+)は おびえた$/, '$1 flinched!'],
    [/^(.+)は 凍りついて動けない$/, "$1 is frozen and can't move"],
    [/^(.+)は しびれて動けない$/, "$1 is paralyzed and can't move"],
    [/^(.+)は やけどで 体力が減った$/, '$1 was hurt by its burn'],
    [/^(.+)は 毒で 体力が減った$/, '$1 was hurt by poison'],
    [/^(.+)は 必殺技の構えに入った$/, '$1 is winding up its ultimate!'],
    [/^(.+)の (.+) ・ (\d) \/ 3 ・ 3秒$/, "$1's $2 · $3 / 3 · 3 sec"],
    [/^(.+)の (.+)は 1発も当たらなかった$/, "$1's $2 missed every hit"],
    [/^(.+)の (.+) ・ 全部当てた ・ 追い打ち$/, "$1's $2 · all 3 landed · bonus strike"],
    [/^(.+)の (.+) ・ (\d)発$/, "$1's $2 · $3 hits"],
    [/^(.+)の (.+) ・ 正解で発動$/, "$1's $2 · answer to unleash"],
    [/^(.+)の (.+)は かすっただけ$/, "$1's $2 only grazed"],
    [/^(.+)の (.+)は 失敗した$/, "$1's $2 failed"],
    [/^(.+)の (.+)$/, '$1 used $2!'],
    [/^(.+)に 勝った$/, 'You beat $1!'],
    [/^気 (\d+)\/(\d+)$/, 'Ki $1/$2'],
    [/^育った ・ あと(\d+)連続で覚醒$/, 'Grown · $1 more in a row to awaken'],
    [/^あと(\d+)連続で 上の技に育つ$/, '$1 more in a row to grow'],
    [/^刻んだ言葉 ・ (.+) ・ 気1$/, 'Carved word · $1 · 1 Ki'],
    [/^会心 (-\d+)$/, 'CRIT $1'],
    [/^かすり (-\d+)$/, 'Graze $1'],
];
/** 戦いの画面の言葉を、今の言葉(日本語 / 英語)にする。英語の表が無いものはそのまま返す */
export const en = (s: string): string => {
    if (lang !== 'en' || !s) return s;
    const hit = UI[s] ?? EN[s];
    if (hit) return hit;
    for (const [re, to] of RULES) if (re.test(s)) return s.replace(re, to).replace(/ ?・ ?/g, ' · ');
    return s;
};
