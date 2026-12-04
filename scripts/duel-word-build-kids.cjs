#!/usr/bin/env node
// 子ども向けの箱(小学生〜中学1年の語)を作る。 node scripts/duel-word-build-kids.cjs
// 出力: src/data/english/duel-words-kids.json。英文・訳・場面は全部ここで書いた自作(試験の過去問や市販教材からの転載なし)。
// 本人(2026-12-04)「小学生から高校生までが学べる教材をつくればいい。飽きさせない工夫をたくさんして」「まずは MVP を作って見せて」。
// 段は5つ(やさしい順)。対戦の中では TOEIC の箱と同じ仕組み(band 500〜900)に乗せて、表示だけ「1段〜5段」にする。
// 1文は8語前後まで。中学1年までの文の形(現在形・過去形・can・will)。話し手は街の住人、笑いは学校・家・食べ物・動物。
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'src/data/english/duel-words-kids.json');

const TONES = {
    DRAGON: ['ドラゴンのひとりごと', 'onyx', 'a big gentle dragon', 'Deep, slow, a little grumpy but kind.'],
    ALIEN: ['宇宙人の報告', 'ballad', 'a polite little alien', 'Careful, curious, slightly stiff.'],
    WEATHER: ['天気予報', 'nova', 'a cheerful weather presenter', 'Brisk and sunny.'],
    ROBOT: ['ロボットの報告', 'alloy', 'a friendly robot', 'Flat, even, mechanical rhythm with tiny pauses.'],
    GHOST: ['おばけのひとりごと', 'sage', 'a shy little ghost', 'Soft, hollow, gentle.'],
    PIRATE: ['海賊の言い分', 'ash', 'a gruff pirate captain', 'Rough growl, but friendly.'],
    WIZARD: ['魔法使いのぼやき', 'fable', 'a tired old wizard', 'Weary, dry, with a small sigh.'],
    ANNOUNCE: ['館内アナウンス', 'shimmer', 'a serene announcer', 'Smooth public-announcement voice, perfectly calm.'],
    GRANDMA: ['おばあちゃんのひとこと', 'sage', 'a gentle grandmother', 'Kind, slow, a little amused.'],
    DETECTIVE: ['探偵の推理', 'echo', 'a hard-boiled detective', 'Low, slow and serious about a silly case.'],
    GENERAL: ['たよりない将軍', 'ash', 'an unsure general', 'Tries to sound confident, not quite managing.'],
    SALES: ['店員のおすすめ', 'coral', 'an upbeat shopkeeper', 'Bright and delighted.'],
};
const STYLES = ['STORYBOOK', 'WATERCOLOR', 'GOUACHE', 'CRAYON', 'COLORED PENCIL', 'COMIC BOOK', 'PIXEL ART', 'CLAY STOP-MOTION', 'FELT CRAFT', 'PAPER DIORAMA', 'KAWAII PASTEL', 'CHIBI', '90S CEL ANIME', 'WESTERN CARTOON', 'RUBBER HOSE', 'ANIME FANTASY', 'POP ART', 'ORIGAMI', 'UKIYO-E', '8-BIT'];
const COSTS = [2, 1, 3, 2, 4, 1, 3, 2, 5, 3, 2, 4];

// 段ごとに12語。[語, 品詞, 意味, 型, 英文, 訳, 場面]
const STEPS = [
    [
        ['breakfast', 'noun', '朝ごはん', 'DRAGON', 'I eat a big breakfast. Today it was a bicycle.', 'わしは朝ごはんをたくさん食べる。きょうは自転車だった。', 'A big friendly dragon sits at a breakfast table holding half a bicycle like a piece of toast, a napkin tied around its neck.'],
        ['hungry', 'adjective', 'おなかがすいた', 'DRAGON', 'I am not angry. I am hungry. Please run.', 'おこってはいない。おなかがすいているんだ。にげなさい。', 'A huge dragon smiles politely holding a knife and fork while tiny villagers run away.'],
        ['strong', 'adjective', '強い', 'DRAGON', 'I am very strong. I am afraid of small spiders.', 'わしはとても強い。小さいクモはこわい。', 'A mighty dragon stands on a small chair, frightened of one tiny spider on the floor.'],
        ['win', 'verb', '勝つ', 'GENERAL', 'I always win. I only play against my goat.', 'わしはいつも勝つ。相手はいつも、うちのヤギだ。', 'A proud old general plays a board game against a goat that is chewing the board.'],
        ['sleepy', 'adjective', 'ねむい', 'GRANDMA', 'You are sleepy? Good. The story has three hundred pages.', 'ねむいのかい。ちょうどいい。このお話は300ページあるからね。', 'A gentle grandmother opens an enormous thick book beside a yawning child tucked in bed.'],
        ['clean', 'verb', 'そうじする', 'DETECTIVE', 'I cleaned my room. Now I cannot find anything. This is a case.', '部屋をそうじした。何も見つからなくなった。これは事件だ。', 'A detective in a trench coat inspects his own spotless empty room with a magnifying glass.'],
        ['early', 'adverb', '早く', 'WEATHER', 'The sun got up early today. It is still angry.', 'きょう、太陽は早起きしました。まだふきげんです。', 'A grumpy sun with messy hair rises over a town behind a smiling weather presenter.'],
        ['together', 'adverb', 'いっしょに', 'GHOST', 'Let us eat lunch together. I will watch you eat.', 'お昼をいっしょに食べましょう。わたしは見ているだけですが。', 'A friendly little ghost sits across a lunch table from a nervous child eating a sandwich.'],
        ['weather', 'noun', '天気', 'WEATHER', 'I do not know the weather. I am looking out the window too.', '天気は分かりません。わたしも、まどの外を見ています。', 'A weather presenter turns away from the weather map to peek out of the studio window.'],
        ['library', 'noun', '図書館', 'PIRATE', 'I found a treasure map in the library. It was a menu.', '図書館で宝の地図を見つけた。メニューだった。', 'A pirate in a quiet library proudly unrolls a map that is clearly a restaurant menu.'],
        ['homework', 'noun', '宿題', 'ALIEN', 'I did my homework. My dog ate it. I do not have a dog.', '宿題はやりました。犬が食べました。犬は飼っていません。', 'A small alien student shrugs at a teacher while pointing at an empty dog leash.'],
        ['favorite', 'adjective', 'いちばん好きな', 'ROBOT', 'My favorite food is electricity. I like it warm.', 'いちばん好きな食べ物は電気です。あたたかいのが好きです。', 'A happy robot sits at a dinner table holding a glowing plug on a plate.'],
    ],
    [
        ['umbrella', 'noun', 'かさ', 'WEATHER', 'It will rain fish today. Please bring a strong umbrella.', 'きょうは魚がふります。じょうぶなかさを持って出かけましょう。', 'Fish fall from the clouds onto a street while people hold up bent umbrellas.'],
        ['forget', 'verb', 'わすれる', 'GHOST', 'I am a ghost. But I forget to be scary.', 'わたしはおばけです。でも、こわがらせるのをわすれます。', 'A little ghost floats in a dark hallway holding a to-do list and scratching its head.'],
        ['borrow', 'verb', 'かりる', 'PIRATE', 'Can I borrow your ship? I will not bring it back.', '船をかしてくれ。かえさないけどな。', 'A smiling pirate holds out his hand to a worried sailor, a big ship behind them.'],
        ['practice', 'verb', '練習する', 'WIZARD', 'I practice magic every day. My cat is still a frog.', 'わしは毎日、まほうを練習している。うちのねこは、まだカエルのままだ。', 'A tired wizard waves a wand at a frog that is wearing a cat collar.'],
        ['quiet', 'adjective', 'しずかな', 'ANNOUNCE', 'Please be quiet in the library. The dragon is reading.', '図書館ではしずかにしてください。ドラゴンが本を読んでいます。', 'A dragon wearing glasses reads a tiny book in a library while people tiptoe past.'],
        ['carry', 'verb', '運ぶ', 'ROBOT', 'I can carry ten boxes. I cannot carry your sad face.', '箱は10こ運べます。あなたのかなしい顔は運べません。', 'A robot carries a tall stack of boxes while looking at a crying child.'],
        ['vegetable', 'noun', '野菜', 'ALIEN', 'We came for your vegetables. You may keep the carrots.', '野菜をもらいに来ました。にんじんは、のこしておきます。', 'Small aliens load vegetables into a spaceship and politely hand the carrots back to a farmer.'],
        ['festival', 'noun', 'お祭り', 'SALES', 'Welcome to the sock festival. We only have left socks.', 'くつ下まつりへようこそ。左のくつ下しかありません。', 'A cheerful shopkeeper stands at a festival stall covered with single socks.'],
        ['busy', 'adjective', 'いそがしい', 'DRAGON', 'I am busy today. I must sleep on my gold.', 'きょうはいそがしい。金貨の上でねないといけないんだ。', 'A dragon checks a calendar and then lies down on a pile of gold coins.'],
        ['tired', 'adjective', 'つかれた', 'ROBOT', 'I am not tired. My battery is at one percent.', 'つかれていません。電池が1パーセントなだけです。', 'A robot leans against a wall with a blinking red battery light on its chest.'],
        ['kitchen', 'noun', '台所', 'GRANDMA', 'Stay out of my kitchen. The cake is not ready. Neither are you.', '台所には入らないで。ケーキはまだだよ。あんたもまだだよ。', 'A grandmother guards a kitchen door with a wooden spoon while children peek in.'],
        ['answer', 'noun', '答え', 'WIZARD', 'I know the answer. I forgot the question.', '答えは知っておる。問題をわすれた。', 'An old wizard raises a finger confidently in a classroom and then looks puzzled.'],
    ],
    [
        ['remember', 'verb', '覚えている', 'GHOST', 'I remember your birthday. I was under your bed.', 'きみのたんじょう日は覚えているよ。ベッドの下にいたから。', 'A friendly little ghost holds a small birthday cake while peeking out from under a bed.'],
        ['dangerous', 'adjective', '危険な', 'ANNOUNCE', 'This slide is dangerous. It is also very fun. Good luck.', 'このすべり台は危険です。とても楽しくもあります。がんばって。', 'A giant twisting slide towers over a playground with a loudspeaker on a pole beside it.'],
        ['delicious', 'adjective', 'おいしい', 'DRAGON', 'This castle is delicious. The door was a little hard.', 'この城はおいしい。とびらは、ちょっとかたかった。', 'A dragon takes a bite out of a castle tower as if it were a cookie.'],
        ['invite', 'verb', '招待する', 'ALIEN', 'We invite you to our planet. Please bring your own air.', 'わたしたちの星へ招待します。空気は自分で持ってきてください。', 'A small alien hands an invitation card to a child in front of a spaceship.'],
        ['museum', 'noun', '博物館', 'ROBOT', 'I went to the museum. My grandfather is in it.', '博物館へ行きました。祖父がかざられていました。', 'A robot stands in a museum looking at an old rusty robot inside a glass case.'],
        ['vacation', 'noun', '休み、休暇', 'PIRATE', 'I am on vacation. I will steal nothing until Monday.', 'おれは休みちゅうだ。月曜までは、何もぬすまん。', 'A pirate in sunglasses lies on a beach chair next to an untouched treasure chest.'],
        ['expensive', 'adjective', '(値段が)高い', 'SALES', 'This sword is expensive. The box is free.', 'この剣は高いですよ。箱は、ただです。', 'A shopkeeper presents a shining sword and proudly points at an empty cardboard box.'],
        ['nervous', 'adjective', 'きんちょうした', 'GENERAL', 'I am not nervous. My horse is nervous. I am on the horse.', 'わしはきんちょうしておらん。馬がきんちょうしておる。わしはその馬に乗っておる。', 'A general sits stiffly on a trembling horse on a hill.'],
        ['surprised', 'adjective', 'おどろいた', 'DETECTIVE', 'I was surprised. The thief was my own hat.', 'おどろいた。犯人は、おれのぼうしだった。', 'A detective stares at his own hat, which is tiptoeing away carrying a bag of coins.'],
        ['decide', 'verb', '決める', 'GRANDMA', 'You can decide. Soup or soup?', 'あんたが決めていいよ。スープにする？それともスープ？', 'A grandmother holds two identical bowls of soup toward a child.'],
        ['explain', 'verb', '説明する', 'WIZARD', 'I can explain. The school is a pumpkin now.', '説明させてくれ。学校は、いまカボチャになっておる。', 'A sheepish wizard stands before a giant pumpkin that has school windows and a flag.'],
        ['science', 'noun', '理科、科学', 'ROBOT', 'I like science. Science made me. Thank you, science.', '理科が好きです。理科がわたしを作りました。ありがとう、理科。', 'A robot hugs a science textbook in a classroom.'],
    ],
    [
        ['promise', 'verb', '約束する', 'DRAGON', 'I promise I will not eat your homework. Maybe.', '約束する。きみの宿題は食べない。たぶん。', 'A dragon holds up one claw solemnly while eyeing a child\'s notebook.'],
        ['different', 'adjective', 'ちがう', 'ALIEN', 'Your planet is different. You have only one moon. How sad.', 'この星はちがいますね。月が1つしかない。かわいそうに。', 'Two small aliens look up at a single moon in the night sky with pity.'],
        ['important', 'adjective', '大切な', 'ANNOUNCE', 'This is an important message. Lunch is curry today.', '大切なお知らせです。きょうの給食はカレーです。', 'School children in a hallway look up at a loudspeaker and cheer.'],
        ['believe', 'verb', '信じる', 'GHOST', 'Nobody believes in me. I do not believe in Mondays.', 'だれもわたしを信じてくれません。わたしは月曜日を信じていません。', 'A little ghost sits on a bench holding a calendar with Monday crossed out.'],
        ['mistake', 'noun', 'まちがい', 'WIZARD', 'It was a small mistake. The moon is square now.', '小さなまちがいじゃった。月が四角くなってしまった。', 'A wizard hides his wand behind his back under a square moon.'],
        ['weekend', 'noun', '週末', 'ROBOT', 'What is a weekend? I have never seen one.', '週末とは何ですか。一度も見たことがありません。', 'A robot at a desk looks confused at a calendar showing Saturday and Sunday.'],
        ['foreign', 'adjective', '外国の', 'PIRATE', 'I love foreign food. I love it more when it is free.', '外国の食べ物は大好きだ。ただなら、もっと好きだ。', 'A pirate with a napkin sits at a table full of dishes from many countries.'],
        ['careful', 'adjective', '気をつけて、注意深い', 'GRANDMA', 'Be careful with the dragon. He cries easily.', 'ドラゴンには気をつけてね。すぐ泣くから。', 'A grandmother pats a sniffling dragon while warning a child.'],
        ['enough', 'adjective', '十分な', 'SALES', 'One cake is not enough. Two cakes is a good start.', 'ケーキ1つでは足りません。2つで、やっとはじまりです。', 'A baker stacks cakes on a counter in front of a wide-eyed child.'],
        ['hobby', 'noun', 'しゅみ', 'GHOST', 'My hobby is opening doors slowly. I am very good at it.', 'しゅみは、ドアをゆっくり開けることです。とくいです。', 'A little ghost proudly pushes a creaking door in an old house.'],
        ['arrive', 'verb', '着く', 'GENERAL', 'We will arrive at noon. The enemy left yesterday.', '正午には着く。敵は、きのう帰ったが。', 'A general leads tired soldiers toward a completely empty field.'],
        ['future', 'noun', '未来', 'WIZARD', 'I can see the future. It is raining. Take a coat.', '未来が見える。雨じゃ。上着を持っていけ。', 'A wizard peers into a crystal ball that shows rain clouds.'],
    ],
    [
        ['experience', 'noun', '経験', 'PIRATE', 'I have ten years of experience. I still get seasick.', 'おれは10年の経験がある。いまでも船によう。', 'A green-faced pirate captain leans over the rail of his ship.'],
        ['environment', 'noun', '環境', 'DRAGON', 'I care about the environment. I only burn old castles.', 'わしは環境を大切にしている。燃やすのは古い城だけだ。', 'A dragon carefully sorts recycling bins next to a smoking old castle.'],
        ['popular', 'adjective', '人気のある', 'GHOST', 'I am popular in October. Nobody calls me in June.', '10月は人気者です。6月は、だれも電話をくれません。', 'A little ghost sits beside a silent telephone with a June calendar on the wall.'],
        ['protect', 'verb', '守る', 'GENERAL', 'I will protect this town. Where is this town?', 'この町は、わしが守る。で、この町はどこだ。', 'A general holds a map upside down in front of a town gate.'],
        ['culture', 'noun', '文化', 'ALIEN', 'We study your culture. Why do you clap for birthdays?', 'あなたがたの文化を調べています。なぜ、たんじょう日に手をたたくのですか。', 'Small aliens with notebooks watch a birthday party through a window.'],
        ['traditional', 'adjective', '伝統的な', 'GRANDMA', 'This is a traditional soup. My grandmother burned it too.', 'これは伝統のスープだよ。わたしのおばあちゃんも、こがしていた。', 'A grandmother stirs a smoking pot under an old family portrait.'],
        ['exchange', 'verb', '交換する', 'SALES', 'You cannot exchange your little brother. We checked.', '弟さんは、交換できません。調べましたが。', 'A shop clerk kindly shakes her head at a child standing at the counter with a small brother.'],
        ['convenient', 'adjective', '便利な', 'ROBOT', 'I am very convenient. I can also be a table.', 'わたしはとても便利です。テーブルにもなれます。', 'A robot bends over flat while a family eats dinner on its back.'],
        ['opinion', 'noun', '意見', 'DRAGON', 'In my opinion, knights taste like cans.', 'わしの意見では、騎士は缶づめの味がする。', 'A dragon picks its teeth thoughtfully beside an empty suit of armor.'],
        ['improve', 'verb', '上達する、良くする', 'WIZARD', 'My magic will improve. The rabbit is almost a rabbit.', 'わしのまほうは上達しておる。うさぎは、ほぼ、うさぎになった。', 'A wizard proudly shows a top hat containing a rabbit with duck feet.'],
        ['communicate', 'verb', '伝え合う', 'ALIEN', 'We communicate with lights. Your traffic signal is very rude.', 'わたしたちは光で話します。この星の信号機は、とても失礼です。', 'An offended small alien stares at a red traffic light.'],
        ['volunteer', 'noun', '進んでやる人、ボランティア', 'GENERAL', 'I need a volunteer. Thank you, goat.', 'だれか、やってくれる者はおらんか。ありがとう、ヤギ。', 'A general points at a row of soldiers who all step back, leaving a goat in front.'],
    ],
];

const cards = [];
STEPS.forEach((W, s) => W.forEach(([word, pos, ja, tone, line, lineJa, scene], i) => {
    if (!TONES[tone]) throw new Error('型が無い ' + tone + ' (' + word + ')');
    if (!line.toLowerCase().includes(word.toLowerCase().slice(0, Math.max(3, word.length - 2)))) throw new Error('英文に語が無い ' + word);
    if (line.split(/[.?!]/).some(x => x.trim().split(/\s+/).length > 11)) throw new Error('文が長い ' + word);
    const [toneJa, voice, who, direction] = TONES[tone];
    const n = cards.length + 1;
    cards.push({ id: 'kw' + String(n === 60 ? 61 : n).padStart(3, '0'), word, pos, ja, level: s + 1, band: 500 + s * 100, cost: COSTS[i % COSTS.length], ability: 'NONE', tone, toneJa,
        style: STYLES[(n * 7) % STYLES.length], line, lineJa, scene, voice: { voice, who, direction: `${direction} Speak slowly and clearly for a child learning English. Stress '${word}'.` } });
}));
if (new Set(cards.map(c => c.word)).size !== cards.length) throw new Error('語が重なっている');
const pack = {
    id: 'kids-1', title: 'WORD DUEL KIDS', titleJa: 'はじめの60語',
    note: '1枚が1語。小学生〜中学1年の語。英文は全部自作(試験の過去問や市販教材からの転載なし)。段(band 500〜900)は、やさしい順の5段。対戦の仕組みは TOEIC の箱と同じ。',
    simple: true,                       // 子ども向け: 能力と呪文を外す。数字だけで殴り合う
    bandNames: { 500: '1段', 600: '2段', 700: '3段', 800: '4段', 900: '5段' },
    cards,
};
fs.writeFileSync(OUT, JSON.stringify(pack, null, 2) + '\n');
const by = {}; for (const c of cards) by[c.band] = (by[c.band] || 0) + 1;
console.log('作った', cards.length, '語。段ごと:', by);
