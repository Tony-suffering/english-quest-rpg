/**
 * TOEIC(R) L&R 形式 模試 20 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 20
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_20: ToeicExplain = {
  "id": "toeic-test-20",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "check ~",
          "m": "~を確認する"
        },
        {
          "w": "status",
          "m": "状況、状態"
        },
        {
          "w": "order",
          "m": "注文、注文品"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "お客様は、ご自分の注文の状況を当社のウェブサイトで確認できます。",
          "correct": "選択肢は代名詞 they のさまざまな形。空所の前は前置詞 of、後ろは名詞 orders。名詞の前に置いて「誰の注文か」を表すのは所有格なので、their を入れる。their は文の主語 Customers を受け、「お客様自身の注文の状況」となって意味も通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らを(目的格)",
              "why": "前置詞 of の直後なので目的格を選びたくなるが、後ろに名詞 orders が続くので、名詞を修飾できる所有格でなければならない。"
            },
            {
              "label": "B",
              "jp": "彼らの(所有格)"
            },
            {
              "label": "C",
              "jp": "彼らは(主格)",
              "why": "主格は主語の位置に置く形。前置詞の後ろにも名詞の前にも置けない。"
            },
            {
              "label": "D",
              "jp": "彼らのもの(所有代名詞)",
              "why": "theirs は「彼らのもの」とそれだけで名詞の働きをするので、後ろに orders を続けられない。"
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
          "w": "press",
          "m": "印刷機",
          "star": "★「報道」の意味もあるが、印刷会社の話では機械"
        },
        {
          "w": "handle ~",
          "m": "~を処理する、扱う"
        },
        {
          "w": "large order",
          "m": "大口の注文"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "Royal Printing の新しい印刷機は、大口の注文を効率よく処理します。",
          "correct": "選択肢は efficient の派生語。主語 The new press、動詞 handles、目的語 large orders で、文の要素は空所の前でそろっている。空所には動詞 handles を修飾する語が入るので、副詞の efficiently「効率よく」を選ぶ。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "効率よく(副詞)"
            },
            {
              "label": "B",
              "jp": "効率的な(形容詞)",
              "why": "形容詞は名詞を修飾するか補語になる語。文末に置いても修飾する名詞が無い。large orders を後ろから修飾する形も作れない。"
            },
            {
              "label": "C",
              "jp": "効率化(名詞の複数形)",
              "why": "名詞。目的語 large orders の後ろに名詞をもう1つ並べても文が成り立たない。"
            },
            {
              "label": "D",
              "jp": "効率(名詞)",
              "why": "C と同じく名詞。「効率」という意味に引かれても、置ける位置が無い。"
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
          "w": "landscaping",
          "m": "造園、庭の手入れ"
        },
        {
          "w": "crew",
          "m": "作業班、チーム"
        },
        {
          "w": "before lunch",
          "m": "昼食前に"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "造園の作業班が今朝早く到着したので、作業は昼食前に終わりました。",
          "correct": "選択肢は全て副詞で、どれも arrived の後ろに置ける。形では決まらないので、後半とのつながりを見る。so「だから」の後ろに「作業は昼食前に終わった」とあるので、空所には早く終わった理由になる語が入る。early「早く」を入れると「今朝早く着いたので、昼前に終わった」と意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "早く"
            },
            {
              "label": "B",
              "jp": "無事に",
              "why": "「無事に到着した」は自然な言い方だが、無事に着いたことは作業が早く終わった理由にならない。"
            },
            {
              "label": "C",
              "jp": "遅く",
              "why": "early の反対語。遅く着いたのなら、昼食前に終わったことと逆のつながりになり、so ではなく but が要る。"
            },
            {
              "label": "D",
              "jp": "1人で",
              "why": "crew は作業班で複数の人の集まりなので「1人で」と合わない。早く終わった理由にもならない。"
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
          "w": "apparel",
          "m": "衣料品"
        },
        {
          "w": "downtown",
          "m": "中心街の"
        },
        {
          "w": "fitting room",
          "m": "試着室"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "Ruby Apparel は、試着室の改装の間、中心街の店舗を閉めます。",
          "correct": "選択肢は全て前置詞。空所の後ろは the renovation「改装」という出来事を表す名詞。店を閉めるのは改装が行われている期間なので、期間を表す during「~の間」を入れると「改装の間、店を閉める」と意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の下に",
              "why": "場所を表す前置詞。fitting rooms という場所を表す語に引かれるが、「改装の下に閉める」では意味を成さない。"
            },
            {
              "label": "B",
              "jp": "(3つ以上)の間で",
              "why": "日本語の「~の間」に引っかかる語。among は複数の人や物に囲まれていることを表し、期間には使わない。"
            },
            {
              "label": "C",
              "jp": "~の間(期間)"
            },
            {
              "label": "D",
              "jp": "~を除いて",
              "why": "「改装を除いて閉める」となり、何を閉めて何を除くのかが成り立たない。"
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
          "w": "in the back of ~",
          "m": "~の後部に、荷台に"
        },
        {
          "w": "require ~",
          "m": "~を必要とする"
        },
        {
          "w": "careful handling",
          "m": "慎重な取り扱い"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "トラックの荷台の箱は、慎重に取り扱う必要があります。",
          "correct": "選択肢は動詞 require の変化形。この文には述語動詞が無いので、空所に述語動詞が入る。主語は The boxes で、in the back of the truck は主語を後ろから説明する修飾語。主語が複数なので、3人称単数の -s が付かない require を選ぶ。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "必要とする(3人称単数現在形)",
              "why": "空所の直前の the truck が単数なので選びたくなるが、主語は The boxes。前置詞句の中の名詞は主語にならない。"
            },
            {
              "label": "B",
              "jp": "必要とすること(to 不定詞)",
              "why": "to 不定詞は述語動詞になれず、文に動詞がなくなる。"
            },
            {
              "label": "C",
              "jp": "必要としている(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。are requiring なら形は作れるが、be 動詞が無い。"
            },
            {
              "label": "D",
              "jp": "必要とする(現在形)"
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
          "w": "shipment",
          "m": "発送品、積み荷"
        },
        {
          "w": "arrive two days late",
          "m": "2日遅れて届く"
        },
        {
          "w": "be happy with ~",
          "m": "~に満足している"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "発送品は2日遅れて届いたが、顧客はそのサービスに満足していた。",
          "correct": "選択肢は全て接続詞で、どれも節をつなげる。形では決まらないので、前後の意味の関係を見る。前半は「発送品が2日遅れて届いた」という悪い出来事、後半は「顧客はサービスに満足していた」という良い結果で、内容が逆向きになっている。逆接の Although「~だけれども」を入れると意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども"
            },
            {
              "label": "B",
              "jp": "~なので",
              "why": "遅れたことが満足の理由になってしまい、前後の内容と合わない。"
            },
            {
              "label": "C",
              "jp": "いったん~すると",
              "why": "「届くとすぐに満足した」と読めそうに見えるが、2日遅れたという部分を生かす語ではなく、前後の対立が表せない。"
            },
            {
              "label": "D",
              "jp": "~でない限り",
              "why": "条件を表す語。すでに起きた出来事(過去形)について「遅れて届かない限り満足した」では意味を成さない。"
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
          "w": "management",
          "m": "経営陣"
        },
        {
          "w": "make the decision to do",
          "m": "~することを決める"
        },
        {
          "w": "busy season",
          "m": "繁忙期"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "経営陣は、繁忙期の間は土曜日も事務所を開けることを決めた。",
          "correct": "選択肢は decide の派生語。空所の前は動詞 made と冠詞 the。冠詞の後ろには名詞が来るので、decision「決定」を入れる。make the decision to do で「~することを決定する」という決まった言い方になる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "決然と(副詞)",
              "why": "副詞は冠詞 the の後ろに単独で置けない。"
            },
            {
              "label": "B",
              "jp": "決める(動詞)",
              "why": "後ろの to open から decide to do を思い出した人を誘う形。しかし the の後ろに動詞は置けない。"
            },
            {
              "label": "C",
              "jp": "決定的な(形容詞)",
              "why": "the の後ろに形容詞は置けるが、その後ろに修飾する名詞が無い。"
            },
            {
              "label": "D",
              "jp": "決定(名詞)"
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
          "w": "freight",
          "m": "貨物、運送"
        },
        {
          "w": "offer ~",
          "m": "~を提供する"
        },
        {
          "w": "their own",
          "m": "自分自身のもの"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "Queen City Freight は無料の箱を提供しているので、お客様はご自分で箱を買う必要がありません。",
          "correct": "選択肢は全て形容詞で、どれも boxes の前に置ける。形では決まらないので、後半とのつながりを見る。so「だから」の後ろに「客は自分の箱を買う必要がない」とあるので、空所には買わなくてよい理由になる語が入る。free「無料の」を入れると「無料の箱を提供しているので、買う必要がない」と意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "頑丈な",
              "why": "運送会社の箱らしい語だが、頑丈でも代金がかかるなら、客が買わなくてよい理由にならない。"
            },
            {
              "label": "B",
              "jp": "大きい",
              "why": "大きさは箱を買う必要がない理由にならない。"
            },
            {
              "label": "C",
              "jp": "無料の"
            },
            {
              "label": "D",
              "jp": "プラスチック製の",
              "why": "素材の話で、支払いの話につながらない。"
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
          "w": "final design",
          "m": "最終デザイン"
        },
        {
          "w": "client",
          "m": "顧客、依頼主"
        },
        {
          "w": "by ~",
          "m": "~までに(期限)"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "最終デザインを金曜日の午後までに顧客に送ってください。",
          "correct": "選択肢は時を表す前置詞などが並ぶ。動詞 send「送る」は1回で終わる動作なので、後ろの Friday afternoon は締め切りを表すと考える。期限を表す by「~までに」を入れると「金曜日の午後までに送ってください」と意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~以来",
              "why": "過去のある時点から今まで続くことを表し、現在完了形と使う語。依頼の文で未来の締め切りには使えない。"
            },
            {
              "label": "B",
              "jp": "~まで(ずっと)",
              "why": "日本語の「まで」で選びたくなる語。until はその時まで動作が続くことを表すので、1回で済む send とは合わない。"
            },
            {
              "label": "C",
              "jp": "~までに(期限)"
            },
            {
              "label": "D",
              "jp": "~に沿って",
              "why": "道などに沿って進むことを表す語で、曜日や時刻の前に置かない。"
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
          "w": "install ~",
          "m": "~をインストールする、設置する"
        },
        {
          "w": "by oneself",
          "m": "1人で、自力で"
        },
        {
          "w": "IT team",
          "m": "IT 部門"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "Rourke さんは、IT 部門の助けを借りずに、自分で新しいソフトウェアをインストールした。",
          "correct": "選択肢は代名詞 he のさまざまな形。空所の前は前置詞 by。by oneself で「1人で、自力で」という決まった言い方になり、後ろの without help from the IT team「IT 部門の助けなしに」とも内容が合う。主語は Mr. Rourke なので himself を選ぶ。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼自身"
            },
            {
              "label": "B",
              "jp": "彼を(目的格)",
              "why": "前置詞の後ろなので目的格を選びたくなるが、by him では「彼によって」となり、主語と同じ人を指す「自力で」の意味にならない。"
            },
            {
              "label": "C",
              "jp": "彼の(所有格)",
              "why": "所有格は後ろに名詞が要るが、空所の後ろはコンマで名詞が無い。"
            },
            {
              "label": "D",
              "jp": "彼は(主格)",
              "why": "主格は前置詞の後ろに置けない。"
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
          "w": "shipping cost",
          "m": "送料"
        },
        {
          "w": "approximate",
          "m": "おおよその、概算の"
        },
        {
          "w": "slightly",
          "m": "わずかに"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "ウェブサイト上の送料は概算なので、最終的な価格はわずかに異なる場合があります。",
          "correct": "選択肢は全て形容詞で、どれも are の後ろの補語になれる。後半は so「だから」に続いて「最終的な価格はわずかに異なるかもしれない」とあるので、空所にはサイト上の金額が正確ではない理由になる語が入る。approximate「おおよその」を入れると「送料は概算なので、最終価格が少し違うことがある」と意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "手ごろな",
              "why": "送料と一緒によく使う語だが、安いことは最終価格が変わる理由にならない。"
            },
            {
              "label": "B",
              "jp": "正確な",
              "why": "正解と反対の意味。正確なら最終価格が違うことはなく、後半と矛盾する。"
            },
            {
              "label": "C",
              "jp": "標準の",
              "why": "standard shipping「通常配送」という言い方から選びたくなるが、標準であることは価格が変わる理由にならない。"
            },
            {
              "label": "D",
              "jp": "おおよその"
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
          "w": "development team",
          "m": "開発チーム"
        },
        {
          "w": "noticeably",
          "m": "目に見えて、著しく"
        },
        {
          "w": "mobile app",
          "m": "スマートフォン向けアプリ"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "開発チームは、会社のスマートフォン向けアプリの速度を目に見えて向上させた。",
          "correct": "選択肢は notice の派生語。空所は現在完了形 has improved の has と過去分詞 improved の間にある。この位置で動詞を修飾するのは副詞なので、noticeably「目に見えて」を入れる。「速度を目に見えて向上させた」と意味も通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "気づく(動詞)、通知(名詞)",
              "why": "動詞の原形も名詞も、has と improved の間には置けない。"
            },
            {
              "label": "B",
              "jp": "目に見えて(副詞)"
            },
            {
              "label": "C",
              "jp": "目立つ(形容詞)",
              "why": "形容詞は動詞を修飾できない。has noticeable では has の目的語のように見えてしまい、improved が浮く。"
            },
            {
              "label": "D",
              "jp": "気づいている(-ing 形)",
              "why": "has noticing という形は無い。現在完了形の間に -ing 形は入らない。"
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
          "w": "despite ~",
          "m": "~にもかかわらず"
        },
        {
          "w": "produce ~",
          "m": "~を生み出す、出力する"
        },
        {
          "w": "per minute",
          "m": "1分あたり"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "小型であるにもかかわらず、その新しいプリンターは1分あたり数百枚を印刷できる。",
          "correct": "選択肢は全て前置詞で、どれも名詞句 its small size の前に置ける。前半は「小さいサイズ」、後半は「1分に数百枚印刷できる」。小さい機械なら性能は低そうなのに実際は高い、という逆向きの関係なので、Despite「~にもかかわらず」を入れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を除いて",
              "why": "「小さいサイズを除いて」では、何から何を除くのかが成り立たない。"
            },
            {
              "label": "B",
              "jp": "~なしで",
              "why": "its small size はプリンターが持っている性質なので、「小さいサイズなしで」は意味を成さない。"
            },
            {
              "label": "C",
              "jp": "~のそばに",
              "why": "Besides「~に加えて」と形が似ているので誘われるが、Beside は場所を表す語で文に合わない。"
            },
            {
              "label": "D",
              "jp": "~にもかかわらず"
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
          "w": "notify 人 of ~",
          "m": "人に~を知らせる"
        },
        {
          "w": "warehouse",
          "m": "倉庫"
        },
        {
          "w": "damaged item",
          "m": "破損品"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "破損品があれば、できるだけ早く倉庫の責任者に知らせてください。",
          "correct": "選択肢は全て「知らせる、伝える」という意味の動詞。決め手は形で、空所の後ろは「人(the warehouse manager)+ of + 事柄(any damaged items)」になっている。この形をとれるのは notify だけで、notify 人 of ~ で「人に~を知らせる」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "知らせる"
            },
            {
              "label": "B",
              "jp": "発表する",
              "why": "announce は知らせる内容を目的語にとる語で、人を直接目的語にとれない。"
            },
            {
              "label": "C",
              "jp": "言及する",
              "why": "mention も話題を目的語にとる語。mention 人 of ~ という形は無い。"
            },
            {
              "label": "D",
              "jp": "報告する",
              "why": "意味だけなら一番近く、最も引っかかりやすい。しかし report は報告する事柄を目的語にとり、人には report ~ to 人 と to を使う。"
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
          "w": "garden design",
          "m": "庭の設計図"
        },
        {
          "w": "approve ~",
          "m": "~を承認する"
        },
        {
          "w": "last week's meeting",
          "m": "先週の会議"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "新しい庭の設計図は、先週の会議で顧客に承認された。",
          "correct": "選択肢は動詞 approve の変化形。空所の前に be 動詞 were、後ろに by the client「顧客によって」がある。主語の設計図は承認「される」側なので、were + 過去分詞の受動態にする。approved を入れると「設計図は顧客に承認された」と意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "承認された(過去分詞)"
            },
            {
              "label": "B",
              "jp": "承認する(原形)",
              "why": "be 動詞 were の後ろに動詞の原形は置けない。"
            },
            {
              "label": "C",
              "jp": "承認している(-ing 形)",
              "why": "were approving は進行形として形は成り立つが、設計図が何かを承認することになり、後ろの by the client ともつながらない。"
            },
            {
              "label": "D",
              "jp": "承認する(3人称単数現在形)",
              "why": "were の後ろに述語動詞をもう1つ置くことはできない。"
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
          "w": "brochure",
          "m": "パンフレット"
        },
        {
          "w": "heavier paper",
          "m": "厚手の紙"
        },
        {
          "w": "ask for ~",
          "m": "~を求める"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "顧客が別の選択肢を求めない限り、パンフレットは厚手の紙に印刷してください。",
          "correct": "選択肢は全て接続詞で、どれも節をつなげる。前半は「厚手の紙に印刷して」という指示、後半は「顧客が別の選択肢を求める」。客が別のものを求めたら厚手の紙ではなくなる、という例外の関係なので、unless「~しない限り」を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども",
              "why": "「客が別のものを求めているが、厚手の紙に印刷して」と、客の求めを無視する指示になってしまう。"
            },
            {
              "label": "B",
              "jp": "~なので",
              "why": "客が別の選択肢を求めることは、厚手の紙に印刷する理由にならない。"
            },
            {
              "label": "C",
              "jp": "~しない限り"
            },
            {
              "label": "D",
              "jp": "だから",
              "why": "「厚手の紙に印刷して、だから客は別のものを求める」では、因果関係が逆さまになる。"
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
          "w": "intern",
          "m": "実習生、インターン"
        },
        {
          "w": "either A or B",
          "m": "A か B のどちらか"
        },
        {
          "w": "training session",
          "m": "研修の回"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "新しい実習生は、午前か午後のどちらかの研修に参加できる。",
          "correct": "空所の後ろに the morning or the afternoon と or があるのが手がかり。or と組んで「A か B のどちらか」を表すのは either なので、either A or B の形にする。「午前か午後のどちらかの研修に参加できる」と意味も通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "両方",
              "why": "both は both A and B と and と組む語。後ろが or なので形が合わない。"
            },
            {
              "label": "B",
              "jp": "どちらか"
            },
            {
              "label": "C",
              "jp": "どちらも~ない",
              "why": "neither は neither A nor B と nor と組む語。後ろが or なので使えない。"
            },
            {
              "label": "D",
              "jp": "~かどうか",
              "why": "whether A or B という形はあるが、「~かどうか」という節や「AであろうとBであろうと」を作る語。attend の後ろで「どちらかの研修」を表せない。"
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
          "w": "checkout page",
          "m": "(通販サイトの)購入手続きの画面"
        },
        {
          "w": "be compatible with ~",
          "m": "~に対応している、~と互換性がある"
        },
        {
          "w": "fully",
          "m": "完全に"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "更新された購入手続きの画面は、ほとんどのスマートフォン、タブレット、古いコンピューターに完全に対応している。",
          "correct": "選択肢は compatible の派生語。空所は be 動詞 is の後ろで、副詞 fully に修飾されている。be 動詞の後ろで主語の状態を表し、副詞に修飾されるのは形容詞なので、compatible を入れる。be compatible with ~ で「~に対応している」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "互換性(名詞)",
              "why": "名詞は副詞 fully に修飾されない。「画面=互換性」という関係にもならない。"
            },
            {
              "label": "B",
              "jp": "互換性のある(形容詞)"
            },
            {
              "label": "C",
              "jp": "互換性があるように(副詞)",
              "why": "副詞は be 動詞の補語になれない。fully と副詞を2つ並べても修飾する相手が無い。"
            },
            {
              "label": "D",
              "jp": "互換性(名詞の複数形)",
              "why": "A と同じく名詞で、fully に修飾されない。"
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
          "w": "send ~ back to ...",
          "m": "~を…に戻す"
        },
        {
          "w": "because of ~",
          "m": "~のせいで、~が原因で"
        },
        {
          "w": "brake",
          "m": "ブレーキ"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "そのトラックは、ブレーキの不具合のため倉庫に戻された。",
          "correct": "選択肢は全て2語以上の前置詞のはたらきをする句で、どれも名詞 a problem の前に置ける。前半は「トラックが倉庫に戻された」、後半は「ブレーキの不具合」。不具合は戻された理由なので、原因を表す because of を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の代わりに",
              "why": "「ブレーキの不具合の代わりに戻された」では意味を成さない。"
            },
            {
              "label": "B",
              "jp": "~のせいで"
            },
            {
              "label": "C",
              "jp": "~と同様に、~に加えて",
              "why": "前半と並べて追加する句で、戻された理由を表せない。"
            },
            {
              "label": "D",
              "jp": "~にもかかわらず",
              "why": "不具合があるのに戻された、と逆の関係になる。不具合は戻す理由そのものなので合わない。"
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
          "w": "arrive damaged",
          "m": "破損した状態で届く"
        },
        {
          "w": "request ~",
          "m": "~を求める"
        },
        {
          "w": "at no cost",
          "m": "無料で"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "注文品が破損した状態で届いたお客様は、無料で交換を求めることができます。",
          "correct": "選択肢は関係代名詞。空所の前に先行詞 Customers、後ろに orders arrive damaged と、主語と動詞のそろった節が続く。「客の注文品が破損して届く」と、先行詞と後ろの名詞 orders が「~の」の関係でつながるので、所有格の whose を入れる。主節の動詞は may request。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(物を受ける関係代名詞)",
              "why": "先行詞が人の Customers なので which は使えない。後ろの節も主語と目的語がそろっていて、入る場所が無い。"
            },
            {
              "label": "B",
              "jp": "(人を受ける主格の関係代名詞)",
              "why": "先行詞が人なので選びたくなるが、who の後ろには主語の欠けた節が来る。ここは orders という主語がある。"
            },
            {
              "label": "C",
              "jp": "(人・物を受ける所有格の関係代名詞)"
            },
            {
              "label": "D",
              "jp": "(人を受ける目的格の関係代名詞)",
              "why": "whom の後ろには目的語の欠けた節が来る。orders arrive damaged に欠けている要素は無い。"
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
          "m": "~を担当している、~の責任がある"
        },
        {
          "w": "train ~",
          "m": "~を研修する、教育する"
        },
        {
          "w": "branch",
          "m": "支店"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "Rubio さんは、Denver 支店で新しい職員の研修を担当している。",
          "correct": "選択肢は全て形容詞で、どれも be 動詞の後ろに置ける。決め手は後ろの前置詞 for。be responsible for ~ で「~を担当している」となり、「新しい職員の研修を担当している」と意味も通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "好きな",
              "why": "be fond of ~「~が好きだ」と of と組む語で、for と合わない。"
            },
            {
              "label": "B",
              "jp": "責任がある、担当している"
            },
            {
              "label": "C",
              "jp": "能力がある",
              "why": "「研修ができる」と意味で選びたくなるが、be capable of ~ing と of と組む語で、for と合わない。"
            },
            {
              "label": "D",
              "jp": "気づいている",
              "why": "be aware of ~「~に気づいている」と of と組む語で、for と合わない。"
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
          "w": "condensed",
          "m": "要約した、短くまとめた"
        },
        {
          "w": "version",
          "m": "版"
        },
        {
          "w": "cut ~ to ...",
          "m": "~を…まで減らす"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "顧客が報告書の短縮版を求めたので、デザイナーはそれを4ページに縮めた。",
          "correct": "選択肢は全て形容詞で、どれも version の前に置ける。後半に so「だから」に続いて「デザイナーはそれを4ページに縮めた」とあるので、客が求めたのは短い版だと分かる。condensed「要約した、短くまとめた」を入れると、前後のつながりが合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "要約した"
            },
            {
              "label": "B",
              "jp": "詳しい",
              "why": "報告書と一緒によく使う語だが、詳しい版を求められたなら、ページを減らすことと逆になる。"
            },
            {
              "label": "C",
              "jp": "色彩豊かな",
              "why": "デザイナーの話なので選びたくなるが、色の話は4ページに縮めることにつながらない。"
            },
            {
              "label": "D",
              "jp": "公式の",
              "why": "公式な版であることは、ページを減らす理由にならない。"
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
          "w": "sales",
          "m": "売上"
        },
        {
          "w": "considerably",
          "m": "かなり、大幅に"
        },
        {
          "w": "than ~ had expected",
          "m": "~が予想していたより"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "新しい春物のジャケットの売上は、店が予想していたよりかなり高くなっている。",
          "correct": "選択肢は consider の派生語。空所の後ろは比較級 higher で、空所はそれを修飾する位置にある。形容詞の比較級を強めるのは副詞なので、considerably「かなり」を入れる。「予想よりかなり高い」と意味も通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "思いやりのある(形容詞)",
              "why": "considerable と形が似ていて引っかかりやすい。形容詞なので比較級 higher を修飾できず、意味も合わない。"
            },
            {
              "label": "B",
              "jp": "かなりの(形容詞)",
              "why": "意味は正解に近いが、形容詞は名詞を修飾する語。比較級の形容詞 higher を修飾するには副詞が要る。"
            },
            {
              "label": "C",
              "jp": "考慮(名詞)",
              "why": "名詞は have been の補語になれる形だが、「売上は考慮だ」となり、後ろの higher もつながらない。"
            },
            {
              "label": "D",
              "jp": "かなり(副詞)"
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
          "w": "approval",
          "m": "承認"
        },
        {
          "w": "design team",
          "m": "デザインチーム"
        },
        {
          "w": "catalog",
          "m": "カタログ"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "Qureshi さんの承認がなければ、デザインチームは新しいカタログの印刷を始められない。",
          "correct": "選択肢は全て前置詞で、どれも名詞句 Mr. Qureshi's approval の前に置ける。後半は cannot begin「始められない」と否定になっている。承認が無いから始められない、という条件の関係なので、Without「~がなければ」を入れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~に向かって",
              "why": "方向や目的に向かうことを表す語で、承認と印刷の開始の関係を表せない。"
            },
            {
              "label": "B",
              "jp": "~にもかかわらず",
              "why": "「承認されているのに始められない」となり、承認と開始の関係が逆になる。"
            },
            {
              "label": "C",
              "jp": "(3つ以上)の間で",
              "why": "複数の人や物の中にいることを表す語で、1人の承認には使えない。"
            },
            {
              "label": "D",
              "jp": "~がなければ"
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
          "w": "in close proximity to ~",
          "m": "~のすぐ近くに"
        },
        {
          "w": "port",
          "m": "港"
        },
        {
          "w": "within hours",
          "m": "数時間以内に"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "倉庫は港のすぐ近くにあるので、ほとんどの配達は数時間以内に行われる。",
          "correct": "選択肢は全て名詞で、どれも close の後ろに置ける。後半に「ほとんどの配達は数時間以内に行われる」とあるので、倉庫が港に近いことを言う文だと分かる。in close proximity to ~ で「~のすぐ近くに」という決まった言い方になる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "接触、連絡",
              "why": "in close contact with ~「~と密に連絡をとって」と with と組む言い方で、to と合わず、場所の近さも表さない。"
            },
            {
              "label": "B",
              "jp": "距離",
              "why": "「近い距離」と日本語では言えるが、in close distance to ~ という言い方は無い。英語では within walking distance of ~ などの形で使う。"
            },
            {
              "label": "C",
              "jp": "近さ"
            },
            {
              "label": "D",
              "jp": "関係",
              "why": "in relation to ~「~に関して」という言い方はあるが、close を挟んで場所の近さを表すことはできない。"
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
          "w": "approved supplier",
          "m": "承認済みの納入業者"
        },
        {
          "w": "purchasing department",
          "m": "購買部"
        },
        {
          "w": "every three months",
          "m": "3か月ごとに"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "承認済みの納入業者の一覧は、購買部によって3か月ごとに見直される。",
          "correct": "選択肢は動詞 review のさまざまな形。この文には述語動詞が無いので、空所に述語動詞が入る。主語は The list で、of approved suppliers はそれを後ろから説明する修飾語。一覧は見直「される」側で、後ろに by the purchasing department もあるので受動態にする。主語が単数なので is reviewed を選ぶ。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "見直している(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。"
            },
            {
              "label": "B",
              "jp": "見直される(複数の主語に合う受動態)",
              "why": "空所の直前の suppliers が複数なので選びたくなるが、主語は The list で単数。動詞は is になる。"
            },
            {
              "label": "C",
              "jp": "見直される(単数の主語に合う受動態)"
            },
            {
              "label": "D",
              "jp": "見直した(現在完了形)",
              "why": "能動態なので、一覧が何かを見直すことになる。後ろに目的語も無く、主語の単数とも合わない。"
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
          "w": "tracking system",
          "m": "追跡システム"
        },
        {
          "w": "introduce ~",
          "m": "~を導入する"
        },
        {
          "w": "steadily",
          "m": "着実に、一定の割合で"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "新しい追跡システムが導入されて以来、荷物の紛失に関する苦情は毎月着実に減っている。",
          "correct": "選択肢は全て副詞で、どれも have と decreased の間に置ける。文は「システム導入以来、苦情が毎月~減っている」。each month「毎月」とあるので、減少が続いている様子を表す語が合う。steadily「着実に」を入れると「毎月着実に減っている」と意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "着実に"
            },
            {
              "label": "B",
              "jp": "めったに~ない",
              "why": "否定の意味を持つ語。「めったに減っていない」では、each month「毎月」と合わない。"
            },
            {
              "label": "C",
              "jp": "短い間",
              "why": "一時的なことを表す語で、導入以来毎月続いていることと合わない。"
            },
            {
              "label": "D",
              "jp": "以前は",
              "why": "過去の状態を表す語で、Since で始まる「導入以来今まで」を表す現在完了形と合わない。"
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
          "w": "work from home",
          "m": "在宅勤務をする"
        },
        {
          "w": "as long as ~",
          "m": "~する限り、~という条件で"
        },
        {
          "w": "in advance",
          "m": "前もって"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "上司が前もって申請を承認すれば、職員は金曜日に在宅勤務をしてよい。",
          "correct": "選択肢は全て接続詞のはたらきをする句で、どれも節をつなげる。前半は「金曜日に在宅勤務をしてよい」、後半は「上司が前もって申請を承認する」。承認が在宅勤務の条件になっているので、as long as「~という条件で」を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども",
              "why": "承認されたのに在宅勤務をしてよい、と逆の関係になり、前後の内容と合わない。"
            },
            {
              "label": "B",
              "jp": "~という条件で"
            },
            {
              "label": "C",
              "jp": "~するとすぐに",
              "why": "時を表す語。in advance「前もって」承認を得るのだから、「承認したらすぐに」ではない。条件を表す語が要る。"
            },
            {
              "label": "D",
              "jp": "~するために",
              "why": "目的を表す語。上司の承認は職員が在宅勤務をする目的ではない。"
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
          "w": "project schedule",
          "m": "計画の日程"
        },
        {
          "w": "tentative",
          "m": "仮の、暫定的な"
        },
        {
          "w": "launch date",
          "m": "公開日、発売日"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "計画の日程はまだ仮のものなので、新しいアプリの公開日は変わる可能性がある。",
          "correct": "選択肢は全て形容詞で、どれも is の後ろの補語になれる。後半は so「だから」に続いて「公開日が変わるかもしれない」とあるので、空所には日程がまだ決まっていないことを表す語が入る。still「まだ」とも合う tentative「仮の」を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "正確な",
              "why": "正確な日程なら変わる理由がなく、後半と逆になる。"
            },
            {
              "label": "B",
              "jp": "完成した",
              "why": "完成していれば日付は変わらないはずなので、後半と逆になる。still とも合わない。"
            },
            {
              "label": "C",
              "jp": "仮の"
            },
            {
              "label": "D",
              "jp": "利用できる",
              "why": "「日程が閲覧できる」と読めても、それは公開日が変わる理由にならない。"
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
          "w": "reimburse 人 for ~",
          "m": "人に~を払い戻す"
        },
        {
          "w": "travel costs",
          "m": "出張費"
        },
        {
          "w": "receipt",
          "m": "領収書"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "Quarshie さんは、職員が領収書を提出したら、出張費を払い戻す。",
          "correct": "選択肢は全て動詞の原形。空所の後ろは「人(employees)+ for + 費用(their travel costs)」で、後半に「領収書を提出したら」とある。領収書と引き換えにするのは費用の払い戻しなので、reimburse 人 for ~「人に~を払い戻す」を入れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "思い出させる",
              "why": "remind 人 of ~ や remind 人 to do の形で使う語。for と組まず、領収書の提出ともつながらない。"
            },
            {
              "label": "B",
              "jp": "請求する",
              "why": "charge 人 for ~「人に~の代金を請求する」は形は合う。しかし会社が職員に出張費を請求することになり、領収書を出させる流れと逆になる。"
            },
            {
              "label": "C",
              "jp": "知らせる",
              "why": "inform 人 of ~ と of と組む語で、for と合わない。"
            },
            {
              "label": "D",
              "jp": "払い戻す"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "Rapid Fix Appliance Repair\n215 Cedar Avenue, Columbus, OH 43215\n\nMarch 3\n\nMr. Samuel Roy\n88 Linden Road\nColumbus, OH 43221\n\nDear Mr. Roy,\n\nThank you for choosing Rapid Fix to repair your dishwasher. 【1】Our records show that the work §131§ on February 12. 【2】All of our repairs come with a twelve-month warranty. §132§ 【3】If the same problem returns before then, we will fix it at no charge. §133§, 【4】the warranty covers any parts that our technician installed. 【5】To arrange a visit, please call our service desk at 614-555-0137. 【6】Have your invoice number ready so that we can §134§ find your records.\n\nSincerely,\n\nJoanna Rivera\nCustomer Care Manager",
      "bodyJp": "Rapid Fix 家電修理\n215 Cedar Avenue, Columbus, OH 43215\n\n3月3日\n\nSamuel Roy 様\n88 Linden Road\nColumbus, OH 43221\n\nRoy 様\n\n食器洗い機の修理に Rapid Fix をお選びいただき、ありがとうございます。【1】当社の記録では、作業は2月12日に§131§。【2】当社の修理には全て、12か月の保証が付いています。§132§ 【3】それまでに同じ不具合が再び起きた場合は、無料で修理いたします。§133§、【4】保証は当社の技術者が取り付けた部品にも適用されます。【5】訪問の手配は、サービス窓口 614-555-0137 までお電話ください。【6】記録を§134§お探しできるよう、請求書番号をお手元にご用意ください。\n\n敬具\n\nJoanna Rivera\nお客様対応責任者",
      "gloss": [
        {
          "w": "appliance",
          "m": "家電製品"
        },
        {
          "w": "dishwasher",
          "m": "食器洗い機"
        },
        {
          "w": "come with ~",
          "m": "~が付いている"
        },
        {
          "w": "warranty",
          "m": "保証"
        },
        {
          "w": "expire",
          "m": "期限が切れる"
        },
        {
          "w": "at no charge",
          "m": "無料で"
        },
        {
          "w": "cover ~",
          "m": "(保証・保険が)~に適用される"
        },
        {
          "w": "invoice",
          "m": "請求書、納品書"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は動詞 complete のさまざまな形。空所は that 節の述語動詞の位置で、主語は the work「作業」。作業は完了「される」側なので受動態にする。手紙の日付は3月3日で、on February 12「2月12日に」は過去の一時点なので、過去形の受動態 was completed を入れる。【1】は「作業は2月12日に完了した」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "完了された(過去形の受動態)"
            },
            {
              "label": "B",
              "jp": "完了した(現在完了形)",
              "why": "能動態なので作業が何かを完了することになり、後ろに目的語も無い。現在完了形は on February 12 のような過去の一時点とも一緒に使えない。"
            },
            {
              "label": "C",
              "jp": "完了している(-ing 形)",
              "why": "-ing 形だけでは that 節の述語動詞になれない。"
            },
            {
              "label": "D",
              "jp": "完了されるだろう(未来の受動態)",
              "why": "受動態の形は合うが、手紙の日付は3月3日で、2月12日はもう過ぎている。終わった修理の保証の話なので未来形は合わない。"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の後の【3】に「それまでに同じ不具合が起きたら無料で直す」とある。before then「それまでに」と言うからには、then が指す時点がすぐ前に出ていなければならない。(A)「それは修理日の1年後に期限が切れます」を入れると、It が【2】の twelve-month warranty を受け、then が「修理日の1年後」を指して、保証期間の説明として流れがつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それは修理日の1年後に期限が切れます。"
            },
            {
              "label": "B",
              "jp": "当社の技術者が来週、再びお伺いします。",
              "why": "next week を then が受けるように見えるが、【5】で訪問の手配は電話で、と言っているので、すでに訪問が決まっている話と合わない。保証の説明の流れも途切れる。"
            },
            {
              "label": "C",
              "jp": "食器洗い機は月に1回掃除してください。",
              "why": "dishwasher という本文の語を使っているので誘われるが、保証の話と関係がなく、then が指す時点も無い。"
            },
            {
              "label": "D",
              "jp": "請求書は昨日メールでお送りしました。",
              "why": "【6】の invoice に引っぱられる文。保証の話の途中に入れると流れが切れ、then が指すものも無い。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢は全て文と文をつなぐ語句。空所の前の【3】は「同じ不具合が起きたら無料で直す」、後ろの【4】は「保証は技術者が取り付けた部品にも適用される」。どちらも保証の中身で、【4】は【3】に情報を付け足している。追加を表す In addition「さらに」を入れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そうでなければ",
              "why": "「無料で直す。そうでなければ部品を保証する」となり、2つの保証の中身が二者択一のようになってしまう。"
            },
            {
              "label": "B",
              "jp": "しかしながら",
              "why": "【4】は【3】と同じく顧客に有利な内容で、前の文と対立していない。"
            },
            {
              "label": "C",
              "jp": "例えば",
              "why": "【4】の部品の保証は【3】の「同じ不具合の無料修理」の具体例ではなく、別の項目の追加。"
            },
            {
              "label": "D",
              "jp": "さらに"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は quick の派生語。空所は助動詞 can と動詞 find の間にある。この位置で動詞を修飾するのは副詞なので、quickly「すばやく」を入れる。【6】は「すばやく記録を探せるよう、請求書番号を用意しておいてください」となり、意味も通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "すばやい(形容詞)",
              "why": "形容詞は動詞 find を修飾できない。can の後ろには動詞の原形が要る。"
            },
            {
              "label": "B",
              "jp": "すばやく(副詞)"
            },
            {
              "label": "C",
              "jp": "すばやさ(名詞)",
              "why": "名詞は can と find の間に置けない。"
            },
            {
              "label": "D",
              "jp": "速める(動詞)",
              "why": "can の後ろに動詞の原形が来るので選びたくなるが、すでに find がある。動詞を2つ並べることはできない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "FOR IMMEDIATE RELEASE\nContact: Daniel Ryu, 503-555-0172\n\nPORTLAND (April 8)—【1】Starting on May 1, the Rose Hill Public Library will lend laptop computers to its members. 【2】Members may borrow a laptop for up to two weeks at a time. §135§\n\nEach laptop comes with a charger and a carrying case. To borrow one, members must show a valid library card at the front desk. 【3】\"Many residents do not have a computer at home,\" said library director Carla Riley. \"This program will help §136§ apply for jobs and take online classes.\" 【4】Laptops can also be reserved §137§ through the library's Web site. 【5】The library has bought 60 laptops for the program and plans to add more later. §138§, 【6】it will offer free computer classes for members who are new to laptops.",
      "bodyJp": "即日発表\n問い合わせ先: Daniel Ryu、503-555-0172\n\nPORTLAND(4月8日)-- 【1】5月1日から、Rose Hill 公立図書館は会員にノートパソコンを貸し出す。【2】会員はノートパソコンを1回につき最長2週間借りられる。§135§\n\nノートパソコンにはそれぞれ充電器と持ち運び用のケースが付いている。借りるには、受付で有効な図書館カードを提示しなければならない。【3】「家にコンピューターを持っていない住民は大勢います」と、館長の Carla Riley は語った。「この取り組みは、§136§が仕事に応募したり、オンライン講座を受けたりする助けになるでしょう」。【4】ノートパソコンは、図書館のウェブサイトから§137§予約することもできる。【5】図書館はこの取り組みのために60台のノートパソコンを購入しており、後に台数を増やす予定だ。§138§、【6】ノートパソコンに不慣れな会員向けに、無料のコンピューター講座を開く。",
      "gloss": [
        {
          "w": "for immediate release",
          "m": "即日発表(報道資料の決まり文句)"
        },
        {
          "w": "lend ~",
          "m": "~を貸す"
        },
        {
          "w": "up to ~",
          "m": "最大~まで"
        },
        {
          "w": "at a time",
          "m": "1回につき"
        },
        {
          "w": "renew ~",
          "m": "(貸出)を延長する、更新する"
        },
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "reserve ~",
          "m": "~を予約する"
        },
        {
          "w": "be new to ~",
          "m": "~に不慣れである"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "空所の直前の【2】は「会員はノートパソコンを1回につき最長2週間借りられる」。(B)「それより長く必要な人は、1回延長できる」を入れると、one が a laptop を、longer が【2】の「2週間」を受けて、貸出期間の説明が自然に続く。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "図書館は週7日開館している。",
              "why": "図書館の案内としてはありそうな文だが、ノートパソコンの貸出期間の話から急にそれて、前後とつながらない。"
            },
            {
              "label": "B",
              "jp": "それより長く必要な人は、1回延長できる。"
            },
            {
              "label": "C",
              "jp": "印刷された本は、どの分館でも返却できる。",
              "why": "「貸出・返却」という図書館の話題で誘われるが、この発表はノートパソコンの話で、本の返却は関係がない。"
            },
            {
              "label": "D",
              "jp": "ノートパソコンはここで昨年初めて提供された。",
              "why": "laptops という語が合うので選びたくなるが、【1】では5月1日から貸出を始めるとあり、昨年すでに提供していたことと矛盾する。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢は代名詞。空所は help の目的語で、後ろの apply for jobs and take online classes「仕事に応募したりオンライン講座を受けたりする」の動作をする人を指す。そうした助けが必要なのは、【3】で館長が述べた Many residents「家にコンピューターを持っていない多くの住民」なので、複数の人を受ける them を入れる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "私たちを",
              "why": "館長の発言なので us が浮かぶが、図書館の人が仕事に応募するわけではない。助けるのは住民の方。"
            },
            {
              "label": "B",
              "jp": "彼らを(住民を)"
            },
            {
              "label": "C",
              "jp": "それを",
              "why": "直前の This program を受けたくなるが、仕事に応募したり講座を受けたりするのは人で、取り組みではない。"
            },
            {
              "label": "D",
              "jp": "彼を",
              "why": "単数の男性を指す語。本文で受けるのは複数の residents で、男性1人の話は出ていない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "選択肢は convenient の派生語。【4】は Laptops can also be reserved で受動態の文が完成していて、空所は後ろの through the library's Web site とともに動詞 be reserved を修飾する位置にある。動詞を修飾するのは副詞なので、conveniently「便利に、手軽に」を入れる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "便利な物(名詞の複数形)",
              "why": "名詞。受動態の文の後ろに名詞を置いても、文の中での役割が無い。"
            },
            {
              "label": "B",
              "jp": "便利さ(名詞)",
              "why": "at your convenience「ご都合のよいときに」のように前置詞と組む語。前置詞なしで受動態の後ろには置けない。"
            },
            {
              "label": "C",
              "jp": "便利に(副詞)"
            },
            {
              "label": "D",
              "jp": "便利な(形容詞)",
              "why": "形容詞は動詞を修飾できない。be reserved convenient では、予約されて便利な状態だと言うことになり、文が成り立たない。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "選択肢は全て文と文をつなぐ副詞。空所の前の【5】は「60台購入し、後に増やす予定」、後ろの【6】は「不慣れな会員向けに無料のコンピューター講座を開く」。どちらも図書館が取り組みのために行うことで、【6】は【5】に別の取り組みを付け足している。追加を表す Additionally「さらに」を入れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そうでなければ",
              "why": "台数を増やさない場合に講座を開く、という条件の関係は本文に無い。"
            },
            {
              "label": "B",
              "jp": "それにもかかわらず",
              "why": "【5】と【6】はどちらも取り組みを広げる話で、逆接の関係にない。"
            },
            {
              "label": "C",
              "jp": "その代わりに",
              "why": "講座はノートパソコンの購入の代わりではない。【5】で増やす予定とも言っているので、どちらも行う。"
            },
            {
              "label": "D",
              "jp": "さらに"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "www.quorumevents.com/retail\nHome | Conferences | Registration | Contact\n\n【1】Registration for the Regional Retail Conference in Omaha is now open. Attendees who §139§ before July 15 will receive a $60 discount on the full fee. 【2】The fee includes all sessions, lunch on both days, and a printed program. Each session lasts §140§ one hour, with short breaks in between.\n\n【3】Please note that hotel rooms are not included in the fee. 【4】However, we have reserved a block of rooms at the Lakeview Inn, which is across the street from the conference center. These rooms are offered at a special §141§. §142§\n\nQuorum Event Services",
      "bodyJp": "www.quorumevents.com/retail\nホーム | 会議 | 参加登録 | お問い合わせ\n\n【1】Omaha で開かれる地域小売業会議の参加登録の受付を開始しました。7月15日より前に§139§参加者は、正規料金から60ドルの割引を受けられます。【2】料金には、全てのセッション、両日の昼食、印刷したプログラムが含まれます。各セッションは§140§1時間で、間に短い休憩があります。\n\n【3】宿泊の部屋は料金に含まれていませんので、ご注意ください。【4】ただし、会議場の通りの向かいにある Lakeview Inn に、まとまった数の部屋を確保しています。これらの部屋は特別§141§でご利用いただけます。§142§\n\nQuorum Event Services",
      "gloss": [
        {
          "w": "registration",
          "m": "参加登録"
        },
        {
          "w": "retail",
          "m": "小売り"
        },
        {
          "w": "attendee",
          "m": "参加者"
        },
        {
          "w": "full fee",
          "m": "正規料金"
        },
        {
          "w": "in between",
          "m": "間に"
        },
        {
          "w": "please note that ~",
          "m": "~にご注意ください"
        },
        {
          "w": "a block of rooms",
          "m": "(団体用に押さえた)まとまった数の部屋"
        },
        {
          "w": "special rate",
          "m": "特別料金"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は動詞 register のさまざまな形。空所は関係代名詞 who の直後で、who 節の述語動詞が入る。先行詞は Attendees「参加者」で複数なので、3人称単数の -s が付かない register を入れる。【1】の登録受付の案内に続いて「7月15日より前に登録した参加者は60ドル割引」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "登録する(3人称単数現在形)",
              "why": "who の後ろなので単数扱いだと思いこむと選んでしまう。who 節の動詞は先行詞に合わせるので、複数の Attendees に合わない。"
            },
            {
              "label": "B",
              "jp": "登録すること(to 不定詞)",
              "why": "to 不定詞は述語動詞になれず、who 節に動詞がなくなる。"
            },
            {
              "label": "C",
              "jp": "登録している(-ing 形)",
              "why": "-ing 形だけでは述語動詞になれない。"
            },
            {
              "label": "D",
              "jp": "登録する(現在形)"
            }
          ]
        },
        {
          "no": 140,
          "correct": "選択肢は approximate の派生語。空所は動詞 lasts「続く」と数量を表す one hour の間にある。数字の前に置いて「およそ」と数量を修飾するのは副詞なので、approximately を入れる。「各セッションはおよそ1時間」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "概算(名詞)",
              "why": "名詞は one hour の前に置いて数量を修飾できない。"
            },
            {
              "label": "B",
              "jp": "おおよその(形容詞)",
              "why": "an approximate cost のように名詞を修飾する語。数字 one の前に置いて「およそ」を表すのは副詞。"
            },
            {
              "label": "C",
              "jp": "およそ(副詞)"
            },
            {
              "label": "D",
              "jp": "近づく(動詞の3人称単数現在形)",
              "why": "すでに述語動詞 lasts があり、動詞をもう1つ並べられない。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は全て名詞で、どれも special の後ろに置ける。【3】で「宿泊は料金に含まれない」、【4】で「ただし向かいのホテルに部屋を確保した」とあり、その部屋の値段の話をしている。rate は宿泊料などの「料金」を表し、at a special rate で「特別料金で」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "水準、階",
              "why": "ホテルの話なので「階」の意味に引かれるが、at a special level では値段の話にならない。"
            },
            {
              "label": "B",
              "jp": "得点",
              "why": "部屋の値段や条件を表す語ではなく、文の流れと合わない。"
            },
            {
              "label": "C",
              "jp": "料金"
            },
            {
              "label": "D",
              "jp": "速度",
              "why": "rate には「速度、割合」の意味もあるので混同しやすいが、speed は部屋の提供条件を表せない。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "空所の直前は「これらの部屋は特別料金で提供される」。(D)「それを受けるには、予約の際に会議の名前を伝えてください」を入れると、it が直前の a special rate を受けて、特別料金を受ける方法の説明として流れがつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ホテルの代金はすでに支払われています。",
              "why": "ホテルの話なのでつながって見えるが、【3】で宿泊は料金に含まれないと言っており、矛盾する。"
            },
            {
              "label": "B",
              "jp": "昼食はメインホールで出されます。",
              "why": "【2】の lunch に引っぱられる文。ホテルの部屋の話の最後に置くと、流れが途切れる。"
            },
            {
              "label": "C",
              "jp": "この会議は10年前に初めて開かれました。",
              "why": "会議の紹介としてはありそうな文だが、ホテルの特別料金の話につながらない。"
            },
            {
              "label": "D",
              "jp": "それを受けるには、予約の際に会議の名前を伝えてください。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "Quest Translation Services\n\n【1】Is your company expanding into new markets? We can help. 【2】Our team of professional translators works in more than 25 languages. 【3】We translate contracts, product manuals, Web sites, and marketing materials for businesses of every size. §143§, 【4】we recently translated the complete product catalog of a large furniture retailer into six languages. Every document is §144§ reviewed by a second translator before it is returned to you. 【5】Most orders are completed within three business days. 【6】Need something sooner? Our rush service delivers in 24 hours for an §145§ fee. §146§\n\nVisit www.questtranslation.com to request a free quote today.",
      "bodyJp": "Quest 翻訳サービス\n\n【1】御社は新しい市場に進出しようとしていますか。当社がお手伝いします。【2】当社のプロの翻訳者チームは、25以上の言語に対応しています。【3】契約書、製品マニュアル、ウェブサイト、販促資料を、あらゆる規模の企業のために翻訳しています。§143§、【4】最近では、大手家具販売店の製品カタログ全体を6つの言語に翻訳しました。全ての文書は、お客様にお返しする前に、2人目の翻訳者が§144§確認します。【5】ほとんどのご注文は3営業日以内に仕上がります。【6】もっと早く必要ですか。お急ぎサービスなら、§145§料金で24時間以内にお届けします。§146§\n\n今すぐ www.questtranslation.com で無料のお見積もりをご依頼ください。",
      "gloss": [
        {
          "w": "expand into ~",
          "m": "~に進出する"
        },
        {
          "w": "translator",
          "m": "翻訳者"
        },
        {
          "w": "marketing materials",
          "m": "販促資料"
        },
        {
          "w": "retailer",
          "m": "小売業者"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "rush service",
          "m": "お急ぎサービス、特急便"
        },
        {
          "w": "mark ~ as urgent",
          "m": "~を至急扱いに指定する"
        },
        {
          "w": "quote",
          "m": "見積もり"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は全て文と文をつなぐ語句。空所の前の【3】は「あらゆる規模の企業のために、契約書や販促資料などを翻訳している」という全体の説明、後ろの【4】は「最近、大手家具販売店のカタログ全体を6言語に翻訳した」という1件の実績。【4】は【3】の具体例にあたるので、For example「例えば」を入れる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "対照的に",
              "why": "【4】は【3】と対比される内容ではなく、同じことを具体的に示している。"
            },
            {
              "label": "B",
              "jp": "しかしながら",
              "why": "【4】は【3】の説明を裏づける内容で、逆の内容になっていない。"
            },
            {
              "label": "C",
              "jp": "そうでなければ",
              "why": "【3】を否定した場合の話ではないので、条件の関係にならない。"
            },
            {
              "label": "D",
              "jp": "例えば"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は care の派生語。空所は受動態 is reviewed の is と過去分詞 reviewed の間にある。この位置で動詞を修飾するのは副詞なので、carefully「念入りに」を入れる。「全ての文書は2人目の翻訳者が念入りに確認する」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "思いやりのある(-ing 形・形容詞)",
              "why": "is caring は「思いやりがある」と形容詞として読めるが、その後ろに reviewed が続くと文が成り立たない。"
            },
            {
              "label": "B",
              "jp": "念入りに(副詞)"
            },
            {
              "label": "C",
              "jp": "注意(名詞)、気にかける(動詞)",
              "why": "名詞も動詞の原形も、is と reviewed の間には置けない。"
            },
            {
              "label": "D",
              "jp": "注意深い(形容詞)",
              "why": "形容詞は過去分詞 reviewed を修飾できない。"
            }
          ]
        },
        {
          "no": 145,
          "correct": "選択肢は全て形容詞で、どれも an の後ろに置ける形(母音で始まる語)。【5】で通常は3営業日で仕上がるとあり、【6】の「お急ぎサービスなら24時間で届ける」はそれより速い特別な扱い。その分の料金は通常料金に上乗せされるので、additional「追加の」を入れる。for an additional fee で「追加料金で」という決まった言い方になる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "追加の"
            },
            {
              "label": "B",
              "jp": "年間の",
              "why": "annual fee「年会費」という言い方はあるが、注文1件ごとのお急ぎサービスの料金には合わない。"
            },
            {
              "label": "C",
              "jp": "全体の",
              "why": "an entire fee という言い方は無く、何の全体なのかも分からない。"
            },
            {
              "label": "D",
              "jp": "元の",
              "why": "元の料金のままなら急ぎでも追加の負担が無いことになり、特別なサービスの料金として不自然。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "空所の直前の【6】は「もっと早く必要ですか。お急ぎサービスなら追加料金で24時間で届ける」。(C)「アップロードの際に、注文を至急扱いに指定するだけです」を入れると、お急ぎサービスの申し込み方の説明として流れがつながる。urgent が【6】の sooner や rush を言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そのカタログには500点以上の家具が載っています。",
              "why": "【4】の catalog と furniture に引っぱられる文。お急ぎサービスの話の後に置くと、流れが前に戻ってしまう。"
            },
            {
              "label": "B",
              "jp": "翻訳者は毎年、語学試験に合格しなければなりません。",
              "why": "翻訳者の質の話なので広告としてはありそうだが、直前のお急ぎサービスの話とつながらない。"
            },
            {
              "label": "C",
              "jp": "アップロードの際に、注文を至急扱いに指定するだけです。"
            },
            {
              "label": "D",
              "jp": "お急ぎの注文は昨年受け付けを終了しました。",
              "why": "rush という語が合うので誘われるが、直前の【6】でお急ぎサービスを案内しており、矛盾する。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Route 9 Auto Repair\nAttention Customers\n\n【1】Starting on Monday, October 6, our service area will be closed for three weeks while we install four new vehicle lifts. 【2】During this time, our front shop will remain open for the sale of tires and batteries. 【3】Our staff will also be happy to install them for you in the parking lot.\n\n【4】Customers who need repairs may take their vehicles to our partner, Quinton Motor Works, on Ellis Avenue. 【5】Please mention this announcement when you call to make an appointment there. 【6】They have agreed to charge the same rates that we do.\n\n【7】We apologize for the inconvenience and look forward to serving you in our improved space.\n\nMartin Roth, Owner",
      "bodyJp": "Route 9 Auto Repair\nお客様へのお知らせ\n\n【1】10月6日(月)から、新しい車両リフトを4台設置するため、整備場を3週間閉めます。【2】この期間中も、表の店舗はタイヤとバッテリーの販売のために営業を続けます。【3】それらの取り付けも、スタッフが駐車場で喜んで行います。\n\n【4】修理が必要なお客様は、Ellis Avenue にある提携先の Quinton Motor Works にお車をお持ちいただけます。【5】そちらに予約の電話をする際は、このお知らせのことをお伝えください。【6】先方は、当店と同じ料金で修理することに同意しています。\n\n【7】ご不便をおかけして申し訳ありません。改装した作業場で皆様をお迎えできるのを楽しみにしております。\n\nMartin Roth、店主",
      "gloss": [
        {
          "w": "service area",
          "m": "整備場、作業場"
        },
        {
          "w": "vehicle lift",
          "m": "車両リフト(車を持ち上げる装置)"
        },
        {
          "w": "remain open",
          "m": "営業を続ける"
        },
        {
          "w": "partner",
          "m": "提携先"
        },
        {
          "w": "make an appointment",
          "m": "予約をする"
        },
        {
          "w": "charge the same rates",
          "m": "同じ料金を請求する",
          "star": "★rate は「料金」。the same rates that we do の do は charge の代わり。"
        },
        {
          "w": "inconvenience",
          "m": "不便、迷惑"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "お知らせの目的は何か。",
          "correct": "【1】で、新しいリフトを入れるために整備場を for three weeks「3週間」閉めると伝え、【4】でその間の修理は提携先の Quinton Motor Works に頼めると案内している。期間を区切った営業の変更とその間の対応を説明するお知らせなので、選択肢では a temporary change in service「サービスの一時的な変更」と言い換えている。よって、(A)が正解。 temporary「一時的な」",
          "choices": [
            {
              "label": "A",
              "jp": "サービスの一時的な変更を説明すること"
            },
            {
              "label": "B",
              "jp": "新しい店主を紹介すること",
              "why": "最後の署名に Owner とあるが、これは今の店主 Martin Roth さんが書いたという印。店主が替わるという話はない。"
            },
            {
              "label": "C",
              "jp": "タイヤのセールを宣伝すること",
              "why": "【2】の tires は、整備場を閉めている間も表の店で売り続けるという話。値引きやセールの話は出てこない。"
            },
            {
              "label": "D",
              "jp": "Ellis Avenue への移転を知らせること",
              "why": "【4】の Ellis Avenue は提携先の Quinton Motor Works の場所。この店が移るのではなく、3週間後には改装した作業場に戻る。"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "Quinton Motor Works について何が示されているか。",
          "correct": "【4】で Quinton Motor Works が提携先として紹介され、【6】に They have agreed to charge the same rates that we do「先方は当店と同じ料金で修理することに同意している」とある。They は【4】の Quinton Motor Works を指す。ほかの店(Route 9 Auto Repair)と同じ料金にするということを、will match another shop's prices「ほかの店の料金に合わせる」と言い換えている。よって、(C)が正解。 match「~に合わせる」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい設備を取り付けている。",
              "why": "【1】で新しいリフトを取り付けるのは、お知らせを出した Route 9 Auto Repair のほう。"
            },
            {
              "label": "B",
              "jp": "タイヤとバッテリーを売っている。",
              "why": "【2】でタイヤとバッテリーを売り続けるのは Route 9 Auto Repair の表の店。提携先が何を売っているかは書かれていない。"
            },
            {
              "label": "C",
              "jp": "ほかの店の料金に合わせる。"
            },
            {
              "label": "D",
              "jp": "3週間閉まる。",
              "why": "【1】で3週間閉まるのは Route 9 Auto Repair の整備場。Quinton Motor Works はその間の修理を引き受ける側である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Rainbow Bridge Toys\nCustomer Survey\n\n【1】Thank you for buying a Rainbow Bridge toy! Please answer the questions below and return this form in the envelope provided. 【2】Each month, we choose one reply at random and send that customer a $50 gift card.\n\nProduct: Build-a-Town Block Set\nName: Ellen Rees\n【3】Where did you buy it? At a bookstore near my office\n【4】Who uses it? The children in my morning class, ages 4 to 6\nComments: 【5】The blocks are sturdy, and the colors are bright. 【6】However, the set comes with only one small instruction sheet. 【7】With fifteen children in a group, it is hard for everyone to see it at the same time. 【8】A larger poster version would be very helpful.",
      "bodyJp": "Rainbow Bridge Toys\nお客様アンケート\n\n【1】Rainbow Bridge のおもちゃをお買い上げいただき、ありがとうございます。下の質問にお答えのうえ、同封の封筒でこの用紙をご返送ください。【2】毎月、回答の中から1通を無作為に選び、そのお客様に50ドルのギフトカードをお送りします。\n\n製品: Build-a-Town ブロックセット\nお名前: Ellen Rees\n【3】お買い求めの場所: 職場の近くの書店\n【4】お使いになる方: 私の午前のクラスの子どもたち、4歳から6歳\nご意見: 【5】ブロックは丈夫で、色も鮮やかです。【6】ただ、セットには小さな説明書が1枚しか付いていません。【7】1つのグループに15人の子どもがいると、全員が同時にそれを見るのは難しいです。【8】大きなポスター版があれば、とても助かります。",
      "gloss": [
        {
          "w": "envelope provided",
          "m": "同封の封筒、用意された封筒"
        },
        {
          "w": "at random",
          "m": "無作為に"
        },
        {
          "w": "gift card",
          "m": "ギフトカード、商品券"
        },
        {
          "w": "sturdy",
          "m": "丈夫な、頑丈な"
        },
        {
          "w": "come with ~",
          "m": "~が付いている"
        },
        {
          "w": "instruction sheet",
          "m": "説明書(1枚もの)"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "Rees さんは誰だと考えられるか。",
          "correct": "アンケートの上の部分【1】【2】はおもちゃの会社が印刷した言葉で、お名前の欄から下が Rees さんの書き込みである。【4】で、使うのは The children in my morning class, ages 4 to 6「私の午前のクラスの4歳から6歳の子どもたち」と答え、【7】でも With fifteen children in a group「1つのグループに15人の子ども」と書いている。幼い子どものクラスを受け持っているので、先生だと考えられる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "事務所の管理者",
              "why": "【3】の my office は、おもちゃを買った書店の近くにある Rees さんの勤め先を指すだけ。office の語に引かれると選んでしまうが、事務所の管理者だという手がかりはない。"
            },
            {
              "label": "B",
              "jp": "書店の店員",
              "why": "【3】の bookstore は、Rees さんがおもちゃを買った場所。そこで働いているのではない。"
            },
            {
              "label": "C",
              "jp": "教師"
            },
            {
              "label": "D",
              "jp": "おもちゃのデザイナー",
              "why": "おもちゃを作っているのはアンケートを配った Rainbow Bridge Toys の側。Rees さんは買って使う側である。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "Rees さんは会社に何をするよう提案しているか。",
          "correct": "【6】で、セットには one small instruction sheet「小さな説明書が1枚」しか付いていないと書き、【7】で15人の子どもが同時に見るのは難しいと説明している。そのうえで【8】に A larger poster version would be very helpful「大きなポスター版があれば、とても助かる」とある。説明書(instruction sheet)を guide に、larger poster version を a bigger version と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "案内書のもっと大きな版を用意すること"
            },
            {
              "label": "B",
              "jp": "セットをもっと多くの書店で売ること",
              "why": "【3】の bookstore は買った場所として出てくるだけ。売り場を増やしてほしいとは書いていない。"
            },
            {
              "label": "C",
              "jp": "すべての客にギフトカードを送ること",
              "why": "【2】のギフトカードは、毎月1人を無作為に選んで送るという会社の決まり。Rees さんの提案ではない。"
            },
            {
              "label": "D",
              "jp": "ブロックにもっと明るい色を使うこと",
              "why": "【5】に the colors are bright とあり、色はほめている。変えてほしいのは説明書の大きさである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "To: Thomas Robinson <trobinson@harbortechsales.com>\nFrom: Ying Qian <ying@qianphoto.com>\nDate: May 14\nSubject: Your session on May 20\n\nDear Mr. Robinson,\n\n【1】Thank you for booking a portrait session at Qian Photo Studio. I will be your photographer that day, and I am writing to confirm a few details. 【2】The session will begin at 10:00 A.M. and will last about ninety minutes. 【3】As you requested, I will take individual photos of all twelve members of your sales team, followed by one group photo.\n\n【4】Please ask everyone to avoid wearing white, since it does not show up well against our light gray background. 【5】The edited photos will be ready for your company's Web site within five business days.\n\nBest regards,\n\nYing Qian\nOwner, Qian Photo Studio",
      "bodyJp": "宛先: Thomas Robinson <trobinson@harbortechsales.com>\n差出人: Ying Qian <ying@qianphoto.com>\n日付: 5月14日\n件名: 5月20日の撮影について\n\nRobinson 様\n\n【1】Qian Photo Studio でポートレート撮影をご予約いただき、ありがとうございます。当日は私が撮影を担当いたします。いくつかの点を確認させていただきたく、ご連絡しました。【2】撮影は午前10時に始まり、約90分かかります。【3】ご依頼のとおり、営業チームの12名全員の個人写真を撮影し、そのあと集合写真を1枚撮影します。\n\n【4】当スタジオの背景は明るい灰色で、白はうまく映らないため、皆様に白い服を避けていただくようお伝えください。【5】編集済みの写真は、5営業日以内に御社のウェブサイト用にご用意できます。\n\nよろしくお願いいたします。\n\nYing Qian\nQian Photo Studio 店主",
      "gloss": [
        {
          "w": "portrait session",
          "m": "肖像写真の撮影"
        },
        {
          "w": "confirm",
          "m": "~を確認する"
        },
        {
          "w": "individual",
          "m": "個々の、一人ひとりの"
        },
        {
          "w": "followed by ~",
          "m": "そのあとに~が続く"
        },
        {
          "w": "show up",
          "m": "(写真などで)はっきり見える、映る"
        },
        {
          "w": "business day",
          "m": "営業日"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "Robinson さんは誰だと考えられるか。",
          "correct": "【3】に As you requested, I will take individual photos of all twelve members of your sales team「ご依頼のとおり、あなたの営業チームの12名全員の個人写真を撮る」とある。Robinson さんは your sales team の全員の撮影をまとめて頼んでいるので、営業チームを率いる立場の人だと考えられる。メールアドレスの harbortechsales も、営業の会社であることと合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "プロの写真家",
              "why": "【1】に I will be your photographer とあり、写真家はメールを書いた Qian さんのほう。"
            },
            {
              "label": "B",
              "jp": "スタジオの所有者",
              "why": "署名に Owner, Qian Photo Studio とあり、スタジオの持ち主は Qian さん。Robinson さんは撮影を予約した客である。"
            },
            {
              "label": "C",
              "jp": "ウェブサイトのデザイナー",
              "why": "【5】の Web site は、仕上がった写真を載せる会社のサイト。Robinson さんがサイトを作る仕事をしているとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "営業チームのリーダー"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "写真について何が示されているか。",
          "correct": "【5】に The edited photos will be ready for your company's Web site「編集済みの写真は御社のウェブサイト用に用意できる」とある。会社のウェブサイトに使うための写真なので、will appear on a company's Web site「会社のウェブサイトに載る」と言い換えている。よって、(C)が正解。 appear「(印刷物やサイトに)載る」",
          "choices": [
            {
              "label": "A",
              "jp": "集合写真が1枚だけ含まれる。",
              "why": "【3】で集合写真は1枚だが、ほかに12名分の個人写真も撮る。only one group photo だけでは写真全体の説明として誤り。"
            },
            {
              "label": "B",
              "jp": "屋外で撮影される。",
              "why": "【4】に our light gray background「当スタジオの明るい灰色の背景」とあり、撮影はスタジオの中で行う。"
            },
            {
              "label": "C",
              "jp": "会社のウェブサイトに載る。"
            },
            {
              "label": "D",
              "jp": "90分で仕上がる。",
              "why": "【2】の ninety minutes は撮影にかかる時間。仕上がりは【5】の within five business days「5営業日以内」である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Ready Hands Staffing\n\n【1】Is your business short of workers during its busiest months? 【2】Ready Hands Staffing places reliable temporary employees in warehouses, offices, and hotels throughout the Atlanta area. 【3】All of our workers are interviewed in person, and their references are checked before they are hired. 【4】Most requests are filled within 48 hours.\n\n【5】New clients receive a 15 percent discount on their first week of service. 【6】If a worker does not meet your expectations, let us know by the end of the first day. 【7】We will send a replacement at no cost.\n\nCall 404-555-0119 or visit www.readyhandsstaffing.com to get started.",
      "bodyJp": "Ready Hands Staffing\n\n【1】御社は、いちばん忙しい時期に人手が足りなくなっていませんか。【2】Ready Hands Staffing は、Atlanta 地域一帯の倉庫、事務所、ホテルに、信頼できる臨時の働き手を派遣しています。【3】当社の働き手は全員、採用前に直接面接を受け、推薦者への確認も済ませています。【4】ほとんどのご依頼は48時間以内に人員をそろえます。\n\n【5】新規のお客様は、最初の1週間のご利用が15パーセント引きになります。【6】働き手がご期待に沿わない場合は、初日の終わりまでにお知らせください。【7】交代の人員を無料でお送りします。\n\nwww.readyhandsstaffing.com をご覧いただくか、404-555-0119 にお電話のうえ、お申し込みください。",
      "gloss": [
        {
          "w": "short of ~",
          "m": "~が足りない"
        },
        {
          "w": "place",
          "m": "(人を職場に)就かせる、派遣する"
        },
        {
          "w": "temporary employee",
          "m": "臨時の従業員、派遣社員"
        },
        {
          "w": "in person",
          "m": "直接、対面で"
        },
        {
          "w": "reference",
          "m": "推薦者、身元保証人",
          "star": "★応募者の以前の上司など、働きぶりを証言してくれる人。check references は「その人たちに問い合わせる」こと。"
        },
        {
          "w": "fill a request",
          "m": "依頼に応じる(人員をそろえる)"
        },
        {
          "w": "meet one's expectations",
          "m": "~の期待に沿う"
        },
        {
          "w": "replacement",
          "m": "交代の人、代わり"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "Ready Hands Staffing は働き手を雇う前に何をするか。",
          "correct": "【3】に All of our workers are interviewed in person, and their references are checked before they are hired「働き手は全員、雇われる前に直接面接を受け、推薦者が確認される」とある。references は応募者の以前の上司など、働きぶりを証言する人のことで、それを「確認する」とは、その人たちに問い合わせることを指す。選択肢では speaks with their former employers「以前の雇い主と話す」と言い換えている。よって、(B)が正解。 former「以前の」",
          "choices": [
            {
              "label": "A",
              "jp": "筆記試験を受けさせる。",
              "why": "【3】で行うのは面接(interviewed in person)と推薦者の確認。筆記試験は書かれていない。"
            },
            {
              "label": "B",
              "jp": "以前の雇い主と話す。"
            },
            {
              "label": "C",
              "jp": "ホテルで研修させる。",
              "why": "【2】の hotels は、雇ったあとに働き手を送り込む先の1つ。研修の場所ではない。"
            },
            {
              "label": "D",
              "jp": "倉庫に送る。",
              "why": "【2】の warehouses も派遣先の1つで、雇ったあとの話。設問は雇う前にすることを聞いている。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "客はどうすれば交代の働き手を無料で受けられるか。",
          "correct": "【6】に If a worker does not meet your expectations, let us know by the end of the first day「働き手が期待に沿わない場合は、初日の終わりまでに知らせてください」とあり、続く【7】で We will send a replacement at no cost「交代の人員を無料で送る」と約束している。期待に沿わないことを知らせることを reporting a problem と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "1週間分のサービスを全額支払うことで",
              "why": "【5】の first week は、新規の客が15パーセント引きになる期間。交代の条件ではない。"
            },
            {
              "label": "B",
              "jp": "新規の客として登録することで",
              "why": "【5】で新規の客が受けられるのは最初の1週間の割引。交代の人員を無料で受ける条件とは別の話である。"
            },
            {
              "label": "C",
              "jp": "48時間以内に依頼することで",
              "why": "【4】の 48 hours は、会社がほとんどの依頼に人をそろえる早さ。客が依頼する期限ではない。"
            },
            {
              "label": "D",
              "jp": "初日に問題を知らせることで"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "The Museum Shop\n\nwww.quincyartmuseum.org/shop\nHome | Visit | Exhibitions | Shop\n\n【1】The Museum Shop is on the first floor, next to the main entrance. 【2】It is open during regular museum hours, and you do not need an admission ticket to visit. — [1] —\n\n【3】Our shelves are filled with items inspired by the museum's collection, including prints, books, scarves, and jewelry. 【4】Many of these products are made by artists who live in the area. — [2] — 【5】Museum members receive 10 percent off every purchase. 【6】During special exhibitions, members receive 20 percent off books and posters related to the exhibition. — [3] —\n\n【7】Can't visit in person? 【8】Most of our products can also be ordered online, and orders over $75 are shipped free of charge. — [4] — 【9】Please note that framed prints are sold only in the shop, as they are too fragile to ship.",
      "bodyJp": "The Museum Shop\nwww.quincyartmuseum.org/shop\nホーム | ご来館 | 展覧会 | ショップ\n\n【1】ミュージアムショップは1階の正面入口の隣にあります。【2】美術館の通常の開館時間中に営業しており、ご来店に入館券は必要ありません。— [1] —\n\n【3】店内の棚には、版画、書籍、スカーフ、アクセサリーなど、当館の収蔵品から着想を得た品々が並んでいます。【4】これらの品の多くは、地元に住む作家が作ったものです。— [2] — 【5】美術館の会員の方は、すべてのお買い物が10パーセント引きになります。【6】特別展の期間中は、会員の方はその展覧会に関連する書籍とポスターが20パーセント引きになります。— [3] —\n\n【7】ご来店になれませんか。【8】ほとんどの商品はオンラインでもご注文いただけ、75ドルを超えるご注文は送料無料でお届けします。— [4] — 【9】なお、額入りの版画は壊れやすく配送できないため、店頭でのみ販売しております。",
      "gloss": [
        {
          "w": "admission ticket",
          "m": "入館券、入場券"
        },
        {
          "w": "inspired by ~",
          "m": "~から着想を得た"
        },
        {
          "w": "collection",
          "m": "収蔵品"
        },
        {
          "w": "print",
          "m": "版画、複製画"
        },
        {
          "w": "related to ~",
          "m": "~に関連する"
        },
        {
          "w": "free of charge",
          "m": "無料で"
        },
        {
          "w": "framed",
          "m": "額に入った"
        },
        {
          "w": "fragile",
          "m": "壊れやすい"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "ミュージアムショップについて何が示されているか。",
          "correct": "【2】に you do not need an admission ticket to visit「ご来店に入館券は必要ない」とある。これを Visitors can enter it without a ticket「来訪者は券なしで店に入れる」と言い換えている。よって、(A)が正解。 admission「入場」",
          "choices": [
            {
              "label": "A",
              "jp": "来訪者は券なしで入れる。"
            },
            {
              "label": "B",
              "jp": "美術館より遅くまで開いている。",
              "why": "【2】に open during regular museum hours とあり、営業は美術館の通常の開館時間中。遅くまで開いているとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "地元の作家が運営している。",
              "why": "【4】の artists who live in the area は、商品を作っている人たち。店を運営しているのではない。"
            },
            {
              "label": "D",
              "jp": "額入りの版画だけを売っている。",
              "why": "【3】に版画、書籍、スカーフ、アクセサリーと並んでいる。【9】の framed prints は店頭でしか売らない品というだけで、それだけを売るのではない。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "会員はいつ20パーセントの割引を受けられるか。",
          "correct": "【6】に During special exhibitions, members receive 20 percent off books and posters related to the exhibition「特別展の期間中、会員はその展覧会に関連する書籍とポスターが20パーセント引きになる」とある。during special exhibitions を While certain exhibits are on display「特定の展示が行われている間」と言い換えている。よって、(B)が正解。 on display「展示されて」",
          "choices": [
            {
              "label": "A",
              "jp": "75ドルより多く使ったとき",
              "why": "【8】の $75 は、送料が無料になる注文の金額。割引の条件ではない。"
            },
            {
              "label": "B",
              "jp": "特定の展示が行われている間"
            },
            {
              "label": "C",
              "jp": "額入りの版画を買ったとき",
              "why": "【9】で額入りの版画について書かれているのは、店頭でしか売らないということだけ。割引の話ではない。"
            },
            {
              "label": "D",
              "jp": "平日に来店したとき",
              "why": "曜日による割引はどこにも書かれていない。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「この割引は、オンラインでの購入にも適用されます。」",
          "correct": "入れる文は This discount「この割引」で始まるので、直前に割引の話が必要である。【5】で会員の10パーセント引き、【6】で特別展の期間の20パーセント引きを述べた直後の [3] に置くと、その割引がオンラインでの購入にも使えるという補足になる。続く【7】【8】の「来店できない方はオンラインで」という段落にも自然につながる。よって、(C)が正解。 apply to ~「~に適用される」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の前は店の場所と営業時間、入館券がいらないという話で、まだ割引が出てこない。This discount が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2] の前は地元の作家が品物を作っているという話。割引は【5】でこの位置より後に初めて出てくる。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4] の前の【8】は送料が無料になる話で、割引ではない。オンラインの話の流れには合うが、This discount が受けるものがない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "Red Bay Airlines\nWinter Schedule: Vancouver to Victoria\n\n【1】Valid December 1 – March 31\n\n| Flight | Departs Vancouver | Arrives Victoria | Days |\n| 【2】RB 210 | 7:15 A.M. | 7:50 A.M. | Monday – Friday |\n| 【3】RB 214 | 11:40 A.M. | 12:15 P.M. | Daily |\n| 【4】RB 218 | 4:50 P.M. | 5:25 P.M. | Monday – Friday |\n| 【5】RB 222 | 8:30 P.M. | 9:05 P.M. | Friday and Sunday |\n\nNotes\n【6】Each passenger may check one bag free of charge. A second bag costs $35.\n【7】Flight RB 210 uses a smaller aircraft, so carry-on bags larger than 40 centimeters must be checked at the gate.\n【8】Starting on January 15, Flight RB 218 will depart 30 minutes later than shown above.\n【9】Members of our rewards program may change to an earlier flight on the same day at no cost.",
      "bodyJp": "Red Bay Airlines\n冬季時刻表: Vancouver 発 Victoria 行き\n\n【1】有効期間 12月1日~3月31日\n\n| 便名 | Vancouver 発 | Victoria 着 | 運航日 |\n| 【2】RB 210 | 午前7時15分 | 午前7時50分 | 月曜~金曜 |\n| 【3】RB 214 | 午前11時40分 | 午後12時15分 | 毎日 |\n| 【4】RB 218 | 午後4時50分 | 午後5時25分 | 月曜~金曜 |\n| 【5】RB 222 | 午後8時30分 | 午後9時05分 | 金曜と日曜 |\n\n注意事項\n【6】お客様お1人につき1個の手荷物を無料でお預かりします。2個目は35ドルです。\n【7】RB 210 便は小型機を使用するため、40センチを超える機内持ち込み手荷物は搭乗口でお預かりします。\n【8】1月15日から、RB 218 便は上記より30分遅れて出発します。\n【9】特典プログラムの会員の方は、同じ日のより早い便に無料で変更できます。",
      "gloss": [
        {
          "w": "valid",
          "m": "有効な"
        },
        {
          "w": "depart",
          "m": "出発する"
        },
        {
          "w": "check a bag",
          "m": "荷物を預ける"
        },
        {
          "w": "aircraft",
          "m": "航空機"
        },
        {
          "w": "carry-on bag",
          "m": "機内持ち込みの手荷物"
        },
        {
          "w": "gate",
          "m": "搭乗口"
        },
        {
          "w": "rewards program",
          "m": "特典プログラム(マイレージなど)"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "日曜日の午前に乗れるのはどの便か。",
          "correct": "表の運航日の欄で、日曜に飛ぶのは【3】の RB 214(Daily「毎日」)と【5】の RB 222(Friday and Sunday)の2便。このうち午前に出発するのは、11:40 A.M. 発の RB 214 だけである。RB 222 は日曜にも飛ぶが、8:30 P.M. 発の夜の便。よって、(B)が正解。 daily「毎日」",
          "choices": [
            {
              "label": "A",
              "jp": "RB 210",
              "why": "【2】の RB 210 は午前7時15分発の朝の便だが、運航は Monday – Friday の平日だけ。日曜には飛ばない。"
            },
            {
              "label": "B",
              "jp": "RB 214"
            },
            {
              "label": "C",
              "jp": "RB 218",
              "why": "【4】の RB 218 は平日だけの運航で、出発も午後4時50分。"
            },
            {
              "label": "D",
              "jp": "RB 222",
              "why": "【5】の RB 222 は日曜にも飛ぶが、出発は午後8時30分の夜。午前の便ではない。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "RB 210 便について何が示唆されているか。",
          "correct": "注意事項の【7】に Flight RB 210 uses a smaller aircraft, so carry-on bags larger than 40 centimeters must be checked at the gate「RB 210 便は小型機なので、40センチを超える機内持ち込み手荷物は搭乗口で預けなければならない」とある。大きな手荷物を持っている客は、それを機内に持ち込めず手元に置いておけないことになる。これを Some passengers may not keep large bags with them と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "週末に利用できる。",
              "why": "【2】で RB 210 の運航は Monday – Friday。週末には飛ばない。"
            },
            {
              "label": "B",
              "jp": "大きな荷物を手元に置いておけない乗客もいる。"
            },
            {
              "label": "C",
              "jp": "すべての荷物に35ドルかかる。",
              "why": "【6】の $35 は、どの便でも2個目の預け荷物にかかる料金。1個目は無料で、RB 210 だけの話でもない。"
            },
            {
              "label": "D",
              "jp": "1月から出発が遅くなる。",
              "why": "【8】で1月15日から30分遅れるのは RB 218。便名を取り違えると選んでしまう。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "1月15日以降、RB 218 便は何時に Victoria に到着するか。",
          "correct": "表の【4】で、RB 218 は午後4時50分発、午後5時25分着で、飛行時間は35分である。注意事項の【8】に、1月15日から RB 218 は30分遅れて出発するとあるので、出発は午後5時20分になる。そこから35分飛ぶので、到着は午後5時55分。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午後5時20分",
              "why": "午後5時20分は、30分遅れたあとの新しい出発時刻。到着時刻ではない。"
            },
            {
              "label": "B",
              "jp": "午後5時25分",
              "why": "【4】の表に載っている、変更前の到着時刻。【8】の30分の遅れを反映していない。"
            },
            {
              "label": "C",
              "jp": "午後5時55分"
            },
            {
              "label": "D",
              "jp": "午後9時05分",
              "why": "【5】の RB 222 の到着時刻。行を取り違えている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Rye House Bakery\nSpring Coupon\n\n【1】Bring this coupon to either of our locations and receive a free loaf of sourdough bread with any purchase of $15 or more.\n\n【2】Valid: April 1 – April 30\n【3】Locations: 22 Bay Street (open daily) and 410 Elm Avenue (closed on Mondays)\n\n【4】Only one coupon may be used per visit, and it cannot be combined with other offers. 【5】The coupon is not valid for catering orders or for items purchased through our Web site. 【6】Those are always charged at the regular price.\n\n【7】While you are here, try our new walnut rolls, which were added to the menu this month. 【8】We also hold a baking class for adults every Friday evening at our Bay Street location. 【9】Space is limited, so please register early at www.ryehousebakery.com/classes.",
      "bodyJp": "Rye House Bakery\n春のクーポン\n\n【1】このクーポンをどちらかの店舗にお持ちいただき、15ドル以上お買い上げいただくと、サワードウブレッドを1斤無料で差し上げます。\n\n【2】有効期間: 4月1日~4月30日\n【3】店舗: 22 Bay Street(毎日営業)、410 Elm Avenue(月曜定休)\n\n【4】ご来店1回につきクーポンは1枚のみご利用いただけ、ほかの特典との併用はできません。【5】ケータリングのご注文や、当店ウェブサイトでお買い求めの品には、このクーポンはお使いいただけません。【6】それらは常に通常価格でのお支払いとなります。\n\n【7】ご来店の際は、今月メニューに加わった新しいくるみロールをぜひお試しください。【8】また、毎週金曜の夕方に、Bay Street 店で大人向けのパン作り教室を開いています。【9】定員に限りがありますので、www.ryehousebakery.com/classes からお早めにお申し込みください。",
      "gloss": [
        {
          "w": "loaf",
          "m": "(パンの)1斤、ひとかたまり"
        },
        {
          "w": "location",
          "m": "店舗"
        },
        {
          "w": "combine A with B",
          "m": "AとBを組み合わせる、併用する"
        },
        {
          "w": "offer",
          "m": "特典、割引"
        },
        {
          "w": "catering order",
          "m": "ケータリング(仕出し)の注文"
        },
        {
          "w": "regular price",
          "m": "通常価格、定価"
        },
        {
          "w": "register",
          "m": "申し込む、登録する"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "無料のパンを受け取るには何が必要か。",
          "correct": "【1】に receive a free loaf of sourdough bread with any purchase of $15 or more「15ドル以上の買い物でサワードウブレッドを1斤無料でもらえる」とある。15ドル以上を使うことが条件なので、Spending a minimum amount「最低額を使うこと」と言い換えている。よって、(A)が正解。 minimum「最低限の」",
          "choices": [
            {
              "label": "A",
              "jp": "最低額を使うこと"
            },
            {
              "label": "B",
              "jp": "ケータリングの注文をすること",
              "why": "【5】で、ケータリングの注文にはクーポンが使えないとある。条件どころか対象外である。"
            },
            {
              "label": "C",
              "jp": "教室に申し込むこと",
              "why": "【8】【9】の教室の申し込みは、パン作り教室の案内。無料のパンの条件とは関係がない。"
            },
            {
              "label": "D",
              "jp": "金曜日に来店すること",
              "why": "【8】の every Friday evening は教室が開かれる日時。クーポンは【2】の期間中ならいつでも使える。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "クーポンによると、常に通常価格で売られるものは何か。",
          "correct": "【6】に Those are always charged at the regular price「それらは常に通常価格で請求される」とある。Those は直前の【5】の catering orders と items purchased through our Web site を指す。ウェブサイトで買った品を Items ordered online「オンラインで注文された品」と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "くるみロール",
              "why": "【7】のくるみロールは今月加わった新商品として紹介されているだけ。値段の決まりは書かれていない。"
            },
            {
              "label": "B",
              "jp": "オンラインで注文された品"
            },
            {
              "label": "C",
              "jp": "サワードウブレッド",
              "why": "【1】のサワードウブレッドは、クーポンで無料でもらえるパン。通常価格の話ではない。"
            },
            {
              "label": "D",
              "jp": "パン作り教室",
              "why": "【8】【9】の教室については、開催日と申し込みの方法が書かれているだけ。値段にはふれていない。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "Elm Avenue の店舗について何が示唆されているか。",
          "correct": "【3】の店舗の欄に 410 Elm Avenue (closed on Mondays)「月曜定休」とある。Bay Street の店が open daily「毎日営業」なのに対し、Elm Avenue の店は月曜が休みなので、毎日は開いていない。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "金曜日に教室を開いている。",
              "why": "【8】で金曜の夕方に教室を開くのは at our Bay Street location、Bay Street の店である。"
            },
            {
              "label": "B",
              "jp": "今月開店した。",
              "why": "【7】で今月加わった(added to the menu this month)のは、くるみロールという商品。店ではない。"
            },
            {
              "label": "C",
              "jp": "クーポンを受け付けない。",
              "why": "【1】に Bring this coupon to either of our locations とあり、どちらの店でも使える。"
            },
            {
              "label": "D",
              "jp": "毎日は営業していない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Quick Basket Grocery\nAssistant Store Manager\n\n【1】Quick Basket Grocery will open its twelfth store in Sacramento this September, and we are looking for an assistant store manager to join the new team.\n\nResponsibilities\n【2】The assistant manager supervises about 40 cashiers and stock clerks and prepares their weekly work schedules. 【3】He or she also handles customer concerns that cannot be settled at the register. 【4】Other duties include ordering fresh produce from local farms and tracking inventory levels. 【5】When the store manager is away, the assistant manager is in charge of daily operations.\n\nRequirements\n【6】Applicants should have at least three years of experience in retail, including one year as a supervisor. 【7】They must be available to work some evenings and weekends. 【8】Experience with inventory software is preferred but not required.\n\nBenefits\n【9】We offer competitive pay, health insurance, and a 20 percent discount at all of our stores. 【10】Employees who complete our six-month training program are eligible for promotion to store manager.\n\n【11】To apply, send a résumé to hiring@quickbasket.com by July 31. 【12】Interviews will be held at our Folsom store in early August.",
      "bodyJp": "Quick Basket Grocery\n副店長\n\n【1】Quick Basket Grocery は今年9月、Sacramento に12店目となる店舗を開きます。新しいチームに加わる副店長を募集しています。\n\n職務\n【2】副店長は約40名のレジ係と品出し係を監督し、毎週の勤務表を作成します。【3】また、レジで解決できないお客様の困りごとにも対応します。【4】ほかに、地元の農場への生鮮食品の発注や、在庫量の管理も行います。【5】店長の不在時は、副店長が日々の業務の責任者となります。\n\n応募資格\n【6】小売業で3年以上の経験があり、そのうち1年は監督者としての経験がある方。【7】夕方と週末にも勤務できることが必要です。【8】在庫管理ソフトの使用経験があれば望ましいですが、必須ではありません。\n\n待遇\n【9】他社に負けない給与、健康保険、全店舗で使える20パーセントの社員割引を提供します。【10】6か月の研修プログラムを修了した社員は、店長への昇進の資格を得られます。\n\n【11】応募するには、7月31日までに hiring@quickbasket.com に履歴書をお送りください。【12】面接は8月上旬に Folsom 店で行います。",
      "gloss": [
        {
          "w": "supervise",
          "m": "~を監督する"
        },
        {
          "w": "stock clerk",
          "m": "品出し係"
        },
        {
          "w": "settle",
          "m": "~を解決する、片づける"
        },
        {
          "w": "fresh produce",
          "m": "生鮮食品(野菜・果物)"
        },
        {
          "w": "inventory",
          "m": "在庫"
        },
        {
          "w": "in charge of ~",
          "m": "~の責任者で"
        },
        {
          "w": "competitive pay",
          "m": "他社に負けない給与"
        },
        {
          "w": "be eligible for ~",
          "m": "~の資格がある"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "Quick Basket Grocery について何が示唆されているか。",
          "correct": "【1】に Quick Basket Grocery will open its twelfth store in Sacramento「Sacramento に12店目の店舗を開く」とある。新しい店が12店目なので、すでに11の店を営業していることになる。これを It already operates several stores「すでにいくつもの店を営業している」と表している。【9】の at all of our stores「全店舗で」も、複数の店があることと合う。よって、(A)が正解。 operate「~を営業する」",
          "choices": [
            {
              "label": "A",
              "jp": "すでにいくつもの店を営業している。"
            },
            {
              "label": "B",
              "jp": "本社を Sacramento に移す。",
              "why": "【1】の Sacramento は新しい店を開く場所。本社の移転の話ではない。"
            },
            {
              "label": "C",
              "jp": "自社で果物や野菜を育てている。",
              "why": "【4】に ordering fresh produce from local farms とあり、野菜や果物は地元の農場から仕入れている。"
            },
            {
              "label": "D",
              "jp": "平日だけ営業している。",
              "why": "【7】で夕方と週末に働ける人を求めているので、週末も営業していると考えられる。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "第2段落・2行目にある settled に最も意味が近いのは",
          "correct": "【3】に He or she also handles customer concerns that cannot be settled at the register「レジで settle できない客の困りごとにも対応する」とある。settle される対象は concerns「困りごと、心配ごと」で、困りごとを「解決する、片づける」という意味で使われている。最も近いのは resolved「解決された」。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "解決された"
            },
            {
              "label": "B",
              "jp": "支払われた",
              "why": "settle a bill「勘定を払う」の意味で、register「レジ」から連想させる語。ここで settle されるのはお金ではなく客の concerns「困りごと」である。"
            },
            {
              "label": "C",
              "jp": "置かれた",
              "why": "settle には「落ち着かせる、据える」という意味もあるが、困りごとを「置く」では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "移された",
              "why": "settle「(新しい土地に)落ち着く」から連想させる語。困りごとを「移す」では文が成り立たない。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "副店長の職務として述べられていないものは何か。",
          "correct": "職務の段落を順に確かめる。【2】の prepares their weekly work schedules が (A)、【3】の handles customer concerns が (C)、【4】の ordering fresh produce が (B) に当たる。面接は【12】に Interviews will be held at our Folsom store とあるが、これはこの求人に応募した人が受けるもので、副店長の職務ではない。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "勤務表を作ること",
              "why": "【2】に prepares their weekly work schedules とあり、職務として述べられている。"
            },
            {
              "label": "B",
              "jp": "生鮮食品を発注すること",
              "why": "【4】に ordering fresh produce from local farms とあり、職務として述べられている。"
            },
            {
              "label": "C",
              "jp": "客の困りごとに対応すること",
              "why": "【3】の handles customer concerns を dealing with と言い換えたもので、職務として述べられている。"
            },
            {
              "label": "D",
              "jp": "求職者を面接すること"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "研修プログラムについて何が示されているか。",
          "correct": "【10】に Employees who complete our six-month training program are eligible for promotion to store manager「6か月の研修プログラムを修了した社員は、店長への昇進の資格を得る」とある。店長への昇進を lead to a higher position「より高い地位につながる」と言い換えている。よって、(C)が正解。 promotion「昇進」 lead to ~「~につながる」",
          "choices": [
            {
              "label": "A",
              "jp": "すべてのレジ係に必須である。",
              "why": "【2】のレジ係は副店長が監督する相手として出てくるだけ。研修が必須だとはどこにも書かれていない。"
            },
            {
              "label": "B",
              "jp": "3年間続く。",
              "why": "研修は【10】の six-month「6か月」。three years は【6】の、応募に必要な小売業の経験年数である。"
            },
            {
              "label": "C",
              "jp": "より高い地位につながりうる。"
            },
            {
              "label": "D",
              "jp": "Folsom 店で行われる。",
              "why": "【12】で Folsom 店で行われるのは面接。研修の場所は書かれていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Derek Quigley (9:02 A.M.)\nHi Elena. 【1】I'm at the Raza Accounting office now. 【2】The carpet tiles for the lobby arrived, but they're the wrong shade of gray.\n\nElena Rinaldi (9:04 A.M.)\nOh no. 【3】Mr. Raza chose the darker sample when he came to our studio, didn't he?\n\nDerek Quigley (9:05 A.M.)\n【4】Yes, and these are the light ones. 【5】The installers are already here and ready to start.\n\nElena Rinaldi (9:07 A.M.)\n【6】Ask them to begin with the meeting rooms instead. 【7】Those are getting the blue carpet, and it came yesterday.\n\nDerek Quigley (9:08 A.M.)\nGood idea. 【8】Should I call the supplier about the tiles?\n\nElena Rinaldi (9:10 A.M.)\n【9】I'll take care of that. 【10】I've worked with their sales manager for years.\n\nElena Rinaldi (9:24 A.M.)\n【11】They can deliver the right tiles tomorrow morning. 【12】The lobby will be finished a day late, but Mr. Raza's staff won't move in until next Monday anyway.\n\nDerek Quigley (9:25 A.M.)\nGreat. 【13】I'll let him know when he stops by at lunch.",
      "bodyJp": "Derek Quigley(午前9時02分)\nこんにちは、Elena。【1】今、Raza Accounting の事務所にいます。【2】ロビー用のタイルカーペットが届いたんですが、灰色の濃さが違います。\n\nElena Rinaldi(午前9時04分)\n困りましたね。【3】Raza さんがうちのスタジオに来たとき、濃いほうの見本を選びましたよね?\n\nDerek Quigley(午前9時05分)\n【4】ええ、で、届いたのは薄いほうです。【5】職人さんたちはもう来ていて、始める準備ができています。\n\nElena Rinaldi(午前9時07分)\n【6】代わりに会議室から始めてもらうよう頼んでください。【7】あそこは青いカーペットで、それは昨日届いています。\n\nDerek Quigley(午前9時08分)\nいい考えですね。【8】タイルのことで仕入れ先に電話しましょうか?\n\nElena Rinaldi(午前9時10分)\n【9】それは私がやります。【10】あそこの営業部長とは何年も一緒に仕事をしているので。\n\nElena Rinaldi(午前9時24分)\n【11】正しいタイルを明日の朝に届けてくれるそうです。【12】ロビーの仕上がりは1日遅れますが、どのみち Raza さんの会社の人たちが入居するのは来週の月曜です。\n\nDerek Quigley(午前9時25分)\nよかった。【13】Raza さんがお昼に立ち寄ったときに伝えておきます。",
      "gloss": [
        {
          "w": "carpet tile",
          "m": "タイルカーペット"
        },
        {
          "w": "shade",
          "m": "色合い、色の濃さ"
        },
        {
          "w": "sample",
          "m": "見本"
        },
        {
          "w": "installer",
          "m": "取り付けの職人、施工業者"
        },
        {
          "w": "supplier",
          "m": "仕入れ先、納入業者"
        },
        {
          "w": "take care of ~",
          "m": "~を引き受ける、処理する"
        },
        {
          "w": "move in",
          "m": "入居する、引っ越してくる"
        },
        {
          "w": "stop by",
          "m": "立ち寄る"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "Quigley さんは誰だと考えられるか。",
          "correct": "【3】で Rinaldi さんが、客の Raza さんは when he came to our studio「うちのスタジオに来たとき」に見本を選んだと書いている。Quigley さんは【4】で yes と答えてそれを知っており、【6】で Rinaldi さんから職人への指示を任されている。2人は同じスタジオで、客の事務所の内装を手がける仕事仲間だと考えられる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "仕入れ先の営業部長",
              "why": "【10】の sales manager は、Rinaldi さんが長く付き合っている仕入れ先の人。Quigley さんは仕入れ先に電話しようかと聞く側である。"
            },
            {
              "label": "B",
              "jp": "デザインスタジオの社員"
            },
            {
              "label": "C",
              "jp": "カーペットの職人",
              "why": "【5】で Quigley さんは The installers are already here と、職人を別の人たちとして書いている。"
            },
            {
              "label": "D",
              "jp": "Raza Accounting の会計士",
              "why": "【1】で Quigley さんは Raza Accounting の事務所に来ているだけ。Raza Accounting は内装を頼んだ客の会社である。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "Quigley さんはどんな問題を伝えているか。",
          "correct": "【2】に The carpet tiles for the lobby arrived, but they're the wrong shade of gray「ロビー用のタイルカーペットが届いたが、灰色の濃さが違う」とある。carpet tiles を flooring「床材」、wrong shade of gray を wrong color と言い換えている。よって、(C)が正解。 flooring「床材」",
          "choices": [
            {
              "label": "A",
              "jp": "会議室が狭すぎる。",
              "why": "【6】の meeting rooms は、先に作業を始める場所として出てくるだけ。広さの話はない。"
            },
            {
              "label": "B",
              "jp": "職人が到着していない。",
              "why": "【5】に The installers are already here とあり、職人はもう来ている。"
            },
            {
              "label": "C",
              "jp": "床材の色が違う。"
            },
            {
              "label": "D",
              "jp": "客の気が変わった。",
              "why": "【3】【4】で、Raza さんは濃い見本を選んでおり、届いたのが薄いほうだったという話。客が考えを変えたのではなく、届いた品が違ったのである。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "Rinaldi さんはなぜ会議室から始めることを提案しているのか。",
          "correct": "【6】で会議室から始めるよう提案し、すぐ後の【7】で Those are getting the blue carpet, and it came yesterday「あそこは青いカーペットを張る予定で、それは昨日届いている」と理由を述べている。Those は会議室、it は青いカーペットを指す。会議室の材料はもう現場にあるので、すぐに作業できる。よって、(A)が正解。 material「材料」",
          "choices": [
            {
              "label": "A",
              "jp": "会議室用の材料がすでに現場にある。"
            },
            {
              "label": "B",
              "jp": "Raza さんが毎日使っている。",
              "why": "【12】で、Raza さんの会社が入居するのは来週の月曜。今は使われていない。"
            },
            {
              "label": "C",
              "jp": "ロビーより広い。",
              "why": "会議室とロビーの広さを比べる話は出てこない。"
            },
            {
              "label": "D",
              "jp": "灰色のタイルカーペットが必要である。",
              "why": "灰色のタイルを張るのは【2】のロビー。【7】で会議室は青いカーペットである。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "午前9時10分に Rinaldi さんが \"I'll take care of that\" と書いているのは、何を意図していると考えられるか。",
          "correct": "直前の【8】で Quigley さんが Should I call the supplier about the tiles?「タイルのことで仕入れ先に電話しましょうか」と聞いている。【9】の that はこの仕入れ先への連絡を指し、Rinaldi さんは自分がやると引き受けている。続く【10】で仕入れ先の営業部長と長い付き合いがあると書き、【11】で実際に仕入れ先と話した結果を伝えていることからも分かる。よって、(C)が正解。 take care of ~「~を引き受ける」",
          "choices": [
            {
              "label": "A",
              "jp": "Raza さんと話す。",
              "why": "【13】で Raza さんに伝えるのを引き受けているのは Quigley さんのほう。"
            },
            {
              "label": "B",
              "jp": "タイルカーペットを張る。",
              "why": "張るのは【5】の職人たち。Rinaldi さんは現場にもいない。"
            },
            {
              "label": "C",
              "jp": "自分で仕入れ先に連絡する。"
            },
            {
              "label": "D",
              "jp": "新しい見本を選ぶ。",
              "why": "【3】で見本は Raza さんがすでに選んでいる。正しい色のタイルを届けてもらえばよく、選び直す必要はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "Regent Realty\n85 Liberty Avenue, Pittsburgh, PA 15222\n\nJune 9\n\nMs. Monica Ritter\n1420 Maple Drive\nPittsburgh, PA 15217\n\nDear Ms. Ritter,\n\n【1】Thank you for meeting with me last Thursday to discuss the sale of your house. 【2】As promised, I have enclosed a summary of recent home sales in your neighborhood. — [1] — 【3】Based on these figures, I recommend an asking price of $415,000.\n\n【4】Before the house goes on the market, I suggest a few small improvements. 【5】Painting the front door and replacing the porch lights would make a strong first impression on buyers. — [2] — 【6】Our office can recommend a reliable painter if you need one.\n\n【7】Once the work is done, a photographer will take pictures of each room for the online listing. — [3] — 【8】We will hold an open house on the first Saturday after the listing appears. — [4] —\n\n【9】If you have any questions, please call me at 412-555-0156. I look forward to working with you.\n\nSincerely,\n\nPatrick Rhodes",
      "bodyJp": "Regent Realty\n85 Liberty Avenue, Pittsburgh, PA 15222\n\n6月9日\n\nMonica Ritter 様\n1420 Maple Drive\nPittsburgh, PA 15217\n\nRitter 様\n\n【1】先週の木曜日は、ご自宅の売却についてお打ち合わせの時間をいただき、ありがとうございました。【2】お約束どおり、ご近所の最近の住宅売買の概要を同封いたしました。— [1] — 【3】この数字をもとに、売り出し価格は41万5千ドルをおすすめします。\n\n【4】売りに出す前に、いくつか小さな手直しをされることをおすすめします。【5】玄関の扉を塗り直し、ポーチの照明を取り替えると、買い手に強い第一印象を与えます。— [2] — 【6】塗装業者が必要でしたら、当事務所から信頼できる業者をご紹介できます。\n\n【7】作業が済みましたら、写真家がオンライン物件案内用に各部屋の写真を撮影します。— [3] — 【8】案内が掲載されたあとの最初の土曜日に、オープンハウスを開きます。— [4] —\n\n【9】ご質問がありましたら、412-555-0156 までお電話ください。ご一緒にお仕事ができるのを楽しみにしております。\n\n敬具\n\nPatrick Rhodes",
      "gloss": [
        {
          "w": "enclose",
          "m": "~を同封する"
        },
        {
          "w": "figure",
          "m": "数字"
        },
        {
          "w": "asking price",
          "m": "売り出し価格、提示価格"
        },
        {
          "w": "go on the market",
          "m": "売りに出される"
        },
        {
          "w": "first impression",
          "m": "第一印象"
        },
        {
          "w": "listing",
          "m": "物件情報、物件案内"
        },
        {
          "w": "open house",
          "m": "オープンハウス(売り家の公開内覧会)"
        },
        {
          "w": "offer",
          "m": "(買い手からの)申し出、提示額"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "Rhodes さんは誰だと考えられるか。",
          "correct": "手紙は不動産会社 Regent Realty の便せんで書かれている。【1】で Ritter さんと家の売却について打ち合わせをしたと書き、【3】で売り出し価格をすすめ、【8】でオープンハウスを開くと伝えている。家の売却を手伝う不動産の担当者だと考えられる。よって、(A)が正解。 real estate agent「不動産業者」",
          "choices": [
            {
              "label": "A",
              "jp": "不動産業者"
            },
            {
              "label": "B",
              "jp": "写真家",
              "why": "【7】の a photographer は、各部屋の写真を撮りに来る別の人。Rhodes さんではない。"
            },
            {
              "label": "C",
              "jp": "塗装業者",
              "why": "【6】で Rhodes さんの事務所は塗装業者を紹介できると書いている。自分で塗るのではない。"
            },
            {
              "label": "D",
              "jp": "家の買い手",
              "why": "Rhodes さんは Ritter さんの家を売る側を手伝っている。買い手は【5】や【8】で、家を見に来る人として出てくる。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "手紙の目的の1つは何か。",
          "correct": "【2】で近所の最近の住宅売買の概要を同封したと述べ、【3】に Based on these figures, I recommend an asking price of $415,000「この数字をもとに、売り出し価格は41万5千ドルをおすすめします」とある。家の値段をすすめることが手紙の目的の1つである。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "家の価格をすすめること"
            },
            {
              "label": "B",
              "jp": "木曜日の打ち合わせを設定すること",
              "why": "【1】の last Thursday は、もう済んだ打ち合わせ。これから会う日を決める手紙ではない。"
            },
            {
              "label": "C",
              "jp": "塗装のサービスを申し出ること",
              "why": "【6】で塗装業者を紹介できると書いているだけで、Rhodes さんの会社が塗装を請け負うのではない。"
            },
            {
              "label": "D",
              "jp": "新しい写真家を紹介すること",
              "why": "【7】の写真家は、売り出しの手順の中で写真を撮る人として出てくるだけ。紹介することが目的ではない。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "写真が撮影されたあと、何が起こると考えられるか。",
          "correct": "【7】に a photographer will take pictures of each room for the online listing「写真家がオンライン物件案内用に各部屋の写真を撮る」とある。写真はオンラインの物件案内に使うもので、【8】でも after the listing appears「案内が掲載されたあと」と続いている。写真のあとは、家がネット上で売りに出される。これを The home will be advertised online と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "玄関の扉が塗られる。",
              "why": "【5】の扉の塗装は【4】の Before the house goes on the market の手直しで、【7】の Once the work is done から分かるとおり撮影より前に済ませる作業。"
            },
            {
              "label": "B",
              "jp": "Ritter さんが売買の概要を受け取る。",
              "why": "【2】で、売買の概要はこの手紙にもう同封されている。"
            },
            {
              "label": "C",
              "jp": "Rhodes さんが木曜日に家を訪れる。",
              "why": "【1】の木曜日は、すでに済んだ打ち合わせの日。"
            },
            {
              "label": "D",
              "jp": "家がオンラインで宣伝される。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「これらの手直しは費用がわずかで済みますが、多くの場合、より高い申し出につながります。」",
          "correct": "入れる文は These changes「これらの手直し」で始まるので、直前に具体的な手直しが必要である。【5】の「玄関の扉を塗り直し、ポーチの照明を取り替える」の直後の [2] に置くと、その小さな手直しが安くて買い手の提示額を上げるという補足になる。さらに次の【6】の塗装業者の紹介にも自然につながる。よって、(B)が正解。 cost little「ほとんど費用がかからない」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の前は、同封した近所の売買の概要の話。These changes が指す手直しがまだ出てこない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3] の前の【7】は写真撮影の話。撮影は手直しではない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4] の前の【8】はオープンハウスの話。higher offers「より高い申し出」に引かれやすいが、These changes が受けるものがない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nReliance Home Insurance\nProtect What Matters Most\n\n【1】Choose the plan that fits your home and your budget.\n\n| Plan | Monthly cost | Water damage | Temporary housing |\n| 【2】Basic | $28 | Up to $5,000 | Not included |\n| 【3】Standard | $41 | Up to $20,000 | Up to 2 weeks |\n| 【4】Premium | $63 | Up to $50,000 | Up to 6 weeks |\n\n【5】Customers who pay for a full year in advance receive one month free. 【6】Homeowners who also have a car policy with us save 10 percent on their monthly home insurance cost. 【7】Coverage begins on the first day of the month after you sign up, and your first payment is made on that same day.\n\n【8】Get a quote in five minutes at www.reliancehome.com, or speak with one of our local agents at 800-555-0148.\n\n[DOCUMENT 2]\nTo: Adam Russell <adam.russell@mailbox.com>\nFrom: Paula Rowland <paula.rowland@mailbox.com>\nDate: September 12\nSubject: FW: Welcome to Reliance Home Insurance\n\nAdam,\n\n【9】I'm forwarding the message below. 【10】As we discussed, I signed us up for new home insurance on September 8. 【11】After the pipe in the basement broke last spring, the repair cost almost $15,000, so I chose the cheapest plan that would have covered it. 【12】Could you add the first payment date to our family calendar? 【13】I'll be traveling for work that week.\n\nPaula\n\n---------- Forwarded message ----------\nFrom: Reliance Home Insurance <service@reliancehome.com>\nDate: September 8\nSubject: Welcome to Reliance Home Insurance\n\nDear Ms. Rowland,\n\n【14】Thank you for choosing Reliance Home Insurance. 【15】Your policy number is RH-55731, and you have chosen to pay monthly. 【16】Because you also hold a car policy with us, your discount has been applied. 【17】Your policy documents will arrive by mail within ten days.",
      "bodyJp": "[文書1]\nReliance Home Insurance\nいちばん大切なものを守る\n\n【1】お住まいとご予算に合うプランをお選びください。\n\n| プラン | 月額 | 水による損害 | 仮住まい |\n| 【2】Basic | 28ドル | 5,000ドルまで | 含まれない |\n| 【3】Standard | 41ドル | 20,000ドルまで | 2週間まで |\n| 【4】Premium | 63ドル | 50,000ドルまで | 6週間まで |\n\n【5】1年分を前払いされたお客様は、1か月分が無料になります。【6】当社の自動車保険にもご加入の住宅所有者の方は、住宅保険の月額が10パーセント割引になります。【7】補償はお申し込みの翌月の1日に始まり、初回のお支払いも同じ日に行われます。\n\n【8】www.reliancehome.com で5分でお見積もりを出すか、800-555-0148 で地域の代理店の担当者にご相談ください。\n\n[文書2]\n宛先: Adam Russell <adam.russell@mailbox.com>\n差出人: Paula Rowland <paula.rowland@mailbox.com>\n日付: 9月12日\n件名: FW: Reliance Home Insurance へようこそ\n\nAdam へ\n\n【9】下のメッセージを転送します。【10】話し合ったとおり、9月8日に新しい住宅保険に申し込みました。【11】去年の春に地下室の配管が壊れたときは修理に1万5千ドル近くかかったので、それを補償できたはずのプランのうち、いちばん安いものを選びました。【12】初回の支払日を家族の予定表に書き込んでもらえる? 【13】その週は私は出張でいないので。\n\nPaula\n\n---------- 転送メッセージ ----------\n差出人: Reliance Home Insurance <service@reliancehome.com>\n日付: 9月8日\n件名: Reliance Home Insurance へようこそ\n\nRowland 様\n\n【14】Reliance Home Insurance をお選びいただき、ありがとうございます。【15】お客様の証券番号は RH-55731 で、お支払いは月払いをお選びいただきました。【16】当社の自動車保険にもご加入いただいているため、割引を適用いたしました。【17】保険証券の書類は、10日以内に郵送でお届けします。",
      "gloss": [
        {
          "w": "fit",
          "m": "~に合う"
        },
        {
          "w": "temporary housing",
          "m": "仮住まい"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "policy",
          "m": "保険契約、保険証券"
        },
        {
          "w": "coverage",
          "m": "補償(の範囲)"
        },
        {
          "w": "quote",
          "m": "見積もり"
        },
        {
          "w": "forward",
          "m": "(メールを)転送する"
        },
        {
          "w": "would have covered",
          "m": "(その場合は)補償できただろう",
          "star": "★仮定法過去完了。去年の配管の修理に、もしこの保険があったら足りたかどうかを考えている。"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "広告によると、客はどうすれば1か月分を無料にできるか。",
          "correct": "文書1の広告の【5】に Customers who pay for a full year in advance receive one month free「1年分を前払いした客は1か月分が無料になる」とある。pay for a full year in advance を paying for a year at once「1年分を一度に払う」と言い換えている。よって、(B)が正解。 at once「一度に」",
          "choices": [
            {
              "label": "A",
              "jp": "地域の代理店に電話することで",
              "why": "【8】の地域の代理店への電話は、相談や申し込みの方法として出てくるだけ。無料の月とは関係がない。"
            },
            {
              "label": "B",
              "jp": "1年分を一度に支払うことで"
            },
            {
              "label": "C",
              "jp": "自動車保険を加えることで",
              "why": "【6】で自動車保険にも入っている人が受けるのは、毎月の10パーセント割引。1か月無料とは別の特典である。"
            },
            {
              "label": "D",
              "jp": "オンラインで見積もりを取ることで",
              "why": "【8】のオンラインの見積もりは、5分でできるという案内。特典の条件ではない。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "広告の第1段落・1行目にある fits に最も意味が近いのは",
          "correct": "文書1の広告の【1】に Choose the plan that fits your home and your budget「住まいと予算に fit するプランを選んでください」とある。プランが住まいや予算に「合う、ふさわしい」という意味で使われているので、最も近いのは suits「~に合う」。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を補償する",
              "why": "保険の広告なので「補償する」に引かれやすいが、cover your budget「予算を補償する」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~を修理する",
              "why": "家の修理を連想させる語。プランが家や予算を「修理する」のではない。"
            },
            {
              "label": "C",
              "jp": "~に加わる",
              "why": "fit in「仲間に溶け込む」から連想させる語。プランが予算に「加わる」では意味をなさない。"
            },
            {
              "label": "D",
              "jp": "~に合う"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Rowland さんはなぜ Russell さんにメールを送ったのか。",
          "correct": "文書2のメールのうち、上の部分が Rowland さん自身の言葉で、下は保険会社からのメールを転送したもの。Rowland さんは【12】で Could you add the first payment date to our family calendar?「初回の支払日を家族の予定表に書き込んでもらえる?」と頼んでいる。予定表に日付を書き込むことを note a date「日付を書き留める」と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "配管を修理してもらうため",
              "why": "【11】の配管の話は、去年の春に壊れて修理が済んだこと。プランを選んだ理由として出てくるだけである。"
            },
            {
              "label": "B",
              "jp": "プランを選んでもらうため",
              "why": "【11】で、プランは Rowland さん自身がもう選んでいる(I chose the cheapest plan)。"
            },
            {
              "label": "C",
              "jp": "保険会社に電話してもらうため",
              "why": "保険会社への電話は頼んでいない。電話番号が出てくるのは文書1の広告の【8】である。"
            },
            {
              "label": "D",
              "jp": "日付を書き留めてもらうため"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Rowland さんは毎月いくら払うと考えられるか。",
          "correct": "3つの手がかりを組み合わせる。まず文書2の【11】で、去年の配管の修理は almost $15,000「1万5千ドル近く」かかり、それを補償できるいちばん安いプランを選んだとある。文書1の表で、水の被害を1万5千ドル分補償できるのは【3】の Standard(2万ドルまで)と【4】の Premium で、安いのは月41ドルの Standard。【2】の Basic は5千ドルまでなので足りない。次に、転送された保険会社のメールの【16】に、自動車保険にも入っているので割引を適用したとあり、広告の【6】でその割引は10パーセント。41ドルの10パーセント引きは 41×0.9=36.90 ドル。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "36ドル90セント"
            },
            {
              "label": "B",
              "jp": "41ドル",
              "why": "Standard の定価。【16】で自動車保険の割引が適用されているので、10パーセント引きになる。"
            },
            {
              "label": "C",
              "jp": "56ドル70セント",
              "why": "Premium(63ドル)の10パーセント引き。1万5千ドルを補償できる最も安いプランは Standard なので、Premium は選ばれていない。"
            },
            {
              "label": "D",
              "jp": "63ドル",
              "why": "Premium の定価。プランも割引も合わない。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Rowland さんの初回の支払いはいつ行われると考えられるか。",
          "correct": "文書2の【10】で、Rowland さんが申し込んだのは9月8日。文書1の広告の【7】に Coverage begins on the first day of the month after you sign up, and your first payment is made on that same day「補償は申し込みの翌月の1日に始まり、初回の支払いも同じ日に行われる」とある。9月の翌月の1日なので10月1日。よって、(D)が正解。 sign up「申し込む」",
          "choices": [
            {
              "label": "A",
              "jp": "9月8日",
              "why": "【10】の9月8日は申し込んだ日。支払いは翌月の1日である。"
            },
            {
              "label": "B",
              "jp": "9月12日",
              "why": "9月12日は、Rowland さんが Russell さんにメールを転送した日付。"
            },
            {
              "label": "C",
              "jp": "9月18日",
              "why": "【17】の within ten days から、9月8日の10日後として出せる日付。これは書類が郵送で届く期限で、支払日ではない。"
            },
            {
              "label": "D",
              "jp": "10月1日"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nVisitor Information\n\nwww.riverviewhospital.org/visitors\nHome | Patients | Visitors | Careers\n\n| Area | Visiting hours | Visitors per patient |\n| 【1】General wards | 10:00 A.M. – 8:00 P.M. | 3 |\n| 【2】Maternity ward | 2:00 P.M. – 8:00 P.M. | 2 |\n| 【3】Intensive care | 11:00 A.M. – 1:00 P.M. and 6:00 P.M. – 7:00 P.M. | 1 |\n| 【4】Children's ward | 9:00 A.M. – 9:00 P.M. | 2 |\n\nParking\n【5】The visitor garage on Hale Street charges $3 per hour, up to $15 per day. 【6】Visitors who stay longer than four hours may have their tickets stamped at the information desk in the main lobby. 【7】Stamped tickets are charged a flat rate of $8.\n\nOther Information\n【8】The cafeteria on the ground floor is open to visitors from 7:00 A.M. to 7:00 P.M. 【9】Flowers and plants are not permitted in intensive care.\n\n[DOCUMENT 2]\nRiverview Regional Hospital: Patient and Family Reviews\n\nPosted by: Jamal Rasheed\nDate: November 3\nRating: 4 out of 5 stars\n\n【10】My father spent a week at Riverview after heart surgery, first in intensive care and then in a general ward. 【11】The nurses on both floors were patient and kind, and they always explained his medicine clearly. 【12】My only complaint is about the visiting rules. 【13】On his first day, my sister and I drove two hours to see him, but we arrived at 1:30 P.M. 【14】I had to wait in the cafeteria for several hours before I was allowed in. 【15】I wish this information were easier to find on the hospital's Web site. 【16】Also, I spent five hours with my father on most days, but I did not learn about the parking discount until my last visit. 【17】As the manager of a hotel myself, I know how much small details matter to guests.",
      "bodyJp": "[文書1]\n面会のご案内\nwww.riverviewhospital.org/visitors\nホーム | 患者の皆様 | 面会の方 | 採用情報\n\n| 区域 | 面会時間 | 患者1人あたりの面会者数 |\n| 【1】一般病棟 | 午前10時~午後8時 | 3人 |\n| 【2】産科病棟 | 午後2時~午後8時 | 2人 |\n| 【3】集中治療室 | 午前11時~午後1時、午後6時~午後7時 | 1人 |\n| 【4】小児病棟 | 午前9時~午後9時 | 2人 |\n\n駐車場\n【5】Hale Street の面会者用駐車場は1時間3ドル、1日の上限は15ドルです。【6】4時間を超えて滞在される面会者は、正面ロビーの案内所で駐車券に押印を受けられます。【7】押印された駐車券は一律8ドルとなります。\n\nその他のご案内\n【8】1階の食堂は、面会者の方も午前7時から午後7時までご利用いただけます。【9】集中治療室には、花や植物を持ち込めません。\n\n[文書2]\nRiverview Regional Hospital: 患者とご家族のレビュー\n\n投稿者: Jamal Rasheed\n日付: 11月3日\n評価: 5つ星のうち4つ\n\n【10】父は心臓の手術のあと、Riverview に1週間入院しました。最初は集中治療室、その後は一般病棟でした。【11】どちらの階の看護師さんも辛抱強く親切で、いつも父の薬のことを分かりやすく説明してくれました。【12】唯一の不満は面会の決まりについてです。【13】父の入院初日、私は妹と車で2時間かけて会いに行きましたが、着いたのは午後1時30分でした。【14】私は食堂で数時間待ってから、ようやく面会を許されました。【15】この情報が病院のウェブサイトでもっと見つけやすければよかったのにと思います。【16】また、私はたいていの日に父のところで5時間過ごしましたが、駐車場の割引を知ったのは最後の面会の日でした。【17】私自身ホテルの支配人をしているので、ちょっとした点がお客様にとってどれほど大切かを知っています。",
      "gloss": [
        {
          "w": "ward",
          "m": "病棟"
        },
        {
          "w": "maternity",
          "m": "出産の、産科の"
        },
        {
          "w": "intensive care",
          "m": "集中治療(室)"
        },
        {
          "w": "garage",
          "m": "(屋内の)駐車場"
        },
        {
          "w": "stamp",
          "m": "~に押印する、判を押す"
        },
        {
          "w": "flat rate",
          "m": "一律料金"
        },
        {
          "w": "surgery",
          "m": "手術"
        },
        {
          "w": "patient",
          "m": "(形容詞)辛抱強い",
          "star": "★名詞の「患者」と同じつづり。The nurses ... were patient and kind では形容詞。"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "ウェブページによると、面会者はどうすれば駐車料金を安くできるか。",
          "correct": "文書1のウェブページの駐車場の欄、【6】に Visitors who stay longer than four hours may have their tickets stamped at the information desk「4時間を超えて滞在する面会者は、案内所で駐車券に押印を受けられる」とあり、【7】で Stamped tickets are charged a flat rate of $8「押印された駐車券は一律8ドル」と続く。押印で上限の15ドルより安くなるので、By having a ticket stamped が答えになる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午後7時前に帰ることで",
              "why": "午後7時は【8】の食堂が閉まる時刻。駐車料金とは関係がない。"
            },
            {
              "label": "B",
              "jp": "駐車券に押印を受けることで"
            },
            {
              "label": "C",
              "jp": "Hale Street に駐車することで",
              "why": "【5】の Hale Street は面会者用駐車場そのものの場所。ここに止めることは安くする方法ではない。"
            },
            {
              "label": "D",
              "jp": "正面入口を使うことで",
              "why": "【6】の main lobby は押印を受ける案内所がある場所。入口を使うだけでは安くならない。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "Rasheed さんは誰だと考えられるか。",
          "correct": "文書2のレビューの最後の【17】に As the manager of a hotel myself「私自身ホテルの支配人として」とある。ホテルの支配人なので、A hotel manager がそのまま当てはまる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "食堂の従業員",
              "why": "【14】の cafeteria は、Rasheed さんが面会を待った場所。働いている場所ではない。"
            },
            {
              "label": "B",
              "jp": "ホテルの支配人"
            },
            {
              "label": "C",
              "jp": "心臓外科医",
              "why": "【10】の heart surgery は、Rasheed さんの父親が受けた手術。Rasheed さんが執刀したのではない。"
            },
            {
              "label": "D",
              "jp": "看護師",
              "why": "【11】の nurses は、Rasheed さんがほめている病院の看護師たち。Rasheed さんは見舞いに来た家族である。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Rasheed さんは病院の何をほめているか。",
          "correct": "文書2のレビューの【11】に The nurses on both floors were patient and kind, and they always explained his medicine clearly「どちらの階の看護師も辛抱強く親切で、いつも父の薬のことを分かりやすく説明してくれた」とある。看護師(staff)が父親に分かりやすく説明したことを、How staff communicated with his father「スタッフの父親への伝え方」と言い換えている。よって、(A)が正解。 communicate「伝える、意思を通わせる」",
          "choices": [
            {
              "label": "A",
              "jp": "スタッフの父親への伝え方"
            },
            {
              "label": "B",
              "jp": "駐車場の場所",
              "why": "駐車場について書いているのは【16】の、割引を知るのが遅かったという不満。場所はほめていない。"
            },
            {
              "label": "C",
              "jp": "食堂の食べ物",
              "why": "【14】の食堂は待たされた場所として出てくるだけ。食べ物の感想はない。"
            },
            {
              "label": "D",
              "jp": "ウェブサイトの情報",
              "why": "【15】で、面会の情報がサイトで見つけにくいと不満を述べている。ほめているのではない。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Rasheed さんは入院初日、何時に父親との面会を許されたと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のレビューの【10】で、父親は最初 intensive care「集中治療室」にいたので、入院初日は集中治療室の面会時間に従う。文書1の表の【3】で、集中治療室の面会は午前11時~午後1時と午後6時~午後7時。【13】で着いたのは午後1時30分で、昼の枠はもう終わっている。【14】で数時間待ってから許されたとあるので、次の枠が始まる午後6時に面会できたと考えられる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午後1時30分",
              "why": "【13】の到着時刻。一般病棟の面会時間(午前10時から)で考えると選んでしまうが、初日の父親は集中治療室にいた。"
            },
            {
              "label": "B",
              "jp": "午後2時",
              "why": "【2】の産科病棟の面会が始まる時刻。父親のいた区域ではない。"
            },
            {
              "label": "C",
              "jp": "午後6時"
            },
            {
              "label": "D",
              "jp": "午後7時",
              "why": "【3】の集中治療室の夕方の枠が終わる時刻。面会を許されたのは枠の始まりである。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "Rasheed さんは、たいていの日に駐車料金をいくら払ったと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のレビューの【16】に、たいていの日は父親のところで five hours「5時間」過ごしたが、駐車場の割引を知ったのは最後の面会の日だったとある。文書1の【5】で駐車料金は1時間3ドル、1日の上限は15ドルなので、5時間では 3×5=15 ドル。4時間を超えているので押印を受ければ【7】の一律8ドルで済んだが、たいていの日は割引を知らずに15ドルを払っていたことになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "3ドル",
              "why": "【5】の1時間あたりの料金。5時間いたので、これだけでは済まない。"
            },
            {
              "label": "B",
              "jp": "8ドル",
              "why": "【7】の押印を受けたときの一律料金。【16】で割引を知ったのは最後の日なので、たいていの日には使えていない。"
            },
            {
              "label": "C",
              "jp": "12ドル",
              "why": "4時間分(3×4)の料金。滞在は5時間である。"
            },
            {
              "label": "D",
              "jp": "15ドル"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nRevive Fitness Center\nSummer Membership Sale\n\n【1】Join before June 30 and pay no registration fee (normally $50)!\n\n| Plan | Monthly fee | Includes |\n| 【2】Gym Only | $35 | Weight room and exercise machines |\n| 【3】Gym + Pool | $48 | Everything in Gym Only, plus the indoor pool |\n| 【4】All Access | $60 | Everything in Gym + Pool, plus all group classes, including yoga and cycling |\n\n【5】Personal training sessions can be added to any plan for $30 each. 【6】Members can also buy water bottles, towels, and bags with our logo at the front desk or in our online store. 【7】Any member who refers a friend receives one free month when that friend joins. 【8】Members may change plans at any time, and the new fee starts with the next monthly payment.\n\n[DOCUMENT 2]\nRevive Fitness Center Online Store\nOrder Confirmation\n\nOrder number: 40027\n【9】Order date: July 3\nMember: Olivia Quintero\n【10】Current plan: Gym + Pool\n\n| Item | Quantity | Price |\n| 【11】Water bottle | 2 | $24.00 |\n| 【12】Gym towel | 1 | $15.00 |\n| 【13】Personal training session | 2 | $60.00 |\n| 【14】Total | | $99.00 |\n\n【15】Pickup: Front desk, available from July 7\n\n[DOCUMENT 3]\nTo: members@revivefitness.com\nFrom: Olivia Quintero <oquintero@fastmail.com>\nDate: July 10\nSubject: Order 40027\n\nHello,\n\n【16】I picked up my order yesterday, but one of the bottles was cracked, so I left it with the staff at the front desk. 【17】Could you send me a new one, or let me know when I can collect it?\n\n【18】I would also like to change my membership. 【19】When I joined in June, I did not expect to enjoy the yoga classes at my sister's gym so much. 【20】I would like to take them here instead, so please move me to the plan that includes them. 【21】A coworker of mine is also thinking of joining, and I have given her your brochure.\n\nThank you,\nOlivia Quintero",
      "bodyJp": "[文書1]\nRevive Fitness Center\n夏の会員セール\n\n【1】6月30日までにご入会いただくと、登録料(通常50ドル)が不要です!\n\n| プラン | 月会費 | 内容 |\n| 【2】Gym Only | 35ドル | ウェイトルームと運動マシン |\n| 【3】Gym + Pool | 48ドル | Gym Only のすべてに加え、屋内プール |\n| 【4】All Access | 60ドル | Gym + Pool のすべてに加え、ヨガやサイクリングを含むすべてのグループレッスン |\n\n【5】パーソナルトレーニングは、どのプランにも1回30ドルで追加できます。【6】会員の方は、当センターのロゴ入りの水筒、タオル、バッグを受付またはオンラインストアでお買い求めいただけます。【7】友人を紹介された会員の方には、その友人がご入会された時点で1か月分を無料にいたします。【8】会員の方はいつでもプランを変更でき、新しい会費は次回の月々のお支払いから適用されます。\n\n[文書2]\nRevive Fitness Center オンラインストア\nご注文確認\n\n注文番号: 40027\n【9】注文日: 7月3日\n会員: Olivia Quintero\n【10】現在のプラン: Gym + Pool\n\n| 品目 | 数量 | 価格 |\n| 【11】水筒 | 2 | 24.00ドル |\n| 【12】ジム用タオル | 1 | 15.00ドル |\n| 【13】パーソナルトレーニング | 2 | 60.00ドル |\n| 【14】合計 | | 99.00ドル |\n\n【15】お受け取り: 受付、7月7日から可能\n\n[文書3]\n宛先: members@revivefitness.com\n差出人: Olivia Quintero <oquintero@fastmail.com>\n日付: 7月10日\n件名: 注文 40027\n\nこんにちは。\n\n【16】昨日注文の品を受け取りましたが、水筒の1本にひびが入っていたので、受付のスタッフに預けてきました。【17】新しいものを送っていただくか、いつ受け取りに行けるかを教えていただけますか。\n\n【18】また、会員のプランを変更したいと思っています。【19】6月に入会したときは、姉の通うジムのヨガのレッスンをこんなに楽しめるとは思っていませんでした。【20】それをこちらで受けたいので、ヨガのレッスンが含まれるプランに変更してください。【21】私の同僚も入会を考えていて、彼女にはそちらのパンフレットを渡してあります。\n\nよろしくお願いします。\nOlivia Quintero",
      "gloss": [
        {
          "w": "registration fee",
          "m": "登録料、入会金"
        },
        {
          "w": "refer",
          "m": "(人を)紹介する"
        },
        {
          "w": "quantity",
          "m": "数量"
        },
        {
          "w": "pickup",
          "m": "受け取り"
        },
        {
          "w": "cracked",
          "m": "ひびの入った"
        },
        {
          "w": "collect",
          "m": "~を受け取りに行く"
        },
        {
          "w": "brochure",
          "m": "パンフレット"
        },
        {
          "w": "waive",
          "m": "(料金などを)免除する",
          "star": "★設問186の選択肢に出る語。本文の pay no registration fee を言い換えている。"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "広告によると、6月30日までに入会する人には何が提供されるか。",
          "correct": "文書1の広告の【1】に Join before June 30 and pay no registration fee (normally $50)「6月30日までに入会すれば、登録料(通常50ドル)を払わなくてよい」とある。登録料が要らないことを、A waived sign-up fee「免除される登録料」と言い換えている。registration fee と sign-up fee は同じもの。よって、(B)が正解。 waive「~を免除する」",
          "choices": [
            {
              "label": "A",
              "jp": "無料の水筒",
              "why": "【6】の水筒はロゴ入りの売り物。文書2の注文確認でも1本12ドルで買われている。"
            },
            {
              "label": "B",
              "jp": "免除される登録料"
            },
            {
              "label": "C",
              "jp": "無料のトレーニング1回",
              "why": "【5】のパーソナルトレーニングは1回30ドルの有料。無料になる話はない。"
            },
            {
              "label": "D",
              "jp": "無料の会員期間1か月",
              "why": "【7】の1か月無料は、友人を紹介してその友人が入会したときの特典。6月30日までの入会とは関係がない。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "注文確認書から何が分かるか。",
          "correct": "文書2の注文確認書の【15】に Pickup: Front desk, available from July 7「お受け取り: 受付、7月7日から可能」とある。品物はセンターの受付で受け取るので、The items will be collected at the center「品物はセンターで受け取られる」と言い換えている。よって、(C)が正解。 collect「~を受け取る」",
          "choices": [
            {
              "label": "A",
              "jp": "注文は7月3日に届けられた。",
              "why": "【9】の7月3日は注文日。受け取りは7月7日からで、しかも配達ではなく受付での受け取り。"
            },
            {
              "label": "B",
              "jp": "注文にはタオルが3枚含まれていた。",
              "why": "【12】のタオルの数量は1。2つの水筒と取り違えても3にはならない。"
            },
            {
              "label": "C",
              "jp": "品物はセンターで受け取られる。"
            },
            {
              "label": "D",
              "jp": "送料は15ドルだった。",
              "why": "【12】の15ドルはタオル1枚の値段。受付で受け取るので、送料はかかっていない。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Quintero さんの月会費はいくら上がると考えられるか。",
          "correct": "3つの文書を組み合わせる問題。文書2の【10】で、Quintero さんの今のプランは Gym + Pool で、文書1の表の【3】で月48ドル。文書3のメールの【20】で、ヨガのレッスンが含まれるプランへの変更を頼んでいる。文書1の【4】で、ヨガを含むのは All Access の月60ドル。差は 60-48=12 ドル。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "12ドル"
            },
            {
              "label": "B",
              "jp": "13ドル",
              "why": "Gym Only(35ドル)と Gym + Pool(48ドル)の差。今のプランは Gym + Pool で、ヨガを含む All Access に移る。"
            },
            {
              "label": "C",
              "jp": "25ドル",
              "why": "Gym Only から All Access に移った場合の差(60-35)。【10】で今のプランは Gym Only ではない。"
            },
            {
              "label": "D",
              "jp": "30ドル",
              "why": "【5】のパーソナルトレーニング1回の値段。月会費の差ではない。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Quintero さんについて何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメールの【19】に When I joined in June「6月に入会したとき」とある。文書1の広告の【1】には、6月30日までに入会すれば登録料が要らないとある。6月中に入会した Quintero さんは、登録料を払っていないと考えられる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "無料の1か月を受け取った。",
              "why": "【7】の無料の1か月は、紹介した友人が入会したときの特典。【21】で同僚は入会を考えているところで、まだ入会していない。"
            },
            {
              "label": "B",
              "jp": "Revive でヨガのレッスンを受けている。",
              "why": "【19】でヨガを受けているのは姉のジム。【20】で、これから Revive で受けたいと頼んでいる段階である。"
            },
            {
              "label": "C",
              "jp": "受付で働いている。",
              "why": "【16】の受付は、ひびの入った水筒を預けてきた場所。働いているのではない。"
            },
            {
              "label": "D",
              "jp": "登録料を払わなかった。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Quintero さんはセンターに何をするよう頼んでいるか。",
          "correct": "文書3のメールの【16】で、水筒の1本にひびが入っていたので受付に預けたと書き、【17】で Could you send me a new one, or let me know when I can collect it?「新しいものを送るか、いつ受け取りに行けるか教えてほしい」と頼んでいる。ひびの入った水筒を新しいものと取り替えることを、Replace a damaged item「傷んだ品を交換する」と言い換えている。よって、(A)が正解。 damaged「傷んだ」",
          "choices": [
            {
              "label": "A",
              "jp": "傷んだ品を交換すること"
            },
            {
              "label": "B",
              "jp": "トレーニングの代金を返すこと",
              "why": "文書2の【13】でトレーニングを買っているが、払い戻しは頼んでいない。"
            },
            {
              "label": "C",
              "jp": "注文の品を自宅に届けること",
              "why": "【16】で注文の品はもう受付で受け取っている。【17】の send me a new one は割れた水筒1本の代わりについての話で、注文全体を届けてほしいのではない。"
            },
            {
              "label": "D",
              "jp": "同僚に連絡すること",
              "why": "【21】で同僚にはパンフレットを自分で渡したと書いている。センターに連絡を頼んではいない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nTo: All Festival Volunteers\nFrom: Diana Rocha, Volunteer Coordinator\nDate: June 2\nSubject: Shift sign-up\n\n【1】Thank you for volunteering at this year's Red Lake Music Festival, which runs from Friday, July 18, to Sunday, July 20. 【2】The available shifts are listed in the attached table. 【3】Please sign up for your shifts on our volunteer page by June 20.\n\n【4】Volunteers who work at least two shifts will receive a festival T-shirt and a pass to the concert on the final night. 【5】Those who work three or more shifts will also receive free parking for the entire weekend. 【6】If you need to trade a shift, please find another volunteer to take it and e-mail me both names by July 11. 【7】Every shift begins with a 15-minute briefing at the volunteer tent, so please arrive on time.\n\n[DOCUMENT 2]\nVolunteer Shifts\n\n| Shift | Date | Time | Area |\n| 【8】A | Friday, July 18 | 4:00 P.M. – 9:00 P.M. | Ticket gate |\n| 【9】B | Saturday, July 19 | 10:00 A.M. – 3:00 P.M. | Information booth |\n| 【10】C | Saturday, July 19 | 3:00 P.M. – 8:00 P.M. | Food court |\n| 【11】D | Sunday, July 20 | 12:00 P.M. – 5:00 P.M. | Ticket gate |\n| 【12】E | Sunday, July 20 | 5:00 P.M. – 10:00 P.M. | Main stage |\n\n[DOCUMENT 3]\nTo: Diana Rocha\nFrom: Samuel Ramos\nDate: July 8\nSubject: Shift trade\n\nDear Ms. Rocha,\n\n【13】I signed up for two shifts, B and D. 【14】However, I have just learned that my son's graduation ceremony will be held on the morning of Saturday, July 19. 【15】Lucy Ricci, who is also volunteering, has kindly agreed to work my Saturday shift. 【16】In return, I will take her shift on the same day, which starts right when mine would have ended. 【17】My Sunday shift will stay the same.\n\n【18】This will be my second year at the festival, and I am looking forward to it.\n\nBest regards,\nSamuel Ramos",
      "bodyJp": "[文書1]\n宛先: 祭りのボランティアの皆さん\n差出人: Diana Rocha、ボランティア担当\n日付: 6月2日\n件名: シフトの申し込み\n\n【1】7月18日(金)から7月20日(日)まで開かれる今年の Red Lake Music Festival で、ボランティアをしてくださりありがとうございます。【2】受け付けているシフトは、添付の表のとおりです。【3】6月20日までに、ボランティアのページでシフトに申し込んでください。\n\n【4】2つ以上のシフトで働いたボランティアには、祭りの T シャツと、最終日の夜のコンサートの入場券を差し上げます。【5】3つ以上のシフトで働いた方には、さらに週末全体の駐車場を無料にします。【6】シフトを交換する必要がある場合は、代わりに入ってくれるボランティアを自分で見つけ、7月11日までに両方の名前を私にメールで知らせてください。【7】どのシフトもボランティアのテントでの15分の説明から始まりますので、時間どおりに来てください。\n\n[文書2]\nボランティアのシフト\n| シフト | 日付 | 時間 | 担当場所 |\n| 【8】A | 7月18日(金) | 午後4時~午後9時 | 入場口 |\n| 【9】B | 7月19日(土) | 午前10時~午後3時 | 案内所 |\n| 【10】C | 7月19日(土) | 午後3時~午後8時 | フードコート |\n| 【11】D | 7月20日(日) | 午後12時~午後5時 | 入場口 |\n| 【12】E | 7月20日(日) | 午後5時~午後10時 | メインステージ |\n\n[文書3]\n宛先: Diana Rocha\n差出人: Samuel Ramos\n日付: 7月8日\n件名: シフトの交換\n\nRocha 様\n\n【13】私は B と D の2つのシフトに申し込みました。【14】ところが、息子の卒業式が7月19日(土)の午前に行われると知ったばかりです。【15】同じくボランティアをしている Lucy Ricci さんが、私の土曜のシフトに入ることを快く引き受けてくれました。【16】そのお返しに、私は同じ日の彼女のシフトに入ります。彼女のシフトは、ちょうど私のシフトが終わるはずだった時刻に始まります。【17】日曜のシフトは変わりません。\n\n【18】祭りに参加するのは今年で2年目になり、楽しみにしています。\n\nよろしくお願いします。\nSamuel Ramos",
      "gloss": [
        {
          "w": "volunteer",
          "m": "ボランティア(をする)"
        },
        {
          "w": "coordinator",
          "m": "担当者、取りまとめ役"
        },
        {
          "w": "sign up for ~",
          "m": "~に申し込む"
        },
        {
          "w": "trade",
          "m": "~を交換する"
        },
        {
          "w": "briefing",
          "m": "(事前の)説明、打ち合わせ"
        },
        {
          "w": "graduation ceremony",
          "m": "卒業式"
        },
        {
          "w": "in return",
          "m": "お返しに"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "メモによると、ボランティアは各シフトの始めに何をしなければならないか。",
          "correct": "文書1のメモの【7】に Every shift begins with a 15-minute briefing at the volunteer tent「どのシフトもボランティアのテントでの15分の説明から始まる」とある。15分の briefing を a short meeting「短い会合」と言い換えている。よって、(D)が正解。 briefing「事前説明」",
          "choices": [
            {
              "label": "A",
              "jp": "担当者にメールを送る",
              "why": "【6】のメールは、シフトを交換するときに7月11日までに送るもの。毎回のシフトの始めにすることではない。"
            },
            {
              "label": "B",
              "jp": "祭りの T シャツを受け取る",
              "why": "【4】の T シャツは、2つ以上のシフトで働いた人がもらうもの。シフトの始めの決まりではない。"
            },
            {
              "label": "C",
              "jp": "指定の場所に駐車する",
              "why": "【5】の駐車の話は、3つ以上働いた人への無料の特典。指定の場所に止める決まりではない。"
            },
            {
              "label": "D",
              "jp": "短い会合に出る"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Ramos さんは何を受け取ると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメールの【13】で Ramos さんは2つのシフトに申し込み、【15】【16】で土曜のシフトを Ricci さんのものと交換し、【17】で日曜はそのままとしている。交換したあとも、働くのは土曜と日曜の計2つ。文書1のメモの【4】では、2つ以上働いた人に T シャツと a pass to the concert on the final night「最終日の夜のコンサートの入場券」が渡される。【1】で祭りの最終日は7月20日(日)なので、日曜のコンサートの入場券になる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "週末の無料駐車",
              "why": "【5】の無料駐車は、3つ以上のシフトで働く人の特典。Ramos さんは2つである。"
            },
            {
              "label": "B",
              "jp": "日曜のコンサートの入場券"
            },
            {
              "label": "C",
              "jp": "金曜のコンサートの入場券",
              "why": "【1】で金曜の7月18日は祭りの初日。入場券がもらえるのは最終日の夜のコンサートである。"
            },
            {
              "label": "D",
              "jp": "シフトの報酬",
              "why": "ボランティアなので、お金が払われるとはどこにも書かれていない。もらえるのは T シャツと入場券である。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Ramos さんの土曜のシフトは何時に始まるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメールの【13】で、Ramos さんがもともと申し込んだ土曜のシフトは B。文書2の表の【9】で、シフト B は午前10時から午後3時まで。【16】で、代わりに入る Ricci さんのシフトは on the same day, which starts right when mine would have ended「同じ日の、ちょうど私のシフトが終わるはずだった時刻に始まるシフト」なので、土曜の午後3時に始まるシフト C(【10】)になる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午前10時",
              "why": "手放したほうのシフト B の開始時刻。【14】の卒業式と重なるので、交換した。"
            },
            {
              "label": "B",
              "jp": "午後3時"
            },
            {
              "label": "C",
              "jp": "午後4時",
              "why": "【8】のシフト A の開始時刻。シフト A は金曜で、土曜のシフトではない。"
            },
            {
              "label": "D",
              "jp": "午後5時",
              "why": "【11】【12】で日曜のシフト D が終わり、シフト E が始まる時刻。土曜の話ではない。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Ramos さんは日曜日にどこで働くと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメールの【13】で Ramos さんが申し込んだのは B と D で、【17】に My Sunday shift will stay the same「日曜のシフトは変わらない」とある。日曜のシフトは D のまま。文書2の表の【11】で、シフト D の担当場所は Ticket gate「入場口」。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "入場口で"
            },
            {
              "label": "B",
              "jp": "案内所で",
              "why": "【9】の案内所はシフト B の場所。土曜の朝のシフトで、Ramos さんが手放したほう。"
            },
            {
              "label": "C",
              "jp": "フードコートで",
              "why": "【10】のフードコートはシフト C の場所。Ramos さんが土曜に新しく入るシフトで、日曜ではない。"
            },
            {
              "label": "D",
              "jp": "メインステージで",
              "why": "【12】のメインステージは日曜のシフト E の場所。Ramos さんの日曜のシフトは D である。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Ramos さんについて何が示されているか。",
          "correct": "文書3のメールの【18】に This will be my second year at the festival「祭りに参加するのは今年で2年目になる」とある。2年目なので、前の年にもこの祭りでボランティアをしたことが分かる。これを He has volunteered at the festival before と言い換えている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "今年の夏に卒業する。",
              "why": "【14】の graduation ceremony は息子の卒業式。Ramos さん本人が卒業するのではない。"
            },
            {
              "label": "B",
              "jp": "無料の駐車場を受けられる。",
              "why": "文書1の【5】で無料駐車は3つ以上働く人の特典。Ramos さんは交換したあとも2つのシフトである。"
            },
            {
              "label": "C",
              "jp": "以前にもこの祭りでボランティアをしたことがある。"
            },
            {
              "label": "D",
              "jp": "金曜日に働くことを申し出た。",
              "why": "【13】で申し込んだのは土曜の B と日曜の D。金曜のシフト A の話は出てこない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nThe Raleigh Courier\nYour Local News, Your Way\n\n【1】For more than 80 years, the Courier has covered the people and events that shape our city. 【2】Choose the subscription that suits you best.\n\n| Option | What you receive | Monthly price |\n| 【3】Digital | Unlimited access to our Web site and app | $12 |\n| 【4】Weekend | Saturday and Sunday print editions, plus digital access | $16 |\n| 【5】Complete | Print edition every day of the week | $22 |\n\n【6】Print editions mailed to addresses outside Raleigh cost an additional $6 per month. 【7】Our free newsroom tour, held at 10:00 A.M. on the first Tuesday of every month, is open only to Complete subscribers. 【8】All subscribers receive our weekly e-mail newsletter.\n\n【9】To subscribe or change your option, visit www.raleighcourier.com/subscribe or call 919-555-0163.\n\n[DOCUMENT 2]\nTo: subscriptions@raleighcourier.com\nFrom: Teresa Rasmussen <trasmussen@northmail.com>\nDate: March 4\nSubject: Account 72190\n\nHello,\n\n【10】I have subscribed to your paper for twelve years, and I read the print edition with my coffee every morning before work. 【11】Next month, my company is sending me to its office in Charlotte for six months. 【12】Since I won't be home to receive the paper, I would like to switch to an option that I can read online. 【13】However, my husband will stay here in Raleigh, and he would still like a paper to read on weekends. 【14】Could you please make this change starting April 1?\n\nThank you,\nTeresa Rasmussen\n\n[DOCUMENT 3]\nNewsroom Tour\nTell us what you think!\n\nName: Farid Qasim\n【15】Tour date: May 5\n\n【16】I have read the Courier since I was a boy, so it was a real pleasure to see where it is made. 【17】Our guide, Ms. Quayle, writes the Saturday sports column, and she patiently answered every question my grandson asked. 【18】My only suggestion is to offer the tour later in the day as well. 【19】My wife works until five, so she was not able to join us.",
      "bodyJp": "[文書1]\nThe Raleigh Courier\nあなたの地元のニュースを、あなたの読み方で\n\n【1】Courier は80年以上にわたり、この町をつくる人々や出来事を伝えてきました。【2】ご自分にいちばん合う購読プランをお選びください。\n\n| プラン | お届けするもの | 月額 |\n| 【3】Digital | ウェブサイトとアプリが読み放題 | 12ドル |\n| 【4】Weekend | 土曜と日曜の紙面、さらに電子版 | 16ドル |\n| 【5】Complete | 毎日の紙面 | 22ドル |\n\n【6】Raleigh 市外の住所に郵送する紙面は、月6ドルの追加料金がかかります。【7】毎月第1火曜日の午前10時に行う編集室の無料見学は、Complete の購読者の方だけが参加できます。【8】すべての購読者に、週1回のメールマガジンをお届けします。\n\n【9】購読のお申し込みやプランの変更は、www.raleighcourier.com/subscribe をご覧いただくか、919-555-0163 にお電話ください。\n\n[文書2]\n宛先: subscriptions@raleighcourier.com\n差出人: Teresa Rasmussen <trasmussen@northmail.com>\n日付: 3月4日\n件名: アカウント 72190\n\nこんにちは。\n\n【10】私は12年間そちらの新聞を購読していて、毎朝出勤前にコーヒーを飲みながら紙面を読んでいます。【11】来月、会社から Charlotte の事務所に6か月間行くことになりました。【12】家で新聞を受け取れなくなるので、オンラインで読めるプランに切り替えたいと思います。【13】ただ、夫はここ Raleigh に残り、週末に読む新聞は引き続きほしいと言っています。【14】4月1日から、この変更をしていただけますか。\n\nよろしくお願いします。\nTeresa Rasmussen\n\n[文書3]\n編集室見学\nご感想をお聞かせください!\n\nお名前: Farid Qasim\n【15】見学日: 5月5日\n\n【16】子どものころから Courier を読んできたので、新聞が作られている場所を見られて本当にうれしかったです。【17】案内してくださった Quayle さんは土曜のスポーツコラムを書いている方で、孫のどの質問にも辛抱強く答えてくれました。【18】ひとつだけ提案するなら、もっと遅い時間にも見学を開いてほしいということです。【19】妻は5時まで働いているので、一緒に来られませんでした。",
      "gloss": [
        {
          "w": "cover",
          "m": "(ニュースとして)~を報道する"
        },
        {
          "w": "shape",
          "m": "~を形づくる"
        },
        {
          "w": "subscription",
          "m": "(定期)購読"
        },
        {
          "w": "print edition",
          "m": "紙面版、紙の新聞"
        },
        {
          "w": "newsroom",
          "m": "編集室"
        },
        {
          "w": "switch to ~",
          "m": "~に切り替える"
        },
        {
          "w": "column",
          "m": "コラム、(新聞の)欄"
        },
        {
          "w": "patiently",
          "m": "辛抱強く"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "Courier について何が示されているか。",
          "correct": "文書1のパンフレットの【1】に For more than 80 years, the Courier has covered the people and events that shape our city「Courier は80年以上にわたり、この町をつくる人々や出来事を伝えてきた」とある。80年以上を for decades「何十年もの間」と言い換えている。よって、(C)が正解。 decade「10年間」",
          "choices": [
            {
              "label": "A",
              "jp": "最近、編集室を移転した。",
              "why": "【7】に編集室の見学の話はあるが、移転したとはどこにも書かれていない。"
            },
            {
              "label": "B",
              "jp": "週末にだけ印刷されている。",
              "why": "【4】の Weekend は選べるプランの1つ。【5】の Complete では毎日の紙面が届くので、毎日印刷されている。"
            },
            {
              "label": "C",
              "jp": "何十年も発行されている。"
            },
            {
              "label": "D",
              "jp": "メールマガジンが有料である。",
              "why": "【8】で、メールマガジンはすべての購読者に届く。別料金がかかるとは書かれていない。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Rasmussen さんは現在、毎月いくら払っているか。",
          "correct": "2つの文書を組み合わせる問題。文書2のメールの【10】で、Rasmussen さんは every morning「毎朝」紙面を読んでいる。文書1の表で、毎日の紙面が届くのは【5】の Complete で月22ドル。【13】で今は Raleigh の家に住んでいるので、【6】の市外への郵送の追加料金6ドルはかからない。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "12ドル",
              "why": "【3】の Digital の料金。Rasmussen さんがこれから切り替えたいオンラインのプランで、今のプランではない。"
            },
            {
              "label": "B",
              "jp": "16ドル",
              "why": "【4】の Weekend の料金。土日の紙面だけなので、毎朝読んでいる今のプランとは合わない。"
            },
            {
              "label": "C",
              "jp": "22ドル"
            },
            {
              "label": "D",
              "jp": "28ドル",
              "why": "Complete に【6】の市外への郵送料6ドルを足した額。Rasmussen さんの家は Raleigh にあるので、追加料金はかからない。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "Rasmussen さんはなぜ家を離れるのか。",
          "correct": "文書2のメールの【11】に my company is sending me to its office in Charlotte for six months「会社が私を Charlotte の事務所に6か月間行かせる」とある。会社の命令で別の町の事務所で働くことを、She will be working in another city と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "編集室を見学する。",
              "why": "編集室の見学は文書3の Qasim さんのカードの話。Rasmussen さんとは関係がない。"
            },
            {
              "label": "B",
              "jp": "夫と一緒に引っ越す。",
              "why": "【13】に my husband will stay here in Raleigh とあり、夫は残る。"
            },
            {
              "label": "C",
              "jp": "長い休暇を取る。",
              "why": "6か月離れるのは仕事のため。休暇の話は出てこない。"
            },
            {
              "label": "D",
              "jp": "別の町で働く。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "Qasim さんについて何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書3は編集室見学の感想カードで、Qasim さんは【15】の5月5日に見学している。文書1のパンフレットの【7】で、編集室の無料見学に参加できるのは only to Complete subscribers「Complete の購読者だけ」。【5】で Complete は Print edition every day of the week「毎日の紙面」が届くプランである。見学に参加した Qasim さんは Complete の購読者で、毎日紙の新聞を受け取っていると考えられる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "夕方に見学した。",
              "why": "【7】で見学は午前10時。【18】【19】で、もっと遅い時間にもしてほしいと提案しているのは、夕方の見学が今はないからである。"
            },
            {
              "label": "B",
              "jp": "Courier で働いている。",
              "why": "【17】で Courier で働いているのは、案内役でコラムを書いている Quayle さん。Qasim さんは子どものころからの読者である。"
            },
            {
              "label": "C",
              "jp": "毎日、紙面を受け取っている。"
            },
            {
              "label": "D",
              "jp": "電子版だけを読んでいる。",
              "why": "【7】で見学に招かれるのは Complete の購読者。【3】の Digital だけの購読者は招待の対象に入っていない。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Qasim さんは何を提案しているか。",
          "correct": "文書3のカードの【18】に My only suggestion is to offer the tour later in the day as well「ひとつだけの提案は、もっと遅い時間にも見学を開くこと」とあり、【19】でその理由として、妻が5時まで働いていて来られなかったと書いている。offer the tour later in the day を Holding the tour at a later time と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "見学を短くすること",
              "why": "見学の長さについての不満は書かれていない。提案は時間帯のことである。"
            },
            {
              "label": "B",
              "jp": "もっと遅い時間に見学を開くこと"
            },
            {
              "label": "C",
              "jp": "スポーツのニュースを増やすこと",
              "why": "【17】の sports column は、案内役の Quayle さんが書いている欄として出てくるだけ。"
            },
            {
              "label": "D",
              "jp": "子どもが見学に参加できるようにすること",
              "why": "【17】で孫は一緒に見学し、質問もしている。子どもはすでに参加できている。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_20;
