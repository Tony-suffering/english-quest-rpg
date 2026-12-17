/**
 * TOEIC(R) L&R 形式 模試 21 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 21
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_21: ToeicExplain = {
  "id": "toeic-test-21",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "installer",
          "m": "設置業者、取り付け作業員"
        },
        {
          "w": "arrival",
          "m": "到着"
        },
        {
          "w": "call 人",
          "m": "人に電話をかける"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Sharma さんは設置業者に、到着の1時間前に自分に電話をくれるよう頼んだ。",
          "correct": "選択肢は代名詞 she のさまざまな格。空所は call「~に電話をかける」の目的語の位置なので、目的格が入る。目的格の her を入れると「(設置業者が)彼女に電話をかける」となり、形も意味も合う。to call の意味上の主語は the installers で、電話を受けるのは Ms. Sharma。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼女のもの(所有代名詞)",
              "why": "「彼女のもの」に電話をかけることになり、何を指すのか分からない。目的語の位置なので形だけで選ぶと誘われる。"
            },
            {
              "label": "B",
              "jp": "彼女は(主格)",
              "why": "主格は主語の位置に置く形。動詞 call の後ろには置けない。"
            },
            {
              "label": "C",
              "jp": "彼女自身(再帰代名詞)",
              "why": "文の主語が Ms. Sharma なので選びたくなるが、call する動作主は the installers。再帰代名詞は動作主と同じ人を指すときに使うので合わない。"
            },
            {
              "label": "D",
              "jp": "彼女に(目的格)"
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
          "w": "mechanic",
          "m": "整備士"
        },
        {
          "w": "flat tire",
          "m": "パンクしたタイヤ"
        },
        {
          "w": "while ~",
          "m": "~する間に"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "当店の整備士は、たいていお客様がお待ちになっている間にパンクしたタイヤを修理できます。",
          "correct": "選択肢は typical の派生語。空所は助動詞 can と動詞の原形 repair のあいだにある。ここに入って動詞 repair を修飾できるのは副詞。typically「たいてい、通常」を入れると「たいてい、待っている間に修理できる」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "典型性(名詞)",
              "why": "名詞は can と repair のあいだに置けない。"
            },
            {
              "label": "B",
              "jp": "典型的な(形容詞)",
              "why": "形容詞は名詞を修飾する語で、動詞 repair を修飾できない。"
            },
            {
              "label": "C",
              "jp": "~の典型となる(動詞)",
              "why": "can の後に動詞の原形が来ると分かった人が誘われるが、すでに repair があり、動詞が2つ並んでしまう。"
            },
            {
              "label": "D",
              "jp": "たいてい、通常(副詞)"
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
          "w": "coat",
          "m": "コート、上着"
        },
        {
          "w": "front desk",
          "m": "受付、フロント"
        },
        {
          "w": "banquet",
          "m": "宴会、祝宴"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "宴会の間、お客様はコートを受付に預けることができます。",
          "correct": "選択肢は全て前置詞。空所の後ろは the banquet「宴会」という出来事を表す名詞。during「~の間」を入れると「宴会の間、コートを受付に預けられる」となり、意味が通る。during は出来事や期間を表す名詞の前に置いて「その間ずっと/その間のある時に」を表す。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を除いて",
              "why": "「宴会を除いて預けられる」では、何が除かれるのか意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~の上へ",
              "why": "物が何かの上に移る動きを表す語。コートを宴会の上に置くことになってしまう。"
            },
            {
              "label": "C",
              "jp": "~の間に(期間)"
            },
            {
              "label": "D",
              "jp": "(2つのもの)の間に",
              "why": "「間」という訳から選びたくなるが、between は2つのものや2つの時点の間を表す。the banquet 1つだけでは使えない。"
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
          "w": "used",
          "m": "中古の"
        },
        {
          "w": "in good condition",
          "m": "状態がよい"
        },
        {
          "w": "dealer",
          "m": "販売店、ディーラー"
        },
        {
          "w": "fair price",
          "m": "妥当な値段、適正価格"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "その中古トラクターはまだ状態がよかったので、販売店はそれに妥当な値段をつけた。",
          "correct": "選択肢は全て副詞。so の後ろは「だから販売店は妥当な値段をつけた」。値段がよかった理由になるのは「状態がよい」こと。still「まだ」を入れると「中古なのにまだ状態がよかった」となり、後半とつながる。used「中古の」と still の組み合わせが自然な流れを作る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "まだ、依然として"
            },
            {
              "label": "B",
              "jp": "めったに~ない",
              "why": "否定の意味を持つ語。「めったに状態がよくない」では、妥当な値段をつけた理由にならない。"
            },
            {
              "label": "C",
              "jp": "かつて、一度",
              "why": "「かつては状態がよかった」では今は悪いことになり、妥当な値段をつけたという後半と合わない。"
            },
            {
              "label": "D",
              "jp": "ほとんど~ない",
              "why": "in good condition と組んで「ほとんど状態がよくない」となり、後半と逆になる。否定語に気づかずに選ぶと間違える。"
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
          "w": "approved supplier",
          "m": "承認済みの仕入れ先"
        },
        {
          "w": "purchasing team",
          "m": "購買部、購買担当チーム"
        },
        {
          "w": "update",
          "m": "~を更新する"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "承認済みの仕入れ先の一覧は、購買担当チームによって毎月更新される。",
          "correct": "選択肢は be 動詞のさまざまな形。この文には述語動詞が無いので、空所には述語になる形が入る。主語は The list で、of approved suppliers はそれを後ろから説明する修飾語。中心の名詞 list は単数なので、is を入れて is updated「更新される」とする。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "原形",
              "why": "主語の後ろに述語として原形を置くことはできない。"
            },
            {
              "label": "B",
              "jp": "~ing形",
              "why": "~ing形だけでは述語動詞にならない。"
            },
            {
              "label": "C",
              "jp": "複数主語に対する現在形",
              "why": "直前の suppliers が複数なので誘われるが、主語の中心は The list で単数。of 以下は修飾語にすぎない。"
            },
            {
              "label": "D",
              "jp": "単数主語に対する現在形"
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
          "w": "roastery",
          "m": "(コーヒー豆の)焙煎所"
        },
        {
          "w": "ship",
          "m": "~を発送する"
        },
        {
          "w": "still",
          "m": "それでも、それでもなお"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "その焙煎所は月曜日は休業だが、オンラインの注文はそれでもその日に発送される。",
          "correct": "選択肢は全て接続詞。前半は「焙煎所は月曜日は休み」、後半は「オンライン注文はそれでもその日に発送される」。休みなのに発送されるので、前半と後半は逆の内容。逆接の Although「~だけれども」を入れると意味が通る。後半の still「それでも」も、逆接の流れを示す手がかり。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども"
            },
            {
              "label": "B",
              "jp": "いったん~すると",
              "why": "「休業すると発送される」となり、休みであることと発送されることが逆の関係にあるのを表せない。"
            },
            {
              "label": "C",
              "jp": "~でない限り",
              "why": "「休業でない限り発送される」では、月曜も発送されるという後半と合わない。"
            },
            {
              "label": "D",
              "jp": "~なので",
              "why": "理由を表す語。「休業なので発送される」では因果関係が逆になっている。"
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
          "w": "venue",
          "m": "会場"
        },
        {
          "w": "respond to ~",
          "m": "~に答える、対応する"
        },
        {
          "w": "couple",
          "m": "(結婚する)カップル、夫婦"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "その会場のスタッフは、カップルからのあらゆる質問にすばやく答えた。",
          "correct": "選択肢は prompt の派生語と変化形。The venue's staff responded で「主語+自動詞」の文がすでに成り立っている。空所は動詞 responded の後ろで、to every question の前。ここに入って動詞を修飾するのは副詞。promptly「すばやく」を入れると「すばやく答えた」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "迅速さ(名詞)",
              "why": "respond は自動詞で目的語を取らないので、名詞は置けない。"
            },
            {
              "label": "B",
              "jp": "促した、促された(過去形・過去分詞)",
              "why": "すでに responded が述語動詞なので、動詞の過去形をもう1つ置くことはできない。"
            },
            {
              "label": "C",
              "jp": "迅速な(形容詞)、~を促す(動詞)",
              "why": "「すばやい」という意味で選びたくなるが、形容詞は動詞を修飾できない。"
            },
            {
              "label": "D",
              "jp": "すばやく(副詞)"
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
          "w": "installation crew",
          "m": "設置作業班"
        },
        {
          "w": "in just two days",
          "m": "わずか2日で"
        },
        {
          "w": "stay dry",
          "m": "雨が降らないままである"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "1週間ずっと雨が降らなかったので、設置作業班はわずか2日でその作業を終えた。",
          "correct": "選択肢は全て動詞の過去形。because の後ろに「1週間ずっと天気が乾いたままだった」とある。天気がよかったことが理由になるのは、作業が早く進んだこと。completed「~を終えた」を入れると「わずか2日で作業を終えた」となり、in just two days「わずか2日で」ともよく合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を宣伝した",
              "why": "作業班が仕事を宣伝するのは不自然で、天気がよかったことの結果にもならない。"
            },
            {
              "label": "B",
              "jp": "~を延期した",
              "why": "作業と結びつく動詞だが、延期の理由になるのは雨の日。「天気が乾いたまま」とは逆になる。"
            },
            {
              "label": "C",
              "jp": "~を終えた、完了した"
            },
            {
              "label": "D",
              "jp": "~を見積もった",
              "why": "「2日で作業を見積もった」は意味がずれ、天気がよかったこととの因果関係も無い。"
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
          "w": "farm equipment",
          "m": "農業機械"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "deliver",
          "m": "~を配達する、納品する"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "販売店に注文した農業機械は、通常5営業日以内に届けられる。",
          "correct": "選択肢は全て前置詞。空所の後ろは five business days「5営業日」という期間。期間を表す名詞の前に置いて「~以内に」を表す within を入れると「5営業日以内に届けられる」となる。配送の期限を言う表現として自然。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(3つ以上)の間で",
              "why": "人や物の集まりの中で使う語。期間の長さには使わない。"
            },
            {
              "label": "B",
              "jp": "~以内に"
            },
            {
              "label": "C",
              "jp": "~のそばに",
              "why": "場所を表す語で、期間には使えない。"
            },
            {
              "label": "D",
              "jp": "~するとすぐに、~の上に",
              "why": "upon arrival「到着しだい」のように出来事の名詞と使う。期間の長さとは組まない。"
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
          "w": "sign in",
          "m": "(名簿に)記名する、受付をする"
        },
        {
          "w": "begin work on ~",
          "m": "~の作業に取りかかる"
        },
        {
          "w": "roof",
          "m": "屋根"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "設置業者は、屋根の作業を始める前に、事務所で受付をしなければならない。",
          "correct": "選択肢は they のさまざまな格。空所の前の before はここでは接続詞で、後ろに「主語+動詞」が続く。空所の後ろに動詞 begin があるので、空所はその主語。主格の they を入れると「彼らが作業を始める前に」となる。they は文の主語 Installers を指す。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らは(主格)"
            },
            {
              "label": "B",
              "jp": "彼らの(所有格)",
              "why": "所有格は後ろに名詞を伴う。begin は動詞なので合わない。"
            },
            {
              "label": "C",
              "jp": "彼ら自身(再帰代名詞)",
              "why": "主語と同じ人を指すので選びたくなるが、再帰代名詞は主語の位置に置けない。"
            },
            {
              "label": "D",
              "jp": "彼らを(目的格)",
              "why": "before を前置詞と見ると目的格を選びたくなるが、後ろに動詞 begin があるので、主語になる主格が必要。"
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
          "w": "roast",
          "m": "焙煎したコーヒー豆、焙煎"
        },
        {
          "w": "sell out",
          "m": "売り切れる"
        },
        {
          "w": "quickly",
          "m": "すぐに"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "朝の焙煎分がすぐに売り切れたので、その店は明日はそれを多めに作る予定だ。",
          "correct": "選択肢は数量を表す語。空所の後ろは of it で、it は単数の the morning roast を指す。理由は「すぐに売り切れたから」なので、明日は量を増やすと考えるのが自然。more を入れると make more of it「それをもっと多く作る」となる。more は数えられない量にも使える。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "より少ない(数)",
              "why": "数えられる名詞の複数形に使う語。「売り切れたので少なく作る」では理由とも逆になる。"
            },
            {
              "label": "B",
              "jp": "多くの(数)",
              "why": "数えられる名詞の複数形に使う語で、単数の it とは合わない。比較の意味も無いので「前より多く」を表せない。"
            },
            {
              "label": "C",
              "jp": "より多く"
            },
            {
              "label": "D",
              "jp": "少しの(数)",
              "why": "数えられる名詞の複数形に使う語。意味も「売り切れた」という理由と逆になる。"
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
          "w": "be known for ~",
          "m": "~で知られている"
        },
        {
          "w": "repair service",
          "m": "修理サービス"
        },
        {
          "w": "fair price",
          "m": "妥当な値段"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "その販売店は、信頼できる修理サービスと妥当な値段で知られている。",
          "correct": "選択肢は rely の派生語と変化形。空所は所有格 its と名詞 repair service のあいだにあり、名詞を修飾する語が入る。名詞を修飾するのは形容詞なので、reliable「信頼できる」を入れる。and でつながる fair prices も「形容詞+名詞」の形で、並びがそろう。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "信頼性(名詞)",
              "why": "名詞が名詞を修飾する形もあるが、reliability repair service という言い方はしない。所有格の後なので名詞を選んだ人が引っかかる。"
            },
            {
              "label": "B",
              "jp": "頼る(動詞)",
              "why": "動詞は所有格と名詞のあいだに置けない。"
            },
            {
              "label": "C",
              "jp": "信頼できる(形容詞)"
            },
            {
              "label": "D",
              "jp": "確実に(副詞)",
              "why": "副詞は名詞を修飾できない。"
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
          "w": "outdoor",
          "m": "屋外の"
        },
        {
          "w": "wedding ceremony",
          "m": "結婚式"
        },
        {
          "w": "go ahead",
          "m": "(予定どおり)行われる"
        },
        {
          "w": "as planned",
          "m": "予定どおりに"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "雨天にもかかわらず、屋外の結婚式は予定どおり行われた。",
          "correct": "選択肢は全て前置詞の働きをする語句。空所の後ろは the rainy weather「雨の天気」。後半は「屋外の結婚式は予定どおり行われた」。雨なら屋外の式は普通は中止になるので、前後は逆の関係。Despite「~にもかかわらず」を入れると意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~によれば",
              "why": "情報の出どころを示す語句。「雨天によれば」では意味をなさない。"
            },
            {
              "label": "B",
              "jp": "~にもかかわらず"
            },
            {
              "label": "C",
              "jp": "~の代わりに",
              "why": "雨天の代わりに式が行われたことになり、意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~のために(理由)",
              "why": "「雨のために予定どおり行われた」では因果関係が逆。雨は中止の理由にはなっても、予定どおりの理由にはならない。"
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
          "w": "reception",
          "m": "披露宴、歓迎会"
        },
        {
          "w": "twice",
          "m": "2回"
        },
        {
          "w": "food allergy",
          "m": "食物アレルギー"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "何人かの招待客に食物アレルギーがあったので、Santos さんは披露宴の献立を2回修正した。",
          "correct": "選択肢は全て動詞の過去形。because の後ろは「何人かの招待客に食物アレルギーがあった」。アレルギーがある人がいれば、献立の料理を変える必要がある。revised「~を修正した」を入れると「献立を2回修正した」となり、理由とつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の味見をした",
              "why": "献立と食べ物の話なので選びたくなるが、menu「献立表」は味見するものではなく、アレルギーへの対応にもならない。"
            },
            {
              "label": "B",
              "jp": "~を修正した"
            },
            {
              "label": "C",
              "jp": "~をほめた",
              "why": "アレルギーがあることは、献立をほめる理由にならない。"
            },
            {
              "label": "D",
              "jp": "~を承認した",
              "why": "献立を承認するのは自然だが、アレルギーがあるなら変えるのが先で、承認を2回する理由にならない。"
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
          "w": "store",
          "m": "~を保管する"
        },
        {
          "w": "owner",
          "m": "持ち主"
        },
        {
          "w": "ask for ~",
          "m": "~を求める"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "店に置いていかれた自転車は、持ち主がもっと時間を求めない限り、30日間保管される。",
          "correct": "選択肢は全て接続詞。前半は「自転車は30日間保管される」、後半は「持ち主がもっと時間を求める」。「時間を延ばしてほしいと言われなければ30日」という条件の関係にすると意味が通る。unless「~しない限り」を入れる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しない限り"
            },
            {
              "label": "B",
              "jp": "~だけれども",
              "why": "「時間を求めるけれども30日保管される」となり、延長の求めを無視する意味になって不自然。"
            },
            {
              "label": "C",
              "jp": "だから",
              "why": "前の文の結果を続ける語。「30日保管される、だから持ち主が時間を求める」では因果関係がおかしい。"
            },
            {
              "label": "D",
              "jp": "~なので",
              "why": "「持ち主が時間を求めるので30日保管される」では、30日が延長の結果のようになり、意味が通らない。"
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
          "w": "solar system",
          "m": "太陽光発電設備"
        },
        {
          "w": "licensed electrician",
          "m": "有資格の電気技師"
        },
        {
          "w": "switch on ~",
          "m": "~の電源を入れる"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "新しい太陽光発電設備は全て、電源を入れる前に有資格の電気技師によって点検される。",
          "correct": "選択肢は inspect の変化形。空所の前に are、後ろに by a licensed electrician「有資格の電気技師によって」がある。設備は点検される側なので受け身にする。be 動詞+過去分詞の are inspected「点検される」が正しい形。後半の they are switched on も同じ受け身の形。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "点検する(三人称単数現在形)",
              "why": "are の後ろに現在形の動詞は置けない。"
            },
            {
              "label": "B",
              "jp": "点検された(過去分詞)"
            },
            {
              "label": "C",
              "jp": "点検している(~ing形)",
              "why": "are の後ろなので進行形を作れるが、設備が「点検している」ことになる。by ~「~によって」とも合わない。"
            },
            {
              "label": "D",
              "jp": "点検する(原形)",
              "why": "are の後ろに原形は置けない。"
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
          "w": "offer",
          "m": "~を提供する"
        },
        {
          "w": "nearby",
          "m": "近くの"
        },
        {
          "w": "fee",
          "m": "料金"
        },
        {
          "w": "bill",
          "m": "請求書"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "Sprocket 自転車店は、近くのお客様に無料配達を行っているので、請求書に料金が加わることはない。",
          "correct": "選択肢は全て形容詞。so の後ろに「だから料金が請求書に加わらない」とある。料金がかからない理由になるのは、配達が無料であること。free「無料の」を入れると「無料配達を行っている」となり、後半とつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "丁寧な",
              "why": "配達を修飾するのは自然だが、丁寧であることは料金がかからない理由にならない。"
            },
            {
              "label": "B",
              "jp": "毎週の",
              "why": "配達の回数を表す語で、料金がかからない理由にならない。"
            },
            {
              "label": "C",
              "jp": "速い",
              "why": "配達の言葉としてよく使われるが、速さと料金の有無には関係が無い。むしろ速達は料金が加わることが多い。"
            },
            {
              "label": "D",
              "jp": "無料の"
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
          "w": "banquet manager",
          "m": "宴会担当マネージャー"
        },
        {
          "w": "written confirmation",
          "m": "書面による確認"
        },
        {
          "w": "deposit",
          "m": "手付金、保証金"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "宴会担当マネージャーは、手付金を受け取りしだい、書面で確認をお送りします。",
          "correct": "選択肢は全て前置詞。空所の後ろは receiving your deposit「手付金を受け取ること」という動名詞句。upon ~ing で「~するとすぐに、~したときに」を表す。upon を入れると「手付金を受け取りしだい確認書を送る」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の間",
              "why": "期間を表す名詞と使う語で、受け取るという1回の動作を表す動名詞とは組まない。"
            },
            {
              "label": "B",
              "jp": "~するとすぐに"
            },
            {
              "label": "C",
              "jp": "~のそばに",
              "why": "場所を表す語。受け取りの動作とは合わない。"
            },
            {
              "label": "D",
              "jp": "(2つ)の間に",
              "why": "2つのものの間を表す語で、受け取ること1つでは使えない。"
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
          "w": "combine harvester",
          "m": "コンバイン(収穫機)"
        },
        {
          "w": "efficient",
          "m": "効率のよい"
        },
        {
          "w": "replace",
          "m": "~に取って代わる"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "新しいコンバインは、それが置き換える型よりもかなり効率がよい。",
          "correct": "選択肢は significant の派生語と変化形。空所の後ろは more efficient という比較級。比較級を修飾して「かなり、ずっと」と差の大きさを表すのは副詞。significantly を入れると「かなり効率がよい」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を示す(動詞)",
              "why": "is の後ろに動詞の原形は置けない。"
            },
            {
              "label": "B",
              "jp": "かなりの、重要な(形容詞)",
              "why": "is の後ろなので形容詞を選びたくなるが、すでに efficient という形容詞があり、それを修飾するのは副詞。"
            },
            {
              "label": "C",
              "jp": "かなり(副詞)"
            },
            {
              "label": "D",
              "jp": "重要性(名詞)",
              "why": "名詞は比較級を修飾できない。"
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
          "w": "notify 人 of ~",
          "m": "人に~を知らせる"
        },
        {
          "w": "front desk",
          "m": "受付"
        },
        {
          "w": "the number of ~",
          "m": "~の数"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "招待客の数に変更があれば、受付にお知らせください。",
          "correct": "選択肢は全て「伝える」という意味に関係する動詞。空所の後ろは the front desk「受付」という人(組織)で、その後に of any changes が続く。notify 人 of ~「人に~を知らせる」の形に当てはまるのは notify。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に言及する",
              "why": "mention は伝える内容を目的語に取る。mention the front desk では「受付のことに触れる」となり、of ~ ともつながらない。"
            },
            {
              "label": "B",
              "jp": "~を発表する",
              "why": "announce は発表する内容を目的語に取り、人を目的語にしない。"
            },
            {
              "label": "C",
              "jp": "~に知らせる"
            },
            {
              "label": "D",
              "jp": "~を説明する",
              "why": "explain も説明する内容を目的語に取る。人に言うときは explain ~ to 人 の形になる。"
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
          "w": "be responsible for ~",
          "m": "~の担当である、責任を負う"
        },
        {
          "w": "schedule",
          "m": "~の予定を組む"
        },
        {
          "w": "region",
          "m": "地域"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "Uchida さんは、北部地域の設置作業班の予定を組む担当である。",
          "correct": "選択肢は全て形容詞。空所の後ろに for scheduling「予定を組むことに対して」が続く。for と組んで「~の担当である」を表すのは responsible。be responsible for ~ を入れると「予定を組む担当である」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "気づいている",
              "why": "be aware of ~ の形で使う語で、for とは組まない。"
            },
            {
              "label": "B",
              "jp": "責任がある、担当の"
            },
            {
              "label": "C",
              "jp": "よく知っている",
              "why": "be familiar with ~ の形で使う語で、for とは組まない。"
            },
            {
              "label": "D",
              "jp": "能力がある",
              "why": "be capable of ~ の形で使う語で、for とは組まない。"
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
          "w": "hold",
          "m": "(商品を)取り置きする"
        },
        {
          "w": "deposit",
          "m": "手付金"
        },
        {
          "w": "by Friday",
          "m": "金曜日までに"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "金曜日までに手付金を払っていただければ、販売店はそのトラクターをお取り置きします。",
          "correct": "選択肢は全て接続詞の働きをする語句。前半は「販売店はトラクターを取り置きする」、後半は「金曜日までに手付金を払う」。手付金を払うことが取り置きの条件と考えると意味が通る。as long as「~する限りは、~しさえすれば」を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~するために",
              "why": "目的を表す語句。「手付金を払うために取り置きする」では、販売店の目的が客の支払いになり不自然。"
            },
            {
              "label": "B",
              "jp": "~だけれども",
              "why": "逆接の語句。手付金を払うことと取り置きすることは逆の関係ではない。"
            },
            {
              "label": "C",
              "jp": "~する限りは"
            },
            {
              "label": "D",
              "jp": "~である一方で",
              "why": "2つのことを対比する語。取り置きと支払いは対比の関係ではない。"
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
          "w": "venue",
          "m": "会場"
        },
        {
          "w": "deposit",
          "m": "手付金、保証金"
        },
        {
          "w": "cancel",
          "m": "~を中止する"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "その会場は返金不可の手付金を求めており、催しが中止になっても、それは返されない。",
          "correct": "選択肢は全て形容詞。空所は deposit「手付金」を修飾し、関係代名詞 which 以下で「催しが中止されても返されない」と説明されている。返されない手付金を一語で言うのが nonrefundable「返金不可の」。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "気前のよい、多額の",
              "why": "金額が多いことは言えるが、which 以下の「返されない」ことの説明にならない。"
            },
            {
              "label": "B",
              "jp": "返金不可の"
            },
            {
              "label": "C",
              "jp": "一時的な",
              "why": "一時的な手付金は後で返されることを思わせ、which 以下と逆になる。"
            },
            {
              "label": "D",
              "jp": "融通のきく",
              "why": "柔軟な手付金なら中止のときにも対応がありそうで、「返されない」と合わない。"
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
          "w": "reimburse 人 for ~",
          "m": "人に~の代金を払い戻す"
        },
        {
          "w": "repair",
          "m": "修理"
        },
        {
          "w": "promised date",
          "m": "約束の日"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "その自転車店は、約束の日までに終わらなかったあらゆる修理について、お客様に代金を払い戻す。",
          "correct": "選択肢は全て動詞の原形。空所の後ろは customers for any repair that is not finished by the promised date「約束の日までに終わらなかった修理について客に」。店が約束を守れなかったときに客にすることなので、お金を返すのが自然。reimburse 人 for ~「人に~の代金を払い戻す」を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に思い出させる",
              "why": "remind 人 of/about ~ の形で使う。for とは組まず、終わらなかった修理を思い出させる理由も無い。"
            },
            {
              "label": "B",
              "jp": "~に払い戻す"
            },
            {
              "label": "C",
              "jp": "~に請求する",
              "why": "charge 人 for ~ の形はぴったり合うので選びたくなるが、約束を守れなかった店が客に料金を請求するのは筋が通らない。"
            },
            {
              "label": "D",
              "jp": "~に感謝する",
              "why": "thank 人 for ~ の形は合うが、終わらなかった修理について客に感謝するのは意味が通らない。"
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
          "w": "blend",
          "m": "(コーヒーの)ブレンド"
        },
        {
          "w": "roast",
          "m": "~を焙煎する"
        },
        {
          "w": "in small batches",
          "m": "少量ずつ"
        },
        {
          "w": "flavor",
          "m": "風味"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "それぞれのコーヒーのブレンドは、風味を守るために少量ずつ焙煎される。",
          "correct": "選択肢は動詞 have と be のさまざまな形。この文には述語動詞が無い。主語は Each of the coffee blends で、Each of ~「~のそれぞれ」は単数扱い。後ろに roasted「焙煎された」があるので、単数に合う is を入れて is roasted「焙煎される」とする。後半の its flavor の its も単数を受けている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "持っている(複数主語の現在形)",
              "why": "直前の blends が複数なので誘われるが、主語は Each で単数。have roasted は完了形で「焙煎した」となり、ブレンドが焙煎する側になってしまう。"
            },
            {
              "label": "B",
              "jp": "~ing形",
              "why": "~ing形だけでは述語動詞にならない。"
            },
            {
              "label": "C",
              "jp": "単数主語に対する現在形"
            },
            {
              "label": "D",
              "jp": "複数主語に対する現在形",
              "why": "直前の blends に合わせると選びたくなるが、Each of ~ は単数扱いなので are は使えない。"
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
          "w": "harvester",
          "m": "収穫機"
        },
        {
          "w": "lot",
          "m": "(販売店の)置き場、敷地"
        },
        {
          "w": "pending",
          "m": "~を待つ間、~まで"
        },
        {
          "w": "replacement part",
          "m": "交換部品"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "その収穫機は、交換部品の到着を待つ間、販売店の置き場にとどまる。",
          "correct": "選択肢は全て前置詞。空所の後ろは the arrival of a replacement part「交換部品の到着」。収穫機が置き場にとどまるのは、部品が届くまで修理できないからと考えられる。pending「~を待つ間、~まで」を入れると「交換部品の到着を待つ間とどまる」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~にもかかわらず",
              "why": "「部品が届いたにもかかわらずとどまる」では、何が予想に反するのか不自然。"
            },
            {
              "label": "B",
              "jp": "~に関して",
              "why": "話題を示す語で、「部品の到着に関してとどまる」では意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~を待つ間"
            },
            {
              "label": "D",
              "jp": "~を超えて",
              "why": "「部品の到着を超えて」となり、意味が通らない。"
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
          "w": "win an award",
          "m": "賞を取る"
        },
        {
          "w": "regional",
          "m": "地域の"
        },
        {
          "w": "consecutive",
          "m": "連続した"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "その焙煎所は、2024年から2026年まで、3年連続で地域のコーヒー賞を受賞した。",
          "correct": "選択肢は全て形容詞。空所は three ------- years「3つの~年」で、その後に from 2024 to 2026「2024年から2026年まで」が続く。2024, 2025, 2026 は切れ目のない3年なので、consecutive「連続した」を入れると「3年連続で」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "連続した"
            },
            {
              "label": "B",
              "jp": "さまざまな",
              "why": "「さまざまな3年」では、2024年から2026年という続いた期間と合わない。"
            },
            {
              "label": "C",
              "jp": "別々の",
              "why": "「別々の3年」は離れた年を思わせ、2024年から2026年と続いていることと合わない。"
            },
            {
              "label": "D",
              "jp": "遠い",
              "why": "遠い3年では意味が通らず、続いた3年であることも表せない。"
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
          "w": "applicant",
          "m": "応募者"
        },
        {
          "w": "sales position",
          "m": "営業職"
        },
        {
          "w": "proficient in ~",
          "m": "~に堪能な"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "営業職への応募者は、英語とスペイン語の両方に堪能でなければならない。",
          "correct": "選択肢は proficient の派生語と変化形。空所は must be の後ろで、主語 Applicants の状態を表す語が入る。be 動詞の後ろで主語を説明するのは形容詞。proficient in ~「~に堪能な」の形で、in both English and Spanish ともつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "熟達、技量(名詞の単数形)",
              "why": "be 動詞の後に名詞を置くと「応募者=熟達」となり、意味が成り立たない。"
            },
            {
              "label": "B",
              "jp": "熟達、技量(名詞の複数形)",
              "why": "名詞の複数形も同じく、「応募者=熟達」となり意味をなさない。"
            },
            {
              "label": "C",
              "jp": "堪能な(形容詞)"
            },
            {
              "label": "D",
              "jp": "上手に(副詞)",
              "why": "副詞は be 動詞の後ろで主語の状態を表せない。"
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
          "w": "on display",
          "m": "展示されている"
        },
        {
          "w": "compact",
          "m": "小型の"
        },
        {
          "w": "attract interest",
          "m": "関心を集める"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "展示された全ての機械の中で、その小型トラクターが来場者の最も大きな関心を集めた。",
          "correct": "選択肢は much と many の変化形。文頭の Of all the machines on display「展示された全ての機械の中で」は、比べる範囲を示す。空所の前に the があり、範囲の中で1番であることを言う最上級が入る。interest は数えられない名詞で、much の最上級 most が使える。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "最も多くの(最上級)"
            },
            {
              "label": "B",
              "jp": "多くの(数)",
              "why": "数えられる名詞の複数形に使う語。interest は数えられない名詞で、the many interest とは言えない。"
            },
            {
              "label": "C",
              "jp": "多くの(量)",
              "why": "interest には使えるが、the の後ろで最上級の意味にならず、「全ての中で」とも合わない。"
            },
            {
              "label": "D",
              "jp": "より多くの(比較級)",
              "why": "比べる意味はあるが、比較級は2つを比べるときの形。Of all ~ と範囲が示されているので最上級を使う。"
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
          "w": "wedding planner",
          "m": "ウエディングプランナー"
        },
        {
          "w": "booking",
          "m": "予約"
        },
        {
          "w": "routinely",
          "m": "いつも、決まって"
        },
        {
          "w": "avoid errors",
          "m": "間違いを防ぐ"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "そのウエディングプランナーは、間違いを防ぐために、いつも予約の一つひとつを調理スタッフと確認している。",
          "correct": "選択肢は routine の派生語と変化形。空所は主語 The wedding planner と述語動詞 checks のあいだにある。ここに入って動詞 checks を修飾できるのは副詞。routinely「いつも、決まって」を入れると「いつも確認している」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "決まった手順(名詞の複数形)",
              "why": "名詞を主語の後に置くと、checks の前に名詞が2つ並び、文が成り立たない。"
            },
            {
              "label": "B",
              "jp": "いつも、決まって(副詞)"
            },
            {
              "label": "C",
              "jp": "決まった手順(名詞)、いつもの(形容詞)",
              "why": "The wedding planner routine という複合名詞にも読めそうだが、主語と動詞のあいだで checks を修飾するのは副詞。"
            },
            {
              "label": "D",
              "jp": "~を決まった手順にする(動詞)",
              "why": "すでに checks という動詞があり、動詞が2つ並んでしまう。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "Tired of Surprise Water Bills?\n\n【1】With the free Silver Creek Water app, you can now follow your household's water use day by day. 【2】The app compares your use with that of §131§ homes in your area, and it alerts you by text message whenever your use rises sharply. §132§ 【3】In many cases, a sudden rise is the first sign of a hidden leak. 【4】Finding a leak early can save you hundreds of dollars in repairs.\n\n【5】§133§, customers who sign up before March 31 will receive a water-saving shower head at no charge. 【6】To get started, download the app and enter the account number shown on your monthly §134§.\n\nwww.silvercreekwater.com/app",
      "bodyJp": "水道料金の不意打ちにうんざりしていませんか?\n\n【1】無料の Silver Creek Water アプリを使えば、ご家庭の水の使用量を毎日追えるようになりました。【2】このアプリは、お客様の使用量を地域内の§131§住宅の使用量と比べ、使用量が急に増えたときはいつでもテキストメッセージでお知らせします。§132§ 【3】多くの場合、急な増加は、見えない水漏れの最初のサインです。【4】水漏れを早く見つければ、修理代を何百ドルも節約できます。\n\n【5】§133§、3月31日までにお申し込みのお客様には、節水シャワーヘッドを無料で差し上げます。【6】ご利用を始めるには、アプリをダウンロードし、毎月の§134§に記載されているお客様番号を入力してください。\n\nwww.silvercreekwater.com/app",
      "gloss": [
        {
          "w": "surprise",
          "m": "予期しない、不意の"
        },
        {
          "w": "household",
          "m": "家庭、世帯"
        },
        {
          "w": "day by day",
          "m": "日ごとに、毎日"
        },
        {
          "w": "compare A with B",
          "m": "AをBと比べる"
        },
        {
          "w": "rise sharply",
          "m": "急に増える"
        },
        {
          "w": "hidden leak",
          "m": "見えない水漏れ"
        },
        {
          "w": "at no charge",
          "m": "無料で"
        },
        {
          "w": "statement",
          "m": "(料金の)明細書、請求書"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は similar の派生語と変化形。空所は前置詞 of の後ろで、名詞 homes の前にある。名詞を前から修飾するのは形容詞なので、similar「似た、同様の」を入れる。【2】は「アプリはお客様の使用量を地域内の似た住宅の使用量と比べる」となり、比べる相手として自然。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "類似点(名詞の複数形)",
              "why": "名詞の後ろにさらに名詞 homes が続き、形が成り立たない。"
            },
            {
              "label": "B",
              "jp": "類似性(名詞)",
              "why": "similarity homes という言い方はしない。of の後ろなので名詞を選んだ人が引っかかる。"
            },
            {
              "label": "C",
              "jp": "同様に(副詞)",
              "why": "副詞は名詞 homes を修飾できない。"
            },
            {
              "label": "D",
              "jp": "似た、同様の(形容詞)"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の前の【2】では、使用量が急に増えるとアプリがメッセージで知らせると述べている。空所の後の【3】では「急な増加は見えない水漏れの最初のサイン」と続く。(A)「そうすれば、すぐに原因を探すことができます」を入れると、then が「知らせを受けたら」を受け、cause「原因」を【3】の「水漏れ」が具体的に説明する流れになる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そうすれば、すぐに原因を探すことができます。"
            },
            {
              "label": "B",
              "jp": "このアプリは当社の料金部門が設計しました。",
              "why": "水道料金の広告なので billing はつながって見えるが、知らせの後に原因の話をする【3】につながらない。"
            },
            {
              "label": "C",
              "jp": "テキストメッセージはもうお客様に送られていません。",
              "why": "直前の text message という語を繰り返しているが、【2】の「メッセージで知らせる」と矛盾する。"
            },
            {
              "label": "D",
              "jp": "請求書は毎月1日に郵送されます。",
              "why": "【6】の monthly に引っぱられるが、使用量の増加と水漏れの話の間に請求書の送付日を入れても流れがつながらない。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢は全て文と文をつなぐ語句。空所の前の段落ではアプリの機能(使用量の比較・知らせ・水漏れの早期発見)を述べている。【5】では「3月31日までに申し込むと節水シャワーヘッドがもらえる」と、別の利点を加えている。In addition「さらに、加えて」を入れると、利点を付け足す流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "例えば",
              "why": "シャワーヘッドの無料進呈は、前の段落の機能の例ではない。"
            },
            {
              "label": "B",
              "jp": "しかし",
              "why": "逆接の語。前の内容と反する話ではなく、もう1つの利点を加えている。"
            },
            {
              "label": "C",
              "jp": "さもなければ",
              "why": "「アプリを使わなければ」の意味になり、無料のシャワーヘッドがもらえる話と合わない。"
            },
            {
              "label": "D",
              "jp": "さらに、加えて"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は全て名詞。【6】は「アプリをダウンロードし、毎月の~に記載されているお客様番号を入力してください」。水道会社から毎月届き、account number「お客様番号」が書いてあるものは料金の明細書。statement「明細書、請求書」を入れると意味が通る。【1】の water bills とも話がそろう。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "明細書、請求書"
            },
            {
              "label": "B",
              "jp": "予定表",
              "why": "monthly schedule という言い方はあるが、水道会社の予定表に客のお客様番号は書かれていない。"
            },
            {
              "label": "C",
              "jp": "許可証",
              "why": "水道を使うのに毎月許可証が届くことはなく、お客様番号の置き場所として合わない。"
            },
            {
              "label": "D",
              "jp": "調査、アンケート",
              "why": "毎月のアンケートにお客様番号が記載されているというのは不自然。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "Using Your Mobile Room Key\n\n【1】Thank you for staying at the Sterling Plaza Hotel. 【2】During your stay, you can open your room door with your smartphone. 【3】First, download the hotel app and sign in with the e-mail address that you used when you §135§ your room. 【4】Your room number and a digital key will then appear on the screen. §136§\n\n【5】To open the door, hold your phone close to the lock until the light turns green. 【6】The key is §137§ canceled at noon on the day of your departure, so there is nothing to return. 【7】If you would prefer a plastic card, staff at the front desk will be happy to provide §138§.",
      "bodyJp": "モバイル客室キーのご利用方法\n\n【1】Sterling Plaza Hotel にご宿泊いただき、ありがとうございます。【2】ご滞在中は、スマートフォンで客室のドアを開けることができます。【3】まず、ホテルのアプリをダウンロードし、客室を§135§ときにお使いになったメールアドレスでサインインしてください。【4】すると、お部屋の番号とデジタルキーが画面に表示されます。§136§\n\n【5】ドアを開けるには、ライトが緑色に変わるまで、スマートフォンを錠に近づけてください。【6】キーはご出発日の正午に§137§無効になりますので、ご返却いただくものはありません。【7】プラスチックのカードをご希望の場合は、フロントの係員が喜んで§138§をご用意します。",
      "gloss": [
        {
          "w": "mobile room key",
          "m": "スマートフォンを使う客室の鍵"
        },
        {
          "w": "sign in",
          "m": "サインインする、ログインする"
        },
        {
          "w": "appear",
          "m": "表示される、現れる"
        },
        {
          "w": "hold A close to B",
          "m": "AをBに近づける"
        },
        {
          "w": "lock",
          "m": "錠、鍵"
        },
        {
          "w": "departure",
          "m": "出発"
        },
        {
          "w": "would prefer ~",
          "m": "~のほうを希望する"
        },
        {
          "w": "front desk",
          "m": "フロント"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は book「~を予約する」のさまざまな形。空所を含む節は「客室を~したときに使ったメールアドレス」。【3】の時点で客はすでにホテルに泊まっているので、予約したのは過去のこと。used も過去形で、それと同じ時に合わせる booked が正しい。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "予約するだろう(未来)",
              "why": "客はもう宿泊中で、予約はすでに済んでいる。未来の形は合わない。"
            },
            {
              "label": "B",
              "jp": "予約した(過去形)"
            },
            {
              "label": "C",
              "jp": "予約する(現在形)",
              "why": "主語 you に合う形なので選びたくなるが、予約は過去に済んだことで、同じ節の used とも時がずれる。"
            },
            {
              "label": "D",
              "jp": "予約しているところだ(現在進行形)",
              "why": "宿泊中の今、予約をしている最中ではない。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "空所の前の【4】には「部屋番号とデジタルキーが画面に表示される」とある。(D)「部屋を変えた場合は、両方が更新されます」を入れると、Both が【4】の「部屋番号とデジタルキー」の2つを受け、画面に出る情報の補足になる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "到着前にアプリをダウンロードしてください。",
              "why": "アプリの話なので自然に見えるが、案内は宿泊中の客に向けたもので、【3】ですでにダウンロードを指示している。"
            },
            {
              "label": "B",
              "jp": "朝食はロビーで午前10時まで出しています。",
              "why": "ホテルの案内らしい文だが、デジタルキーの使い方の流れと関係がない。"
            },
            {
              "label": "C",
              "jp": "プラスチックのカードはチェックアウト時に返却しなければなりません。",
              "why": "【6】の「返却するものは無い」と食い違い、【7】で初めて出るカードの話を先に出すのも不自然。"
            },
            {
              "label": "D",
              "jp": "部屋を変えた場合は、両方が更新されます。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "選択肢は automatic の派生語と変化形。空所は is と過去分詞 canceled のあいだにあり、受け身の動詞 is canceled を修飾する語が入る。動詞を修飾するのは副詞なので、automatically「自動的に」を入れる。【6】は「キーは出発日の正午に自動的に無効になるので、返すものは無い」となり、後半ともつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "自動の(形容詞)",
              "why": "is の後なので形容詞を選びたくなるが、すぐ後ろに canceled があり、それを修飾するには副詞が要る。"
            },
            {
              "label": "B",
              "jp": "~を自動化する(動詞)",
              "why": "is の後ろに動詞の原形は置けない。"
            },
            {
              "label": "C",
              "jp": "自動化(名詞)",
              "why": "名詞を is と canceled のあいだに置くと文が成り立たない。"
            },
            {
              "label": "D",
              "jp": "自動的に(副詞)"
            }
          ]
        },
        {
          "no": 138,
          "correct": "選択肢は代名詞。【7】は「プラスチックのカードを希望するなら、フロントの係員が~を用意する」。用意するのは a plastic card だが、特定の1枚ではなく「カードを1枚」なので、不特定の同じ種類の物を指す one を使う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それらを",
              "why": "a plastic card は単数なので、複数の them では受けられない。"
            },
            {
              "label": "B",
              "jp": "あなたのもの",
              "why": "客のカードがすでにあるわけではなく、係員が新しく用意するもの。"
            },
            {
              "label": "C",
              "jp": "1つ(同じ種類の不特定の物)"
            },
            {
              "label": "D",
              "jp": "それを",
              "why": "a plastic card を受けたように見えるが、it は特定の物を指す。まだ無いカードを1枚用意するので one を使う。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "Returning Your Vehicle After Hours\n\n【1】Swift Car Rental's downtown office is open daily from 7:00 A.M. to 9:00 P.M. 【2】If you need to return your vehicle outside these hours, please park it in one of the spaces marked \"Returns\" §139§ the main entrance. 【3】Lock the car and drop the keys into the metal box beside the door. §140§ 【4】Your rental will officially end when an employee §141§ the vehicle the following morning. 【5】Please note that you will remain §142§ for the car until that time. 【6】Fuel charges are also calculated then, so we recommend filling the tank before you return.",
      "bodyJp": "営業時間外の車のご返却\n\n【1】Swift Car Rental の中心街営業所は、毎日午前7時から午後9時まで営業しています。【2】この時間外に車をご返却になる必要がある場合は、正面入口§139§、「Returns(返却)」と書かれた駐車スペースのどれかに車をとめてください。【3】車に鍵をかけ、キーはドアの横の金属の箱に入れてください。§140§ 【4】ご利用は、翌朝に従業員が車を§141§時点で正式に終了します。【5】それまでは、お客様が引き続き車に対して§142§ことにご注意ください。【6】燃料代もそのときに計算されますので、ご返却の前に満タンにしていただくことをお勧めします。",
      "gloss": [
        {
          "w": "after hours",
          "m": "営業時間外に"
        },
        {
          "w": "downtown",
          "m": "中心街の"
        },
        {
          "w": "space",
          "m": "駐車スペース"
        },
        {
          "w": "marked ~",
          "m": "~と表示された"
        },
        {
          "w": "officially",
          "m": "正式に"
        },
        {
          "w": "remain responsible for ~",
          "m": "引き続き~の責任を負う"
        },
        {
          "w": "fuel charge",
          "m": "燃料代"
        },
        {
          "w": "fill the tank",
          "m": "満タンにする"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は全て前置詞の働きをする語句。【2】は「時間外に返すなら、正面入口~の Returns と書かれた駐車スペースに車をとめてください」。空所の後ろの the main entrance は、駐車スペースの場所を示す目印。across from「~の向かいに」を入れると「正面入口の向かいの駐車スペース」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の向かいに"
            },
            {
              "label": "B",
              "jp": "~に関係なく",
              "why": "場所を表さない。「正面入口に関係なく」では、とめる場所の指示にならない。"
            },
            {
              "label": "C",
              "jp": "~の代わりに",
              "why": "「正面入口の代わりにスペースにとめる」となるが、もともと入口に車をとめる話ではない。"
            },
            {
              "label": "D",
              "jp": "~と一緒に",
              "why": "「正面入口と一緒に」では、駐車スペースの場所を示せない。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "空所の前の【3】では「キーはドアの横の金属の箱に入れてください」と述べている。(B)「それは一晩中、防犯カメラで見守られています」を入れると、It が the metal box を受け、時間外にキーを箱に入れても安全だという補足になる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "支払いは現金のみです。",
              "why": "料金の話は【6】に出るが、キーを箱に入れる手順の後に置いても話がつながらない。"
            },
            {
              "label": "B",
              "jp": "それは一晩中、防犯カメラで見守られています。"
            },
            {
              "label": "C",
              "jp": "当社の空港営業所は無料のシャトルバスを運行しています。",
              "why": "同じ会社の情報だが、中心街営業所での時間外返却の手順と関係がない。"
            },
            {
              "label": "D",
              "jp": "キーはカウンターの係員にお渡しください。",
              "why": "キーの話なので選びたくなるが、営業時間外には係員がいない。【3】の「箱に入れる」とも矛盾する。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は inspect「~を点検する」のさまざまな形。空所は when で始まる時を表す節の中にある。時や条件を表す副詞節では、未来のことも現在形で表す。主語 an employee は単数で、車を点検する側なので能動態の inspects が正しい。the following morning「翌朝」は未来のこと。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "点検する(三人称単数現在形)"
            },
            {
              "label": "B",
              "jp": "点検した(過去形)",
              "why": "the following morning は返却の翌朝で、これから先のこと。過去形は合わない。"
            },
            {
              "label": "C",
              "jp": "点検されるだろう(未来の受け身)",
              "why": "従業員は点検する側で、後ろに目的語 the vehicle もあるので受け身にはならない。時を表す節で will も使わない。"
            },
            {
              "label": "D",
              "jp": "点検していた(過去進行形)",
              "why": "翌朝というこれからのことを過去の形では表せない。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は responsible の派生語と変化形。空所は remain「~のままである」の後ろで、主語 you の状態を表す語が入る。remain は be 動詞と同じように後ろに形容詞を取る。responsible for ~「~に責任がある」を入れると【5】は「それまでは引き続き車に責任がある」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "責任、職務(名詞の複数形)",
              "why": "remain の後に名詞を置くと「あなた=責任」となり、意味が成り立たない。"
            },
            {
              "label": "B",
              "jp": "責任(名詞)",
              "why": "「責任」という訳から選びたくなるが、「あなたは責任のままでいる」となり意味をなさない。"
            },
            {
              "label": "C",
              "jp": "責任がある(形容詞)"
            },
            {
              "label": "D",
              "jp": "責任をもって(副詞)",
              "why": "副詞は remain の後ろで主語の状態を表せない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "To: Daniel Usman <dusman@harlowmedia.com>\nFrom: Mei Shimizu <mshimizu@saffrontable.com>\nDate: May 6\nSubject: Menu for June 12\n\nDear Mr. Usman,\n\n【1】Thank you for sending the final guest count for your company's luncheon on June 12. 【2】Unfortunately, our supplier has told us that fresh salmon will not be §143§ that week. 【3】§144§, we would like to serve grilled sea bass, which is similar in taste and price. 【4】This dish has been §145§ popular with our corporate clients. §146§ 【5】Please let me know by May 15 whether this change is acceptable.\n\nSincerely,\n\nMei Shimizu\nEvent Coordinator, Saffron Table Catering",
      "bodyJp": "宛先: Daniel Usman <dusman@harlowmedia.com>\n差出人: Mei Shimizu <mshimizu@saffrontable.com>\n日付: 5月6日\n件名: 6月12日のメニュー\n\nUsman 様\n\n【1】6月12日の貴社の昼食会について、最終の出席人数をお送りいただき、ありがとうございます。【2】あいにく、仕入れ先から、その週は生の鮭が§143§ないと知らせがありました。【3】§144§、味も値段も似ている、スズキのグリルをお出ししたいと考えております。【4】この料理は、法人のお客様に§145§好評をいただいております。§146§ 【5】この変更でよろしいかどうか、5月15日までにお知らせください。\n\nよろしくお願いいたします。\n\nMei Shimizu\nイベントコーディネーター、Saffron Table Catering",
      "gloss": [
        {
          "w": "final guest count",
          "m": "最終の出席人数"
        },
        {
          "w": "luncheon",
          "m": "昼食会"
        },
        {
          "w": "supplier",
          "m": "仕入れ先、納入業者"
        },
        {
          "w": "sea bass",
          "m": "スズキ"
        },
        {
          "w": "corporate client",
          "m": "法人の顧客"
        },
        {
          "w": "acceptable",
          "m": "受け入れられる、差し支えない"
        },
        {
          "w": "event coordinator",
          "m": "イベントコーディネーター"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は全て形容詞。【2】は「あいにく、仕入れ先から、その週は生の鮭が~ないと言われた」。【3】で鮭の代わりにスズキを出したいと続くので、鮭が手に入らないことが分かる。available「手に入る、入手できる」を入れると「生の鮭が手に入らない」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "完全な",
              "why": "「鮭が完全でない」では意味がはっきりせず、代わりの魚を出す理由にならない。"
            },
            {
              "label": "B",
              "jp": "正確な",
              "why": "情報や数字に使う語。鮭には合わない。直前の guest count「人数」に引っぱられると選びやすい。"
            },
            {
              "label": "C",
              "jp": "手に入る、入手できる"
            },
            {
              "label": "D",
              "jp": "資格のある",
              "why": "人について使う語で、鮭が資格を持つことはない。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は全て文と文をつなぐ副詞。【2】で「その週は生の鮭が手に入らない」と述べ、【3】で「スズキのグリルを出したい」と続く。鮭の代わりにスズキを出すという関係なので、Instead「その代わりに」を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "さもなければ",
              "why": "「鮭が手に入らなければ」という条件はすでに事実で、「そうでなければ」とつなぐと逆の意味になる。"
            },
            {
              "label": "B",
              "jp": "その代わりに"
            },
            {
              "label": "C",
              "jp": "その上、それに加えて",
              "why": "情報を付け加える語。スズキは鮭に加えて出すのではなく、鮭の代わりに出す。"
            },
            {
              "label": "D",
              "jp": "同様に",
              "why": "前と同じことを並べる語。鮭が手に入らないこととスズキを出すことは同じ種類の話ではない。"
            }
          ]
        },
        {
          "no": 145,
          "correct": "選択肢は consist の派生語と変化形。空所は has been と形容詞 popular のあいだにあり、形容詞を修飾する語が入る。形容詞を修飾するのは副詞なので、consistently「一貫して、いつも」を入れる。【4】は「この料理は法人の客にいつも好評だ」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "一貫して(副詞)"
            },
            {
              "label": "B",
              "jp": "成り立つ(動詞)",
              "why": "has been の後ろに動詞の原形は置けない。"
            },
            {
              "label": "C",
              "jp": "一貫性(名詞)",
              "why": "名詞は形容詞 popular を修飾できない。"
            },
            {
              "label": "D",
              "jp": "一貫した(形容詞)",
              "why": "has been の後なので形容詞を選びたくなるが、すでに popular があり、形容詞が2つ並ぶことになる。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "空所の前の【4】では、代わりのスズキの料理は法人客に好評だと述べ、後の【5】では「この変更でよいか5月15日までに知らせてほしい」と返事を求めている。(D)「よろしければ、まず味見していただけます」を入れると、it が【3】【4】のスズキの料理を指し、判断の前に試食を勧める流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "お客様は昨年の催しで鮭を楽しまれました。",
              "why": "鮭の話なのでつながって見えるが、鮭は出せないと言った後に鮭をほめても、変更を勧める流れにならない。"
            },
            {
              "label": "B",
              "jp": "来年の価格はまもなく発表されます。",
              "why": "料金の話は【3】に出るが、来年の価格は今回の昼食会の変更と関係がない。"
            },
            {
              "label": "C",
              "jp": "鮭は明日、貴社に届けられます。",
              "why": "【2】の「生の鮭が手に入らない」と矛盾する。"
            },
            {
              "label": "D",
              "jp": "よろしければ、まず味見していただけます。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Uptown Furniture Gallery\n418 Grand Avenue, Milwaukee, WI 53202\n\nSeptember 3\n\nDear Mr. Sakai,\n\n【1】Thank you for your recent purchase of the Hudson dining table and six matching chairs. 【2】The chairs arrived at our warehouse last week. 【3】However, the manufacturer has informed us that the table will not be ready until October 20, about four weeks later than we promised.\n\n【4】You mentioned that you will be hosting a family gathering in early October. 【5】If you wish, we can deliver the chairs now and lend you a table from our showroom until yours arrives. 【6】Alternatively, you may cancel the table and receive a full refund for that part of your order.\n\n【7】Please call me at 414-555-0172 to let me know which option you prefer.\n\nSincerely,\n\n【8】Laura Song\nCustomer Care Manager",
      "bodyJp": "Uptown Furniture Gallery\n418 Grand Avenue, Milwaukee, WI 53202\n\n9月3日\n\nSakai 様\n\n【1】先日は、Hudson のダイニングテーブルと、そろいの椅子6脚をお買い上げいただき、ありがとうございます。【2】椅子は先週、当店の倉庫に届きました。【3】しかし、テーブルは10月20日まで仕上がらないと、メーカーから連絡がありました。お約束より4週間ほど遅れることになります。\n\n【4】10月の初めにご家族の集まりを開かれるとおっしゃっていました。【5】ご希望でしたら、椅子を今お届けし、お客様のテーブルが届くまで、当店のショールームのテーブルをお貸しいたします。【6】あるいは、テーブルを取り消して、ご注文のうちその分の代金を全額返金させていただくこともできます。\n\n【7】どちらになさるか、414-555-0172 の私あてにお電話でお知らせください。\n\n敬具\n\n【8】Laura Song\n顧客対応マネージャー",
      "gloss": [
        {
          "w": "manufacturer",
          "m": "メーカー、製造元"
        },
        {
          "w": "matching",
          "m": "そろいの、対になった"
        },
        {
          "w": "host a gathering",
          "m": "集まりを開く"
        },
        {
          "w": "showroom",
          "m": "ショールーム、展示室"
        },
        {
          "w": "alternatively",
          "m": "あるいは、その代わりに"
        },
        {
          "w": "full refund",
          "m": "全額返金"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "手紙の目的は何か。",
          "correct": "【3】で、テーブルが10月20日まで仕上がらず、約束より4週間ほど遅れると伝えている。そのうえで【5】で「椅子を先に届け、テーブルが届くまでショールームのテーブルを貸す」案、【6】で「テーブルを取り消して全額返金する」案の2つを示し、【7】でどちらにするか電話で知らせてほしいと頼んでいる。遅れ(a delay)に対して2つの対応策(solutions)を出す手紙である。よって、(D)が正解。 delay「遅れ」 offer「~を申し出る」",
          "choices": [
            {
              "label": "A",
              "jp": "ショールームでのセールを知らせること",
              "why": "showroom は【5】でテーブルを借りる場所として出てくるだけ。セールの知らせはない。showroom という語につられた人が選ぶ。"
            },
            {
              "label": "B",
              "jp": "椅子が配達されたことを確認すること",
              "why": "【2】で椅子が届いたのは店の倉庫(our warehouse)。Sakai さんにはまだ届けておらず、【5】で今届けるかどうかを尋ねている。arrived を「客の家に届いた」と読み違えると選ぶ。"
            },
            {
              "label": "C",
              "jp": "注文の代金の支払いを求めること",
              "why": "代金の請求はどこにもない。【6】はむしろ返金(refund)の話。"
            },
            {
              "label": "D",
              "jp": "遅れへの解決策を申し出ること"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "Sakai さんについて何が示されているか。",
          "correct": "【4】に You mentioned that you will be hosting a family gathering in early October「10月の初めにご家族の集まりを開くとおっしゃっていた」とある。家族を招いて集まるので、hosting a family gathering を having guests と、early October を in October と言い換えている。よって、(D)が正解。 host「~を主催する」 guest「客」",
          "choices": [
            {
              "label": "A",
              "jp": "家具のショールームで働いている。",
              "why": "showroom は手紙を書いた店(Uptown Furniture Gallery)のもの。Sakai さんはテーブルと椅子を買った客である。"
            },
            {
              "label": "B",
              "jp": "椅子を4脚注文した。",
              "why": "【1】に six matching chairs とあり、注文したのは6脚。four は【3】の「4週間遅れる」の数字。数字を拾い違えた人が選ぶ。"
            },
            {
              "label": "C",
              "jp": "すでに椅子を受け取った。",
              "why": "【2】で椅子は店の倉庫に届いただけ。【5】で「今お届けできます」と申し出ている段階で、まだ受け取っていない。"
            },
            {
              "label": "D",
              "jp": "10月に客を迎える予定である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Architects Give New Life to Old Station\n\nSACRAMENTO (April 14) — 【1】Sandoval Ueno Architects has moved its headquarters into the former freight station on Front Street. 【2】The building had stood empty for nearly twenty years before the firm purchased it from the city in 2023. — [1] —\n\n【3】The renovation preserved the original brick walls and the tall arched windows. — [2] — 【4】The firm also installed solar panels on the roof and created a bicycle storage room for its forty employees. 【5】\"We wanted to show our clients what careful restoration can achieve,\" said founding partner Rosa Sandoval.\n\n【6】The ground floor now contains a small gallery, which is open to the public on weekdays. — [3] — 【7】Its first exhibition features early photographs of the station that were donated by a local historical society. — [4] —",
      "bodyJp": "古い駅に新しい命を吹き込む建築事務所\n\nSACRAMENTO(4月14日)— 【1】Sandoval Ueno Architects は、Front Street にあるかつての貨物駅に本社を移した。【2】この建物は、2023年に同社が市から買い取るまで、20年近く空いたままだった。— [1] —\n\n【3】改修では、もとのれんがの壁と、背の高いアーチ型の窓が残された。— [2] — 【4】同社は屋根に太陽光パネルを取り付け、40人の社員のために自転車置き場も作った。【5】「丁寧に修復すれば何ができるかを、お客様に見ていただきたかったのです」と、創業パートナーの Rosa Sandoval は語った。\n\n【6】1階には現在、小さなギャラリーがあり、平日は一般に公開されている。— [3] — 【7】最初の展示では、地元の歴史協会が寄贈した、駅の昔の写真を紹介している。— [4] —",
      "gloss": [
        {
          "w": "freight station",
          "m": "貨物駅"
        },
        {
          "w": "headquarters",
          "m": "本社"
        },
        {
          "w": "stand empty",
          "m": "空いたままになっている"
        },
        {
          "w": "renovation",
          "m": "改修"
        },
        {
          "w": "preserve",
          "m": "~を残す、保存する"
        },
        {
          "w": "arched",
          "m": "アーチ型の"
        },
        {
          "w": "restoration",
          "m": "修復"
        },
        {
          "w": "donate",
          "m": "~を寄贈する"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "貨物駅について何が示されているか。",
          "correct": "【2】に The building had stood empty for nearly twenty years「この建物は20年近く空いたままだった」とある。stood empty を was unused と、nearly twenty years を for many years と言い換えている。よって、(B)が正解。 stand empty「使われずに空いている」 unused「使われていない」",
          "choices": [
            {
              "label": "A",
              "jp": "40台分の自転車を置く場所がある。",
              "why": "【4】の forty は社員の数(forty employees)。自転車置き場を作ったとはあるが、40台分とは書かれていない。数字だけで結びつけると選ぶ。"
            },
            {
              "label": "B",
              "jp": "長年使われていなかった。"
            },
            {
              "label": "C",
              "jp": "歴史協会が所有している。",
              "why": "【2】で建物を買ったのは Sandoval Ueno Architects。歴史協会は【7】で写真を寄贈しただけ。"
            },
            {
              "label": "D",
              "jp": "2023年に建てられた。",
              "why": "2023年は【2】で事務所が市から建物を買い取った年。建物はそれより20年近く前から空いていた古い駅である。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "[1]、[2]、[3]、[4] と記載された箇所のうち、次の文が入るのに最もふさわしいのはどれか。\n「どちらも1980年代から木の板の裏に隠されていた。」",
          "correct": "挿入文の Both「両方とも」が何を指すかが手がかり。直前に2つのものが並んでいなければならない。【3】に the original brick walls and the tall arched windows と2つが並んでおり、その直後の [2] に入れると「れんがの壁とアーチ型の窓は、どちらも1980年代から板で覆われていた(それを改修で残した)」とつながる。よって、(B)が正解。 hidden「隠された」 wooden boards「木の板」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "直前は【2】の、建物が空いていた話と買い取った年。Both が指す2つのものがない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "直前は【6】のギャラリーが平日に公開されているという話。Both に当たる2つのものがない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "直前は【7】の写真の話。写真は2つに限られず、板の裏に隠されていたものでもない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "Unity Community Bank\n\n【1】To: All tellers, Riverside branch\n【2】From: Peter Strand, Branch Manager\nDate: November 2\nSubject: Coin counting machine\n\n【3】As many of you know, the coin counting machine in our lobby has been out of order since last Tuesday. 【4】The manufacturer has sent a replacement part, and a technician will install it on Thursday morning. 【5】Until then, please accept only coins that have already been wrapped in paper rolls. 【6】Customers who bring loose coins may be directed to our Elm Street branch, which has two machines.\n\n【7】Starting next month, the machine will be available to account holders only. 【8】Farah Uddin in customer service is preparing a sign that explains this change. 【9】Please make sure that it is posted beside the machine before December 1.\n\nThank you.",
      "bodyJp": "Unity Community Bank\n\n【1】宛先: Riverside 支店 窓口係の皆さん\n【2】差出人: 支店長 Peter Strand\n日付: 11月2日\n件名: 硬貨計数機\n\n【3】ご存じの方も多いと思いますが、ロビーの硬貨計数機が先週の火曜日から故障しています。【4】メーカーから交換部品が届き、木曜日の午前中に技術者が取り付けます。【5】それまでは、すでに紙で棒状に包まれた硬貨だけを受け付けてください。【6】ばらの硬貨を持って来られたお客様には、計数機が2台ある Elm Street 支店をご案内してもかまいません。\n\n【7】来月から、この計数機は口座をお持ちの方だけが使えるようになります。【8】顧客サービス係の Farah Uddin さんが、この変更を説明する掲示を用意しています。【9】12月1日より前に、必ず計数機の横に貼り出してください。\n\nよろしくお願いします。",
      "gloss": [
        {
          "w": "teller",
          "m": "(銀行の)窓口係"
        },
        {
          "w": "out of order",
          "m": "故障して"
        },
        {
          "w": "replacement part",
          "m": "交換部品"
        },
        {
          "w": "wrapped in paper rolls",
          "m": "紙で棒状に包まれた"
        },
        {
          "w": "loose coins",
          "m": "ばらの硬貨"
        },
        {
          "w": "direct ~ to ...",
          "m": "~を…へ案内する"
        },
        {
          "w": "account holder",
          "m": "口座を持っている人"
        },
        {
          "w": "post",
          "m": "~を掲示する"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "このメモは誰に向けたものだと考えられるか。",
          "correct": "【1】の宛先は All tellers, Riverside branch。teller は銀行の窓口(カウンター)でお客の応対をする係である。【5】で受け付けてよい硬貨を、【6】でばらの硬貨を持って来た客の案内先を指示しており、カウンターで客に接する人への指示だとわかる。tellers を Staff who serve customers at a counter と言い換えている。よって、(B)が正解。 teller「窓口係」 counter「カウンター、窓口」",
          "choices": [
            {
              "label": "A",
              "jp": "口座を持っている客",
              "why": "account holders は【7】で計数機を使える人として出てくるだけ。メモの宛先はお客ではなく行員である。"
            },
            {
              "label": "B",
              "jp": "カウンターで客に応対する職員"
            },
            {
              "label": "C",
              "jp": "機械を修理する技術者",
              "why": "technician は【4】で木曜に部品を取り付ける人として出てくるだけ。宛先ではない。"
            },
            {
              "label": "D",
              "jp": "顧客サービス係の従業員",
              "why": "customer service は【8】で掲示を用意する Farah Uddin さんの部署。宛先は窓口係である。customer という語が似ているので引っかかりやすい。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "計数機の横に何を貼り出すべきか。",
          "correct": "【9】の Please make sure that it is posted beside the machine の it は、直前の【8】の a sign that explains this change「この変更を説明する掲示」を指す。this change は【7】の「来月から口座を持つ人だけが使える」ことである。sign を notice と、change を new rule と言い換えている。よって、(A)が正解。 sign「掲示、標示」 notice「お知らせ、掲示」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい決まりについての掲示"
            },
            {
              "label": "B",
              "jp": "別の支店への道順",
              "why": "Elm Street 支店は【6】で客に案内してよい先として出てくるだけ。道順を貼り出すとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "修理の予定表",
              "why": "修理の予定は【4】の木曜日の午前中。メモで行員に伝えているだけで、貼り出すものではない。"
            },
            {
              "label": "D",
              "jp": "口座を持っている人の一覧",
              "why": "【7】の account holders という語を使った引っかけ。貼り出すのは一覧ではなく、利用を口座を持つ人に限るという説明の掲示である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Upton & Shaw Law Offices\n【1】We value your opinion. Please leave this card at the reception desk.\n\nName: Kevin Seo\nDate of visit: March 8\n\n【2】I came in to have the lease for my new bakery reviewed before signing it. 【3】Mr. Upton explained every section clearly and patiently, and he even found a fee that the landlord had added by mistake. 【4】My only complaint is about parking. 【5】The lot behind your building was full, so I had to park three blocks away and arrived ten minutes late. 【6】Perhaps you could mention the public garage on Pine Street in your appointment reminders.",
      "bodyJp": "Upton & Shaw 法律事務所\n【1】ご意見をお聞かせください。このカードは受付にお預けください。\n\nお名前: Kevin Seo\n来所日: 3月8日\n\n【2】新しく開くパン屋の賃貸契約書を、署名する前に確認してもらうために伺いました。【3】Upton 先生はすべての条項をわかりやすく丁寧に説明してくださり、家主が誤って加えていた手数料まで見つけてくださいました。【4】ただ一つの不満は駐車場です。【5】建物の裏の駐車場が満車だったので、3ブロック先に車を止めなければならず、10分遅れて着きました。【6】予約確認のお知らせで、Pine Street の公営駐車場のことを書いていただけるとよいのではないでしょうか。",
      "gloss": [
        {
          "w": "lease",
          "m": "賃貸借契約(書)"
        },
        {
          "w": "have ~ reviewed",
          "m": "~を確認してもらう"
        },
        {
          "w": "landlord",
          "m": "家主、貸主"
        },
        {
          "w": "by mistake",
          "m": "誤って"
        },
        {
          "w": "complaint",
          "m": "不満、苦情"
        },
        {
          "w": "lot",
          "m": "駐車場",
          "star": "★ parking lot の略"
        },
        {
          "w": "public garage",
          "m": "公営の(立体)駐車場"
        },
        {
          "w": "appointment reminder",
          "m": "予約確認のお知らせ"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "Seo さんは誰だと考えられるか。",
          "correct": "カードには書き手が2人いる。【1】は法律事務所が印刷した言葉で、お名前の欄から下が Seo さんの書き込み。【2】に the lease for my new bakery「私の新しいパン屋の賃貸契約」とあり、Seo さんはパン屋を開く人、つまり事業主である。bakery を business と言い換えている。よって、(B)が正解。 bakery「パン屋」 business owner「事業主」",
          "choices": [
            {
              "label": "A",
              "jp": "受付係",
              "why": "reception desk は【1】の印刷された文に出てくる、カードを預ける場所。Seo さんは事務所を訪れた客である。"
            },
            {
              "label": "B",
              "jp": "事業主"
            },
            {
              "label": "C",
              "jp": "家主",
              "why": "landlord は【3】で手数料を誤って加えた、契約の相手方。Seo さんは店を借りる側である。"
            },
            {
              "label": "D",
              "jp": "弁護士",
              "why": "弁護士は【3】で契約書を説明した Upton 先生。Seo さんは相談に来た客である。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "Seo さんは法律事務所に何をするよう提案しているか。",
          "correct": "【4】【5】で、建物の裏の駐車場が満車で遅れたという不満を述べ、【6】で Perhaps you could mention the public garage on Pine Street in your appointment reminders「予約確認のお知らせで Pine Street の公営駐車場に触れてはどうか」と提案している。mention the public garage を Tell clients where they can park と言い換えている。よって、(B)が正解。 mention「~に触れる、~のことを書く」 park「駐車する」",
          "choices": [
            {
              "label": "A",
              "jp": "料金を下げる",
              "why": "【3】の fee は家主が誤って加えた手数料のこと。事務所の料金への不満はない。fee という語につられると選ぶ。"
            },
            {
              "label": "B",
              "jp": "駐車できる場所を客に伝える"
            },
            {
              "label": "C",
              "jp": "予約を遅い時間に入れる",
              "why": "【5】で10分遅れたのは駐車場が満車だったため。予約の時間を変えてほしいとは書いていない。"
            },
            {
              "label": "D",
              "jp": "受付の職員を増やす",
              "why": "【1】の reception desk はカードを預ける場所。受付の人手についての意見はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Simply Health Pharmacy\nUpper Arm Blood Pressure Monitor, Model BP-300\n\nThank you for choosing a Simply Health product. 【1】The BP-300 stores up to 120 readings for each of two users, so two members of the same household can track their results separately. 【2】Readings can also be sent to the free Simply Health app on your phone.\n\nBefore first use:\n【3】- Insert four AA batteries (included).\n【4】- Press the USER button to select User 1 or User 2.\n【5】- Wrap the cuff around your upper arm, about two centimeters above the elbow.\n\n【6】For accurate results, sit quietly for five minutes before each reading. 【7】Do not take a reading within 30 minutes of exercising or drinking coffee.\n\n【8】This monitor is covered by a three-year warranty. 【9】To make a claim, bring the monitor and your receipt to any Simply Health location. 【10】Larger cuffs are sold separately at our pharmacy counters.\n\n【11】Questions? Call 1-800-555-0136, Monday to Friday, 8:00 A.M. to 6:00 P.M.",
      "bodyJp": "Simply Health 薬局\n上腕式血圧計 BP-300型\n\nSimply Health の製品をお選びいただき、ありがとうございます。【1】BP-300 は、2人の利用者それぞれについて最大120回分の測定値を記録できるので、同じ家庭の2人が別々に結果を管理できます。【2】測定値は、お使いの携帯電話の無料の Simply Health アプリに送ることもできます。\n\n初めてお使いになる前に:\n【3】- 単3電池4本(付属)を入れてください。\n【4】- USER ボタンを押して、利用者1か利用者2を選んでください。\n【5】- 肘から2センチほど上の上腕に、腕帯を巻いてください。\n\n【6】正確に測るために、毎回の測定の前に5分間静かに座ってください。【7】運動やコーヒーを飲んだあと30分以内は測定しないでください。\n\n【8】この血圧計には3年間の保証が付いています。【9】保証を請求するには、血圧計とレシートを Simply Health のいずれかの店舗にお持ちください。【10】大きいサイズの腕帯は、当薬局のカウンターで別売りしています。\n\n【11】ご質問は 1-800-555-0136 まで。月曜から金曜、午前8時から午後6時まで受け付けています。",
      "gloss": [
        {
          "w": "reading",
          "m": "測定値"
        },
        {
          "w": "household",
          "m": "世帯、家庭"
        },
        {
          "w": "track",
          "m": "~を記録して追う"
        },
        {
          "w": "cuff",
          "m": "(血圧計の)腕帯"
        },
        {
          "w": "warranty",
          "m": "保証"
        },
        {
          "w": "make a claim",
          "m": "(保証などを)請求する"
        },
        {
          "w": "sold separately",
          "m": "別売りの"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "BP-300 について何が示されているか。",
          "correct": "【1】に stores up to 120 readings for each of two users, so two members of the same household can track their results separately「2人の利用者それぞれの測定値を記録でき、2人が別々に結果を管理できる」とある。readings を records と、separately を separate と言い換えている。よって、(A)が正解。 store「~を記録する、保存する」 separately「別々に」",
          "choices": [
            {
              "label": "A",
              "jp": "2人分の記録を別々に残せる。"
            },
            {
              "label": "B",
              "jp": "コンセントにつながなければならない。",
              "why": "【3】のとおり、単3電池4本を入れて使う。コンセントにつなぐ話はない。"
            },
            {
              "label": "C",
              "jp": "大きいサイズの腕帯が付いている。",
              "why": "【10】で larger cuffs are sold separately「別売り」。付属(included)しているのは【3】の電池のほう。"
            },
            {
              "label": "D",
              "jp": "有料のアプリでしか使えない。",
              "why": "【2】で the free Simply Health app「無料のアプリ」とある。また、アプリは測定値を送る先で、アプリがないと使えないわけでもない。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "測定の前にすることとして述べられていないものはどれか。",
          "correct": "NOT 問題なので、本文にあるものを1つずつ消していく。(A)は【4】の USER ボタンで利用者を選ぶこと、(B)は【6】の5分間静かに座ること、(D)は【5】の肘の2センチ上に腕帯を巻くこと。時計を外すことはどこにも書かれていない。よって、(C)が正解。 remove「~を外す」 position「~の位置を合わせる」",
          "choices": [
            {
              "label": "A",
              "jp": "利用者の番号を選ぶこと",
              "why": "【4】の Press the USER button to select User 1 or User 2 にある。述べられているので外れる。"
            },
            {
              "label": "B",
              "jp": "数分間休むこと",
              "why": "【6】の sit quietly for five minutes を言い換えたもの。述べられているので外れる。"
            },
            {
              "label": "C",
              "jp": "時計を外すこと"
            },
            {
              "label": "D",
              "jp": "腕帯を肘の上の位置に合わせること",
              "why": "【5】の about two centimeters above the elbow にある。述べられているので外れる。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "製品情報によると、客はどうやって保証を請求できるか。",
          "correct": "【9】に To make a claim, bring the monitor and your receipt to any Simply Health location「請求するには、血圧計とレシートをいずれかの店舗に持って行く」とある。receipt を proof of purchase「購入の証明」と、bring ... to any location を visiting a store と言い換えている。よって、(A)が正解。 receipt「レシート、領収書」 proof of purchase「購入の証明」",
          "choices": [
            {
              "label": "A",
              "jp": "購入の証明を持って店舗に行く"
            },
            {
              "label": "B",
              "jp": "営業時間内に電話する",
              "why": "【11】の電話番号と受付時間は、質問の窓口。保証の請求のしかたではない。"
            },
            {
              "label": "C",
              "jp": "アプリで用紙を送る",
              "why": "アプリは【2】で測定値を送る先として出てくるだけ。"
            },
            {
              "label": "D",
              "jp": "メーカーに血圧計を郵送する",
              "why": "郵送の話は本文にない。【9】のとおり、店舗に持って行く。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "Southside Playhouse\n240 River Road, Albany, NY 12207\nBox Office Receipt\n\nReceipt no.: 30417\n【1】Date: Saturday, February 7, 1:42 P.M.\nCustomer: Anna Steele\n【2】Performance: The Glass Orchard, Saturday, February 21, 7:30 P.M.\n\n| Item | Qty | Amount |\n| 【3】Adult ticket, Row F | 2 | $56.00 |\n| 【4】Student ticket, Row F | 1 | $18.00 |\n| 【5】Member discount (10% of adult tickets) | | -$5.60 |\n| 【6】Donation to Youth Drama Program | | $10.00 |\n| 【7】Total paid (credit card) | | $78.40 |\n\n【8】Tickets may be exchanged for another performance of the same play up to 48 hours before the original performance. 【9】Exchanges are free for members. 【10】Refunds are not available.\n\n【11】Note: Customer would like aisle seats if any become available. 【12】Will call her by February 14. — J. Seidel",
      "bodyJp": "Southside Playhouse\n240 River Road, Albany, NY 12207\nチケット売り場 領収書\n\n領収書番号: 30417\n【1】日付: 2月7日(土)午後1時42分\nお客様: Anna Steele\n【2】公演: The Glass Orchard、2月21日(土)午後7時30分\n\n| 品目 | 数量 | 金額 |\n| 【3】大人券、F列 | 2 | 56.00ドル |\n| 【4】学生券、F列 | 1 | 18.00ドル |\n| 【5】会員割引(大人券の10%) | | -5.60ドル |\n| 【6】青少年演劇プログラムへの寄付 | | 10.00ドル |\n| 【7】支払い合計(クレジットカード) | | 78.40ドル |\n\n【8】チケットは、元の公演の48時間前まで、同じ演目の別の公演と交換できます。【9】会員の方は交換が無料です。【10】払い戻しはできません。\n\n【11】メモ: お客様は、通路側の席が空けば希望。【12】2月14日までに電話する。— J. Seidel",
      "gloss": [
        {
          "w": "box office",
          "m": "チケット売り場"
        },
        {
          "w": "qty",
          "m": "数量",
          "star": "★ quantity の略"
        },
        {
          "w": "row",
          "m": "(座席の)列"
        },
        {
          "w": "member discount",
          "m": "会員割引"
        },
        {
          "w": "donation",
          "m": "寄付"
        },
        {
          "w": "exchange",
          "m": "~を交換する"
        },
        {
          "w": "aisle seat",
          "m": "通路側の席"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "Steele さんについて何が示唆されているか。",
          "correct": "【5】に Member discount (10% of adult tickets) -$5.60 とあり、Steele さんの購入に会員割引が適用されている。会員だから割引を受けたと考えられる。the theater は Southside Playhouse のこと。よって、(D)が正解。 member「会員」 discount「割引」",
          "choices": [
            {
              "label": "A",
              "jp": "現金で支払った。",
              "why": "【7】に Total paid (credit card) とあり、クレジットカードで払っている。"
            },
            {
              "label": "B",
              "jp": "大学生である。",
              "why": "【4】の学生券は1枚だけで、3枚のうち誰の分かはわからない。大人券も2枚あり、Steele さん自身が学生だとは言えない。university という語も本文にない。"
            },
            {
              "label": "C",
              "jp": "劇に出演する。",
              "why": "【2】の Performance は Steele さんが観に行く公演。出演するのではなく、チケットを買った客である。"
            },
            {
              "label": "D",
              "jp": "劇場の会員である。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "Steele さんがチケットを交換できる最後の日はいつか。",
          "correct": "【8】に up to 48 hours before the original performance「元の公演の48時間前まで」とある。【2】で元の公演は2月21日(土)午後7時30分なので、その48時間前は2月19日の午後7時30分。交換できる最後の日は2月19日である。よって、(C)が正解。 up to ~「~まで」 original「元の」",
          "choices": [
            {
              "label": "A",
              "jp": "2月7日",
              "why": "【1】の、チケットを買った日。"
            },
            {
              "label": "B",
              "jp": "2月14日",
              "why": "【12】で係の人が電話をする期限。交換の期限ではない。"
            },
            {
              "label": "C",
              "jp": "2月19日"
            },
            {
              "label": "D",
              "jp": "2月21日",
              "why": "公演の当日。【8】で交換は48時間前まで。48時間を引き忘れると選ぶ。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "J. Seidel は2月14日までに何をすると考えられるか。",
          "correct": "【11】に Customer would like aisle seats if any become available「お客様は通路側の席が空けば希望」、【12】に Will call her by February 14 — J. Seidel とある。通路側の席が空いたかどうかを電話で伝えると考えられる。call を contact と、aisle seats を seating と言い換えている。よって、(A)が正解。 contact「~に連絡する」 seating「座席」",
          "choices": [
            {
              "label": "A",
              "jp": "座席について Steele さんに連絡する"
            },
            {
              "label": "B",
              "jp": "チケットを別の日と交換する",
              "why": "交換は【8】の一般的な決まり。Steele さんが交換を頼んだとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "寄付の領収書を送る",
              "why": "【6】に寄付はあるが、その領収書を別に送るとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "払い戻しの手続きをする",
              "why": "【10】に Refunds are not available「払い戻しはできない」とある。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Kenji Shin [9:41 A.M.]\n【1】Lina, the layout for your self-checkout story is ready. 【2】It runs about a page longer than we planned for the March issue of Small Grocer Monthly.\n\nLina Suarez [9:43 A.M.]\n【3】I can cut the section on equipment prices. 【4】Those figures will be out of date by spring anyway.\n\nKenji Shin [9:44 A.M.]\n【5】Good idea. 【6】But the interview with the store owner in Ohio should stay. Our readers keep asking for stories like hers.\n\nMarcus Sokolov [9:46 A.M.]\n【7】I could also make the two photos of the checkout area smaller.\n\nLina Suarez [9:47 A.M.]\n【8】Please keep the one with the long line at full size. 【9】It shows the problem better than anything I wrote.\n\nMarcus Sokolov [9:49 A.M.]\n【10】Fair enough. Then I'll remove the chart on page 3 instead.\n\nKenji Shin [9:50 A.M.]\n【11】The printer needs final pages by Thursday at noon. 【12】Lina, can you send me the shorter text by tomorrow afternoon?\n\nLina Suarez [9:52 A.M.]\n【13】I'll have it to you tonight.\n\nKenji Shin [9:53 A.M.]\n【14】Even better. 【15】Marcus, please hold the page until it comes in.",
      "bodyJp": "Kenji Shin [午前9時41分]\n【1】Lina、セルフレジの記事のレイアウトができたよ。【2】Small Grocer Monthly の3月号で予定していたより、1ページほど長くなっている。\n\nLina Suarez [午前9時43分]\n【3】機器の価格の部分を削れます。【4】あの数字は、どうせ春には古くなってしまうので。\n\nKenji Shin [午前9時44分]\n【5】いい考えだね。【6】でも、オハイオの店主へのインタビューは残そう。読者から、ああいう記事をもっと読みたいという声がずっと届いているから。\n\nMarcus Sokolov [午前9時46分]\n【7】レジのまわりの写真2枚を小さくすることもできます。\n\nLina Suarez [午前9時47分]\n【8】長い列ができている写真は、元の大きさのままにしてください。【9】私が書いたどの文よりも、問題をよく伝えてくれるので。\n\nMarcus Sokolov [午前9時49分]\n【10】もっともです。では、代わりに3ページめのグラフを外します。\n\nKenji Shin [午前9時50分]\n【11】印刷所には木曜の正午までに最終ページを渡さないといけない。【12】Lina、短くした原稿を明日の午後までに送ってくれるかな。\n\nLina Suarez [午前9時52分]\n【13】今夜お送りします。\n\nKenji Shin [午前9時53分]\n【14】それはもっといいね。【15】Marcus、原稿が届くまでページはそのままにしておいて。",
      "gloss": [
        {
          "w": "layout",
          "m": "レイアウト、紙面の割りつけ"
        },
        {
          "w": "self-checkout",
          "m": "セルフレジ"
        },
        {
          "w": "run",
          "m": "(長さが)~になる"
        },
        {
          "w": "issue",
          "m": "(雑誌の)号"
        },
        {
          "w": "out of date",
          "m": "古くなった、時代遅れの"
        },
        {
          "w": "at full size",
          "m": "元の大きさで"
        },
        {
          "w": "fair enough",
          "m": "もっともだ、それでいい"
        },
        {
          "w": "hold",
          "m": "~をそのままにしておく"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "Sokolov さんは誰だと考えられるか。",
          "correct": "Sokolov さんの発言は、【7】「写真2枚を小さくできる」と【10】「代わりに3ページめのグラフを外す」。どちらも紙面の写真や図の大きさ・配置を変える仕事である。【15】でも Shin さんから「原稿が届くまでページをそのままにしておいて」と頼まれている。雑誌のページを組むデザイナーだと考えられる。よって、(C)が正解。 page designer「ページのデザイナー、紙面を組む人」",
          "choices": [
            {
              "label": "A",
              "jp": "店主",
              "why": "店主は【6】のインタビューに出てくるオハイオの人(stories like hers の her)。Sokolov さんではない。"
            },
            {
              "label": "B",
              "jp": "印刷会社の従業員",
              "why": "印刷所(the printer)は【11】で最終ページを受け取る相手として出てくるだけ。Sokolov さんは雑誌の中でページを作る側である。"
            },
            {
              "label": "C",
              "jp": "ページのデザイナー"
            },
            {
              "label": "D",
              "jp": "記者",
              "why": "記事を書いているのは Suarez さん。【1】で your self-checkout story と呼ばれ、【9】で anything I wrote と言っている。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "Suarez さんは Sokolov さんに何をするよう頼んでいるか。",
          "correct": "【7】の「写真2枚を小さくできる」という案に対して、Suarez さんは【8】で Please keep the one with the long line at full size「長い列の写真は元の大きさのままにして」と頼んでいる。the one は写真のうちの1枚。the one を one image と、at full size を at its original size と言い換えている。よって、(C)が正解。 keep ~ at full size「~を元の大きさのままにする」",
          "choices": [
            {
              "label": "A",
              "jp": "グラフを外す",
              "why": "【10】でグラフを外すと言い出したのは Sokolov さん自身。Suarez さんが頼んだのではない。"
            },
            {
              "label": "B",
              "jp": "写真2枚を小さくする",
              "why": "【7】の Sokolov さんの案。Suarez さんは【8】で1枚はそのままにしてと止めており、逆である。"
            },
            {
              "label": "C",
              "jp": "1枚の画像を元の大きさのままにする"
            },
            {
              "label": "D",
              "jp": "記事にインタビューを残す",
              "why": "【6】でインタビューを残そうと言ったのは Shin さん。しかも Sokolov さんへの依頼ではない。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "午前9時53分に Shin さんが \"Even better\" と書いているのは、どういう意味だと考えられるか。",
          "correct": "【12】で Shin さんは、短くした原稿を明日の午後までに送ってほしいと頼んだ。【13】で Suarez さんは I'll have it to you tonight「今夜送ります」と答えた。頼んだ期限より早く届くので、【14】で「それはもっといい」と言っている。tonight を sooner than he asked と言い換えている。よって、(D)が正解。 even better「なおさらよい」",
          "choices": [
            {
              "label": "A",
              "jp": "記事をさらに短くすべきだと考えている。",
              "why": "even を「さらに(短く)」と結びつけた読み。直前の話題は原稿を送る時期で、長さではない。"
            },
            {
              "label": "B",
              "jp": "印刷所に早く仕上げてほしい。",
              "why": "印刷所の期限は【11】の木曜の正午で、変える話は出ていない。早くなるのは Suarez さんの原稿である。"
            },
            {
              "label": "C",
              "jp": "写真を外すより、グラフを外すほうがよい。",
              "why": "グラフの話は【10】で終わっている。9時53分の発言の直前は、【13】の「今夜送る」という返事である。"
            },
            {
              "label": "D",
              "jp": "頼んだより早く原稿が届くことを喜んでいる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Attention Residents and Business Owners of Mercer Street\n\n【1】Second Story Films will be recording scenes for a documentary about the 100-year history of the Mercer Street Market. 【2】Filming will take place on Tuesday, May 12, and Wednesday, May 13, from 6:00 A.M. to 2:00 P.M. — [1] —\n\n【3】During these hours, the section of Mercer Street between Third and Fifth Avenues will be closed to vehicles. 【4】Pedestrians will still be able to use the sidewalks, and all shops may remain open as usual. — [2] — 【5】Residents who normally park on this section should move their cars to the Lake Street garage by 10:00 P.M. on Monday. 【6】Parking there will be free for both days.\n\n【7】We are also looking for old photographs of the market. 【8】If you have any, please bring them to our trailer outside the market entrance on either day. — [3] — 【9】Our staff will scan them on the spot and return them to you within minutes. 【10】Anyone whose photograph appears in the film will receive two tickets to its first screening. — [4] —\n\n【11】Questions may be directed to our location manager, Omar Saleh, at 312-555-0148.",
      "bodyJp": "Mercer Street の住民と事業主の皆さまへ\n\n【1】Second Story Films は、Mercer Street Market の100年の歴史を描くドキュメンタリーの場面を撮影します。【2】撮影は5月12日(火)と5月13日(水)の午前6時から午後2時までです。— [1] —\n\n【3】この時間帯は、Mercer Street の Third Avenue と Fifth Avenue の間の区間が、車両通行止めになります。【4】歩行者は引き続き歩道を通ることができ、店舗はすべて通常どおり営業できます。— [2] — 【5】この区間にふだん駐車している住民の方は、月曜の午後10時までに Lake Street の立体駐車場に車を移してください。【6】そこでの駐車は、両日とも無料です。\n\n【7】また、市場の古い写真を探しています。【8】お持ちの方は、どちらの日でも、市場の入口の外にある当社のトレーラーまでお持ちください。— [3] — 【9】スタッフがその場でスキャンし、数分以内にお返しします。【10】写真が映画に使われた方には、初上映会のチケットを2枚差し上げます。— [4] —\n\n【11】ご質問は、ロケーション・マネージャーの Omar Saleh(312-555-0148)までお寄せください。",
      "gloss": [
        {
          "w": "documentary",
          "m": "ドキュメンタリー、記録映画"
        },
        {
          "w": "closed to vehicles",
          "m": "車両通行止めの"
        },
        {
          "w": "pedestrian",
          "m": "歩行者"
        },
        {
          "w": "garage",
          "m": "(立体)駐車場、車庫"
        },
        {
          "w": "on the spot",
          "m": "その場で"
        },
        {
          "w": "screening",
          "m": "上映(会)"
        },
        {
          "w": "location manager",
          "m": "ロケーション・マネージャー、撮影場所の管理担当"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "お知らせの目的は何か。",
          "correct": "見出しは Mercer Street の住民と事業主に向けたもの。【1】【2】でドキュメンタリーの撮影の日時を伝え、【3】で通りが車両通行止めになること、【5】で車を移すことを知らせている。近所の人に撮影への準備をしてもらうためのお知らせである。Residents and Business Owners を neighbors と、recording scenes を a filming project と言い換えている。よって、(D)が正解。 neighbor「近所の人」 filming「撮影」",
          "choices": [
            {
              "label": "A",
              "jp": "立体駐車場の料金を説明すること",
              "why": "【6】で Lake Street の駐車場は両日とも無料と一言あるだけ。料金の説明が目的ではない。"
            },
            {
              "label": "B",
              "jp": "映画の上映会のチケットを宣伝すること",
              "why": "チケットは【10】で、写真が映画に使われた人へのお礼として出てくるだけ。売り出しているのではない。"
            },
            {
              "label": "C",
              "jp": "市場の開店を知らせること",
              "why": "Mercer Street Market は【1】のとおり100年の歴史がある市場で、撮影の題材。これから開くのではない。"
            },
            {
              "label": "D",
              "jp": "撮影の計画に向けて近所の人に準備してもらうこと"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "第2段落・1行目の \"section\" に最も意味が近いのは",
          "correct": "【3】の the section of Mercer Street between Third and Fifth Avenues は「Third Avenue と Fifth Avenue の間の、通りの一部分(区間)」という意味。part「部分」が同じ意味になる。よって、(D)が正解。 section「区間、部分」",
          "choices": [
            {
              "label": "A",
              "jp": "章",
              "why": "本や記事の「章」の意味の section。通りの一部分には使えない。section=章と覚えている人が選ぶ。"
            },
            {
              "label": "B",
              "jp": "集団",
              "why": "人や物の「集まり、グループ」。通りの区間の意味はない。"
            },
            {
              "label": "C",
              "jp": "部門",
              "why": "会社や店の「部、売り場」の意味の section。ここは道の話である。"
            },
            {
              "label": "D",
              "jp": "部分"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "Lake Street の立体駐車場について何が示唆されているか。",
          "correct": "【6】で Parking there will be free for both days「そこでの駐車は撮影の両日とも無料」とわざわざ断っている。ふだんは料金がかかるので、この2日は無料だと知らせていると考えられる。よって、(B)が正解。 charge「料金を取る」",
          "choices": [
            {
              "label": "A",
              "jp": "Mercer Street にある。",
              "why": "【5】で、通行止めになる区間からそこへ車を移すよう求めている。Lake Street という別の通りにある。"
            },
            {
              "label": "B",
              "jp": "ふだんは駐車料金がかかる。"
            },
            {
              "label": "C",
              "jp": "Second Story Films が所有している。",
              "why": "所有者は書かれていない。【6】で無料にしているからといって、撮影会社のものだとは言えない。"
            },
            {
              "label": "D",
              "jp": "午後2時に閉まる。",
              "why": "午後2時は【2】の撮影の終わる時刻。駐車場の営業時間ではない。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "[1]、[2]、[3]、[4] と記載された箇所のうち、次の文が入るのに最もふさわしいのはどれか。\n「それらは細心の注意を払って扱われます。」",
          "correct": "挿入文の They が何を指すかが手がかり。丁寧に扱うと約束するのは、人から預かる物である。【7】【8】で市場の古い写真を持ってきてほしいと頼んでおり、その直後の [3] に入れると、They は them(写真)を指し、「写真は丁寧に扱います」と安心させてから【9】の「その場でスキャンし、数分以内に返す」につながる。よって、(C)が正解。 handle「~を扱う」 with great care「細心の注意を払って」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "直前は【2】の撮影の日時。They が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "直前は【4】の歩行者と店。They を pedestrians や shops と取ると「丁寧に扱われる」と意味が通らない。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "直前は【10】の tickets。お礼のチケットを丁寧に扱うと言う必要はなく、預かった写真の話からも離れている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Union Wireless\nLine Transfer Request\n\n【1】Use this form to move a phone number from one account to another, for example when an employee leaves a company and wishes to keep his or her number. 【2】Both account holders must sign. 【3】Transfers are completed within two business days after we receive the form. 【4】A one-time fee of $15 is charged to the receiving account.\n\n【5】Current account holder: Silva Landscaping (account 4471-0920)\nPhone number to be transferred: 617-555-0193\n【6】Receiving account holder: Victor Sousa (account 5308-2217)\n【7】Reason for transfer: [X] Employee leaving company [ ] Business closing [ ] Other\n【8】Signature of current holder: Maria Silva / Date: June 16\n【9】Signature of receiving holder: Victor Sousa / Date: June 18\n\n【10】FOR OFFICE USE ONLY\nReceived: June 23 / Processed by: K. Usui\n【11】Receiving account has an unpaid balance of $42.80. 【12】Transfer on hold until payment is made. 【13】Customer informed by phone on June 23.",
      "bodyJp": "Union Wireless\n回線移行申込書\n\n【1】この用紙は、電話番号をある契約から別の契約へ移すときに使います。たとえば、社員が会社を辞めるときに、自分の番号を残したい場合などです。【2】両方の契約者の署名が必要です。【3】移行は、当社が用紙を受け取ってから2営業日以内に完了します。【4】1回限りの手数料15ドルを、受け入れ側の契約に請求します。\n\n【5】現在の契約者: Silva Landscaping(契約番号 4471-0920)\n移行する電話番号: 617-555-0193\n【6】受け入れ側の契約者: Victor Sousa(契約番号 5308-2217)\n【7】移行の理由: [X] 社員の退職 [ ] 事業の閉鎖 [ ] その他\n【8】現在の契約者の署名: Maria Silva / 日付: 6月16日\n【9】受け入れ側の契約者の署名: Victor Sousa / 日付: 6月18日\n\n【10】事務処理欄\n受付: 6月23日 / 処理担当: K. Usui\n【11】受け入れ側の契約に42.80ドルの未払い残高あり。【12】支払いがあるまで移行は保留。【13】6月23日に電話で顧客に連絡済み。",
      "gloss": [
        {
          "w": "transfer",
          "m": "移行、移すこと"
        },
        {
          "w": "account holder",
          "m": "契約者、名義人"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "one-time fee",
          "m": "1回限りの手数料"
        },
        {
          "w": "receiving account",
          "m": "受け入れ側の契約"
        },
        {
          "w": "landscaping",
          "m": "造園"
        },
        {
          "w": "unpaid balance",
          "m": "未払い残高"
        },
        {
          "w": "on hold",
          "m": "保留中で"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "Sousa さんについて何が示唆されているか。",
          "correct": "【5】で番号を出す側は Silva Landscaping、【6】で受け入れる側は Victor Sousa 個人。【7】の理由は Employee leaving company「社員の退職」に印がある。【1】の説明のとおり、社員が会社を辞めるときに番号を自分の契約へ移す手続きなので、Sousa さんは造園会社の Silva Landscaping を辞める社員だと考えられる。よって、(C)が正解。 leave one's job「仕事を辞める」",
          "choices": [
            {
              "label": "A",
              "jp": "手数料を払わなくてよい。",
              "why": "【4】で手数料は受け入れ側の契約に請求される。受け入れ側は【6】の Sousa さんなので、払うのは Sousa さんである。"
            },
            {
              "label": "B",
              "jp": "自分の事業が閉鎖される。",
              "why": "【7】で Business closing には印が付いていない。"
            },
            {
              "label": "C",
              "jp": "造園会社での仕事を辞める。"
            },
            {
              "label": "D",
              "jp": "造園会社を経営している。",
              "why": "【8】で会社として署名しているのは Maria Silva。Sousa さんは辞めていく社員の側である。Landscaping という語だけで結びつけると選ぶ。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "用紙によると、15ドルの手数料は誰に請求されるか。",
          "correct": "【4】に A one-time fee of $15 is charged to the receiving account「手数料15ドルは受け入れ側の契約に請求する」とある。【6】で受け入れ側の契約者は Victor Sousa。よって、(D)が正解。 charge「~を請求する」",
          "choices": [
            {
              "label": "A",
              "jp": "Union Wireless",
              "why": "手数料を請求する側の電話会社。払う側ではない。"
            },
            {
              "label": "B",
              "jp": "K. Usui",
              "why": "【10】の事務処理欄で処理を担当した人。"
            },
            {
              "label": "C",
              "jp": "Silva さん",
              "why": "Silva さんは【8】で署名した現在の契約者で、番号を出す側。手数料は受け入れ側に請求される。current と receiving を取り違えると選ぶ。"
            },
            {
              "label": "D",
              "jp": "Sousa さん"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "移行がまだ完了していないのはなぜか。",
          "correct": "【11】に Receiving account has an unpaid balance of $42.80「受け入れ側の契約に42.80ドルの未払いがある」、【12】に Transfer on hold until payment is made「支払いがあるまで移行は保留」とある。unpaid balance を overdue payment と言い換えている。よって、(A)が正解。 overdue「支払期限を過ぎた」",
          "choices": [
            {
              "label": "A",
              "jp": "契約の支払いが滞っている。"
            },
            {
              "label": "B",
              "jp": "用紙が期限のあとに届いた。",
              "why": "用紙の提出期限は書かれていない。【3】の「2営業日以内」は、受け取ってから完了するまでの日数である。"
            },
            {
              "label": "C",
              "jp": "署名が抜けている。",
              "why": "【8】【9】で両方の署名がそろっており、【2】の条件を満たしている。"
            },
            {
              "label": "D",
              "jp": "電話番号が誤って記入された。",
              "why": "記入の誤りを示す箇所はない。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "用紙の最後の欄を書いたのは誰だと考えられるか。",
          "correct": "最後の欄は【10】の FOR OFFICE USE ONLY「事務処理用」。受付日と処理担当の K. Usui、【11】【12】の保留の判断、【13】の電話で顧客に連絡したことが書かれている。用紙を受け取って処理する電話会社、Union Wireless の社員が書いたものである。よって、(C)が正解。 for office use only「事務処理用」",
          "choices": [
            {
              "label": "A",
              "jp": "Sousa さん",
              "why": "【9】で署名した客。【13】の Customer informed「顧客に連絡済み」の、連絡を受けた側である。"
            },
            {
              "label": "B",
              "jp": "Silva Landscaping の社員",
              "why": "現在の契約者の会社。事務処理欄は電話会社が書く欄である。"
            },
            {
              "label": "C",
              "jp": "Union Wireless の社員"
            },
            {
              "label": "D",
              "jp": "Silva さん",
              "why": "【8】で署名した客の側。事務処理欄を書く立場ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "Seaboard Logistics\nWarehouse 3, 1200 Harbor Drive, Savannah, GA 31401\n\nINVOICE\nInvoice no.: SL-5582\n【1】Invoice date: April 1\n【2】Customer: Sage Garden Supply, attn. Ms. Ama Sarpong\n【3】Billing period: March 1-31\n【4】Payment due: April 30\n\n| Service | Quantity | Rate | Amount |\n| 【5】Pallet storage (per pallet, per month) | 40 | $18.00 | $720.00 |\n| 【6】Inbound handling (per pallet) | 12 | $6.50 | $78.00 |\n| 【7】Outbound handling (per pallet) | 20 | $6.50 | $130.00 |\n| 【8】Weekend unloading (March 14) | 1 | $95.00 | $95.00 |\n| 【9】Subtotal | | | $1,023.00 |\n| 【10】Credit: delayed shipment (March 22) | | | -$50.00 |\n| 【11】Total due | | | $973.00 |\n\nNotes: 【12】Storage is billed on the highest number of pallets held at any time during the month. 【13】Weekend unloading is charged when a truck arrives outside our regular hours of Monday to Friday, 7:00 A.M. to 5:00 P.M. 【14】A 2% discount is given on invoices that are paid within 10 days of the invoice date.",
      "bodyJp": "Seaboard Logistics\n第3倉庫 1200 Harbor Drive, Savannah, GA 31401\n\n請求書\n請求書番号: SL-5582\n【1】請求日: 4月1日\n【2】顧客: Sage Garden Supply、Ama Sarpong 様宛\n【3】請求対象期間: 3月1日-31日\n【4】支払期限: 4月30日\n\n| サービス | 数量 | 単価 | 金額 |\n| 【5】パレット保管(1パレット・1か月あたり) | 40 | 18.00ドル | 720.00ドル |\n| 【6】入庫作業(1パレットあたり) | 12 | 6.50ドル | 78.00ドル |\n| 【7】出庫作業(1パレットあたり) | 20 | 6.50ドル | 130.00ドル |\n| 【8】週末の荷降ろし(3月14日) | 1 | 95.00ドル | 95.00ドル |\n| 【9】小計 | | | 1,023.00ドル |\n| 【10】値引き: 出荷の遅れ(3月22日) | | | -50.00ドル |\n| 【11】請求額合計 | | | 973.00ドル |\n\n備考: 【12】保管料は、その月の中で保管していたパレットの数がいちばん多かったときの数で請求します。【13】週末の荷降ろし料金は、通常の営業時間(月曜から金曜、午前7時から午後5時)以外にトラックが着いた場合にかかります。【14】請求日から10日以内にお支払いいただいた請求書には、2%の割引があります。",
      "gloss": [
        {
          "w": "logistics",
          "m": "物流"
        },
        {
          "w": "pallet",
          "m": "パレット(荷物を載せる台)"
        },
        {
          "w": "inbound / outbound handling",
          "m": "入庫作業 / 出庫作業"
        },
        {
          "w": "unloading",
          "m": "荷降ろし"
        },
        {
          "w": "subtotal",
          "m": "小計"
        },
        {
          "w": "credit",
          "m": "(請求額からの)値引き、差し引き"
        },
        {
          "w": "billing period",
          "m": "請求対象期間"
        },
        {
          "w": "bill",
          "m": "~を請求する"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "Seaboard Logistics はどんな会社だと考えられるか。",
          "correct": "見出しに Warehouse 3「第3倉庫」とあり、【5】で Pallet storage「パレットの保管」、【6】【7】で入庫・出庫作業の料金を、顧客の Sage Garden Supply に請求している。客の荷物を倉庫で預かって保管する会社である。storage を stores goods と言い換えている。よって、(C)が正解。 store「~を保管する」 goods「品物、荷物」",
          "choices": [
            {
              "label": "A",
              "jp": "木製パレットのメーカー",
              "why": "pallet は荷物を載せる台で、【5】では保管の数の単位として出てくる。パレットを作って売っているのではない。"
            },
            {
              "label": "B",
              "jp": "園芸用品を売る店",
              "why": "garden supplies を扱うのは【2】の顧客、Sage Garden Supply のほう。請求書を出した側と受け取った側を取り違えると選ぶ。"
            },
            {
              "label": "C",
              "jp": "客の品物を保管する会社"
            },
            {
              "label": "D",
              "jp": "トラックを製造する会社",
              "why": "truck は【13】で荷物を運んでくる車として出てくるだけ。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "3月14日について何が示されているか。",
          "correct": "【8】に Weekend unloading (March 14) とあり、【13】で週末の荷降ろし料金は、Monday to Friday, 7:00 A.M. to 5:00 P.M. の通常の営業時間外にトラックが着いたときにかかると説明している。3月14日には、通常の時間外にトラックが着いたことになる。outside our regular hours をそのまま使っている。よって、(D)が正解。 regular hours「通常の営業時間」",
          "choices": [
            {
              "label": "A",
              "jp": "出荷が遅れた。",
              "why": "出荷の遅れは【10】の3月22日のこと。日付を取り違えると選ぶ。"
            },
            {
              "label": "B",
              "jp": "12パレットが出荷された。",
              "why": "【6】の12は入庫(inbound)の数で、出庫(outbound)は【7】の20。どちらにも日付は書かれていない。"
            },
            {
              "label": "C",
              "jp": "請求書が発行された。",
              "why": "請求日は【1】の4月1日。"
            },
            {
              "label": "D",
              "jp": "通常の営業時間外にトラックが着いた。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "4月8日に支払うと、Sage Garden Supply はいくら払うことになるか。",
          "correct": "【14】に A 2% discount is given on invoices that are paid within 10 days of the invoice date「請求日から10日以内に払えば2%の割引」とある。【1】で請求日は4月1日なので、4月8日は10日以内で割引の対象になる。【11】の請求額 973.00ドルの2%は19.46ドルで、973.00-19.46=953.54ドル。よって、(A)が正解。 within ~ of ...「…から~以内に」",
          "choices": [
            {
              "label": "A",
              "jp": "953.54ドル"
            },
            {
              "label": "B",
              "jp": "973.00ドル",
              "why": "【11】の請求額そのまま。【14】の2%の割引を見落とすと選ぶ。"
            },
            {
              "label": "C",
              "jp": "1,002.54ドル",
              "why": "【9】の小計 1,023.00ドルから2%を引いた額。【10】の50ドルの値引きを引き忘れている。"
            },
            {
              "label": "D",
              "jp": "1,023.00ドル",
              "why": "【9】の小計。値引きも割引も引いていない。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "請求書によると、保管料はどのように計算されるか。",
          "correct": "備考の【12】に Storage is billed on the highest number of pallets held at any time during the month「保管料は、その月の中で保管していたパレット数がいちばん多かったときの数で請求する」とある。highest を largest と、during the month を in the month と言い換えている。よって、(B)が正解。 the highest number of ~「~のいちばん多い数」",
          "choices": [
            {
              "label": "A",
              "jp": "品物を保管した日数で",
              "why": "【5】の単価は per pallet, per month「1パレット・1か月あたり」。日数では数えない。"
            },
            {
              "label": "B",
              "jp": "その月に保管したパレットのいちばん多い数で"
            },
            {
              "label": "C",
              "jp": "パレット1つ1つの重さで",
              "why": "重さの話は本文にない。"
            },
            {
              "label": "D",
              "jp": "受け入れたパレットの数で",
              "why": "受け入れた数は【6】の入庫作業(12)の数え方。保管料は、月の中でいちばん多かったときの保管数(【5】の40)で計算する。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nSandhill Textiles\nNotice to All Mill Employees: Annual Maintenance Shutdown\n\n【1】The mill will close for annual maintenance from Monday, July 6, through Friday, July 17. 【2】During this period, the weaving and dyeing machines will be serviced, and the main loading dock will be repaved.\n\nEach employee may choose one of the following options.\n\n| Option | Details |\n| A | 【3】Take both weeks as paid vacation (uses 10 vacation days) |\n| B | 【4】Take the first week as paid vacation (uses 5 vacation days) and assist the maintenance crew during the second week |\n| C | 【5】Assist the maintenance crew during both weeks |\n\n【6】Employees who assist the crew will work from 7:00 A.M. to 3:30 P.M. 【7】They will receive their regular pay plus a meal allowance of $12 for each day worked. 【8】Employees with fewer than five vacation days remaining must choose Option C.\n\n【9】Please submit your choice to your shift supervisor by June 19. 【10】Employees who do not submit a choice by that date will be assigned to Option C.\n\n[DOCUMENT 2]\nTo: Paul Shapiro <pshapiro@sandhilltextiles.com>\nFrom: Yuki Sugimoto <ysugimoto@sandhilltextiles.com>\nDate: June 17\nSubject: Shutdown option\n\nDear Mr. Shapiro,\n\n【11】I would like to choose Option B for the July shutdown. 【12】I still have seven vacation days left this year, so I will be able to cover the first week. 【13】I would be glad to help with the work on the loading dock afterward, since I helped repave the employee parking lot two years ago.\n\n【14】I also have a question about the meal allowance. 【15】Will it be paid in cash each day, or will it be added to our regular pay at the end of the month?\n\nThank you,\n\nYuki Sugimoto\n【16】Dyeing Department, Second Shift",
      "bodyJp": "[文書1]\nSandhill Textiles\n全工場従業員へのお知らせ: 年に一度の保守のための操業停止\n\n【1】工場は、年に一度の保守のため、7月6日(月)から7月17日(金)まで閉鎖します。【2】この期間中、織機と染色機の点検・整備を行い、主な荷積み場の舗装をやり直します。\n\n従業員は、次の中から1つを選ぶことができます。\n\n| 選択肢 | 内容 |\n| A | 【3】2週間とも有給休暇を取る(休暇を10日使う) |\n| B | 【4】最初の1週間を有給休暇とし(休暇を5日使う)、2週目は保守作業班を手伝う |\n| C | 【5】2週間とも保守作業班を手伝う |\n\n【6】作業班を手伝う従業員は、午前7時から午後3時30分まで働きます。【7】通常の給与に加えて、勤務1日につき12ドルの食事手当が支給されます。【8】休暇の残りが5日未満の従業員は、Cを選ばなければなりません。\n\n【9】6月19日までに、選んだものを各シフトの監督者に提出してください。【10】その日までに提出しなかった従業員は、Cに割り当てられます。\n\n[文書2]\n宛先: Paul Shapiro <pshapiro@sandhilltextiles.com>\n差出人: Yuki Sugimoto <ysugimoto@sandhilltextiles.com>\n日付: 6月17日\n件名: 操業停止期間の選択\n\nShapiro 様\n\n【11】7月の操業停止では、Bを選びたいと思います。【12】今年は休暇がまだ7日残っているので、最初の1週間をまかなうことができます。【13】2年前に従業員駐車場の舗装のやり直しを手伝ったことがあるので、その後の荷積み場の作業は喜んでお手伝いします。\n\n【14】食事手当についても質問があります。【15】毎日現金で支払われるのでしょうか、それとも月末に通常の給与に加算されるのでしょうか。\n\nよろしくお願いします。\n\nYuki Sugimoto\n【16】染色部、第2シフト",
      "gloss": [
        {
          "w": "mill",
          "m": "工場、製造所"
        },
        {
          "w": "shutdown",
          "m": "操業停止"
        },
        {
          "w": "service",
          "m": "~を点検・整備する"
        },
        {
          "w": "loading dock",
          "m": "荷積み場"
        },
        {
          "w": "repave",
          "m": "~を舗装し直す"
        },
        {
          "w": "crew",
          "m": "作業班"
        },
        {
          "w": "meal allowance",
          "m": "食事手当"
        },
        {
          "w": "shift supervisor",
          "m": "シフトの監督者"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "工場はなぜ7月に閉まるのか。",
          "correct": "文書1の【1】に close for annual maintenance「年に一度の保守のために閉鎖する」とあり、【2】で the weaving and dyeing machines will be serviced(機械の点検・整備)と the main loading dock will be repaved(荷積み場の舗装のやり直し)を挙げている。機械と施設の作業をするための閉鎖である。machines と loading dock を machines and facilities とまとめて言い換えている。よって、(B)が正解。 facility「施設、設備」",
          "choices": [
            {
              "label": "A",
              "jp": "全従業員に休日を与えるため",
              "why": "【3】のAのように休暇を取ることもできるが、【5】のCのように2週間とも働く人もいる。休みを与えることが目的ではない。"
            },
            {
              "label": "B",
              "jp": "機械と施設の作業を行うため"
            },
            {
              "label": "C",
              "jp": "生産コストを下げるため",
              "why": "コストの話は本文にない。"
            },
            {
              "label": "D",
              "jp": "新しい荷積み場を建てるため",
              "why": "【2】は今ある荷積み場の舗装をやり直す(repave)話。新しく建てるのではない。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "お知らせの第1段落・2行目の \"serviced\" に最も意味が近いのは",
          "correct": "【2】の the weaving and dyeing machines will be serviced は、保守(maintenance)のための閉鎖期間に、機械を「点検・整備する」という意味。maintained が同じ意味になる。よって、(A)が正解。 service「(機械を)点検・整備する」 maintain「~を保守・整備する」",
          "choices": [
            {
              "label": "A",
              "jp": "整備される"
            },
            {
              "label": "B",
              "jp": "供給される",
              "why": "service を「サービスを提供する」と考えると選びやすいが、機械を点検する意味にはならない。"
            },
            {
              "label": "C",
              "jp": "取り替えられる",
              "why": "機械を取り替えるとは書かれていない。【1】のとおり、保守のための閉鎖である。"
            },
            {
              "label": "D",
              "jp": "人員を配置される",
              "why": "機械に人を配置するという意味にはならない。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Sugimoto さんの希望が認められると、食事手当はいくらもらえるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【11】で Sugimoto さんは Option B を選んでいる。文書1の【4】でBは、1週目が休暇で2週目に作業班を手伝う。【7】で手当は勤務1日につき12ドル。2週目は【1】の期間から7月13日(月)から17日(金)の5日間なので、12×5=60ドル。よって、(B)が正解。 for each day worked「勤務1日につき」",
          "choices": [
            {
              "label": "A",
              "jp": "12ドル",
              "why": "【7】の1日分の額。日数を掛け忘れている。"
            },
            {
              "label": "B",
              "jp": "60ドル"
            },
            {
              "label": "C",
              "jp": "84ドル",
              "why": "12×7。【12】の、残っている休暇の7日を掛けた数字。"
            },
            {
              "label": "D",
              "jp": "120ドル",
              "why": "12×10。【5】のCを選んで2週間とも働いた場合の額。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Sugimoto さんについて何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【8】で、休暇の残りが5日未満の人はC(2週間とも働く)を選ばなければならない。文書2の【12】で Sugimoto さんは休暇が7日残っている。5日以上あるので、2週間とも働く必要はない。よって、(D)が正解。 be required to do「~しなければならない」",
          "choices": [
            {
              "label": "A",
              "jp": "織物の部門で働いている。",
              "why": "【16】の署名に Dyeing Department「染色部」とある。weaving は【2】の機械の名前に出てくるだけ。"
            },
            {
              "label": "B",
              "jp": "休暇を10日使う。",
              "why": "10日使うのは【3】のA。Sugimoto さんが選んだBは【4】のとおり5日。"
            },
            {
              "label": "C",
              "jp": "選択を出す期限に遅れた。",
              "why": "【9】の期限は6月19日で、メールは6月17日付。間に合っている。"
            },
            {
              "label": "D",
              "jp": "2週間とも働く必要はない。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Sugimoto さんは何日に保守作業班の手伝いを始めると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【1】で、閉鎖は7月6日(月)から17日(金)まで。【4】のBは最初の1週間(7月6日から10日)が休暇で、2週目から手伝う。2週目の初日は翌週の月曜日、7月13日である。文書2の【13】の afterward「その後」とも合う。よって、(C)が正解。 afterward「その後で」",
          "choices": [
            {
              "label": "A",
              "jp": "7月6日",
              "why": "閉鎖の初日。Bでは休暇が始まる日である。"
            },
            {
              "label": "B",
              "jp": "7月10日",
              "why": "1週目の最後の日(金曜日)。まだ休暇中である。"
            },
            {
              "label": "C",
              "jp": "7月13日"
            },
            {
              "label": "D",
              "jp": "7月17日",
              "why": "閉鎖の最終日。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nSweet Pea Flowers\n88 Market Street, San Francisco, CA 94103\n\nInvoice no.: 2214\n【1】Invoice date: October 30\n【2】Bill to: Ulrich Accounting Group, 500 Bush Street, Suite 1200, San Francisco, CA 94108\nService: Weekly office flowers, October\n\n| Item | Quantity | Unit price | Amount |\n| 【3】Reception desk arrangement (1 per delivery) | 5 | $65.00 | $325.00 |\n| 【4】Small table vase (4 per delivery) | 20 | $18.00 | $360.00 |\n| 【5】Extra small vases for client event, October 23 | 6 | $18.00 | $108.00 |\n| 【6】Delivery | | | $0.00 |\n| 【7】Total | | | $793.00 |\n\n【8】Flowers are delivered every Friday before 9:00 A.M. 【9】Delivery is free for monthly orders over $500. 【10】Payment is due within 30 days. 【11】For questions about this invoice, please contact billing@sweetpeaflowers.com.\n\n[DOCUMENT 2]\nTo: billing@sweetpeaflowers.com\nFrom: Grace Sim <gsim@ulrichaccounting.com>\nDate: November 3\nSubject: Invoice 2214\n\nHello,\n\n【12】Thank you for another month of lovely flowers. 【13】Our visitors often comment on the arrangement at the reception desk.\n\n【14】I have a question about the invoice that we received on Friday. 【15】Our office was closed on October 9 for building repairs, and I called your shop the day before to cancel that week's flowers. 【16】The person I spoke with confirmed the cancellation, but the invoice still shows five deliveries. 【17】Could you please send us a corrected invoice?\n\n【18】Also, the extra vases for our October 23 event were very popular. 【19】We would like to order the same number again for a client meeting on December 4. 【20】Please let me know whether that date is possible.\n\nBest regards,\n\nGrace Sim\nOffice Manager, Ulrich Accounting Group",
      "bodyJp": "[文書1]\nSweet Pea Flowers\n88 Market Street, San Francisco, CA 94103\n\n請求書番号: 2214\n【1】請求日: 10月30日\n【2】請求先: Ulrich Accounting Group、500 Bush Street, Suite 1200, San Francisco, CA 94108\nサービス: 毎週のオフィスの花、10月分\n\n| 品目 | 数量 | 単価 | 金額 |\n| 【3】受付の生け花(1回の配達につき1つ) | 5 | 65.00ドル | 325.00ドル |\n| 【4】テーブル用の小さい花瓶(1回の配達につき4つ) | 20 | 18.00ドル | 360.00ドル |\n| 【5】10月23日の顧客向けの催しの追加の小さい花瓶 | 6 | 18.00ドル | 108.00ドル |\n| 【6】配達料 | | | 0.00ドル |\n| 【7】合計 | | | 793.00ドル |\n\n【8】花は毎週金曜日の午前9時までにお届けします。【9】1か月のご注文が500ドルを超える場合、配達料は無料です。【10】お支払いは30日以内にお願いします。【11】この請求書についてのご質問は billing@sweetpeaflowers.com までお寄せください。\n\n[文書2]\n宛先: billing@sweetpeaflowers.com\n差出人: Grace Sim <gsim@ulrichaccounting.com>\n日付: 11月3日\n件名: 請求書 2214\n\nご担当者様\n\n【12】今月もすてきな花をありがとうございました。【13】受付の生け花は、来客からよくほめられます。\n\n【14】金曜日に受け取った請求書について質問があります。【15】当社の事務所は建物の修理のため10月9日に閉まっていて、私はその前日にお店に電話して、その週の花を取り消しました。【16】電話に出た方は取り消しを確認してくださったのですが、請求書では配達が5回のままになっています。【17】訂正した請求書を送っていただけますか。\n\n【18】また、10月23日の催しの追加の花瓶は、とても好評でした。【19】12月4日の顧客との会議のために、同じ数をもう一度注文したいと思います。【20】その日で大丈夫かどうか、お知らせください。\n\nよろしくお願いします。\n\nGrace Sim\nUlrich Accounting Group 事務所長",
      "gloss": [
        {
          "w": "arrangement",
          "m": "生け花、フラワーアレンジメント"
        },
        {
          "w": "vase",
          "m": "花瓶"
        },
        {
          "w": "unit price",
          "m": "単価"
        },
        {
          "w": "bill to",
          "m": "請求先"
        },
        {
          "w": "due",
          "m": "支払期限が来て"
        },
        {
          "w": "confirm",
          "m": "~を確認する"
        },
        {
          "w": "corrected invoice",
          "m": "訂正した請求書"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "Sweet Pea Flowers について何が示されているか。",
          "correct": "文書1の【8】に Flowers are delivered every Friday before 9:00 A.M.「花は毎週金曜日に届ける」とあり、サービス名も Weekly office flowers。every Friday を once a week と言い換えている。よって、(D)が正解。 weekly「毎週の」",
          "choices": [
            {
              "label": "A",
              "jp": "毎週金曜日に請求書を送る。",
              "why": "every Friday は【8】の配達の曜日。請求書は【1】のとおり月に1回(10月分を10月30日に)出している。"
            },
            {
              "label": "B",
              "jp": "Bush Street にある。",
              "why": "Bush Street は【2】の請求先、Ulrich Accounting Group の住所。花屋は見出しの Market Street にある。"
            },
            {
              "label": "C",
              "jp": "配達ごとに料金を取る。",
              "why": "【9】で1か月の注文が500ドルを超えると配達料は無料で、【6】も0ドルになっている。"
            },
            {
              "label": "D",
              "jp": "週に1回配達する。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "Sim さんはなぜメールを書いたのか。",
          "correct": "文書2の【14】で請求書について質問があると切り出し、【15】【16】で10月9日の配達を取り消したのに請求書が5回分のままだと指摘し、【17】で訂正した請求書を求めている。請求書の誤りを知らせるためのメールである。invoice を bill と言い換えている。よって、(D)が正解。 report「~を知らせる」 bill「請求書」",
          "choices": [
            {
              "label": "A",
              "jp": "運転手について苦情を言うため",
              "why": "運転手の話はない。【12】【13】ではむしろ花をほめている。"
            },
            {
              "label": "B",
              "jp": "配達の時間を変えるため",
              "why": "配達時間の変更は頼んでいない。【19】の12月4日は追加の注文の日付。"
            },
            {
              "label": "C",
              "jp": "毎週の注文を取り消すため",
              "why": "【15】で取り消したのは10月9日の1週分だけで、すでに済んだ話。【12】で今月もありがとうと書いており、毎週の注文はやめていない。"
            },
            {
              "label": "D",
              "jp": "請求書の誤りを知らせるため"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "訂正した請求書の合計はいくらになると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【15】【16】で10月9日の配達が取り消されているので、配達は5回ではなく4回になる。文書1の【3】【4】で、1回の配達は受付の生け花1つ(65ドル)と小さい花瓶4つ(18ドル×4=72ドル)なので、1回分は137ドル。793-137=656ドル。【5】の10月23日の追加の花瓶は催しに届いているので、そのまま残る。よって、(A)が正解。 per delivery「1回の配達につき」",
          "choices": [
            {
              "label": "A",
              "jp": "656.00ドル"
            },
            {
              "label": "B",
              "jp": "721.00ドル",
              "why": "793から小さい花瓶4つ分(72ドル)だけを引いた額。生け花の分を引き忘れている。"
            },
            {
              "label": "C",
              "jp": "728.00ドル",
              "why": "793から生け花1つ分(65ドル)だけを引いた額。花瓶4つ分を引き忘れている。"
            },
            {
              "label": "D",
              "jp": "793.00ドル",
              "why": "今の請求額のまま。訂正されていない。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "訂正した請求書について何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【9】で、1か月の注文が500ドルを超えると配達料は無料になる。文書2で求められているとおり1回分を引いても、訂正後の合計は656ドル(183の計算)で、まだ500ドルを超えている。【6】のとおり、配達料は0ドルのままだと考えられる。よって、(A)が正解。 delivery charge「配達料」",
          "choices": [
            {
              "label": "A",
              "jp": "引き続き配達料は含まれない。"
            },
            {
              "label": "B",
              "jp": "建物の管理者に送られる。",
              "why": "building は【15】で修理のために閉まった建物の話。請求書は Sim さんの会社に送られる。"
            },
            {
              "label": "C",
              "jp": "追加の花瓶の数が減る。",
              "why": "取り消されたのは10月9日の通常の配達。【5】の10月23日の追加の花瓶は、【18】で好評だったと書いているとおり届いている。"
            },
            {
              "label": "D",
              "jp": "11月3日が支払期限になる。",
              "why": "11月3日は文書2のメールの日付。【10】で支払いは30日以内。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "Sim さんは12月4日のために追加の花瓶をいくつ欲しいか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【19】に We would like to order the same number again「同じ数をもう一度注文したい」とある。同じ数とは、【18】の10月23日の催しの追加の花瓶の数。文書1の【5】で、その数量は6である。よって、(D)が正解。 the same number「同じ数」",
          "choices": [
            {
              "label": "A",
              "jp": "1",
              "why": "【3】の、1回の配達あたりの受付の生け花の数。"
            },
            {
              "label": "B",
              "jp": "4",
              "why": "【4】の、1回の配達あたりの小さい花瓶の数。追加の花瓶ではない。"
            },
            {
              "label": "C",
              "jp": "5",
              "why": "【3】の数量で、配達の回数。"
            },
            {
              "label": "D",
              "jp": "6"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nShine Commercial Cleaning\nTeam Leader Meeting Agenda\n\n【1】Thursday, March 12, 8:30 A.M. to 12:00 P.M.\n【2】Training Room B, Head Office\n\n| Time | Session | Presenter |\n| 8:30 A.M. | 【3】Welcome and quarterly results | Martin Sauer, Operations Director |\n| 9:00 A.M. | 【4】New client: Harbor View Medical Center | Priya Shetty, Account Manager |\n| 9:45 A.M. | 【5】Break | |\n| 10:00 A.M. | 【6】Using the new floor scrubbers safely | Leo Spencer, Equipment Supervisor |\n| 10:45 A.M. | 【7】Recording hours in the time-sheet app | Rachel Unger, Human Resources |\n| 11:30 A.M. | 【8】Questions and closing remarks | Martin Sauer |\n\n【9】Team leaders who supervise night crews may leave after the 10:00 A.M. session if necessary. 【10】Lunch will not be provided.\n\n[DOCUMENT 2]\nTo: Team leaders\nFrom: Martin Sauer\nDate: March 10\nSubject: Changes to Thursday's meeting\n\nHello, everyone,\n\n【11】There are two changes to Thursday's agenda. 【12】First, the floor scrubber that Mr. Spencer plans to demonstrate is being shipped directly from the manufacturer and will not reach our office until about 10:30 A.M. that day. 【13】He and Ms. Unger have therefore agreed to switch their sessions.\n\n【14】Second, Harbor View Medical Center has asked us to start on April 6 instead of April 20. 【15】Ms. Shetty will use part of her session to sign up crews for the extra shifts, so please check your team members' availability for early April before you come.\n\nMartin Sauer\n\n[DOCUMENT 3]\nChidi Uzoma (8:12 A.M.)\n【16】Hi Ben. My bus is stuck in traffic, so I won't reach the head office until about 9:50.\n\nBen Schaefer (8:14 A.M.)\n【17】No problem. I'll take notes on the new client for you.\n\nChidi Uzoma (8:15 A.M.)\n【18】Thanks. That's the session I was most worried about missing. 【19】My crew will be covering the night shifts there.\n\nBen Schaefer (8:17 A.M.)\n【20】Are you staying until the end?\n\nChidi Uzoma (8:18 A.M.)\n【21】No, I'll leave after the first session following the break. 【22】I'm working tonight.\n\nBen Schaefer (8:20 A.M.)\n【23】Then you'll miss the scrubber demonstration. 【24】I'll ask Leo to send you his notes.\n\nChidi Uzoma (8:21 A.M.)\nThat would be great, thanks.",
      "bodyJp": "[文書1]\nShine Commercial Cleaning\nチームリーダー会議 議事予定\n\n【1】3月12日(木)午前8時30分から午後12時まで\n【2】本社 研修室B\n\n| 時刻 | 内容 | 発表者 |\n| 午前8時30分 | 【3】開会のあいさつと四半期の業績 | 業務部長 Martin Sauer |\n| 午前9時 | 【4】新しい顧客: Harbor View Medical Center | 顧客担当マネージャー Priya Shetty |\n| 午前9時45分 | 【5】休憩 | |\n| 午前10時 | 【6】新しい床洗浄機の安全な使い方 | 機器管理責任者 Leo Spencer |\n| 午前10時45分 | 【7】勤務時間表アプリでの勤務時間の記録 | 人事部 Rachel Unger |\n| 午前11時30分 | 【8】質疑応答と閉会のあいさつ | Martin Sauer |\n\n【9】夜間の作業班を監督するチームリーダーは、必要であれば午前10時の回のあとで退席してかまいません。【10】昼食は出ません。\n\n[文書2]\n宛先: チームリーダー各位\n差出人: Martin Sauer\n日付: 3月10日\n件名: 木曜日の会議の変更\n\n皆さん\n\n【11】木曜日の議事予定に、変更が2つあります。【12】1つめに、Spencer さんが実演する予定の床洗浄機はメーカーから直接送られてくるため、当日の午前10時30分ごろまで事務所に届きません。【13】そこで、Spencer さんと Unger さんが、発表の順番を入れ替えることに同意してくれました。\n\n【14】2つめに、Harbor View Medical Center から、作業の開始を4月20日ではなく4月6日にしてほしいと依頼がありました。【15】Shetty さんは発表の時間の一部を使って、追加のシフトに入る作業班を募ります。来る前に、4月初めのチームメンバーの都合を確かめておいてください。\n\nMartin Sauer\n\n[文書3]\nChidi Uzoma(午前8時12分)\n【16】Ben、おはよう。バスが渋滞にはまっていて、本社に着くのは9時50分ごろになりそう。\n\nBen Schaefer(午前8時14分)\n【17】大丈夫。新しい顧客の回は、代わりにメモを取っておくよ。\n\nChidi Uzoma(午前8時15分)\n【18】ありがとう。それがいちばん聞き逃したくなかった回なの。【19】そこの夜間シフトは、私の班が受け持つことになっているから。\n\nBen Schaefer(午前8時17分)\n【20】最後までいるの?\n\nChidi Uzoma(午前8時18分)\n【21】ううん、休憩のあとの最初の回が終わったら出る。【22】今夜は仕事なので。\n\nBen Schaefer(午前8時20分)\n【23】じゃあ、床洗浄機の実演は見られないね。【24】Leo にメモを送ってもらうよう頼んでおくよ。\n\nChidi Uzoma(午前8時21分)\n助かる、ありがとう。",
      "gloss": [
        {
          "w": "agenda",
          "m": "議事予定、議題"
        },
        {
          "w": "quarterly",
          "m": "四半期の"
        },
        {
          "w": "floor scrubber",
          "m": "床洗浄機"
        },
        {
          "w": "time sheet",
          "m": "勤務時間表"
        },
        {
          "w": "closing remarks",
          "m": "閉会のあいさつ"
        },
        {
          "w": "supervise",
          "m": "~を監督する"
        },
        {
          "w": "switch",
          "m": "~を入れ替える"
        },
        {
          "w": "availability",
          "m": "都合、空き状況"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "議事予定によると、会議について正しいのはどれか。",
          "correct": "文書1の【9】に Team leaders who supervise night crews may leave after the 10:00 A.M. session if necessary「夜間の作業班を監督するリーダーは、必要なら10時の回のあとで退席してよい」とある。会議は【1】のとおり12時までなので、終わる前に帰る人がいることになる。may leave after the 10:00 A.M. session を may leave before it ends と言い換えている。よって、(C)が正解。 attendee「出席者」",
          "choices": [
            {
              "label": "A",
              "jp": "顧客の建物で開かれる。",
              "why": "【2】で会場は本社(Head Office)の研修室B。Harbor View Medical Center は【4】の発表の題材の顧客である。"
            },
            {
              "label": "B",
              "jp": "出席者全員に昼食が出る。",
              "why": "【10】に Lunch will not be provided「昼食は出ない」とある。"
            },
            {
              "label": "C",
              "jp": "終わる前に退席してよい出席者がいる。"
            },
            {
              "label": "D",
              "jp": "安全についての回から始まる。",
              "why": "【3】のとおり、最初は開会のあいさつと業績の報告。安全の回(床洗浄機)は【6】の10時の回である。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Sauer さんはなぜ2つの回の順番を変えたのか。",
          "correct": "文書2の【12】で、Spencer さんが実演する床洗浄機は午前10時30分ごろまで届かないと伝え、【13】で Spencer さんと Unger さんが発表を入れ替えたと述べている。floor scrubber を A machine と、will not reach our office until about 10:30 を will be delivered late と言い換えている。よって、(A)が正解。 demonstrate「~を実演する」",
          "choices": [
            {
              "label": "A",
              "jp": "機械が遅れて届く。"
            },
            {
              "label": "B",
              "jp": "研修室が使えない。",
              "why": "部屋が変わるという話はない。"
            },
            {
              "label": "C",
              "jp": "発表者が当日いない。",
              "why": "Spencer さんも当日はいて、発表の順番を後ろにずらすだけである。"
            },
            {
              "label": "D",
              "jp": "顧客が開始日を変えた。",
              "why": "【14】の開始日の変更も2つめの変更として書かれているが、それは Shetty さんの回でシフトを募る理由。順番の入れ替えの理由ではない。2つの変更を混ぜると選ぶ。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Unger さんは何時に発表を始めると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【7】で Unger さんの回はもともと10時45分、【6】の Spencer さんの回は10時。文書2の【13】で2人が順番を入れ替えるので、Unger さんは Spencer さんの元の時刻の10時に始めることになる。よって、(C)が正解。 switch「~を入れ替える」",
          "choices": [
            {
              "label": "A",
              "jp": "午前9時",
              "why": "【4】の Shetty さんの回の時刻。"
            },
            {
              "label": "B",
              "jp": "午前9時45分",
              "why": "【5】の休憩の時刻。"
            },
            {
              "label": "C",
              "jp": "午前10時"
            },
            {
              "label": "D",
              "jp": "午前10時45分",
              "why": "【7】の Unger さんの元の時刻。【13】の入れ替えを見落とすと選ぶ。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Uzoma さんはどの回に出ると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書3の【16】で Uzoma さんは9時50分ごろに着き、【21】で「休憩のあとの最初の回が終わったら出る」と言っている。文書1の【5】で休憩は9時45分からなので、休憩のあとの最初の回は10時の回である。その10時の回は、文書2の【13】の入れ替えで、Unger さんの勤務時間表アプリの回(文書1の【7】)になった。【23】で Ben さんが「床洗浄機の実演は見られないね」と言っているのも、実演が入れ替えで10時45分に移ったからである。Recording hours を recording working hours と言い換えている。よって、(A)が正解。 working hours「勤務時間」",
          "choices": [
            {
              "label": "A",
              "jp": "勤務時間の記録についての回"
            },
            {
              "label": "B",
              "jp": "新しい顧客についての発表",
              "why": "【4】の9時の回。【16】のとおり9時50分ごろまで着かないので間に合わない。だから【17】で Ben さんがメモを取ると言っている。"
            },
            {
              "label": "C",
              "jp": "四半期の業績の報告",
              "why": "【3】の8時30分の最初の回。これにも間に合わない。"
            },
            {
              "label": "D",
              "jp": "清掃機器の実演",
              "why": "入れ替えで10時45分の回になったので、10時の回のあとで帰る Uzoma さんは見られない。【23】で Ben さんも you'll miss the scrubber demonstration と言っている。文書1の元の時刻のまま考えると選んでしまう。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Uzoma さんはなぜ新しい顧客についての情報が欲しいのか。",
          "correct": "文書3の【17】の new client を受けて、Uzoma さんは【18】でそれがいちばん聞き逃したくなかった回だと言い、【19】で My crew will be covering the night shifts there「そこの夜間シフトは私の班が受け持つ」と理由を述べている。there は新しい顧客の Harbor View Medical Center のこと。crew を team と、there を its site と言い換えている。よって、(C)が正解。 cover a shift「シフトを受け持つ」 site「現場」",
          "choices": [
            {
              "label": "A",
              "jp": "その顧客について報告をする。",
              "why": "その回の発表者は文書1の【4】の Priya Shetty さんである。"
            },
            {
              "label": "B",
              "jp": "その顧客と契約を結ぶつもりである。",
              "why": "契約の話は出てこない。【14】で作業の開始日が決まっており、すでに顧客になっている。"
            },
            {
              "label": "C",
              "jp": "自分の班がその現場で働く。"
            },
            {
              "label": "D",
              "jp": "その顧客の担当者である。",
              "why": "顧客担当マネージャー(Account Manager)は【4】の Shetty さん。Uzoma さんは現場の班のリーダーである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nEvening Courses for Working Professionals\n\nwww.stantoncollege.edu/continuing-education\nHome | Courses | Fees | Contact Us\n\n【1】Stanton College offers evening courses for working professionals. 【2】All courses meet once a week from 6:30 to 8:30 P.M. for eight weeks.\n\n| Code | Course | Day | First class | Fee |\n| 【3】BUS 110 | Business Writing | Monday | September 14 | $240 |\n| 【4】BUS 140 | Project Management Basics | Tuesday | September 15 | $310 |\n| 【5】CMP 120 | Spreadsheets for Beginners | Wednesday | September 16 | $260 |\n| 【6】CMP 210 | Data Analysis with Spreadsheets | Thursday | September 17 | $340 |\n\n【7】Graduates of Stanton College receive a 15 percent discount on all course fees. 【8】Students may switch to a different course at no charge until the second meeting of their original course. 【9】Any difference in fees will be charged or refunded. 【10】After that point, no changes or refunds are possible.\n\n[DOCUMENT 2]\nTo: ce-office@stantoncollege.edu\nFrom: Meera Saxena <msaxena@wellmail.com>\nDate: September 18\nSubject: Request to change courses\n\nHello,\n\n【11】I registered for CMP 210 and attended the first class last night. 【12】The instructor was excellent, but I quickly realized that the course assumes more experience than I have. 【13】For example, I have never written a formula. 【14】I would like to move to the course for beginners instead, if there is still space.\n\n【15】I completed my bachelor's degree at Stanton in 2016, and the graduate discount was applied when I registered. 【16】Could you tell me how this change will affect my payment? 【17】I would prefer a refund to my card rather than a credit for a future course.\n\nThank you,\n\nMeera Saxena\n\n[DOCUMENT 3]\nStanton College Continuing Education\nPayment Receipt\n\nReceipt no.: CE-7741\n【18】Date: September 2\nStudent: Meera Saxena\nCourse: CMP 210, Data Analysis with Spreadsheets\n\n【19】Course fee: $340.00\n【20】Graduate discount (15%): -$51.00\n【21】Amount paid: $289.00\n【22】Payment method: Credit card\n\n【23】Please keep this receipt. 【24】It is required for all refund requests.",
      "bodyJp": "[文書1]\n働く社会人のための夜間講座\n\nwww.stantoncollege.edu/continuing-education\nホーム | 講座 | 料金 | お問い合わせ\n\n【1】Stanton College では、働く社会人のための夜間講座を開いています。【2】どの講座も週1回、午後6時30分から8時30分まで、8週間行います。\n\n| 番号 | 講座 | 曜日 | 初回 | 料金 |\n| 【3】BUS 110 | ビジネス文書の書き方 | 月曜 | 9月14日 | 240ドル |\n| 【4】BUS 140 | プロジェクト管理の基礎 | 火曜 | 9月15日 | 310ドル |\n| 【5】CMP 120 | 初心者のための表計算 | 水曜 | 9月16日 | 260ドル |\n| 【6】CMP 210 | 表計算によるデータ分析 | 木曜 | 9月17日 | 340ドル |\n\n【7】Stanton College の卒業生は、すべての講座料が15パーセント割引になります。【8】受講生は、もとの講座の2回目の授業までは、無料で別の講座に変更できます。【9】料金に差がある場合は、差額を請求するか返金します。【10】それ以降は、変更も返金もできません。\n\n[文書2]\n宛先: ce-office@stantoncollege.edu\n差出人: Meera Saxena <msaxena@wellmail.com>\n日付: 9月18日\n件名: 講座の変更のお願い\n\nご担当者様\n\n【11】CMP 210 に申し込み、昨夜、初回の授業に出ました。【12】講師はすばらしかったのですが、この講座は私よりも経験がある人を前提にしていると、すぐにわかりました。【13】たとえば、私は数式を書いたことが一度もありません。【14】まだ空きがあれば、代わりに初心者向けの講座に移りたいと思います。\n\n【15】私は2016年に Stanton で学士号を取っており、申し込みのときに卒業生割引が適用されました。【16】この変更で支払いがどう変わるか、教えていただけますか。【17】今後の講座に使えるクレジットではなく、カードへの返金を希望します。\n\nよろしくお願いします。\n\nMeera Saxena\n\n[文書3]\nStanton College 生涯教育部\n支払い領収書\n\n領収書番号: CE-7741\n【18】日付: 9月2日\n受講生: Meera Saxena\n講座: CMP 210、表計算によるデータ分析\n\n【19】講座料: 340.00ドル\n【20】卒業生割引(15%): -51.00ドル\n【21】支払額: 289.00ドル\n【22】支払い方法: クレジットカード\n\n【23】この領収書は保管してください。【24】返金を申し込む際には、必ず必要になります。",
      "gloss": [
        {
          "w": "working professional",
          "m": "働く社会人"
        },
        {
          "w": "continuing education",
          "m": "生涯教育、社会人教育"
        },
        {
          "w": "graduate",
          "m": "卒業生"
        },
        {
          "w": "switch",
          "m": "変更する、切り替える"
        },
        {
          "w": "assume",
          "m": "~を前提とする"
        },
        {
          "w": "formula",
          "m": "(表計算の)数式"
        },
        {
          "w": "bachelor's degree",
          "m": "学士号"
        },
        {
          "w": "credit",
          "m": "(後の支払いに使える)クレジット"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "Web ページのすべての講座について正しいのはどれか。",
          "correct": "文書1の【2】に All courses meet once a week from 6:30 to 8:30 P.M. for eight weeks「どの講座も週1回、8週間」とある。8週間はおよそ2か月。eight weeks を about two months と言い換えている。よって、(B)が正解。 last「続く」",
          "choices": [
            {
              "label": "A",
              "jp": "オンラインで教えられる。",
              "why": "Web ページで案内しているが、授業がオンラインだとはどこにも書かれていない。"
            },
            {
              "label": "B",
              "jp": "約2か月続く。"
            },
            {
              "label": "C",
              "jp": "週末に開かれる。",
              "why": "【3】から【6】の表で、曜日は月曜から木曜。仕事帰りの夜間(evening)の講座である。"
            },
            {
              "label": "D",
              "jp": "料金がすべて同じである。",
              "why": "【3】から【6】の表で、料金は240ドルから340ドルまで違う。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Saxena さんはなぜ講座を変更することができるのか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【8】で、もとの講座の2回目の授業までは無料で変更できる。文書2の【11】で、Saxena さんは CMP 210 の初回の授業に出ただけで(初回は文書1の【6】の9月17日、メールは翌日の9月18日)、2回目はまだ来ていない。attended the first class を has attended only one class と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "まだ1回しか授業に出ていない。"
            },
            {
              "label": "B",
              "jp": "9月14日より前に申し込んだ。",
              "why": "文書3の【18】で支払いは9月2日だが、変更できるかどうかは申し込みの日ではなく、【8】のとおり何回目の授業かで決まる。"
            },
            {
              "label": "C",
              "jp": "講師が変更を認めた。",
              "why": "【12】で講師をほめているが、講師が変更を認めたとは書いていない。"
            },
            {
              "label": "D",
              "jp": "大学の卒業生である。",
              "why": "【7】【15】のとおり、卒業生だと割引がある。しかし割引の条件であって、講座を変更できる条件とは関係ない。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Saxena さんは誰だと考えられるか。",
          "correct": "文書2の【15】に I completed my bachelor's degree at Stanton in 2016「2016年に Stanton で学士号を取った」とある。以前この大学で学んだ卒業生である。文書3の【20】の Graduate discount もそれを裏づけている。completed my bachelor's degree at Stanton を A former student of the college と言い換えている。よって、(A)が正解。 former「以前の」",
          "choices": [
            {
              "label": "A",
              "jp": "大学のかつての学生"
            },
            {
              "label": "B",
              "jp": "大学の講師",
              "why": "講師は【12】で Saxena さんがほめている相手。Saxena さんは講座を受ける側である。"
            },
            {
              "label": "C",
              "jp": "事務局の職員",
              "why": "Saxena さんは事務局(ce-office)にメールを送っている側である。"
            },
            {
              "label": "D",
              "jp": "データ分析の専門家",
              "why": "【12】【13】で、経験が足りず、数式を書いたこともないと言っている。逆である。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Saxena さんはいくら返金されると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書2の【14】で Saxena さんは初心者向けの講座、つまり文書1の【5】の CMP 120(260ドル)に移りたい。【15】で卒業生割引が使えるので、【7】の15パーセント引きで 260×0.85=221ドル。文書3の【21】で実際に払ったのは289ドル。【9】で差額は返金されるので、289-221=68ドル。よって、(B)が正解。 difference「差額」",
          "choices": [
            {
              "label": "A",
              "jp": "29ドル",
              "why": "289から割引前の260を引いた額。新しい講座にも卒業生割引がかかることを忘れている。"
            },
            {
              "label": "B",
              "jp": "68ドル"
            },
            {
              "label": "C",
              "jp": "80ドル",
              "why": "割引前の料金どうしの差(340-260)。実際に払った額と割引を計算に入れていない。"
            },
            {
              "label": "D",
              "jp": "289ドル",
              "why": "支払った全額。講座をやめるのではなく変更なので、全額は戻らない。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "領収書には何が示されているか。",
          "correct": "文書3の【23】に Please keep this receipt、【24】に It is required for all refund requests「返金を申し込むときには必ず必要」とある。is required for refund requests を must be shown to get a refund と言い換えている。よって、(B)が正解。 require「~を必要とする」",
          "choices": [
            {
              "label": "A",
              "jp": "割引が適用されなかった。",
              "why": "【20】で Graduate discount (15%) として51ドルが引かれている。"
            },
            {
              "label": "B",
              "jp": "返金を受けるには見せなければならない。"
            },
            {
              "label": "C",
              "jp": "Saxena さんは現金で払った。",
              "why": "【22】に Payment method: Credit card とある。"
            },
            {
              "label": "D",
              "jp": "講座料は289ドルだった。",
              "why": "【19】で講座料は340ドル。289ドルは【21】の、割引後の支払額である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nSunward Travel Autumn Rail Tours\n\n【1】Sunward Travel is pleased to offer three guided rail tours this autumn. 【2】Each tour includes train tickets, hotel rooms, daily breakfast, and the services of an experienced guide.\n\n| Tour | Dates | Price per person (shared room) |\n| 【3】Coastal Towns of Maine | September 24-27 | $890 |\n| 【4】Autumn Colors of Vermont | October 8-11 | $940 |\n| 【5】Historic Quebec City | October 22-26 | $1,150 |\n\n【6】Travelers who would like a private room should add $180 to the price. 【7】Customers who book at least 60 days before departure receive $50 off the price per person. 【8】A deposit of $200 per person is required at the time of booking, and the remaining balance is due 30 days before departure. 【9】A valid passport is needed for the Quebec City tour.\n\n【10】To reserve a place, visit our office at 75 Center Street or go to www.sunwardtravel.com/rail.\n\n[DOCUMENT 2]\nSunward Travel\nTour Registration Form\n\nPlease print clearly. The bottom section is for office use only.\n\n【11】Name: Helen Sutherland\nPhone: 802-555-0164\n【12】Tour: Autumn Colors of Vermont\n【13】Number of travelers: 2\n【14】Room type: [X] Shared [ ] Private\n【15】Special requests: My sister walks with a cane, so we would like seats near the dining car and a ground-floor room if possible.\n【16】Date: July 30\nSignature: Helen Sutherland\n\nOFFICE USE ONLY\n【17】Deposit received: $400\n【18】Early booking discount applied: [ ] Yes [X] No\nBooked by: S. Ullah\n\n[DOCUMENT 3]\nTo: Helen Sutherland <hsutherland@greenmtmail.com>\nFrom: Samir Ullah <sullah@sunwardtravel.com>\nDate: August 3\nSubject: Your rail tour booking\nAttachment: Updated statement\n\nDear Ms. Sutherland,\n\n【19】Thank you for booking with Sunward Travel. 【20】When I reviewed your registration form this morning, I noticed that I had made an error when you visited our office. 【21】Your booking qualifies for our early booking discount, but I did not apply it. 【22】Your balance has now been corrected, and an updated statement is attached.\n\n【23】I have also contacted the rail company about your sister's needs. 【24】Seats have been reserved for you both in the car next to the dining car. 【25】Unfortunately, the hotel in Burlington has no ground-floor rooms available. 【26】However, there is an elevator near its front desk, and the staff will gladly help with your luggage.\n\nPlease let me know if you have any questions.\n\nSincerely,\n\nSamir Ullah\nTravel Consultant",
      "bodyJp": "[文書1]\nSunward Travel 秋の鉄道ツアー\n\n【1】Sunward Travel では、この秋、ガイド付きの鉄道ツアーを3つご用意しました。【2】どのツアーにも、列車の切符、ホテルの部屋、毎日の朝食、経験豊富なガイドの案内が含まれています。\n\n| ツアー | 日程 | 1人あたりの料金(相部屋) |\n| 【3】Coastal Towns of Maine(メイン州の海辺の町) | 9月24日-27日 | 890ドル |\n| 【4】Autumn Colors of Vermont(バーモント州の紅葉) | 10月8日-11日 | 940ドル |\n| 【5】Historic Quebec City(歴史あるケベック・シティー) | 10月22日-26日 | 1,150ドル |\n\n【6】個室をご希望の方は、料金に180ドルを足してください。【7】出発の60日以上前にご予約のお客様は、1人あたりの料金から50ドルを割り引きます。【8】ご予約の際に1人200ドルの手付金が必要で、残りの代金は出発の30日前までにお支払いいただきます。【9】ケベック・シティーのツアーには、有効なパスポートが必要です。\n\n【10】お申し込みは、75 Center Street の当社事務所にお越しいただくか、www.sunwardtravel.com/rail からどうぞ。\n\n[文書2]\nSunward Travel\nツアー申込書\n\nはっきりと活字体でご記入ください。下の欄は事務処理用です。\n\n【11】お名前: Helen Sutherland\n電話: 802-555-0164\n【12】ツアー: Autumn Colors of Vermont\n【13】旅行者の人数: 2\n【14】部屋の種類: [X] 相部屋 [ ] 個室\n【15】特別なご要望: 私の姉妹が杖をついて歩くので、できれば食堂車に近い席と、1階の部屋をお願いします。\n【16】日付: 7月30日\n署名: Helen Sutherland\n\n事務処理用\n【17】受け取った手付金: 400ドル\n【18】早期予約割引の適用: [ ] はい [X] いいえ\n予約担当: S. Ullah\n\n[文書3]\n宛先: Helen Sutherland <hsutherland@greenmtmail.com>\n差出人: Samir Ullah <sullah@sunwardtravel.com>\n日付: 8月3日\n件名: 鉄道ツアーのご予約\n添付: 更新した明細書\n\nSutherland 様\n\n【19】Sunward Travel にご予約いただき、ありがとうございます。【20】今朝、お申込書を見直したところ、お客様が当社の事務所にいらしたときに、私が誤りをしていたことに気づきました。【21】お客様のご予約は早期予約割引の対象になるのですが、私が割引を適用していませんでした。【22】残りの代金はすでに訂正し、更新した明細書を添付しております。\n\n【23】ご姉妹のご事情についても、鉄道会社に連絡しました。【24】お二人の席を、食堂車の隣の車両に確保しました。【25】あいにく、Burlington のホテルには1階の空き部屋がありません。【26】ただし、フロントの近くにエレベーターがあり、スタッフが喜んでお荷物運びをお手伝いします。\n\nご質問があればお知らせください。\n\n敬具\n\nSamir Ullah\n旅行コンサルタント",
      "gloss": [
        {
          "w": "guided",
          "m": "ガイド付きの"
        },
        {
          "w": "shared room",
          "m": "相部屋"
        },
        {
          "w": "private room",
          "m": "個室"
        },
        {
          "w": "departure",
          "m": "出発"
        },
        {
          "w": "deposit",
          "m": "手付金"
        },
        {
          "w": "remaining balance",
          "m": "残りの代金"
        },
        {
          "w": "cane",
          "m": "杖"
        },
        {
          "w": "qualify for ~",
          "m": "~の対象になる、~の資格がある"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "告知によると、すべてのツアーの料金に含まれているものは何か。",
          "correct": "文書1の【2】に Each tour includes train tickets, hotel rooms, daily breakfast, and the services of an experienced guide「どのツアーにも、列車の切符、ホテルの部屋、毎日の朝食、ガイドの案内が含まれる」とある。daily breakfast を Morning meals と言い換えている。よって、(D)が正解。 include「~を含む」",
          "choices": [
            {
              "label": "A",
              "jp": "パスポートの手数料",
              "why": "【9】でパスポートが必要なのはケベック・シティーのツアーだけで、その費用が料金に含まれるとも書いていない。"
            },
            {
              "label": "B",
              "jp": "個室",
              "why": "【6】で個室は180ドルの追加。表の料金は相部屋(shared room)のものである。"
            },
            {
              "label": "C",
              "jp": "列車での夕食",
              "why": "含まれている食事は【2】の朝食だけ。dining car は文書2・3に出てくるが、夕食が含まれるとは書いていない。"
            },
            {
              "label": "D",
              "jp": "朝の食事"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Sutherland さんはいつまでに残りの代金を払わなければならないか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【12】で、Sutherland さんのツアーは Autumn Colors of Vermont。文書1の【4】で、その日程は10月8日から。【8】で、残りの代金は出発の30日前までに払う。10月8日の30日前は9月8日(10月の8日分と9月の22日分で30日)。よって、(C)が正解。 remaining balance「残りの代金」 due「支払期限が来て」",
          "choices": [
            {
              "label": "A",
              "jp": "7月30日",
              "why": "【16】の申込日。手付金はこの日に払っている。"
            },
            {
              "label": "B",
              "jp": "8月9日",
              "why": "10月8日の60日前。【7】の早期予約割引の基準と取り違えている。"
            },
            {
              "label": "C",
              "jp": "9月8日"
            },
            {
              "label": "D",
              "jp": "10月8日",
              "why": "出発の日。【8】で残りの代金は30日前までに払う。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "申込書には何が示されているか。",
          "correct": "文書2の【13】で旅行者は2人、【15】に My sister walks with a cane「私の姉妹が杖をついて歩く」とあり、もう1人は Sutherland さんの姉妹である。sister を a relative「親族」と言い換えている。よって、(C)が正解。 relative「親族」",
          "choices": [
            {
              "label": "A",
              "jp": "Sutherland さんはメイン州のツアーを予約した。",
              "why": "【12】で選んだのは Autumn Colors of Vermont。Coastal Towns of Maine は文書1の【3】の別のツアーである。"
            },
            {
              "label": "B",
              "jp": "Sutherland さんは個室を希望した。",
              "why": "【14】で Shared(相部屋)に印が付いている。"
            },
            {
              "label": "C",
              "jp": "Sutherland さんは親族と旅行する。"
            },
            {
              "label": "D",
              "jp": "Sutherland さんは全額を払った。",
              "why": "【17】で受け取ったのは手付金の400ドル(1人200ドル×2人)。残りは後で払う。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "Sutherland さんの予約の早期予約割引はいくらか。",
          "correct": "3つの文書を組み合わせる問題。文書1の【7】で、出発の60日以上前の予約は1人あたり50ドル引き。文書2の【16】で申し込みは7月30日、出発は文書1の【4】の10月8日なので、60日以上前である。【13】で旅行者は2人なので、50×2=100ドル。文書3の【21】で、この割引の対象だったと確認している。よって、(B)が正解。 qualify for ~「~の対象になる」",
          "choices": [
            {
              "label": "A",
              "jp": "50ドル",
              "why": "【7】の1人あたりの額。【13】の2人分を掛けていない。"
            },
            {
              "label": "B",
              "jp": "100ドル"
            },
            {
              "label": "C",
              "jp": "180ドル",
              "why": "【6】の個室の追加料金。"
            },
            {
              "label": "D",
              "jp": "200ドル",
              "why": "【8】の1人あたりの手付金の額。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Ullah さんは Burlington のホテルについて何と言っているか。",
          "correct": "文書3の【26】に there is an elevator near its front desk「フロントの近くにエレベーターがある」とある。its は【25】の the hotel in Burlington を指す。よって、(B)が正解。 elevator「エレベーター」",
          "choices": [
            {
              "label": "A",
              "jp": "1階に部屋がある。",
              "why": "【25】に no ground-floor rooms available「1階の空き部屋はない」とある。文書2の【15】の希望は通らなかった。"
            },
            {
              "label": "B",
              "jp": "エレベーターがある。"
            },
            {
              "label": "C",
              "jp": "駅に近い。",
              "why": "駅からの距離は書かれていない。"
            },
            {
              "label": "D",
              "jp": "食堂車の近くの席を確保している。",
              "why": "【24】で席を確保したのは鉄道会社の列車の話。ホテルではない。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_21;
