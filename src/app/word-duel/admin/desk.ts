/**
 * 全体の表のいちばん上に出す「見てほしいもの」と「決めてほしいこと」。
 * 2026-12-11 本人「とにおのやつと俺のやつを同時に開発してる」「俺が全部おえるわけない。君が全部追って、大事なところだけ俺が確認できるように」。
 *
 * 決まり:
 *   - 載せるのは、本人が開いて見る・触る価値のあるものだけ。1件 = 開く場所が1つ。細かい直しはここに載せず、部門の台帳に置く
 *   - 何かを本番に入れたら、統括(Claude)がここに1件足す。上が新しい。とにおラボの分も、本人のサイト(iwasaki-naisou.com)の分も同じ列に並べる
 *   - not には、統括が確かめていないことを事実で書く(書かずに「できた」と言わない)
 *   - 本人の返事(よい / 直して と一言)は /duel-studio の v:<id> と v:<id>.note に残る。統括は作業の前にそれを読む
 *   - id は付けたら変えない(本人の返事がずれる)
 */
export const DESK_DATE = '2026-12-11';

export type Site = 'tonio' | 'mine';
export const SITE: Record<Site, { name: string; color: string; base: string }> = {
    tonio: { name: 'とにおラボ', color: '#B8941E', base: '' },
    mine: { name: '俺のサイト', color: '#10B981', base: 'https://iwasaki-naisou.com' },
};

export type Look = {
    id: string; date: string; site: Site;
    /** 何が入ったか(1行) */
    title: string;
    /** 開く場所。とにおラボは / から、本人のサイトも / から(base を前に付けて開く) */
    path: string;
    /** 開いたら、どこを見るか */
    see: string[];
    /** 統括が確かめていないこと */
    not?: string;
};

export const LOOKS: Look[] = [
    {
        id: 'mine-slot-bigcard-1211', date: '12/11', site: 'mine',
        title: 'スロット: SPIN を押すまで札を大きく出す。音と解説は SETTINGS で選ぶ',
        path: '/english/training/duel?open=slot',
        see: [
            '札が台の上に大きく出る(短い文は31px、長い文でも16.5px)。SPIN を押すと引っこんで回り、止まるとまた出る',
            'NOTE を押すと、トレーニングのカードの解説が文の下に出る',
            '右上の SETTINGS: ALL SOUND / MUSIC / SOUND FX / CARD VOICE / CARD NOTE / BIG CARD',
        ],
        not: '音は実際には聞いていない(設定が保存される所まで)。RUSH と BONUS の間の動き、実機のスマホは見ていない。曲を別の曲に替える選択肢は作っていない(入/切だけ)',
    },
    {
        id: 'mine-slot-1211', date: '12/11', site: 'mine',
        title: 'スロットを本人用に作り直した(英語だけ・1回押し・回すと隊が育つ)',
        path: '/english/training/duel?open=slot',
        see: [
            '山は SHUFFLE(まだ得でない札ぜんぶ)と SEED(種だけ)の二択。どちらも全部ランダム',
            '札は英文だけ。SPIN を1回押すと、その札が1段上がって回る',
            '回すたびにリールの下に一言(CARD UP +2 EXP など)。横幅の広い画面では、左に遊び方、右に隊と今回の結果',
        ],
        not: '当たり(BONUS)のときの一言と仲間の加算、スマホの幅、実際の音は見ていない。リーチや当たりの演出そのものには手を入れていない',
    },
    {
        id: 'tonio-slot-1211', date: '12/11', site: 'tonio',
        title: 'スロットの台: 1ゲームごとの一言と、絵の見切れ直し',
        path: '/word-duel/admin/slot',
        see: [
            '小役がそろうと、リールの下に役の名前と払い出しが出る',
            'モンスターの絵が、コマの中に余白を残して収まる(上下の段が窓のふちで切れて見えていた)',
        ],
        not: 'とにおラボ側の画面は開いていない(本人のサイト側で同じ部品を動かして見ただけ)',
    },
    {
        id: 'mine-sidebar-1211', date: '12/11', site: 'mine',
        title: 'サイドバーのトレーニングの下に WORD RUSH と DUEL',
        path: '/english/training',
        see: ['WORD RUSH を押すと、スロットが直接開く', '相棒をまだ選んでいない端末では、先に玄関が出る'],
    },
    {
        id: 'mine-story-1210', date: '12/10', site: 'mine',
        title: '物語「こだまの道」とジムバトル',
        path: '/english/training/duel',
        see: [
            '玄関の「こだまの道」。道はその月のカレンダーで、宿の灯は本物のカードの段階から出る',
            'ジムは週ごとに5つ。主の3体の数値と、自分の隊との相性が挑む前に出る。勝つとバッジ',
            '物語の文章は統括の下書きのまま(声も絵も付けていない)。読んで、通すか直すか',
        ],
        not: '負けたときの場面、再戦、宿の1戦と3連戦は見ていない。別の会話があとから「歩く地図」を足していて、その画面は統括は開いていない',
    },
    {
        id: 'mine-lobby-1210', date: '12/10', site: 'mine',
        title: 'カードで戦うの玄関を作り直し、とにおラボの 12/10 の分をつないだ',
        path: '/english/training/duel',
        see: [
            '隊の入れかえ(先頭・2番手・3番手)、種族値と技の威力',
            '戦いで読む声が、カードに付いている生の録音になった',
            '勝ったあとの遊び(玉突き・ボウリング・氷すべり・はじく)と、叡智の祭壇',
        ],
        not: '実際の音の大きさと曲の切りかわりは耳で聞いていない。玉突きで、正しい意味の玉が台に見当たらない回が1度あった(調べていない)',
    },
    {
        id: 'tonio-forest-1210', date: '12/10', site: 'tonio',
        title: 'はじまりの森の1ラン(根本の設計の最初の形)',
        path: '/word-duel/forest',
        see: ['分かれ道の地図をジムまで登る。毎回ちがう', '勝つと加護・仲間・回復から1つ。倒れたらホサクの家に戻り、会話が1つ進む'],
        not: '別の会話が作ったもの。統括(この会話)は中身を触っていない。現在地のページにある事実を写した',
    },
    {
        id: 'tonio-flick-1210', date: '12/10', site: 'tonio',
        title: 'はじく場面の作り直し(試し場。旅の本筋にはつないでいない)',
        path: '/word-duel/quest/flick',
        see: ['引くと時間が遅くなる。弱点は1投ごとに場所が変わる', '土地ごとの仕掛け(渡り門・ゆれる盾・割れる氷)'],
        not: '別の会話が作ったもの。スマホの実機ではまだ、と現在地に書いてある',
    },
];

export type Ask = { id: string; date: string; site: Site; q: string; why: string; choices: string[] };

/** 本人にしか決められないこと。選ぶと /duel-studio の v:<id> に残る */
export const ASKS: Ask[] = [
    {
        id: 'ask-flick-main', date: '12/10', site: 'tonio',
        q: '作り直した はじく場面を、旅の本筋に戻すか',
        why: '12/10 に「しょぼすぎる」で外し、同じ日に作り直して試し場に置いた。戻すかどうかは本人が触ってから、と決めてある',
        choices: ['戻す', 'まだ戻さない', '捨てる'],
    },
    {
        id: 'ask-kodama-text', date: '12/11', site: 'mine',
        q: '「こだまの道」の文章を、このまま通すか',
        why: '統括の下書きのまま本番に出ている。声・絵・別のAIの直しは、本人が読んでから',
        choices: ['このまま', '直す(一言に書く)', '別の話にする'],
    },
    {
        id: 'ask-english-ui', date: '12/11', site: 'mine',
        q: '俺のサイトの「カードで戦う」は、スロット以外の画面も英語表記にするか',
        why: '12/11「俺の個人のアプリだから全部英語でいい」はスロットの話として受け取った。玄関・物語・ジムは日本語のまま',
        choices: ['全部英語にする', 'スロットだけでいい'],
    },
];
