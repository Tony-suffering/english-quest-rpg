/** 見本の裁判。本人か公式が出している動画だけ(まとめ・転載のチャンネルは入れない)。t はその言葉を言った秒。line は字幕の誤変換だけ直した、出た所の切れ端 */
export interface Ex { ja: string; line?: string; en: string; t?: number }
export interface Trial { v: string; title: string; who: string; say: string; ex: Ex[] }
const e = (t: number, ja: string, line: string, en: string): Ex => ({ t, ja, line, en });
export const SHELF: Trial[] = [
    { v: '652dqxDolHg', title: '熟年離婚 60過ぎて家庭内別居、口コミ30選', who: 'カイトくん【シニアの口コミ】', say: 'なぜ、この動画を最後まで見たんですか。', ex: [
        e(792, '裏目に出る', '善意でやったことが裏目に出て、私のやる気も失せました', 'It totally backfired.'), e(218, '聞く耳を持たない', '自分で稼いだ金だから自由だと、聞く耳を持たず', "He wouldn't hear a word of it."),
        e(125, '自業自得', '自業自得とはいえ', 'I brought it on myself.'), e(642, '心が折れる', '私はもう関わりたくないと、心が折れました', 'That was my breaking point.'), e(26, '同じ屋根の下', '同じ屋根の下にいながら、全く別の生活を', 'We live under the same roof like strangers.')] },
    { v: '6mnb4Idzeic', title: '小田切ヒロが厳しめに喝&応援 お悩み相談', who: '小田切ヒロの「そうよ〜」な日常', say: '喝を入れてもらう前に、英語を入れます。', ex: [
        e(895, '引きずる', 'いつまでも引きずってる時点で', "You're still not over him."), e(30, '縁を切る', '私は縁を切りたいが', 'I want to cut them out of my life.'),
        e(993, '語弊がある', 'ちょっと語弊がありました', 'Okay, that came out wrong.'), e(92, 'すり減る', '自分がすり減っちゃうだけだよ', "It'll just wear you down."), e(1817, 'オブラートに包む', 'オブラートに包ませていただいた', 'I was sugarcoating it.')] },
    { v: 'OzNb1mgXP_c', title: 'こんな人がいると職場がめちゃくちゃになる 10選', who: 'マコなり社長', say: '10人のうち、何人が思い当たりましたか。', ex: [
        e(1115, '何食わぬ顔', 'いつも遅れてくるのに、何食わぬ顔をしてる', 'He acts like nothing happened.'), e(167, '藁にもすがる思い', 'もう藁にもすがる思いで、いろんな人にお願いして', 'I was grasping at straws.'),
        e(680, '机上の空論', '仕事において、机上の空論は無意味です', 'It only works on paper.'), e(1580, '一点張り', '自分が慣れているから、の一点張りです', "That's all he'd ever say."), e(713, '泥臭い仕事', '泥臭い仕事までやりきることができる人', 'They get their hands dirty too.')] },
    { v: '2h6UcriYCbw', title: 'おやすみ睡眠用漫談LIVE 55分', who: 'ねづっちチャンネル', say: '睡眠用で、最後まで起きていた罪です。', ex: [
        e(2248, '逆ギレ', 'なんか問題があるんですかって、逆ギレ', 'She turned it around and got mad at me.'), e(2243, 'サバを読む', 'ちょっとサバ読みすぎだろう', 'You shaved way too many years off.'),
        e(3083, '堪忍袋の緒が切れる', 'ついに堪忍袋の緒が切れたんでしょうね', 'They finally snapped.'), e(599, '鬼の形相', '振り返ってみたら、鬼の形相の男が', "There's this guy with murder in his eyes."), e(1815, '真に受ける', 'それを真に受けて', 'He took me at my word.')] },
    { v: 'yu7eAL2AUhA', title: '転職の面接、完全解説します', who: '転職のサラタメさん', say: '転職する予定は、ありますか。', ex: [
        e(348, '手前味噌ながら', '手前味噌ながら、私は', 'Not to toot my own horn, but...'), e(398, '言うまでもない', 'これも、言うまでもないですよね', 'That goes without saying.'),
        e(510, '何から何まで', '何から何まで伝える必要って、全くない', "You don't have to tell them your whole life story."), e(2392, 'お偉いさん', '最終面接はお偉いさん', 'In the final round, the big shots show up.'), e(441, '落とし穴が多い', '結構、落とし穴が多かったりするんで', 'There are a lot of traps people fall into.')] },
    { v: 'ZV727vejdVo', title: '職場の人間関係はどうでもいい', who: 'ココヨワチャンネル', say: 'どうでもいい人は、この動画を見ません。', ex: [
        e(13, '上から目線', 'あからさまに上から目線の人もいて', 'Some people just talk down to you.'), e(670, 'ピリピリする', '緊張してピリピリしてるわけですよ', "Everybody's on edge."),
        e(272, 'グイグイ来る', '驚くほどグイグイ来る人が', 'Some people get way too pushy.'), e(242, '当たり障りのない話', '雑談として、当たり障りのないこと', 'Just keep it to safe small talk.'), e(1101, '線引きをする', '一定の線引きをするってことです', 'You have to draw the line somewhere.')] },
    { v: '0jsB6jcvL-g', title: '離婚のやり方、教えます。', who: '弁護士ビーノ', say: 'ここは、その裁判所ではありません。', ex: [
        e(453, '言い逃れできない', '後で言い逃れできないような状況に', "They can't talk their way out of it."), e(380, '折り合いがつかない', '条件の折り合いが付かない場合', "We just couldn't meet in the middle."),
        e(1001, '頭に血が上る', 'お互い、頭に血が上って', 'Things got pretty heated.'), e(469, '優位に立つ', '非常に優位に立つことができます', 'That gives you the upper hand.'), e(483, 'もつれ込む', '裁判にもつれ込んだときなどは', 'It dragged all the way into court.')] },
    { v: 'RAMJco7EU1g', title: 'バードトレーナー 柴田祐未子さん', who: '厚切りジェイソンの「厚切りインタビュー」', say: '鳥を、飼っているんですか。', ex: [
        e(1207, '鵜呑みにする', 'すぐ鵜呑みにするような性格じゃなくて', "I don't take things at face value."), e(1300, 'のめり込む', 'ちょっとのめり込んでしまって', 'And then I got hooked.'),
        e(631, '悪循環', '本当に悪循環になって', "It's a vicious cycle."), e(3650, '見破る', 'すぐ見破られるって思います', "They'd see right through me."), e(3883, 'ハードルが上がる', 'いきなり言うと、ハードルが上がりますよね', 'That raises the bar a lot.')] },
    { v: 'zX7SJKdKhJY', title: '柳家喬太郎、新作落語「健保の噺」', who: 'moviecollectionjp', say: '落語なら許される、と思いましたね。', ex: [
        e(354, '人聞きが悪い', '人聞き悪いなぁ', "Hey, don't make it sound like that."), e(631, '腑に落ちる', '腑に落ちたような気がするよ', 'Now it finally makes sense to me.'),
        e(352, '丸め込む', '年寄りを丸め込むわけだな', "So you're sweet-talking the old folks."), e(1870, '敷居が高い', '敷居が高いとか、難しいんじゃないっていう', 'It feels a little intimidating.'), e(673, '負けず劣らず', 'いや、負けず劣らずですよ', "It's every bit as good.")] },
    { v: 'n4UX-bpDNaw', title: '80歳夫婦の山里日記', who: 'MBS NEWS', say: 'これは、罪の軽いほうです。', ex: [
        e(562, '惰性でできる', 'いや、惰性でできる', 'I can do it on autopilot.'), e(1212, '取り合わない', 'あんまり取り合わんよ', "I just don't engage."),
        e(2668, '辛抱する', '今おじいさんがおるから、まあ辛抱しとる', 'I just grin and bear it.'), e(516, '目もくれない', 'おじいさんは、おかずに目もくれず', "He didn't even glance at it."), e(1363, '下手くそ', 'これ、下手くそだな', "He's hopeless at this.")] },
    { v: 'ENmIDeL6EZ0', title: '建設業の「女性活躍」って実際どうなの?', who: '築 Kizuk -きずく-【公式】', say: '仕事の動画でも、日本語は日本語です。', ex: [
        e(195, '無茶ぶり', '完全な無茶ぶりに答えていただける', 'He totally put me on the spot.'), e(3226, '冴えてる', 'すごい、今日冴えてますね', "You're on fire today."),
        e(878, '圧が強い', '今の言葉で言うと、圧が強いですよね', "You're coming on way too strong."), e(1685, '下積み', '下積みが長いですよね、職人さん', 'You have to pay your dues.'), e(636, '壁にぶち当たる', '壁にぶち当たっても', 'I hit a wall.')] },
];
