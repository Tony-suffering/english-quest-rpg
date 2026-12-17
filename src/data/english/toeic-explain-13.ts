/**
 * TOEIC(R) L&R 形式 模試 13 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 13
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_13: ToeicExplain = {
  "id": "toeic-test-13",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "arrange",
          "m": "~を配置する、並べる"
        },
        {
          "w": "so that ~",
          "m": "~するように"
        },
        {
          "w": "feel larger",
          "m": "広く感じられる"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Cruz さんは、その小さなオフィスが広く感じられるように、家具を注意深く配置しました。",
          "correct": "選択肢は care の派生語。主語は Ms. Cruz、述語動詞は arranged、目的語は the furniture で、文の骨組みは空所の前で完成している。完成した文に付け足して、動詞 arranged「配置した」がどのように行われたかを説明するのは副詞。carefully を入れると「家具を注意深く配置した」となり、形も意味も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "注意深く(副詞)"
            },
            {
              "label": "B",
              "jp": "注意深い(形容詞)",
              "why": "形容詞。the furniture の後ろに置いても名詞を修飾できず、arranged を説明することもできない。「注意深い」という意味だけで選ぶと引っかかる。"
            },
            {
              "label": "C",
              "jp": "注意(名詞)、気にかける(動詞)",
              "why": "名詞なら the furniture の後ろに名詞が並ぶだけで文がつながらない。動詞なら述語動詞が2つになる。"
            },
            {
              "label": "D",
              "jp": "気にかけた(動詞の過去形・過去分詞)",
              "why": "arranged と同じ -ed の形なので、並べて読むと自然に見える。しかし述語動詞が2つになり、文が成り立たない。"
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
          "w": "client",
          "m": "顧客、依頼主"
        },
        {
          "w": "fabric sample",
          "m": "布地の見本"
        },
        {
          "w": "one's own ~",
          "m": "自分自身の~",
          "star": "★ own の前には所有格 (my, their など) が来る"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "Dorsey Interiors の顧客は、最初の打ち合わせに自分の布地の見本を持参してもかまいません。",
          "correct": "選択肢は代名詞 they のさまざまな形。空所の後ろは own fabric samples で、own「自分自身の」は所有格の後ろに置いて「~自身の」の意味を作る語。所有格の their を入れると their own fabric samples「自分たち自身の布地の見本」となり、Clients を受けて意味も通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らを(目的格)",
              "why": "bring の目的語の位置なので目的格を選びたくなるが、目的格は own の前に置けない。own の前は所有格。"
            },
            {
              "label": "B",
              "jp": "彼らのもの(所有代名詞)",
              "why": "「彼らのもの」はそれだけで名詞の働きをするので、後ろに own fabric samples を続けられない。"
            },
            {
              "label": "C",
              "jp": "彼らの(所有格)"
            },
            {
              "label": "D",
              "jp": "彼ら自身(再帰代名詞)",
              "why": "「自分の」という意味から「自身」の語に引かれる人を誘う。再帰代名詞は own の前に置けず、名詞を修飾することもできない。"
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
          "w": "agent",
          "m": "(不動産などの)仲介業者、担当者"
        },
        {
          "w": "call O C",
          "m": "O を C だと言う"
        },
        {
          "w": "a short walk away",
          "m": "歩いてすぐの距離に"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "Cooper Realty の担当者は、駅が歩いてすぐなので、そのアパートは便利だと言いました。",
          "correct": "選択肢は全て形容詞で、意味で選ぶ問題。called the apartment ------- は「アパートを~だと言った」という形。理由は because 以下の「駅が歩いてすぐの距離にある」。駅に近いことを理由に言える性質は convenient「便利な」で、「駅が近いので便利だと言った」と理由と結論がつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "便利な"
            },
            {
              "label": "B",
              "jp": "静かな",
              "why": "住まいをほめる語なので入りそうに見えるが、駅に近いことは静かである理由にならない。むしろ逆になりやすい。"
            },
            {
              "label": "C",
              "jp": "広々とした",
              "why": "アパートをほめる定番の語。しかし広さと駅までの距離は関係がなく、because 以下とつながらない。"
            },
            {
              "label": "D",
              "jp": "手ごろな値段の",
              "why": "不動産の話なので値段の語に引かれるが、駅に近いことは安い理由にならない。"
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
          "w": "patient",
          "m": "患者"
        },
        {
          "w": "at least ~",
          "m": "少なくとも~"
        },
        {
          "w": "scheduled appointment time",
          "m": "予約の時刻"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "患者の皆さんは、予約の時刻の少なくとも15分前にお越しください。",
          "correct": "選択肢は全て2語以上で前置詞の働きをする句。空所の前に fifteen minutes、後ろに their scheduled appointment time がある。「予約時刻の15分前に来る」と時間の前後を表す句が入る。prior to「~より前に」は before と同じ意味で、fifteen minutes prior to ~「~の15分前に」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~より前に"
            },
            {
              "label": "B",
              "jp": "~によれば、~に従って",
              "why": "予約や規則の文でよく見る句だが、「予約時刻に従って15分」では時間の前後が言えず、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~と一緒に",
              "why": "物や人を加えるときの句。「予約時刻と一緒に15分」では意味をなさない。"
            },
            {
              "label": "D",
              "jp": "~ではなく、~よりむしろ",
              "why": "2つのものを比べて片方を選ぶ句。予約時刻の代わりに来るという話ではない。"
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
          "w": "rowing machine",
          "m": "ローイングマシン(ボートをこぐ動きの運動器具)"
        },
        {
          "w": "member",
          "m": "会員"
        },
        {
          "w": "by ~",
          "m": "~によって",
          "star": "★ 受け身の文で、動作をする人を示す"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "Cadence Fitness の新しいローイングマシンは、毎朝会員に使われています。",
          "correct": "選択肢は動詞 use のさまざまな形。主語は The new rowing machines で、文には述語動詞が無いので、空所に述語動詞が入る。機械は「使われる」側で、後ろに by members「会員によって」があるので受け身。主語は複数形の machines なので be 動詞は are。are used を入れると「毎朝会員に使われている」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "使っている(-ing形)",
              "why": "-ing 形だけでは述語動詞にならない。また機械は使う側ではなく使われる側。"
            },
            {
              "label": "B",
              "jp": "使われる(受け身・単数)",
              "why": "受け身と気づいた人を誘う形。直前の Cadence Fitness を主語と見ると単数に見えるが、主語は複数の machines なので is は合わない。"
            },
            {
              "label": "C",
              "jp": "使う(能動態)",
              "why": "数は合うが、「機械が会員によって使う」となる。by members があるので受け身が必要。"
            },
            {
              "label": "D",
              "jp": "使われる(受け身・複数)"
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
          "w": "renew",
          "m": "~を更新する"
        },
        {
          "w": "car insurance",
          "m": "自動車保険"
        },
        {
          "w": "for most of ~",
          "m": "~の大半の間"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "Das さんは、3月の大半は出張している予定だったので、自動車保険を早めに更新しました。",
          "correct": "選択肢は全て接続詞。空所の前は「保険を早めに更新した」、後ろは「3月の大半は出かけている予定だった」。留守にするから、その前に済ませておいたという関係なので、後ろが前の理由になっている。理由を表す because を入れると意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しない限り",
              "why": "条件を表す接続詞。「出かけない限り早めに更新した」では、留守にすることと早めの更新がつながらない。"
            },
            {
              "label": "B",
              "jp": "だから、それで",
              "why": "因果の向きが逆。so の後ろには結果が来るので、「早めに更新した。だから3月は出かける」となってしまう。"
            },
            {
              "label": "C",
              "jp": "~だけれども",
              "why": "逆接の接続詞。留守にすることと早めの更新は対立していないので、「だけれども」ではつながらない。"
            },
            {
              "label": "D",
              "jp": "~なので"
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
          "w": "wish to ~",
          "m": "~したいと望む"
        },
        {
          "w": "membership",
          "m": "会員資格、会員登録"
        },
        {
          "w": "in person",
          "m": "直接、本人が出向いて"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "会員資格の解約を希望する会員は、スタッフと直接話さなければなりません。",
          "correct": "選択肢は全て動詞の原形で、意味で選ぶ問題。空所の後ろの目的語は their membership「会員資格」。会員資格に対してする動作で、スタッフと直接話す必要がある手続きは cancel「~を解約する」。「会員資格を解約したい会員は、スタッフと直接話さなければならない」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を取り消す、解約する"
            },
            {
              "label": "B",
              "jp": "~を配達する",
              "why": "物を届ける動詞。会員資格は配達するものではない。"
            },
            {
              "label": "C",
              "jp": "~を説明する、描写する",
              "why": "「会員資格について説明したい」と読むと通りそうに見えるが、会員が自分の資格を説明するために直接話す必要はない。"
            },
            {
              "label": "D",
              "jp": "~に出席する",
              "why": "クラスやイベントの話に出てくる語。会員資格に「出席する」ことはできない。"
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
          "w": "make revisions to ~",
          "m": "~に修正を加える"
        },
        {
          "w": "lobby",
          "m": "ロビー"
        },
        {
          "w": "owner",
          "m": "所有者、オーナー"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "デザインチームは、オーナーと打ち合わせをした後、ロビーの計画にいくつか修正を加えました。",
          "correct": "選択肢は revise の派生語と変化形。空所の前の several「いくつかの」は数えられる名詞の複数形を修飾する語で、made several ------- は made の目的語。名詞の複数形 revisions を入れると made several revisions to ~「~にいくつか修正を加えた」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "修正された(過去分詞)",
              "why": "形容詞の働きはできるが、後ろに修飾する名詞が無い。several の後ろには名詞が要る。"
            },
            {
              "label": "B",
              "jp": "修正すること(動名詞)",
              "why": "動名詞は several で数えることができない。また revising の後ろに目的語も無い。"
            },
            {
              "label": "C",
              "jp": "~を修正する(動詞の原形)",
              "why": "made の後ろに動詞の原形を置くと「~させた」の形になるが、several の後ろには置けない。"
            },
            {
              "label": "D",
              "jp": "修正(名詞の複数形)"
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
          "w": "renovation",
          "m": "改装、改修工事"
        },
        {
          "w": "serve meals",
          "m": "食事を出す"
        },
        {
          "w": "main lobby",
          "m": "正面ロビー"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "改装工事の間、Cedar Valley Hospital は正面ロビーで食事を出します。",
          "correct": "選択肢は全て前置詞。空所の後ろは the renovation「改装工事」という1つの出来事で、カンマの後ろは「正面ロビーで食事を出す」。工事中だけいつもと違う場所で食事を出すという関係なので、期間を表す During「~の間」を入れると意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を除いて",
              "why": "Except は文頭で使いにくく、「改装工事を除いて食事を出す」では何の話か分からない。"
            },
            {
              "label": "B",
              "jp": "~の間"
            },
            {
              "label": "C",
              "jp": "(2つのもの)の間に",
              "why": "日本語ではどちらも「~の間」なので During と取り違えやすい。Between は between A and B のように2つのものの間を言い、1つの出来事の期間には使わない。"
            },
            {
              "label": "D",
              "jp": "~に沿って",
              "why": "道や川などの長いものに沿うことを表す。改装工事に沿うことはできない。"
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
          "w": "consultation",
          "m": "相談、カウンセリング"
        },
        {
          "w": "pay nothing",
          "m": "何も払わない、無料である"
        },
        {
          "w": "visit",
          "m": "来店、訪問"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "当スタジオでは無料の相談を行っておりますので、新規のお客様は初回の来店時には何もお支払いいただきません。",
          "correct": "選択肢は全て形容詞で、意味で選ぶ問題。so 以下に「新規の客は初回は何も払わない」とあり、空所を含む前半はその理由にあたる。free「無料の」を入れると「無料の相談があるので、初回は支払いが無い」と理由と結果がつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "短い",
              "why": "相談によく付く語だが、短い相談だからといって無料になるとは限らず、so 以下の理由にならない。"
            },
            {
              "label": "B",
              "jp": "無料の"
            },
            {
              "label": "C",
              "jp": "個別の、内密の",
              "why": "相談を修飾できる語だが、個別に行うことは支払いが無い理由にならない。"
            },
            {
              "label": "D",
              "jp": "詳しい",
              "why": "サービスの宣伝で見かける語。しかし詳しい相談は、むしろ料金がかかりそうで、so 以下とつながらない。"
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
          "w": "by oneself",
          "m": "1人で、自分だけで"
        },
        {
          "w": "floor plan",
          "m": "間取り図、平面図"
        },
        {
          "w": "review",
          "m": "~を見直す、確認する"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "Collins さんは、間取り図を顧客に送る前に、自分1人でそれを確認しました。",
          "correct": "選択肢は代名詞 she のさまざまな形。空所の前は前置詞 by。by oneself で「1人で、自分だけで」という決まった言い方になり、主語 Ms. Collins に合わせると by herself。「自分1人で間取り図を確認した」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼女を(目的格)、彼女の(所有格)",
              "why": "前置詞の後ろなので目的格を選ぶ人を誘う。by her では「(別の人である)彼女によって」になり、主語と同じ人を指せない。"
            },
            {
              "label": "B",
              "jp": "彼女は(主格)",
              "why": "前置詞の後ろに主格は置けない。"
            },
            {
              "label": "C",
              "jp": "彼女自身(再帰代名詞)"
            },
            {
              "label": "D",
              "jp": "彼女のもの(所有代名詞)",
              "why": "by hers では「彼女のものによって」となり、何を指すのか分からない。"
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
          "w": "policy",
          "m": "保険契約、保険証券"
        },
        {
          "w": "cover",
          "m": "(保険が)~を補償する、対象とする"
        },
        {
          "w": "damage caused by ~",
          "m": "~による損害"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "Clearview Insurance の保険は、嵐による損害は補償しますが、洪水による損害は補償しません。",
          "correct": "選択肢は全て動詞の3人称単数現在形で、意味で選ぶ問題。主語は The policy「保険(契約)」、目的語は damage「損害」。保険が損害に対してすることは、その損害を補償の対象にすること。covers を入れると「嵐による損害は補償するが、洪水による損害は補償しない」となり、but not 以下の対比とも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を守る",
              "why": "「保険で守る」という日本語に引かれやすい。しかし protect damage では「損害を守る」になる。守る対象は人や財産で、損害ではない。"
            },
            {
              "label": "B",
              "jp": "(保険が)~を補償する"
            },
            {
              "label": "C",
              "jp": "~を防ぐ",
              "why": "嵐の損害を防ぐと読めそうだが、保険は損害が起きるのを防ぐものではない。また but not 以下とも合わない。"
            },
            {
              "label": "D",
              "jp": "~を修理する",
              "why": "損害の後に修理が来るので連想しやすい。しかし保険契約そのものが修理をするわけではない。"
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
          "w": "be asked to ~",
          "m": "~するよう求められる"
        },
        {
          "w": "hallway",
          "m": "廊下"
        },
        {
          "w": "patient room",
          "m": "病室"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "病室の近くの廊下では、お見舞いの方は静かにお話しくださいますようお願いします。",
          "correct": "選択肢は quiet の派生語と変化形。空所の前は to speak で、speak はここでは目的語を取らない自動詞。動詞 speak を説明して「どのように話すか」を表すのは副詞なので、quietly を入れると「静かに話す」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "静かな(形容詞)",
              "why": "「静かに」と訳したくなるが、形容詞は動詞 speak を修飾できない。"
            },
            {
              "label": "B",
              "jp": "より静かな(形容詞の比較級)",
              "why": "形容詞の比較級なので speak を修飾できない。比べる相手も文中に無い。"
            },
            {
              "label": "C",
              "jp": "静かに(副詞)"
            },
            {
              "label": "D",
              "jp": "静けさ(名詞)",
              "why": "名詞を置くと speak の目的語のようになり、「静けさを話す」という意味になってしまう。"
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
          "w": "applicant",
          "m": "応募者、申請者"
        },
        {
          "w": "incomplete",
          "m": "不完全な、記入漏れのある"
        },
        {
          "w": "contact",
          "m": "~に連絡する"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "書類に記入漏れのある応募者には、当スタッフの者から連絡いたします。",
          "correct": "選択肢は全て関係代名詞。空所の前は先行詞 Applicants、後ろは forms are incomplete で、forms は無冠詞の名詞のまま主語になっている。「応募者の書類が不完全である」と、先行詞と後ろの名詞が「~の」の関係でつながるので、所有格の whose が入る。全体の述語動詞は will be contacted。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(物を受ける関係代名詞)",
              "why": "先行詞が人の Applicants なので which は使えない。後ろの forms と所有の関係を作ることもできない。"
            },
            {
              "label": "B",
              "jp": "(人を受ける目的格の関係代名詞)",
              "why": "後ろの forms are incomplete は主語も補語もそろった文で、目的語が欠けていないので whom は入らない。"
            },
            {
              "label": "C",
              "jp": "(所有格の関係代名詞)"
            },
            {
              "label": "D",
              "jp": "(人を受ける主格の関係代名詞)",
              "why": "先行詞が人なので選びたくなるが、後ろの文にはすでに主語 forms がある。who forms are ~ という形は成り立たない。"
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
          "w": "lead a class",
          "m": "クラスを指導する、担当する"
        },
        {
          "w": "cycling class",
          "m": "サイクリング(エアロバイク)のクラス"
        },
        {
          "w": "be on vacation",
          "m": "休暇中である"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "Dwyer さんが今週休暇中のため、Castro さんが彼の代わりに月曜日のサイクリングクラスを担当します。",
          "correct": "選択肢は全て2語以上で前置詞の働きをする句。Mr. Dwyer は「今週休暇中」と説明されているので、そのクラスに出られない。Castro さんが休みの Dwyer さんの代わりにクラスを受け持つという関係なので、instead of「~の代わりに」が入る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~と同様に、~に加えて",
              "why": "「Dwyer さんと一緒に担当する」となり、休暇中で出られないことと矛盾する。"
            },
            {
              "label": "B",
              "jp": "~より先に、~に先立って",
              "why": "「Dwyer さんより先に担当する」では、休暇中という説明とつながらない。"
            },
            {
              "label": "C",
              "jp": "~の代わりに"
            },
            {
              "label": "D",
              "jp": "~の場合には",
              "why": "後ろには出来事や状況が来る句で、in case of Mr. Dwyer「Dwyer さんの場合」では意味をなさない。"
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
          "w": "because of ~",
          "m": "~のために、~が原因で"
        },
        {
          "w": "response time",
          "m": "応答時間、対応までの時間"
        },
        {
          "w": "than usual",
          "m": "いつもより"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "お電話が多いため、対応までの時間がいつもよりやや長くなる場合があります。",
          "correct": "選択肢は全て副詞で、意味で選ぶ問題。空所の後ろは比較級 longer で、空所には比較級の程度を表す副詞が入る。slightly「わずかに、やや」を入れると slightly longer than usual「いつもよりやや長く」となり、電話が多いという理由ともつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "わずかに、やや"
            },
            {
              "label": "B",
              "jp": "綿密に、密接に",
              "why": "closely は「近くで、注意深く」の意味で、比較級の程度を表すのには使わない。"
            },
            {
              "label": "C",
              "jp": "めったに~ない",
              "why": "否定の意味を持つ語。「めったに長くならない」では、電話が多いという理由と逆になる。"
            },
            {
              "label": "D",
              "jp": "手短に、少しの間",
              "why": "時間の長さに関係する語なので誘われるが、briefly longer「手短に長い」では意味が矛盾する。"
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
          "w": "approved contractor",
          "m": "承認済みの請負業者"
        },
        {
          "w": "update",
          "m": "~を更新する"
        },
        {
          "w": "property manager",
          "m": "不動産管理者"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "承認済みの請負業者の一覧は、毎年1月に不動産管理者によって更新されます。",
          "correct": "選択肢は be 動詞と have のさまざまな形。主語は The list で、of approved contractors は list を後ろから修飾しているだけ。主語の中心は単数の list なので、受け身 ------- updated の be 動詞は is になる。「一覧は毎年1月に更新される」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(be 動詞の原形)",
              "why": "原形の be は、助動詞や to の後ろでなければ述語動詞にならない。"
            },
            {
              "label": "B",
              "jp": "(be 動詞・複数)",
              "why": "直前の contractors が複数形なので、これを主語と見ると選んでしまう。主語の中心は The list で単数。"
            },
            {
              "label": "C",
              "jp": "(have・複数)",
              "why": "have updated なら能動の完了形になり、後ろの by the property manager と合わない。数も単数の list と合わない。"
            },
            {
              "label": "D",
              "jp": "(be 動詞・単数)"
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
          "w": "tenant",
          "m": "入居者、賃借人"
        },
        {
          "w": "unit",
          "m": "(集合住宅の)一戸、部屋"
        },
        {
          "w": "lease",
          "m": "賃貸借契約"
        },
        {
          "w": "both parties",
          "m": "双方、両当事者"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "入居者は、双方が賃貸借契約に署名し次第、部屋に家具を運び込み始めることができます。",
          "correct": "選択肢は全て接続詞。空所の前は「入居者は家具を運び込み始めてよい」、後ろは「双方が契約に署名した」。契約が済んだらそこから運び込みを始められるという時の関係なので、once「いったん~すると、~し次第」が入る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~まで(ずっと)",
              "why": "時を表すので誘われるが、「署名されるまで運び込んでよい」となり、契約前だけ許されるという逆の意味になる。"
            },
            {
              "label": "B",
              "jp": "~し次第、いったん~すると"
            },
            {
              "label": "C",
              "jp": "~しない限り",
              "why": "「署名されない限り運び込んでよい」では、契約が済むと運び込めなくなり、意味が逆になる。"
            },
            {
              "label": "D",
              "jp": "~である一方で",
              "why": "2つの事柄を対比する接続詞。運び込みと署名は対比の関係にない。"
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
          "w": "booking system",
          "m": "予約システム"
        },
        {
          "w": "make O C",
          "m": "O を C にする"
        },
        {
          "w": "far more ~",
          "m": "はるかに~",
          "star": "★ far は比較級を強める"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "病院の新しい予約システムにより、患者にとって予約を取ることがはるかに効率的になりました。",
          "correct": "選択肢は efficient の派生語と変化形。has made scheduling appointments far more ------- は make O C「O を C にする」の形で、O は scheduling appointments「予約を取ること」、空所は C にあたる。O の状態を説明する C には形容詞が入るので、efficient を入れると「予約を取ることがはるかに効率的になった」となる。far more は形容詞の比較級を作っている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "効率的に(副詞)",
              "why": "more の後ろなので副詞の比較級に見えるが、副詞は make O C の C になれない。"
            },
            {
              "label": "B",
              "jp": "効率的な(形容詞)"
            },
            {
              "label": "C",
              "jp": "効率(名詞)",
              "why": "名詞も C になれるが、「予約を取ることが効率そのものになる」となり意味が通らない。far more の後ろにも合わない。"
            },
            {
              "label": "D",
              "jp": "効率(名詞の複数形)",
              "why": "C と同じく名詞。予約を取ることが「効率(複数)」になるという意味にはならない。"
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
          "w": "be nominated for ~",
          "m": "~の候補に挙げられる、ノミネートされる"
        },
        {
          "w": "award",
          "m": "賞"
        },
        {
          "w": "praise",
          "m": "~を称賛する"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "Cho さんは、3つのホテルのロビーでの仕事を顧客に称賛された後、その賞の候補に挙げられました。",
          "correct": "選択肢は全て動詞の過去分詞で、意味で選ぶ問題。空所の後ろは for the award「その賞に」。仕事が称賛された結果、賞に向けてされることは「候補に挙げられる」こと。nominated を入れると be nominated for the award「その賞にノミネートされる」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "異動させられた",
              "why": "人事の文でよく見る語だが、「賞に異動させられる」とは言わない。transfer は to と一緒に部署や場所を表す。"
            },
            {
              "label": "B",
              "jp": "任命された",
              "why": "仕事ぶりが評価されて任命されるという流れには合いそうだが、appoint は役職に就けることで、賞の候補にすることではない。"
            },
            {
              "label": "C",
              "jp": "候補に挙げられた、ノミネートされた"
            },
            {
              "label": "D",
              "jp": "割り当てられた、配属された",
              "why": "assign は仕事や部署を割り当てる語。賞に割り当てられるとは言わない。"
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
          "w": "pause one's account",
          "m": "会員登録を一時停止する、休会する"
        },
        {
          "w": "up to ~",
          "m": "最大~まで"
        },
        {
          "w": "medical reason",
          "m": "医療上の理由"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "会員は、医療上の理由がある場合、最大2か月間会員登録を休止することができます。",
          "correct": "選択肢には接続詞と前置詞が混ざっている。空所の後ろは a medical reason という名詞句だけで、主語と動詞のある節ではない。名詞の前に置けるのは前置詞なので、候補は despite と for。for は理由を表し、for a medical reason で「医療上の理由で」となる。「医療上の理由があれば休会できる」と意味も通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども(接続詞)",
              "why": "接続詞なので後ろに主語と動詞が要る。名詞句だけの a medical reason の前には置けない。"
            },
            {
              "label": "B",
              "jp": "~にもかかわらず(前置詞)",
              "why": "前置詞なので形は合う。しかし「医療上の理由があるにもかかわらず休会できる」では、休会の理由が逆の関係になる。"
            },
            {
              "label": "C",
              "jp": "~の理由で(前置詞)"
            },
            {
              "label": "D",
              "jp": "~なので(接続詞)",
              "why": "「理由」という意味から選びたくなるが、because は接続詞で、名詞句の前に置くなら because of になる。"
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
          "w": "respond to ~",
          "m": "~に応じる、返答する"
        },
        {
          "w": "inquiry",
          "m": "問い合わせ"
        },
        {
          "w": "business day",
          "m": "営業日"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "当社の担当者は全てのお問い合わせに迅速にお答えし、通常は1営業日以内に返答いたします。",
          "correct": "選択肢は prompt の派生語と変化形。主語は Our agents、述語動詞は respond で、respond to ~「~に返答する」は目的語を取らない形。動詞 respond を説明して「どのように返答するか」を表すのは副詞なので、promptly「迅速に」を入れる。後ろの「通常1営業日以内に」ともつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "促された(過去分詞)",
              "why": "過去分詞を置くと「促されて返答する」となり、迅速さを表す後半とつながらない。"
            },
            {
              "label": "B",
              "jp": "迅速な(形容詞)",
              "why": "意味は合うが、形容詞は動詞 respond を修飾できない。"
            },
            {
              "label": "C",
              "jp": "迅速に(副詞)"
            },
            {
              "label": "D",
              "jp": "迅速さ(名詞)",
              "why": "名詞は respond の後ろに置いても働きが無い。respond は目的語を直接取らない。"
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
          "w": "each of ~",
          "m": "~のそれぞれ",
          "star": "★ 動詞は単数で受ける"
        },
        {
          "w": "treatment room",
          "m": "治療室、施術室"
        },
        {
          "w": "be equipped with ~",
          "m": "~が備え付けられている"
        },
        {
          "w": "storage cabinet",
          "m": "収納棚"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "新しい治療室には、それぞれ流しと収納棚が備え付けられています。",
          "correct": "選択肢は動詞 equip のさまざまな形。主語は Each of the new treatment rooms で、文に述語動詞が無いので空所に入る。部屋は設備を「備え付けられる」側なので、be equipped with ~ の受け身になる。主語の中心は Each で単数扱いなので、be 動詞は is。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "備え付けられている(受け身・単数)"
            },
            {
              "label": "B",
              "jp": "~を備え付ける(能動態)",
              "why": "能動態では「部屋が流しを備え付ける」となる。また Each は単数なので、原形の equip とも数が合わない。"
            },
            {
              "label": "C",
              "jp": "備え付けられている(受け身・複数)",
              "why": "直前の rooms が複数形なので選んでしまう人が多い。主語の中心は Each で単数扱い。"
            },
            {
              "label": "D",
              "jp": "備え付けている(-ing形)",
              "why": "-ing 形だけでは述語動詞にならない。"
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
          "w": "accept an offer",
          "m": "申し出を受け入れる"
        },
        {
          "w": "buyer",
          "m": "買い手"
        },
        {
          "w": "property",
          "m": "物件、不動産"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "所有者が金曜日までに申し出を受け入れない限り、買い手はほかの物件を見始めます。",
          "correct": "選択肢は全て接続詞。空所を含む前半は「所有者が金曜日までに申し出を受け入れる」、後半は「買い手はほかの物件を見始める」。申し出が受け入れられればほかを探す必要はないので、受け入れられなかったときにほかの物件を探すという条件の関係になる。Unless「~しない限り」を入れると意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~なので",
              "why": "「申し出を受け入れるので、ほかの物件を探し始める」では、受け入れられたのに別の物件を探すことになり矛盾する。"
            },
            {
              "label": "B",
              "jp": "~かどうか、~であろうとなかろうと",
              "why": "Whether ~ or not の形なら「どちらでも」になるが、それでは受け入れられても探すことになり話が合わない。"
            },
            {
              "label": "C",
              "jp": "~だけれども",
              "why": "「受け入れるけれども、ほかを探し始める」となり、前半と後半のつながりが不自然になる。"
            },
            {
              "label": "D",
              "jp": "~しない限り"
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
          "w": "must not ~",
          "m": "~してはならない"
        },
        {
          "w": "prohibited",
          "m": "禁止された"
        },
        {
          "w": "that morning",
          "m": "その日の朝"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "患者は検査前の12時間は食事をしてはならないので、その日の朝食は禁止されています。",
          "correct": "選択肢は全て形容詞で、意味で選ぶ問題。前半に「検査前12時間は食べてはならない」とあり、so「だから」で結果が続く。食べてはならない時間に朝食が入るので、朝食は「禁止されている」ことになる。prohibited を入れると前半とつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "習慣的な、いつもの",
              "why": "「朝食はいつものこと」と読めるが、食べてはならないという前半の結果にはならない。"
            },
            {
              "label": "B",
              "jp": "禁止された"
            },
            {
              "label": "C",
              "jp": "必須の、義務の",
              "why": "検査や規則の文によく出る語なので選びたくなるが、「朝食が必須」では must not eat と逆の意味になる。"
            },
            {
              "label": "D",
              "jp": "有益な",
              "why": "健康の話から「朝食は体によい」と連想させる語。食事を禁じる前半と矛盾する。"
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
          "w": "ahead of schedule",
          "m": "予定より早く"
        },
        {
          "w": "due to ~",
          "m": "~のおかげで、~が原因で"
        },
        {
          "w": "contractor",
          "m": "請負業者、施工業者"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "改装工事は予定より早く終わりましたが、それは主に施工業者の入念な計画のおかげでした。",
          "correct": "選択肢は large の派生語と変化形。カンマの前で文は完成しており、カンマの後ろは due to ~「~のおかげで」という句。この句を修飾して「主に~のおかげで」と程度を表すのは副詞なので、largely「主に、大部分は」が入る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "より大きい(形容詞の比較級)",
              "why": "形容詞は due to という前置詞句を修飾できない。比べる相手も無い。"
            },
            {
              "label": "B",
              "jp": "大きい(形容詞)",
              "why": "形容詞なので due to の句を修飾できない。「大きく~のおかげ」と日本語で考えると誘われる。"
            },
            {
              "label": "C",
              "jp": "主に、大部分は(副詞)"
            },
            {
              "label": "D",
              "jp": "大きさ(名詞)",
              "why": "名詞を置いても、前の文とも後ろの due to の句ともつながらない。"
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
          "w": "proposal",
          "m": "提案"
        },
        {
          "w": "board",
          "m": "役員会、理事会"
        },
        {
          "w": "vote in favor",
          "m": "賛成票を投じる"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "Dutta さんの提案は満場一致の支持を得て、役員全員が賛成票を投じました。",
          "correct": "選択肢は全て形容詞で、意味で選ぶ問題。カンマの後ろに with every member of the board voting in favor「役員全員が賛成して」とあり、支持の中身を説明している。全員が賛成したことを表す unanimous「満場一致の」を入れると前後がそろう。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "仮の、ためらいがちな",
              "why": "全員が賛成票を投じたという後半と合わない。支持が弱いという意味になる。"
            },
            {
              "label": "B",
              "jp": "段階的な、徐々の",
              "why": "支持が少しずつ集まったという話は無い。投票で全員がそろって賛成している。"
            },
            {
              "label": "C",
              "jp": "部分的な",
              "why": "「一部の支持」では、every member が賛成したことと矛盾する。"
            },
            {
              "label": "D",
              "jp": "満場一致の"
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
          "w": "policyholder",
          "m": "保険契約者"
        },
        {
          "w": "contact details",
          "m": "連絡先"
        },
        {
          "w": "branch office",
          "m": "支店"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "保険契約者は、支店に出向くことなく、オンラインで連絡先を更新できるようになりました。",
          "correct": "選択肢は全て前置詞。空所の後ろは visiting a branch office「支店に出向くこと」という動名詞句。前半の「オンラインで更新できる」と並べると、支店に行かずに済むという関係になる。without -ing「~せずに」を入れると意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の間で(3つ以上)",
              "why": "複数の人や物の中で、という意味の前置詞。動名詞句の前には置けず、意味もつながらない。"
            },
            {
              "label": "B",
              "jp": "~の下に",
              "why": "位置を表す前置詞。「支店に出向くことの下に」では意味をなさない。"
            },
            {
              "label": "C",
              "jp": "~の方へ",
              "why": "方向を表す前置詞。支店の方へ向かう印象から選びたくなるが、visiting の前に置いても意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~せずに"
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
          "w": "relatively",
          "m": "比較的"
        },
        {
          "w": "attract",
          "m": "~を引きつける"
        },
        {
          "w": "because of its location",
          "m": "その立地のために"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "家賃は比較的高いものの、その建物は立地のよさで何人もの入居者を集めています。",
          "correct": "選択肢は全て接続詞。空所を含む前半は「家賃は比較的高い」、後半は「その建物は何人もの入居者を集めている」。家賃が高いのは入居者が集まりにくい事情なので、それでも集まっているという逆接の関係になる。Although「~だけれども」を入れると意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "いったん~すると",
              "why": "「家賃が高くなると入居者が集まった」では、高い家賃が人を引きつけたことになり不自然。"
            },
            {
              "label": "B",
              "jp": "~だけれども"
            },
            {
              "label": "C",
              "jp": "~しない限り",
              "why": "「家賃が高くない限り」と条件にすると、実際に家賃が高いという事実を述べる前半と合わない。"
            },
            {
              "label": "D",
              "jp": "~なので",
              "why": "「家賃が高いので入居者が集まった」となり、理由と結果が逆になる。入居者が集まった理由は後半の because of its location に書かれている。"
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
          "w": "compensate 人 for ~",
          "m": "人に~の報酬を支払う、補償する"
        },
        {
          "w": "overtime hours",
          "m": "時間外労働、残業時間"
        },
        {
          "w": "one and a half times ~",
          "m": "~の1.5倍"
        },
        {
          "w": "regular rate",
          "m": "通常の賃金"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "その病院は、看護師の残業時間に対して、通常の賃金の1.5倍を支払います。",
          "correct": "選択肢は全て動詞の原形で、意味で選ぶ問題。空所の後ろは nurses for overtime hours at one and a half times the regular rate「残業時間について、通常の賃金の1.5倍で看護師に」。compensate 人 for ~ は「人に~の報酬を支払う」という形で、賃金の倍率とも合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を収容する、~の便宜を図る",
              "why": "人を受け入れる意味の語。「看護師を残業のために収容する」では、後ろの賃金の倍率とつながらない。"
            },
            {
              "label": "B",
              "jp": "~を指名する、指定する",
              "why": "看護師を残業に指名すると読むと通りそうだが、at one and a half times the regular rate「通常の1.5倍の賃金で」が支払いの話であることと合わない。"
            },
            {
              "label": "C",
              "jp": "~を評価する",
              "why": "人に対して使える語だが、「残業時間について1.5倍の賃金で評価する」では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~に報酬を支払う、補償する"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "To: Gallery Staff\nFrom: Diane Coates, Operations Manager\nDate: April 2\nSubject: Second-floor gallery\n\n【1】Beginning on April 14, the second-floor gallery of the Castle Hill History Museum will be closed for about three weeks. 【2】Contractors will install new ceiling lights that are less §131§ to old maps and fabrics. §132§ 【3】Visitors will therefore be directed to the east wing during this period. 【4】Please §133§ guests that tours scheduled for those weeks will begin in the main hall instead. §134§, 【5】staff members who usually work on the second floor will be assigned to the front desk. 【6】Updated schedules will be posted in the employee lounge by Friday.",
      "bodyJp": "宛先: 展示室スタッフ各位\n差出人: Diane Coates、運営部長\n日付: 4月2日\n件名: 2階展示室\n\n【1】4月14日から、Castle Hill History Museum の2階展示室は約3週間閉鎖されます。【2】業者が、古い地図や布地に§131§が少ない新しい天井照明を取り付けます。§132§ 【3】そのため、この期間、来館者は東棟へご案内することになります。【4】この数週間に予定されているツアーは、代わりに中央ホールから始まることを、来館者に§133§ください。§134§、【5】ふだん2階で勤務しているスタッフは受付に配置されます。【6】新しい勤務表は、金曜日までに従業員休憩室に掲示されます。",
      "gloss": [
        {
          "w": "operations manager",
          "m": "運営部長"
        },
        {
          "w": "contractor",
          "m": "請負業者、工事業者"
        },
        {
          "w": "install",
          "m": "~を取り付ける、設置する"
        },
        {
          "w": "fabric",
          "m": "布地、織物"
        },
        {
          "w": "direct 人 to ~",
          "m": "人を~へ案内する、誘導する"
        },
        {
          "w": "wing",
          "m": "(建物の)棟、翼"
        },
        {
          "w": "be assigned to ~",
          "m": "~に配置される"
        },
        {
          "w": "employee lounge",
          "m": "従業員休憩室"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は harm の派生語と変化形。【2】の空所は関係代名詞 that の後ろ、are less ------- の位置で、be 動詞の後ろの補語になる。less は形容詞の前に置いて「より~でない」を作る語。形容詞 harmful を入れると be harmful to ~「~に害を与える」の形になり、「古い地図や布地に与える害が少ない照明」と、展示物を守るための工事の話とつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "害された(過去分詞)",
              "why": "are の後ろに置くと受け身になり、「照明が古い地図に害される」という逆の意味になる。"
            },
            {
              "label": "B",
              "jp": "害(名詞)、~を害する(動詞)",
              "why": "are less harm では「照明が害そのものである」になり、形容詞の位置に合わない。動詞として読んでも are の後ろには置けない。"
            },
            {
              "label": "C",
              "jp": "有害に(副詞)",
              "why": "副詞は be 動詞の補語になれない。less の後ろなので比較の語なら何でも入ると考える人を誘う。"
            },
            {
              "label": "D",
              "jp": "有害な(形容詞)"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の後の【3】は「そのため、この期間、来館者は東棟へ案内される」。therefore「そのため」とあるので、空所の文には来館者を東棟へ連れていく理由が書かれていなければならない。(C)「それまでの間、地図のいくつかは東棟で展示される」を入れると、展示物が東棟に移るので来館者もそこへ案内する、という流れができる。until then は2階が再び開くまでを指し、【1】の約3週間とも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "展示室ツアーのチケットは、今ではオンラインで購入できます。",
              "why": "ツアーの話題は【4】に出てくるのでつながって見えるが、チケットの買い方は来館者を東棟へ案内する理由にならない。"
            },
            {
              "label": "B",
              "jp": "博物館の創設者が、1962年に布地の大半を寄贈しました。",
              "why": "直前の fabrics を繰り返しただけの文。布地の来歴は、【3】の therefore が受ける理由にならない。"
            },
            {
              "label": "C",
              "jp": "それまでの間、地図のいくつかは東棟で展示されます。"
            },
            {
              "label": "D",
              "jp": "新しい照明は、昨年東棟で最初に取り付けられました。",
              "why": "east wing と照明の語が両方あるので選びたくなるが、照明が東棟にあることは、来館者を東棟へ案内する理由にならない。見せる物が東棟にあることが必要。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢は全て動詞の原形で、意味と形の両方で選ぶ問題。【4】の空所の後ろは guests that tours ... will begin in the main hall instead で、「人」+「that 節」の2つが続いている。remind 人 that ~ は「人に~ということを念のため伝える」の形で、この並びをそのまま取れる。「ツアーは中央ホールから始まると来館者に伝えてください」となり、意味も通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を発表する、知らせる",
              "why": "意味は近いが、announce は人を直接目的語に取れない。announce to guests that ~ の形になる。"
            },
            {
              "label": "B",
              "jp": "~を説明する",
              "why": "「来館者に説明する」と日本語では自然だが、explain も人を直接目的語に取らず、explain to guests that ~ となる。"
            },
            {
              "label": "C",
              "jp": "(人に)~を念押しする、改めて伝える"
            },
            {
              "label": "D",
              "jp": "~を提案する",
              "why": "suggest も人を直接目的語に取れない。また、決まった変更を伝える場面で「提案する」は意味がずれる。"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は全て文と文をつなぐ副詞句。空所の前では、来館者の案内場所とツアーの開始場所が変わることを述べている。空所の後の【5】は「2階で働くスタッフは受付に配置される」で、閉鎖に伴う変更がもう1つ加わっている。変更を付け足す In addition「さらに、加えて」を入れると流れが通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それにもかかわらず",
              "why": "逆接の語。スタッフの配置換えは前の内容と対立しておらず、「それでも」でつなぐ理由が無い。"
            },
            {
              "label": "B",
              "jp": "例えば",
              "why": "前の文の具体例を示す語。ツアーの開始場所の例としてスタッフの配置が出てくるわけではない。"
            },
            {
              "label": "C",
              "jp": "さもなければ",
              "why": "「そうしないと」という条件の語。案内をしなければスタッフが受付に回される、という関係ではない。"
            },
            {
              "label": "D",
              "jp": "さらに、加えて"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "Dear Ms. Dacosta,\n\n【1】Thank you for returning the signed contract for your guide to walking trails in Vermont. 【2】We are pleased to §135§ that the book will be published next spring. 【3】Our editor, Mr. Clifford, will contact you within two weeks to discuss the first draft. 【4】He will also ask for a list of the photographs you plan to include. 【5】Please note that every image must be §136§ by you or by someone who has given us permission to use it. 【6】Our design team will create the cover, but your §137§ are always welcome. §138§\n\nSincerely,\n\nCarmen Douglas\nAcquisitions Director, Dover Lane Books",
      "bodyJp": "Dacosta 様\n\n【1】バーモント州の遊歩道ガイドの契約書に署名してご返送いただき、ありがとうございます。【2】本が来年の春に出版されることを、喜んで§135§いたします。【3】当社の編集者 Clifford が、2週間以内に初稿についてご相談のためご連絡いたします。【4】Clifford からは、掲載をご予定の写真の一覧もお願いすることになります。【5】全ての画像は、ご本人か、使用の許可を当社にくださった方が§136§ものでなければならない点にご注意ください。【6】表紙は当社のデザインチームが作成しますが、あなたの§137§はいつでも歓迎いたします。§138§\n\n敬具\n\nCarmen Douglas\n企画部長、Dover Lane Books",
      "gloss": [
        {
          "w": "signed contract",
          "m": "署名済みの契約書"
        },
        {
          "w": "walking trail",
          "m": "遊歩道、散策路"
        },
        {
          "w": "first draft",
          "m": "初稿"
        },
        {
          "w": "Please note that ~",
          "m": "~にご注意ください"
        },
        {
          "w": "permission",
          "m": "許可"
        },
        {
          "w": "welcome",
          "m": "歓迎される(形容詞)"
        },
        {
          "w": "acquisitions director",
          "m": "(出版社の)企画部長、版権取得の責任者"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は動詞 confirm のさまざまな形。【2】の空所の前は We are pleased to で、be pleased to ~「喜んで~する」の to は不定詞の to。後ろには動詞の原形が来るので confirm を入れる。「本が来年の春に出版されることを確認いたします」となり、契約書が返送されたという【1】の流れにも合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を確認する(原形)"
            },
            {
              "label": "B",
              "jp": "確認した(過去形・過去分詞)",
              "why": "to の後ろに過去形は置けない。「確認された」という受け身の意味にするなら to be confirmed が必要。"
            },
            {
              "label": "C",
              "jp": "~を確認する(3人称単数現在形)",
              "why": "不定詞の to の後ろは原形。-s の付いた形は置けない。"
            },
            {
              "label": "D",
              "jp": "確認すること(-ing形)",
              "why": "look forward to -ing のように to の後ろに -ing が来る形を覚えている人を誘う。be pleased to の to は不定詞なので原形が来る。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢は全て動詞の過去分詞で、意味で選ぶ問題。【4】で「掲載予定の写真の一覧」の話をしており、【5】の every image はその写真を指す。「あなたか、使用許可をくれた人によって~されたものでなければならない」という条件なので、写真を撮った人のことを言っている。taken を入れると「あなたか、許可をくれた人が撮った写真」となり、許可の話ともつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "印刷された",
              "why": "本の話なので印刷が連想されるが、印刷は出版社がすることで、著者や許可をくれた人がするものではない。"
            },
            {
              "label": "B",
              "jp": "編集された",
              "why": "【3】の editor から連想させる語。しかし写真の使用許可と結びつくのは、編集した人ではなく撮影した人。"
            },
            {
              "label": "C",
              "jp": "撮影された"
            },
            {
              "label": "D",
              "jp": "売られた",
              "why": "写真を売る人から許可を得ると考えると通りそうだが、「あなたが売った写真」では、著者が自分で掲載する写真の説明にならない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "選択肢は suggest の派生語と変化形。【6】の空所の前は所有格 your、後ろは述語動詞 are なので、空所には主語になる名詞が入る。動詞が複数の are なので、名詞の複数形 suggestions を入れると「表紙はデザインチームが作るが、あなたのご提案はいつでも歓迎する」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "提案(名詞の複数形)"
            },
            {
              "label": "B",
              "jp": "提案した(過去形・過去分詞)",
              "why": "所有格 your の後ろには名詞が必要で、動詞の過去形や過去分詞は置けない。"
            },
            {
              "label": "C",
              "jp": "示唆に富む(形容詞)",
              "why": "形容詞は your の後ろで主語にならない。修飾する名詞も後ろに無い。"
            },
            {
              "label": "D",
              "jp": "~を提案する(動詞の原形)",
              "why": "your suggest は「あなたが提案する」と読みたくなるが、所有格の後ろに動詞は置けない。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "空所は手紙の最後の文で、直前の【6】は「表紙はデザインチームが作るが、あなたの提案はいつでも歓迎する」。(D)「秋にはいくつかのデザイン見本をご覧いただけます」を入れると、表紙のデザインに著者の意見を出す機会があることを具体的に伝える文になり、【6】の内容を受けて締めくくれる。秋という時期も、【2】の来年春の出版より前で合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Dover Lane にある当社の書店は毎日営業しています。",
              "why": "差出人の社名 Dover Lane Books と同じ語を使って誘う文。書店の営業日は、表紙の話にも契約の話にもつながらない。"
            },
            {
              "label": "B",
              "jp": "この著者の原稿を審査することをご承諾いただき、ありがとうございます。",
              "why": "Thank you で始まり手紙の締めに見えるが、Dacosta さんは原稿を審査する人ではなく、本を書いた著者本人。"
            },
            {
              "label": "C",
              "jp": "遊歩道のほとんどは4月から10月まで開いています。",
              "why": "本の題材である walking trails から連想させる文。出版社から著者への連絡の中で、遊歩道の開いている時期を伝える理由が無い。"
            },
            {
              "label": "D",
              "jp": "秋には、いくつかのデザイン見本をご覧いただけます。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "【1】CALGARY (May 6) — Cove Radio 101.4 announced today that its morning program, Wake Up Calgary, will be extended by one hour beginning on June 1. 【2】The show will now run from 6:00 A.M. to 10:00 A.M. §139§ 【3】\"Many listeners told us that they wanted us with them for the whole drive to work,\" said station manager Peter Duffy. 【4】The new hour will include a traffic report and §140§ interviews with local business owners. §141§, 【5】the owners of a downtown bakery will appear on the first day. 【6】Host Ana Cardoso, who has led the program since 2019, §142§ all four hours.",
      "bodyJp": "【1】カルガリー(5月6日) — Cove Radio 101.4 は本日、朝の番組 Wake Up Calgary を6月1日から1時間延長すると発表した。【2】番組は今後、午前6時から午前10時まで放送される。§139§ 【3】「多くのリスナーから、通勤で車を運転している間ずっと一緒にいてほしいという声をいただきました」と、局長の Peter Duffy 氏は述べた。【4】新しく加わる1時間には、交通情報と、地元の事業主への§140§インタビューが含まれる。§141§、【5】初日には中心街のパン店の経営者が出演する。【6】2019年から番組を率いている司会者の Ana Cardoso 氏が、4時間全てを§142§。",
      "gloss": [
        {
          "w": "extend",
          "m": "~を延長する"
        },
        {
          "w": "run",
          "m": "(番組などが)続く、放送される"
        },
        {
          "w": "the whole drive to work",
          "m": "車での通勤の間ずっと"
        },
        {
          "w": "station manager",
          "m": "(放送局の)局長"
        },
        {
          "w": "traffic report",
          "m": "交通情報"
        },
        {
          "w": "business owner",
          "m": "事業主、店の経営者"
        },
        {
          "w": "host",
          "m": "司会者"
        },
        {
          "w": "lead a program",
          "m": "番組を率いる、担当する"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "空所の後の【3】は、局長の「多くのリスナーから、通勤の間ずっと一緒にいてほしいと言われた」という発言。延長の理由がリスナーの声だと述べている。(B)「この変更は、最近行ったリスナーへの調査に応えたものだ」を入れると、調査で出た声を【3】の発言が具体的に示す流れになる。The change は【1】【2】の番組の延長を指す。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "夜の番組も1時間短縮されます。",
              "why": "時間の変更の話なのでつながって見えるが、夜の番組の短縮は、続く【3】のリスナーの声とつながらない。"
            },
            {
              "label": "B",
              "jp": "この変更は、最近行ったリスナーへの調査に応えたものです。"
            },
            {
              "label": "C",
              "jp": "市の中心部の交通状況は昨年から改善しています。",
              "why": "【3】の drive to work や【4】の traffic report から連想させる文。交通状況の改善は番組の延長の理由にならず、【3】の発言とも合わない。"
            },
            {
              "label": "D",
              "jp": "Cardoso さんは5月末で局を去ります。",
              "why": "【6】で Cardoso さんが4時間全てを担当すると書かれており、5月末に去るのでは6月1日からの番組を司会できず矛盾する。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "選択肢は short の派生語と変化形。【4】の空所は and の後ろ、名詞 interviews の前にある。名詞を前から修飾するのは形容詞なので、short を入れると short interviews「短いインタビュー」となる。a traffic report and short interviews と、名詞2つが and で並ぶ形にもなる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "短さ(名詞)",
              "why": "名詞を2つ並べて shortness interviews とすると意味が通らない。"
            },
            {
              "label": "B",
              "jp": "まもなく(副詞)",
              "why": "「まもなくインタビューが始まる」と読む人を誘うが、副詞は名詞 interviews を修飾できず、and の後ろで名詞と並ぶこともできない。"
            },
            {
              "label": "C",
              "jp": "短い(形容詞)"
            },
            {
              "label": "D",
              "jp": "~を短くする(動詞)",
              "why": "動詞は名詞の前に置いて修飾することができない。include の目的語の中にも入れられない。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は全て文と文をつなぐ副詞句。空所の前の【4】は「新しい1時間には地元の事業主へのインタビューが含まれる」、後ろの【5】は「初日には中心街のパン店の経営者が出演する」。パン店の経営者は地元の事業主の1人なので、後ろが前の具体例になっている。For example「例えば」を入れると流れが通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それとは対照的に",
              "why": "前と反対のことを述べるときの語。パン店の経営者の出演は、事業主へのインタビューと対照的な内容ではない。"
            },
            {
              "label": "B",
              "jp": "それでも",
              "why": "逆接の語。インタビューがあることと、パン店の経営者が出演することは対立していない。"
            },
            {
              "label": "C",
              "jp": "例えば"
            },
            {
              "label": "D",
              "jp": "その代わりに",
              "why": "前の内容を取り消して別のものに替えるときの語。インタビューの代わりにパン店の経営者が出るのではなく、その経営者がインタビューの相手。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は動詞 present のさまざまな形。【6】の主語は Host Ana Cardoso で、カンマで挟まれた who has led the program since 2019 は主語を説明する関係詞節。文の述語動詞が無いので、空所には述語動詞が入る。番組の延長は6月1日からの予定なので、未来を表す will present を入れると「Cardoso さんが4時間全てを担当する」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を担当すること(不定詞)",
              "why": "不定詞は述語動詞にならない。主語の後ろに to present を置いても文が完成しない。"
            },
            {
              "label": "B",
              "jp": "~を担当する予定だ(未来)"
            },
            {
              "label": "C",
              "jp": "~を担当してきて(完了の分詞)",
              "why": "直前の has led に引かれて完了の形を選ぶ人を誘うが、分詞だけでは述語動詞にならない。延長前の4時間を担当したこともない。"
            },
            {
              "label": "D",
              "jp": "~を担当している(-ing形)",
              "why": "-ing 形だけでは述語動詞にならない。is presenting なら成り立つが、be 動詞が無い。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "www.dexterelectronics.com/support/warranty\n\n【1】Every Dexter Electronics product includes a two-year manufacturer's warranty. 【2】To make sure your coverage begins on the correct date, please register your product within 30 days of §143§. 【3】Registration usually takes only a few minutes. 【4】You will need the serial number, which is printed on a label §144§ the battery cover. §145§ 【5】Once your product is registered, you will receive e-mail §146§ about software updates for your device. 【6】If a repair is ever necessary, simply sign in to your account and request a complimentary shipping label. 【7】Our service department will return the repaired item within ten business days.",
      "bodyJp": "www.dexterelectronics.com/support/warranty\n\n【1】Dexter Electronics の製品には全て、2年間のメーカー保証が付いています。【2】保証が正しい日付から始まるよう、§143§から30日以内に製品をご登録ください。【3】登録は通常、数分しかかかりません。【4】シリアル番号が必要です。シリアル番号は、電池カバーの§144§のラベルに印刷されています。§145§ 【5】製品を登録すると、お使いの機器のソフトウェア更新についてのメールの§146§が届くようになります。【6】万一修理が必要になった場合は、アカウントにサインインし、無料の配送ラベルを請求するだけです。【7】当社のサービス部門が、修理した製品を10営業日以内にお返しします。",
      "gloss": [
        {
          "w": "manufacturer's warranty",
          "m": "メーカー保証"
        },
        {
          "w": "coverage",
          "m": "(保証・保険の)適用、補償範囲"
        },
        {
          "w": "register",
          "m": "~を登録する"
        },
        {
          "w": "serial number",
          "m": "製造番号、シリアル番号"
        },
        {
          "w": "battery cover",
          "m": "電池カバー"
        },
        {
          "w": "complimentary",
          "m": "無料の"
        },
        {
          "w": "shipping label",
          "m": "配送ラベル、送り状"
        },
        {
          "w": "business day",
          "m": "営業日"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は purchase の派生語と変化形。【2】の空所の前は within 30 days of で、前置詞 of の後ろには名詞が来る。保証が始まる「正しい日付」は製品を買った日なので、名詞の purchase「購入」を入れると within 30 days of purchase「購入から30日以内に」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "購入者(名詞)",
              "why": "名詞なので形は入りそうに見えるが、「購入者から30日以内」では期間の起点にならない。purchaser は数えられる名詞で冠詞も必要。"
            },
            {
              "label": "B",
              "jp": "購入(名詞)"
            },
            {
              "label": "C",
              "jp": "購入した(過去形・過去分詞)",
              "why": "前置詞 of の後ろに過去形や過去分詞だけを置くことはできない。"
            },
            {
              "label": "D",
              "jp": "購入できる(形容詞)",
              "why": "形容詞は前置詞の目的語にならない。後ろに修飾する名詞も無い。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は全て前置詞。【4】の空所は a label ------- the battery cover で、ラベルがある場所を表す。シリアル番号のラベルは、電池カバーを外したところ、つまりカバーの下にあると考えると自然。beneath「~の下に」を入れると「電池カバーの下のラベル」となり、位置の説明として成り立つ。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(3つ以上)の間で",
              "why": "複数の物の中で、という意味の前置詞。the battery cover は1つなので among は使えない。"
            },
            {
              "label": "B",
              "jp": "~の間(期間)",
              "why": "期間を表す前置詞で、後ろには出来事が来る。電池カバーは期間ではない。"
            },
            {
              "label": "C",
              "jp": "~を横切って、~の全面に",
              "why": "場所を表す前置詞なので誘われるが、「電池カバーを横切って印刷されたラベル」では位置の説明として不自然。"
            },
            {
              "label": "D",
              "jp": "~の下に"
            }
          ]
        },
        {
          "no": 145,
          "correct": "空所の前の【4】は「シリアル番号が必要で、それは電池カバーの下のラベルに印刷されている」。(A)「ラベルが読みにくい場合は、代わりに設定メニューを確認してください」を入れると、the label が【4】の a label を受け、番号を見つける別の方法を案内する文になる。続く【5】の登録後の話にも自然につながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ラベルが読みにくい場合は、代わりに設定メニューを確認してください。"
            },
            {
              "label": "B",
              "jp": "当社の技術者は、来年に向けて新しい電池を設計しました。",
              "why": "直前の battery から連想させる文。新しい電池の話は、製品の登録の手順とつながらない。"
            },
            {
              "label": "C",
              "jp": "ご注文ありがとうございます。商品は明日発送されます。",
              "why": "ウェブサイトの文なので選びそうになるが、ここは購入後の保証登録の案内で、注文の確認ではない。"
            },
            {
              "label": "D",
              "jp": "その後、サインインして配送ラベルを請求できます。",
              "why": "【6】の sign in と shipping label を先取りした文。配送ラベルは修理が必要なときに請求するもので、シリアル番号を見つけた直後にする手続きではない。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢は全て名詞の複数形で、意味で選ぶ問題。【5】の空所は e-mail ------- about software updates で、「ソフトウェア更新についてのメールの~」となる。製品を登録した人に、更新があることを知らせるのは alerts「通知、お知らせ」。e-mail alerts で「メールでの通知」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "通知、お知らせ"
            },
            {
              "label": "B",
              "jp": "返金",
              "why": "メーカーのサイトでよく見る語だが、ソフトウェア更新について返金が届くことはない。"
            },
            {
              "label": "C",
              "jp": "請求書",
              "why": "メールで届く書類なので誘われるが、無料の保証登録の後にソフトウェア更新の請求書が届くという話は無い。"
            },
            {
              "label": "D",
              "jp": "領収書",
              "why": "購入の話から連想させる語。領収書は支払いのときに届くもので、ソフトウェア更新について届くものではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Capital Office Wholesale\nReturn Request Form\n\nAccount: Cheng & Dalal Accounting\n【1】Submitted by: Rita Cole\nDate: October 8\nOrder number: 40217\n\n| Item | Quantity | Reason for return |\n| 【2】Copy paper, letter size (box of 10 reams) | 2 | Damaged in delivery |\n| 【3】Desk organizer, black | 4 | Wrong color ordered |\n\nComments: 【4】Two of the paper boxes arrived wet, and our printers jam whenever we use the paper. 【5】As for the organizers, I chose black by mistake. Our new reception area is entirely white. 【6】Please send replacements for both items rather than a credit. 【7】The partners have asked me to keep supply costs within this quarter's budget.\n\nReturns must be requested within 30 days of delivery. 【8】Items returned because of a customer error are subject to a 10 percent restocking fee.",
      "bodyJp": "Capital Office Wholesale\n返品申請書\n\n取引先: Cheng & Dalal Accounting\n【1】提出者: Rita Cole\n日付: 10月8日\n注文番号: 40217\n\n| 品目 | 数量 | 返品の理由 |\n| 【2】コピー用紙、レターサイズ(10連入り1箱) | 2 | 配送中に破損 |\n| 【3】デスクオーガナイザー、黒 | 4 | 注文した色の誤り |\n\nコメント: 【4】用紙の箱のうち2箱がぬれた状態で届き、その用紙を使うたびにプリンターが紙詰まりを起こします。【5】オーガナイザーについては、私が誤って黒を選んでしまいました。新しい受付エリアは全体が白なのです。【6】どちらの品物も、返金(クレジット)ではなく代わりの品を送ってください。【7】共同経営者たちから、備品の費用を今四半期の予算内に収めるよう言われています。\n\n返品は配達から30日以内に申請してください。【8】お客様の誤りによる返品には、10パーセントの再入庫手数料がかかります。",
      "gloss": [
        {
          "w": "wholesale",
          "m": "卸売"
        },
        {
          "w": "ream",
          "m": "(紙の)連",
          "star": "★紙の数え方で、1連はふつう500枚。"
        },
        {
          "w": "jam",
          "m": "(紙が)詰まる"
        },
        {
          "w": "as for ~",
          "m": "~については"
        },
        {
          "w": "replacement",
          "m": "代わりの品、交換品"
        },
        {
          "w": "credit",
          "m": "返金額、(次回に使える)支払いの充当分"
        },
        {
          "w": "quarter",
          "m": "四半期"
        },
        {
          "w": "restocking fee",
          "m": "再入庫手数料",
          "star": "★返品された品を在庫に戻す手間の料金。be subject to ~「~の対象となる」とセットで出やすい。"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "Coleさんは誰だと考えられるか。",
          "correct": "申請書の【1】で、提出者は Rita Cole さん、取引先は Cheng & Dalal Accounting という会計事務所。コメント欄の最後の【7】に The partners have asked me to keep supply costs within this quarter's budget「共同経営者たちから、備品の費用を今四半期の予算内に収めるよう言われている」とある。事務所の上の人から指示を受けて、コピー用紙や机の備品を注文・返品している社員だと分かる。よって、(A)が正解。 supply「備品、消耗品」 partner「共同経営者」",
          "choices": [
            {
              "label": "A",
              "jp": "事務用品を購入する社員"
            },
            {
              "label": "B",
              "jp": "卸売業者の配達ドライバー",
              "why": "delivery は【2】の返品理由 Damaged in delivery に出てくるだけ。Cole さんは品物を注文した会計事務所の側で、届けた側ではない。"
            },
            {
              "label": "C",
              "jp": "プリンターを修理する技術者",
              "why": "【4】に printers jam とあるが、原因はぬれた用紙。修理の話はなく、Cole さんは用紙の交換を求めている。"
            },
            {
              "label": "D",
              "jp": "会計事務所の共同経営者",
              "why": "会社名の Accounting と【7】の partners から選びたくなる。しかし partners は Cole さんに指示を出す側で、asked me とあるので Cole さん自身は partner ではない。"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "デスクオーガナイザーについて何が示唆されているか。",
          "correct": "【3】の表で、デスクオーガナイザーの返品理由は Wrong color ordered「注文した色の誤り」。【5】でも I chose black by mistake「私が誤って黒を選んだ」と、客の側の間違いだと書いている。用紙の下の注意書きの【8】に Items returned because of a customer error are subject to a 10 percent restocking fee「客の誤りによる返品には10パーセントの再入庫手数料がかかる」とあるので、オーガナイザーの返品には手数料が取られる。よって、(B)が正解。 customer error「客の誤り」 be subject to ~「~の対象となる」",
          "choices": [
            {
              "label": "A",
              "jp": "返金(クレジット)に換えてもらえる。",
              "why": "【6】で Please send replacements for both items rather than a credit と、返金ではなく代わりの品を求めている。"
            },
            {
              "label": "B",
              "jp": "返品に手数料がかかる。"
            },
            {
              "label": "C",
              "jp": "会議室のために注文された。",
              "why": "【5】の後に Our new reception area is entirely white とあり、置き場所は受付エリア。meeting room は出てこない。"
            },
            {
              "label": "D",
              "jp": "輸送中に破損した。",
              "why": "配送中に傷んだのは【2】のコピー用紙。オーガナイザーの返品理由は【3】の色の誤りで、表の行を取り違えると選んでしまう。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Crown Packaging Co.\n2210 Harbor Road, Columbus, OH 43215\n\nINVOICE No. 7781     Date: June 3\n【1】Bill to: Dash Candle Company, 18 Ash Street, Cincinnati, OH 45202\n\n| Item | Quantity | Unit price | Amount |\n| 【2】Gift box, small, with printed logo | 2,000 | $0.40 | $800.00 |\n| 【3】Gift box, large, with printed logo | 1,000 | $0.65 | $650.00 |\n| 【4】Printing plate (one-time charge) | 1 | $120.00 | $120.00 |\n| Subtotal | | | $1,570.00 |\n| Shipping | | | $85.00 |\n| Total due | | | $1,655.00 |\n\n【5】Payment is due within 30 days of the invoice date. 【6】Your printing plate will be stored at our manufacturing plant for future orders.",
      "bodyJp": "Crown Packaging Co.\n2210 Harbor Road, Columbus, OH 43215\n\n請求書番号 7781     日付: 6月3日\n【1】請求先: Dash Candle Company, 18 Ash Street, Cincinnati, OH 45202\n\n| 品目 | 数量 | 単価 | 金額 |\n| 【2】ギフトボックス、小、ロゴ印刷入り | 2,000 | 0.40ドル | 800.00ドル |\n| 【3】ギフトボックス、大、ロゴ印刷入り | 1,000 | 0.65ドル | 650.00ドル |\n| 【4】印刷版(初回のみの料金) | 1 | 120.00ドル | 120.00ドル |\n| 小計 | | | 1,570.00ドル |\n| 送料 | | | 85.00ドル |\n| お支払い合計 | | | 1,655.00ドル |\n\n【5】お支払いは請求日から30日以内にお願いします。【6】お客様の印刷版は、今後のご注文に備えて当社の製造工場で保管いたします。",
      "gloss": [
        {
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "bill to",
          "m": "請求先"
        },
        {
          "w": "unit price",
          "m": "単価"
        },
        {
          "w": "printing plate",
          "m": "印刷版",
          "star": "★ロゴなどを箱に刷るための版。最初に1回作れば、次からはそれを使い回せる。"
        },
        {
          "w": "one-time charge",
          "m": "1回限りの料金"
        },
        {
          "w": "subtotal",
          "m": "小計"
        },
        {
          "w": "due",
          "m": "(支払いの)期限が来て"
        },
        {
          "w": "store",
          "m": "~を保管する"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "ギフトボックスについて何が示唆されているか。",
          "correct": "【1】の請求先はろうそくの会社 Dash Candle Company。【2】【3】の品目はどちらも with printed logo「ロゴ印刷入り」で、【4】ではその印刷のための版も作っている。箱は客である Dash Candle Company のために作られ、その会社のロゴが刷られていると分かる。printed logo を display a customer's company name「客の会社名を表示している」と言い換えている。よって、(A)が正解。 display「~を表示する」 logo「ロゴ」",
          "choices": [
            {
              "label": "A",
              "jp": "客の会社名が入っている。"
            },
            {
              "label": "B",
              "jp": "6月3日に配達された。",
              "why": "June 3 は請求書の日付。配達された日はどこにも書かれていない。"
            },
            {
              "label": "C",
              "jp": "100個入りで販売されている。",
              "why": "数量は2,000と1,000で、単価は箱1個あたりの値段。100個単位の話はない。"
            },
            {
              "label": "D",
              "jp": "Cincinnati の工場で作られている。",
              "why": "Cincinnati は【1】の請求先、つまり客の住所。作る側の Crown Packaging の住所は Columbus で、工場の場所は書かれていない。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "Dash Candle Company が同じ箱をもう一度注文したら、何が起こると考えられるか。",
          "correct": "【4】の印刷版は one-time charge「1回限りの料金」で、【6】に Your printing plate will be stored at our manufacturing plant for future orders「印刷版は今後の注文に備えて工場で保管する」とある。同じ箱を頼み直すときは保管してある版を使うので、版の料金120ドルは二度とかからない。よって、(D)が正解。 one-time「1回限りの」 future order「今後の注文」",
          "choices": [
            {
              "label": "A",
              "jp": "より短い期間で支払わなければならない。",
              "why": "【5】の30日以内は今回の支払い期限。再注文で期限が短くなるとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "送料が無料になる。",
              "why": "今回も送料85ドルがかかっている。無料になる条件はどこにもない。"
            },
            {
              "label": "C",
              "jp": "箱1個あたりの値段が下がる。",
              "why": "安くなるのは版の代金の分で、【2】【3】の箱の単価が下がるとは書かれていない。合計が下がることと1個の値段が下がることを混同させる選択肢。"
            },
            {
              "label": "D",
              "jp": "別の印刷版の料金を払わずに済む。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "Daisy Beauty Customer Reviews\n\nProduct: Daily Moisturizer, 50 ml\nReviewer: J. Cullen\nPosted: February 19\n【1】Rating: 4 out of 5 stars\n\n【2】I serve meals to passengers on long flights, and the dry air in the cabin used to leave my skin tight and rough. 【3】A salesperson at a department store recommended this cream, and it has made a real difference. 【4】One jar lasted me nearly two months, even though I use it twice a day. 【5】My only complaint concerns the packaging. 【6】The cream comes in a heavy glass jar, which adds weight to a bag I already carry through several airports a week. 【7】I would happily pay a little more for the same cream in a light plastic tube.",
      "bodyJp": "Daisy Beauty カスタマーレビュー\n\n商品: デイリー・モイスチャライザー、50ml\n投稿者: J. Cullen\n投稿日: 2月19日\n【1】評価: 5つ星中4つ\n\n【2】私は長距離便で乗客に食事を出す仕事をしていて、以前は機内の乾いた空気のせいで肌がつっぱり、ざらざらになっていました。【3】デパートの販売員にこのクリームを勧められたのですが、本当に効果がありました。【4】1日2回使っているのに、1瓶で2か月近くもちました。【5】唯一の不満は容器です。【6】クリームは重いガラス瓶に入っていて、ただでさえ週に何か所もの空港を持ち歩くかばんが、さらに重くなります。【7】同じクリームが軽いプラスチックのチューブに入っているなら、少し高くても喜んで払います。",
      "gloss": [
        {
          "w": "cabin",
          "m": "(飛行機の)機内、客室"
        },
        {
          "w": "tight",
          "m": "(肌が)つっぱった"
        },
        {
          "w": "rough",
          "m": "ざらざらした"
        },
        {
          "w": "make a difference",
          "m": "効果がある、違いが出る"
        },
        {
          "w": "last",
          "m": "(物が)もつ、長持ちする",
          "star": "★「最後の」ではなく動詞。One jar lasted me two months で「1瓶が2か月もった」。"
        },
        {
          "w": "complaint",
          "m": "不満、苦情"
        },
        {
          "w": "packaging",
          "m": "容器、包装"
        },
        {
          "w": "happily",
          "m": "喜んで"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "J. Cullen さんは誰だと考えられるか。",
          "correct": "【2】に I serve meals to passengers on long flights「長距離便で乗客に食事を出している」とあり、続けて the dry air in the cabin「機内の乾いた空気」に触れている。【6】でも、かばんを持って several airports a week「週に何か所もの空港」を移動している。機内で乗客の世話をする客室乗務員だと分かる。よって、(B)が正解。 passenger「乗客」 cabin「機内」",
          "choices": [
            {
              "label": "A",
              "jp": "化粧品の販売員",
              "why": "【3】の salesperson は、Cullen さんにクリームを勧めたデパートの販売員。Cullen さん本人ではない。"
            },
            {
              "label": "B",
              "jp": "客室乗務員"
            },
            {
              "label": "C",
              "jp": "空港の職員",
              "why": "【6】で空港を通るのは、乗務のために移動しているから。空港で働いているのではなく、機内で食事を出している。"
            },
            {
              "label": "D",
              "jp": "デパートの店長",
              "why": "department store は【3】でクリームを勧められた場所として出てくるだけ。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "J. Cullen さんは製品について何を示唆しているか。",
          "correct": "【5】で唯一の不満は packaging「容器」だと言い、【6】で heavy glass jar「重いガラス瓶」がかばんを重くすると説明している。【7】では I would happily pay a little more for the same cream in a light plastic tube「同じクリームが軽いプラスチックのチューブなら、少し高くても払う」と書いている。jar や tube を container「容器」、light を lighter と言い換えている。よって、(C)が正解。 container「容器」 lighter「より軽い」",
          "choices": [
            {
              "label": "A",
              "jp": "毎日使うには高すぎる。",
              "why": "値段への不満はない。【7】ではむしろ、少し高くなっても払うと言っている。"
            },
            {
              "label": "B",
              "jp": "1か月もたずになくなる。",
              "why": "【4】に One jar lasted me nearly two months とあり、1瓶で2か月近くもった。"
            },
            {
              "label": "C",
              "jp": "もっと軽い容器で売られるべきだ。"
            },
            {
              "label": "D",
              "jp": "もっと大きいサイズで売られるべきだ。",
              "why": "求めているのは軽い容器で、量を増やすことではない。重さの話を量の話と取り違えると選んでしまう。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Dependable Appliance Repair\nA Change for Our Customers\n\n【1】Starting on September 1, Dependable Appliance Repair will no longer charge a separate fee for visits to homes within Raleigh. 【2】Instead, customers in the city will pay a single rate of $89 for the first hour of work, which includes the visit. 【3】Customers outside the city will still pay an additional travel charge based on distance. 【4】We are making this change because many customers told us that our old prices were difficult to understand. 【5】As before, every repair comes with a 90-day guarantee on parts and labor. 【6】To schedule a visit, call 919-555-0138 or book online at www.dependablerepair.com.",
      "bodyJp": "Dependable Appliance Repair\nお客様へ: 変更のお知らせ\n\n【1】9月1日より、Dependable Appliance Repair は、Raleigh 市内のご家庭への出張に別料金をいただかないことになりました。【2】代わりに、市内のお客様には、出張を含めた最初の1時間の作業に対して、一律89ドルをお支払いいただきます。【3】市外のお客様には、引き続き距離に応じた追加の出張料金をお支払いいただきます。【4】この変更は、これまでの料金が分かりにくいという声を多くのお客様からいただいたためです。【5】これまでどおり、すべての修理には部品と作業に対する90日間の保証が付きます。【6】出張のご予約は、919-555-0138 にお電話いただくか、www.dependablerepair.com からオンラインでどうぞ。",
      "gloss": [
        {
          "w": "appliance",
          "m": "(家庭用の)電化製品"
        },
        {
          "w": "no longer",
          "m": "もはや~しない"
        },
        {
          "w": "separate",
          "m": "別の"
        },
        {
          "w": "rate",
          "m": "料金"
        },
        {
          "w": "based on ~",
          "m": "~に基づいて"
        },
        {
          "w": "as before",
          "m": "これまでどおり"
        },
        {
          "w": "guarantee",
          "m": "保証"
        },
        {
          "w": "labor",
          "m": "作業、工賃",
          "star": "★parts and labor で「部品代と工賃」。修理の保証でよく出る組み合わせ。"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "お知らせの目的は何か。",
          "correct": "【1】で、9月1日から市内の出張に separate fee「別料金」を取らなくなると伝え、【2】で代わりに出張込みで最初の1時間 single rate of $89「一律89ドル」になると説明している。【4】では、この変更の理由を old prices were difficult to understand「これまでの料金が分かりにくかった」からだとしている。全体として料金の決め方が変わることの説明である。よって、(C)が正解。 pricing「料金設定」",
          "choices": [
            {
              "label": "A",
              "jp": "サービス地域の拡大を知らせること",
              "why": "【3】で市外の客にも触れているが、市外はこれまでも対象で、追加の出張料金を払う点も変わらない。地域を広げる話ではない。"
            },
            {
              "label": "B",
              "jp": "新しい保証を紹介すること",
              "why": "【5】に As before「これまでどおり」とあり、90日の保証は前からある。"
            },
            {
              "label": "C",
              "jp": "料金の変更を説明すること"
            },
            {
              "label": "D",
              "jp": "新しい電話番号を宣伝すること",
              "why": "【6】の番号は予約の方法として載せているだけで、新しい番号だとは書かれていない。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "Raleigh の外に住む客について何が示されているか。",
          "correct": "【2】で、市内の客は出張を含めて最初の1時間が一律89ドルになる。一方【3】に Customers outside the city will still pay an additional travel charge based on distance「市外の客は引き続き、距離に応じた追加の出張料金を払う」とある。市外の客は市内の客の料金に出張料が上乗せされるので、出張の費用は市内の住民より高くなる。よって、(B)が正解。 resident「住民」 additional「追加の」",
          "choices": [
            {
              "label": "A",
              "jp": "より長い保証を受けられる。",
              "why": "【5】の90日保証は every repair、つまりすべての修理に付く。市内と市外で違いはない。"
            },
            {
              "label": "B",
              "jp": "出張に対して市内の住民より多く払う。"
            },
            {
              "label": "C",
              "jp": "出張料金を取られなくなる。",
              "why": "別料金がなくなるのは【1】の市内の家への出張。【3】で市外の客は still pay とあり、逆である。【1】の no longer charge を市外にも当てはめると引っかかる。"
            },
            {
              "label": "D",
              "jp": "オンラインで出張を予約できない。",
              "why": "【6】では電話でもオンラインでも予約できる。市外の客を除くという記述はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Clayton Public Library\nPatron Survey\n\nThank you for helping us plan next year's programs and services. 【1】Your responses will remain anonymous unless you choose to include your name. Please return this form to any service desk by November 30.\n\n1. How often do you visit the library?\n【2】[ ] Every week   [X] Every month   [ ] A few times a year\n\n2. Which services have you used in the past year? (Check all that apply.)\n【3】[X] Borrowing books   [ ] Computer lab   [X] Study rooms   [X] Author talks\n\n3. What one change would most improve your visits?\n【4】The study rooms can be reserved only in person, so they are usually taken by the time I arrive after work. 【5】Could they be booked on your Web site instead? 【6】Also, the reading room closes at 6:00 P.M. on weekdays. 【7】Remaining open until 8:00 would be especially convenient for people with office jobs like mine.\n\nName (optional): Mark Crawford",
      "bodyJp": "Clayton Public Library\n利用者アンケート\n\n来年の催しとサービスの計画にご協力いただき、ありがとうございます。【1】お名前を書くことを選ばない限り、ご回答は匿名のままとなります。この用紙は11月30日までに、どのサービスデスクにでもご提出ください。\n\n1. 図書館にはどのくらいの頻度で来館されますか。\n【2】[ ] 毎週   [X] 毎月   [ ] 年に数回\n\n2. この1年に利用したサービスはどれですか。(当てはまるものすべてに印を付けてください。)\n【3】[X] 本の貸し出し   [ ] パソコン室   [X] 自習室   [X] 作家の講演会\n\n3. 来館がいちばん良くなる変更を1つ挙げるとしたら何ですか。\n【4】自習室は窓口でしか予約できないので、仕事帰りに私が着くころには、たいてい埋まっています。【5】代わりにウェブサイトで予約できるようにしていただけませんか。【6】また、閲覧室は平日の午後6時に閉まります。【7】8時まで開いていれば、私のように会社勤めをしている人には特に便利です。\n\nお名前(任意): Mark Crawford",
      "gloss": [
        {
          "w": "patron",
          "m": "(図書館・店などの)利用者、常連客"
        },
        {
          "w": "anonymous",
          "m": "匿名の"
        },
        {
          "w": "apply",
          "m": "当てはまる",
          "star": "★Check all that apply.「当てはまるものすべてに印を」はアンケートの決まり文句。"
        },
        {
          "w": "in person",
          "m": "本人が直接、窓口で"
        },
        {
          "w": "by the time ~",
          "m": "~するころには"
        },
        {
          "w": "taken",
          "m": "(席・部屋が)ふさがっている"
        },
        {
          "w": "reading room",
          "m": "閲覧室"
        },
        {
          "w": "convenient",
          "m": "便利な"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "Crawford さんがこの1年に利用していないサービスはどれか。",
          "correct": "設問2の【3】で、印 [X] が付いているのは Borrowing books、Study rooms、Author talks の3つ。Computer lab「パソコン室」だけが空欄 [ ] になっている。Computer lab を Using the computers と言い換えている。よって、(A)が正解。 computer lab「パソコン室」",
          "choices": [
            {
              "label": "A",
              "jp": "パソコンの利用"
            },
            {
              "label": "B",
              "jp": "自習室の予約",
              "why": "【3】で Study rooms に印がある。【4】でも自習室を予約しに来ている話をしている。"
            },
            {
              "label": "C",
              "jp": "本の借り出し",
              "why": "【3】で Borrowing books に印がある。"
            },
            {
              "label": "D",
              "jp": "作家のイベントへの参加",
              "why": "【3】で Author talks「作家の講演会」に印がある。選択肢では author event と言い換えている。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "Crawford さんはどんな問題を挙げているか。",
          "correct": "設問3の【4】に The study rooms can be reserved only in person, so they are usually taken by the time I arrive after work「自習室は窓口でしか予約できないので、仕事帰りに着くころにはたいてい埋まっている」とある。usually taken「たいてい埋まっている」を rarely available「めったに空いていない」と言い換えている。よって、(B)が正解。 rarely「めったに~ない」 available「空いている、利用できる」",
          "choices": [
            {
              "label": "A",
              "jp": "ウェブサイトが使いにくい。",
              "why": "【5】では、自習室をウェブサイトで予約できるようにしてほしいと提案しているだけ。サイトが使いにくいとは言っていない。"
            },
            {
              "label": "B",
              "jp": "着いたときに部屋がほとんど空いていない。"
            },
            {
              "label": "C",
              "jp": "閲覧室が混みすぎている。",
              "why": "【6】の閲覧室への不満は、平日の午後6時に閉まること。混雑の話ではない。"
            },
            {
              "label": "D",
              "jp": "前もって予約できない本がある。",
              "why": "予約の話は【4】の自習室のこと。本の予約は出てこない。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "Crawford さんについて何が示唆されているか。",
          "correct": "【4】で自習室に着くのは after work「仕事帰り」だと書き、【7】では閲覧室が8時まで開いていれば people with office jobs like mine「私のように会社勤めをしている人」に便利だと言っている。会社で日中に働き、仕事が終わってから図書館に来る人だと分かる。よって、(A)が正解。 during the day「日中に」",
          "choices": [
            {
              "label": "A",
              "jp": "ふだん日中に働いている。"
            },
            {
              "label": "B",
              "jp": "図書館で働いている。",
              "why": "【7】で自分の仕事を office jobs と書いている。図書館の利用者としてアンケートに答えている。"
            },
            {
              "label": "C",
              "jp": "毎週図書館に来ている。",
              "why": "設問1の【2】で印が付いているのは Every month「毎月」。Every week は空欄。"
            },
            {
              "label": "D",
              "jp": "図書館で講演をした。",
              "why": "【3】の Author talks は利用したサービスとして印が付いている。聞きに行った側で、話した側ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "To: Daniel Drummond\nFrom: Priya Desai\nDate: August 12\nSubject: FW: Room block for the Retail Leaders Summit\n\nDaniel,\n【1】The hotel is offering to give us more time to fill our rooms. 【2】Registrations usually rise in the final month, so I think we should accept it. 【3】Could you call Ms. Dominguez tomorrow? 【4】I will be at the venue in Nashville all week.\nPriya\n\n----- Forwarded message -----\n【5】From: Carla Dominguez, Group Sales, Clarendon Hotel\nDate: August 11\n\nDear Ms. Desai,\n\n【6】Thank you for choosing the Clarendon Hotel for your conference participants. — [1] — 【7】We are holding 120 rooms for the nights of October 6 and 7. 【8】As of today, 74 of them have been booked. — [2] — 【9】Under our agreement, rooms that are not reserved by September 5 will be released to the public. — [3] — 【10】If you anticipate additional registrations, we can postpone that date by one week at no additional charge. — [4] — 【11】Please let me know your decision by August 15.\n\nKind regards,\nCarla Dominguez",
      "bodyJp": "宛先: Daniel Drummond\n差出人: Priya Desai\n日付: 8月12日\n件名: FW: Retail Leaders Summit 用の客室の確保\n\nDaniel へ\n【1】ホテルが、部屋を埋めるための期間を延ばしてくれると申し出ています。【2】参加登録はたいてい最後の1か月で増えるので、受けるべきだと思います。【3】明日、Dominguez さんに電話してもらえますか。【4】私は今週ずっと Nashville の会場にいます。\nPriya\n\n----- 転送メッセージ -----\n【5】差出人: Carla Dominguez、Clarendon Hotel 団体営業部\n日付: 8月11日\n\nDesai 様\n\n【6】会議の参加者の皆様のために Clarendon Hotel をお選びいただき、ありがとうございます。 — [1] — 【7】10月6日と7日の夜について、120室をお取り置きしております。【8】本日の時点で、そのうち74室が予約済みです。 — [2] — 【9】契約に基づき、9月5日までに予約されなかった部屋は一般に開放されます。 — [3] — 【10】追加の登録が見込まれる場合は、追加料金なしでその日付を1週間延ばすことができます。 — [4] — 【11】8月15日までにご判断をお知らせください。\n\nよろしくお願いいたします。\nCarla Dominguez",
      "gloss": [
        {
          "w": "room block",
          "m": "(団体用に)まとめて確保した客室"
        },
        {
          "w": "registration",
          "m": "参加登録、登録者"
        },
        {
          "w": "venue",
          "m": "会場"
        },
        {
          "w": "hold",
          "m": "(部屋などを)取り置く"
        },
        {
          "w": "as of ~",
          "m": "~の時点で"
        },
        {
          "w": "release",
          "m": "(押さえていたものを)開放する、手放す"
        },
        {
          "w": "anticipate",
          "m": "~を見込む、予想する"
        },
        {
          "w": "postpone",
          "m": "~を延期する、遅らせる"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "Desai さんは誰だと考えられるか。",
          "correct": "転送されたホテルからのメールの【6】で、Desai さんは your conference participants「あなたの会議の参加者」のためにホテルを選んだ人として感謝されている。件名は Room block for the Retail Leaders Summit で、Desai さん自身も【2】で registrations「参加登録」の増え方を見て判断し、【4】で venue「会場」に詰めている。会議を企画・運営する人だと分かる。よって、(A)が正解。 event planner「イベントの企画担当者」",
          "choices": [
            {
              "label": "A",
              "jp": "イベントの企画担当者"
            },
            {
              "label": "B",
              "jp": "小売店の経営者",
              "why": "Retail は会議の名前 Retail Leaders Summit の一部。Desai さんが店を持っているという記述はない。"
            },
            {
              "label": "C",
              "jp": "旅行代理店の社員",
              "why": "部屋を押さえているのは会議の参加者のためで、【2】で参加登録の数を見て判断している。旅行を販売する仕事の話はない。"
            },
            {
              "label": "D",
              "jp": "ホテルの営業責任者",
              "why": "ホテルの Group Sales にいるのは【5】の Carla Dominguez さん。Desai さんは申し出を受ける側である。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "Desai さんは何を受け入れたいと思っているか。",
          "correct": "ホテルのメールの【9】で、9月5日までに予約されない部屋は一般に開放されると説明し、【10】で we can postpone that date by one week「その日付を1週間延ばせる」と申し出ている。Desai さんは【1】でこれを more time to fill our rooms「部屋を埋める時間を増やしてくれる」とまとめ、【2】で I think we should accept it と言っている。期限を遅らせることを a later deadline と言い換えている。よって、(D)が正解。 deadline「期限、締め切り」",
          "choices": [
            {
              "label": "A",
              "jp": "早いチェックイン時刻",
              "why": "チェックインの時刻の話はどこにも出てこない。"
            },
            {
              "label": "B",
              "jp": "安い部屋代",
              "why": "【10】の at no additional charge は、期限の延長に追加料金がかからないという意味。部屋代が下がるのではない。"
            },
            {
              "label": "C",
              "jp": "広い会議室",
              "why": "メールに出てくるのは客室120室で、会議室の話はない。"
            },
            {
              "label": "D",
              "jp": "遅い期限"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「これで、あなたのお客様のために、まだ46室が空いていることになります。」",
          "correct": "挿入文の46室は、何かを引いた残りの数である。【7】に holding 120 rooms「120室を取り置いている」、【8】に As of today, 74 of them have been booked「今日の時点で74室が予約済み」とあり、120-74=46。【8】の直後の[2]に入れると、挿入文の That が【8】の内容を受けて、残りの部屋数を示す流れになる。続く【9】の rooms that are not reserved「予約されていない部屋」も、この46室の話としてつながる。よって、(B)が正解。 leave「~を残す」 available「空いている」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の時点ではまだ部屋の数が1つも出ていない。That が何を指すか分からない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3]の前の【9】は9月5日の期限の話。残りの部屋数は、予約数を述べた【8】の直後でないとつながらない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]の前の【10】は期限の延長の申し出。ここで残りの部屋数の話に戻ると順序が崩れる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Clear Word Translations\n\n【1】Is your company growing beyond its home market? 【2】Clear Word Translations can help you reach customers in more than 40 languages.\n\n【3】Our translators are native speakers who also have experience in fields such as law, medicine, and engineering. 【4】Every document is checked by a second translator before it is returned to you.\n\n- 【5】Standard service: Most documents of up to 2,000 words are returned within three business days.\n- 【6】Rush service: Documents are returned within 24 hours for an additional 50 percent.\n- 【7】Interpreting: Our interpreters can join your meetings in person or by video.\n\n【8】New clients receive 15 percent off their first order. 【9】Upload a document at www.clearwordtranslations.com/quote to receive a free price estimate within one hour.",
      "bodyJp": "Clear Word Translations\n\n【1】御社は国内市場の外へと成長しつつありますか。【2】Clear Word Translations は、40以上の言語でお客様に届くお手伝いをします。\n\n【3】当社の翻訳者は、法律、医療、工学などの分野での経験も持つネイティブスピーカーです。【4】すべての文書は、お返しする前に2人目の翻訳者が確認します。\n\n- 【5】通常サービス: 2,000語までのほとんどの文書は、3営業日以内にお返しします。\n- 【6】特急サービス: 50パーセントの追加料金で、24時間以内にお返しします。\n- 【7】通訳: 当社の通訳者が、対面またはビデオで御社の会議に参加できます。\n\n【8】新規のお客様は、初回のご注文が15パーセント引きになります。【9】www.clearwordtranslations.com/quote から文書をアップロードすれば、1時間以内に無料のお見積もりをお届けします。",
      "gloss": [
        {
          "w": "home market",
          "m": "国内市場、本国の市場"
        },
        {
          "w": "reach",
          "m": "(人に)届く、連絡がつく"
        },
        {
          "w": "field",
          "m": "分野"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "rush",
          "m": "特急の、急ぎの"
        },
        {
          "w": "interpreting",
          "m": "通訳",
          "star": "★translation は書かれた文書の翻訳、interpreting は話し言葉の通訳。"
        },
        {
          "w": "in person",
          "m": "対面で、直接"
        },
        {
          "w": "estimate",
          "m": "見積もり"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "翻訳者について何が示されているか。",
          "correct": "第2段落の【3】に Our translators are native speakers who also have experience in fields such as law, medicine, and engineering「当社の翻訳者は、法律、医療、工学などの分野の経験も持つネイティブスピーカー」とある。法律・医療・工学という専門の分野に通じていることを、familiar with specialized subjects「専門的な分野に詳しい」と言い換えている。よって、(C)が正解。 specialized「専門的な」 be familiar with ~「~をよく知っている」",
          "choices": [
            {
              "label": "A",
              "jp": "会議では2人1組で働く。",
              "why": "2人目が出てくるのは【4】の文書の確認。会議の通訳は【7】で、2人で組むとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "ビデオでしか対応できない。",
              "why": "【7】に in person or by video とあり、対面でも参加できる。しかもこれは通訳者の話。"
            },
            {
              "label": "C",
              "jp": "専門的な分野に詳しい。"
            },
            {
              "label": "D",
              "jp": "40以上の国に住んでいる。",
              "why": "【2】の40は、対応できる言語の数。翻訳者が住んでいる国の数ではない。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "第1段落・2行目にある reach に最も意味が近いのは",
          "correct": "【2】に Clear Word Translations can help you reach customers in more than 40 languages とある。reach の目的語は customers「客」で、40以上の言語で外国の客に「届く、連絡を取る」という意味である。最も近いのは contact「~に連絡を取る」。よって、(B)が正解。 reach「(人に)届く、連絡がつく」",
          "choices": [
            {
              "label": "A",
              "jp": "到着する",
              "why": "arrive は「(場所に)着く」で、後ろに at や in が要る。customers を目的語に取れず、意味も合わない。"
            },
            {
              "label": "B",
              "jp": "~に連絡を取る"
            },
            {
              "label": "C",
              "jp": "~を達成する",
              "why": "reach a goal「目標を達成する」の reach なら近い。ここの目的語は目標ではなく customers「人」。"
            },
            {
              "label": "D",
              "jp": "~を延ばす",
              "why": "reach out「手を伸ばす」から連想させる語。extend customers では意味が通らない。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "新規の客に何が提供されるか。",
          "correct": "最後の段落の【8】に New clients receive 15 percent off their first order「新規の客は初回の注文が15パーセント引き」とある。15 percent off を a reduced price「値引きされた価格」と言い換えている。よって、(B)が正解。 reduced「減らされた、割り引かれた」",
          "choices": [
            {
              "label": "A",
              "jp": "追加料金なしの速いサービス",
              "why": "【6】の特急サービスは additional 50 percent、つまり50パーセントの追加料金がかかる。新規の客でも無料にはならない。"
            },
            {
              "label": "B",
              "jp": "初回の注文の値引き"
            },
            {
              "label": "C",
              "jp": "短い文書の無料翻訳",
              "why": "【9】で無料なのは price estimate「見積もり」。翻訳そのものが無料なのではない。"
            },
            {
              "label": "D",
              "jp": "2人目の翻訳者による確認",
              "why": "【4】は Every document、すべての文書について行うもの。新規の客だけの特典ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "www.downtownautocare.com/winter Home | Services | Book a Visit | Contact\n\nWINTER CHECK-UP SPECIAL\n\n【1】Cold weather is hard on vehicles. 【2】From November 1 to December 15, Downtown Auto Care in Boise is offering a complete winter inspection for $59, about half our usual price. — [1] — 【3】Our technicians will test your battery, check your tires and brakes, and top up all fluids.\n\n【4】If the inspection shows that a part needs replacing, we will give you a written estimate before doing any work. — [2] — 【5】You are free to have the repair done elsewhere, and the inspection fee will remain the same.\n\n【6】Customers who book the inspection online receive a free car wash on the same visit. — [3] — 【7】Appointments are available Monday through Saturday from 7:30 A.M. to 5:00 P.M. 【8】Because demand is high at this time of year, we recommend booking at least a week in advance. — [4] — 【9】Vehicles may also be dropped off the evening before. 【10】Simply leave your keys in the secure box beside the office door.\n\n【11】Downtown Auto Care has served drivers in Boise for over 25 years.",
      "bodyJp": "www.downtownautocare.com/winter ホーム | サービス | ご来店予約 | お問い合わせ\n\n冬の点検 特別価格\n\n【1】寒い天候は車にとって過酷です。【2】11月1日から12月15日まで、Boise の Downtown Auto Care では、冬の総合点検を通常価格のおよそ半額の59ドルでご提供しています。 — [1] — 【3】当社の技術者が、バッテリーの検査、タイヤとブレーキの点検、すべての液類の補充を行います。\n\n【4】点検の結果、部品の交換が必要と分かった場合は、作業を行う前に書面でお見積もりをお渡しします。 — [2] — 【5】修理はほかの店でしていただいても構いません。その場合も点検料金は変わりません。\n\n【6】点検をオンラインでご予約のお客様は、同じご来店の際に無料の洗車を受けられます。 — [3] — 【7】予約は月曜日から土曜日の午前7時30分から午後5時まで受け付けています。【8】この時期は需要が高いため、少なくとも1週間前のご予約をお勧めします。 — [4] — 【9】車は前日の夕方にお預けいただくこともできます。【10】事務所のドアの横にある安全な箱に、鍵を入れておくだけです。\n\n【11】Downtown Auto Care は、25年以上にわたって Boise のドライバーの皆様にご利用いただいています。",
      "gloss": [
        {
          "w": "be hard on ~",
          "m": "~にとってきつい、~を傷めやすい"
        },
        {
          "w": "inspection",
          "m": "点検、検査"
        },
        {
          "w": "top up",
          "m": "(液体を)補充する"
        },
        {
          "w": "fluid",
          "m": "(ブレーキ液・冷却液などの)液類"
        },
        {
          "w": "estimate",
          "m": "見積もり"
        },
        {
          "w": "elsewhere",
          "m": "ほかの場所で"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "drop off",
          "m": "(車などを)預ける、置いていく",
          "star": "★drop box は、営業時間外に鍵や返却物を入れておく箱。"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "冬の点検の通常価格はいくらか。",
          "correct": "第1段落の【2】に a complete winter inspection for $59, about half our usual price「冬の総合点検を、通常価格のおよそ半額の59ドルで」とある。59ドルが通常の約半分なので、通常価格は59×2で約120ドル。よって、(C)が正解。 usual price「通常価格」 about half「およそ半分」",
          "choices": [
            {
              "label": "A",
              "jp": "約30ドル",
              "why": "59ドルをさらに半分にした額。半額になっているのは59ドルのほうなので、計算の向きが逆。"
            },
            {
              "label": "B",
              "jp": "約60ドル",
              "why": "今回の特別価格59ドルにほぼ等しい額。通常価格ではない。"
            },
            {
              "label": "C",
              "jp": "約120ドル"
            },
            {
              "label": "D",
              "jp": "約250ドル",
              "why": "本文の数字からこの額を出す根拠はない。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "見積もりを受け取った客について何が示唆されているか。",
          "correct": "第2段落の【4】で、部品の交換が必要なら作業の前に written estimate「書面の見積もり」を渡すとあり、続く【5】に You are free to have the repair done elsewhere「修理はほかの店でしてもよい」とある。見積もりを見たうえで、この店で修理を頼まなくてもよいということ。よって、(A)が正解。 be free to do「自由に~してよい」 elsewhere「ほかの場所で」",
          "choices": [
            {
              "label": "A",
              "jp": "修理にこの店を使わなくてもよい。"
            },
            {
              "label": "B",
              "jp": "より高い点検料金を払わなければならない。",
              "why": "【5】に the inspection fee will remain the same とあり、ほかで修理しても点検料金は変わらない。"
            },
            {
              "label": "C",
              "jp": "無料の洗車を受けられる。",
              "why": "洗車は【6】で、点検をオンラインで予約した客への特典。見積もりを受けた客とは関係がない。"
            },
            {
              "label": "D",
              "jp": "オンラインで2回目の予約をしなければならない。",
              "why": "そのような記述はない。online が出てくるのは【6】の点検の予約方法。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "前日の夕方に来る客は何をするよう求められているか。",
          "correct": "第3段落の【9】に Vehicles may also be dropped off the evening before「車は前日の夕方に預けてもよい」とあり、続く【10】で Simply leave your keys in the secure box beside the office door「事務所のドアの横の安全な箱に鍵を入れておくだけ」と指示している。この箱を drop box と言い換えている。よって、(D)が正解。 secure「安全な」 drop box「投入箱」",
          "choices": [
            {
              "label": "A",
              "jp": "前もって店に電話する",
              "why": "電話の指示はない。【8】で勧めているのは1週間前の予約で、前日に車を預ける客への指示ではない。"
            },
            {
              "label": "B",
              "jp": "点検の代金をオンラインで払う",
              "why": "online が出てくるのは【6】の予約の話。支払いの方法は書かれていない。"
            },
            {
              "label": "C",
              "jp": "客用の待合室で待つ",
              "why": "前日の夕方に車を置いて帰るのであって、店で待つのではない。customer lounge は本文に出てこない。"
            },
            {
              "label": "D",
              "jp": "鍵を投入箱に入れる"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「洗車は、当社の技術者が点検を行っているあいだに済ませます。」",
          "correct": "挿入文は The wash「その洗車」で始まっているので、直前に洗車の話がなければならない。洗車が出てくるのは第3段落の【6】で、オンライン予約の客は a free car wash on the same visit「同じ来店時に無料の洗車」を受けられるとある。その直後の[3]に入れると、同じ来店で点検と洗車をどう両方こなすかの説明になり、自然につながる。よって、(C)が正解。 take place「行われる」 while「~するあいだに」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前の【2】は点検の値段の話で、洗車はまだ出ていない。The wash が何を指すか分からない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2]は【4】の見積もりと【5】のほかの店での修理の話の間。洗車とはつながらない。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]の前の【8】は予約の勧め、後の【9】は前日に車を預ける話。洗車の話から離れていて The wash が浮いてしまう。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Dandelion Toys\nSchedule for Monday, March 9\n\n【1】Welcome to the team! 【2】Today you will meet the people you will be working with and learn how our products move from the factory to the stores.\n\n| Time | Activity | Location | Led by |\n| 【3】9:00 A.M. | Welcome and photos for building passes | Lobby | Nina Cortes, Human Resources |\n| 【4】9:45 A.M. | Tour of the production floor | Building B | Ken Dang |\n| 【5】11:00 A.M. | Safety testing of new products | Test Lab | Amy Chavez |\n| 【6】12:30 P.M. | Lunch with your department | Cafeteria | |\n| 【7】2:00 P.M. | Entering store orders | Room 204 | Sam Delaney |\n| 【8】3:30 P.M. | Video call with store buyers | Room 204 | Lena Conti, Sales Director |\n\n【9】Please note: Because new equipment is being delivered, Building B will be closed until 10:30 A.M. 【10】Mr. Dang's tour and Ms. Chavez's session will therefore switch times. 【11】Wear closed-toe shoes for the tour. 【12】Safety glasses will be provided at the entrance. 【13】Mr. Delaney, who wrote the software you will use to enter orders, will also give you your login details.",
      "bodyJp": "Dandelion Toys\n3月9日(月)の予定表\n\n【1】チームへようこそ!【2】今日は、一緒に働く人たちに会い、当社の製品が工場から店舗へどのように届くのかを学びます。\n\n| 時刻 | 内容 | 場所 | 担当 |\n| 【3】午前9時 | 歓迎のあいさつと入館証用の写真撮影 | ロビー | Nina Cortes、人事部 |\n| 【4】午前9時45分 | 製造現場の見学 | B棟 | Ken Dang |\n| 【5】午前11時 | 新製品の安全性テスト | 試験室 | Amy Chavez |\n| 【6】午後12時30分 | 所属部署との昼食 | 社員食堂 | |\n| 【7】午後2時 | 店舗からの注文の入力 | 204号室 | Sam Delaney |\n| 【8】午後3時30分 | 店舗のバイヤーとのビデオ通話 | 204号室 | Lena Conti、営業部長 |\n\n【9】ご注意: 新しい機器が搬入されるため、B棟は午前10時30分まで閉鎖されます。【10】そのため、Dang さんの見学と Chavez さんのセッションは時間を入れ替えます。【11】見学には、つま先の覆われた靴をはいてきてください。【12】安全めがねは入口で支給されます。【13】注文の入力に使うソフトウェアを作った Delaney さんが、ログイン情報もお渡しします。",
      "gloss": [
        {
          "w": "production floor",
          "m": "製造現場、生産フロア"
        },
        {
          "w": "building pass",
          "m": "入館証"
        },
        {
          "w": "department",
          "m": "部署"
        },
        {
          "w": "buyer",
          "m": "(店の)仕入れ担当者、バイヤー"
        },
        {
          "w": "switch",
          "m": "~を入れ替える"
        },
        {
          "w": "closed-toe shoes",
          "m": "つま先の覆われた靴",
          "star": "★サンダルなど、つま先が出る靴は不可という意味。工場見学の注意書きで出やすい。"
        },
        {
          "w": "provide",
          "m": "~を支給する、用意する"
        },
        {
          "w": "login details",
          "m": "ログイン情報"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "予定表は誰に向けたものだと考えられるか。",
          "correct": "冒頭の【1】が Welcome to the team!「チームへようこそ」、【3】の最初の予定が photos for building passes「入館証用の写真撮影」なので、入ったばかりの人に向けた1日の予定だと分かる。午後は【7】Entering store orders「店舗からの注文の入力」と、【8】営業部長 Lena Conti さんによる Video call with store buyers「店舗のバイヤーとのビデオ通話」で、製品を店に売る側の仕事を学ぶ内容になっている。新しく採用された営業担当者向けである。よって、(A)が正解。 newly hired「新しく採用された」",
          "choices": [
            {
              "label": "A",
              "jp": "新しく採用された営業担当者"
            },
            {
              "label": "B",
              "jp": "安全検査官",
              "why": "【5】の安全性テストは1日の予定の1つで、担当は Amy Chavez さん。参加者は説明を受ける側である。"
            },
            {
              "label": "C",
              "jp": "製造現場の作業員",
              "why": "【4】の製造現場は見学するだけ。午後の予定は注文の入力とバイヤーとの通話で、売る側の仕事である。"
            },
            {
              "label": "D",
              "jp": "おもちゃ店のバイヤー",
              "why": "【8】の store buyers は、参加者がビデオ通話で話す相手。予定表を受け取る側ではない。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "製造現場の見学は何時に始まると考えられるか。",
          "correct": "表の【4】では、製造現場の見学は9:45 A.M. に Building B「B棟」で行う予定。しかし表の下の【9】に Building B will be closed until 10:30 A.M.「B棟は午前10時30分まで閉鎖」とあり、【10】で Mr. Dang's tour and Ms. Chavez's session will therefore switch times「Dang さんの見学と Chavez さんのセッションは時間を入れ替える」と知らせている。Chavez さんのセッションは【5】で11:00 A.M. なので、入れ替えると見学は午前11時に始まる。よって、(D)が正解。 switch「~を入れ替える」",
          "choices": [
            {
              "label": "A",
              "jp": "午前9時",
              "why": "【3】の歓迎のあいさつと写真撮影の時刻。"
            },
            {
              "label": "B",
              "jp": "午前9時45分",
              "why": "表に書かれた元の時刻。【9】【10】の注意書きで、この時間帯は Chavez さんのセッションに入れ替わる。"
            },
            {
              "label": "C",
              "jp": "午前10時30分",
              "why": "B棟が開く時刻。見学はこの時刻に始まるのではなく、Chavez さんの枠だった11時に移る。"
            },
            {
              "label": "D",
              "jp": "午前11時"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "Delaney さんは誰だと考えられるか。",
          "correct": "表の【7】で、Sam Delaney さんは2時からの Entering store orders「店舗からの注文の入力」の担当。表の下の【13】に Mr. Delaney, who wrote the software you will use to enter orders「注文の入力に使うソフトウェアを作った Delaney さん」とある。wrote the software を software developer「ソフトウェアの開発者」と言い換えている。よって、(B)が正解。 developer「開発者」",
          "choices": [
            {
              "label": "A",
              "jp": "製品の試験担当者",
              "why": "【5】の Safety testing of new products の担当は Amy Chavez さん。"
            },
            {
              "label": "B",
              "jp": "ソフトウェアの開発者"
            },
            {
              "label": "C",
              "jp": "店舗のバイヤー",
              "why": "Delaney さんの担当は【7】の店舗からの注文の入力。store という語から連想させる選択肢で、バイヤーは【8】の通話の相手。"
            },
            {
              "label": "D",
              "jp": "営業部長",
              "why": "【8】に Lena Conti, Sales Director とあり、営業部長は Conti さん。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "参加者は何をするよう求められているか。",
          "correct": "表の下の【11】に Wear closed-toe shoes for the tour「見学にはつま先の覆われた靴をはいてくること」とある。closed-toe shoes を suitable footwear「ふさわしい履き物」と言い換えている。よって、(D)が正解。 suitable「ふさわしい」 footwear「履き物」",
          "choices": [
            {
              "label": "A",
              "jp": "昼食の申し込みをする",
              "why": "【6】は所属部署との昼食の予定。申し込みの指示はない。"
            },
            {
              "label": "B",
              "jp": "自分の安全めがねを持ってくる",
              "why": "【12】に Safety glasses will be provided at the entrance とあり、入口で支給される。持参する必要はない。"
            },
            {
              "label": "C",
              "jp": "前もって写真を撮っておく",
              "why": "写真は【3】で、当日の午前9時にロビーで撮る。事前に用意するものではない。"
            },
            {
              "label": "D",
              "jp": "ふさわしい履き物をはく"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "Daylight Photo Studio\nSPRING PORTRAIT COUPON\n\n【1】Save 25% on any portrait session booked between April 1 and May 31.\n\n| Session | Length | Regular price | Includes |\n| 【2】Individual headshot | 30 minutes | $120 | 3 edited images |\n| 【3】Family portrait | 1 hour | $240 | 10 edited images |\n| 【4】Team photos (up to 12 people) | 2 hours | $480 | Individual and group images |\n\nTerms:\n- 【5】Present this coupon upon arrival for your session. 【6】It cannot be applied to sessions that have already been paid for.\n- 【7】Team photos can be taken at our studio or at your workplace. 【8】A travel fee of $50 applies to locations more than 20 miles from the studio.\n- 【9】Prints and frames can be ordered at the studio after your session. 【10】Digital images are delivered electronically within five business days at no charge. 【11】The coupon does not apply to those, and they must be paid for when ordered.\n- 【12】One coupon per session.\n\n410 Main Street, Omaha, NE  |  402-555-0193",
      "bodyJp": "Daylight Photo Studio\n春のポートレート・クーポン\n\n【1】4月1日から5月31日までにご予約いただいたポートレート撮影は、どれも25%引きになります。\n\n| 撮影 | 時間 | 通常価格 | 含まれるもの |\n| 【2】個人の顔写真 | 30分 | 120ドル | 加工済み画像3枚 |\n| 【3】家族写真 | 1時間 | 240ドル | 加工済み画像10枚 |\n| 【4】チーム写真(12人まで) | 2時間 | 480ドル | 個人とグループの画像 |\n\n条件:\n- 【5】撮影でご来店の際に、このクーポンをご提示ください。【6】すでに代金をお支払い済みの撮影には使えません。\n- 【7】チーム写真は、当スタジオでもお客様の職場でも撮影できます。【8】スタジオから20マイルを超える場所には、50ドルの出張料がかかります。\n- 【9】プリントと額は、撮影後にスタジオでご注文いただけます。【10】デジタル画像は、5営業日以内に無料で電子的にお届けします。【11】クーポンはそれら(プリントと額)には使えず、ご注文時にお支払いいただく必要があります。\n- 【12】クーポンは1回の撮影につき1枚です。\n\n410 Main Street, Omaha, NE  |  402-555-0193",
      "gloss": [
        {
          "w": "portrait",
          "m": "肖像写真、ポートレート"
        },
        {
          "w": "headshot",
          "m": "顔写真",
          "star": "★胸から上を写した写真。名刺や社員紹介に使うもの。"
        },
        {
          "w": "edited",
          "m": "加工済みの、編集済みの"
        },
        {
          "w": "present",
          "m": "~を提示する"
        },
        {
          "w": "upon arrival",
          "m": "到着時に"
        },
        {
          "w": "apply to ~",
          "m": "~に適用される"
        },
        {
          "w": "travel fee",
          "m": "出張料"
        },
        {
          "w": "at no charge",
          "m": "無料で"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "クーポンについて何が示されているか。",
          "correct": "クーポンの冒頭の【1】に Save 25% on any portrait session booked between April 1 and May 31「4月1日から5月31日までに予約した撮影は25%引き」とある。4月と5月の2か月間に使えるクーポンなので、有効期間はおよそ2か月。よって、(C)が正解。 valid「有効な」",
          "choices": [
            {
              "label": "A",
              "jp": "予約の際に提示しなければならない。",
              "why": "【5】に Present this coupon upon arrival for your session とあり、提示するのは撮影で来店したとき。予約のときではない。"
            },
            {
              "label": "B",
              "jp": "初めての客だけが使える。",
              "why": "初回の客に限る条件はない。【1】では any portrait session が対象。"
            },
            {
              "label": "C",
              "jp": "約2か月間有効である。"
            },
            {
              "label": "D",
              "jp": "1回の撮影に2枚使える。",
              "why": "【12】に One coupon per session とあり、1回の撮影に使えるのは1枚だけ。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "スタジオから30マイル離れた事務所でチーム写真を撮る会社は、いくら払うことになるか。",
          "correct": "表の【4】で、チーム写真の通常価格は480ドル。【1】の25%引きを使うと、480×0.75=360ドル。さらに【7】でチーム写真は職場でも撮れるとあり、【8】に A travel fee of $50 applies to locations more than 20 miles from the studio「スタジオから20マイルを超える場所には50ドルの出張料」とある。30マイルはこれに当たるので、360+50=410ドル。よって、(B)が正解。 travel fee「出張料」 more than ~「~を超える」",
          "choices": [
            {
              "label": "A",
              "jp": "360ドル",
              "why": "割引後の撮影料だけの額。30マイルは20マイルを超えているので、【8】の出張料50ドルを足し忘れている。"
            },
            {
              "label": "B",
              "jp": "410ドル"
            },
            {
              "label": "C",
              "jp": "480ドル",
              "why": "表の通常価格のまま。【1】の25%引きを使っていない。"
            },
            {
              "label": "D",
              "jp": "530ドル",
              "why": "480+50で、出張料は足したが【1】の割引を引き忘れた額。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "クーポンによると、客は何に対して正規の料金を払わなければならないか。",
          "correct": "条件の3つめの項目の【9】で、Prints and frames「プリントと額」は撮影後に注文できると説明し、【11】に The coupon does not apply to those, and they must be paid for when ordered「クーポンはそれらには使えず、注文時に支払う必要がある」とある。those は、直前の【10】で無料と書かれたデジタル画像ではなく、お金のかかる【9】のプリントと額を指す。割引のないプリントを Printed copies of photos と言い換えている。よって、(C)が正解。 full price「正規の料金、定価」 apply to ~「~に適用される」",
          "choices": [
            {
              "label": "A",
              "jp": "チーム写真の追加の人数",
              "why": "【4】の up to 12 people は人数の上限で、追加の人数の料金はどこにも書かれていない。"
            },
            {
              "label": "B",
              "jp": "個人の顔写真",
              "why": "【2】の顔写真も【1】の any portrait session に入るので、25%引きになる。"
            },
            {
              "label": "C",
              "jp": "写真のプリント"
            },
            {
              "label": "D",
              "jp": "加工済みのデジタル画像",
              "why": "【10】に Digital images are delivered ... at no charge とあり、デジタル画像は無料。【11】の those をデジタル画像のことだと読むと引っかかる。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "Daylight Photo Studio について何が示唆されているか。",
          "correct": "条件の2つめの項目の【7】に Team photos can be taken at our studio or at your workplace「チーム写真はスタジオでも客の職場でも撮れる」とあり、【8】では遠い場所への出張料も決めている。スタジオの外に出かけて撮影することもあると分かる。よって、(A)が正解。 outside「~の外で」",
          "choices": [
            {
              "label": "A",
              "jp": "スタジオの外で撮る写真もある。"
            },
            {
              "label": "B",
              "jp": "週7日営業している。",
              "why": "営業日の記述はどこにもない。"
            },
            {
              "label": "C",
              "jp": "地元の芸術家が作った額を売っている。",
              "why": "【9】で額を注文できるとあるが、誰が作った額かは書かれていない。"
            },
            {
              "label": "D",
              "jp": "複数の店舗がある。",
              "why": "クーポンの最後に書かれている住所は 410 Main Street の1か所だけ。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nDirect Staffing Partners\nNotice to All Temporary Workers\n\n【1】Beginning on July 7, timesheets must be submitted through our mobile app instead of on paper. 【2】Each Friday, you will be paid for all hours recorded in the app by 11:59 P.M. on the previous Sunday. 【3】Hours recorded after that time will be included in the following week's payment.\n\n【4】Assignments will now be offered through the app as well. 【5】Workers who accept a weekend assignment by the Wednesday before it will earn an extra $2 per hour for those shifts.\n\n【6】Our office staff can install the app on your phone and show you how to use it. 【7】Please visit us at 85 Grant Avenue, Pittsburgh, between 8:00 A.M. and 5:00 P.M. on weekdays.\n\n[DOCUMENT 2]\nTo: help@directstaffing.com\nFrom: Luis Carvalho\nDate: July 21\nSubject: Missing hours\n\nHello,\n\n【8】Since July 7, I have been inspecting incoming shipments at a warehouse on Crane Road. 【9】I also covered a weekend shift there on July 12 and 13 after accepting the assignment on Thursday, July 10. 【10】However, my payment last Friday did not include those hours. 【11】I finished work late on Sunday and entered my hours at about 12:30 A.M. on Monday. 【12】Could you tell me when I will be paid for them?\n\n【13】Also, I replaced my phone yesterday, and I have not been able to set up the app on it. 【14】I will stop by your office on Wednesday afternoon for assistance.\n\nThank you,\nLuis Carvalho",
      "bodyJp": "[文書1]\nDirect Staffing Partners\n派遣スタッフの皆様へのお知らせ\n\n【1】7月7日から、勤務時間表は紙ではなく、当社のモバイルアプリで提出していただきます。【2】毎週金曜日に、前の日曜日の午後11時59分までにアプリに記録されたすべての時間分をお支払いします。【3】その時刻より後に記録された時間は、翌週のお支払いに含まれます。\n\n【4】今後は、仕事の割り当てもアプリでご案内します。【5】週末の仕事を、その前の水曜日までに引き受けた方は、その勤務について1時間あたり2ドル多く受け取れます。\n\n【6】事務所のスタッフが、皆様の電話にアプリを入れ、使い方をご説明します。【7】平日の午前8時から午後5時までの間に、Pittsburgh の 85 Grant Avenue にお越しください。\n\n[文書2]\n宛先: help@directstaffing.com\n差出人: Luis Carvalho\n日付: 7月21日\n件名: 支払われていない時間\n\nこんにちは。\n\n【8】7月7日から、私は Crane Road の倉庫で入荷品の検品をしています。【9】また、7月10日(木)に仕事を引き受けて、7月12日と13日にはそこで週末の勤務にも入りました。【10】ところが、先週の金曜日の支払いには、その時間分が含まれていませんでした。【11】日曜日は仕事が終わるのが遅く、時間を入力したのは月曜日の午前0時30分ごろでした。【12】その分がいつ支払われるか教えていただけますか。\n\n【13】それから、昨日電話を買い替えたのですが、新しい電話にアプリを設定できていません。【14】水曜日の午後に事務所に寄って、手伝っていただこうと思います。\n\nよろしくお願いします。\nLuis Carvalho",
      "gloss": [
        {
          "w": "temporary worker",
          "m": "派遣スタッフ、臨時の働き手"
        },
        {
          "w": "timesheet",
          "m": "勤務時間表"
        },
        {
          "w": "record",
          "m": "~を記録する、入力する"
        },
        {
          "w": "assignment",
          "m": "(割り当てられた)仕事"
        },
        {
          "w": "install",
          "m": "(アプリなどを)入れる、インストールする"
        },
        {
          "w": "incoming shipment",
          "m": "入荷品"
        },
        {
          "w": "cover a shift",
          "m": "(人の代わりに)勤務を受け持つ"
        },
        {
          "w": "stop by",
          "m": "立ち寄る"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "お知らせの目的は何か。",
          "correct": "文書1のお知らせの冒頭【1】に Beginning on July 7, timesheets must be submitted through our mobile app instead of on paper「7月7日から、勤務時間表は紙ではなくアプリで提出」とある。働いた時間を報告する方法が変わることを知らせており、これを a new way to report work hours と言い換えている。【2】【3】の支払いの区切りも、【6】【7】のアプリの手伝いも、この新しい方法についての説明である。よって、(A)が正解。 report「~を報告する」",
          "choices": [
            {
              "label": "A",
              "jp": "勤務時間を報告する新しい方法を紹介すること"
            },
            {
              "label": "B",
              "jp": "時給の引き上げを説明すること",
              "why": "【5】の2ドル増しは、週末の仕事を水曜日までに引き受けた人だけへの上乗せ。時給全体が上がる話ではなく、お知らせの中心でもない。"
            },
            {
              "label": "C",
              "jp": "週末の勤務者を募集すること",
              "why": "【5】は週末の仕事を早く引き受けた場合の条件の説明で、人を募集しているのではない。"
            },
            {
              "label": "D",
              "jp": "新しい営業時間を知らせること",
              "why": "【7】の午前8時から午後5時は、事務所に来てもらう時間の案内。新しくなったとは書かれていない。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "お知らせの第1段落・2行目にある recorded に最も意味が近いのは",
          "correct": "文書1の【2】に you will be paid for all hours recorded in the app「アプリに recorded されたすべての時間分が支払われる」とある。働いた時間をアプリに「記録する、書き込む」という意味で、最も近いのは entered「入力された」。文書2の【11】でも Carvalho さんが entered my hours と、同じことを enter で表している。よって、(B)が正解。 enter「~を入力する」",
          "choices": [
            {
              "label": "A",
              "jp": "覚えられた",
              "why": "record を「記憶」と取ると選んでしまう。ここはアプリに書き込むことで、頭で覚えることではない。"
            },
            {
              "label": "B",
              "jp": "入力された"
            },
            {
              "label": "C",
              "jp": "発表された",
              "why": "時間をアプリに「発表する」では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "測られた",
              "why": "時間を「測る」という連想を誘う語。アプリは時間を測るのではなく、働いた人が時間を入力するもの。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Carvalho さんは週末の勤務の分を、いつ支払われると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【9】で週末の勤務は7月12日と13日、【11】で時間を入力したのは日曜日の勤務の後の at about 12:30 A.M. on Monday「月曜日の午前0時30分ごろ」。文書1の【2】では、金曜日に払われるのは前の日曜日の午後11時59分までに記録した分で、【3】に Hours recorded after that time will be included in the following week's payment「それより後に記録した時間は翌週の支払いに入る」とある。7月10日が木曜日なので、13日が日曜日、18日が金曜日。入力が締め切りを過ぎたため18日には払われず(【10】)、その翌週の金曜日である7月25日に払われる。よって、(D)が正解。 following week「翌週」",
          "choices": [
            {
              "label": "A",
              "jp": "7月18日",
              "why": "【10】の my payment last Friday に当たる日。この支払いに週末の分は入らなかった。"
            },
            {
              "label": "B",
              "jp": "7月21日",
              "why": "メールを書いた日付で、月曜日。支払いは金曜日に行われる。"
            },
            {
              "label": "C",
              "jp": "7月23日",
              "why": "水曜日で、【14】で事務所に寄ると言っている日。支払いの日ではない。"
            },
            {
              "label": "D",
              "jp": "7月25日"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Carvalho さんが1時間あたり2ドルの上乗せを受けられないと考えられるのはなぜか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【5】に Workers who accept a weekend assignment by the Wednesday before it will earn an extra $2 per hour「週末の仕事をその前の水曜日までに引き受けた人は、1時間あたり2ドル多く受け取る」とある。文書2の【9】で、Carvalho さんが12日・13日の週末の仕事を引き受けたのは Thursday, July 10「7月10日(木)」。締め切りの水曜日(9日)を1日過ぎている。よって、(D)が正解。 too late「遅すぎて」",
          "choices": [
            {
              "label": "A",
              "jp": "アプリを使って仕事を引き受けなかった。",
              "why": "文書1の【4】で仕事の割り当てはアプリで案内されるが、Carvalho さんがアプリを使わなかったという記述はない。問題は引き受けた日である。"
            },
            {
              "label": "B",
              "jp": "紙の勤務表を提出した。",
              "why": "文書2の【11】で、Carvalho さんは時間をアプリに entered している。紙では出していない。"
            },
            {
              "label": "C",
              "jp": "平日しか働かなかった。",
              "why": "文書2の【9】で、7月12日と13日の週末の勤務に入っている。"
            },
            {
              "label": "D",
              "jp": "仕事を引き受けるのが遅すぎた。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Carvalho さんはなぜ水曜日に事務所へ行きたいのか。",
          "correct": "文書2の【13】に I replaced my phone yesterday, and I have not been able to set up the app on it「昨日電話を買い替え、新しい電話にアプリを設定できていない」とあり、続く【14】で I will stop by your office on Wednesday afternoon for assistance「水曜日の午後に事務所に寄って手伝ってもらう」と書いている。文書1の【6】でも、事務所のスタッフがアプリを入れて使い方を教えると案内している。app を application と言い換えている。よって、(B)が正解。 assistance「手伝い」",
          "choices": [
            {
              "label": "A",
              "jp": "週末の仕事を引き受けるため",
              "why": "文書1の【4】で、仕事の割り当てはアプリで行う。事務所に行く理由としては書かれていない。"
            },
            {
              "label": "B",
              "jp": "アプリの手伝いをしてもらうため"
            },
            {
              "label": "C",
              "jp": "支払いを受け取るため",
              "why": "支払いについては【12】でいつになるかを尋ねているだけ。事務所で受け取るという話はない。"
            },
            {
              "label": "D",
              "jp": "紙の勤務表を提出するため",
              "why": "文書1の【1】で、7月7日から勤務時間表は紙ではなくアプリで出すことになっている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nCrane Art Museum Shop\nOnline Order Invoice\n\n【1】Order number: 5512     Order date: October 2\n【2】Ship to: Helen Donovan, 27 Bay Street, Hartford, CT 06103\n\n| Item | Qty | Price |\n| 【3】Poster, Harbor at Dawn (framed) | 1 | $85.00 |\n| 【4】Notebook set (3 designs) | 2 | $36.00 |\n| 【5】Mug with museum logo | 4 | $48.00 |\n| 【6】Subtotal | | $169.00 |\n| 【7】Member discount (10%) | | -$16.90 |\n| 【8】Shipping | | $12.00 |\n| Total | | $164.10 |\n\n【9】Museum members receive 10 percent off every purchase. 【10】Shipping is free on orders of $200 or more before discounts. 【11】Items in their original condition may be returned within 30 days for a full refund. 【12】Framed posters can be accepted only in their original box.\n\n[DOCUMENT 2]\nTo: shop@craneartmuseum.org\nFrom: Helen Donovan\nDate: October 9\nSubject: Order 5512\n\nHello,\n\n【13】My order arrived on Monday, and the notebooks are lovely. 【14】The designs look even better than on your Web site. 【15】I teach art at a high school here in Hartford, and my students will use them for sketching when we visit your museum next month.\n\n【16】Unfortunately, one of the mugs was cracked when I opened the package. 【17】Could you send a replacement? I have attached a photograph of it.\n\n【18】I also have a question about the poster. 【19】I meant to order it without a frame, since our school already has frames for the hallway. 【20】Your Web site lists the unframed version at $45. 【21】Could I exchange the one I received and get the difference back? 【22】I am afraid I have already recycled the box it came in.\n\nBest regards,\nHelen Donovan",
      "bodyJp": "[文書1]\nCrane Art Museum Shop\nオンライン注文の請求書\n\n【1】注文番号: 5512     注文日: 10月2日\n【2】送付先: Helen Donovan, 27 Bay Street, Hartford, CT 06103\n\n| 品目 | 数量 | 価格 |\n| 【3】ポスター「Harbor at Dawn」(額入り) | 1 | 85.00ドル |\n| 【4】ノートのセット(3種類のデザイン) | 2 | 36.00ドル |\n| 【5】美術館のロゴ入りマグカップ | 4 | 48.00ドル |\n| 【6】小計 | | 169.00ドル |\n| 【7】会員割引(10%) | | -16.90ドル |\n| 【8】送料 | | 12.00ドル |\n| 合計 | | 164.10ドル |\n\n【9】美術館の会員は、すべてのお買い物が10パーセント引きになります。【10】割引前の金額が200ドル以上のご注文は、送料無料です。【11】元の状態の品物は、30日以内であれば返品して全額の返金を受けられます。【12】額入りのポスターは、元の箱に入っている場合に限り受け付けます。\n\n[文書2]\n宛先: shop@craneartmuseum.org\n差出人: Helen Donovan\n日付: 10月9日\n件名: 注文5512\n\nこんにちは。\n\n【13】注文した品が月曜日に届きました。ノートはとてもすてきです。【14】デザインはウェブサイトで見るよりさらに良く見えます。【15】私はここ Hartford の高校で美術を教えていて、来月そちらの美術館を訪れる際に、生徒たちがスケッチ用に使う予定です。\n\n【16】残念ながら、包みを開けたとき、マグカップの1つにひびが入っていました。【17】代わりの品を送っていただけますか。その写真を添付しました。\n\n【18】ポスターについても質問があります。【19】学校にはすでに廊下用の額があるので、額なしで注文するつもりでした。【20】ウェブサイトには、額なしの版が45ドルで載っています。【21】届いたものを交換して、差額を返してもらうことはできますか。【22】あいにく、届いたときの箱はもうリサイクルに出してしまいました。",
      "gloss": [
        {
          "w": "ship to",
          "m": "送付先"
        },
        {
          "w": "subtotal",
          "m": "小計"
        },
        {
          "w": "member discount",
          "m": "会員割引"
        },
        {
          "w": "original condition",
          "m": "元の状態",
          "star": "★使っていない、傷めていない状態のこと。返品条件の決まり文句。"
        },
        {
          "w": "full refund",
          "m": "全額の返金"
        },
        {
          "w": "cracked",
          "m": "ひびの入った"
        },
        {
          "w": "replacement",
          "m": "代わりの品"
        },
        {
          "w": "difference",
          "m": "差額"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "請求書によると、注文5512について正しいことは何か。",
          "correct": "文書1の請求書の表の【7】に Member discount (10%) -$16.90「会員割引(10%) マイナス16.90ドル」とあり、小計169ドルから割引が引かれている。よって、(C)が正解。 apply「~を適用する」",
          "choices": [
            {
              "label": "A",
              "jp": "10月9日に注文された。",
              "why": "【1】の注文日は October 2。10月9日は文書2のメールの日付。"
            },
            {
              "label": "B",
              "jp": "送料無料で発送された。",
              "why": "【8】に送料12ドルとあり、無料ではない。"
            },
            {
              "label": "C",
              "jp": "割引が適用された。"
            },
            {
              "label": "D",
              "jp": "ノートのセットが4つ含まれていた。",
              "why": "【4】のノートのセットは2つ。4は【5】のマグカップの数で、行を取り違えると選んでしまう。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "Donovan さんは誰だと考えられるか。",
          "correct": "文書2のメールの【15】に I teach art at a high school here in Hartford「Hartford の高校で美術を教えている」とあり、生徒を連れて美術館を訪れる予定も書いている。高校の美術の先生である。よって、(B)が正解。 teach「~を教える」",
          "choices": [
            {
              "label": "A",
              "jp": "額縁職人",
              "why": "【19】の額は、学校の廊下用にすでにある額のこと。額を作る仕事をしているのではない。"
            },
            {
              "label": "B",
              "jp": "学校の教師"
            },
            {
              "label": "C",
              "jp": "美術館の職員",
              "why": "Donovan さんは美術館のショップに注文した客で、【15】では生徒を連れて美術館を訪れる側として書いている。"
            },
            {
              "label": "D",
              "jp": "プロの画家",
              "why": "美術を教えてはいるが、絵を描くことを仕事にしているという記述はない。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Donovan さんはマグカップについて店に何をするよう頼んでいるか。",
          "correct": "文書2の【16】に one of the mugs was cracked「マグカップの1つにひびが入っていた」とあり、続く【17】で Could you send a replacement?「代わりの品を送ってもらえないか」と頼んでいる。replacement を a new one と言い換えている。よって、(B)が正解。 replacement「代わりの品」",
          "choices": [
            {
              "label": "A",
              "jp": "傷を直す",
              "why": "頼んでいるのは代わりの品を送ることで、ひびを直すことではない。"
            },
            {
              "label": "B",
              "jp": "新しいものを送る"
            },
            {
              "label": "C",
              "jp": "注文全体の代金を返す",
              "why": "ノートは【13】【14】で気に入っており、注文全体の返金は求めていない。文書1の【11】の full refund から連想させる選択肢。"
            },
            {
              "label": "D",
              "jp": "学校まで引き取りに来る",
              "why": "引き取りの話はない。【17】で送っているのは写真である。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Donovan さんはなぜ送料を請求されたのか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【10】に Shipping is free on orders of $200 or more before discounts「割引前で200ドル以上の注文は送料無料」とある。【6】の小計(割引前の金額)は169ドルで、200ドルに届いていない。そのため【8】で送料12ドルがかかった。よって、(C)が正解。 a certain amount「一定の金額」",
          "choices": [
            {
              "label": "A",
              "jp": "市外に住んでいる。",
              "why": "送料が無料になる条件は【10】の金額だけで、住所は関係ない。"
            },
            {
              "label": "B",
              "jp": "速い配送を頼んだ。",
              "why": "配送の速さについての記述はどこにもない。"
            },
            {
              "label": "C",
              "jp": "注文が一定の金額に届かなかった。"
            },
            {
              "label": "D",
              "jp": "美術館の会員ではない。",
              "why": "【7】で会員割引を受けているので、Donovan さんは会員である。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "ポスターについての Donovan さんの頼みはどうなると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【19】-【21】で、Donovan さんは届いた額入りのポスターを額なしのものに交換したいと頼んでいる。しかし【22】に I have already recycled the box it came in「届いたときの箱はもうリサイクルに出した」とある。文書1の【12】には Framed posters can be accepted only in their original box「額入りのポスターは元の箱に入っている場合に限り受け付ける」とあるので、この交換は受け付けてもらえない。よって、(D)が正解。 accept「~を受け付ける」",
          "choices": [
            {
              "label": "A",
              "jp": "30日後に処理される。",
              "why": "30日は【11】の返品の期限。10月2日の注文に対して10月9日のメールなので期限内だが、問題は箱がないことである。"
            },
            {
              "label": "B",
              "jp": "美術館の額装部門に回される。",
              "why": "額装部門についての記述はない。"
            },
            {
              "label": "C",
              "jp": "費用なしで認められる。",
              "why": "【12】の条件を満たしていないので、認められない。"
            },
            {
              "label": "D",
              "jp": "受け付けられない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nDaybreak Air\nChecked Baggage Fees: Effective May 1\n\n| Item | Paid online* | Paid at the airport |\n| 【1】First checked bag | $30 | $40 |\n| 【2】Second checked bag | $45 | $55 |\n| 【3】Sports equipment (golf clubs, skis, bicycles) | $60 | $60 |\n\n【4】*Online payment is available until 24 hours before departure.\n\n【5】Members of the Daybreak Club may check their first bag free of charge. 【6】This benefit does not apply to sports equipment. 【7】Bags weighing more than 50 pounds are subject to an additional fee of $75. 【8】Passengers traveling with musical instruments should consult our Web site for additional requirements. 【9】To request a refund of a baggage fee, please contact Customer Relations within 30 days of travel.\n\n[DOCUMENT 2]\nTo: Customer Relations, Daybreak Air\nFrom: Kevin Cunningham\nDate: May 6\nSubject: Baggage charges on May 3\n\nDear Customer Relations,\n\n【10】On May 3, I flew from Spokane to Sacramento on flight DA 312, which departed at 7:15 A.M. 【11】I tried to pay for my bags online at about 9:00 the night before, but your Web site would not accept my payment. 【12】I therefore paid at the check-in counter.\n\n【13】I fly with your airline almost every month for work, and I have been a Daybreak Club member for three years. 【14】However, my receipt shows a charge for each of my items. 【15】I would appreciate a refund of any amount that I should not have paid. A copy of the receipt is attached.\n\nSincerely,\nKevin Cunningham\n\n[DOCUMENT 3]\nDaybreak Air Baggage Receipt\n\nPassenger: Kevin Cunningham\n【16】Club member no.: 448120\nFlight: DA 312, May 3\n【17】Paid at: Spokane check-in counter, 6:05 A.M.\nPayment method: Credit card\n\n| Item | Weight | Fee |\n| 【18】Suitcase | 42 lb | $40.00 |\n| 【19】Golf clubs | 31 lb | $60.00 |\n| Total | | $100.00 |\n\n【20】Please keep this receipt. It will be required for any refund request or baggage claim.",
      "bodyJp": "[文書1]\nDaybreak Air\n受託手荷物の料金: 5月1日から適用\n\n| 品目 | オンラインで支払い* | 空港で支払い |\n| 【1】1個目の受託手荷物 | 30ドル | 40ドル |\n| 【2】2個目の受託手荷物 | 45ドル | 55ドル |\n| 【3】スポーツ用品(ゴルフクラブ、スキー、自転車) | 60ドル | 60ドル |\n\n【4】*オンラインでのお支払いは、出発の24時間前までご利用いただけます。\n\n【5】Daybreak Club の会員は、1個目の手荷物を無料で預けられます。【6】この特典はスポーツ用品には適用されません。【7】重さが50ポンドを超える手荷物には、75ドルの追加料金がかかります。【8】楽器をお持ちのお客様は、そのほかの条件について当社のウェブサイトをご確認ください。【9】手荷物料金の払い戻しをご希望の場合は、ご旅行から30日以内にお客様相談窓口へご連絡ください。\n\n[文書2]\n宛先: Daybreak Air お客様相談窓口\n差出人: Kevin Cunningham\n日付: 5月6日\n件名: 5月3日の手荷物料金\n\nお客様相談窓口御中\n\n【10】5月3日、私は午前7時15分発の DA 312便で Spokane から Sacramento へ移動しました。【11】前の晩の9時ごろにオンラインで手荷物の料金を払おうとしたのですが、ウェブサイトで支払いを受け付けてもらえませんでした。【12】そのため、チェックインカウンターで支払いました。\n\n【13】私は仕事でほぼ毎月御社の便を利用しており、3年前から Daybreak Club の会員です。【14】ところが、領収書を見ると、荷物の1つ1つに料金がかかっています。【15】払う必要のなかった金額があれば、払い戻していただけるとありがたいです。領収書の写しを添付します。\n\n敬具\nKevin Cunningham\n\n[文書3]\nDaybreak Air 手荷物領収書\n\n乗客: Kevin Cunningham\n【16】クラブ会員番号: 448120\n便: DA 312、5月3日\n【17】支払い場所: Spokane チェックインカウンター、午前6時5分\n支払い方法: クレジットカード\n\n| 品目 | 重さ | 料金 |\n| 【18】スーツケース | 42ポンド | 40.00ドル |\n| 【19】ゴルフクラブ | 31ポンド | 60.00ドル |\n| 合計 | | 100.00ドル |\n\n【20】この領収書は保管してください。払い戻しの請求や、手荷物についての申し立ての際に必要になります。",
      "gloss": [
        {
          "w": "checked bag",
          "m": "受託手荷物、預け入れ荷物"
        },
        {
          "w": "effective",
          "m": "(日付から)有効な、適用される"
        },
        {
          "w": "departure",
          "m": "出発"
        },
        {
          "w": "benefit",
          "m": "特典"
        },
        {
          "w": "be subject to ~",
          "m": "~の対象となる"
        },
        {
          "w": "consult",
          "m": "~を調べる、確認する"
        },
        {
          "w": "Customer Relations",
          "m": "お客様相談窓口"
        },
        {
          "w": "baggage claim",
          "m": "手荷物についての申し立て",
          "star": "★空港の「手荷物受取所」の意味もある。ここでは紛失・破損などの申し出のこと。"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "手荷物の料金について何が示されているか。",
          "correct": "文書1の表の【1】【2】を見ると、1個目の手荷物はオンラインなら30ドル、空港なら40ドル、2個目は45ドルと55ドルで、オンラインで払うほうが安い。【4】でオンラインの支払いは出発の24時間前までとされているので、事前に払う場合の料金である。Paid online を paid in advance と言い換えている。よって、(D)が正解。 in advance「前もって」",
          "choices": [
            {
              "label": "A",
              "jp": "フライトの後に自動で払い戻される。",
              "why": "【9】で、払い戻しを受けるには Customer Relations に連絡する必要がある。自動ではない。"
            },
            {
              "label": "B",
              "jp": "どの種類の品物でも同じである。",
              "why": "1個目、2個目、スポーツ用品で料金が違う。【3】のスポーツ用品だけはオンラインでも空港でも60ドルで、そこから連想させる選択肢。"
            },
            {
              "label": "C",
              "jp": "国際便にだけ適用される。",
              "why": "そのような記述はない。文書2の便も Spokane から Sacramento への国内便である。"
            },
            {
              "label": "D",
              "jp": "前もって払うと安くなるものがある。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Cunningham さんはなぜメールを書いたのか。",
          "correct": "文書2のメールの【14】で、領収書では荷物の1つ1つに料金がかかっていると指摘し、【15】で I would appreciate a refund of any amount that I should not have paid「払う必要のなかった金額を払い戻してほしい」と書いている。refund を some money back と言い換えている。よって、(A)が正解。 refund「払い戻し」",
          "choices": [
            {
              "label": "A",
              "jp": "お金の一部を返してもらうため"
            },
            {
              "label": "B",
              "jp": "手荷物の紛失を届けるため",
              "why": "文書3の【20】の baggage claim から連想させる選択肢。荷物がなくなったという話はない。"
            },
            {
              "label": "C",
              "jp": "会員プログラムに入るため",
              "why": "【13】で、すでに3年前から Daybreak Club の会員である。"
            },
            {
              "label": "D",
              "jp": "便の遅れを報告するため",
              "why": "【10】で便の出発時刻に触れているが、遅れたという話はない。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Cunningham さんがオンラインで支払えなかったのはなぜだと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【10】で、便は5月3日の午前7時15分発。【11】で、オンラインで払おうとしたのは at about 9:00 the night before「前の晩の9時ごろ」で、出発のおよそ10時間前である。文書1の【4】に Online payment is available until 24 hours before departure「オンラインの支払いは出発の24時間前まで」とあるので、すでに締め切りを過ぎていた。よって、(B)が正解。 close to ~「~に近い」",
          "choices": [
            {
              "label": "A",
              "jp": "クラブ会員は空港で払わなければならない。",
              "why": "そのような決まりはない。会員について書かれているのは【5】の1個目が無料という特典だけ。"
            },
            {
              "label": "B",
              "jp": "出発時刻に近すぎる時間に払おうとした。"
            },
            {
              "label": "C",
              "jp": "荷物が重すぎた。",
              "why": "文書3の【18】【19】で荷物は42ポンドと31ポンド。どちらも50ポンド以下で、追加料金の対象にもなっていない。"
            },
            {
              "label": "D",
              "jp": "ウェブサイトが修理のため停止していた。",
              "why": "そのような記述はない。Cunningham さん自身も、払えなかった理由は書いていない。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Cunningham さんはいくら払い戻しを受けると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書3の【16】に会員番号があり、文書2の【13】でも Daybreak Club の会員だと書いている。文書1の【5】で会員は1個目の手荷物が無料だが、【6】に This benefit does not apply to sports equipment「この特典はスポーツ用品には適用されない」とある。文書3の領収書では、【18】のスーツケースに40ドル、【19】のゴルフクラブに60ドルが払われている。スーツケースは無料のはずなので40ドルが払い戻しの対象、ゴルフクラブの60ドルは正当な料金。どちらも50ポンド以下なので【7】の追加料金もない。よって、(B)が正解。 refund「~を払い戻す」",
          "choices": [
            {
              "label": "A",
              "jp": "10ドル",
              "why": "1個目の手荷物の空港払い40ドルとオンライン払い30ドルの差。オンラインで払えなかった分の差額だと考えると選んでしまうが、会員なのでスーツケースは丸ごと無料になる。"
            },
            {
              "label": "B",
              "jp": "40ドル"
            },
            {
              "label": "C",
              "jp": "60ドル",
              "why": "ゴルフクラブの料金。【6】で会員の特典はスポーツ用品には使えないので、これは払い戻されない。"
            },
            {
              "label": "D",
              "jp": "100ドル",
              "why": "領収書の合計。【14】の each of my items から全部返ってくると考えると引っかかる。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "領収書によると、Cunningham さんはどこで料金を払ったか。",
          "correct": "文書3の領収書の【17】に Paid at: Spokane check-in counter「支払い場所: Spokane のチェックインカウンター」とある。よって、(A)が正解。 check-in counter「チェックインカウンター」",
          "choices": [
            {
              "label": "A",
              "jp": "Spokane のカウンター"
            },
            {
              "label": "B",
              "jp": "会社のウェブサイト",
              "why": "文書2の【11】で、ウェブサイトでは支払いを受け付けてもらえなかった。"
            },
            {
              "label": "C",
              "jp": "Sacramento のカウンター",
              "why": "Sacramento は文書2の【10】にある到着地。出発地の Spokane と取り違えさせる選択肢。"
            },
            {
              "label": "D",
              "jp": "飛行機の機内",
              "why": "機内で払ったという記述はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nDaily Bread Bakery\nBreakfast Catering for Offices\n\n【1】Start your next meeting with pastries baked the same morning in our kitchen on Fifth Street. 【2】Each tray includes an assortment of muffins, croissants, and seasonal fruit pastries.\n\n| Tray | Serves | Price |\n| 【3】Small | 8-10 people | $45 |\n| 【4】Medium | 12-15 people | $65 |\n| 【5】Large | 20-25 people | $95 |\n\n- 【6】Coffee box (serves 10): $18\n- 【7】Gluten-free pastries can be used on any tray for an extra $5 per tray.\n- 【8】Please inform us of any food allergies when ordering.\n- 【9】Orders must be placed at least 48 hours in advance.\n- 【10】Delivery within the city is free for orders of $150 or more. 【11】A $15 fee applies to smaller orders.\n\nOrder online at www.dailybreadbakery.com/catering\n\n[DOCUMENT 2]\nDaily Bread Bakery\nCatering Order Form\n\nName: Sofia Campbell\nCompany: Cobalt Design Group\n【12】Order received: Monday, June 9, 4:10 P.M.\n【13】Delivery requested: Thursday, June 12, 8:30 A.M.\nPayment: Company credit card\n\n| Item | Quantity |\n| 【14】Medium tray | 2 |\n| 【15】Coffee box | 1 |\n\nSpecial instructions: 【16】Please make one of the trays gluten-free. 【17】Deliver to the side entrance on Pine Street, not the main lobby.\n\n[DOCUMENT 3]\nTo: orders@dailybreadbakery.com\nFrom: Sofia Campbell\nDate: June 13\nSubject: Yesterday's delivery\n\nHello,\n\n【18】Thank you for the breakfast you delivered to our office yesterday. 【19】Everything arrived on time, and the pastries were a hit with our clients. 【20】They particularly enjoyed the croissants. 【21】My only regret is that we ordered just one coffee box. 【22】It was empty before the meeting was half over.\n\n【23】We are holding a similar meeting on July 10. 【24】This time, about 22 people will attend. 【25】I would prefer to order a single tray rather than several, so please send me a price for the right size. 【26】I will also need considerably more coffee than last time, perhaps three boxes.\n\nBest regards,\nSofia Campbell\nOffice Manager, Cobalt Design Group",
      "bodyJp": "[文書1]\nDaily Bread Bakery\nオフィス向け朝食ケータリング\n\n【1】次の会議は、Fifth Street にある当店の厨房でその日の朝に焼いたペストリーで始めましょう。【2】どのトレーにも、マフィン、クロワッサン、季節のフルーツペストリーの詰め合わせが入っています。\n\n| トレー | 人数 | 価格 |\n| 【3】スモール | 8-10人 | 45ドル |\n| 【4】ミディアム | 12-15人 | 65ドル |\n| 【5】ラージ | 20-25人 | 95ドル |\n\n- 【6】コーヒーボックス(10人分): 18ドル\n- 【7】どのトレーでも、1トレーにつき5ドルの追加でグルテンフリーのペストリーにできます。\n- 【8】食物アレルギーがある場合は、ご注文の際にお知らせください。\n- 【9】ご注文は少なくとも48時間前までにお願いします。\n- 【10】市内への配達は、150ドル以上のご注文で無料です。【11】それより少ないご注文には15ドルの料金がかかります。\n\nwww.dailybreadbakery.com/catering でオンライン注文\n\n[文書2]\nDaily Bread Bakery\nケータリング注文書\n\n氏名: Sofia Campbell\n会社: Cobalt Design Group\n【12】注文受付: 6月9日(月)午後4時10分\n【13】配達希望: 6月12日(木)午前8時30分\n支払い: 会社のクレジットカード\n\n| 品目 | 数量 |\n| 【14】ミディアムトレー | 2 |\n| 【15】コーヒーボックス | 1 |\n\n特記事項: 【16】トレーのうち1つをグルテンフリーにしてください。【17】正面ロビーではなく、Pine Street 側の通用口に配達してください。\n\n[文書3]\n宛先: orders@dailybreadbakery.com\n差出人: Sofia Campbell\n日付: 6月13日\n件名: 昨日の配達\n\nこんにちは。\n\n【18】昨日は当社のオフィスに朝食を届けていただき、ありがとうございました。【19】すべて時間どおりに届き、ペストリーはお客様に大好評でした。【20】特にクロワッサンを喜んでいました。【21】唯一残念だったのは、コーヒーボックスを1つしか注文しなかったことです。【22】会議が半分も進まないうちに空になってしまいました。\n\n【23】7月10日にも同じような会議を開きます。【24】今回は約22人が出席します。【25】トレーは何枚かに分けず1枚で注文したいので、ちょうどよいサイズの価格を送ってください。【26】コーヒーも前回よりかなり多く、3箱くらい必要になると思います。\n\nよろしくお願いいたします。\nSofia Campbell\nCobalt Design Group オフィスマネージャー",
      "gloss": [
        {
          "w": "catering",
          "m": "ケータリング(料理の出前・出張提供)"
        },
        {
          "w": "assortment",
          "m": "詰め合わせ"
        },
        {
          "w": "serve",
          "m": "(~人分に)足りる",
          "star": "★Serves 8-10 people で「8-10人分」。食べ物の量を表すときの serve。"
        },
        {
          "w": "gluten-free",
          "m": "グルテンを含まない"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "side entrance",
          "m": "通用口、横の入口"
        },
        {
          "w": "be a hit",
          "m": "大好評だ"
        },
        {
          "w": "considerably",
          "m": "かなり"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "Daily Bread Bakery について何が示されているか。",
          "correct": "文書1の広告の冒頭【1】に pastries baked the same morning in our kitchen「当店の厨房でその日の朝に焼いたペストリー」とある。会議の当日の朝に焼いて届けるということを、bakes its pastries on the day they are served「出す当日にペストリーを焼く」と言い換えている。よって、(D)が正解。 serve「(食べ物を)出す」",
          "choices": [
            {
              "label": "A",
              "jp": "すべてのオフィスに無料で配達する。",
              "why": "【10】で配達が無料なのは市内で150ドル以上の注文だけ。【11】でそれより少ない注文には15ドルかかる。"
            },
            {
              "label": "B",
              "jp": "市内に複数の厨房がある。",
              "why": "【1】に our kitchen on Fifth Street とあり、厨房は Fifth Street の1か所だけ。"
            },
            {
              "label": "C",
              "jp": "コーヒーを1杯ずつ売っている。",
              "why": "【6】でコーヒーは Coffee box (serves 10)、10人分の箱で売っている。"
            },
            {
              "label": "D",
              "jp": "ペストリーを出す当日に焼いている。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Campbell さんは7月の会議のために何を注文すると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3の【24】で、7月の会議の出席者は about 22 people「約22人」。【25】に I would prefer to order a single tray rather than several「何枚かではなく1枚のトレーで頼みたい」とある。文書1の表で22人を1枚でまかなえるのは、【5】の Large「20-25人」だけ。よって、(C)が正解。 single「1つの」",
          "choices": [
            {
              "label": "A",
              "jp": "スモールトレー",
              "why": "【3】のスモールは8-10人分で、22人には足りない。"
            },
            {
              "label": "B",
              "jp": "ミディアムトレー",
              "why": "【4】のミディアムは12-15人分。6月に頼んだサイズ(文書2の【14】)だが、22人には足りない。"
            },
            {
              "label": "C",
              "jp": "ラージトレー"
            },
            {
              "label": "D",
              "jp": "ミディアムトレー2枚",
              "why": "2枚なら人数は足りるが、【25】で1枚で頼みたいと言っている。前回の注文の形をそのまま選ばせる選択肢。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Cobalt Design Group について何が示唆されているか。",
          "correct": "文書2の注文書の特記事項【17】に Deliver to the side entrance on Pine Street, not the main lobby「正面ロビーではなく Pine Street 側の通用口に配達して」とある。会社には正面の入口と横の通用口があると分かる。よって、(B)が正解。 more than one「2つ以上の」",
          "choices": [
            {
              "label": "A",
              "jp": "毎週木曜日に会議を開いている。",
              "why": "文書2の【13】の配達日6月12日は木曜日だが、文書3の【23】の次の会議は7月10日。毎週開いているとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "事務所に入れる扉が2つ以上ある。"
            },
            {
              "label": "C",
              "jp": "Fifth Street にある。",
              "why": "Fifth Street にあるのは、文書1の【1】のパン屋の厨房。会社については Pine Street 側に通用口があることしか分からない。"
            },
            {
              "label": "D",
              "jp": "正面ロビーが修理のため閉鎖されている。",
              "why": "【17】でロビーではなく通用口を指定しているが、その理由は書かれていない。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Campbell さんの6月の注文はいくらだったと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の注文書の【14】でミディアムトレーが2つ。文書1の【4】でミディアムは65ドルなので、65×2=130ドル。【15】のコーヒーボックス1つは、文書1の【6】で18ドル。さらに【16】で1つのトレーをグルテンフリーにしており、文書1の【7】で1トレーにつき5ドル追加。130+18+5=153ドル。文書1の【10】で150ドル以上の注文は配達無料なので、【11】の15ドルはかからない。よって、(B)が正解。 per tray「1トレーにつき」",
          "choices": [
            {
              "label": "A",
              "jp": "148ドル",
              "why": "トレー2つとコーヒーだけの額。【16】のグルテンフリーの追加5ドルを足し忘れている。"
            },
            {
              "label": "B",
              "jp": "153ドル"
            },
            {
              "label": "C",
              "jp": "163ドル",
              "why": "148ドルに配達料15ドルを足した額。グルテンフリーの5ドルを忘れたうえ、150ドル以上で無料になるはずの配達料を足している。"
            },
            {
              "label": "D",
              "jp": "171ドル",
              "why": "153ドルにさらにコーヒーボックス1つ分の18ドルを足した額。【15】で注文したコーヒーボックスは1つだけ。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Campbell さんはコーヒーについて何を述べているか。",
          "correct": "文書3のメールの【21】に My only regret is that we ordered just one coffee box「唯一残念だったのは、コーヒーボックスを1つしか頼まなかったこと」とあり、【22】で It was empty before the meeting was half over「会議が半分も進まないうちに空になった」と書いている。【26】でも次回は3箱ほど必要だと言っている。足りなかったということ。よって、(D)が正解。 regret「残念なこと、後悔」",
          "choices": [
            {
              "label": "A",
              "jp": "客に人気があった。",
              "why": "【19】【20】で客に好評だったのはペストリー、特にクロワッサン。コーヒーについて Campbell さんが言っているのは、量が少なかったことである。"
            },
            {
              "label": "B",
              "jp": "会議が始まった後に届いた。",
              "why": "【19】に Everything arrived on time とあり、時間どおりに届いている。"
            },
            {
              "label": "C",
              "jp": "冷めた状態で出された。",
              "why": "コーヒーの温度についての記述はない。"
            },
            {
              "label": "D",
              "jp": "量が足りなかった。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nTo: Store Managers\nFrom: Owen Carson, Regional Operations\nDate: January 6\nSubject: Self-checkout machines\n\n【1】Over the next several weeks, each Clover Fresh Markets store will receive six self-checkout machines. 【2】Installation takes two days, and the area near the front entrance will be closed while the work is done. 【3】Please schedule at least one extra cashier on both days so that lines do not become too long. 【4】The machines will be connected to our existing payment system, so no additional equipment is required.\n\n【5】On the day after installation, a trainer from the manufacturer will work with your staff from 7:00 A.M. to 10:00 A.M. 【6】Every employee who works at the registers should attend. 【7】If your dates fall during a week when a store event is planned, contact me at least ten days before your installation begins.\n\n[DOCUMENT 2]\nInstallation Schedule\n\n| Store | Installation | Training |\n| 【8】Elm Street | January 20-21 | January 22 |\n| 【9】Riverside Plaza | January 27-28 | January 29 |\n| 【10】Lake Avenue | February 3-4 | February 5 |\n| 【11】Hill Road | February 10-11 | February 12 |\n\n【12】Installation teams will arrive at 6:00 A.M. on the first day. 【13】Stores will remain open during the work. 【14】Training takes place in each store's staff room.\n\n[DOCUMENT 3]\nTo: Owen Carson\nFrom: Nadia Chopra\nDate: January 22\nSubject: Installation dates\n\nDear Mr. Carson,\n\n【15】According to the schedule, the machines will be installed at my store during our tenth anniversary sale, which runs from February 2 to 6. 【16】We expect that week to be the busiest of the year, and closing the area by the entrance would cause problems for our customers. 【17】Could the work be moved to a later date in February?\n\n【18】Also, four of my cashiers are university students who attend classes every morning and work only in the evenings. 【19】I would like to arrange a separate session for them.\n\nSincerely,\nNadia Chopra",
      "bodyJp": "[文書1]\n宛先: 店長各位\n差出人: Owen Carson、地域運営部\n日付: 1月6日\n件名: セルフレジ\n\n【1】今後数週間のうちに、Clover Fresh Markets の各店舗にセルフレジが6台ずつ届きます。【2】設置には2日かかり、作業の間は正面入口付近の区域が閉鎖されます。【3】列が長くなりすぎないよう、両日とも少なくとも1人、レジ係を多めに勤務に入れてください。【4】機械は既存の決済システムに接続されるので、追加の機器は必要ありません。\n\n【5】設置の翌日には、メーカーのトレーナーが午前7時から午前10時まで、スタッフの指導にあたります。【6】レジで働く従業員は全員参加してください。【7】設置日が店舗の催しを予定している週に当たる場合は、設置が始まる少なくとも10日前までに私に連絡してください。\n\n[文書2]\n設置予定表\n\n| 店舗 | 設置 | 研修 |\n| 【8】Elm Street | 1月20-21日 | 1月22日 |\n| 【9】Riverside Plaza | 1月27-28日 | 1月29日 |\n| 【10】Lake Avenue | 2月3-4日 | 2月5日 |\n| 【11】Hill Road | 2月10-11日 | 2月12日 |\n\n【12】設置チームは初日の午前6時に到着します。【13】作業の間も店舗は営業を続けます。【14】研修は各店舗のスタッフルームで行います。\n\n[文書3]\n宛先: Owen Carson\n差出人: Nadia Chopra\n日付: 1月22日\n件名: 設置日\n\nCarson 様\n\n【15】予定表によると、当店の機械の設置は、2月2日から6日まで行う10周年記念セールの期間中になります。【16】その週は1年で最も忙しくなると見込んでおり、入口付近の区域を閉鎖すると、お客様にご迷惑がかかります。【17】作業を2月のもっと後の日に移していただけないでしょうか。\n\n【18】また、当店のレジ係のうち4人は大学生で、毎朝授業に出ていて、夕方だけ働いています。【19】この4人のために、別の研修の回を設けたいと考えています。\n\n敬具\nNadia Chopra",
      "gloss": [
        {
          "w": "self-checkout machine",
          "m": "セルフレジ"
        },
        {
          "w": "regional",
          "m": "地域の"
        },
        {
          "w": "cashier",
          "m": "レジ係"
        },
        {
          "w": "existing",
          "m": "既存の、今ある"
        },
        {
          "w": "manufacturer",
          "m": "メーカー、製造業者"
        },
        {
          "w": "register",
          "m": "レジ"
        },
        {
          "w": "fall",
          "m": "(日付が)~に当たる",
          "star": "★If your dates fall during a week ... で「設置日が~の週に当たれば」。「落ちる」ではない。"
        },
        {
          "w": "anniversary",
          "m": "~周年、記念日"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "店長は設置の間に何をするよう求められているか。",
          "correct": "文書1の連絡メモの【2】で、設置は2日かかり、その間は入口付近が閉鎖されると説明したうえで、【3】に Please schedule at least one extra cashier on both days「両日とも、少なくとも1人レジ係を多めに勤務に入れて」とある。extra cashier を add staff at the registers「レジに人を増やす」と言い換えている。よって、(C)が正解。 add「~を増やす」",
          "choices": [
            {
              "label": "A",
              "jp": "店を早く閉める",
              "why": "文書2の【13】に Stores will remain open during the work とあり、作業の間も店は開けておく。"
            },
            {
              "label": "B",
              "jp": "研修に参加する",
              "why": "研修は【5】で設置の翌日に行うもので、参加するのは【6】のレジで働く従業員。設置の間に店長がすることではない。"
            },
            {
              "label": "C",
              "jp": "レジに人を増やす"
            },
            {
              "label": "D",
              "jp": "正面入口を移す",
              "why": "【2】では入口付近の区域が閉鎖されるだけで、入口を移すわけではない。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Chopra さんはどの店舗の店長だと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3の【15】に、自分の店の設置が during our tenth anniversary sale, which runs from February 2 to 6「2月2日から6日までの10周年記念セールの期間中」になるとある。文書2の予定表で、設置日がこの期間に入るのは【10】Lake Avenue の February 3-4 だけ。よって、(C)が正解。 manage「~を管理する、店を任されている」",
          "choices": [
            {
              "label": "A",
              "jp": "Elm Street",
              "why": "【8】の設置は1月20-21日。2月のセールとは重ならない。"
            },
            {
              "label": "B",
              "jp": "Riverside Plaza",
              "why": "【9】の設置は1月27-28日で、2月ではない。"
            },
            {
              "label": "C",
              "jp": "Lake Avenue"
            },
            {
              "label": "D",
              "jp": "Hill Road",
              "why": "【11】の設置は2月10-11日で、セールの後。Chopra さんが【17】で頼んでいる「2月のもっと後」の日程に当たる。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "予定表によると、2月12日には何があるか。",
          "correct": "文書2の予定表の【11】で、Hill Road 店の欄は設置が February 10-11、研修 Training が February 12。2月12日は Hill Road 店の従業員が研修を受ける日である。よって、(D)が正解。 receive training「研修を受ける」",
          "choices": [
            {
              "label": "A",
              "jp": "ある店舗に機械が設置される。",
              "why": "Hill Road 店の設置は2月10-11日。12日はその翌日の研修の日。"
            },
            {
              "label": "B",
              "jp": "ある店舗が1日休業する。",
              "why": "休業の予定はない。【13】で作業中も店は開けておく。"
            },
            {
              "label": "C",
              "jp": "ある店舗が記念セールを開く。",
              "why": "文書3の【15】の記念セールは2月2日から6日まで。"
            },
            {
              "label": "D",
              "jp": "ある店舗の従業員が研修を受ける。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "メールで述べられているレジ係について何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書3の【18】で、4人のレジ係は attend classes every morning and work only in the evenings「毎朝授業に出て、夕方だけ働いている」。文書1の【5】で、研修はトレーナーが from 7:00 A.M. to 10:00 A.M.「午前7時から10時まで」行う。朝は授業があるので、予定の研修には出られない。だから Chopra さんは【19】で別の回を設けたいと頼んでいる。よって、(A)が正解。 be unable to do「~できない」",
          "choices": [
            {
              "label": "A",
              "jp": "予定されている研修に出られない。"
            },
            {
              "label": "B",
              "jp": "セールの間、多めに働く。",
              "why": "そのような記述はない。4人が働くのは夕方だけと書かれているだけ。"
            },
            {
              "label": "C",
              "jp": "すでにセルフレジを使ったことがある。",
              "why": "そのような記述はない。だからこそ研修を受けさせる必要がある。"
            },
            {
              "label": "D",
              "jp": "機械の設置を手伝う。",
              "why": "設置は文書2の【12】の設置チームが行う。レジ係が手伝うという話はない。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Chopra さんは記念セールについて何を述べているか。",
          "correct": "文書3の【16】に We expect that week to be the busiest of the year「その週は1年で最も忙しくなると見込んでいる」とある。セールの週に客が大勢来ると予想していることを、expected to attract many customers「多くの客を集めると見込まれる」と言い換えている。よって、(A)が正解。 attract「~を引きつける、集める」",
          "choices": [
            {
              "label": "A",
              "jp": "多くの客を集めると見込まれている。"
            },
            {
              "label": "B",
              "jp": "後の日程に移される。",
              "why": "【17】で後ろにずらしてほしいと頼んでいるのは機械の設置作業。セールではない。"
            },
            {
              "label": "C",
              "jp": "設置の翌日に始まる。",
              "why": "セールは2月2日から、Lake Avenue の設置は2月3-4日。セールのほうが先に始まる。"
            },
            {
              "label": "D",
              "jp": "すべての店舗で開かれる。",
              "why": "【15】に our tenth anniversary sale とあり、Chopra さんの店のセール。全店で行うとは書かれていない。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_13;
