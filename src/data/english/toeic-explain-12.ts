/**
 * TOEIC(R) L&R 形式 模試 12 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 12
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_12: ToeicExplain = {
  "id": "toeic-test-12",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "offer",
          "m": "~を提供する"
        },
        {
          "w": "adjustment",
          "m": "調整"
        },
        {
          "w": "bicycle sold this month",
          "m": "今月売れる自転車",
          "star": "★ sold は後ろから bicycle を修飾する過去分詞"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Berry Bikes は、今月販売する全ての自転車について、無料の調整を行っています。",
          "correct": "選択肢は adjust の派生語と変化形。主語は Berry Bikes、述語動詞は offers「~を提供する」で、free ------- がその目的語にあたる。free「無料の」は形容詞なので、後ろには修飾される名詞が要る。名詞は adjustments だけで、「無料の調整を提供している」と意味も通る。adjustment は数えられる名詞だが、複数形なので前に冠詞が無くてよい。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "調整された(過去分詞・過去形)",
              "why": "過去分詞。free の後ろに並べても修飾する名詞が無く、offers の目的語がなくなる。"
            },
            {
              "label": "B",
              "jp": "調整(名詞の複数形)"
            },
            {
              "label": "C",
              "jp": "調整できる(形容詞)",
              "why": "「調整可能な」は自転車の話らしく見えるが、形容詞。free の後ろに置いても目的語の中心になる名詞が無い。"
            },
            {
              "label": "D",
              "jp": "~を調整する(動詞)",
              "why": "動詞の原形。述語動詞 offers がすでにあり、目的語の位置に動詞は置けない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-102",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "supplier",
          "m": "仕入れ先、供給業者"
        },
        {
          "w": "sample",
          "m": "見本、試供品"
        },
        {
          "w": "directly",
          "m": "直接"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "Arai さんは仕入れ先に、コーヒーのサンプルを自分の事務所へ直接送るよう頼みました。",
          "correct": "選択肢は代名詞 she のさまざまな形。空所は前置詞 to の後ろで、すぐ後ろに名詞 office がある。名詞の前に置いて「~の」と持ち主を示すのは所有格。her を入れると to her office「彼女の事務所へ」となり、Arai さん自身の事務所を指す。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼女は(主格)",
              "why": "主格は主語になる形で、前置詞の後ろにも名詞の前にも置けない。"
            },
            {
              "label": "B",
              "jp": "彼女自身",
              "why": "「自分の事務所」という日本語から選びたくなるが、再帰代名詞は名詞の前に置いて「~の」の意味を表せない。"
            },
            {
              "label": "C",
              "jp": "彼女の(所有格)、彼女を(目的格)"
            },
            {
              "label": "D",
              "jp": "彼女のもの",
              "why": "「彼女の」と持ち主の意味は合うが、hers はそれだけで名詞の働きをするので、後ろに office を続けられない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-103",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "too ~ for ...",
          "m": "…には~すぎる"
        },
        {
          "w": "more than ~",
          "m": "~を超える",
          "star": "★ more than eighty は「80を超える」で、80ちょうどは含まない"
        },
        {
          "w": "guest",
          "m": "招待客"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "ガーデンルームは、招待客が80人を超える結婚式には狭すぎます。",
          "correct": "選択肢は全て形容詞で、どれも too の後ろに置ける。形では決まらないので、後ろの for weddings with more than eighty guests「招待客が80人を超える結婚式には」を見る。人数が多いと使えない、という話なので、部屋の広さを言う small を入れると「80人を超える式には狭すぎる」と意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "暖かい",
              "why": "人が集まると部屋が暑くなると考えると選びたくなるが、文が言っているのは何人まで入るかという上限。部屋の暖かさは人数の上限の理由にならない。"
            },
            {
              "label": "B",
              "jp": "静かな",
              "why": "結婚式の雰囲気から選びたくなるが、「静かすぎる」ことは人数の多い式を断る理由にならない。"
            },
            {
              "label": "C",
              "jp": "明るい",
              "why": "部屋の説明によく使う語だが、明るさは招待客の人数と関係が無い。"
            },
            {
              "label": "D",
              "jp": "狭い、小さい"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-104",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "tire",
          "m": "タイヤ"
        },
        {
          "w": "inspection",
          "m": "点検"
        },
        {
          "w": "throughout ~",
          "m": "~のあいだずっと、~の至る所で"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "その自転車店は、5月のあいだずっと、タイヤの無料点検を行います。",
          "correct": "選択肢は全て前置詞。空所の後ろは the month of May「5月という月」という期間。期間の前に置いて「その期間中ずっと」を表すのは throughout で、「5月のあいだずっと無料点検を行う」と意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(3つ以上)の間で",
              "why": "「~のあいだ」という訳から選びたくなるが、among は3つ以上の人や物の集まりの中を言う語で、期間には使わない。"
            },
            {
              "label": "B",
              "jp": "~のあいだずっと"
            },
            {
              "label": "C",
              "jp": "~の下に",
              "why": "位置を表す語で、期間 the month of May の前には置けない。"
            },
            {
              "label": "D",
              "jp": "(2つ)の間で",
              "why": "between A and B のように2つの点の間を言う語。the month of May は1つの期間なので合わない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-105",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "member",
          "m": "会員"
        },
        {
          "w": "key card",
          "m": "カードキー"
        },
        {
          "w": "co-working space",
          "m": "コワーキングスペース(共用の仕事場)"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "新しい会員は、コワーキングスペースでの初日にカードキーを受け取ります。",
          "correct": "選択肢は receive の変化形。主語は New members で、文の中にほかに動詞が無いので、空所には述語動詞が入る。主語は複数なので、s の付かない receive が合う。決まりごとを表す現在形で「新会員は初日にカードキーを受け取る」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "受け取る(3人称単数現在)",
              "why": "述語動詞の形だが、s が付くのは主語が単数のとき。主語 New members は複数。"
            },
            {
              "label": "B",
              "jp": "受け取ること、受け取っている(-ing形)",
              "why": "-ing形だけでは述語動詞になれない。"
            },
            {
              "label": "C",
              "jp": "受け取る(現在形)"
            },
            {
              "label": "D",
              "jp": "受け取ること、受け取るために(不定詞)",
              "why": "不定詞は述語動詞になれず、文に動詞が無いままになる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-106",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "roasting machine",
          "m": "焙煎機"
        },
        {
          "w": "heat",
          "m": "~を加熱する"
        },
        {
          "w": "much more ~ than ...",
          "m": "…よりずっと~",
          "star": "★ much は比較級を強める"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "新しい焙煎機は、古いものよりもずっと速く豆を加熱します。",
          "correct": "選択肢は quick の派生語。主語は The new roasting machine、述語動詞は heats、目的語は the beans で、文の形はそろっている。much more ------- than the old one は、豆をどのように加熱するかを説明する部分で、動詞を修飾するのは副詞。quickly を入れると「古いものよりずっと速く加熱する」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "速い(形容詞)",
              "why": "more ~ than の形だけを見ると選びたくなるが、形容詞は動詞 heats を修飾できない。"
            },
            {
              "label": "B",
              "jp": "速さ(名詞)",
              "why": "名詞は more の後ろに置いても動詞を修飾できない。"
            },
            {
              "label": "C",
              "jp": "速く(副詞)"
            },
            {
              "label": "D",
              "jp": "~を速める(動詞)",
              "why": "述語動詞 heats がすでにあるので、動詞は入らない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-107",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "temporary",
          "m": "仮の、一時的な"
        },
        {
          "w": "reception",
          "m": "受付"
        },
        {
          "w": "request",
          "m": "~を求める、頼む"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "カードキーを忘れた会員は、受付で仮のカードを頼むことができます。",
          "correct": "選択肢は全て動詞の原形。主語は Members who forget their key cards「カードキーを忘れた会員」で、空所の後ろは a temporary card at reception「受付で仮のカードを」。カードを持たない会員が受付ですることは、仮のカードを出してもらうよう頼むこと。request を入れると意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を貸す",
              "why": "カードの貸し借りの話なので選びたくなるが、lend は貸す側の動作。カードを忘れた会員は借りる側。"
            },
            {
              "label": "B",
              "jp": "~をデザインする",
              "why": "カードを作る側の動作で、忘れた会員が受付ですることではない。"
            },
            {
              "label": "C",
              "jp": "~を返す",
              "why": "受付やカードと一緒に使われる語だが、まだ受け取っていない仮のカードは返せない。"
            },
            {
              "label": "D",
              "jp": "~を頼む"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-108",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "roast",
          "m": "~を焙煎する"
        },
        {
          "w": "kind",
          "m": "種類"
        },
        {
          "w": "more than ~",
          "m": "~を超える"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "そのカフェは小さいけれども、40種類を超えるコーヒーを焙煎しています。",
          "correct": "選択肢は全て接続詞。前半は「カフェは小さい」、後半は「40種類を超えるコーヒーを焙煎している」。小さい店なのに種類が多い、と予想に反する内容が続くので、逆接の Although「~だけれども」が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども"
            },
            {
              "label": "B",
              "jp": "いったん~すると",
              "why": "「いったん小さくなると、40種類を焙煎する」となり、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~なので",
              "why": "前半と後半を理由と結果でつなぐ語。「小さいので40種類以上を焙煎する」では理由にならない。"
            },
            {
              "label": "D",
              "jp": "~でない限り",
              "why": "「小さくない限り」となり、小さいカフェの説明と逆の向きになる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-109",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "complaint",
          "m": "苦情"
        },
        {
          "w": "opening hours",
          "m": "営業時間"
        },
        {
          "w": "several",
          "m": "いくつかの"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "その自転車店は、新しい営業時間について何件かの苦情を受けました。",
          "correct": "選択肢は complain の派生語と変化形。述語動詞は received で、several ------- がその目的語。several「いくつかの」の後ろには数えられる名詞の複数形が来る。名詞の複数形は complaints で、「新しい営業時間について何件かの苦情を受けた」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "不満を言う(動詞)",
              "why": "動詞の原形で、several の後ろに置けない。"
            },
            {
              "label": "B",
              "jp": "不満を言った(過去形・過去分詞)",
              "why": "received と同じ過去の形なので選びたくなるが、動詞。several の後ろには名詞が要る。"
            },
            {
              "label": "C",
              "jp": "苦情(名詞の複数形)"
            },
            {
              "label": "D",
              "jp": "不満を言うこと(動名詞)、不満を言っている(現在分詞)",
              "why": "動名詞は数えられないので、several とは使えない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-110",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "exhibition",
          "m": "展示会"
        },
        {
          "w": "indoors",
          "m": "屋内に、屋内で"
        },
        {
          "w": "heavy rain",
          "m": "大雨"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "トラクターの展示会は、大雨のため屋内に移されました。",
          "correct": "選択肢は全て2語以上で前置詞の働きをする句。前半は「展示会は屋内に移された」、空所の後ろは the heavy rain「大雨」。大雨は屋内に移した理由にあたるので、原因を表す because of を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~によれば",
              "why": "情報の出どころを言う語で、「大雨によれば」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~にもかかわらず",
              "why": "雨と屋内が反対の向きだと読み違えると選んでしまう。「大雨にもかかわらず屋内に移した」では、理由と結果がかみ合わない。"
            },
            {
              "label": "C",
              "jp": "~のため"
            },
            {
              "label": "D",
              "jp": "~の代わりに",
              "why": "「大雨の代わりに」となり、意味をなさない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-111",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "too ~ to do",
          "m": "~すぎて…できない"
        },
        {
          "w": "attend",
          "m": "~に出席する"
        },
        {
          "w": "assistant",
          "m": "助手"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "Bakker さんは忙しすぎて開業式に出席できなかったので、助手が彼のスピーチを代わりに行いました。",
          "correct": "選択肢は全て形容詞。too ------- to attend は「~すぎて出席できない」という形で、後半の so his assistant gave his speech「だから助手が彼のスピーチを行った」から、Bakker さんは出られなかったと分かる。出られない理由になる busy を入れると「忙しすぎて出席できなかった」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "準備ができた",
              "why": "too ready to attend では「準備ができすぎていて出られない」となり、意味が通らない。"
            },
            {
              "label": "B",
              "jp": "うれしい",
              "why": "glad to attend は「喜んで出る」で、出る側の語。too を付けても欠席の理由にならない。"
            },
            {
              "label": "C",
              "jp": "忙しい"
            },
            {
              "label": "D",
              "jp": "熱心な、~したがっている",
              "why": "eager to attend は「ぜひ出たい」で、出る側の語。助手が代わりを務めた後半と合わない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-112",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "banquet",
          "m": "宴会"
        },
        {
          "w": "plan",
          "m": "~を計画する、考える"
        },
        {
          "w": "by oneself",
          "m": "自分だけで、独力で"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "Burns さんと Amato さんは、新しい宴会メニューを自分たちだけで考えました。",
          "correct": "選択肢は代名詞 they のさまざまな形。空所は前置詞 by の後ろ。主語は Ms. Burns and Mr. Amato の2人で、主語と同じ人を指すときは再帰代名詞を使う。by themselves で「自分たちだけで」という意味になり、「新しい宴会メニューを自分たちだけで考えた」と意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼ら自身"
            },
            {
              "label": "B",
              "jp": "彼らを(目的格)",
              "why": "by の後ろに置ける形だが、them は主語とは別の人たちを指す。「(別の)彼らのそばで考えた」となり、文意が通らない。"
            },
            {
              "label": "C",
              "jp": "彼らの(所有格)",
              "why": "所有格は後ろに名詞が要る。空所の後ろは文の終わり。"
            },
            {
              "label": "D",
              "jp": "彼らは(主格)",
              "why": "主格は主語になる形で、前置詞 by の後ろに置けない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-113",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "lounge",
          "m": "ラウンジ、休憩室"
        },
        {
          "w": "relax",
          "m": "くつろぐ"
        },
        {
          "w": "between meetings",
          "m": "会議の合間に"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "そのコワーキングスペースには、会員が会議の合間にくつろげる快適なラウンジがあります。",
          "correct": "選択肢は comfort の派生語。空所は冠詞 a と名詞 lounge の間なので、名詞を修飾する形容詞が入る。comfortable「快適な」を入れると「会員がくつろげる快適なラウンジ」となり、where 以下の内容ともつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "快適な"
            },
            {
              "label": "B",
              "jp": "快適さ、慰め(名詞)",
              "why": "名詞を2つ重ねる形もあるので迷うが、comfort lounge という言い方は無い。部屋の様子を言う形容詞が要る。"
            },
            {
              "label": "C",
              "jp": "快適に(副詞)",
              "why": "副詞は名詞 lounge を修飾できない。"
            },
            {
              "label": "D",
              "jp": "慰められた(過去分詞)",
              "why": "形容詞の位置に置ける形だが、「慰められたラウンジ」となり部屋の説明にならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-114",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "roastery",
          "m": "焙煎所"
        },
        {
          "w": "supply",
          "m": "~に(商品を)供給する、卸す"
        },
        {
          "w": "online",
          "m": "ネットで、オンラインで"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "その焙煎所はコーヒーをネットでしか売っておらず、どの店にも卸していません。",
          "correct": "選択肢は全て副詞で、どれも online の前に置ける。決め手は後半の and does not supply any stores「どの店にも卸していない」。店に卸さないなら売り先はネットに限られるので、only を入れると「ネットだけで売り、店には卸さない」と前後がつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~でさえ",
              "why": "「ネットでさえ売っている」では何と比べているのか分からず、後半ともつながらない。"
            },
            {
              "label": "B",
              "jp": "~も",
              "why": "「ネットでも売っている」と、ほかにも売り先があることになる。後半の「どの店にも卸していない」が、売り先を限る話として生きなくなる。"
            },
            {
              "label": "C",
              "jp": "~だけ"
            },
            {
              "label": "D",
              "jp": "再び",
              "why": "「再びネットで売る」となるが、売るのをやめていたという話はどこにも無い。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-115",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "approved",
          "m": "承認された"
        },
        {
          "w": "purchasing",
          "m": "購買"
        },
        {
          "w": "update",
          "m": "~を更新する"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "承認済みの仕入れ先の一覧は、購買チームによって毎月更新されます。",
          "correct": "選択肢は be動詞と have の変化形。主語は The list of approved suppliers で、中心の語は The list(単数)。of approved suppliers は list を説明しているだけ。空所の後ろは updated by the purchasing team と「~によって更新される」受け身が続くので、be動詞が要る。単数の主語に合う is を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "持っている(have)",
              "why": "have updated は能動の完了形で、by the purchasing team とつながらない。have は主語が単数のときの形でもない。"
            },
            {
              "label": "B",
              "jp": "be動詞の原形",
              "why": "原形の be は助動詞や to の後ろで使う形で、主語の直後に単独では置けない。"
            },
            {
              "label": "C",
              "jp": "be動詞(3人称単数現在)"
            },
            {
              "label": "D",
              "jp": "be動詞(複数現在)",
              "why": "直前の suppliers につられる誤り。主語の中心は The list で単数なので、are は合わない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-116",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "rent",
          "m": "(料金を払って)~を借りる"
        },
        {
          "w": "pickup",
          "m": "受け取り、引き取り"
        },
        {
          "w": "within A of B",
          "m": "Bから A 以内に"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "Acre Farm Supply でトラクターを借りた客は、受け取りから3日以内に返却しなければなりません。",
          "correct": "選択肢は全て前置詞。空所の後ろは three days of pickup「受け取りから3日」と期間で、文の内容は「借りた客は~返さなければならない」という返却の期限。within を入れると「受け取りから3日以内に」となる。within A of B で「Bから A 以内に」。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~以内に"
            },
            {
              "label": "B",
              "jp": "~を横切って",
              "why": "場所を横切ることを言う語で、期限は表せない。"
            },
            {
              "label": "C",
              "jp": "~の間で",
              "why": "3つ以上の集まりの中を言う語。three days の前に置いても期限にならない。"
            },
            {
              "label": "D",
              "jp": "~を越えて",
              "why": "「3日を越えて返す」となり、must で決める期限と逆の向きになる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-117",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "reception",
          "m": "披露宴、歓迎会"
        },
        {
          "w": "service fee",
          "m": "サービス料"
        },
        {
          "w": "as long as ~",
          "m": "~しさえすれば、~する限りは"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "少額のサービス料を払いさえすれば、招待客は披露宴に自分のワインを持ち込むことができます。",
          "correct": "選択肢は全て接続詞の働きをする語句。前半は「招待客は披露宴に自分のワインを持ち込める」、後半は「少額のサービス料を払う」。料金を払うことは持ち込みを認める条件にあたるので、as long as を入れると意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~するために",
              "why": "「料金を払うために持ち込める」となり、目的と行動の向きが逆になる。"
            },
            {
              "label": "B",
              "jp": "~しさえすれば"
            },
            {
              "label": "C",
              "jp": "~である一方",
              "why": "2つの事柄を対比する語で、持ち込みと料金は対比になっていない。"
            },
            {
              "label": "D",
              "jp": "~なのに",
              "why": "「料金を払うのに持ち込める」となり、払うことが持ち込みの妨げのような逆の話になる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-118",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "at a ~ price",
          "m": "~の価格で"
        },
        {
          "w": "damage",
          "m": "~を傷める"
        },
        {
          "w": "in shipping",
          "m": "輸送中に"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "その自転車用ヘルメットは、箱が輸送中に傷んでいたため、値下げした価格で売られました。",
          "correct": "選択肢は全て price の前に置ける形容詞。決め手は because 以下の「箱が輸送中に傷んでいたため」。商品の箱が傷めば値段を下げて売るのが普通なので、reduced「値下げされた」を入れると理由と結果がつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "値下げされた"
            },
            {
              "label": "B",
              "jp": "決まった、固定の",
              "why": "価格の話でよく使う語だが、箱が傷んだことは決まった値段で売る理由にならない。"
            },
            {
              "label": "C",
              "jp": "通常の",
              "why": "通常の値段で売るなら、because 以下でわざわざ理由を述べる必要が無い。"
            },
            {
              "label": "D",
              "jp": "他に負けない",
              "why": "価格を言う語だが、他店との競争の話で、箱の傷みとは関係が無い。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-119",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "booking",
          "m": "予約"
        },
        {
          "w": "significantly",
          "m": "大幅に、著しく"
        },
        {
          "w": "shorten",
          "m": "~を短くする"
        },
        {
          "w": "the time needed to do",
          "m": "~するのに必要な時間"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "新しい予約システムは、会議室を予約するのにかかる時間を大幅に短くしました。",
          "correct": "選択肢は signify の派生語。空所は has と過去分詞 shortened の間で、has shortened で現在完了形がすでにそろっている。そこに置けるのは動詞を修飾する副詞。significantly「大幅に」を入れると「時間を大幅に短くした」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "重要性(名詞)",
              "why": "名詞は has と shortened の間に入れられない。"
            },
            {
              "label": "B",
              "jp": "大幅に、著しく(副詞)"
            },
            {
              "label": "C",
              "jp": "重要な、大きな(形容詞)",
              "why": "「大きく短くした」と意味で選びたくなるが、形容詞は動詞を修飾できない。"
            },
            {
              "label": "D",
              "jp": "~を示す(動詞)",
              "why": "動詞の原形は has の後ろに置けず、shortened ともつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-120",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "adjust",
          "m": "~を調整する"
        },
        {
          "w": "blind",
          "m": "ブラインド"
        },
        {
          "w": "at any time",
          "m": "いつでも"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "机が窓の近くにある会員は、いつでもブラインドを調整してかまいません。",
          "correct": "選択肢は関係代名詞。空所の後ろは desks are near the windows で、主語 desks と動詞 are がそろい、欠けている部分が無い。前の Members と desks を「その人の机が」と持ち主の関係でつなぐのは所有格の whose。Members whose desks are near the windows「机が窓の近くにある会員」となり、述語動詞 may adjust につながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(物を受ける関係代名詞)",
              "why": "物を受ける語で、前の Members(人)を受けられない。後ろの文にも欠けた部分が無い。"
            },
            {
              "label": "B",
              "jp": "その人の(所有格の関係代名詞)"
            },
            {
              "label": "C",
              "jp": "その人を(目的格の関係代名詞)",
              "why": "後ろに目的語の欠けた文が要る。desks are near the windows には欠けが無い。"
            },
            {
              "label": "D",
              "jp": "その人は(主格の関係代名詞)",
              "why": "人を受ける語なので選びたくなるが、後ろに主語の欠けた文が要る。ここには desks という主語がある。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-121",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "nonrefundable",
          "m": "返金されない"
        },
        {
          "w": "deposit",
          "m": "手付金、保証金"
        },
        {
          "w": "secure",
          "m": "~を確保する"
        },
        {
          "w": "preferred",
          "m": "希望の"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "Amber Hall で希望の挙式日を確保するには、カップルは返金不可の手付金を払わなければなりません。",
          "correct": "選択肢は全て動詞の原形。to ------- their preferred wedding date は手付金を払う目的を表す。式場で手付金を払うのは、希望の日をほかの人に取られないようにするため。secure「~を確保する」を入れると「希望の挙式日を確保するために手付金を払う」と意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を祝う",
              "why": "結婚式と結びつく語だが、手付金を払って日付を祝うことはない。"
            },
            {
              "label": "B",
              "jp": "~を発表する",
              "why": "日取りを人に知らせることは、手付金を払う目的にならない。"
            },
            {
              "label": "C",
              "jp": "~を予想する",
              "why": "日付を予想するためにお金を払う理由は無い。"
            },
            {
              "label": "D",
              "jp": "~を確保する"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-122",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "rise in ~",
          "m": "~の上昇"
        },
        {
          "w": "current",
          "m": "今の、現在の"
        },
        {
          "w": "rate",
          "m": "料金"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "最近の豆の値上がりにもかかわらず、その焙煎所は6月まで今の料金を据え置きます。",
          "correct": "選択肢は全て前置詞。前半は「最近の豆の値上がり」、後半は「6月まで今の料金を据え置く」。仕入れが高くなったのに値段を上げない、と予想に反する内容なので、Despite「~にもかかわらず」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を除いて",
              "why": "何かを除く対象が文中に無く、「値上がりを除いて」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~のあいだずっと",
              "why": "期間や場所の前に置く語。値上がりと据え置きの逆の関係を表せない。"
            },
            {
              "label": "C",
              "jp": "~にもかかわらず"
            },
            {
              "label": "D",
              "jp": "~に加えて",
              "why": "「値上がりに加えて据え置く」となり、前半と後半のつながりが無い。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-123",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "notify A of B",
          "m": "A に B を知らせる"
        },
        {
          "w": "service department",
          "m": "整備部門、サービス部"
        },
        {
          "w": "unusual",
          "m": "普通でない、異常な"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "トラクターのエンジンから異常な音がしたら、すぐに当社の整備部門にお知らせください。",
          "correct": "選択肢は全て「知らせる」に近い意味の動詞。決め手は形。空所の後ろは our service department(知らせる相手)で、immediately をはさんで of any unusual noise(知らせる事柄)と続く。「相手 + of + 事柄」の形をとるのは notify で、notify A of B「A に B を知らせる」。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を報告する",
              "why": "意味は一番近いが、report は報告する事柄を目的語にとり、report B to A の形で使う。部門を目的語にして of を続けられない。"
            },
            {
              "label": "B",
              "jp": "~に知らせる"
            },
            {
              "label": "C",
              "jp": "~を発表する",
              "why": "広く公表する語で、目的語は発表する内容。部門を目的語にとれない。"
            },
            {
              "label": "D",
              "jp": "~に触れる、~を言う",
              "why": "目的語は話題にする事柄で、mention B to A の形で使う。相手を目的語にとらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-124",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "reliability",
          "m": "信頼性"
        },
        {
          "w": "running cost",
          "m": "運用費、維持費"
        },
        {
          "w": "choose A for B",
          "m": "B を理由に A を選ぶ"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "そのコワーキングスペースは、信頼性と運用費の安さで新しいプリンターを選びました。",
          "correct": "選択肢は rely の派生語。空所は前置詞 for の後ろで、所有格 their の後ろ。所有格の後ろには名詞が来る。さらに and の後ろが low running costs という名詞なので、and で並ぶ前も名詞になる。reliability「信頼性」を入れると「信頼性と運用費の安さで選んだ」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "信頼できる(形容詞)",
              "why": "形容詞だと their reliable の後ろに名詞が要るが、すぐ and が来る。and の後ろの名詞 costs とも並ばない。"
            },
            {
              "label": "B",
              "jp": "頼る(動詞)",
              "why": "動詞は所有格の後ろに置けない。"
            },
            {
              "label": "C",
              "jp": "確実に(副詞)",
              "why": "副詞は所有格の後ろに置けない。"
            },
            {
              "label": "D",
              "jp": "信頼性(名詞)"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-125",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "package",
          "m": "(料金の)セットプラン"
        },
        {
          "w": "live music",
          "m": "生演奏"
        },
        {
          "w": "separately",
          "m": "別に、別々に"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "3つの結婚式プランのどれにも生演奏は含まれていないので、カップルは別にバンドを頼まなければなりません。",
          "correct": "選択肢は全て代名詞として使える語。述語動詞は includes で3人称単数なので、単数扱いの語が入る。後半の so couples must hire a band separately「だからカップルは別にバンドを頼まなければならない」から、どのプランにも生演奏は入っていないと分かる。none を入れると「3つのどれにも生演奏は含まれない」となり、形も意味も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "どれも~ない"
            },
            {
              "label": "B",
              "jp": "全て",
              "why": "all は複数扱いで、動詞は include になる。全てに生演奏があるなら、別にバンドを頼む必要もない。"
            },
            {
              "label": "C",
              "jp": "それぞれ",
              "why": "単数扱いで includes と形は合う。しかし「どのプランにも生演奏が入っている」となり、後半の「別にバンドを頼む」と矛盾する。"
            },
            {
              "label": "D",
              "jp": "両方",
              "why": "2つのものに使う語で three と合わない。動詞も include になる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-126",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "remain ~",
          "m": "~のままである"
        },
        {
          "w": "tentative",
          "m": "仮の、暫定的な"
        },
        {
          "w": "approve",
          "m": "~を承認する"
        },
        {
          "w": "building permit",
          "m": "建築許可"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "新しいショールームの開業日は、市が建築許可を出すまで仮のままです。",
          "correct": "選択肢は全て形容詞で、remains「~のままである」の後ろに置ける。決め手は until the city approves the building permit「市が建築許可を出すまで」。許可が出なければ開業日は確定できないので、tentative「仮の」を入れると「許可が出るまで開業日は仮のままだ」と意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "正確な",
              "why": "日付の話で使えそうに見えるが、「許可が出るまで正確なまま」では、許可を待つ話とつながらない。"
            },
            {
              "label": "B",
              "jp": "仮の"
            },
            {
              "label": "C",
              "jp": "定期的な、通常の",
              "why": "一度きりの開業日を「定期的な」とは言わず、許可待ちとも関係が無い。"
            },
            {
              "label": "D",
              "jp": "義務の",
              "why": "日付が義務であるという言い方は無く、許可を待つ状態を表さない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-127",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "repair",
          "m": "修理"
        },
        {
          "w": "technician",
          "m": "技術者"
        },
        {
          "w": "manufacturer",
          "m": "メーカー、製造会社"
        },
        {
          "w": "make a repair",
          "m": "修理をする",
          "star": "★ 受け身にすると repairs are made となる"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "焙煎機の修理は、来週の火曜日にメーカーの技術者によって行われます。",
          "correct": "選択肢は make のさまざまな形。主語は Repairs to the roasting machine「焙煎機の修理」で、修理は技術者によって「行われる」側。空所の後ろに by a technician「技術者によって」があるので受け身が要り、文末に next Tuesday があるので未来の形にする。will be made を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を作るだろう(未来・能動)",
              "why": "next Tuesday に合う未来の形なので選びたくなるが、能動態。「修理が何かを作る」ことになり、by a technician ともつながらない。"
            },
            {
              "label": "B",
              "jp": "~を作った(現在完了・能動)",
              "why": "能動の現在完了形で受け身にならず、next Tuesday という先の話とも合わない。"
            },
            {
              "label": "C",
              "jp": "行われるだろう(未来・受け身)"
            },
            {
              "label": "D",
              "jp": "作ること、作っている(-ing形)",
              "why": "-ing形だけでは述語動詞になれない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-128",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "extend",
          "m": "~を延長する"
        },
        {
          "w": "sign up for ~",
          "m": "~に申し込む"
        },
        {
          "w": "enough",
          "m": "十分な(数の)"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "十分な数の会員が新しいプランに申し込めば、そのコワーキングスペースは夜の営業時間を延長します。",
          "correct": "選択肢は全て接続詞。前半は「夜の営業時間を延長する」、後半は「十分な数の会員が新しいプランに申し込む」。会員が集まれば延長する、という条件の関係なので、if を入れると意味が通る。条件を表す節の中なので、未来のことでも現在形 sign up になっている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しない限り",
              "why": "「十分な数の会員が申し込まない限り延長する」となり、申し込みと延長の関係が逆になる。"
            },
            {
              "label": "B",
              "jp": "~かどうか",
              "why": "副詞の働きをするときは whether ... or not「~であろうとなかろうと」の形になり、条件を表せない。"
            },
            {
              "label": "C",
              "jp": "~だけれども",
              "why": "逆接の語で、「申し込むけれども延長する」ではつながらない。"
            },
            {
              "label": "D",
              "jp": "もし~ならば"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-129",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "praise A for B",
          "m": "B のことで A をほめる"
        },
        {
          "w": "diligence",
          "m": "勤勉さ"
        },
        {
          "w": "venue",
          "m": "会場、式場"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "Bui さんは、式場の一番忙しい結婚式シーズンの間の勤勉さを、オーナーたちからほめられました。",
          "correct": "選択肢は全て名詞。praise A for B の形で、for の後ろにはほめられる理由が来る。during the venue's busiest wedding season「式場の一番忙しい結婚式シーズンの間」とあるので、忙しい時期の働きぶりを言う語が要る。diligence「勤勉さ」を入れると意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "勤勉さ"
            },
            {
              "label": "B",
              "jp": "奨励金、やる気を起こさせるもの",
              "why": "仕事と一緒に使われる語だが、奨励金は人に与えるもの。本人の働きぶりとしてほめる対象にならない。"
            },
            {
              "label": "C",
              "jp": "近さ",
              "why": "何との近さなのかも示されず、ほめられる理由にならない。"
            },
            {
              "label": "D",
              "jp": "傾向",
              "why": "何の傾向かを示す語が無く、ほめられる中身にならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p5-130",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "long-time",
          "m": "長年の"
        },
        {
          "w": "dealer",
          "m": "販売店、ディーラー"
        },
        {
          "w": "spare part",
          "m": "交換部品"
        },
        {
          "w": "county",
          "m": "郡"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "長年の客に感謝するため、その販売店は現在、郡内での交換部品の配達を無料で行っています。",
          "correct": "選択肢は全て delivery の前に置ける形容詞。決め手は文頭の To thank long-time customers「長年の客に感謝するために」。お礼として行うことなので、客の得になる complimentary「無料の」を入れると「お礼に無料で配達する」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "無料の"
            },
            {
              "label": "B",
              "jp": "ときどきの",
              "why": "ときどきしか配達しないことは、客へのお礼にならない。"
            },
            {
              "label": "C",
              "jp": "一部の",
              "why": "配達が一部だけでは、客へのお礼にならない。"
            },
            {
              "label": "D",
              "jp": "遅れた",
              "why": "遅れた配達はお礼どころか客の迷惑になる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "To: Rachel Asante <rasante@mailpoint.com>\nFrom: Liam Byrne <lbyrne@baxterhotel.com>\nDate: October 2\nSubject: Your upcoming stay\n\nDear Ms. Asante,\n\n【1】Thank you for booking a room at the Baxter Hotel from October 14 to 17. 【2】I am writing to let you know that our fitness center will be §131§ closed during your stay. 【3】All of the machines are being replaced with newer models, and the work will take about two weeks. §132§, 【4】guests may use Active Life Gym, two blocks away, at no cost. §133§ 【5】The gym also offers yoga classes every morning, and hotel guests are §134§ to join them.\n\n【6】We apologize for any inconvenience.\n\nSincerely,\n\nLiam Byrne\nGuest Services Manager\nBaxter Hotel",
      "bodyJp": "宛先: Rachel Asante <rasante@mailpoint.com>\n差出人: Liam Byrne <lbyrne@baxterhotel.com>\n日付: 10月2日\n件名: ご宿泊の予定について\n\nAsante 様\n\n【1】10月14日から17日まで、Baxter Hotel のお部屋をご予約いただき、ありがとうございます。【2】ご滞在中、当ホテルのフィットネスセンターが§131§閉鎖されることをお知らせいたします。【3】全ての機械を新しい型に取り替えており、工事にはおよそ2週間かかります。§132§、【4】お客様は2ブロック先の Active Life Gym を無料でご利用いただけます。§133§ 【5】このジムでは毎朝ヨガ教室も行っており、ホテルのお客様も§134§ご参加いただけます。\n\n【6】ご不便をおかけし、申し訳ございません。\n\n敬具\n\nLiam Byrne\n接客サービス部長\nBaxter Hotel",
      "gloss": [
        {
          "w": "upcoming",
          "m": "今度の、近く予定されている"
        },
        {
          "w": "stay",
          "m": "滞在"
        },
        {
          "w": "fitness center",
          "m": "フィットネスセンター、運動施設"
        },
        {
          "w": "replace A with B",
          "m": "A を B と取り替える"
        },
        {
          "w": "at no cost",
          "m": "無料で"
        },
        {
          "w": "be welcome to do",
          "m": "自由に~してよい"
        },
        {
          "w": "inconvenience",
          "m": "不便、迷惑"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は temporary の派生語。空所は will be と過去分詞 closed の間で、will be closed で「閉鎖される」という受け身がすでにそろっている。その間に置いて closed を修飾するのは副詞。temporarily「一時的に」を入れると【2】は「滞在中、フィットネスセンターは一時的に閉鎖される」となり、【3】の「工事に2週間かかる」ともつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "一時的であること(名詞)",
              "why": "名詞は will be と closed の間に入れられない。"
            },
            {
              "label": "B",
              "jp": "臨時の人たち(名詞の複数形)",
              "why": "臨時に雇われた人を指す名詞で、動詞の間に置けない。"
            },
            {
              "label": "C",
              "jp": "一時的な(形容詞)",
              "why": "「一時的な閉鎖」という日本語から選びたくなるが、形容詞は過去分詞 closed を修飾できない。"
            },
            {
              "label": "D",
              "jp": "一時的に(副詞)"
            }
          ]
        },
        {
          "no": 132,
          "correct": "選択肢は全て文と文をつなぐ語句。【3】は「機械を取り替えていて、工事に2週間かかる」、空所の後ろの【4】は「お客様は2ブロック先のジムを無料で使える」。工事でフィットネスセンターが使えない間の代わりを示しているので、In the meantime「その間」を入れると流れが通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "その間"
            },
            {
              "label": "B",
              "jp": "言い換えると",
              "why": "前の文を別の言葉で言い直す語。工事の話とジムの利用は言い換えの関係ではない。"
            },
            {
              "label": "C",
              "jp": "一方で",
              "why": "2つのものを対比する語。ここは使えない間の代わりを示しているだけで、何かと何かを比べてはいない。"
            },
            {
              "label": "D",
              "jp": "例えば",
              "why": "例を挙げる語。近くのジムを使えることは、工事の例ではない。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "空所の後ろの【5】は The gym also offers ...「このジムでは~も行っている」と also で続く。空所には、ジムについて先に1つ説明する文が入る。(A)「そちらの受付で部屋の鍵をお見せになるだけで結構です」を入れると、its が【4】の Active Life Gym を受け、無料で使うための方法を示す文になる。そこから also でヨガ教室の話に進む流れもできる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そちらの受付で部屋の鍵をお見せになるだけで結構です。"
            },
            {
              "label": "B",
              "jp": "お客様のお部屋は、追加料金なしで格上げいたしました。",
              "why": "at no extra charge が【4】の at no cost と似ているので誘われるが、ジムの話から部屋の話にそれ、【5】の The gym also につながらない。"
            },
            {
              "label": "C",
              "jp": "新しい機械は、有名な会社が作ったものです。",
              "why": "【3】の machines を受けるように見えるが、話はすでにジムの代わりに移っている。ここで機械の話に戻ると、【5】の The gym also とつながらない。"
            },
            {
              "label": "D",
              "jp": "朝食は午前6時30分からロビーでお出ししております。",
              "why": "【5】の「毎朝」と時間の話で結びつきそうだが、ホテルの朝食の案内で、ジムの説明にならない。"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は全て be動詞の後ろに置ける形容詞で、後ろに to join them と不定詞が続く。【5】はジムのヨガ教室の案内で、ホテルの客も参加できると伝える文。be welcome to do「自由に~してよい」の welcome を入れると「ホテルのお客様もご自由にご参加いただけます」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しそうだ",
              "why": "be likely to do は「~しそうだ」という見込みを言う形で、参加してよいという案内にならない。"
            },
            {
              "label": "B",
              "jp": "誇りに思う",
              "why": "be proud to do は「~することを誇りに思う」。客がヨガ教室への参加を誇るという話ではない。"
            },
            {
              "label": "C",
              "jp": "自由に~してよい"
            },
            {
              "label": "D",
              "jp": "~したがっている",
              "why": "be eager to do は「~したがっている」で、形は合う。しかしホテルが客の気持ちを決めつけることになり、案内の文に合わない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "Notice to Customers\n\n【1】Starting on June 1, the Apex Car Rental counter at Tampa Airport will move from the arrivals hall to the new parking garage. 【2】The new location is more §135§ for drivers because it connects directly to the highway. 【3】Customers who have already reserved a vehicle for June do not need to take any action. 【4】Free shuttle buses §136§ between the terminal and the garage every ten minutes. 【5】Please allow extra time when you §137§ your vehicle at the end of your trip. §138§ 【6】Our staff will be happy to answer any questions about the move.\n\nApex Car Rental",
      "bodyJp": "お客様へのお知らせ\n\n【1】6月1日より、Tampa 空港の Apex Car Rental のカウンターは、到着ロビーから新しい立体駐車場へ移ります。【2】新しい場所は高速道路に直接つながっているため、運転なさる方にとってより§135§です。【3】6月分の車をすでにご予約のお客様は、特に何もしていただく必要はありません。【4】ターミナルと駐車場の間は、無料のシャトルバスが10分おきに§136§。【5】ご旅行の最後に車を§137§際は、時間に余裕をもってお越しください。§138§ 【6】移転について何かご質問があれば、スタッフが喜んでお答えします。\n\nApex Car Rental",
      "gloss": [
        {
          "w": "arrivals hall",
          "m": "到着ロビー"
        },
        {
          "w": "parking garage",
          "m": "立体駐車場"
        },
        {
          "w": "connect to ~",
          "m": "~につながる"
        },
        {
          "w": "take action",
          "m": "行動をとる、手続きをする"
        },
        {
          "w": "shuttle bus",
          "m": "シャトルバス、往復バス"
        },
        {
          "w": "allow extra time",
          "m": "時間に余裕をみる"
        },
        {
          "w": "every ten minutes",
          "m": "10分おきに"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は convenient の派生語。空所の前は The new location is more で、be動詞 is の後ろで主語の様子を言う形容詞が入る。more は比較級を作る語。convenient を入れると【2】は「新しい場所は運転する人にとってより便利だ」となり、because 以下の「高速道路に直接つながっている」が理由として合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を召集する(動詞)",
              "why": "つづりが似ているが別の動詞で、is more の後ろに置けない。"
            },
            {
              "label": "B",
              "jp": "便利に(副詞)",
              "why": "副詞は be動詞の後ろで主語の様子を言えない。"
            },
            {
              "label": "C",
              "jp": "便利な(形容詞)"
            },
            {
              "label": "D",
              "jp": "便利さ(名詞)",
              "why": "is の後ろに名詞を置くと「新しい場所=より多くの便利さ」となり、主語の説明にならない。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢は run のさまざまな形。主語は Free shuttle buses で、文にほかの動詞が無いので述語動詞が要る。【1】のとおり移転は6月1日から始まることで、シャトルバスが走るのもこれから。未来の will run を入れると【4】は「無料のシャトルバスが10分おきに走る」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "走る予定だ(未来)"
            },
            {
              "label": "B",
              "jp": "走ってきた(現在完了)",
              "why": "これまでのことを言う形で、6月から始まる移転の案内に合わない。"
            },
            {
              "label": "C",
              "jp": "走っている(-ing形)",
              "why": "-ing形だけでは述語動詞になれない。"
            },
            {
              "label": "D",
              "jp": "走らされた(過去の受け身)",
              "why": "過去のことになり、バスが「走らされた」という形も合わない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "選択肢は全て動詞の原形で、空所の後ろの your vehicle を目的語にとる。決め手は at the end of your trip「旅の最後に」。レンタカーを旅の最後にどうするかといえば返却なので、return を入れると【5】は「旅の最後に車を返すときは時間に余裕をもって」となる。カウンターが駐車場に移り、返す場所が変わる話にも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を借りる",
              "why": "車を借りるのは旅の初め。at the end of your trip と合わない。"
            },
            {
              "label": "B",
              "jp": "~を返す"
            },
            {
              "label": "C",
              "jp": "~を洗う",
              "why": "車と一緒に使う語だが、客が旅の最後に車を洗うという話は本文に無い。"
            },
            {
              "label": "D",
              "jp": "~を予約する",
              "why": "【3】の reserved につられる誤り。予約は旅の前にすることで、旅の最後ではない。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "直前の【5】は「旅の最後に車を返すときは時間に余裕をもって」。(D)「空港の近くでは『Rental Return』と書かれた標識に従ってお進みください」を入れると、返却の場所への行き方を示す文になり、【5】から自然につながる。そのあと【6】の「移転について質問があればスタッフが答える」で締めくくる流れにも合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "到着ロビーは来年塗り直されます。",
              "why": "【1】の arrivals hall をくり返した文。カウンターの移転とも車の返却とも関係が無い。"
            },
            {
              "label": "B",
              "jp": "当社の市内の営業所は午後9時まで開いております。",
              "why": "営業時間の話は、空港の駐車場への移転の案内から外れる。"
            },
            {
              "label": "C",
              "jp": "シャトルの乗車券は運転手からお買い求めいただけます。",
              "why": "shuttle という語が【4】と同じで誘われるが、【4】に Free shuttle buses「無料のシャトルバス」とあり、乗車券を買うという内容と矛盾する。"
            },
            {
              "label": "D",
              "jp": "空港の近くでは「Rental Return」と書かれた標識に従ってお進みください。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "Catering Firm Opens Second Kitchen\n\nPITTSBURGH (May 9)—【1】Brick Oven Catering has opened a second kitchen on Liberty Avenue. §139§ 【2】The company, which prepares food for weddings and business events, had been turning down orders for more than a year. 【3】\"We simply did not have enough oven space,\" said owner Sofia Alvarez. 【4】The new kitchen is twice the size of the original one. §140§, 【5】it has a loading area where three vans can be filled at once. 【6】Ms. Alvarez has already hired twelve new cooks. 【7】She §141§ a delivery team later this summer. 【8】Customers can also place orders more §142§ through the company's new Web site.",
      "bodyJp": "ケータリング会社が2つ目の厨房を開設\n\nPITTSBURGH(5月9日)-- 【1】Brick Oven Catering は Liberty Avenue に2つ目の厨房を開いた。§139§ 【2】結婚式や企業のイベント向けに料理を作っている同社は、1年以上にわたって注文を断っていた。【3】「とにかくオーブンの場所が足りなかったのです」と、オーナーの Sofia Alvarez さんは語った。【4】新しい厨房は、元の厨房の2倍の広さだ。§140§、【5】バン3台に一度に積み込める搬出場所もある。【6】Alvarez さんはすでに12人の料理人を新しく雇った。【7】この夏の後半には、配達チームを§141§。【8】客は、同社の新しいウェブサイトから、以前より§142§注文することもできる。",
      "gloss": [
        {
          "w": "catering",
          "m": "ケータリング、仕出し"
        },
        {
          "w": "turn down ~",
          "m": "~を断る"
        },
        {
          "w": "twice the size of ~",
          "m": "~の2倍の大きさ"
        },
        {
          "w": "loading area",
          "m": "積み込み場所、搬出場所"
        },
        {
          "w": "at once",
          "m": "一度に、同時に"
        },
        {
          "w": "place an order",
          "m": "注文する"
        },
        {
          "w": "demand",
          "m": "需要"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "空所の直後の【2】に「同社は1年以上にわたって注文を断っていた」とあり、【3】では「オーブンの場所が足りなかった」と語られている。2つ目の厨房を開いたのは、注文に応えきれなかったからだと分かる。(D)「今回の動きは、数年にわたる需要の伸びを受けたものだ」を入れると、The move が【1】の厨房の開設を指し、まず開設の理由を述べてから【2】【3】でその中身を説明する流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "同社の料理人たちは昨年、全国的な賞を取った。",
              "why": "ケータリング会社の記事らしい文だが、受賞の話は【2】の注文を断っていた話にも、厨房を開いた理由にもつながらない。"
            },
            {
              "label": "B",
              "jp": "工事の間、Liberty Avenue は通行止めになる。",
              "why": "Liberty Avenue という語が【1】と同じで誘われるが、【1】は has opened で、厨房はすでに開いている。これからの工事の話と時期が合わない。"
            },
            {
              "label": "C",
              "jp": "開業イベントの入場券は数時間で売り切れた。",
              "why": "opened から開業イベントを連想させる文。イベントの話は本文に無く、【2】の注文を断っていた話にもつながらない。"
            },
            {
              "label": "D",
              "jp": "今回の動きは、数年にわたる需要の伸びを受けたものだ。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "選択肢は全て文と文をつなぐ語句。【4】は「新しい厨房は元の2倍の広さだ」、空所の後ろの【5】は「バン3台に一度に積み込める搬出場所もある」。どちらも新しい厨房の良い点で、同じ向きの情報を足しているので、In addition「さらに」を入れる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "さらに"
            },
            {
              "label": "B",
              "jp": "しかし",
              "why": "逆接で、前と反対の内容が続くときに使う。2つとも新しい厨房の良い点なので合わない。"
            },
            {
              "label": "C",
              "jp": "その代わりに",
              "why": "前の内容の代わりになる話ではない。広さに代えて搬出場所があるわけではない。"
            },
            {
              "label": "D",
              "jp": "そうでなければ",
              "why": "「2倍の広さでなければ、搬出場所がある」となり、意味が通らない。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は add のさまざまな形。主語は She で、文にほかの動詞が無いので述語動詞が要る。文末に later this summer「この夏の後半に」とあり、記事の日付は5月9日なので、これからのことを言っている。未来の will add を入れると【7】は「この夏の後半に配達チームを加える」となり、【6】の「すでに12人を雇った」に続けて次の計画を述べる流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "加えること、加えている(-ing形)",
              "why": "-ing形だけでは述語動詞になれない。"
            },
            {
              "label": "B",
              "jp": "加えた(現在完了)",
              "why": "直前の【6】の has already hired につられやすいが、現在完了形は済んだことを言う形で、later this summer と合わない。"
            },
            {
              "label": "C",
              "jp": "加えた(過去形)",
              "why": "過去形は済んだことで、later this summer と合わない。"
            },
            {
              "label": "D",
              "jp": "加える予定だ(未来)"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は ease の派生語。空所は more の後ろで、place orders「注文する」という動詞句を後ろから修飾する。動詞を修飾するのは副詞なので、easily を入れて more easily「より簡単に」とする。【8】は「新しいウェブサイトから、以前より簡単に注文できる」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "和らげられた(過去分詞)",
              "why": "過去分詞は動詞 place を修飾できない。"
            },
            {
              "label": "B",
              "jp": "簡単に(副詞)"
            },
            {
              "label": "C",
              "jp": "容易さ(名詞)、~を和らげる(動詞)",
              "why": "with more ease なら「より容易に」と言えるが、ease だけでは more の後ろで place を修飾できない。"
            },
            {
              "label": "D",
              "jp": "簡単な(形容詞)",
              "why": "「簡単に」の意味で選びたくなるが、形容詞は動詞 place を修飾できない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "To: All Sales Associates\nFrom: Daniel Brewer, Store Manager\nDate: February 3\nRe: Delivery scheduling\n\n【1】As of next Monday, customers who buy large items will choose their delivery time at the register. 【2】Until now, our drivers have called each customer the day before. 【3】This method has often §143§ in missed calls and late deliveries. 【4】With the new system, customers will see the available two-hour windows on a screen and select the most §144§ one. §145§ 【5】They will also receive a reminder on the morning of the delivery. §146§, 【6】please remind customers to measure their doorways carefully before they buy a sofa or cabinet.\n\nThank you for your help.",
      "bodyJp": "宛先: 販売員各位\n差出人: Daniel Brewer(店長)\n日付: 2月3日\n件名: 配達日時の決め方について\n\n【1】来週の月曜日から、大型の商品を買うお客様は、レジで配達時間を選ぶことになります。【2】これまでは、運転手が前日に各お客様に電話をしていました。【3】この方法では、電話がつながらなかったり配達が遅れたりすることが度々§143§。【4】新しい仕組みでは、お客様は画面で空いている2時間の枠を見て、一番§144§ものを選びます。§145§ 【5】配達当日の朝にも、お知らせが届きます。§146§、【6】ソファや棚を買う前に戸口の幅をよく測るよう、お客様にお伝えください。\n\nご協力よろしくお願いします。",
      "gloss": [
        {
          "w": "sales associate",
          "m": "販売員"
        },
        {
          "w": "as of ~",
          "m": "~から、~付けで"
        },
        {
          "w": "register",
          "m": "レジ"
        },
        {
          "w": "result in ~",
          "m": "~という結果になる"
        },
        {
          "w": "window",
          "m": "(時間の)枠"
        },
        {
          "w": "reminder",
          "m": "思い出させるための知らせ、リマインダー"
        },
        {
          "w": "doorway",
          "m": "戸口、出入り口"
        },
        {
          "w": "measure",
          "m": "~を測る"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は全て「結果を生む」に近い意味の動詞の過去分詞で、has often とつながって現在完了形になる。決め手は空所の直後の in。result in ~ で「~という結果になる」。resulted を入れると【3】は「この方法では、電話がつながらなかったり配達が遅れたりすることが度々起きてきた」となり、【2】の前日に電話する方法の問題を述べる文になる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を引き起こした",
              "why": "意味は合うが、cause は直後に目的語をとる。caused missed calls の形になり、in が入らない。"
            },
            {
              "label": "B",
              "jp": "~をもたらした",
              "why": "bring about ~ なら「~をもたらす」だが、brought in では「~を持ち込んだ」となり、意味が合わない。"
            },
            {
              "label": "C",
              "jp": "~という結果になった"
            },
            {
              "label": "D",
              "jp": "~につながった",
              "why": "意味は近いが、lead to ~ の形で使い、in とはつながらない。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は suit の派生語。空所は the most と one の間。one は前の windows を受ける代名詞で、名詞と同じ働きをする。名詞を修飾するのは形容詞なので、suitable を入れて the most suitable one「一番都合のよい枠」とする。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に合う(動詞)、スーツ(名詞)",
              "why": "動詞か名詞で、the most の後ろで one を修飾できない。"
            },
            {
              "label": "B",
              "jp": "適切に(副詞)",
              "why": "副詞は most と組んで最上級になるが、名詞の代わりの one を修飾できない。"
            },
            {
              "label": "C",
              "jp": "適した、都合のよい(形容詞)"
            },
            {
              "label": "D",
              "jp": "適していること(名詞)",
              "why": "名詞は one の前に置いて修飾できない。"
            }
          ]
        },
        {
          "no": 145,
          "correct": "空所の後ろの【5】は They will also receive a reminder「配達当日の朝にもお知らせが届く」。also「~も」とあるので、空所には客に届く別の知らせが入るはず。(B)「その後、確認のお知らせがショートメッセージで送られます」を入れると、【4】で時間を選んだあとに確認が届き、当日の朝にもう一度知らせが届くという順序ができる。them は【4】の customers を受ける。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "入り口近くのレジは昨年取り替えられました。",
              "why": "【1】の register という語をくり返した文。新しい配達の仕組みの説明と関係が無く、【5】の also の受け先にならない。"
            },
            {
              "label": "B",
              "jp": "その後、確認のお知らせがショートメッセージで送られます。"
            },
            {
              "label": "C",
              "jp": "運転手には来月、新しい制服が支給されます。",
              "why": "【2】の drivers につられる文で、配達時間の選び方とつながらない。"
            },
            {
              "label": "D",
              "jp": "多くのお客様が、当店のソファの座り心地をほめてくださっています。",
              "why": "【6】の sofa を先回りした文だが、ソファの評判は配達の手順の話からそれる。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢は全て文と文をつなぐ語句。【4】【5】までで新しい配達の仕組みを説明し終え、空所の後ろの【6】では「戸口の幅をよく測るよう、お客様に伝えてほしい」と、販売員へのお願いを別に1つ足している。追加を表す In addition「さらに」を入れると流れが通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "さらに"
            },
            {
              "label": "B",
              "jp": "それでも",
              "why": "前の内容から予想されることに反する内容を続ける語。戸口を測るお願いは、新しい仕組みに逆らう話ではない。"
            },
            {
              "label": "C",
              "jp": "その代わりに",
              "why": "前に述べた何かの代わりにお願いをするわけではない。"
            },
            {
              "label": "D",
              "jp": "そうでなければ",
              "why": "「そうしないと」の意味で、前の文が指示やお願いのときに使う。【5】は説明の文で、「お知らせが届かなければ測るよう伝えて」では意味が通らない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Maya Barker (9:02 A.M.)\nAre you still at the client's site? 【1】The Atkinson family wants to move the kitchen window.\n\nTom Ansari (9:04 A.M.)\nI'm here now. Which wall?\n\nMaya Barker (9:05 A.M.)\n【2】The east one, so they can see the garden while they cook.\n\nTom Ansari (9:07 A.M.)\n【3】The builders haven't closed in that wall yet. Only the frame is up.\n\nMaya Barker (9:08 A.M.)\n【4】Good, there's still time. 【5】I'll redraw the plan this afternoon.\n\nTom Ansari (9:10 A.M.)\n【6】I'll take some measurements and send you photos of that side.\n\nMaya Barker (9:11 A.M.)\nThat would help. 【7】Mr. Atkinson wants the revised drawings by Friday.",
      "bodyJp": "Maya Barker (午前9時2分)\nまだお客様の現場にいますか?【1】Atkinson さんご一家が、台所の窓の位置を変えたいそうです。\n\nTom Ansari (午前9時4分)\n今いますよ。どの壁ですか?\n\nMaya Barker (午前9時5分)\n【2】東側です。料理をしながら庭が見えるようにしたいそうです。\n\nTom Ansari (午前9時7分)\n【3】大工さんたちは、まだその壁をふさいでいません。骨組みが立っているだけです。\n\nMaya Barker (午前9時8分)\n【4】よかった、まだ間に合いますね。【5】今日の午後、図面を描き直します。\n\nTom Ansari (午前9時10分)\n【6】寸法を測って、そちら側の写真を送ります。\n\nMaya Barker (午前9時11分)\n助かります。【7】Atkinson さんは、金曜日までに修正した図面がほしいそうです。",
      "gloss": [
        {
          "w": "client's site",
          "m": "お客様の現場"
        },
        {
          "w": "close in ~",
          "m": "(壁など)をふさぐ、囲う"
        },
        {
          "w": "frame",
          "m": "骨組み"
        },
        {
          "w": "redraw",
          "m": "~を描き直す"
        },
        {
          "w": "take measurements",
          "m": "寸法を測る"
        },
        {
          "w": "revised",
          "m": "修正された、改訂された"
        },
        {
          "w": "drawings",
          "m": "図面"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "書き手たちはどのような業種の会社で働いていると考えられるか。",
          "correct": "【1】で Barker さんが、客の Atkinson さん一家が台所の窓の位置を変えたがっていると伝え、【5】で「今日の午後、図面を描き直す」、【7】で「金曜日までに修正した図面がほしいそうだ」と書いている。客の家の図面を描き、注文に合わせて描き直すのは、建物の設計事務所の仕事である。【3】の the builders「大工さんたち」は、壁を作っている別の人たちとして話題に出てくるだけ。よって、(D)が正解。 redraw「~を描き直す」 drawings「図面」",
          "choices": [
            {
              "label": "A",
              "jp": "写真スタジオ",
              "why": "【6】の photos は、Ansari さんが寸法と一緒に送る現場の写真。写真を撮ること自体が仕事なのではない。"
            },
            {
              "label": "B",
              "jp": "園芸用品店",
              "why": "garden は【2】で、料理をしながら窓から見たい庭として出てくるだけ。"
            },
            {
              "label": "C",
              "jp": "建設会社",
              "why": "現場の話なので選びたくなるが、壁を作っているのは【3】の the builders で、2人は彼らの作業の進み具合を外から伝えている。2人の仕事は図面を描き直すこと。"
            },
            {
              "label": "D",
              "jp": "建物の設計事務所"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "午前9時8分に、Barker さんが \"there's still time\" と書いているのは、何を意図していると考えられるか。",
          "correct": "直前の【3】で Ansari さんが「大工さんたちはまだその壁をふさいでいない。骨組みが立っているだけだ」と伝えている。壁が仕上がってしまえば窓は動かせないが、骨組みだけの今ならまだ窓の位置を変えられる、という意味で【4】の「まだ間に合う」が出てくる。続く【5】で図面を描き直すと言っているのも、窓を移す前提である。よって、(D)が正解。 close in「(壁を)ふさぐ」 frame「骨組み」",
          "choices": [
            {
              "label": "A",
              "jp": "図面の期限は来週である。",
              "why": "【7】に by Friday とあり、図面の期限は今週の金曜日。time を締め切りまでの余裕と読むと引っかかる。"
            },
            {
              "label": "B",
              "jp": "大工さんたちの作業が遅すぎる。",
              "why": "【3】は壁がまだ閉じていないという事実を伝えているだけ。Barker さんは Good と喜んでおり、遅いと不満を言ってはいない。"
            },
            {
              "label": "C",
              "jp": "Ansari さんは現場にもっと長くいられる。",
              "why": "「まだ時間がある」を Ansari さんの滞在時間のことと取ると選びたくなる。話題は、窓の位置をまだ変えられるかどうかである。"
            },
            {
              "label": "D",
              "jp": "窓はまだ移すことができる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Atlantic Community Bank\n410 Tryon Street, Charlotte, NC 28202\n\nMarch 3\n\nMr. Victor Bose\n27 Pine Avenue\nCharlotte, NC 28205\n\nDear Mr. Bose,\n\n【1】Our records show that you rent safe deposit box 218 at our Elm Road branch. 【2】After forty years in the same building, that branch will close on May 29 and reopen in a larger space at 75 Market Street on June 2. 【3】The vault at Market Street has been built to a different design. 【4】Every box there will therefore have a new number and a new key.\n\n【5】Please visit the Elm Road branch before May 22 so that a staff member can record the contents of your box with you. 【6】We will then move everything to the new vault, and your replacement key will be available at Market Street from June 2. 【7】Your annual rental fee will not change.\n\n【8】If you have any questions regarding this change, please call me at 704-555-0163.\n\nSincerely,\n\nNora Bryant\nBranch Manager",
      "bodyJp": "Atlantic Community Bank\n410 Tryon Street, Charlotte, NC 28202\n\n3月3日\n\nVictor Bose 様\n27 Pine Avenue\nCharlotte, NC 28205\n\nBose 様\n\n【1】当行の記録によりますと、お客様は Elm Road 支店で貸金庫218番をお借りになっています。【2】同じ建物で40年営業してまいりましたこの支店は、5月29日に閉店し、6月2日に Market Street 75番地のより広い場所で再開いたします。【3】Market Street の金庫室は、異なる設計で造られています。【4】そのため、そちらのすべての貸金庫に新しい番号と新しい鍵が付きます。\n\n【5】職員がお客様と一緒に貸金庫の中身を記録できるよう、5月22日までに Elm Road 支店へお越しください。【6】その後、当行が中身をすべて新しい金庫室へ移し、交換用の鍵は6月2日から Market Street でお渡しできます。【7】年間の賃借料は変わりません。\n\n【8】この変更についてご質問がございましたら、704-555-0163 の私までお電話ください。\n\n敬具\n\nNora Bryant\n支店長",
      "gloss": [
        {
          "w": "safe deposit box",
          "m": "貸金庫"
        },
        {
          "w": "branch",
          "m": "支店"
        },
        {
          "w": "vault",
          "m": "金庫室"
        },
        {
          "w": "therefore",
          "m": "そのため、したがって"
        },
        {
          "w": "contents",
          "m": "中身"
        },
        {
          "w": "replacement key",
          "m": "交換用の鍵"
        },
        {
          "w": "annual rental fee",
          "m": "年間の賃借料"
        },
        {
          "w": "regarding ~",
          "m": "~について"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "手紙の目的は何か。",
          "correct": "【1】で Bose さんが Elm Road 支店の貸金庫218番を借りていることを確かめたうえで、【2】で支店が5月29日に閉まり6月2日に Market Street へ移ると知らせている。続いて【4】で貸金庫の番号と鍵が新しくなること、【5】で5月22日までに来店して中身を記録すること、【6】で新しい鍵は6月2日から受け取れることを説明している。支店の移転が、Bose さん自身の貸金庫にどう関わるかを伝える手紙である。よって、(B)が正解。 branch「支店」 affect「~に影響する」",
          "choices": [
            {
              "label": "A",
              "jp": "客に口座の解約を求めること",
              "why": "close は【2】で、支店が閉まるという意味で出てくる。Bose さんに何かを閉じるよう頼んではいない。"
            },
            {
              "label": "B",
              "jp": "移転が客にどう影響するかを説明すること"
            },
            {
              "label": "C",
              "jp": "客を開店イベントに招待すること",
              "why": "【2】に新しい場所で reopen するとあるが、式典や招待の話はない。"
            },
            {
              "label": "D",
              "jp": "新しい賃借料を知らせること",
              "why": "【7】に「年間の賃借料は変わらない」とある。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "218番の貸金庫について何が示されているか。",
          "correct": "【3】に Market Street の金庫室は異なる設計で造られているとあり、【4】に Every box there will therefore have a new number「そのため、そこのすべての貸金庫に新しい番号が付く」とある。there は【3】の Market Street の金庫室を指す。【6】で中身はその新しい金庫室へ移されるので、218 という今の番号は新しい番号に変わる。よって、(D)が正解。 vault「金庫室」 therefore「そのため」",
          "choices": [
            {
              "label": "A",
              "jp": "今は Market Street にある。",
              "why": "【1】で今は Elm Road 支店にあり、【6】でこれから移される。"
            },
            {
              "label": "B",
              "jp": "6月に料金が上がる。",
              "why": "【7】に年間の賃借料は変わらないとある。6月2日は新しい支店が開く日。"
            },
            {
              "label": "C",
              "jp": "5月22日までに空にしなければならない。",
              "why": "【5】で5月22日までにするのは、職員と一緒に中身を記録すること。空にするのではなく、【6】で銀行が中身ごと移す。"
            },
            {
              "label": "D",
              "jp": "番号が変わる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "Law Firm Offers Free Advice to New Businesses\n\n【1】SACRAMENTO (September 8)—Barnes & Ayala Law will hold a free legal clinic for small-business owners on the second Saturday of every month, starting in October. 【2】Visitors may bring a lease, a supplier contract, or any other agreement and have it reviewed by an experienced attorney for thirty minutes. 【3】Appointments are not required, but those who register online will be seen first.\n\n【4】The idea came from Diana Ayala, who ran a bakery for six years before she studied law and joined the firm. 【5】\"Many owners sign their first lease without fully understanding it,\" she said. 【6】\"They discover a problem only when the landlord raises the rent.\"\n\n【7】Registration opens on September 15 at www.barnesayala.com/clinic.",
      "bodyJp": "法律事務所、新しい事業者に無料の助言\n\n【1】サクラメント(9月8日)―― Barnes & Ayala Law は10月から、毎月第2土曜日に小規模事業の経営者向けの無料法律相談会を開く。【2】来場者は、賃貸借契約書、仕入れ先との契約書、そのほかどんな契約書でも持参でき、経験豊富な弁護士に30分間見てもらうことができる。【3】予約は不要だが、ネットで登録した人が先に相談を受けられる。\n\n【4】この発案者は Diana Ayala さんである。Ayala さんは、法律を学んでこの事務所に入る前に、6年間パン屋を営んでいた。【5】「多くの経営者は、最初の賃貸借契約を十分に理解しないまま署名してしまいます」と同氏は語った。【6】「家主に家賃を上げられて、初めて問題に気づくのです」\n\n【7】登録の受け付けは9月15日に www.barnesayala.com/clinic で始まる。",
      "gloss": [
        {
          "w": "legal clinic",
          "m": "無料の法律相談会"
        },
        {
          "w": "lease",
          "m": "賃貸借契約(書)"
        },
        {
          "w": "supplier",
          "m": "仕入れ先、供給業者"
        },
        {
          "w": "agreement",
          "m": "契約(書)"
        },
        {
          "w": "attorney",
          "m": "弁護士",
          "star": "★ lawyer とほぼ同じ意味。TOEIC では言い換えによく使われる"
        },
        {
          "w": "register",
          "m": "登録する"
        },
        {
          "w": "landlord",
          "m": "家主、大家"
        },
        {
          "w": "raise the rent",
          "m": "家賃を上げる"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "Ayala さんは誰だと考えられるか。",
          "correct": "【4】に Diana Ayala, who ran a bakery for six years before she studied law and joined the firm とある。パン屋を6年営んだあと、法律を学んでこの法律事務所に入った人である。事務所の名前 Barnes & Ayala Law にも名前が入っている。今は弁護士として働いていると考えられる。よって、(D)が正解。 study law「法律を学ぶ」 firm「事務所、会社」",
          "choices": [
            {
              "label": "A",
              "jp": "パン屋の経営者",
              "why": "【4】の ran は過去形で、法律を学ぶ前のこと。今の仕事ではない。"
            },
            {
              "label": "B",
              "jp": "家主",
              "why": "landlord は【6】で、家賃を上げる側として出てくる。相談に来る経営者の契約相手である。"
            },
            {
              "label": "C",
              "jp": "仕入れ先",
              "why": "supplier は【2】の a supplier contract で、持ち込める契約書の種類として出てくるだけ。"
            },
            {
              "label": "D",
              "jp": "弁護士"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "相談会について何が示唆されているか。",
          "correct": "【3】に Appointments are not required, but those who register online will be seen first「予約は不要だが、ネットで登録した人が先に相談を受けられる」とある。登録して行けば先に見てもらえるので、待つ時間が短くなる。will be seen first を will wait less と言い換えている。よって、(C)が正解。 register「登録する」 be seen「(相談を)受ける、診てもらう」",
          "choices": [
            {
              "label": "A",
              "jp": "9月に始まった。",
              "why": "【1】に starting in October とあり、始まるのは10月。9月は記事の日付(9月8日)と、【7】の登録の受け付けが始まる日(9月15日)。"
            },
            {
              "label": "B",
              "jp": "毎週土曜日に開かれる。",
              "why": "【1】に the second Saturday of every month とあり、毎月第2土曜日だけ。"
            },
            {
              "label": "C",
              "jp": "登録した来場者は待ち時間が短い。"
            },
            {
              "label": "D",
              "jp": "1回の相談は1時間である。",
              "why": "【2】に for thirty minutes とあり、30分。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "To: All Store Managers\nFrom: Kevin Appiah, Regional Operations\nDate: November 4\nRe: Pickup lockers\n\n【1】As you know, Best Care Pharmacy installed prescription pickup lockers at six stores this summer. 【2】Customers at those locations can collect their orders at any hour by entering a code sent to their phones. 【3】The results have been encouraging, and lockers will be added to the remaining fourteen stores by the end of January.\n\n【4】A technician will contact each of you to schedule the installation. 【5】Each unit needs a space near the entrance about two meters wide, so please identify a suitable location before the technician's visit. 【6】Note that medicines requiring refrigeration cannot be placed in the lockers. 【7】Those must still be handed to customers at the counter by a pharmacist.\n\nKevin Appiah",
      "bodyJp": "宛先: 全店長\n差出人: Kevin Appiah、地域業務部\n日付: 11月4日\n件名: 受け取り用ロッカー\n\n【1】ご存じのとおり、Best Care Pharmacy はこの夏、6店舗に処方薬の受け取り用ロッカーを設置しました。【2】これらの店舗のお客様は、携帯電話に送られるコードを入力すれば、何時でも注文品を受け取ることができます。【3】結果は良好で、1月末までに残りの14店舗にもロッカーが設置されます。\n\n【4】設置日を決めるため、技術者が皆さん一人ひとりに連絡します。【5】1台につき、入口近くに幅約2メートルの場所が必要ですので、技術者が来る前に適した場所を決めておいてください。【6】なお、冷蔵が必要な薬はロッカーに入れられません。【7】それらは今までどおり、薬剤師が窓口でお客様に手渡さなければなりません。\n\nKevin Appiah",
      "gloss": [
        {
          "w": "prescription",
          "m": "処方薬、処方せん"
        },
        {
          "w": "pickup locker",
          "m": "受け取り用ロッカー"
        },
        {
          "w": "encouraging",
          "m": "有望な、良好な"
        },
        {
          "w": "remaining",
          "m": "残りの"
        },
        {
          "w": "technician",
          "m": "技術者"
        },
        {
          "w": "suitable",
          "m": "適した"
        },
        {
          "w": "refrigeration",
          "m": "冷蔵"
        },
        {
          "w": "pharmacist",
          "m": "薬剤師"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "回覧の目的の1つは何か。",
          "correct": "【3】で、1月末までに残りの14店舗にもロッカーを設置すると伝え、【4】で技術者が各店長に連絡して設置日を決めること、【5】で技術者が来る前に入口近くに幅約2メートルの場所を決めておくことを求めている。設置に向けて、店長に準備をさせるための回覧である。よって、(A)が正解。 installation「設置」 identify「~を見つけて決める」",
          "choices": [
            {
              "label": "A",
              "jp": "店長に設置の準備をさせること"
            },
            {
              "label": "B",
              "jp": "コードの仕組みの問題を報告すること",
              "why": "code は【2】で、ロッカーからの受け取り方の説明に出てくるだけ。【3】で結果は encouraging「良好」とあり、問題の報告ではない。"
            },
            {
              "label": "C",
              "jp": "店舗の開店を知らせること",
              "why": "【3】の remaining fourteen stores は、ロッカーがまだ無い既存の14店舗。新しい店の話ではない。"
            },
            {
              "label": "D",
              "jp": "客に感想を求めること",
              "why": "宛先は店長たち。客に意見を求める話はない。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "回覧によると、薬剤師が手渡さなければならないものは何か。",
          "correct": "【6】に medicines requiring refrigeration cannot be placed in the lockers「冷蔵が必要な薬はロッカーに入れられない」とあり、【7】に Those must still be handed to customers at the counter by a pharmacist と続く。Those は【6】の冷蔵が必要な薬を指す。requiring refrigeration を must be kept cold と言い換えている。よって、(C)が正解。 refrigeration「冷蔵」 hand「~を手渡す」",
          "choices": [
            {
              "label": "A",
              "jp": "ロッカーに入らないほど大きい品",
              "why": "【5】の約2メートルは、ロッカーを置く場所の幅。品物の大きさで分ける話はない。"
            },
            {
              "label": "B",
              "jp": "ロッカーを開けるためのコード",
              "why": "【2】でコードは客の携帯電話に送られる。薬剤師が渡すものではない。"
            },
            {
              "label": "C",
              "jp": "冷たく保たなければならない薬"
            },
            {
              "label": "D",
              "jp": "最初の6店舗で出された注文",
              "why": "【1】【2】で、最初の6店舗の客はロッカーで受け取れる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Arden Community Theater\n【1】Tell us about your evening! Our volunteers read every card.\n\nName: Lucy Bishop\nPerformance: The Long Weekend, Saturday, April 12\n\n【2】This was my third visit this season, and the acting was the best yet. 【3】As someone who designs costumes for a living, I especially admired the dresses in the second act. 【4】However, the seat numbers in the balcony are very hard to read in the dark. 【5】I sat in someone else's place until an usher pointed it out. 【6】Perhaps they could be painted in a lighter color.\n\n【7】I also tried to buy a program during the intermission, but they had all been sold. 【8】I would happily pay a little more if you printed additional copies. 【9】And if you ever need help with costumes, I would be glad to volunteer.",
      "bodyJp": "Arden Community Theater\n【1】今夜のご感想をお聞かせください!当劇場のボランティアがすべてのカードを読んでいます。\n\nお名前: Lucy Bishop\n公演: The Long Weekend、4月12日(土)\n\n【2】今シーズン3回目の来場でしたが、演技はこれまでで最高でした。【3】衣装のデザインを仕事にしている者として、第2幕のドレスには特に感心しました。【4】ただ、2階席の座席番号が暗い中でとても読みにくいです。【5】案内係の方に指摘されるまで、私は別の人の席に座っていました。【6】もっと明るい色で塗っていただけるとよいかもしれません。\n\n【7】また、休憩時間に公演パンフレットを買おうとしたのですが、すべて売り切れていました。【8】部数を増やしていただけるなら、少し高くなっても喜んで払います。【9】それから、衣装のことで手が必要なときは、喜んでボランティアとしてお手伝いします。",
      "gloss": [
        {
          "w": "performance",
          "m": "公演"
        },
        {
          "w": "for a living",
          "m": "仕事として、生計を立てるために"
        },
        {
          "w": "act",
          "m": "(劇の)幕"
        },
        {
          "w": "balcony",
          "m": "(劇場の)2階席"
        },
        {
          "w": "usher",
          "m": "案内係"
        },
        {
          "w": "point out",
          "m": "~を指摘する"
        },
        {
          "w": "intermission",
          "m": "幕間の休憩"
        },
        {
          "w": "program",
          "m": "公演パンフレット"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "Bishop さんは誰だと考えられるか。",
          "correct": "カードの見出しの【1】は劇場が印刷した言葉で、お名前の欄から下が客の Bishop さんが書いた部分である。その【3】に As someone who designs costumes for a living「衣装のデザインを仕事にしている者として」とある。costumes を clothing と言い換えると、衣服のデザイナーになる。よって、(C)が正解。 for a living「仕事として」 costume「衣装」",
          "choices": [
            {
              "label": "A",
              "jp": "案内係",
              "why": "usher は【5】で、別の席に座っていた Bishop さんに間違いを教えてくれた人。"
            },
            {
              "label": "B",
              "jp": "俳優",
              "why": "【2】で演技をほめている観客の側である。"
            },
            {
              "label": "C",
              "jp": "衣服のデザイナー"
            },
            {
              "label": "D",
              "jp": "劇場のボランティア",
              "why": "volunteers は【1】の印刷部分に出てくる劇場側の人たち。Bishop さんは【9】で手伝ってもよいと申し出ているだけで、今ボランティアをしているわけではない。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "Bishop さんはどのような問題について述べているか。",
          "correct": "【4】に the seat numbers in the balcony are very hard to read in the dark「2階席の座席番号が暗い中でとても読みにくい」とあり、【5】でそのために別の人の席に座ってしまったと書いている。hard to read を difficult to see と言い換えている。よって、(C)が正解。 balcony「2階席」 in the dark「暗い中で」",
          "choices": [
            {
              "label": "A",
              "jp": "案内係が違う席を案内した。",
              "why": "【5】で案内係は、間違いを指摘してくれた側。席を間違えたのは、番号が読めなかった Bishop さん自身である。"
            },
            {
              "label": "B",
              "jp": "衣装の一部が傷んでいた。",
              "why": "【3】で第2幕のドレスをほめている。"
            },
            {
              "label": "C",
              "jp": "番号の一部が見えにくかった。"
            },
            {
              "label": "D",
              "jp": "公演パンフレットが高すぎた。",
              "why": "【7】でパンフレットは売り切れていた。【8】ではむしろ、少し高くなっても払うと言っている。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "Bishop さんは何をすると申し出ているか。",
          "correct": "最後の【9】に if you ever need help with costumes, I would be glad to volunteer「衣装のことで手が必要なときは、喜んでボランティアとして手伝う」とある。衣装の仕事をしている Bishop さんが、劇場の衣装づくりを手伝うと申し出ている。よって、(D)が正解。 volunteer「ボランティアをする、進んで引き受ける」",
          "choices": [
            {
              "label": "A",
              "jp": "座席番号を塗る",
              "why": "【6】の they could be painted は、劇場にしてほしいことの提案。自分が塗るとは言っていない。"
            },
            {
              "label": "B",
              "jp": "追加のパンフレットの代金を出す",
              "why": "【8】は、増刷されれば自分が買うときに少し多く払ってもよいという話。増刷の費用を出すとは言っていない。"
            },
            {
              "label": "C",
              "jp": "今シーズン、もう1つの公演を観る",
              "why": "【2】に今シーズン3回目の来場とあるが、次に来る予定の話はない。"
            },
            {
              "label": "D",
              "jp": "劇場の衣装を手伝う"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "Baking Trade Monthly\nNew on the Market\n\n【1】Avanti Machines has released the DX-40, a dough divider designed for small bakeries. 【2】The machine cuts a single batch of dough into forty equal pieces in less than a minute. — [1] — 【3】Its steel bowl can be removed without tools, which makes cleaning considerably faster than with earlier models.\n\n【4】The DX-40 is about the size of a kitchen chair and runs on a standard wall outlet. — [2] — 【5】Bakers who tested it for this magazine said the pieces were more consistent than those they had cut by hand. 【6】One owner reported that the machine saves her staff nearly an hour every morning. — [3] —\n\n【7】The DX-40 sells for $3,900 and comes with a two-year warranty. 【8】Readers who order before July 31 will receive a second bowl at no cost. — [4] — Additional details are available at www.avantimachines.com/dx40.",
      "bodyJp": "Baking Trade Monthly\n新製品紹介\n\n【1】Avanti Machines は、小さなパン屋向けに設計された生地分割機 DX-40 を発売した。【2】この機械は、1回分の生地を1分もかからずに40個の均等な大きさに切り分ける。― [1] ―【3】鋼鉄製のボウルは道具を使わずに取り外せるので、以前の型に比べて掃除がかなり速くなった。\n\n【4】DX-40 は台所の椅子ほどの大きさで、普通の壁のコンセントで動く。― [2] ―【5】本誌のために試用したパン職人たちは、手で切り分けたものよりも大きさがそろっていたと話した。【6】ある店主は、この機械のおかげで店のスタッフの作業が毎朝1時間近く減ったと報告している。― [3] ―\n\n【7】DX-40 の価格は3,900ドルで、2年保証が付く。【8】7月31日までに注文した読者には、2つめのボウルが無料で付く。― [4] ― 詳しくは www.avantimachines.com/dx40 で。",
      "gloss": [
        {
          "w": "dough divider",
          "m": "生地分割機"
        },
        {
          "w": "batch",
          "m": "1回分(の量)"
        },
        {
          "w": "considerably",
          "m": "かなり、ずっと"
        },
        {
          "w": "wall outlet",
          "m": "壁のコンセント"
        },
        {
          "w": "consistent",
          "m": "ばらつきのない、そろった"
        },
        {
          "w": "warranty",
          "m": "保証"
        },
        {
          "w": "at no cost",
          "m": "無料で"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "DX-40 について何が示されているか。",
          "correct": "【3】に Its steel bowl can be removed without tools, which makes cleaning considerably faster than with earlier models「鋼鉄製のボウルは道具なしで外せるので、以前の型より掃除がかなり速い」とある。earlier models を older machines と、掃除が速いことを easier to clean と言い換えている。よって、(B)が正解。 remove「~を取り外す」 earlier model「以前の型」",
          "choices": [
            {
              "label": "A",
              "jp": "1回分を分けるのに1時間かかる。",
              "why": "【2】に in less than a minute とあり、1分もかからない。1時間は【6】で、ある店で毎朝浮いた時間。"
            },
            {
              "label": "B",
              "jp": "以前の機械より掃除しやすい。"
            },
            {
              "label": "C",
              "jp": "大きな工場向けに設計された。",
              "why": "【1】に designed for small bakeries とあり、小さなパン屋向け。"
            },
            {
              "label": "D",
              "jp": "1年保証が付いている。",
              "why": "【7】に a two-year warranty とあり、2年保証。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "第2段落・1行目にある \"standard\" に最も意味が近いのは",
          "correct": "【4】に runs on a standard wall outlet とある。特別な電源工事が要らず、どこの壁にもある「普通の」コンセントで動く、という意味の standard である。最も近いのは ordinary「普通の」。よって、(B)が正解。 wall outlet「壁のコンセント」",
          "choices": [
            {
              "label": "A",
              "jp": "優れた",
              "why": "standard を「水準が高い」と取ると選びたくなる。コンセントの質をほめているのではない。"
            },
            {
              "label": "B",
              "jp": "普通の"
            },
            {
              "label": "C",
              "jp": "公式の",
              "why": "standard を「規格・基準」と結びつけると選びたくなるが、公式に認められたコンセントという話ではない。"
            },
            {
              "label": "D",
              "jp": "必須の",
              "why": "「標準装備」から連想させる語。必要とされるコンセントという意味ではない。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "[1]、[2]、[3]、[4]と記載された箇所のうち、次の文が入るのに最もふさわしいのはどれか。「彼女の店の従業員は今、その時間をケーキや焼き菓子の準備に使っている。」",
          "correct": "挿入文の Her「彼女の」と that time「その時間」が何を受けるかが手がかり。【6】に One owner reported that the machine saves her staff nearly an hour every morning「ある店主は、機械のおかげでスタッフの作業が毎朝1時間近く減ったと報告している」とあり、女性の店主と浮いた約1時間が出てくる。その直後の[3]に入れると、Her = その店主、that time = 毎朝浮いた1時間、her staff = Her employees とつながり、浮いた時間の使い道を述べる文になる。よって、(C)が正解。 pastry「焼き菓子」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "直前の【2】は、1分で40個に分ける機械の性能の話。女性の店主も、浮いた時間もまだ出てこない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "直前の【4】は大きさと電源の話。Her が指す人がいない。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "直前の【8】は、注文した読者に付く2つめのボウルの話。that time が指すものがない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Allied Camera Rental\n88 Bloor Street West, Toronto, ON M5S 1M5\n\nReceipt No. 40217\nDate: August 21\n【1】Customer: Bear Creek Films (contact: Rosa Alonso)\n【2】Rental period: August 22-26 (5 days)\n\n| Item | Days | Amount |\n| Cinema camera kit | 5 | $1,250.00 |\n| Wireless microphone set (2) | 5 | $300.00 |\n| LED light panel (3) | 5 | $450.00 |\n| 【3】Subtotal | | $2,000.00 |\n| 【4】Weekly rate discount (10%) | | -$200.00 |\n| 【5】HST (13%) | | $234.00 |\n| 【6】Total | | $2,034.00 |\n| 【7】Deposit paid July 30 | | -$500.00 |\n| 【8】Balance paid by card | | $1,534.00 |\n\n【9】Notes: Rentals of five days or more are charged at the weekly rate. 【10】All equipment is due back by 6:00 P.M. on August 26. 【11】Ms. Alonso asked for a spare camera battery, but none were in stock.",
      "bodyJp": "Allied Camera Rental\n88 Bloor Street West, Toronto, ON M5S 1M5\n\n領収書番号 40217\n日付: 8月21日\n【1】お客様: Bear Creek Films (担当: Rosa Alonso)\n【2】貸し出し期間: 8月22日-26日 (5日間)\n\n| 品目 | 日数 | 金額 |\n| 映画用カメラ一式 | 5 | 1,250.00ドル |\n| ワイヤレスマイク一式 (2) | 5 | 300.00ドル |\n| LED 照明パネル (3) | 5 | 450.00ドル |\n| 【3】小計 | | 2,000.00ドル |\n| 【4】週料金割引 (10%) | | -200.00ドル |\n| 【5】HST (13%) | | 234.00ドル |\n| 【6】合計 | | 2,034.00ドル |\n| 【7】7月30日支払い済みの手付金 | | -500.00ドル |\n| 【8】カードで支払った残額 | | 1,534.00ドル |\n\n【9】備考: 5日以上の貸し出しには週料金が適用されます。【10】すべての機材は8月26日午後6時までに返却してください。【11】Alonso 様から予備のカメラ用電池のご希望がありましたが、在庫がありませんでした。",
      "gloss": [
        {
          "w": "rental period",
          "m": "貸し出し期間"
        },
        {
          "w": "kit",
          "m": "(道具の)一式"
        },
        {
          "w": "subtotal",
          "m": "小計"
        },
        {
          "w": "weekly rate",
          "m": "週単位の料金"
        },
        {
          "w": "HST",
          "m": "(カナダの)統一売上税",
          "star": "★ Harmonized Sales Tax の略。消費税にあたる"
        },
        {
          "w": "balance",
          "m": "残額"
        },
        {
          "w": "due back",
          "m": "返却期限である"
        },
        {
          "w": "in stock",
          "m": "在庫がある"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "Alonso さんは誰だと考えられるか。",
          "correct": "【1】に Customer: Bear Creek Films (contact: Rosa Alonso) とあり、客の欄に Bear Creek Films の担当者として名前が書かれている。Films という社名から映画・映像を作る会社で、Alonso さんはその社員として機材を借りに来た人だと考えられる。【11】で予備の電池を頼んだのも、借りる側だからである。よって、(A)が正解。 contact「担当者、連絡先」",
          "choices": [
            {
              "label": "A",
              "jp": "映画会社の社員"
            },
            {
              "label": "B",
              "jp": "レンタル店の店員",
              "why": "領収書を出したのは店の側。Alonso さんの名前は【1】の客の欄にある。"
            },
            {
              "label": "C",
              "jp": "電池の供給業者",
              "why": "【11】で Alonso さんは電池を求めた側。しかも在庫は無かった。"
            },
            {
              "label": "D",
              "jp": "照明店の店主",
              "why": "LED light panel は、借りた機材の1つとして表に出てくるだけ。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "税金がかかる前の請求額はいくらだったか。",
          "correct": "【3】の小計 $2,000 から、【4】の週料金割引 (10%) $200 を引くと $1,800 になる。【5】の税 (13%) は $234 で、1,800 × 0.13 = 234 と合うので、税がかかったのはこの $1,800 だと確かめられる。よって、(B)が正解。 subtotal「小計」 discount「割引」",
          "choices": [
            {
              "label": "A",
              "jp": "1,534.00ドル",
              "why": "【8】の、カードで払った残額。税込みの合計から手付金を引いたあとの金額である。"
            },
            {
              "label": "B",
              "jp": "1,800.00ドル"
            },
            {
              "label": "C",
              "jp": "2,000.00ドル",
              "why": "【3】の割引前の小計。【9】のとおり5日以上の貸し出しなので、税の前に割引が入る。"
            },
            {
              "label": "D",
              "jp": "2,034.00ドル",
              "why": "【6】の税込みの合計。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "領収書で何が示されているか。",
          "correct": "【7】に Deposit paid July 30 -$500.00 とある。貸し出しが始まる8月22日より前の7月30日に、費用の一部を手付金として払っている。これを Part of the cost was paid in advance「費用の一部が前もって支払われた」と言い換えている。よって、(A)が正解。 deposit「手付金」 in advance「前もって」",
          "choices": [
            {
              "label": "A",
              "jp": "費用の一部が前もって支払われた。"
            },
            {
              "label": "B",
              "jp": "割引はすべての貸し出しに適用される。",
              "why": "【9】で週料金になるのは5日以上の貸し出しだけ。"
            },
            {
              "label": "C",
              "jp": "予備の電池が含まれていた。",
              "why": "【11】で予備の電池は在庫が無かった。"
            },
            {
              "label": "D",
              "jp": "機材は8月22日に返却期限となる。",
              "why": "22日は【2】の貸し出しが始まる日。【10】で返却期限は8月26日午後6時。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Hannah Banerjee [10:02 A.M.]\n【1】The new phone goes on sale Friday, and we've already had 300 pre-orders online. 【2】How many can each store expect?\n\nRaj Agarwal [10:04 A.M.]\n【3】The warehouse is sending 40 to each location on Thursday. 【4】The downtown store is getting 80.\n\nHannah Banerjee [10:05 A.M.]\n【5】Will the pre-orders come out of those?\n\nRaj Agarwal [10:06 A.M.]\n【6】No, they'll be shipped straight to customers' homes.\n\nLeo Bangura [10:08 A.M.]\n【7】That's a relief. 【8】Last time, people who had pre-ordered picked theirs up in the store, and we had nothing left for walk-ins.\n\nHannah Banerjee [10:09 A.M.]\n【9】What about the cases? Customers always want them on the first day.\n\nRaj Agarwal [10:11 A.M.]\n【10】They're on a separate truck. It may not arrive until Saturday.\n\nLeo Bangura [10:12 A.M.]\n【11】Then I'll put a sign by the counter.\n\nHannah Banerjee [10:14 A.M.]\nGood idea. 【12】Let's also offer a discount on cases to anyone who buys a phone this weekend.\n\nRaj Agarwal [10:15 A.M.]\n【13】I'll check with the marketing department about whether we can do that.\n\nLeo Bangura [10:16 A.M.]\n【14】If we can, I'll add it to the sign.",
      "bodyJp": "Hannah Banerjee [午前10時2分]\n【1】新しい電話が金曜日に発売されますが、ネットではもう300件の予約注文が入っています。【2】各店舗には何台来る見込みですか。\n\nRaj Agarwal [午前10時4分]\n【3】倉庫から木曜日に、各店舗へ40台ずつ送ります。【4】中心街の店には80台です。\n\nHannah Banerjee [午前10時5分]\n【5】予約注文の分は、その中から出すのですか。\n\nRaj Agarwal [午前10時6分]\n【6】いいえ、予約分はお客様のご自宅へ直接発送されます。\n\nLeo Bangura [午前10時8分]\n【7】ほっとしました。【8】前回は予約したお客様が店で受け取ったので、予約なしで来店したお客様に渡す分が残りませんでした。\n\nHannah Banerjee [午前10時9分]\n【9】ケースはどうですか。お客様はいつも発売初日に欲しがります。\n\nRaj Agarwal [午前10時11分]\n【10】ケースは別のトラックです。土曜日まで届かないかもしれません。\n\nLeo Bangura [午前10時12分]\n【11】それなら、カウンターのそばに掲示を出しておきます。\n\nHannah Banerjee [午前10時14分]\nいい考えですね。【12】今週末に電話を買った人には、ケースを割引することにもしましょう。\n\nRaj Agarwal [午前10時15分]\n【13】それができるかどうか、マーケティング部に確認します。\n\nLeo Bangura [午前10時16分]\n【14】できるなら、掲示に書き足します。",
      "gloss": [
        {
          "w": "go on sale",
          "m": "発売される"
        },
        {
          "w": "pre-order",
          "m": "予約注文"
        },
        {
          "w": "location",
          "m": "店舗"
        },
        {
          "w": "ship",
          "m": "~を発送する"
        },
        {
          "w": "relief",
          "m": "安心、ほっとすること"
        },
        {
          "w": "walk-in",
          "m": "予約なしで来る客"
        },
        {
          "w": "separate",
          "m": "別の"
        },
        {
          "w": "check with ~",
          "m": "~に確認する"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "書き手たちはどこで働いていると考えられるか。",
          "correct": "【1】で新しい電話が金曜日に発売され、ネットの予約注文が300件あると話し、【2】【3】で各店舗に何台届くか、【8】で店で受け取る予約客や予約なしで来る客、【12】で電話を買った客へのケースの割引を話し合っている。携帯電話を店舗とネットで売っている会社の社員の会話である。よって、(A)が正解。 go on sale「発売される」 pre-order「予約注文」",
          "choices": [
            {
              "label": "A",
              "jp": "携帯電話会社"
            },
            {
              "label": "B",
              "jp": "看板店",
              "why": "【11】の sign は、Bangura さんが店のカウンターのそばに出す掲示。看板を作る会社の話ではない。"
            },
            {
              "label": "C",
              "jp": "運送会社",
              "why": "【6】の shipped や【10】の truck は、商品を届ける手段の話。3人は届いた電話を売る側である。"
            },
            {
              "label": "D",
              "jp": "マーケティング会社",
              "why": "【13】の the marketing department は、Agarwal さんが確認する社内の別の部署。3人の勤め先ではない。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "Agarwal さんは予約注文された電話について何を示しているか。",
          "correct": "【5】で Banerjee さんが「予約注文の分はその中から出すのか」と聞いている。those は【3】【4】の、各店舗に送られる台数を指す。Agarwal さんは【6】で No, they'll be shipped straight to customers' homes と答えており、予約分は店に届く分とは別に、客の家へ直接送られる。つまり店の在庫からは取られない。よって、(B)が正解。 straight「直接」 supplies「在庫、供給品」",
          "choices": [
            {
              "label": "A",
              "jp": "中心街の店に送られる。",
              "why": "downtown store は【4】で、80台を受け取る店として出てくる。予約分は客の家に直接送られる。"
            },
            {
              "label": "B",
              "jp": "店の在庫からは取られない。"
            },
            {
              "label": "C",
              "jp": "土曜日に届く。",
              "why": "【10】で土曜日まで届かないかもしれないと言っているのは、ケース (They = the cases) のこと。"
            },
            {
              "label": "D",
              "jp": "木曜日に配達される。",
              "why": "【3】で木曜日に届くのは、各店舗に送られる分。予約分がいつ届くかは書かれていない。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "午前10時8分に、Bangura さんが \"That's a relief\" と書いているのは、何を意図していると考えられるか。",
          "correct": "直前の【6】で、予約分は客の家へ直接送られると分かった。続く【8】で Bangura さんは「前回は予約客が店で受け取ったので、予約なしで来た客に渡す分が残らなかった」と書いている。今回は店の在庫が予約に取られないので、予約なしで来た客に売る電話が残る。それで【7】「ほっとした」と言っている。よって、(D)が正解。 walk-in「予約なしで来る客」",
          "choices": [
            {
              "label": "A",
              "jp": "ケースが早く届くことを喜んでいる。",
              "why": "【10】でケースは別便で、土曜日まで届かないかもしれない。しかも【7】はケースの話が出る前の発言である。"
            },
            {
              "label": "B",
              "jp": "もう家に電話を届けなくてよい。",
              "why": "【6】で家に送るのは会社の発送の話。前回 Bangura さんが配達していたという話もない。"
            },
            {
              "label": "C",
              "jp": "今回は予約した人が少ないと思っている。",
              "why": "【1】で予約はすでに300件ある。数が少ないとは誰も言っていない。"
            },
            {
              "label": "D",
              "jp": "予約なしで来た客に渡す電話があると見込んでいる。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "Agarwal さんは次に何をすると考えられるか。",
          "correct": "【12】で Banerjee さんがケースの割引を提案し、【13】で Agarwal さんが I'll check with the marketing department about whether we can do that「それができるか、マーケティング部に確認する」と答えている。the marketing department を another department「別の部署」と言い換えている。よって、(B)が正解。 check with ~「~に確認する」",
          "choices": [
            {
              "label": "A",
              "jp": "電話のケースを追加で注文する",
              "why": "ケースは【10】で別のトラックで届く予定。追加で注文する話は出ていない。"
            },
            {
              "label": "B",
              "jp": "別の部署に連絡する"
            },
            {
              "label": "C",
              "jp": "掲示を出す",
              "why": "【11】【14】で掲示を出すのは Bangura さん。"
            },
            {
              "label": "D",
              "jp": "倉庫に電話する",
              "why": "warehouse は【3】で、各店舗に電話を送る場所として出てくるだけ。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Attention Anchor Freight Staff and Drivers\n\n【1】Beginning on Monday, July 7, the loading docks at our Columbus distribution center will be repaved. 【2】The work will be done in two stages so that the building can stay open. — [1] — 【3】From July 7 to 18, Docks 1 through 6 will be closed, and all trucks will use Docks 7 through 12 on the north side. 【4】From July 21 to August 1, the opposite will apply.\n\n【5】Because fewer docks will be available, drivers must book an arrival time through the Dock Planner app at least 24 hours in advance. — [2] — 【6】Trucks that arrive without a booking may have to wait until a space becomes available.\n\n【7】Staff who normally park in the north lot should use the overflow lot on Clark Road during the first stage. — [3] — 【8】A shuttle van will run between it and the main entrance every fifteen minutes from 5:30 A.M. 【9】We expect some delays, particularly in the mornings. — [4] — 【10】Questions should be directed to the site manager, Omar Aziz, at extension 214.",
      "bodyJp": "Anchor Freight の職員と運転手の皆さんへ\n\n【1】7月7日(月)から、Columbus 物流センターの荷積み場の舗装をやり直します。【2】建物を開けたままにできるよう、工事は2段階に分けて行います。― [1] ―【3】7月7日から18日までは1番から6番の荷積み場を閉鎖し、すべてのトラックは北側の7番から12番を使います。【4】7月21日から8月1日までは、その逆になります。\n\n【5】使える荷積み場が減るため、運転手は少なくとも24時間前までに、Dock Planner アプリで到着時刻を予約しなければなりません。― [2] ―【6】予約なしで到着したトラックは、場所が空くまで待たなければならないことがあります。\n\n【7】ふだん北側の駐車場に車を停めている職員は、第1段階のあいだ、Clark Road の予備駐車場を使ってください。― [3] ―【8】そこと正面入口のあいだを、午前5時30分から15分おきにシャトルバンが走ります。【9】特に朝は多少の遅れが予想されます。― [4] ―【10】ご質問は、現場責任者の Omar Aziz (内線214) までお寄せください。",
      "gloss": [
        {
          "w": "loading dock",
          "m": "荷積み場"
        },
        {
          "w": "distribution center",
          "m": "物流センター"
        },
        {
          "w": "repave",
          "m": "~を舗装し直す"
        },
        {
          "w": "stage",
          "m": "段階"
        },
        {
          "w": "the opposite will apply",
          "m": "その逆になる"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "overflow lot",
          "m": "予備の駐車場",
          "star": "★ overflow は「あふれること」。ふだんの駐車場からあふれた分を受ける場所"
        },
        {
          "w": "extension",
          "m": "内線"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "お知らせの目的は何か。",
          "correct": "【1】で7月7日から荷積み場の舗装をやり直すと伝え、【2】【3】【4】で工事の段階ごとに使える荷積み場が変わること、【5】で到着時刻の予約が必要になること、【7】【8】で職員の駐車場とシャトルバンについて説明している。どれも工事のあいだだけの、業務のやり方の変更である。よって、(C)が正解。 temporary「一時的な」 operations「業務」",
          "choices": [
            {
              "label": "A",
              "jp": "駐車場の開設を知らせること",
              "why": "【7】の overflow lot は、工事のあいだ使う予備の駐車場。新しく開く駐車場の話ではない。"
            },
            {
              "label": "B",
              "jp": "新しい現場責任者を紹介すること",
              "why": "Omar Aziz さんは【10】で、問い合わせ先として名前が出るだけ。"
            },
            {
              "label": "C",
              "jp": "業務の一時的な変更を説明すること"
            },
            {
              "label": "D",
              "jp": "運転手に新しいアプリを試すよう頼むこと",
              "why": "【5】で Dock Planner アプリは、予約のために必ず使うもの (must)。試してほしいと頼んでいるのではない。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "7月24日には、トラックはどこで荷を降ろすべきか。",
          "correct": "【3】で第1段階 (7月7日-18日) は1番から6番を閉じ、7番から12番を使う。【4】で第2段階 (7月21日-8月1日) は the opposite will apply「その逆になる」。7月24日は第2段階に入っているので、7番から12番が閉じ、1番から6番を使うことになる。よって、(A)が正解。 the opposite「逆」 apply「当てはまる」",
          "choices": [
            {
              "label": "A",
              "jp": "1番から6番の荷積み場"
            },
            {
              "label": "B",
              "jp": "7番から12番の荷積み場",
              "why": "第1段階の使い方。【4】の the opposite を読み落とすと選んでしまう。"
            },
            {
              "label": "C",
              "jp": "北側の駐車場",
              "why": "【7】の north lot は、職員がふだん車を停める場所。荷を降ろす場所ではない。"
            },
            {
              "label": "D",
              "jp": "Clark Road",
              "why": "【7】で、職員が使う予備の駐車場がある通り。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "シャトルバンについて何が示されているか。",
          "correct": "【8】に A shuttle van will run between it and the main entrance every fifteen minutes from 5:30 A.M. とある。it は【7】の the overflow lot on Clark Road を指す。予備の駐車場と建物の正面入口を結んで走るので、駐車場と建物をつなぐ。よって、(D)が正解。 shuttle「往復便」 main entrance「正面入口」",
          "choices": [
            {
              "label": "A",
              "jp": "運転手を7番から12番の荷積み場へ運ぶ。",
              "why": "【7】【8】は、駐車場を移る職員のための話。トラックの運転手を荷積み場へ運ぶのではない。"
            },
            {
              "label": "B",
              "jp": "第2段階のあいだだけ走る。",
              "why": "【7】で予備の駐車場を使うのは the first stage「第1段階」のあいだ。"
            },
            {
              "label": "C",
              "jp": "午前5時に走り始める。",
              "why": "【8】に from 5:30 A.M. とあり、5時30分から。"
            },
            {
              "label": "D",
              "jp": "駐車場と建物を結ぶ。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "[1]、[2]、[3]、[4]と記載された箇所のうち、次の文が入るのに最もふさわしいのはどれか。「そうした者は、ゲートで優先される。」",
          "correct": "挿入文の Those that do「そうする者たち」の do は、前に出てきた動詞の繰り返しを避けたもの。[2]の直前の【5】に drivers must book an arrival time ... at least 24 hours in advance とあるので、Those that do = 到着時刻を予約したトラック(運転手)となり、ゲートで優先されるという流れになる。直後の【6】「予約なしで来たトラックは待つことがある」とも対になる。よって、(B)が正解。 priority「優先」 book「~を予約する」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "直前の【2】は、工事を2段階で行うという話。do が受ける行動がない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "直前の【7】は職員の駐車場の話。駐車場を使う職員がゲートで優先される、ではつながらない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "直前の【9】は、朝の遅れの見込み。do が指す行動がない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "Baird Textile Mill\nShift Exchange Request\n\n【1】Employees who wish to exchange shifts must give this form to their supervisor at least three days before the earlier of the two shifts. 【2】Both employees must sign. 【3】Exchanges between departments are not permitted, and no exchange may result in more than six working days in a row.\n\nEmployee 1: Carmen Acosta\n【4】Department: Weaving\n【5】Shift given up: Thursday, October 9, 6:00 A.M.-2:00 P.M.\n\nEmployee 2: Marcus Bello\n【6】Department: Weaving\n【7】Shift given up: Saturday, October 11, 2:00 P.M.-10:00 P.M.\n\nReason for request: 【8】I have a dental appointment on Thursday morning. 【9】Marcus has agreed to work my shift, and I will take his Saturday shift in return.\n\nSignatures: Carmen Acosta, Marcus Bello\n【10】Date submitted: October 7\n\nFOR SUPERVISOR USE ONLY\nApproved: [X] Yes   [ ] No\nComments: 【11】This arrived late. 【12】I am approving it only because Marcus told me in person that he is available that morning. 【13】Please follow the rule next time. — H. Banks",
      "bodyJp": "Baird Textile Mill\nシフト交換申請書\n\n【1】シフトの交換を希望する従業員は、2つのシフトのうち早いほうの少なくとも3日前までに、この用紙を上司に提出しなければなりません。【2】両方の従業員の署名が必要です。【3】部署間の交換は認められず、交換によって6日を超えて連続で勤務することになってはいけません。\n\n従業員1: Carmen Acosta\n【4】部署: 織布\n【5】手放すシフト: 10月9日(木)午前6時-午後2時\n\n従業員2: Marcus Bello\n【6】部署: 織布\n【7】手放すシフト: 10月11日(土)午後2時-午後10時\n\n申請の理由: 【8】木曜日の朝に歯医者の予約があります。【9】Marcus が私のシフトに入ることに同意してくれたので、代わりに私が彼の土曜日のシフトに入ります。\n\n署名: Carmen Acosta、Marcus Bello\n【10】提出日: 10月7日\n\n上司記入欄\n承認: [X] はい   [ ] いいえ\nコメント: 【11】届くのが遅れています。【12】Marcus がその朝は空いていると直接言ってくれたので、今回に限り承認します。【13】次回は決まりを守ってください。― H. Banks",
      "gloss": [
        {
          "w": "exchange shifts",
          "m": "シフトを交換する"
        },
        {
          "w": "supervisor",
          "m": "上司、監督者"
        },
        {
          "w": "the earlier of the two",
          "m": "2つのうち早いほう"
        },
        {
          "w": "permit",
          "m": "~を認める、許可する"
        },
        {
          "w": "in a row",
          "m": "連続して"
        },
        {
          "w": "give up",
          "m": "~を手放す"
        },
        {
          "w": "in return",
          "m": "お返しに、代わりに"
        },
        {
          "w": "in person",
          "m": "直接、本人が"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "用紙に決まりとして書かれていないものは何か。",
          "correct": "用紙の印刷部分にある決まりは、【1】2つのシフトのうち早いほうの3日前までに上司へ提出すること (A)、【2】両方が署名すること (C)、【3】部署間の交換はできないこと (D)、それに6日を超えて連続で働かないこと。人事部が確認するという決まりはどこにもなく、【1】で用紙を受け取るのは supervisor「上司」である。よって、(B)が正解。 permit「~を認める」",
          "choices": [
            {
              "label": "A",
              "jp": "前もって提出しなければならない。",
              "why": "【1】の at least three days before に書かれている。"
            },
            {
              "label": "B",
              "jp": "人事部の確認を受けなければならない。"
            },
            {
              "label": "C",
              "jp": "両方の従業員が署名しなければならない。",
              "why": "【2】に Both employees must sign とある。"
            },
            {
              "label": "D",
              "jp": "従業員は同じ部署でなければならない。",
              "why": "【3】に Exchanges between departments are not permitted とあり、部署をまたぐ交換はできない。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "用紙は何日までに提出されるべきだったか。",
          "correct": "【1】で提出期限は the earlier of the two shifts「2つのシフトのうち早いほう」の少なくとも3日前。【5】で Acosta さんのシフトは10月9日、【7】で Bello さんのシフトは10月11日なので、早いほうは9日。その3日前は10月6日である。【10】で実際に提出したのは7日で、【11】で上司も遅れたと書いている。よって、(A)が正解。 at least「少なくとも」",
          "choices": [
            {
              "label": "A",
              "jp": "10月6日"
            },
            {
              "label": "B",
              "jp": "10月7日",
              "why": "【10】の実際に提出した日。上司は【11】で This arrived late と書いている。"
            },
            {
              "label": "C",
              "jp": "10月8日",
              "why": "遅いほうの11日から3日さかのぼった日。the earlier を読み落とすと選んでしまう。"
            },
            {
              "label": "D",
              "jp": "10月9日",
              "why": "早いほうのシフトの当日。3日前までに出す決まりなので遅すぎる。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "Acosta さんについて何が示唆されているか。",
          "correct": "【9】に I will take his Saturday shift in return「代わりに私が彼の土曜日のシフトに入る」とある。his は Marcus (Bello さん) のこと。【7】で Bello さんが手放すシフトは Saturday, October 11, 2:00 P.M.-10:00 P.M.。Acosta さんは土曜日の午後から夜にかけて働くことになるので、週末の夜に勤務する。よって、(D)が正解。 in return「代わりに」",
          "choices": [
            {
              "label": "A",
              "jp": "歯医者の予約は土曜日である。",
              "why": "【8】に on Thursday morning とあり、木曜日の朝。"
            },
            {
              "label": "B",
              "jp": "10月6日より前に用紙を出した。",
              "why": "【10】で提出日は10月7日。"
            },
            {
              "label": "C",
              "jp": "Bello さんとは違う部署で働いている。",
              "why": "【4】【6】で2人とも Weaving「織布」の部署。"
            },
            {
              "label": "D",
              "jp": "週末の夜に勤務する。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "申請はなぜ承認されたのか。",
          "correct": "上司の Banks さんが記入欄の【12】に I am approving it only because Marcus told me in person that he is available that morning と書いている。同僚の Bello さんが、その朝は空いていると直接伝えたから承認された。Marcus を a coworker、told me that he is available を confirmed his availability と言い換えている。よって、(B)が正解。 in person「直接」 availability「都合がつくこと」",
          "choices": [
            {
              "label": "A",
              "jp": "上司が土曜日にもっと人手を必要としていた。",
              "why": "上司の記入欄に、人手が足りないという話はない。"
            },
            {
              "label": "B",
              "jp": "同僚が都合がつくことを確認した。"
            },
            {
              "label": "C",
              "jp": "期限どおりに提出された。",
              "why": "【11】に This arrived late とあり、遅れて届いた。"
            },
            {
              "label": "D",
              "jp": "Acosta さんが歯医者からの書類を持ってきた。",
              "why": "【8】に歯医者の予約は書かれているが、それを証明する書類の話はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nBlossom Street Flowers\nFresh Flowers for Your Workplace\n\n【1】Brighten your reception area, meeting rooms, and front desk with our weekly office service. 【2】Our designers deliver new arrangements every Monday morning and take the old ones away at no extra charge.\n\n| 【3】Plan | Arrangements per week | Monthly price |\n| Desk | 2 small | $120 |\n| Lobby | 1 large, 2 small | $260 |\n| Floor | 2 large, 4 small | $480 |\n\n【4】Every plan includes a free seasonal arrangement for your reception desk in December. 【5】Businesses that sign a twelve-month contract receive one month of service free. 【6】Extra arrangements for special events are available with three business days' notice, at $35 for each small one and $70 for each large one.\n\nCall 503-555-0128 or visit www.blossomstreetflowers.com/office.\n\n[DOCUMENT 2]\nTo: orders@blossomstreetflowers.com\nFrom: Grace Ahn <gahn@arboraccounting.com>\nDate: March 3\nSubject: Our flower service\n\nHello,\n\n【7】Our firm has received flowers from you every week for the past six months, and our clients frequently comment on them. 【8】At the moment, we receive one large arrangement for our lobby and two small ones for our meeting rooms. I am writing about two changes.\n\n【9】First, we are taking over the floor above ours on April 1, so we will have two reception areas. 【10】From that date, we would like to switch to the plan that has twice as many large arrangements as our current one. 【11】We are also ready to sign a twelve-month contract this time.\n\n【12】Second, we are hosting a dinner for our clients on Thursday, March 20. 【13】We would like three extra large arrangements for the dining tables, delivered on the morning of the event. 【14】Please confirm that this is possible.\n\nThank you,\n\nGrace Ahn\nOffice Manager, Arbor Accounting",
      "bodyJp": "[文書1]\nBlossom Street Flowers\n職場に新鮮な花を\n\n【1】週1回のオフィス向けサービスで、受付、会議室、フロントデスクを明るくしませんか。【2】毎週月曜日の朝に当店のデザイナーが新しいアレンジメントをお届けし、古いものは追加料金なしで引き取ります。\n\n| 【3】プラン | 1週間のアレンジメント | 月額 |\n| Desk | 小2つ | 120ドル |\n| Lobby | 大1つ、小2つ | 260ドル |\n| Floor | 大2つ、小4つ | 480ドル |\n\n【4】どのプランにも、12月には受付用の季節のアレンジメントが無料で付きます。【5】12か月契約を結んだ事業者には、1か月分のサービスが無料になります。【6】特別な催しのための追加のアレンジメントは、3営業日前までのご連絡で承ります。料金は小1つ35ドル、大1つ70ドルです。\n\n503-555-0128 にお電話いただくか、www.blossomstreetflowers.com/office をご覧ください。\n\n[文書2]\n宛先: orders@blossomstreetflowers.com\n差出人: Grace Ahn <gahn@arboraccounting.com>\n日付: 3月3日\n件名: 花のサービスについて\n\nこんにちは。\n\n【7】当社はこの半年間、毎週そちらから花を届けていただいており、お客様からもよく花のことを話題にしていただいています。【8】現在は、ロビー用に大きいアレンジメントを1つ、会議室用に小さいものを2つ受け取っています。2つの変更についてご連絡します。\n\n【9】1つめに、4月1日から当社の上の階も使うことになり、受付が2か所になります。【10】その日から、今のプランの2倍の数の大きいアレンジメントがあるプランに切り替えたいと思います。【11】また、今回は12か月契約を結ぶつもりです。\n\n【12】2つめに、3月20日(木)にお客様をお招きして夕食会を開きます。【13】食卓用に大きいアレンジメントを追加で3つ、当日の朝に届けていただきたいと思います。【14】可能かどうかご確認ください。\n\nよろしくお願いします。\n\nGrace Ahn\n総務部長、Arbor Accounting",
      "gloss": [
        {
          "w": "arrangement",
          "m": "(花の)アレンジメント、生け花"
        },
        {
          "w": "at no extra charge",
          "m": "追加料金なしで"
        },
        {
          "w": "seasonal",
          "m": "季節の"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "notice",
          "m": "事前の連絡、予告"
        },
        {
          "w": "take over ~",
          "m": "~を(新たに)使い始める、引き継ぐ"
        },
        {
          "w": "switch to ~",
          "m": "~に切り替える"
        },
        {
          "w": "host",
          "m": "(催し)を主催する"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "広告はサービスについて何を示しているか。",
          "correct": "文書1の広告の【2】に Our designers deliver new arrangements every Monday morning and take the old ones away at no extra charge とある。古いアレンジメントは追加料金なしで引き取られる。take the old ones away を Old arrangements are removed と、at no extra charge を for free と言い換えている。よって、(C)が正解。 take away「~を持ち去る」 at no extra charge「追加料金なしで」",
          "choices": [
            {
              "label": "A",
              "jp": "12月にだけ提供される。",
              "why": "【4】の12月は、季節のアレンジメントが無料で付く月。サービス自体は毎週ある。"
            },
            {
              "label": "B",
              "jp": "客が自分でアレンジメントをデザインする。",
              "why": "【2】で作って届けるのは店のデザイナー。"
            },
            {
              "label": "C",
              "jp": "古いアレンジメントは無料で引き取られる。"
            },
            {
              "label": "D",
              "jp": "配達は毎週金曜日に行われる。",
              "why": "【2】に every Monday morning とあり、毎週月曜日の朝。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "Arbor Accounting について何が示されているか。",
          "correct": "文書2のメールの【9】に we are taking over the floor above ours on April 1, so we will have two reception areas とある。4月1日から上の階も使い、受付が2か所になる。使う場所が広がることを occupy more space「より多くの場所を使う」と言い換えている。よって、(D)が正解。 take over「~を使い始める」 occupy「~を使う、占める」",
          "choices": [
            {
              "label": "A",
              "jp": "4月1日に夕食会を開く。",
              "why": "【12】で夕食会は3月20日。4月1日は上の階を使い始める日。"
            },
            {
              "label": "B",
              "jp": "花について苦情を受けたことがある。",
              "why": "【7】の comment on them は、客が花のことを話題にするという意味で、好意的な話。comment を「苦情」と取ると引っかかる。"
            },
            {
              "label": "C",
              "jp": "1年間サービスを利用してきた。",
              "why": "【7】に for the past six months とあり、半年。12か月は【11】のこれから結ぶ契約の長さ。"
            },
            {
              "label": "D",
              "jp": "まもなく、より多くの場所を使う。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Arbor Accounting は4月1日以降、毎月いくら払うと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のメールの【8】で、今は大きいアレンジメント1つと小さいもの2つを受け取っている。これは文書1の広告の【3】の表で Lobby プラン ($260) に当たる。【10】でその2倍の数の大きいアレンジメントがあるプランに切り替えたいとあり、表で大きいものが2つなのは Floor プランで、月額 $480。【11】で12か月契約を結ぶが、【5】の特典は1か月分が無料になるだけで、月額は変わらない。よって、(B)が正解。 twice as many ~ as ...「…の2倍の数の~」",
          "choices": [
            {
              "label": "A",
              "jp": "260ドル",
              "why": "今の Lobby プランの月額。4月1日からは切り替える。"
            },
            {
              "label": "B",
              "jp": "480ドル"
            },
            {
              "label": "C",
              "jp": "520ドル",
              "why": "twice as many を料金の2倍と読み、$260 × 2 とした額。2倍になるのは大きいアレンジメントの数である。"
            },
            {
              "label": "D",
              "jp": "740ドル",
              "why": "今の Lobby プランと Floor プランを足した額。切り替えなので両方は払わない。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "夕食会のための追加のアレンジメントは、いくらかかると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のメールの【13】で、大きいアレンジメントを追加で3つ頼んでいる。文書1の広告の【6】では、追加のアレンジメントは大きいもの1つ $70。$70 × 3 = $210 になる。【6】の3営業日前までの連絡という条件も、3月3日のメールで3月20日の夕食会なので満たしている。よって、(C)が正解。 extra「追加の」",
          "choices": [
            {
              "label": "A",
              "jp": "105ドル",
              "why": "小さいアレンジメントの $35 で3つ分を数えた額。頼んだのは大きいもの。"
            },
            {
              "label": "B",
              "jp": "140ドル",
              "why": "大きいもの2つ分の額。【9】の受付2か所や Floor プランの「大2つ」の数につられると選んでしまう。"
            },
            {
              "label": "C",
              "jp": "210ドル"
            },
            {
              "label": "D",
              "jp": "245ドル",
              "why": "大きいもの3つに小さいもの1つ分の $35 を足した額。頼んだのは大きいものだけ。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Ahn さんは店に何をするよう頼んでいるか。",
          "correct": "文書2のメールの【13】で、夕食会の食卓用に大きいアレンジメントを3つ、当日の朝に届けてほしいと書き、【14】で Please confirm that this is possible「可能かどうか確認してほしい」と頼んでいる。催しのための配達ができるか確認を求めている。よって、(B)が正解。 confirm「~を確認する」",
          "choices": [
            {
              "label": "A",
              "jp": "3月20日に花を片付ける",
              "why": "3月20日は【12】の夕食会の日で、【13】で花を届けてほしい日。片付けの話ではない。"
            },
            {
              "label": "B",
              "jp": "催しのための配達を確認する"
            },
            {
              "label": "C",
              "jp": "月額を下げる",
              "why": "値下げを頼む文はない。"
            },
            {
              "label": "D",
              "jp": "4月1日までに契約書を送る",
              "why": "【11】で12か月契約を結ぶつもりだと伝えているだけで、契約書を送ってほしいとは頼んでいない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nOffice Cleaning Services\n\nhttps://www.aceofficecleaning.com/services\nHome | Services | Pricing | Contact\n\n【1】Ace Office Cleaning has kept workplaces in the Phoenix area spotless since 2009. 【2】All of our employees are fully insured and pass a background check before they are hired.\n\n| 【3】Service | Visits | Weekly price per 1,000 sq. ft. |\n| Basic | Once a week | $90 |\n| Standard | Twice a week | $160 |\n| Premium | Every weekday | $350 |\n\n【4】The Standard and Premium services include window cleaning once a month. 【5】Carpet shampooing can be added to any service and is free once a year with Premium. 【6】All work is done after 6:00 P.M. so that your daily operations are not interrupted. 【7】New customers pay half price for their first week.\n\n[DOCUMENT 2]\nCustomer Reviews: Ace Office Cleaning\n\n【8】Posted by: Samuel Boyd, Boyd Dental Clinic\nDate: September 14\nRating: 4 out of 5\n\n【9】We hired Ace when our clinic moved into a 2,000-square-foot space in May. 【10】The crew comes twice a week, and our waiting room has never looked better. 【11】Patients notice the windows first, so I was pleased that those are cleaned as part of our plan. 【12】The only issue was the first evening, when the team arrived at 5:30 while my last patient was still in my chair. 【13】The manager apologized and gave us a credit for that visit. 【14】I would recommend Ace to any medical office, although I wish carpet cleaning were included at our level of service.",
      "bodyJp": "[文書1]\nオフィス清掃サービス\n\nhttps://www.aceofficecleaning.com/services\nホーム | サービス | 料金 | お問い合わせ\n\n【1】Ace Office Cleaning は2009年から、Phoenix 地域の職場をしみ一つない状態に保ってきました。【2】当社の従業員は全員が保険に加入しており、採用前に身元調査を受けています。\n\n| 【3】サービス | 訪問 | 1,000平方フィートあたりの週の料金 |\n| Basic | 週1回 | 90ドル |\n| Standard | 週2回 | 160ドル |\n| Premium | 平日毎日 | 350ドル |\n\n【4】Standard と Premium のサービスには、月1回の窓の清掃が含まれます。【5】じゅうたんの洗浄はどのサービスにも追加でき、Premium では年1回無料です。【6】お客様の日々の業務を妨げないよう、作業はすべて午後6時以降に行います。【7】新規のお客様は、最初の1週間は半額です。\n\n[文書2]\nお客様のレビュー: Ace Office Cleaning\n\n【8】投稿者: Samuel Boyd、Boyd Dental Clinic\n日付: 9月14日\n評価: 5点中4点\n\n【9】5月に当院が2,000平方フィートの場所に移ったときに、Ace を頼みました。【10】作業班は週2回来て、待合室はこれまでになくきれいです。【11】患者さんはまず窓に目が行くので、窓の清掃がプランに含まれているのはうれしいことでした。【12】唯一の問題は最初の晩で、最後の患者さんがまだ私の診療椅子に座っている5時30分に、作業班が来てしまいました。【13】責任者が謝罪し、その回の分を差し引いてくれました。【14】どの医療機関にも Ace を勧めたいと思いますが、私たちのサービスの段階にじゅうたんの清掃が含まれていればよかったと思います。",
      "gloss": [
        {
          "w": "spotless",
          "m": "しみ一つない、とても清潔な"
        },
        {
          "w": "insured",
          "m": "保険に加入している"
        },
        {
          "w": "background check",
          "m": "身元調査"
        },
        {
          "w": "sq. ft.",
          "m": "平方フィート (square feet)",
          "star": "★ 1,000平方フィートは約93平方メートル"
        },
        {
          "w": "shampoo",
          "m": "(じゅうたん)を洗浄する"
        },
        {
          "w": "interrupt",
          "m": "~を妨げる、中断させる"
        },
        {
          "w": "crew",
          "m": "作業班"
        },
        {
          "w": "credit",
          "m": "(請求額からの)差し引き、返金分"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "Ace Office Cleaning について何が示されているか。",
          "correct": "文書1の Web ページの【2】に All of our employees ... pass a background check before they are hired とある。従業員は採用前に身元調査を受けている。employees を workers と、pass a background check before they are hired を are checked before hiring と言い換えている。よって、(A)が正解。 background check「身元調査」",
          "choices": [
            {
              "label": "A",
              "jp": "従業員は採用前に確認を受けている。"
            },
            {
              "label": "B",
              "jp": "営業時間中に清掃する。",
              "why": "【6】に All work is done after 6:00 P.M. とあり、客の業務を妨げないよう午後6時以降に作業する。"
            },
            {
              "label": "C",
              "jp": "すべての客のじゅうたんを洗浄する。",
              "why": "【5】でじゅうたんの洗浄は追加で頼むもの。無料になるのは Premium で年1回だけ。"
            },
            {
              "label": "D",
              "jp": "2019年に営業を始めた。",
              "why": "【1】に since 2009 とあり、2009年から。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "レビューの第1段落・5行目にある \"issue\" に最も意味が近いのは",
          "correct": "文書2のレビューの【12】に The only issue was the first evening, when the team arrived at 5:30 while my last patient was still in my chair とある。作業班が早く来すぎて、まだ患者がいたという困ったできごとが続き、【13】では責任者が謝っている。この issue は「問題、困ったこと」なので、problem が最も近い。よって、(D)が正解。 issue「問題」",
          "choices": [
            {
              "label": "A",
              "jp": "話題",
              "why": "issue には「論点、話題」の意味もあるが、ここは謝罪が必要になった困りごとのこと。"
            },
            {
              "label": "B",
              "jp": "(雑誌などの)号、版",
              "why": "雑誌の「号」の意味の issue から連想させる語。"
            },
            {
              "label": "C",
              "jp": "発売、発表",
              "why": "切手や声明を「発行する」という意味の issue から連想させる語。"
            },
            {
              "label": "D",
              "jp": "問題"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Boyd さんは誰だと考えられるか。",
          "correct": "文書2のレビューの【8】で Boyd Dental Clinic として投稿し、【12】に my last patient was still in my chair「最後の患者がまだ私の(診療)椅子にいた」とある。歯科医院で、自分の椅子で患者を診ている人なので、歯科医だと考えられる。よって、(D)が正解。 dental clinic「歯科医院」 patient「患者」",
          "choices": [
            {
              "label": "A",
              "jp": "窓拭き作業員",
              "why": "【11】で窓は掃除される側。窓の清掃はプランに含まれた Ace の仕事。"
            },
            {
              "label": "B",
              "jp": "清掃の作業班の一員",
              "why": "【10】の The crew comes は、Ace の作業班が医院に来るということ。Boyd さんは頼んだ客の側。"
            },
            {
              "label": "C",
              "jp": "建物の所有者",
              "why": "【9】に2,000平方フィートの場所に移ったとあるだけで、建物の持ち主かどうかは書かれていない。"
            },
            {
              "label": "D",
              "jp": "歯科医"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Boyd さんの医院は、通常の1週間のサービスにいくら払っていると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のレビューの【10】で作業班は週2回来ており、【11】で窓の清掃がプランに含まれている。文書1の Web ページの【3】の表で週2回は Standard で、【4】で Standard には窓の清掃が含まれるので合う。Standard は1,000平方フィートあたり週 $160。【9】で医院は2,000平方フィートなので、$160 × 2 = $320 になる。よって、(C)が正解。 per「~あたり」",
          "choices": [
            {
              "label": "A",
              "jp": "160ドル",
              "why": "1,000平方フィートあたりの料金。医院の広さ (2,000平方フィート) を掛け忘れると選んでしまう。"
            },
            {
              "label": "B",
              "jp": "180ドル",
              "why": "Basic ($90) を週2回分と考えた額。Basic は週1回のサービスで、窓の清掃も含まれない。"
            },
            {
              "label": "C",
              "jp": "320ドル"
            },
            {
              "label": "D",
              "jp": "700ドル",
              "why": "Premium ($350) で計算した額。Premium は平日毎日のサービスで、医院は週2回。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "医院のサービスの最初の1週間について何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書1の Web ページの【7】に New customers pay half price for their first week とある。文書2のレビューの【9】で、医院は5月に新しく Ace を頼んだ客なので、最初の1週間は半額だったと考えられる。half price を a reduced rate「割り引いた料金」と言い換えている。さらに【13】で初日の分は差し引かれている。よって、(B)が正解。 reduced「割り引かれた」 rate「料金」",
          "choices": [
            {
              "label": "A",
              "jp": "じゅうたんの洗浄が含まれていた。",
              "why": "【14】で I wish carpet cleaning were included と、含まれていればよかったと書いている。"
            },
            {
              "label": "B",
              "jp": "割り引いた料金で請求された。"
            },
            {
              "label": "C",
              "jp": "平日毎日行われた。",
              "why": "【10】で作業班は週2回来る。平日毎日は Premium。"
            },
            {
              "label": "D",
              "jp": "午後6時に始まった。",
              "why": "【12】で初日は5時30分に来てしまった。午後6時は【6】の本来の作業開始時刻。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nTo: Spring course participants\nFrom: Teresa Bates <tbates@averycollege.edu>\nDate: March 30\nSubject: Room changes\n\nDear participants,\n\n【1】Because of construction work in Hollis Hall, all evening courses that were scheduled to meet there will move to the Kerr Library building beginning the week of April 6. 【2】The attached schedule shows the new rooms. 【3】Courses held in other buildings are not affected.\n\n【4】Please note that the Kerr Library parking lot is reserved for staff until 6:00 P.M. 【5】Participants who arrive before that time should use Lot C, a ten-minute walk away. 【6】After 6:00 P.M., anyone may park in the library lot.\n\n【7】In addition, the Tuesday course in business writing has been shortened by one week, as the instructor will be attending a conference. 【8】Participants in that course will receive a refund for the canceled class.\n\nTeresa Bates\nProgram Coordinator\n\n[DOCUMENT 2]\nAvery College School of Continuing Education\nSpring Evening Courses (from April 6)\n\n| Course | Day | Time | Room |\n| 【9】Business Writing | Tuesday | 5:30-7:30 P.M. | Kerr Library 204 |\n| 【10】Spreadsheet Basics | Tuesday | 6:30-8:30 P.M. | Morgan Hall 110 |\n| 【11】Public Speaking | Wednesday | 6:00-8:00 P.M. | Kerr Library 115 |\n| 【12】Introduction to Marketing | Thursday | 5:45-7:45 P.M. | Kerr Library 115 |\n| 【13】Project Management | Thursday | 7:00-9:00 P.M. | Kerr Library 310 |\n\n【14】All courses meet once a week for six weeks. 【15】The fee for each course is $240.\n\n[DOCUMENT 3]\nCarlos Andrade (4:52 P.M.)\n【16】I just left the office, and traffic is heavy, so I'll miss the start of class. 【17】Could you save me a seat? 【18】Remember, we're in the library now, on the second floor. 【19】I won't get there before the staff parking ends anyway, so I'll use the library lot.\n\nMia Becker (4:55 P.M.)\nSure. See you there.",
      "bodyJp": "[文書1]\n宛先: 春期講座の受講者の皆さん\n差出人: Teresa Bates <tbates@averycollege.edu>\n日付: 3月30日\n件名: 教室の変更\n\n受講者の皆さん\n\n【1】Hollis Hall の工事のため、同館で開かれる予定だった夜の講座はすべて、4月6日の週から Kerr Library の建物に移ります。【2】新しい教室は添付の予定表のとおりです。【3】ほかの建物で開かれる講座に変更はありません。\n\n【4】Kerr Library の駐車場は、午後6時まで職員専用ですのでご注意ください。【5】それより前に着く受講者は、徒歩10分の C 駐車場を使ってください。【6】午後6時以降は、どなたでも図書館の駐車場に停められます。\n\n【7】また、火曜日のビジネスライティング講座は、講師が学会に出席するため1週短くなります。【8】この講座の受講者には、休講になる1回分を返金します。\n\nTeresa Bates\nプログラム・コーディネーター\n\n[文書2]\nAvery College 社会人教育部\n春期 夜間講座 (4月6日から)\n\n| 講座 | 曜日 | 時間 | 教室 |\n| 【9】ビジネスライティング | 火曜日 | 午後5:30-7:30 | Kerr Library 204 |\n| 【10】表計算の基礎 | 火曜日 | 午後6:30-8:30 | Morgan Hall 110 |\n| 【11】人前で話す技術 | 水曜日 | 午後6:00-8:00 | Kerr Library 115 |\n| 【12】マーケティング入門 | 木曜日 | 午後5:45-7:45 | Kerr Library 115 |\n| 【13】プロジェクト管理 | 木曜日 | 午後7:00-9:00 | Kerr Library 310 |\n\n【14】どの講座も週1回、6週間行います。【15】受講料は各講座240ドルです。\n\n[文書3]\nCarlos Andrade (午後4時52分)\n【16】今会社を出たところだけど、道が混んでいて、授業の始まりに間に合いそうにない。【17】席を取っておいてもらえる?【18】忘れないでね、今は図書館の2階だよ。【19】どうせ職員用の駐車時間が終わる前には着かないから、図書館の駐車場を使うよ。\n\nMia Becker (午後4時55分)\nいいよ。じゃあ向こうで。",
      "gloss": [
        {
          "w": "participant",
          "m": "受講者、参加者"
        },
        {
          "w": "construction work",
          "m": "工事"
        },
        {
          "w": "be reserved for ~",
          "m": "~専用である"
        },
        {
          "w": "shorten",
          "m": "~を短くする"
        },
        {
          "w": "refund",
          "m": "返金"
        },
        {
          "w": "continuing education",
          "m": "社会人教育、生涯教育"
        },
        {
          "w": "save ~ a seat",
          "m": "~のために席を取っておく"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "メールの目的は何か。",
          "correct": "文書1のメールの【1】で、Hollis Hall の工事のため、そこで開かれる予定だった夜の講座がすべて4月6日の週から Kerr Library の建物に移ると知らせ、【2】で新しい教室は添付の予定表で示すと書いている。件名も Room changes「教室の変更」。講座の場所が変わることを知らせるメールである。よって、(B)が正解。 location「場所」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい講師を紹介すること",
              "why": "【7】で講師は学会に出るため1回休むだけ。新しい講師の話はない。"
            },
            {
              "label": "B",
              "jp": "場所の変更を知らせること"
            },
            {
              "label": "C",
              "jp": "新しい駐車料金を説明すること",
              "why": "【4】-【6】は駐車場を使える時間の話で、料金は出てこない。"
            },
            {
              "label": "D",
              "jp": "受講者に早めに登録するよう頼むこと",
              "why": "登録を求める文はない。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "予定表は Project Management について何を示しているか。",
          "correct": "文書2の予定表の【13】で、Project Management は Thursday, 7:00-9:00 P.M.。ほかの講座は【9】-【12】で遅くとも午後8時30分に終わるので、午後9時に終わるこの講座がいちばん遅くまで続く。よって、(C)が正解。 end「終わる」",
          "choices": [
            {
              "label": "A",
              "jp": "Morgan Hall で開かれる。",
              "why": "【10】の Morgan Hall 110 は Spreadsheet Basics の教室。Project Management は Kerr Library 310。"
            },
            {
              "label": "B",
              "jp": "ほかの講座より受講料が高い。",
              "why": "【15】でどの講座も $240 で同じ。"
            },
            {
              "label": "C",
              "jp": "ほかの講座より終わるのが遅い。"
            },
            {
              "label": "D",
              "jp": "火曜日に開かれる。",
              "why": "【13】で木曜日。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Andrade さんの授業は何時に始まると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメッセージの【18】で、Andrade さんの教室は「今は図書館の2階」。文書2の予定表で Kerr Library の教室は 204、115、310 で、2階は200番台の204。204を使うのは【9】の火曜日の Business Writing だけで、始まるのは午後5時30分。【16】で4時52分に会社を出て、【19】で6時前には着かないと言っているので、始まりに間に合わないという話とも合う。よって、(A)が正解。 miss the start「始まりに遅れる」",
          "choices": [
            {
              "label": "A",
              "jp": "午後5時30分"
            },
            {
              "label": "B",
              "jp": "午後5時45分",
              "why": "【12】の Introduction to Marketing の開始時刻。この講座の教室は Kerr Library 115 で、2階ではない。"
            },
            {
              "label": "C",
              "jp": "午後6時",
              "why": "【6】で図書館の駐車場をだれでも使えるようになる時刻。【11】の Public Speaking も6時開始だが、教室は115。"
            },
            {
              "label": "D",
              "jp": "午後6時30分",
              "why": "【10】の Spreadsheet Basics の開始時刻だが、教室は Morgan Hall で図書館ではない。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Andrade さんはいくら返金されると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。前の問題のとおり、文書3と文書2から Andrade さんの講座は火曜日の Business Writing である。文書1のメールの【7】で、この講座は講師が学会に出るため1週短くなり、【8】で休講の1回分が返金される。文書2の【14】【15】で講座は6週間で $240 なので、1回分は $240 ÷ 6 = $40 になる。よって、(B)が正解。 refund「返金」 canceled class「休講の回」",
          "choices": [
            {
              "label": "A",
              "jp": "0ドル",
              "why": "返金があるのは Business Writing の受講者だけ。Andrade さんがほかの講座の受講者だと考えると選んでしまう。"
            },
            {
              "label": "B",
              "jp": "40ドル"
            },
            {
              "label": "C",
              "jp": "200ドル",
              "why": "残る5回分の受講料。返されるのは休講の1回分だけ。"
            },
            {
              "label": "D",
              "jp": "240ドル",
              "why": "【15】の講座の全額。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Andrade さんは Becker さんに何をするよう頼んでいるか。",
          "correct": "文書3のメッセージの【17】に Could you save me a seat?「席を取っておいてもらえる?」とある。save me a seat を Keep a place for him「彼のために場所を取っておく」と言い換えている。よって、(B)が正解。 save「~を取っておく」",
          "choices": [
            {
              "label": "A",
              "jp": "別の駐車場に停める",
              "why": "【19】は Andrade さん自身が図書館の駐車場を使うという話。Becker さんへの頼みではない。"
            },
            {
              "label": "B",
              "jp": "彼のために場所を取っておく"
            },
            {
              "label": "C",
              "jp": "講師に彼が病気だと伝える",
              "why": "【16】で遅れる理由は道の混雑。病気の話はない。"
            },
            {
              "label": "D",
              "jp": "授業まで車に乗せる",
              "why": "【16】で Andrade さんはすでに会社を出て、自分で向かっている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nCanadian Rockies by Rail\n\nhttps://www.arrowtravel.com/rockies\nHome | Tours | Groups | About Us\n\n【1】Six days and five nights from Vancouver to Banff aboard a scenic train, with two nights in Jasper along the way.\n\n| 【2】Departure | Return | Price per person |\n| June 8 | June 13 | $2,150 |\n| July 13 | July 18 | $2,480 |\n| August 17 | August 22 | $2,480 |\n| 【3】September 21 | September 26 | $1,990 |\n\n【4】The price includes rail travel, hotels, breakfasts, and a guided tour of Lake Louise. 【5】A single-room supplement of $450 applies to travelers who do not share a room. 【6】Book at least 90 days before departure and save $150 per person. 【7】A deposit of $500 per person is due at the time of booking, and the balance is due 45 days before departure.\n\n[DOCUMENT 2]\nArrow Travel\nTour Booking Form\n\nName: Helen Ambrose\nPhone: 604-555-0147\nTour: Canadian Rockies by Rail\n【8】Dates: [ ] June 8-13   [ ] July 13-18   [ ] August 17-22   [X] September 21-26\n【9】Number of travelers: 2\n【10】Room type: [X] Shared   [ ] Single\n【11】Date of booking: June 15\n\nSpecial requests: 【12】My husband walks with a cane, so we would like rooms close to an elevator if possible. 【13】We will also be celebrating our anniversary on the last night of the trip.\n\n[DOCUMENT 3]\nTo: Helen Ambrose <hambrose@shoremail.com>\nFrom: Jacob Adler <jadler@arrowtravel.com>\nDate: June 17\nSubject: Your Rockies booking\n\nDear Ms. Ambrose,\n\nThank you for booking our rail tour. 【14】I have received your deposit, and I am pleased to confirm that you qualify for our early booking discount. 【15】Your balance will be due on August 7.\n\n【16】I have passed your requests on to our hotel partners. 【17】All rooms on the elevator side of the Jasper hotel are already taken, but the hotel has offered you a ground-floor room at no additional cost. 【18】On your final night, which you will spend in Banff, the hotel will place a small cake in your room.\n\n【19】Please note that the Lake Louise tour now begins at 7:30 A.M. rather than 9:00 A.M. 【20】If you would prefer a later start, a second group will leave at 10:00 A.M.\n\nBest regards,\n\nJacob Adler",
      "bodyJp": "[文書1]\n鉄道で巡るカナディアン・ロッキー\n\nhttps://www.arrowtravel.com/rockies\nホーム | ツアー | 団体 | 会社案内\n\n【1】景色のよい列車に乗って Vancouver から Banff まで行く6日間5泊の旅。途中、Jasper に2泊します。\n\n| 【2】出発 | 帰着 | 1人あたりの料金 |\n| 6月8日 | 6月13日 | 2,150ドル |\n| 7月13日 | 7月18日 | 2,480ドル |\n| 8月17日 | 8月22日 | 2,480ドル |\n| 【3】9月21日 | 9月26日 | 1,990ドル |\n\n【4】料金には、鉄道の移動、ホテル、朝食、ガイド付きの Lake Louise 見学が含まれます。【5】部屋を相部屋にしない方には、1人部屋の追加料金450ドルがかかります。【6】出発の90日以上前にご予約いただくと、1人150ドルお安くなります。【7】ご予約の際に1人500ドルの手付金をお支払いいただき、残金は出発の45日前までにお支払いいただきます。\n\n[文書2]\nArrow Travel\nツアー予約用紙\n\n氏名: Helen Ambrose\n電話: 604-555-0147\nツアー: 鉄道で巡るカナディアン・ロッキー\n【8】日程: [ ] 6月8日-13日   [ ] 7月13日-18日   [ ] 8月17日-22日   [X] 9月21日-26日\n【9】旅行者の人数: 2\n【10】部屋の種類: [X] 相部屋   [ ] 1人部屋\n【11】予約日: 6月15日\n\n特別な希望: 【12】夫が杖をついて歩くので、できればエレベーターに近い部屋をお願いします。【13】また、旅行の最後の夜に結婚記念日のお祝いをする予定です。\n\n[文書3]\n宛先: Helen Ambrose <hambrose@shoremail.com>\n差出人: Jacob Adler <jadler@arrowtravel.com>\n日付: 6月17日\n件名: ロッキーのご予約\n\nAmbrose 様\n\n鉄道ツアーをご予約いただき、ありがとうございます。【14】手付金を受け取りました。早期予約割引の対象となることをお知らせいたします。【15】残金のお支払い期限は8月7日です。\n\n【16】ご希望は提携先のホテルに伝えました。【17】Jasper のホテルのエレベーター側の部屋はすでにすべて埋まっていますが、ホテルから追加料金なしで1階の部屋をご用意できるとのことです。【18】Banff でお過ごしになる最後の夜には、ホテルがお部屋に小さなケーキを置いてくれます。\n\n【19】なお、Lake Louise の見学は、午前9時ではなく午前7時30分に始まるようになりました。【20】遅い時間の出発をご希望の場合は、2つめの組が午前10時に出発します。\n\nよろしくお願いいたします。\n\nJacob Adler",
      "gloss": [
        {
          "w": "scenic",
          "m": "景色のよい"
        },
        {
          "w": "supplement",
          "m": "追加料金"
        },
        {
          "w": "share a room",
          "m": "相部屋にする"
        },
        {
          "w": "balance",
          "m": "残金"
        },
        {
          "w": "cane",
          "m": "杖"
        },
        {
          "w": "qualify for ~",
          "m": "~の対象になる、資格がある"
        },
        {
          "w": "pass on ~",
          "m": "~を伝える"
        },
        {
          "w": "ground-floor",
          "m": "1階の",
          "star": "★ イギリスやカナダでは ground floor が1階、first floor が2階になることが多い"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "ツアーの料金に含まれているものは何か。",
          "correct": "文書1の Web ページの【4】に The price includes rail travel, hotels, breakfasts, and a guided tour of Lake Louise とある。料金に含まれるのは鉄道、ホテル、朝食、Lake Louise の見学。breakfasts を Morning meals と言い換えている。よって、(A)が正解。 include「~を含む」",
          "choices": [
            {
              "label": "A",
              "jp": "朝食"
            },
            {
              "label": "B",
              "jp": "1人部屋",
              "why": "【5】で1人部屋には $450 の追加料金がかかる。"
            },
            {
              "label": "C",
              "jp": "列車での夕食",
              "why": "【4】に含まれるのは朝食だけで、夕食はどこにも書かれていない。"
            },
            {
              "label": "D",
              "jp": "Vancouver への航空便",
              "why": "【1】で Vancouver は列車の出発地。飛行機の話はない。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Ambrose さんはツアーに合計でいくら払うと考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書2の用紙の【8】で日程は9月21日-26日、【9】で2人、【10】で相部屋。文書1の【3】で9月の料金は1人 $1,990。【11】で予約日は6月15日で、出発の9月21日の90日以上前なので、【6】により1人 $150 安くなる。文書3のメールの【14】でも早期予約割引の対象と確認されている。($1,990 − $150) × 2 = $3,680。よって、(A)が正解。 in total「合計で」",
          "choices": [
            {
              "label": "A",
              "jp": "3,680ドル"
            },
            {
              "label": "B",
              "jp": "3,980ドル",
              "why": "割引前の $1,990 × 2 の額。【14】で割引の対象と確認されている。"
            },
            {
              "label": "C",
              "jp": "4,130ドル",
              "why": "割引後の $3,680 に1人部屋の追加料金 $450 を足した額。【10】で相部屋を選んでいるので、追加料金はかからない。"
            },
            {
              "label": "D",
              "jp": "4,660ドル",
              "why": "7月か8月の $2,480 から $150 を引いて2人分にした額。用紙で選ばれているのは9月の日程。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Ambrose さんは何日に部屋でケーキを見つけると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書3のメールの【18】に On your final night, which you will spend in Banff, the hotel will place a small cake in your room とあり、ケーキは最後の夜に置かれる。文書2の用紙の【8】で日程は9月21日-26日、文書1の【1】でツアーは6日間5泊。26日は帰着日なので、泊まる最後の夜は9月25日である。よって、(C)が正解。 final night「最後の夜」",
          "choices": [
            {
              "label": "A",
              "jp": "9月21日",
              "why": "出発日で、最初の夜。"
            },
            {
              "label": "B",
              "jp": "9月24日",
              "why": "5泊のうち4泊目の夜。最後の夜ではない。"
            },
            {
              "label": "C",
              "jp": "9月25日"
            },
            {
              "label": "D",
              "jp": "9月26日",
              "why": "【8】の日程の最終日だが、帰着日。6日間5泊なので、26日の夜はツアーに含まれない。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Ambrose さんは手付金としていくら払ったと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書1の Web ページの【7】に A deposit of $500 per person is due at the time of booking とあり、手付金は1人 $500。文書2の用紙の【9】で旅行者は2人なので、$500 × 2 = $1,000 になる。文書3の【14】で Adler さんも手付金を受け取ったと伝えている。よって、(C)が正解。 deposit「手付金」 per person「1人あたり」",
          "choices": [
            {
              "label": "A",
              "jp": "450ドル",
              "why": "【5】の1人部屋の追加料金。"
            },
            {
              "label": "B",
              "jp": "500ドル",
              "why": "1人分の手付金。per person を見落とすと選んでしまう。"
            },
            {
              "label": "C",
              "jp": "1,000ドル"
            },
            {
              "label": "D",
              "jp": "1,840ドル",
              "why": "割引後の1人分のツアー料金 ($1,990 − $150)。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Lake Louise の見学について何が示されているか。",
          "correct": "文書3のメールの【19】で、Lake Louise の見学は午前9時ではなく午前7時30分に始まるようになったとあり、【20】に If you would prefer a later start, a second group will leave at 10:00 A.M. と続く。7時30分の組と10時の組の2つの時間から選べる。よって、(B)が正解。 prefer「~のほうを好む」",
          "choices": [
            {
              "label": "A",
              "jp": "最終日にだけ行われる。",
              "why": "何日目に見学するかはどこにも書かれていない。"
            },
            {
              "label": "B",
              "jp": "2つの異なる時間に参加できる。"
            },
            {
              "label": "C",
              "jp": "今は午前9時に始まる。",
              "why": "【19】に rather than 9:00 A.M. とあり、9時は以前の開始時刻。"
            },
            {
              "label": "D",
              "jp": "一部の客には追加料金がかかる。",
              "why": "【4】で Lake Louise の見学はツアー料金に含まれている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nSolar Installer Grows as City Rebate Nears End\n\n【1】FRESNO (October 3)—Arc Solar Installations has hired fifteen new workers to meet the demand created by the city's solar rebate program. 【2】Under the program, homeowners receive 20 percent of the cost of a new solar system, up to a maximum of $4,000. 【3】However, the rebate applies only to systems that are completed by December 31, when the program ends. 【4】A system counts as completed only after it passes a final city inspection.\n\n【5】\"Our phones haven't stopped ringing since August,\" said company founder Amit Bakshi. 【6】A typical job now takes approximately six weeks from contract to inspection, compared with three weeks last spring. 【7】Mr. Bakshi advises homeowners to sign contracts by mid-November to be safe.\n\n【8】Arc Solar began as a two-person business in 2014 and now has crews in four counties.\n\n[DOCUMENT 2]\nTo: service@arcsolar.com\nFrom: Olivia Barry <obarry@inboxnow.com>\nDate: January 12\nSubject: City rebate\n\nHello,\n\n【9】I signed my contract with Arc Solar on November 3, and your crew finished installing my panels on December 18. 【10】The final inspection took place on January 9. 【11】Today I learned that the city has rejected my rebate application.\n\n【12】I chose your company partly because Mr. Baptiste, who visited my home to give me a price estimate, told me that I would qualify. 【13】Could someone please explain what happened?\n\nOlivia Barry\n\n[DOCUMENT 3]\nLocal Business Reviews: Arc Solar Installations\n\nPosted by: Olivia Barry\nDate: February 20\nRating: 4 out of 5\n\n【14】Arc Solar's crew was polite and tidy, and my panels have produced more power than promised. 【15】I lowered my rating by one star because of a misunderstanding over the city rebate. 【16】To its credit, the company admitted that its staff had given me wrong information. 【17】It then paid me the full amount the city would have given me for my $24,000 system. 【18】I would still recommend Arc, but get any promises in writing.",
      "bodyJp": "[文書1]\n市の払い戻し制度の終了を前に、太陽光パネル設置業者が成長\n\n【1】フレズノ(10月3日)―― Arc Solar Installations は、市の太陽光発電払い戻し制度によって生まれた需要に応えるため、新たに15人の作業員を雇った。【2】この制度では、住宅所有者は新しい太陽光発電装置の費用の20パーセントを、最大4,000ドルまで受け取れる。【3】ただし、払い戻しの対象は、制度が終わる12月31日までに完成した装置だけである。【4】装置が完成したと見なされるのは、市の最終検査に合格してからである。\n\n【5】「8月から電話が鳴りやみません」と、創業者の Amit Bakshi 氏は話した。【6】現在、通常の工事は契約から検査まで約6週間かかり、昨年の春の3週間と比べて長くなっている。【7】Bakshi 氏は、住宅所有者に、安全のため11月中旬までに契約するよう勧めている。\n\n【8】Arc Solar は2014年に2人の会社として始まり、今では4つの郡に作業班を持っている。\n\n[文書2]\n宛先: service@arcsolar.com\n差出人: Olivia Barry <obarry@inboxnow.com>\n日付: 1月12日\n件名: 市の払い戻し\n\nこんにちは。\n\n【9】私は11月3日に Arc Solar と契約し、そちらの作業班が12月18日にパネルの設置を終えました。【10】最終検査は1月9日に行われました。【11】今日、市が私の払い戻しの申請を却下したと知りました。\n\n【12】私がそちらの会社を選んだのは、見積もりのために家に来た Baptiste さんが、払い戻しを受けられると言ったことも理由の1つです。【13】何があったのか、どなたか説明していただけますか。\n\nOlivia Barry\n\n[文書3]\n地元企業のレビュー: Arc Solar Installations\n\n投稿者: Olivia Barry\n日付: 2月20日\n評価: 5点中4点\n\n【14】Arc Solar の作業班は礼儀正しくて作業もきれいで、パネルは約束よりも多くの電力を生み出している。【15】評価を星1つ下げたのは、市の払い戻しをめぐる行き違いがあったからだ。【16】評価すべき点として、会社は社員が私に間違った情報を伝えたことを認めた。【17】そして、私の24,000ドルの装置に対して市が出すはずだった全額を払ってくれた。【18】今でも Arc を勧めるが、約束はどんなものでも書面でもらっておくこと。",
      "gloss": [
        {
          "w": "rebate",
          "m": "払い戻し、還付金"
        },
        {
          "w": "demand",
          "m": "需要"
        },
        {
          "w": "up to a maximum of ~",
          "m": "最大~まで"
        },
        {
          "w": "final inspection",
          "m": "最終検査"
        },
        {
          "w": "county",
          "m": "郡"
        },
        {
          "w": "price estimate",
          "m": "見積もり"
        },
        {
          "w": "to one's credit",
          "m": "評価すべきことに、立派なことに"
        },
        {
          "w": "in writing",
          "m": "書面で"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "Arc Solar について何が示されているか。",
          "correct": "文書1の記事の【8】に Arc Solar began as a two-person business in 2014 and now has crews in four counties とある。2人の会社として始まり、今は4つの郡に作業班を持っている。【1】でさらに15人を新しく雇っている。創業時から大きくなっているので、has grown since it was founded と言える。見出しの Solar Installer Grows も同じことを表している。よって、(A)が正解。 found「~を創業する」",
          "choices": [
            {
              "label": "A",
              "jp": "創業以来、成長している。"
            },
            {
              "label": "B",
              "jp": "10月に電話が増え始めた。",
              "why": "【5】に since August とあり、8月から。10月3日は記事の日付。"
            },
            {
              "label": "C",
              "jp": "パネルの無料清掃を行っている。",
              "why": "清掃のサービスはどこにも出てこない。"
            },
            {
              "label": "D",
              "jp": "ほとんどの工事を3週間で終える。",
              "why": "【6】で3週間は昨年の春のこと。今は約6週間かかる。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Barry さんの払い戻しの申請は、なぜ却下されたと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書1の記事の【3】で払い戻しの対象は12月31日までに完成した装置だけで、【4】で完成と見なされるのは市の最終検査に合格してから。文書2のメールの【10】で Barry さんの最終検査は1月9日に行われている。【9】で設置は12月18日に終わっていたが、検査が期限を過ぎていたので、完成とは見なされなかった。よって、(A)が正解。 deadline「期限」 pass inspection「検査に合格する」",
          "choices": [
            {
              "label": "A",
              "jp": "装置が期限後に検査に合格した。"
            },
            {
              "label": "B",
              "jp": "11月中旬より後に契約した。",
              "why": "【9】で契約は11月3日で、【7】の11月中旬より前。"
            },
            {
              "label": "C",
              "jp": "装置の費用が市の認める額を超えていた。",
              "why": "【2】の上限 $4,000 は払い戻し額の上限。装置の費用に上限はない。"
            },
            {
              "label": "D",
              "jp": "パネルが1月に設置された。",
              "why": "【9】で設置は12月18日に終わっている。1月は検査の月。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "Baptiste さんは誰だと考えられるか。",
          "correct": "文書2のメールの【12】に Mr. Baptiste, who visited my home to give me a price estimate, told me that I would qualify とある。見積もりを出すために家を訪ね、払い戻しを受けられると言って契約につなげた人なので、Arc Solar の営業担当者だと考えられる。文書3の【16】で会社が its staff had given me wrong information と認めていることからも、Baptiste さんが Arc Solar の社員だと分かる。よって、(D)が正解。 price estimate「見積もり」 qualify「対象になる」",
          "choices": [
            {
              "label": "A",
              "jp": "設置作業班の一員",
              "why": "【9】【14】で設置をしたのは crew。Baptiste さんは見積もりに来た人である。"
            },
            {
              "label": "B",
              "jp": "Arc Solar の創業者",
              "why": "【5】で創業者は Amit Bakshi さん。"
            },
            {
              "label": "C",
              "jp": "市の検査官",
              "why": "【10】で検査をするのは市だが、Baptiste さんは家に来て見積もりを出した人。検査官は見積もりを出さない。"
            },
            {
              "label": "D",
              "jp": "Arc Solar の営業担当者"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "Arc Solar は Barry さんにいくら払ったと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のレビューの【17】に It then paid me the full amount the city would have given me for my $24,000 system とあり、市が出すはずだった額を全額払った。文書1の記事の【2】で、払い戻しは費用の20パーセントで、最大 $4,000。$24,000 の20パーセントは $4,800 だが、上限があるので $4,000 になる。よって、(B)が正解。 full amount「全額」 maximum「上限」",
          "choices": [
            {
              "label": "A",
              "jp": "2,400ドル",
              "why": "$24,000 の10パーセントで計算した額。"
            },
            {
              "label": "B",
              "jp": "4,000ドル"
            },
            {
              "label": "C",
              "jp": "4,800ドル",
              "why": "$24,000 の20パーセントそのままの額。【2】の上限 $4,000 を見落とすと選んでしまう。"
            },
            {
              "label": "D",
              "jp": "24,000ドル",
              "why": "【17】の装置の値段。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Barry さんは読者に何をするよう勧めているか。",
          "correct": "文書3のレビューの最後の【18】に get any promises in writing「約束はどんなものでも書面でもらうこと」とある。【12】で口頭の説明を信じて失敗したことからの助言である。get ... in writing を Get written confirmation「書面での確認をもらう」と言い換えている。よって、(A)が正解。 in writing「書面で」",
          "choices": [
            {
              "label": "A",
              "jp": "約束を書面で確認してもらう"
            },
            {
              "label": "B",
              "jp": "作業班を複数持つ会社を選ぶ",
              "why": "【8】の4つの郡の作業班は、記事にある会社の紹介。Barry さんの助言ではない。"
            },
            {
              "label": "C",
              "jp": "設置の前に払い戻しを申請する",
              "why": "申請の時期について勧める文はない。"
            },
            {
              "label": "D",
              "jp": "11月中旬までに契約する",
              "why": "【7】で記事の Bakshi さんが住宅所有者に勧めていること。Barry さんの助言ではない。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_12;
