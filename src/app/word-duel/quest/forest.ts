// 森の遊びの台帳(2026-12-13 本人「モンハンみたいに楽しく いろいろできるように」「森を完璧にするんだよ?」)。
// 集める(釣り・採掘・きのこ・野生が落とす素材) → 奥の3人に作ってもらう → 強い相手に挑む、の輪。
// ここは数字と文だけ。画面は ForestPlay.tsx、地図の上の置き場所は PaintMap.tsx の finds。
// ほかの土地に写すときは、この1枚を土地ごとに書き直す。

export const BAG_KEY = 'duel:quest:forest:v1';
export const today = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5);

export type Bag = {
    day: number;
    /** えさ。毎朝 5 まで戻る。きのこ団子で増やせる */
    bait: number;
    /** 釣りざお: 0 無し / 1 ふつう / 2 大物ざお */
    rod: number;
    /** つるはし */
    pick: number;
    /** 素材と道具の数 */
    items: Record<string, number>;
    /** 釣った魚: 数と、いちばん大きかった cm */
    fish: Record<string, { n: number; max: number }>;
    /** 3人の頼みごとが、いま何番めか */
    q: Record<string, number>;
    /** 今日もう掘った所 */
    nodes: string[];
    /** 水晶の扉を最後に開けた日 / 開けた回数 */
    door: number;
    doors: number;
    /** 今日釣った数 / 今日すませた 毎日の頼み / おたずね者を倒した日と回数 */
    caught?: number;
    daily?: { day: number; done: string[] };
    bountyDay?: number;
    bounties?: number;
    /** 月見の石碑に 最後に願った日 */
    wish?: number;
    /** 1回きりのごほうびを、もう受け取った印 */
    got: string[];
};
const EMPTY = (): Bag => ({ day: today(), bait: 5, rod: 0, pick: 0, items: {}, fish: {}, q: {}, nodes: [], door: 0, doors: 0, got: [] });
export const BAIT_MAX = 12, BAIT_DAILY = 5;
export const loadBag = (): Bag => {
    let b = EMPTY();
    try { b = { ...b, ...JSON.parse(localStorage.getItem(BAG_KEY) || '{}') }; } catch { /* 読めなければ最初から */ }
    if (b.day !== today()) b = { ...b, day: today(), bait: Math.max(b.bait, BAIT_DAILY), nodes: [], caught: 0 };
    return b;
};
export const saveBag = (b: Bag) => { try { localStorage.setItem(BAG_KEY, JSON.stringify(b)); } catch { /* 保存できなくても続く */ } };
export const has = (b: Bag, id: string) => b.items[id] || 0;
export const give = (b: Bag, add: Record<string, number>): Bag => {
    const items = { ...b.items }; let bait = b.bait;
    for (const [k, n] of Object.entries(add)) { if (k === 'bait') bait = Math.min(BAIT_MAX, bait + n); else items[k] = Math.max(0, (items[k] || 0) + n); }
    return { ...b, items, bait };
};

// ── 素材と道具 ─────────────────────────────────────────
export type Thing = { id: string; name: string; img: string; t: string };
const im = (id: string) => `/duel/forest/${id}.webp`;
export const THINGS: Record<string, Thing> = {
    kinoko: { id: 'kinoko', name: 'ひかりきのこ', img: im('m_kinoko'), t: '大樹の根もとに毎朝生える' },
    crystal: { id: 'crystal', name: '水晶のかけら', img: im('m_crystal'), t: 'つるはしで、光る岩から掘る' },
    scale: { id: 'scale', name: 'きらめくうろこ', img: im('m_scale'), t: '水や氷の子に勝つと落とす。魚からも取れる' },
    fur: { id: 'fur', name: 'やわらかい毛', img: im('m_fur'), t: '草や空の子に勝つと落とす' },
    claw: { id: 'claw', name: 'かたい爪', img: im('m_claw'), t: '地・火・雷の子に勝つと落とす' },
    mushi: { id: 'mushi', name: 'ひかり虫', img: im('m_mushi'), t: '道にいる。近づくと逃げる。息切れした所をつかまえる' },
    hana: { id: 'hana', name: 'つきみ草', img: im('m_hana'), t: '月見の花畑に毎晩咲く' },
    rope: { id: 'rope', name: 'なわばしご', img: im('rope'), t: '渓流の南、落ちた橋の先へ降りられる' },
    sachet: { id: 'sachet', name: 'かおり袋', img: im('sachet'), t: '次に奥の場所へ入ったとき、色の違う子が寄ってくる' },
    proof: { id: 'proof', name: 'ぬしの証', img: im('m_proof'), t: '色違いの子を仲間にした印' },
    bait: { id: 'bait', name: 'えさ', img: im('bait'), t: '釣り1回に1つ。毎朝 5 つまで戻る' },
    float: { id: 'float', name: 'いいウキ', img: im('rod'), t: '魚が食いついてから、引くまでの間が長くなる' },
    hook: { id: 'hook', name: 'かがやく針', img: im('m_crystal'), t: '珍しい魚が かかりやすくなる' },
    whistle: { id: 'whistle', name: '追い風の笛', img: im('charm'), t: '次の野生との勝負で、手が1つ増える(4手)' },
    lantern: { id: 'lantern', name: '水晶のランタン', img: im('m_crystal'), t: '採掘で かけらが 1つ多く取れる' },
    key: { id: 'key', name: 'さびた鍵', img: im('key'), t: '渓流で釣れた。葉の形をしている' },
    rod: { id: 'rod', name: '釣りざお', img: im('rod'), t: '水辺の ウキの印で釣れる' },
    pick: { id: 'pick', name: 'つるはし', img: im('pick'), t: '光る岩を掘れる' },
};
/** 野生に勝ったときに落とす素材(属性で決まる) */
export const dropOf = (type: string) => (type === 'water' || type === 'ice' ? 'scale' : type === 'earth' || type === 'fire' || type === 'thunder' ? 'claw' : 'fur');

// ── 釣り ───────────────────────────────────────────────
/** rare: 0 よく釣れる / 1 ときどき / 2 珍しい / 3 大物(大物ざおが要る・言葉2つ) */
export type Fish = { id: string; name: string; spot: number; rare: number; cm: [number, number]; stones: number; t: string };
export const FISH: Fish[] = [
    { id: 'f1', name: 'コケマス', spot: 501, rare: 0, cm: [18, 34], stones: 2, t: '背中に苔が生えている。渓流のどこにでもいる' },
    { id: 'f2', name: 'ハヤテウオ', spot: 501, rare: 0, cm: [9, 16], stones: 2, t: '小さくて速い。見えたときには、もういない' },
    { id: 'f3', name: 'ニジノボリ', spot: 501, rare: 2, cm: [40, 62], stones: 12, t: '滝をのぼる虹色の魚。釣り人のあこがれ' },
    { id: 'f5', name: 'ツキメダカ', spot: 502, rare: 0, cm: [3, 6], stones: 2, t: '月のような目。暗い池でだけ光る' },
    { id: 'f4', name: 'ヒカリゴイ', spot: 502, rare: 1, cm: [30, 55], stones: 5, t: '額に明かりをともして泳ぐ' },
    { id: 'f6', name: 'ヌマノヌシ', spot: 502, rare: 3, cm: [80, 120], stones: 30, t: '大樹の池の主。背中に花が咲いている' },
    { id: 'f8', name: 'スイショウエビ', spot: 503, rare: 0, cm: [6, 12], stones: 2, t: '体が水晶でできている。食べられない' },
    { id: 'f7', name: 'ホタルウナギ', spot: 503, rare: 1, cm: [45, 80], stones: 5, t: '横腹に蛍の光が並ぶ' },
    { id: 'f9', name: 'メナシドジョウ', spot: 503, rare: 2, cm: [14, 26], stones: 12, t: '目が無い。洞窟のいちばん深い所にいる' },
    { id: 'f10', name: 'ホシクズメダカ', spot: 506, rare: 0, cm: [2, 5], stones: 3, t: '体の中に 星くずが入っている' },
    { id: 'f11', name: 'ツキウオ', spot: 506, rare: 1, cm: [28, 46], stones: 6, t: '満月の形。月の出ている夜にだけ 浮いてくる' },
    { id: 'f12', name: 'ナガレボシ', spot: 506, rare: 2, cm: [50, 88], stones: 15, t: '池に落ちた流れ星が 魚になった、と言われている' },
];
export const fishImg = (id: string) => im(id);
export const RARE_NAME = ['よく釣れる', 'ときどき', '珍しい', '大物'];
/** その釣り場で、次にかかる魚。rod 2 で大物、hook で珍しい魚が増える */
export const drawFish = (spot: number, rod: number, hook: boolean, r = Math.random()): Fish => {
    const here = FISH.filter(f => f.spot === spot && (f.rare < 3 || rod >= 2));
    const w = here.map(f => [60, 26, hook ? 14 : 7, hook ? 9 : 6][f.rare]), sum = w.reduce((a, b) => a + b, 0);
    let x = r * sum; for (let i = 0; i < here.length; i++) { x -= w[i]; if (x <= 0) return here[i]; }
    return here[0];
};
export const fishCm = (f: Fish, r = Math.random()) => Math.round((f.cm[0] + (f.cm[1] - f.cm[0]) * r * r) * 10) / 10;   // 大きいのは出にくい
export const SPOT_NAME: Record<number, string> = { 501: '渓流の釣り台', 502: '大樹の池', 503: '地底の池', 506: '月の池' };
/** 食いついてから引くまでの間(ミリ秒)。短いほど難しい */
export const biteWindow = (f: Fish, float: boolean) => [900, 780, 640, 560][f.rare] + (float ? 320 : 0);

// ── 採掘 ───────────────────────────────────────────────
/** 3回打つ。当たりの帯に止めた数だけ かけらが取れる。ランタンで +1 */
export const oreGain = (hits: number, lantern: boolean) => (hits <= 0 ? 0 : hits + (lantern ? 1 : 0));

// ── 奥の3人 ────────────────────────────────────────────
export type Step = {
    /** 話しかけたときの言葉 */
    say: string;
    /** 頼みごと。無ければ話すだけで次へ */
    ask?: string;
    /** そろっているか(素材は need、ほかは check の名前を Quest.tsx が見る) */
    need?: Record<string, number>;
    check?: 'fish501' | 'f3' | 'door' | 'proof' | 'caught3' | 'doorToday';
    /** 渡すと減る素材 */
    take?: Record<string, number>;
    /** 終わったときの言葉と、もらえる物 */
    done: string;
    gift?: Record<string, number>;
    stones?: number;
    tool?: 'rod1' | 'rod2' | 'pick';
};
export type Recipe = { id: string; name: string; out: Record<string, number>; cost: Record<string, number>; once?: boolean };
export type Folk = { id: string; name: string; role: string; img: string; steps: Step[]; after: string; recipes: Recipe[] };
export const FOLK: Record<string, Folk> = {
    nagi: {
        id: 'nagi', name: 'ナギ', role: '渓流の釣り人', img: im('nagi'),
        steps: [
            { say: 'おう。見ない顔だな。この川は、言葉を知ってるやつにしか釣れん。魚がかかったら、そいつの言葉を当てて引くんだ。ざおを1本やる。', done: '釣りざおを もらった。水辺の ウキの印で釣れる', tool: 'rod1', gift: { bait: 3 } },
            { say: 'まずは この川で1匹。なんでもいい。釣れたら見せに来い。', ask: '渓流で 魚を1匹釣る', check: 'fish501', done: 'おう、釣れたか。筋がいい。これは駄賃だ。', stones: 20, gift: { bait: 3 } },
            { say: 'この滝には ニジノボリがいる。わしは 30年で 2回しか上げとらん。お前、やってみろ。', ask: 'ニジノボリを釣る(渓流・珍しい)', check: 'f3', done: '……上げたのか。なら これを持ってけ。わしの大物ざおだ。大樹の池の主も、これなら かかる。', stones: 40, tool: 'rod2' },
        ],
        after: '池の主は、背中に花が咲いとる。かかったら、言葉は2つ来るぞ。',
        recipes: [{ id: 'mushibait', name: '虫のえさ(えさ 2つ)', out: { bait: 2 }, cost: { mushi: 1 } }, { id: 'float', name: 'いいウキ', out: { float: 1 }, cost: { scale: 3, crystal: 2 }, once: true }],
    },
    tochi: {
        id: 'tochi', name: 'トチばあ', role: '大樹の薬師', img: im('tochi'),
        steps: [
            { say: 'おや。祠に人が来るのは久しぶりだね。ここの ひかりきのこは 毎朝生える。5本 摘んできておくれ。団子にしてあげるよ。', ask: 'ひかりきのこを 5本', need: { kinoko: 5 }, take: { kinoko: 5 }, done: 'ありがとう。団子は 魚のえさになるんだよ。持っておいき。', stones: 20, gift: { bait: 5 } },
            { say: 'この森には、色の違う子が 3体いる。ぬし と呼ばれてる。1体でも仲間にできたら、証を見せておくれ。', ask: 'ぬしの証を 1つ見せる', check: 'proof', done: 'ほう、本当に連れてきた。この笛を吹くと 追い風が吹く。勝負で 手が1つ増えるよ。', stones: 30, gift: { whistle: 2 } },
        ],
        after: '大樹のうろの奥は、わたしも入ったことがない。森の3人が みんな あんたを認めたら、根が開くと言われてるね。',
        recipes: [
            { id: 'dango', name: 'きのこ団子(えさ 3つ)', out: { bait: 3 }, cost: { kinoko: 2 } },
            { id: 'whistle', name: '追い風の笛', out: { whistle: 1 }, cost: { kinoko: 3, fur: 2, claw: 1 } },
            { id: 'sachet', name: 'かおり袋', out: { sachet: 1 }, cost: { hana: 3, kinoko: 2 } },
        ],
    },
    roku: {
        id: 'roku', name: 'ロク', role: '洞窟の学者', img: im('roku'),
        steps: [
            { say: 'わ、人だ! ぼくはロク。この扉を 2年 調べてる。水晶が足りないんだ。つるはしを貸すから、光ってる岩を掘ってきて。3つでいい。', done: 'つるはしを もらった。光る岩の前で掘れる', tool: 'pick' },
            { say: '水晶のかけらを 3つ。光ってる岩は 洞窟と、渓流の岩場にある。次の日には また光るよ。', ask: '水晶のかけらを 3つ', need: { crystal: 3 }, take: { crystal: 3 }, done: 'これこれ! 助かった。これでランタンが作れる。きみにも1つ。', stones: 20, gift: { lantern: 1 } },
            { say: '扉の字は 毎朝変わる。日本語の文が出て、洞窟の水晶に 英語のかけらが浮かぶ。英語の順に触れば開くはずなんだ。ぼくは英語が苦手で……。', ask: '水晶の扉を 開ける', check: 'door', done: '開いた!! 2年かかったのに! ……きみ、すごいな。これは お礼。', stones: 50 },
        ],
        after: '扉は 毎朝 閉じて、ちがう文になる。毎日 開けに来てよ。渓流の南の谷に降りたいなら、なわばしごを作るよ。毛と爪を持ってきて。',
        recipes: [{ id: 'rope', name: 'なわばしご', out: { rope: 1 }, cost: { fur: 3, claw: 2 }, once: true }, { id: 'hook', name: 'かがやく針', out: { hook: 1 }, cost: { crystal: 4, scale: 2 }, once: true }],
    },
};
/** 頼みごとを全部すませた後の、毎日の頼み(日替わり)。1人につき 1日1つ */
export const DAILY: Record<string, Step[]> = {
    nagi: [
        { say: '今日は 3匹 上げてみろ。どこの水でもいい。', ask: '今日のうちに 魚を3匹釣る', check: 'caught3', done: 'おう、腕は落ちとらんな。', stones: 15, gift: { bait: 3 } },
        { say: 'うろこが 2枚ほしい。疑似餌を作るんでな。', ask: 'きらめくうろこを 2枚', need: { scale: 2 }, take: { scale: 2 }, done: '助かる。えさを持ってけ。', stones: 10, gift: { bait: 4 } },
        { say: 'ひかり虫を 2匹 つかまえてきてくれ。あれは 夜釣りのえさになる。', ask: 'ひかり虫を 2匹', need: { mushi: 2 }, take: { mushi: 2 }, done: 'すばしっこいのに、よくつかまえたな。', stones: 15, gift: { bait: 3 } },
    ],
    tochi: [
        { say: '今日は きのこが 4本いるんだよ。煎じ薬にするのさ。', ask: 'ひかりきのこを 4本', need: { kinoko: 4 }, take: { kinoko: 4 }, done: 'ありがとうね。笛を1本 持っておいき。', stones: 10, gift: { whistle: 1 } },
        { say: '毛を2つと 爪を1つ。冬じたくの 手袋を編むんだよ。', ask: 'やわらかい毛 2つと かたい爪 1つ', need: { fur: 2, claw: 1 }, take: { fur: 2, claw: 1 }, done: 'あったかいのが編めそうだ。', stones: 20 },
        { say: '月見の花畑の つきみ草を 3本 摘んできておくれ。', ask: 'つきみ草を 3本', need: { hana: 3 }, take: { hana: 3 }, done: 'いい においだねえ。かおり袋を1つ あげよう。', stones: 10, gift: { sachet: 1 } },
    ],
    roku: [
        { say: '今日の扉、もう開けた? 文を書き写したいんだ。', ask: '今日の 水晶の扉を開ける', check: 'doorToday', done: 'ありがとう! これで 文が1つ増えた。', stones: 15 },
        { say: '水晶のかけらを 4つ。ランタンの芯を替えたい。', ask: '水晶のかけらを 4つ', need: { crystal: 4 }, take: { crystal: 4 }, done: '明るくなった! お礼だよ。', stones: 25 },
        { say: 'ひかり虫を 2匹。あの光り方を 調べたいんだ。', ask: 'ひかり虫を 2匹', need: { mushi: 2 }, take: { mushi: 2 }, done: 'すごい、ちゃんと光ってる。', stones: 15, gift: { crystal: 1 } },
    ],
};
export const dailyOf = (id: string, day = today()) => DAILY[id][(day + id.length) % DAILY[id].length];
export const dailyDone = (b: Bag, id: string) => b.daily?.day === today() && b.daily.done.includes(id);
/** 森めぐり: 1日のうちに 7種のことをやると 灯りが1つずつつく。灯りの数だけ、森でもらう石が上乗せされる。
 *  野生に負けると 最後の灯りが1つ消える(7つそろった後は消えない)。翌朝 0 から */
export const DEEDS = [
    { id: 'fish', t: '釣る', how: '魚を1匹 釣り上げる' }, { id: 'mine', t: '掘る', how: '光る岩から かけらを掘り出す' }, { id: 'bug', t: '虫', how: 'ひかり虫を つかまえる' },
    { id: 'pick', t: '摘む', how: 'きのこか つきみ草を 摘む' }, { id: 'win', t: '勝つ', how: '野生との勝負に 勝つ' }, { id: 'open', t: '開ける', how: '箱か 水晶の扉を 開ける' }, { id: 'bounty', t: 'おたずね者', how: '今日の おたずね者を 倒す' },
] as const;
export type Deed = typeof DEEDS[number]['id'];
export type Round = { day: number; lit: Deed[]; full?: boolean };
export const ROUND_FULL = 50;
const ROUND_KEY = 'duel:quest:round:v1';
export const loadRound = (): Round => { try { const r = JSON.parse(localStorage.getItem(ROUND_KEY) || 'null') as Round | null; if (r && r.day === today() && Array.isArray(r.lit)) return r; } catch { /* 無い */ } return { day: today(), lit: [] }; };
export const saveRound = (r: Round) => { try { localStorage.setItem(ROUND_KEY, JSON.stringify(r)); } catch { /* 書けなくても続く */ } };
/** 今日のおたずね者: 日替わりの手ごわい1体。倒すと石と素材 */
export const BOUNTY = { stones: 25, hp: 200, drops: 3 };   // ふつうは 100〜120。3つの席を全部当てて やっと届く
export const folkDone = (b: Bag, id: string) => (b.q[id] || 0) >= FOLK[id].steps.length;
export const allFolkDone = (b: Bag) => Object.keys(FOLK).every(id => folkDone(b, id));

// ── 水晶の扉: 毎朝ちがう文 ─────────────────────────────
/** 英語は4つのかけら。大文字と句点は付けない(順の手がかりになるので) */
export const RUNES: { ja: string; en: [string, string, string, string] }[] = [
    { ja: '光が あなたに 道を 示す', en: ['light', 'will show', 'you', 'the way'] },
    { ja: '会議は 金曜まで 延期された', en: ['the meeting', 'has been', 'put off', 'until friday'] },
    { ja: '領収書は 1年間 取っておいてください', en: ['please', 'keep', 'the receipt', 'for a year'] },
    { ja: '店は 平日 9時に 開く', en: ['the store', 'opens', 'at nine', 'on weekdays'] },
    { ja: '彼女は 営業チームの 担当だ', en: ['she', 'is in charge', 'of', 'the sales team'] },
    { ja: 'お返事を 楽しみに しています', en: ['we', 'look forward', 'to', 'your reply'] },
    { ja: '電車は 大雪のため 遅れた', en: ['the train', 'was delayed', 'due to', 'heavy snow'] },
    { ja: '値段は 来年 上がりそうだ', en: ['prices', 'are likely', 'to rise', 'next year'] },
    { ja: '彼は 扉に鍵を かけ忘れた', en: ['he', 'forgot', 'to lock', 'the door'] },
    { ja: '何でも 遠慮なく 聞いてください', en: ['feel free', 'to ask', 'me', 'any questions'] },
    { ja: '道は 工事のため 通行止めだ', en: ['the road', 'is closed', 'for', 'repairs'] },
    { ja: '返金を お願いしたいのですが', en: ['we', 'would like', 'to get', 'a refund'] },
    { ja: 'まだ 誰も 答えを 知らない', en: ['nobody', 'knows', 'the answer', 'yet'] },
    { ja: '荷物は もう 届いています', en: ['your package', 'has', 'already', 'arrived'] },
];
/** 今日の文と、4つの水晶(地図の上の順)に浮かぶ かけらの番号 */
export const runeToday = (day = today()) => {
    const s = RUNES[day % RUNES.length];
    let x = day * 9301 + 49297; const rnd = () => { x = (x * 233280 + 12345) % 2147483647; return (x % 1000) / 1000; };
    const at = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [at[i], at[j]] = [at[j], at[i]]; }
    if (at.every((v, i) => v === i)) at.reverse();   // 置いた順のままでは謎にならない
    return { ...s, at };
};
export const DOOR_STONES = { first: 50, daily: 15 };

// ── 探検手帳 ───────────────────────────────────────────
export const LOG_REWARD = [{ at: 50, stones: 100, id: 'log50' }, { at: 100, stones: 300, id: 'log100' }];
/** 月見の石碑: 1日1回の おくりもの */
export const WISHES: { t: string; gift?: Record<string, number>; stones?: number }[] = [
    { t: 'えさ', gift: { bait: 3 } }, { t: '追い風の笛', gift: { whistle: 1 } }, { t: '石 20', stones: 20 }, { t: '水晶のかけら', gift: { crystal: 2 } },
];
