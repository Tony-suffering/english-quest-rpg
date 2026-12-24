/**
 * 別の入口で足した「物語の行」の英語(日本語の文が鍵)。語りの右上の English を押した人に出す。2026-12-24
 * 物語の部品の台詞の英語は src/data/koe-story-en.json(作るのは scripts/duel-koe-en.mjs)。ここは この入口が足した行だけ。
 * 前口上と橋は、語りの部品(Lines)が引く表に足す(KoeFirst / KoeBridge の addEn)。最初の瓶・日誌・最後の頁は lang.ts の tr で引く。
 * 案内の字(入口・選ぶ言葉・覚え書き・数と見積もり・「この数字について」)は 英語にしない(読むのは 日本語で勉強している人)。
 * 書き方は 第2部の英語と同じ: やさしい語で短く、短縮形は使わない。「……」は "..."。
 * script.ts の日本語を直したら、ここの鍵も直す(鍵が合わない行は 日本語のまま出る)。
 */
export const EN: Record<string, string> = {
    // 最初の瓶
    '足もとに、瓶がひとつ。': 'A bottle lies at your feet.',
    'あて先の札が、ついていない。': 'It has no address tag.',
    '栓が、ゆるんでいる。': 'The cork is loose.',
    '返事は、まだない。': 'There is no answer yet.',
    'きみは栓をもどして、瓶をふところに入れた。': 'You pushed the cork back and put the bottle inside your coat.',
    // 前口上
    '夜ふけ。城の広場に、起きているのはふたりだけだ。': 'Late at night. In the castle square, only two are still awake.',
    '眠れねえ。……なあ、起きてるか。': 'I cannot sleep. ...Hey, are you awake?',
    'きみは、石の手すりを二度たたいた。': 'You tapped the stone railing twice.',
    '起きてるな。……おまえの返事は、いつもそれだ。': 'You are awake. ...That is always your answer.',
    'まあいい。しゃべるのは、おれがやる。聞いてろよ、いちばん好きな言葉は': 'Fine. I will do the talking. Listen. My favorite word is',
    'きみは、手すりを二度たたいた。……鳴らない。': 'You tapped the railing twice. ...It makes no sound.',
    // 第六夜の前の橋
    '夕方。トワキが、ふところから 札を 一枚 出した。': 'Evening. Towaki took one card out of his coat.',
    '角は すりへって、まるい。名前の字だけが、新しい。': 'Its corners are worn round. Only the letters of the name are new.',
    '……コハク。': '...Kohaku.',
    'ひざの上で、赤い耳が 片方 うごいた。': 'On his lap, one red ear moved.',
    '読むと 起きるんだ、こいつ。': 'This one wakes up when I read it.',
    // 無線日誌(灯台の無線番が書く2行)
    '城の方角で、遠吠え。一回。': 'A howl from the direction of the castle. Once.',
    '島に、声が戻った。聞き取ったのは、しゃべらない旅の者。返事は、指で二回。': 'Voices came back to the island. A traveler who does not speak caught them. The answer was two taps of a finger.',
    '拾った瓶と 同じ声が、一本めに 入っていた。': 'The first bottle held the same voice as the one the traveler picked up.',
    '千年ぶんの雷が、一度に 鳴った。耳が、まだ 鳴っている。': 'A thousand years of thunder sounded all at once. My ears are still ringing.',
    '旅の者は、光るたびに 字を読んでいた。声より、先に。': 'At every flash, the traveler was reading the words. Before the voice came.',
    '白い線が、空で 止まった。名前を呼ばれて、振り返ったらしい。': 'The white line stopped in the sky. It seems it turned around when its name was called.',
    '城の窓が ぜんぶ 割れたそうだ。請求書は、だれあてに 書く。': 'I hear that every window in the castle broke. Who do I send the bill to?',
    '四十年まえの問いに、今夜 返事が あった。': 'Tonight, an answer came to a question from forty years ago.',
    '今夜は、ここまでしか 書けない。': 'This is all I can write tonight.',
    '朝めしの茶わんが、ひとつ 足りない。': 'We are one rice bowl short at breakfast.',
    '戸が鳴ったら、二回 返す。番の仕事が、ひとつ ふえた。': 'When the door knocks, I knock back twice. The watch has one more job now.',
    '日が、沈んだ。長い 夕方だった。': 'The sun went down. It was a long evening.',
    'トワキの「おい」に、返事が ふたつ 来る。うるさくて、かなわん。': 'When Towaki says "Hey," two answers come back. It is too noisy for me.',
    '三百せき、ぜんぶ 数えた。欠けは、ない。': 'I counted all three hundred ships. Not one is missing.',
    '四十年おそい放送だった。間に合った、と 書いておく。': 'The broadcast was forty years late. I will write that it was in time.',
    // 最後の頁
    '朝の放送、あり。': 'There was a morning broadcast.',
    'あしたも、つける。': 'I will turn it on tomorrow too.',
    '拾った瓶は、まだ ふところにある。': 'The bottle you picked up is still inside your coat.',
};
