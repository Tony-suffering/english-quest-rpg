/**
 * 別の入口で足した「物語の行」の英語(日本語の文が鍵)。語りの右上の English を押した人に出す。2026-12-24
 * 物語の部品の台詞の英語は src/data/koe-story-en.json(作るのは scripts/duel-koe-en.mjs)。ここは この入口が足した行と、日誌に引く台詞。
 * 前口上と橋は、語りの部品(Lines)が引く表に足す(KoeFirst / KoeBridge の addEn)。最初の瓶・日誌・七夜の覚え書き・最後の頁は lang.ts の tr で引く。
 * 案内の字(入口・選ぶ言葉・数と見積もり・「この数字について」)は 英語にしない(読むのは 日本語で勉強している人)。
 * 書き方は 第2部の英語と同じ: やさしい語で短く、短縮形は使わない。「……」は "..."。訳は 人の手で書いてある(API には流していない)。
 * script.ts の日本語を直したら、ここの鍵も直す(鍵が合わない行は 日本語のまま出る。scripts/duel-koe-solo-check.mjs が 鍵の抜けを数える)。
 */
export const EN: Record<string, string> = {
    // 最初の瓶(script.ts の ZERO_ON が true の時だけ出る)
    '足もとに、瓶がひとつ。': 'A bottle lies at your feet.',
    'あて先の札が、ついていない。': 'It has no address tag.',
    '栓が、ゆるんでいる。': 'The cork is loose.',
    '返事は、まだない。': 'There is no answer yet.',
    'きみは栓をもどして、瓶をふところに入れた。': 'You pushed the cork back and put the bottle inside your coat.',
    '拾った瓶と 同じ声が、一本めに 入っていた。': 'The first bottle held the same voice as the one the traveler picked up.',
    '拾った瓶は、まだ ふところにある。': 'The bottle you picked up is still inside your coat.',
    // 前口上
    '夜ふけ。城の広場に、起きているのはふたりだけだ。': 'Late at night. In the castle square, only two are still awake.',
    '眠れねえ。……なあ、起きてるか。': 'I cannot sleep. ...Hey, are you awake?',
    'きみは、石の手すりを二度たたいた。': 'You tapped the stone railing twice.',
    '起きてるな。……おまえの返事は、いつもそれだ。': 'You are awake. ...That is always your answer.',
    'まあいい。しゃべるのは、おれがやる。聞いてろよ、いちばん好きな言葉は': 'Fine. I will do the talking. Listen. My favorite word is',
    'きみは、手すりを二度たたいた。……鳴らない。': 'You tapped the railing twice. ...It makes no sound.',
    // 第六夜の前の橋
    '夕方。港を見おろす石段で、トワキが ふところから 札を 一枚 出した。': 'Evening. On the stone steps above the harbor, Towaki took one card out of his coat.',
    '角は すりへって、まるい。名前の字だけが、新しい。': 'Its corners are worn round. Only the letters of the name are new.',
    '……コハク。': '...Kohaku.',
    'となりで、赤い耳が 片方 うごいた。': 'Beside him, one red ear moved.',
    '影が ふたつ、石段に 長く のびていた。': 'Two shadows stretched long across the steps.',
    // 灯台の日誌(番が その夜に書き足した行)
    '城の方角で、遠吠え。一回。': 'A howl from the direction of the castle. Once.',
    '遠吠えの中に、人の声。問いが三つ、返事が三つ。': 'There were human voices in the howl. Three questions, three answers.',
    '今夜も光った': 'It flashed again tonight.',
    '……音、来た': '...The sound came.',
    '届いた者、ひとり。': 'One has reached it.',
    '城の窓が ぜんぶ 割れたそうだ。請求書は、だれあてに 書く。': 'I hear that every window in the castle broke. Who do I send the bill to?',
    '四十年まえの問いに、今夜 返事が あった。': 'Tonight, an answer came to a question from forty years ago.',
    '今夜は、ここまでしか 書けない。': 'This is all I can write tonight.',
    '潜水の鎧が、一領 もどった。すきまの花は、そのままにした。': 'One suit of diving armor came back. I left the flowers in its gaps as they were.',
    '戸が鳴ったら、二回 返す。番の仕事が、ひとつ ふえた。': 'When the door knocks, I knock back twice. The watch has one more job now.',
    '日没。いつもより、だいぶ おそい。': 'Sunset. Much later than usual.',
    '灯を入れた。足もとに、影が あった。': 'I lit the lamp. There was a shadow at my feet.',
    '三百せき、ぜんぶ 数えた。欠けは、ない。': 'I counted all three hundred ships. Not one is missing.',
    '四十年おそい放送だった。間に合った、と 書いておく。': 'The broadcast was forty years late. I will write that it was in time.',
    // 灯台の日誌(帳面に前から書いてある行。物語の中の字)
    '今夜も光った。音は来ない': 'It flashed again tonight. No sound came.',
    '名は、オトヌキ。呼んだ者はいるが、届いた者はいない。': 'Its name is Otonuki. Some have called to it, but no one has reached it.',
    // 覚え書きに引く、その夜の決まりの台詞(物語の中の台詞。英語は 第2部の英語の表と同じ文)
    'ちゃんと聞き取れた声だけが、あいつに届く。': 'Only the voices you hear clearly will reach that thing.',
    '光ったら、問いを読め。声は、あとから届く。': 'When it flashes, read the question. The voice arrives later.',
    '速い声は、単語で追うな。かたまりで つかめ。': 'Do not chase a fast voice word by word. Catch it as one piece.',
    '傷で言葉が飛んでも、あわてるな。前と後ろが、教えてくれる。': "Even if the scratches make the words skip, don't panic. The parts before and after will tell you.",
    '見えてるものを、そのまま言ってやれ。うそが ひとつでも混じると、こいつは しまる。': 'Tell it exactly what you see. If even one lie gets mixed in, this thing will close.',
    '問いと同じ音が 返ってきたら、それは影のまねだ。だまされるな。': "If the same sound as the question comes back, it is a shadow's copy. Do not be fooled.",
    '聞いた事だけを 言え。言っていない事を 足したら、帰れ。': 'Say only what you heard. If you add something that was not said, go home.',
    // 名札
    '瓶の配達人 コルリ': 'Koruri, the bottle courier',
    '灯台の無線番 イサリ': 'Isari, the lighthouse radio keeper',
    '北の海の 大将軍': 'the Great General of the North Sea',
    // 最後の頁
    '朝の放送、あり。': 'There was a morning broadcast.',
    'あしたも、つける。': 'I will turn it on tomorrow too.',
};
