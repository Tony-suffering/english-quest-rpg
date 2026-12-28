/**
 * 漫画「三時の町」の Part 5/6/7 にだけ付く物。冊子の模試10 には出ない。
 *  CLUES  看板(Part 5): 穴を決める語(文の中の言葉そのまま)と、ひとことの理由
 *  PAPERS 紙(Part 6/7): 差しこむ絵の場所と、この漫画だけの一文
 * 一文は、設問の根拠にならない所にだけ足してある。足した所が答えを変えないことは scripts ではなく目で確かめた。
 * 絵は「だれが・どこで・どんな気分か」まで。答えの数字や理由は描かない。
 */
export const CLUES: Record<number, [string[], string]> = {
    101: [['supervisors'], 'うしろが名詞。「だれの」上司かを言う形。'],
    102: [['a ', 'range'], 'a と range のあいだ。名詞を かざる形。'],
    103: [['name and room number', 'sign-up sheet'], '名簿に、名前と部屋番号を どうする。'],
    104: [['noon'], 'うしろは noon の1語だけ。時刻の前に置ける語。'],
    105: [['new floor is being installed'], '床を 張りかえている。店は、どうなる。'],
    106: [['reviewed'], '主語と動詞のあいだ。動詞に かかる形。'],
    107: [['can skip the line'], '並ばなくて いい。もう 持っているからだ。'],
    108: [['the weather is good', 'will be held'], '文と文を つなぐ。晴れるなら、の話。'],
    109: [['yesterday afternoon'], 'きのうの午後。もう 済んだ形。'],
    110: [['results', 'meeting'], '会議で、結果を どうする。'],
    111: [['The ', 'of a new parking garage'], 'The と of のあいだは、名詞。'],
    112: [['can visit after work'], '仕事のあとでも 間に合う。時間が どうなった。'],
    113: [['has worked', 'more than ten years'], 'ずっと働いている。うしろは 期間の長さ。'],
    114: [['employee will'], 'employee に s が無い。一人ずつ 数える語。'],
    115: [['for meetings'], 'うしろの for と 手をつなぐ語。'],
    116: [['found it', 'extremely'], 'found it のあと。it が どんなだったか。'],
    117: [['you need to return'], 'うしろは文。もしもの時に そなえる。'],
    118: [['received', 'to leave early'], '受け取った物。だから、名詞。'],
    119: [['renovation', 'is expected'], '改装は、終わらせる側ではなく、終わらされる側。'],
    120: [['the heavy rain', 'went ahead as planned'], '大雨。なのに、予定どおり。'],
    121: [['to lead the project', 'because of her experience'], '経験があるから、任される。'],
    122: [['Members', 'annual fees are paid'], 'だれの年会費か。会員の、だ。'],
    123: [['its ', 'approach'], 'its と approach のあいだ。名詞を かざる形。'],
    124: [['her own laptop', 'borrow'], '借りたのは、フォックスさんの パソコン。1語で。'],
    125: [['every member voting in favor'], '全員が、賛成した。'],
    126: [['the terms of'], 'terms(条件)の前に、いつも立つ語。'],
    127: [['complained about the noise', 'no longer'], '苦情が来た。もう、してはいけない。'],
    128: [['asked for more', 'in choosing'], 'ask for の うしろ。求めている物は、名詞。'],
    129: [['is complete', 'will continue'], '終わる時まで、手で続ける。うしろは文。'],
    130: [['To avoid errors', 'care'], 'まちがいを 防ぎたい。どれほどの 注意か。'],
};

export interface PaperDeco {
    /** [もとの文(この直後に足す), 足す英文, その訳] */
    add: [string, string, string][];
    /** [絵, この言葉を含む段落・発言・表のあとに入れる]。'^' は文書の頭 + 文書の番号 */
    pics: [string, string][];
}
export const PAPERS: Record<string, PaperDeco> = {
    f31: { add: [["your office's regular coffee deliveries.", 'I understand that the bags now reach the ceiling.', '袋が、もう天井まで 届いているそうですね。']], pics: [['kf31-1', 'Dear Ms. Sato'], ['kf31-3', 'Thank you for your request'], ['kf31-2', 'Thank you for being']] },
    f35: { add: [['while we improve our facilities.', 'Please do not slide on the new floor in your socks.', '新しい床を、靴下で すべらないでください。']], pics: [['kf35-1', '^0'], ['kf35-2', 'The main gymnasium'], ['kf35-3', 'The main gymnasium']] },
    f39: { add: [['according to operations manager Grace Tan.', 'She added that she had read every comment, including a very long poem.', '意見は、とても長い詩まで ふくめて、全部 読んだという。']], pics: [['kf39-2', 'The decision follows'], ['kf39-1', 'Many of them work'], ['kf39-3', 'The company will hire']] },
    f43: { add: [['Thank you for your cooperation.', 'The goose in the north lot is not a visitor, but please let it stay.', '北の駐車場の ガチョウは 来客ではありませんが、そっと しておいてください。']], pics: [['kf43-1', '^0'], ['kf43-3', 'Construction of our new'], ['kf43-2', 'Construction of our new']] },
    g47: { add: [['is required for every reservation.', 'A photo of your cat is not a library card.', '猫の写真は、図書カードでは ありません。']], pics: [['kg47-1', 'Valley Public Library'], ['kg47-2', 'Beginning on Monday'], ['kg47-3', 'Beginning on Monday']] },
    g49: { add: [['Sorry, traffic was heavy.', 'Eleven ducks were crossing the road.', 'アヒルが 十一羽、道を わたっていた。']], pics: [['kg49-1', "isn't sealed yet"], ['kg49-2', 'another pickup'], ['kg49-3', 'traffic was heavy']] },
    g51: { add: [['consistent with your other product guides.', 'At the moment, we have seven different names for the same small pipe.', '今のところ、同じ 小さな管に、名前が 七つあります。']], pics: [['kg51-1', 'Dear Ms. Zimmer'], ['kg51-2', 'Thank you for sending'], ['kg51-3', 'Because the instructions']] },
    g53: { add: [['cannot be returned once they have been opened.', 'The floor sander, however, may be visited at any time.', 'ただし、床みがき機には、いつでも 会いに来られます。']], pics: [['kg53-1', 'Rental Invoice'], ['kg53-2', 'TABLE Item'], ['kg53-3', 'The floor sander was']] },
    g55: { add: [['calm and comfortable during every visit.', 'Owners who cry are also welcome.', '泣いてしまう 飼い主さんも、歓迎です。']], pics: [['kg55-1', 'Tulip Lane Pet Grooming'], ['kg55-2', 'The Basic package'], ['kg55-3', 'We use only gentle']] },
    g58: { add: [['lost before they reached me.', 'One was found in the fish tank.', '一枚は、水そうの中で 見つかりました。']], pics: [['kg58-1', '^0'], ['kg58-2', 'Starting May 1'], ['kg58-3', 'The new page carries']] },
    g61: { add: [["campus dining service's new catering menu.", 'Please note that the cheese tower is not a decoration.', 'チーズの塔は、かざりでは ありません。']], pics: [['kg61-1', 'The Whitman College Conference Center invites'], ['kg61-2', 'During the open house'], ['kg61-3', 'During the open house']] },
    g64: { add: [['run out of space," Mr. Novak said.', 'He gave the interview from the top of a ladder.', '社長は、はしごの てっぺんから 話した。']], pics: [['kg64-1', 'According to company president'], ['kg64-2', 'The facility will be'], ['kg64-3', 'Local officials']] },
    g68: { add: [['because of a problem with its machinery.', 'Before it stopped, the machine made sixty chairs with three legs.', '止まる前に、機械は 三本足のいすを 六十脚 作りました。']], pics: [['kg68-1', 'Dear Mr. Ibarra'], ['kg68-2', 'Thank you for your recent'], ['kg68-3', 'I understand that you']] },
    g72: { add: [["I'm just adding the latest sales figures.", "I haven't slept, but the colors are beautiful.", '寝てないけど、色は きれいだよ。'], ["The projector in Room 3 isn't working.", 'It smells like toast.', 'トーストの においがする。']], pics: [['kg72-2', 'The slides are finished'], ['kg72-1', 'The projector in Room 3'], ['kg72-3', 'I already asked']] },
    g76: { add: [['with the work of your evening crew.', 'Our goldfish has never looked so clean.', 'うちの金魚が、こんなに きれいだったことは ありません。']], pics: [['kg76a-1', 'Invoice number'], ['kg76a-2', 'TABLE Service'], ['kg76a-3', 'Total due'], ['kg76b-1', 'I am writing about'], ['kg76b-2', 'However, I noticed'], ['kg76b-3', 'Could you please']] },
    g81: { add: [['use the employee entrance and the locker rooms.', 'The parrot in the lobby will also ask to see it.', 'ロビーの オウムも、見せろと 言ってきます。']], pics: [['kg81a-1', '^0'], ['kg81a-2', 'TABLE Day'], ['kg81a-3', 'All sessions take place'], ['kg81b-2', 'Please note one change'], ['kg81b-1', 'Also, please bring'], ['kg81b-3', 'Finally, parking']] },
    g86: { add: [['the desks have been very comfortable.', 'Two people have already fallen asleep on them.', 'もう 二人、その上で 寝ました。']], pics: [['kg86a-1', 'Setting up a temporary'], ['kg86a-2', 'Customer name'], ['kg86a-3', 'Comments'], ['kg86b-3', 'Thank you for setting up'], ['kg86b-2', 'Our business has grown'], ['kg86b-1', 'Please make this change']] },
    g91: { add: [['attended the opening ceremony.', 'A goat ate part of the ribbon.', 'リボンの一部は、ヤギが 食べた。']], pics: [['kg91a-1', "city's historic market hall"], ['kg91a-2', 'We want restaurants'], ['kg91a-3', 'Dear Mr. Doyle'], ['kg91b-1', 'I understand that you need'], ['kg91b-2', 'TABLE Time'], ['kg91b-3', 'Visitors must wear']] },
    g96: { add: [['would make their commute easier.', 'One of them says she can now recognize everyone on her train by their shoes.', '靴を見れば 同じ電車の人が 全員わかる、という人も います。']], pics: [['kg96a-1', '^0'], ['kg96a-2', 'As many of you know'], ['kg96a-3', 'Option A'], ['kg96b-1', 'Hi Ruth'], ['kg96b-2', 'Thank you for sending the survey'], ['kg96b-3', 'I will also ask']] },
};

/** 差出人と、紙に出てくる人の顔。絵は face-<姓>.webp */
export const FACES = 'Sato Pratt Tan Okoye Young Wells Zimmer Dunn Lindqvist Moreau Novak Ortiz Ibarra Jensen Fischer Gupta Hughes Kowal Nair Holm Lund Engel Inoue Malik Golden Osei Kerr Blake Ahmed Doyle Farrow Costa Carter'.split(' ');
