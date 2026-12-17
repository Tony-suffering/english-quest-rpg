/**
 * TOEIC(R) L&R 形式 模試 15 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 15
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_15: ToeicExplain = {
  "id": "toeic-test-15",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "mechanic",
          "m": "整備士"
        },
        {
          "w": "replace",
          "m": "~を交換する"
        },
        {
          "w": "part",
          "m": "部品"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Huang さんは整備士たちに、部品を交換する前に自分に電話するよう頼んだ。",
          "correct": "選択肢は人称代名詞 she のさまざまな形。空所は to call「~に電話する」の目的語にあたるので、目的格が入る。電話をかける相手は、頼んだ本人の Ms. Huang。目的格の her を入れると「部品を交換する前に彼女に電話するよう、整備士たちに頼んだ」となり、形も意味も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼女に、彼女を(目的格)"
            },
            {
              "label": "B",
              "jp": "彼女は(主格)",
              "why": "主格。call の目的語の位置には置けない。"
            },
            {
              "label": "C",
              "jp": "彼女のもの(所有代名詞)",
              "why": "「彼女のもの」に電話することになり、意味が通らない。"
            },
            {
              "label": "D",
              "jp": "彼女自身(再帰代名詞)",
              "why": "Ms. Huang 本人を指すので選びたくなる。しかし to call の意味上の主語は the mechanics で、再帰代名詞は主語と同じ人を指すときに使う。herself では整備士とは別人の Ms. Huang を指せない。"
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
          "w": "catalog",
          "m": "カタログ"
        },
        {
          "w": "organize",
          "m": "~を整理する、まとめる"
        },
        {
          "w": "age group",
          "m": "年齢層"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "Happy Day Toys の新しいカタログは、年齢層ごとにわかりやすく整理されている。",
          "correct": "選択肢は clear の派生語と変化形。空所は be動詞 is と過去分詞 organized の間にある。is organized「整理されている」で受け身の形はもうできているので、空所には過去分詞を修飾する副詞が入る。clearly「はっきりと、わかりやすく」を入れると「年齢層ごとにわかりやすく整理されている」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "明確な(形容詞)",
              "why": "is clear「明確だ」と読んで選びたくなるが、後ろの organized とつながらない。過去分詞を修飾できるのは副詞。"
            },
            {
              "label": "B",
              "jp": "はっきりと(副詞)"
            },
            {
              "label": "C",
              "jp": "より明確な(形容詞の比較級)",
              "why": "形容詞の比較級。than も無く、organized を修飾できない。"
            },
            {
              "label": "D",
              "jp": "明快さ(名詞)",
              "why": "名詞。is と organized の間に名詞は入らない。"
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
          "w": "tripod",
          "m": "三脚"
        },
        {
          "w": "be popular with ~",
          "m": "~に人気がある"
        },
        {
          "w": "fit into ~",
          "m": "~に収まる"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "そのコンパクトな三脚は、リュックサックに楽に収まるので、旅行者に人気がある。",
          "correct": "選択肢は全て形容詞で、どれも tripod の前に置ける。形では決まらないので、because 以下の理由を見る。人気の理由は「リュックサックに楽に収まる」ことなので、空所には大きさに関わる語が入る。compact「小型の、かさばらない」を入れると、理由とつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "高価な",
              "why": "値段の話で、リュックに収まる理由にならない。高いことは人気の理由としても向きが逆。"
            },
            {
              "label": "B",
              "jp": "小型の、コンパクトな"
            },
            {
              "label": "C",
              "jp": "頑丈な",
              "why": "三脚の褒め言葉としてよく使う語で選びたくなるが、頑丈なことはリュックに収まる理由にならない。"
            },
            {
              "label": "D",
              "jp": "調節できる",
              "why": "脚の長さを変えられる三脚を思い浮かべると選びたくなるが、調節できることと小さく収まることは別。because 以下と直接つながらない。"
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
          "w": "application",
          "m": "応募書類、申込書"
        },
        {
          "w": "submit",
          "m": "~を提出する"
        },
        {
          "w": "by ~",
          "m": "~までに",
          "star": "★ until は「~までずっと」。締め切りには by"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "そのおもちゃ工場の夏の仕事への応募書類は、6月12日金曜日までに提出しなければならない。",
          "correct": "選択肢は前置詞・接続詞。空所の後ろは日付。must be submitted「提出されなければならない」は1回で済む動作なので、空所には期限を表す by「~までに」が入る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~まで(ずっと)",
              "why": "日本語ではどちらも「~まで」と訳すので引っかかりやすい。until はその時点まで状態や動作が続くことを表す。提出のように1回で終わる動作の期限には by を使う。"
            },
            {
              "label": "B",
              "jp": "~までに"
            },
            {
              "label": "C",
              "jp": "~以来",
              "why": "過去の起点を表し、現在完了と一緒に使う。これからの締め切りの話に合わない。"
            },
            {
              "label": "D",
              "jp": "(3つ以上)の間で",
              "why": "複数のものの間を表す前置詞で、日付の前には置けない。"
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
          "w": "display case",
          "m": "陳列ケース、ショーケース"
        },
        {
          "w": "entrance",
          "m": "入り口"
        },
        {
          "w": "gift shop",
          "m": "土産物店"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "博物館の土産物店の入り口近くにある陳列ケースは、毎朝掃除される。",
          "correct": "選択肢は be動詞のさまざまな形。主語は The display cases(複数)で、near the entrance of the museum gift shop はそれを後ろから説明する修飾語。この文には述語動詞が無いので、空所には cleaned と組んで述語になる形が入る。複数の主語に合う are を入れると受け身の are cleaned「掃除される」になり、every morning の習慣の話とも合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(複数の主語に対して)~である"
            },
            {
              "label": "B",
              "jp": "(単数の主語に対して)~である",
              "why": "空所の直前の the museum gift shop が単数なので、これを主語と取り違えた人が選ぶ。主語は複数の display cases。"
            },
            {
              "label": "C",
              "jp": "~されている(現在分詞)",
              "why": "-ing 形だけでは述語動詞にならず、文が完成しない。"
            },
            {
              "label": "D",
              "jp": "~されること(不定詞)",
              "why": "不定詞は述語動詞にならない。"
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
          "w": "brake",
          "m": "ブレーキ"
        },
        {
          "w": "install",
          "m": "~を取り付ける"
        },
        {
          "w": "test drive",
          "m": "試運転"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "新しいブレーキが取り付けられると、Gibson さんは車を少し試運転した。",
          "correct": "選択肢は全て接続詞。前半「新しいブレーキが取り付けられた」と、後半「Gibson さんは短い試運転に出た」の関係を見る。取り付けが済んでから試運転した、という順番なので、Once「~すると、いったん~したら」が合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~である一方",
              "why": "2つの事柄を対比する語。取り付けと試運転は対立する内容ではない。"
            },
            {
              "label": "B",
              "jp": "~しない限り",
              "why": "条件を否定する語。「取り付けられない限り試運転した」では意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~だけれども",
              "why": "逆接。ブレーキを替えたから試運転するのは自然な流れで、逆の関係ではない。"
            },
            {
              "label": "D",
              "jp": "~すると、いったん~したら"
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
          "w": "staffing",
          "m": "人材派遣(業)"
        },
        {
          "w": "employer",
          "m": "雇用主"
        },
        {
          "w": "temporary",
          "m": "臨時の、一時的な"
        },
        {
          "w": "regular staff",
          "m": "正社員、常勤の職員"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "Gold Key Staffing は、正社員が休暇をとっているときに、雇用主が臨時の働き手を見つけるのを手助けしている。",
          "correct": "選択肢は全て動詞の原形。help 人 do「人が~するのを手伝う」の形で、空所には雇用主が臨時の働き手に対してすることが入る。when 以下は「正社員が休暇中のとき」で、人が足りない場面。人材派遣会社がそこで手伝うのは働き手を探すことなので、find「見つける」が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "見つける"
            },
            {
              "label": "B",
              "jp": "支払う",
              "why": "給与の話として読めそうだが、「正社員が休暇中のとき」という人手不足の場面に結びつかない。"
            },
            {
              "label": "C",
              "jp": "解雇する",
              "why": "人手が足りないときに臨時の働き手を解雇するのは、話の向きが逆。"
            },
            {
              "label": "D",
              "jp": "評価する",
              "why": "人材会社らしい語だが、評価しても休暇中の人手不足は解決しない。"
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
          "w": "complete",
          "m": "~を修了する、終える"
        },
        {
          "w": "safety training",
          "m": "安全研修"
        },
        {
          "w": "production line",
          "m": "製造ライン"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "Hopscotch Toys の新入社員は、製造ラインで働く前に安全研修を修了しなければならない。",
          "correct": "選択肢は train の変化形と派生語。空所は complete「~を修了する」の目的語の位置で、前の safety と一緒に名詞のかたまりを作る。training を入れると safety training「安全研修」となり、「製造ラインで働く前に安全研修を修了する」と意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "訓練する(動詞の原形)、列車(名詞)",
              "why": "動詞なら complete の目的語になれない。名詞なら「安全列車」になり意味が通らない。"
            },
            {
              "label": "B",
              "jp": "訓練された(過去分詞)",
              "why": "過去分詞は名詞を修飾できるが、後ろに修飾する名詞が無い。"
            },
            {
              "label": "C",
              "jp": "訓練する(三人称単数)、列車(名詞の複数形)",
              "why": "どちらに読んでも complete の目的語として意味が通らない。"
            },
            {
              "label": "D",
              "jp": "研修、訓練(名詞)"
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
          "w": "keep one's hands free",
          "m": "手を空けておく"
        },
        {
          "w": "leave",
          "m": "~を預ける、置いていく"
        },
        {
          "w": "front desk",
          "m": "受付"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "手を空けておけるように、来館者は見学の間、受付にかばんを預けることができる。",
          "correct": "選択肢は前置詞と接続詞。空所の後ろは their visit「彼らの見学」という名詞。かばんを預けておくのは見学している間なので、期間を表す前置詞 during「~の間」が入る。To keep their hands free「手を空けておくために」という目的とも合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~なしで",
              "why": "「見学なしでかばんを預ける」になり、意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~の後で",
              "why": "見学が終わった後に預けても、見学中に手を空けるという目的に合わない。"
            },
            {
              "label": "C",
              "jp": "~以来",
              "why": "過去の起点を表し、現在完了と一緒に使う語。may leave の文と合わない。"
            },
            {
              "label": "D",
              "jp": "~の間"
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
          "w": "client",
          "m": "顧客"
        },
        {
          "w": "free",
          "m": "無料の"
        },
        {
          "w": "resume review",
          "m": "履歴書の添削"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "Helping Hands Staffing の新規顧客は、それぞれ無料で履歴書の添削を受けられる。",
          "correct": "選択肢は数や量を表す語。空所の後ろは new client と単数の名詞で、述語動詞も receives と三人称単数の形。単数の数えられる名詞の前に置けるのは Each「それぞれの」だけ。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ほとんどの",
              "why": "複数名詞か数えられない名詞と使う。Most new clients receive の形になる。"
            },
            {
              "label": "B",
              "jp": "全ての",
              "why": "「新規顧客全員」と意味で選びたくなるが、All は複数名詞と使う。client も receives も単数の形。"
            },
            {
              "label": "C",
              "jp": "それぞれの"
            },
            {
              "label": "D",
              "jp": "いくつかの",
              "why": "複数名詞と使う語。client が単数なので合わない。"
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
          "w": "front office",
          "m": "受付事務所"
        },
        {
          "w": "notify A of B",
          "m": "A(人)にBを知らせる"
        },
        {
          "w": "delay",
          "m": "遅れ"
        },
        {
          "w": "delivery",
          "m": "配送"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "受付事務所は、注文品の配送に遅れがあれば、顧客に知らせる。",
          "correct": "選択肢は全て「知らせる、伝える」に近い意味の動詞なので、後ろの形で決める。空所の後ろは customers of any delay で、「人 of 事柄」の形。この形をとるのは notify 人 of 事柄「人に事柄を知らせる」。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "発表する",
              "why": "目的語にとるのは知らせる内容で、人をすぐ後ろに置かない。announce a delay to customers の形になる。"
            },
            {
              "label": "B",
              "jp": "知らせる、通知する"
            },
            {
              "label": "C",
              "jp": "報告する",
              "why": "同じく報告する内容を目的語にとる。report a delay to customers なら言えるが、report 人 of の形はとらない。"
            },
            {
              "label": "D",
              "jp": "述べる、言及する",
              "why": "述べる内容を目的語にとる語で、人をすぐ後ろに置けない。"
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
          "w": "reproduction",
          "m": "複製(品)"
        },
        {
          "w": "exhibit",
          "m": "展示(会)"
        },
        {
          "w": "increase",
          "m": "増える"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "その博物館の複製地図の売り上げは、3月に展示が始まって以来、着実に伸びている。",
          "correct": "選択肢は steady の派生語と変化形。Sales of the museum's reproduction maps have increased「博物館の複製地図の売り上げは伸びている」で文はできている。increase はここでは目的語をとらない自動詞なので、空所には動詞を修飾する副詞が入る。steadily「着実に」を入れると「着実に伸びている」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "安定した(形容詞)",
              "why": "形容詞は動詞を修飾できない。"
            },
            {
              "label": "B",
              "jp": "安定させた(動詞の過去形・過去分詞)",
              "why": "have increased の後ろにさらに動詞を続けることはできない。"
            },
            {
              "label": "C",
              "jp": "安定(名詞)",
              "why": "increase は自動詞で、目的語の名詞をとらない。"
            },
            {
              "label": "D",
              "jp": "着実に(副詞)"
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
          "w": "ready",
          "m": "仕上がって、用意ができて"
        },
        {
          "w": "provided (that) ~",
          "m": "~という条件で、もし~なら"
        },
        {
          "w": "repair",
          "m": "~を修理する"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "印刷機が水曜日までに修理されれば、写真は木曜日に仕上がる。",
          "correct": "選択肢は全て節と節をつなぐ語。前半は「写真は木曜日に仕上がる」、後半は「印刷機が水曜日までに修理される」。印刷機が直ることが、写真が仕上がるための条件になっている。provided「~という条件で、もし~なら」を入れると、意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども",
              "why": "逆接。印刷機の修理は、写真の仕上がりを妨げる事情ではない。"
            },
            {
              "label": "B",
              "jp": "~しない限り",
              "why": "条件を表す語なので選びたくなるが、「修理されない限り仕上がる」と意味が逆になる。印刷機が直らなければ写真は刷れない。"
            },
            {
              "label": "C",
              "jp": "~という条件で"
            },
            {
              "label": "D",
              "jp": "~である一方",
              "why": "対比を表す語。2つの節は対比の関係にない。"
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
          "w": "mechanic",
          "m": "整備士"
        },
        {
          "w": "take a lunch break",
          "m": "昼休みをとる"
        },
        {
          "w": "noon",
          "m": "正午"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "Grand Avenue Auto Repair の整備士たちは、正午から午後1時の間に昼休みをとる。",
          "correct": "選択肢は全て時を表す前置詞。空所の後ろは noon and 1:00 P.M. と、2つの時刻が and で並んでいる。between A and B「AとBの間に」の形になる between が入る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~から",
              "why": "「正午から」と訳せるので選びたくなるが、from は from A to B の形で使い、and とは組まない。"
            },
            {
              "label": "B",
              "jp": "~の間に"
            },
            {
              "label": "C",
              "jp": "~以来",
              "why": "1つの起点を表す語で、2つの時刻を and で並べる形に合わない。"
            },
            {
              "label": "D",
              "jp": "~まで(ずっと)",
              "why": "1つの時点を表す語で、and とは組まない。"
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
          "w": "be responsible for ~",
          "m": "~を担当している、~に責任がある"
        },
        {
          "w": "train",
          "m": "~を研修する"
        },
        {
          "w": "cashier",
          "m": "レジ係"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "Gonzalez さんは、博物館の土産物店の新しいレジ係全員の研修を担当している。",
          "correct": "選択肢は全て be動詞の後ろに置ける形容詞なので、後ろの前置詞との組み合わせで決める。空所の後ろは for training ...。be responsible for ~「~を担当している」を作る responsible を入れると、「新しいレジ係全員の研修を担当している」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "よく知っている",
              "why": "be familiar with ~「~をよく知っている」の形で使い、for とは組まない。"
            },
            {
              "label": "B",
              "jp": "能力がある",
              "why": "「研修ができる」と意味で選びたくなるが、be capable of doing の形で使い、for とは組まない。"
            },
            {
              "label": "C",
              "jp": "気づいている",
              "why": "be aware of ~「~に気づいている」の形で使い、for とは組まない。"
            },
            {
              "label": "D",
              "jp": "担当している、責任がある"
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
          "w": "winner",
          "m": "受賞者"
        },
        {
          "w": "reception",
          "m": "祝賀会、歓迎会"
        },
        {
          "w": "gallery",
          "m": "展示室"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "今年の写真コンテストの受賞者は、本館の展示室での祝賀会で発表される。",
          "correct": "選択肢は announce のさまざまな形。主語は The winners「受賞者」。受賞者は発表する側ではなく、発表される側なので受け身にする。助動詞 will の後ろに be announced を入れると「受賞者は祝賀会で発表される」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "発表する(動詞の原形)",
              "why": "能動態。受賞者が何かを発表することになり、発表する内容(目的語)も無い。"
            },
            {
              "label": "B",
              "jp": "発表しているだろう(未来完了)",
              "why": "能動態で、受賞者が発表する側になる。目的語も無い。"
            },
            {
              "label": "C",
              "jp": "発表している(現在分詞)",
              "why": "will の後ろには動詞の原形が要る。will be announcing の be も無い。"
            },
            {
              "label": "D",
              "jp": "発表される(受け身)"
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
          "w": "praise A for B",
          "m": "AをBのことでほめる"
        },
        {
          "w": "match A with B",
          "m": "AをBと引き合わせる"
        },
        {
          "w": "clinic",
          "m": "診療所"
        },
        {
          "w": "region",
          "m": "地域"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "Hire Right Staffing は、地域中の診療所に看護師を引き合わせる仕事の効率のよさで高く評価された。",
          "correct": "選択肢は efficient の派生語と変化形。空所は所有格 its の後ろで、その後ろは前置詞 in。所有格の後ろには名詞が来るので、efficiency「効率のよさ」が入る。was praised for its efficiency「その効率のよさでほめられた」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "効率(のよさ)(名詞)"
            },
            {
              "label": "B",
              "jp": "効率よく(副詞)",
              "why": "「効率よく引き合わせる」と意味で選びたくなるが、副詞は所有格の後ろに置けない。"
            },
            {
              "label": "C",
              "jp": "効率のよい(形容詞)",
              "why": "形容詞は後ろに修飾する名詞が要るが、空所の後ろは前置詞 in。"
            },
            {
              "label": "D",
              "jp": "より効率のよい(形容詞の比較級)",
              "why": "形容詞なので、同じく後ろに名詞が無い。"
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
          "w": "repair",
          "m": "修理"
        },
        {
          "w": "borrow",
          "m": "~を借りる"
        },
        {
          "w": "vehicle",
          "m": "車両、車"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "車の修理に2日より長くかかる顧客は、店から車を借りることができる。",
          "correct": "選択肢は関係代名詞。空所は Customers の後ろで、Customers を説明する節の始まり。空所の後ろの cars need more than two days of repairs は、主語 cars と動詞 need がそろった文になっている。「顧客の車」という所有の関係なので、所有格の関係代名詞 whose が入る。述語動詞は may borrow。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(人を受ける主格)",
              "why": "Customers が人なので選びたくなるが、who の後ろには動詞が続く。ここでは cars need と主語がそろっている。"
            },
            {
              "label": "B",
              "jp": "(所有格)~の"
            },
            {
              "label": "C",
              "jp": "(物を受ける)",
              "why": "先行詞は人の Customers なので合わない。後ろも主語のそろった文。"
            },
            {
              "label": "D",
              "jp": "(人を受ける目的格)",
              "why": "目的格は、後ろの節の目的語が欠けているときに使う。ここでは何も欠けていない。"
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
          "w": "pack",
          "m": "~を梱包する"
        },
        {
          "w": "figurine",
          "m": "小さな置物、人形"
        },
        {
          "w": "in transit",
          "m": "輸送中に"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "箱が丁寧に梱包されていたので、Hallam Gifts のガラス製の置物は輸送中に1つも割れなかった。",
          "correct": "選択肢は全て副詞。主節は「Hallam Gifts のガラスの置物は輸送中に1つも割れなかった」で、Because 節はその理由。割れなかった理由になるのは梱包のしかたなので、carefully「丁寧に」が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "丁寧に、注意深く"
            },
            {
              "label": "B",
              "jp": "急いで",
              "why": "急いで詰めたことは割れなかった理由にならない。むしろ割れる原因になる。"
            },
            {
              "label": "C",
              "jp": "最近",
              "why": "時期を表すだけで、割れなかった理由にならない。"
            },
            {
              "label": "D",
              "jp": "時々",
              "why": "頻度を表す語。1回の発送で割れなかった理由にならない。"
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
          "w": "heavy rain",
          "m": "大雨"
        },
        {
          "w": "attend",
          "m": "~に参加する"
        },
        {
          "w": "fair",
          "m": "見本市、フェア"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "土曜日の大雨にもかかわらず、シカゴのおもちゃフェアには200を超える家族が来場した。",
          "correct": "空所の後ろは the heavy rain on Saturday と名詞のかたまりで、動詞が無い。名詞の前に置く前置詞(句)が入る。「大雨」と「200を超える家族が来た」は逆の向きの内容なので、Despite「~にもかかわらず」が合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を除いて",
              "why": "前置詞句なので形は合うが、「大雨を除いて」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~だけれども",
              "why": "意味は合うので選びたくなるが、接続詞なので後ろに主語と動詞のある文が要る。the heavy rain は名詞だけ。"
            },
            {
              "label": "C",
              "jp": "~のために",
              "why": "形は合うが、「大雨のおかげで多くの家族が来た」となり、因果の向きが逆。"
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
      "key": "p5-121",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "equipment",
          "m": "機材、設備"
        },
        {
          "w": "outdoors",
          "m": "屋外で"
        },
        {
          "w": "waterproof",
          "m": "防水の"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "Golden Light Photography は防水の機材を使っているので、写真家たちは雨が降っても屋外で撮影を続けられる。",
          "correct": "選択肢は全て形容詞で、どれも equipment の前に置ける。so 以下の結果を見る。「雨が降っても屋外で仕事を続けられる」の理由になるのは、雨に強い機材。waterproof「防水の」が合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "持ち運びのできる",
              "why": "屋外の撮影と結びつくので選びたくなるが、持ち運べることは雨の中で続けられる理由にならない。"
            },
            {
              "label": "B",
              "jp": "防水の"
            },
            {
              "label": "C",
              "jp": "高価な",
              "why": "高価な機材でも雨に強いとは限らず、理由にならない。"
            },
            {
              "label": "D",
              "jp": "借りた",
              "why": "機材の持ち主の話で、雨とは関係がない。"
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
          "w": "proposal",
          "m": "提案"
        },
        {
          "w": "extend",
          "m": "~を延長する"
        },
        {
          "w": "board",
          "m": "理事会、役員会"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "土産物店の営業時間を延ばすという Ghosh さんの提案は、博物館の理事会に熱心に支持された。",
          "correct": "選択肢は enthusiasm の派生語。主語は Ms. Ghosh's proposal ... hours、述語は was supported「支持された」で、受け身の形はできている。was と過去分詞 supported の間に入るのは、過去分詞を修飾する副詞。enthusiastically「熱心に」を入れると「熱心に支持された」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "熱意(名詞)",
              "why": "was の後ろに置くと「提案は熱意だった」となり、後ろの supported とつながらない。"
            },
            {
              "label": "B",
              "jp": "熱心に(副詞)"
            },
            {
              "label": "C",
              "jp": "熱心な(形容詞)",
              "why": "was enthusiastic と読めるので選びたくなるが、後ろの supported とつながらない。"
            },
            {
              "label": "D",
              "jp": "熱心な人、ファン(名詞)",
              "why": "数えられる名詞で冠詞が無く、「提案が熱心な人だった」と意味も通らない。"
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
          "w": "request",
          "m": "~を依頼する"
        },
        {
          "w": "print",
          "m": "写真のプリント、印刷物"
        },
        {
          "w": "by mistake",
          "m": "誤って"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "顧客はカラーのプリントを依頼していたが、先週スタジオは誤って白黒版を納品した。",
          "correct": "選択肢は全て接続詞。前半「顧客はカラーのプリントを依頼していた」と、後半「スタジオは誤って白黒版を納品した」の関係を見る。頼んだものと届いたものが食い違っているので、逆接の but が入る。by mistake「誤って」も、この食い違いを表している。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "しかし"
            },
            {
              "label": "B",
              "jp": "だから",
              "why": "「カラーを頼んでいたので白黒を納品した」では、原因と結果にならない。"
            },
            {
              "label": "C",
              "jp": "~なので",
              "why": "「顧客がカラーを頼んでいたので、白黒版を納品した」となり、理由として成り立たない。"
            },
            {
              "label": "D",
              "jp": "~しない限り",
              "why": "条件を表す語。すでに起きた2つの出来事を条件でつなぐことはできない。"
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
          "w": "candidate",
          "m": "候補者、応募者"
        },
        {
          "w": "reference",
          "m": "推薦者、照会先",
          "star": "★ 人を指すことも、推薦状を指すこともある"
        },
        {
          "w": "previous",
          "m": "以前の"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "Hutton Staffing は全ての候補者に、以前の仕事ぶりを説明できる仕事上の推薦者を2人挙げるよう求めている。",
          "correct": "選択肢は全て名詞の複数形。空所の後ろに who can describe their previous work「以前の仕事ぶりを説明できる」と、関係代名詞 who を使って説明が続く。who で受けられるのは人なので、人を表す references「推薦者、照会先」が入る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "推薦者、照会先"
            },
            {
              "label": "B",
              "jp": "証明書",
              "why": "応募に関わる語だが物で、who で受けられない。証明書が仕事ぶりを説明することもできない。"
            },
            {
              "label": "C",
              "jp": "作品集",
              "why": "以前の仕事を見せるものなので選びたくなるが、物なので who で受けられない。"
            },
            {
              "label": "D",
              "jp": "面接",
              "why": "採用に関わる語だが人ではなく、who で受けられない。"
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
          "w": "apply",
          "m": "応募する"
        },
        {
          "w": "experience",
          "m": "経験"
        },
        {
          "w": "post",
          "m": "(求人)を掲載する"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "数名の写真家が応募したが、スタジオでの経験がある人は誰もいなかったので、求人がもう一度出された。",
          "correct": "選択肢は代名詞。空所は but の後ろの節の主語。so 以下「求人がもう一度出された」から、応募した人の中に条件に合う人がいなかったと分かる。none「誰も~ない」を入れると「数名が応募したが、スタジオの経験がある人は誰もいなかった」となり、後半ともつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(2人のうち)どちらか",
              "why": "2つのものについて使う語で、Several「数名」と合わない。経験者がいたのなら、求人を出し直す理由もない。"
            },
            {
              "label": "B",
              "jp": "それぞれ",
              "why": "「それぞれが経験を持っていた」になり、求人を出し直す理由にならない。"
            },
            {
              "label": "C",
              "jp": "誰も~ない"
            },
            {
              "label": "D",
              "jp": "両方",
              "why": "2人を指す語で Several と合わない。経験者がいたことになり、後半とも逆。"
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
          "w": "permit 人 to do",
          "m": "人が~するのを許可する"
        },
        {
          "w": "as long as ~",
          "m": "~する限り、~さえすれば"
        },
        {
          "w": "flash",
          "m": "(カメラの)フラッシュ"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "Granary 博物館は、フラッシュを使わない限り、来館者が写真を撮ることを許可している。",
          "correct": "選択肢は全て動詞の三人称単数形。空所の後ろは visitors to take photographs と「人 to do」の形。as long as they do not use a flash「フラッシュを使わない限り」という条件がついているので、撮影を許す話だと分かる。permit 人 to do「人が~するのを許可する」が、形も意味も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "許可する"
            },
            {
              "label": "B",
              "jp": "妨げる",
              "why": "prevent 人 from doing の形で使い、to 不定詞をとらない。条件つきで許す話とも逆。"
            },
            {
              "label": "C",
              "jp": "入場させる",
              "why": "博物館と結びつく語で選びたくなるが、admit 人 to do の形で「~することを許可する」の意味にはならない。"
            },
            {
              "label": "D",
              "jp": "提案する",
              "why": "suggest は「人 to do」の形をとらない。"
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
          "w": "test",
          "m": "~を検査する"
        },
        {
          "w": "ship",
          "m": "~を出荷する"
        },
        {
          "w": "retail store",
          "m": "小売店"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "Hammond Toys が作るおもちゃは全て、小売店に出荷される前に徹底的に検査される。",
          "correct": "選択肢は thorough の派生語と変化形。All toys made by Hammond Toys are tested「Hammond Toys が作るおもちゃは全て検査される」で、受け身の文はできている。空所には、後ろから動詞 tested を修飾する副詞が入る。thoroughly「徹底的に」を入れると「徹底的に検査される」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "徹底的な(形容詞)",
              "why": "形容詞は動詞を修飾できない。"
            },
            {
              "label": "B",
              "jp": "徹底していること(名詞)",
              "why": "受け身の are tested の後ろに目的語の名詞は置けない。"
            },
            {
              "label": "C",
              "jp": "徹底的に(副詞)"
            },
            {
              "label": "D",
              "jp": "より徹底的な(形容詞の比較級)",
              "why": "形容詞なので動詞を修飾できず、比べる相手を示す than も無い。"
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
          "w": "at the request of ~",
          "m": "~の要望で、~の依頼により"
        },
        {
          "w": "postcard",
          "m": "絵はがき"
        },
        {
          "w": "recycled paper",
          "m": "再生紙"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "数名の客の要望を受けて、その土産物店は再生紙に印刷された絵はがきを販売するようになった。",
          "correct": "選択肢は全て前置詞。空所の後ろは the request of several customers。at the request of ~「~の要望で」は決まった言い方で、この形に合うのは At。「客の要望で、再生紙の絵はがきを売るようになった」と意味も通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~と一緒に",
              "why": "「要望を持って」となり、「~の要望で」の意味を表す決まった言い方にならない。"
            },
            {
              "label": "B",
              "jp": "~に基づいて、~に応じて",
              "why": "on request「求めに応じて」は冠詞なしで使う決まった言い方。the request of 人 の前に置く前置詞は at。"
            },
            {
              "label": "C",
              "jp": "~によって",
              "why": "by request「依頼により」を思い出して選びたくなるが、これも冠詞なしの言い方。the request of 人 の前には at を置く。"
            },
            {
              "label": "D",
              "jp": "~で(at the request of ~ の形で)"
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
          "w": "refund",
          "m": "~を払い戻す"
        },
        {
          "w": "deposit",
          "m": "予約金、手付金"
        },
        {
          "w": "session",
          "m": "(撮影などの)1回の枠"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "客が撮影の少なくとも48時間前にキャンセルすれば、スタジオは予約金を全額返金する。",
          "correct": "選択肢は全て節と節をつなぐ語句。前半は「スタジオは予約金を全額返金する」、後半は「客が撮影の48時間以上前にキャンセルする」。早めにキャンセルすることが、全額返金の条件になっている。as long as「~する限り、~さえすれば」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~するために",
              "why": "目的を表す。スタジオは客にキャンセルさせるために返金するわけではない。"
            },
            {
              "label": "B",
              "jp": "~にもかかわらず",
              "why": "譲歩。早めのキャンセルは返金を妨げる事情ではなく、条件にあたる。"
            },
            {
              "label": "C",
              "jp": "~する限り"
            },
            {
              "label": "D",
              "jp": "~するために",
              "why": "so that と同じく目的を表す、かたい言い方。意味が通らない。"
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
          "w": "demand",
          "m": "需要"
        },
        {
          "w": "seasonal staff",
          "m": "季節労働者、繁忙期の働き手"
        },
        {
          "w": "agency",
          "m": "代理店、(人材の)派遣会社"
        },
        {
          "w": "shift",
          "m": "(交代制の)勤務"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "季節労働者の需要が高かったので、その派遣会社は週末の勤務を引き受ける働き手に気前のよいボーナスを出した。",
          "correct": "選択肢は全て形容詞で、どれも bonuses の前に置ける。Because 節は「季節労働者の需要が高かった」で、人手が足りない状況。週末の勤務を引き受けてもらうために、ボーナスを手厚くしたと考えるのが自然。generous「気前のよい、たっぷりの」が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "気前のよい、たっぷりの"
            },
            {
              "label": "B",
              "jp": "仮の、暫定的な",
              "why": "仮のボーナスでは、人手不足の中で働き手を引きつける理由として弱く、Because 節とつながらない。"
            },
            {
              "label": "C",
              "jp": "義務の、必須の",
              "why": "ボーナスについて「義務の」と言っても、需要が高いことの結果にならない。勤務の話と混同した人が選ぶ。"
            },
            {
              "label": "D",
              "jp": "以前の",
              "why": "「以前のボーナスを出した」となり、需要が高かったことへの対応として筋が通らない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "Information for New Members\n\nWelcome to Hive Street Workspace! 【1】Your membership includes a desk in our shared area, high-speed Internet access, and unlimited coffee and tea. 【2】Meeting rooms on the second floor can be reserved §131§ through the member app. §132§ 【3】Members who need a room for a longer period must make a request at the front desk.\n\n【4】Please keep in mind that the shared area is a quiet zone. 【5】§133§, phone calls should be made from one of the four private booths near the kitchen. 【6】Finally, the building §134§ at 10:00 P.M. on weekdays and at 6:00 P.M. on weekends. 【7】Your key card will not open the main door after these times.",
      "bodyJp": "新会員の皆様へのご案内\n\nHive Street Workspace へようこそ! 【1】会員の皆様には、共有スペースの机、高速インターネット、コーヒーと紅茶の飲み放題をご利用いただけます。【2】2階の会議室は、会員アプリから§131§予約できます。§132§ 【3】それより長く部屋を使いたい会員の方は、受付でお申し込みください。\n\n【4】共有スペースは静かに過ごす場所であることにご留意ください。【5】§133§、電話はキッチン近くにある4つの個室ブースのいずれかでおかけください。【6】最後に、建物は平日は午後10時、週末は午後6時に§134§。【7】この時刻を過ぎると、キーカードで正面玄関のドアは開きません。",
      "gloss": [
        {
          "w": "membership",
          "m": "会員資格"
        },
        {
          "w": "shared area",
          "m": "共有スペース"
        },
        {
          "w": "unlimited",
          "m": "無制限の、飲み放題の"
        },
        {
          "w": "reserve",
          "m": "~を予約する"
        },
        {
          "w": "for a longer period",
          "m": "もっと長い時間"
        },
        {
          "w": "keep in mind that ~",
          "m": "~を覚えておく、~に留意する"
        },
        {
          "w": "quiet zone",
          "m": "静かにする区域"
        },
        {
          "w": "private booth",
          "m": "個室ブース"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は ease の派生語と変化形。【2】の Meeting rooms on the second floor can be reserved「2階の会議室は予約できる」で受け身の文はできていて、空所の後ろは through the member app「会員アプリで」と前置詞句が続く。空所には動詞 reserved を修飾する副詞が入る。easily「簡単に」を入れると「会員アプリから簡単に予約できる」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "簡単な(形容詞)",
              "why": "形容詞は動詞を修飾できない。can be reserved の後ろに置いても、修飾する名詞が無い。"
            },
            {
              "label": "B",
              "jp": "簡単に(副詞)"
            },
            {
              "label": "C",
              "jp": "容易さ(名詞)",
              "why": "with ease「たやすく」なら言えるが、名詞だけを受け身の動詞の後ろに置くことはできない。"
            },
            {
              "label": "D",
              "jp": "より簡単な(形容詞の比較級)",
              "why": "形容詞なので動詞を修飾できず、比べる相手も無い。"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の後ろの【3】は「それより長く部屋を使いたい会員は、受付で申し込むこと」。for a longer period「もっと長い時間」と言うからには、比べる元になる長さがすぐ前に出ていなければならない。(D)「1回の予約は最長2時間です」を入れると、【3】の「それより長く」が「2時間より長く」を指し、アプリで予約できるのは2時間まで、それを超えるときは受付で、という流れができる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "その部屋は先週、修理のため閉まっていました。",
              "why": "【2】の Meeting rooms から部屋の話が続いて見えるが、That room がどの部屋なのか前に出ていない。長さの話も無く、【3】の a longer period につながらない。"
            },
            {
              "label": "B",
              "jp": "コーヒーメーカーは毎朝補充されます。",
              "why": "【1】の coffee and tea という語に引かれる文。会議室の予約の話の途中に入ると流れが切れ、【3】の「それより長く」が指すものも無い。"
            },
            {
              "label": "C",
              "jp": "料金もアプリでお支払いいただけます。",
              "why": "直前の member app と同じ app という語が出てくるので選びたくなる。しかし支払いの話で、【3】の「それより長く」が比べる時間が出てこない。"
            },
            {
              "label": "D",
              "jp": "1回のご予約は最長2時間です。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢は全て、前後の文をつなぐ副詞(句)。空所の前の【4】は「共有スペースは静かに過ごす場所」、空所の後ろの【5】は「電話はキッチン近くの個室ブースでかけること」。静かな場所だから、声を出す電話は個室でかける、という理由と結果の関係になっている。For this reason「この理由で、そのため」を入れると、【4】が理由、【5】がそこから来る決まりとなり、意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それに対して",
              "why": "前と対照的な内容を出すときに使う。電話をブースでかける決まりは、静かな場所であることと対照的ではなく、そこから出てくる決まり。"
            },
            {
              "label": "B",
              "jp": "しかしながら",
              "why": "逆接。静かな場所だから電話は個室で、という流れは逆の向きではない。「共有スペースでは静かに、しかし電話は…」と、場所が変わる点に引かれて選びやすい。"
            },
            {
              "label": "C",
              "jp": "さもなければ",
              "why": "「そうしないと」の意味で、前の文が命令や条件のときに使う。「静かな場所でないなら、電話はブースで」となり、意味が逆になる。"
            },
            {
              "label": "D",
              "jp": "この理由で、そのため"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は動詞 close のさまざまな形。【6】の空所は主語 the building の後ろで、この文には述語動詞が無い。建物の閉まる時刻は毎日決まっていることなので、現在形を使う。主語 the building は三人称単数なので closes が入り、「平日は午後10時、週末は午後6時に閉まる」となる。【7】の「この時刻を過ぎるとキーカードで開かない」ともつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "閉まること、閉まっている(-ing 形)",
              "why": "-ing 形だけでは述語動詞にならない。is closing の is も無い。"
            },
            {
              "label": "B",
              "jp": "閉まる(原形)",
              "why": "現在形として読めるので選びたくなるが、主語 the building は三人称単数で、-s が要る。"
            },
            {
              "label": "C",
              "jp": "閉まる(三人称単数現在)"
            },
            {
              "label": "D",
              "jp": "閉まること(不定詞)",
              "why": "不定詞は述語動詞にならず、文が完成しない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "To: Monthly pass holders\nFrom: Highland Commuter Rail <service@highlandrail.com>\nDate: September 3\nSubject: Weekend track work\n\nDear Passenger,\n\n【1】From September 13 to September 28, crews will replace the tracks between Elm Park and Lake Avenue stations. 【2】During this period, trains will not §135§ on that section of the line on Saturdays and Sundays. 【3】Free buses will carry passengers between the two stations instead. 【4】Please allow an extra 30 minutes for your trip. 【5】The buses will depart from a §136§ marked stop next to the taxi stand at each station. 【6】§137§, bicycles cannot be taken on the buses, so cyclists may wish to plan another route. §138§\n\nSincerely,\n\nPassenger Services\nHighland Commuter Rail",
      "bodyJp": "宛先: 定期券をお持ちの皆様\n差出人: Highland Commuter Rail <service@highlandrail.com>\n日付: 9月3日\n件名: 週末の線路工事\n\n乗客の皆様\n\n【1】9月13日から9月28日まで、作業員が Elm Park 駅と Lake Avenue 駅の間の線路を交換します。【2】この期間中、土曜日と日曜日は、路線のこの区間で電車は§135§しません。【3】代わりに、無料のバスが2つの駅の間で乗客をお運びします。【4】移動には30分の余裕を見ておいてください。【5】バスは、各駅のタクシー乗り場の隣にある、§136§表示された乗り場から出発します。【6】§137§、バスには自転車を持ち込めませんので、自転車をご利用の方は別の経路をご検討ください。§138§\n\nよろしくお願いいたします。\n\n乗客サービス課\nHighland Commuter Rail",
      "gloss": [
        {
          "w": "pass holder",
          "m": "定期券を持っている人"
        },
        {
          "w": "commuter rail",
          "m": "通勤鉄道"
        },
        {
          "w": "crew",
          "m": "作業員(の一団)"
        },
        {
          "w": "section",
          "m": "区間"
        },
        {
          "w": "instead",
          "m": "代わりに"
        },
        {
          "w": "allow an extra 30 minutes",
          "m": "30分の余裕を見る"
        },
        {
          "w": "taxi stand",
          "m": "タクシー乗り場"
        },
        {
          "w": "cyclist",
          "m": "自転車に乗る人"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は全て動詞の原形。【2】は「この期間中、土日はこの区間で電車は~しない」という文。続く【3】に「代わりに無料のバスが2つの駅の間で乗客を運ぶ」とあるので、工事の間、その区間では電車が走らないと分かる。operate「運行する」を入れると「土日はこの区間で電車は運行しない」となり、【3】の instead「代わりに」ともつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "乗り込む",
              "why": "電車の話でよく使う語だが、board は人が乗り物に「乗る」こと。電車が主語では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "とどまる",
              "why": "「電車がその区間にとどまらない」では、なぜバスが代わりに運ぶのか説明にならない。"
            },
            {
              "label": "C",
              "jp": "集める",
              "why": "目的語が無く、電車が何を集めないのか意味が通らない。乗客を集める連想で選ぶ人がいる。"
            },
            {
              "label": "D",
              "jp": "運行する"
            }
          ]
        },
        {
          "no": 136,
          "correct": "選択肢は clear の派生語と変化形。【5】の空所は冠詞 a と、過去分詞 marked「表示された」の間にあり、marked stop で「表示された乗り場」という名詞のかたまりになっている。過去分詞 marked を修飾できるのは副詞なので、clearly「はっきりと」が入る。「はっきり表示された乗り場」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "はっきりした(形容詞)",
              "why": "a clear stop と名詞の前に置く形を思い浮かべて選びやすい。しかし空所の直後は過去分詞 marked で、これを修飾するには副詞が要る。"
            },
            {
              "label": "B",
              "jp": "明快さ(名詞)",
              "why": "名詞は過去分詞の前に置いて修飾できない。"
            },
            {
              "label": "C",
              "jp": "明らかにする(動詞)",
              "why": "冠詞 a の後ろに動詞の原形は置けない。"
            },
            {
              "label": "D",
              "jp": "はっきりと(副詞)"
            }
          ]
        },
        {
          "no": 137,
          "correct": "選択肢は全て、前後の文をつなぐ副詞(句)。空所の前の【5】はバスの乗り場の案内、空所の後ろの【6】は「バスには自転車を持ち込めないので、自転車の人は別の経路を考えて」という、別の注意事項。バスの案内にもう1つ注意を付け足しているので、In addition「さらに、加えて」が合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それにもかかわらず",
              "why": "前の内容と逆の向きのことを言うときに使う。乗り場の案内と、自転車を持ち込めないことは逆の関係ではない。"
            },
            {
              "label": "B",
              "jp": "例えば",
              "why": "【6】は【5】の乗り場の案内の例ではなく、別の注意事項。"
            },
            {
              "label": "C",
              "jp": "加えて、さらに"
            },
            {
              "label": "D",
              "jp": "その代わりに",
              "why": "何かを置きかえるときに使う。自転車の話は乗り場の案内の代わりではない。【3】の instead と同じ発想で選ぶと外れる。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "空所は本文の最後で、直前の【6】は「自転車の人は別の経路を考えるとよい」。(D)「当社のウェブサイトに、自転車の方向けのほかの経路が出ています」を入れると、【6】で考えるよう勧めた other route を、どこで調べればよいかを示して案内を締めくくれる。【6】の another route と (D) の other routes for cyclists が言いかえになっている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "新しい線路は地元の工場で作られました。",
              "why": "【1】の tracks と同じ語が出てくるが、線路の作られた場所は乗客への案内の目的から外れ、【6】の自転車の話ともつながらない。"
            },
            {
              "label": "B",
              "jp": "平日の運行も先月取りやめになりました。",
              "why": "運休の話なので関係がありそうに見えるが、先月の平日の話で、【1】の9月の週末の工事と時期が合わない。"
            },
            {
              "label": "C",
              "jp": "タクシー代は、ご請求があれば払い戻します。",
              "why": "【5】の taxi stand に引かれる文。本文はバスで代わりに運ぶ案内で、タクシー代を払い戻すという話はどこにも無い。"
            },
            {
              "label": "D",
              "jp": "当社のウェブサイトに、自転車の方向けのほかの経路が出ています。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "Attention Golden Fork Restaurant Group Employees\n\n【1】Beginning on October 1, all four of our restaurants will use a new system for ordering ingredients. 【2】Managers will no longer place orders with suppliers by telephone. §139§ 【3】The tablets have already been delivered to each kitchen.\n\n【4】Training sessions §140§ at our Main Street location on September 22 and 23. 【5】Each session lasts about 90 minutes, and attendance is §141§ for anyone who places orders. 【6】Staff members who cannot attend either session should speak with Ms. Harada in the main office. 【7】She will arrange a §142§ time.\n\nThank you for your cooperation.\n\nOperations Department",
      "bodyJp": "Golden Fork Restaurant Group の従業員の皆さんへ\n\n【1】10月1日より、当社の4店舗全てで、食材を注文する新しい仕組みを使います。【2】店長は今後、電話で仕入れ先に注文することはありません。§139§ 【3】タブレットはすでに各店の厨房に届いています。\n\n【4】研修は9月22日と23日に Main Street 店で§140§。【5】各回は約90分で、注文を担当する人は全員、出席が§141§です。【6】どちらの回にも出席できない人は、本部事務所の Harada さんに相談してください。【7】彼女が§142§時間を用意します。\n\nご協力ありがとうございます。\n\n業務部",
      "gloss": [
        {
          "w": "ingredient",
          "m": "食材、材料"
        },
        {
          "w": "place an order",
          "m": "注文する"
        },
        {
          "w": "supplier",
          "m": "仕入れ先、供給業者"
        },
        {
          "w": "no longer ~",
          "m": "もはや~しない"
        },
        {
          "w": "training session",
          "m": "研修(の1回)"
        },
        {
          "w": "attendance",
          "m": "出席"
        },
        {
          "w": "arrange",
          "m": "~を手配する、用意する"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "空所の前の【2】は「店長は今後、電話で仕入れ先に注文しない」、空所の後ろの【3】は「タブレットはすでに各店の厨房に届いている」。【3】の The tablets と the がついているので、タブレットの話がすぐ前に出ていなければならない。(B)「その代わりに、タブレットで注文を出します」を入れると、Instead が【2】の「電話では注文しない」を受け、they が Managers、them が orders を指す。さらに a tablet が【3】の The tablets につながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "当社のメニューも秋に変わります。",
              "why": "【1】の October と同じ秋の話なので入りそうに見えるが、注文の仕組みの話から外れ、【3】の The tablets が何を指すのか分からなくなる。"
            },
            {
              "label": "B",
              "jp": "その代わりに、タブレットで注文を出します。"
            },
            {
              "label": "C",
              "jp": "お客様からのお電話は引き続き歓迎します。",
              "why": "【2】の telephone という語に引かれる文。客からの電話は食材の注文と関係がなく、タブレットも出てこない。"
            },
            {
              "label": "D",
              "jp": "その仕入れ先は最近、価格を上げました。",
              "why": "【2】の suppliers に引かれる文。That supplier がどの業者か前に出ておらず、【3】のタブレットにもつながらない。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "選択肢は動詞 hold のさまざまな形。【4】の主語は Training sessions「研修」で、研修は人が「開く」ものなので受け身にする。また、【6】に「どちらの回にも出席できない人は相談するように」とあり、研修はこれから行われる予定と分かる。受け身の未来を表す will be held「行われる予定だ」が入る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "行われた(受け身の過去)",
              "why": "受け身の形は合っているが、過去の出来事になる。【6】ではこれから出席する予定の話をしている。"
            },
            {
              "label": "B",
              "jp": "行われる予定だ(受け身の未来)"
            },
            {
              "label": "C",
              "jp": "開いている(能動の進行形)",
              "why": "予定を表す現在進行形として読めるが、能動態なので研修が何かを開くことになる。目的語も無い。"
            },
            {
              "label": "D",
              "jp": "開く(能動の三人称単数)",
              "why": "主語 Training sessions は複数で、数も合わない。能動態で、研修が何かを開くことにもなる。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "選択肢は require の派生語と変化形。【5】の後半は attendance is ------- for anyone who places orders「注文を担当する人は全員、出席が~だ」。be動詞 is の後ろで、主語 attendance「出席」の様子を表す語が入る。過去分詞 required は「必須の、求められる」の意味で形容詞のように使われ、「出席は必須だ」となる。【6】で出られない人に別の手立てを用意していることとも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "求める(動詞の原形)",
              "why": "is の後ろに動詞の原形は置けない。"
            },
            {
              "label": "B",
              "jp": "求めている(現在分詞)",
              "why": "is requiring と進行形に読むと「出席が何かを求めている」となり、目的語も無い。"
            },
            {
              "label": "C",
              "jp": "必須の、求められる"
            },
            {
              "label": "D",
              "jp": "必要条件(名詞)",
              "why": "名詞を入れると「出席は必要条件だ」と意味で選びたくなるが、数えられる名詞なので a requirement と冠詞が要る。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は全て形容詞で、time の前に置ける。【6】は「どちらの回にも出席できない人は Harada さんに相談するように」、【7】は「彼女が~時間を用意する」。9月22日・23日のどちらにも出られない人のために用意するのだから、その2回とは別の時間になる。different「別の」が合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "別の"
            },
            {
              "label": "B",
              "jp": "限られた",
              "why": "「限られた時間」では、22日・23日に出られない人に別の機会を用意するという話にならない。"
            },
            {
              "label": "C",
              "jp": "以前の",
              "why": "これから用意する研修の時間なので、「以前の」では時間の向きが合わない。"
            },
            {
              "label": "D",
              "jp": "いつもの、定期の",
              "why": "研修の時間として自然に聞こえるが、いつもの時間に出られないから相談している。その人の助けにならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "HAMILTON (May 6)—【1】The Hamilton Farmers Market Association announced on Tuesday that its Saturday market will move to a larger site on Bay Street in June. 【2】The current parking lot can hold only 40 vendors, and more than 25 farms are on a waiting list. 【3】§143§, shoppers have complained that the lot is crowded by 9:00 A.M. 【4】The new site has room for 75 vendors and a covered area for live music. 【5】Association president Laura Hsu said that several local businesses had offered to help with the move. 【6】\"A few of §144§ have already lent us trucks and drivers,\" she said. §145§ 【7】The market will open at the new site on June 7, and its hours will remain §146§ the same.",
      "bodyJp": "HAMILTON(5月6日)—【1】Hamilton 農産物市場協会は火曜日、土曜日の市場を6月に Bay Street のもっと広い場所へ移すと発表した。【2】現在の駐車場には40の出店者しか入れず、25を超える農場が空きを待っている。【3】§143§、買い物客からは、駐車場が午前9時には混み合っているという不満が出ている。【4】新しい場所には75の出店者が入れる広さがあり、生演奏用の屋根つきの場所もある。【5】協会の会長 Laura Hsu さんによると、地元のいくつもの企業が移転の手伝いを申し出てくれたという。【6】「§144§のうち数社は、すでにトラックと運転手を貸してくれています」と Hsu さんは述べた。§145§ 【7】市場は6月7日に新しい場所で開かれ、営業時間は§146§同じままだ。",
      "gloss": [
        {
          "w": "farmers market",
          "m": "農産物市場、ファーマーズマーケット"
        },
        {
          "w": "association",
          "m": "協会"
        },
        {
          "w": "site",
          "m": "場所、用地"
        },
        {
          "w": "vendor",
          "m": "出店者、売り手"
        },
        {
          "w": "waiting list",
          "m": "順番待ちの名簿"
        },
        {
          "w": "covered area",
          "m": "屋根のある場所"
        },
        {
          "w": "lend",
          "m": "~を貸す"
        },
        {
          "w": "remain the same",
          "m": "同じままである"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "選択肢は全て、前後の文をつなぐ副詞(句)。【1】で市場の移転を伝え、【2】でその理由として「今の駐車場には40の出店者しか入れず、25を超える農場が順番待ちをしている」と述べている。空所の後ろの【3】は「買い物客も、午前9時には混んでいると不満を言っている」で、移転の理由をもう1つ付け足している。In addition「さらに、加えて」を入れると意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "さらに、加えて"
            },
            {
              "label": "B",
              "jp": "それに対して",
              "why": "前と対照的な内容を出すときに使う。【2】の出店者の場所不足と【3】の客の不満は、どちらも狭さの問題で、対照的ではない。"
            },
            {
              "label": "C",
              "jp": "それでも",
              "why": "前の内容から予想されることと逆のことを言うときに使う。場所が足りないことと、混んでいて不満が出ることは同じ向きの内容。"
            },
            {
              "label": "D",
              "jp": "さもなければ",
              "why": "「そうしないと」の意味で、前の文が命令や条件のときに使う。【2】は事実を述べているだけで、つながらない。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は代名詞の目的格。【6】の空所は A few of ------- 「~のうちの数社(数人)」の of の後ろ。トラックと運転手を貸してくれたのは、直前の【5】で移転の手伝いを申し出た several local businesses「地元のいくつもの企業」。複数のものを受ける them を入れると「そのうち数社はすでにトラックと運転手を貸してくれた」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それら(彼ら)"
            },
            {
              "label": "B",
              "jp": "彼",
              "why": "1人の男性を指す語。A few of「~のうちの数人」は複数の中から選ぶ言い方なので、1人を指す語では合わない。"
            },
            {
              "label": "C",
              "jp": "彼女",
              "why": "直前に Laura Hsu という女性が出てくるので引かれやすいが、話しているのは Hsu さん本人で、A few of her では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "それ",
              "why": "単数の物を受ける語。【1】の market や【4】の site を指すと読むと選びやすいが、A few of の後ろには複数のものが要る。"
            }
          ]
        },
        {
          "no": 145,
          "correct": "空所の前の【6】は、Hsu さんの「地元企業の数社がすでにトラックと運転手を貸してくれた」という発言。(C)「その支援のおかげで、移転の費用は低く抑えられるでしょう」を入れると、Their が【6】の A few of them(企業)を、support が「トラックと運転手を貸してくれたこと」を受け、引用の続きとして自然につながる。【5】の help with the move が support と言いかえられ、move が moving costs につながっている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Hsu さんは20年間野菜を育ててきました。",
              "why": "直前に Hsu さんの発言があるので、Hsu さんの話を足したくなる。しかし経歴の話は、企業の手伝いの話からも【7】の開場日の話からも外れる。"
            },
            {
              "label": "B",
              "jp": "その駐車場は来年、舗装し直されます。",
              "why": "【2】の parking lot と同じ語に引かれる文。市場はその駐車場から移るので、駐車場の工事は移転の話とつながらない。"
            },
            {
              "label": "C",
              "jp": "その支援のおかげで、移転の費用は低く抑えられるでしょう。"
            },
            {
              "label": "D",
              "jp": "それらの出店者は投票で選ばれました。",
              "why": "【2】【4】の vendors という語に引かれる文。Those vendors がどの出店者を指すのか、ここでは決まっていない。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢は exact の派生語と変化形。【7】の後半は its hours will remain ------- the same「営業時間は~同じままだ」。remain the same「同じままである」で形はできていて、空所には the same を修飾する副詞が入る。exactly「まったく、きっちり」を入れると「営業時間はまったく同じままだ」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "正確な(形容詞)",
              "why": "the exact same「まったく同じ」という言い方はあるが、その場合は the の後ろに置く。the の前に形容詞は置けない。"
            },
            {
              "label": "B",
              "jp": "正確さ(名詞)",
              "why": "remain の後ろに名詞と the same を並べることはできない。"
            },
            {
              "label": "C",
              "jp": "まったく、きっちり(副詞)"
            },
            {
              "label": "D",
              "jp": "厳しい、骨の折れる(形容詞)",
              "why": "形容詞で the same を修飾できず、意味も合わない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Ryan Holt [7:12 A.M.]\n【1】The crane we rented for the Linden Avenue job won't be available until Thursday.\n\nElena Guzman [7:14 A.M.]\n【2】Then the roof panels can't go up tomorrow. Are they on site already?\n\nRyan Holt [7:15 A.M.]\nThey were delivered yesterday afternoon.\n\nNadia Hussain [7:17 A.M.]\n【3】I can bring the electricians in tomorrow instead. They were scheduled for Thursday anyway.\n\nElena Guzman [7:18 A.M.]\nGood idea. Can they work inside without the roof?\n\nNadia Hussain [7:20 A.M.]\nThey only need the ground floor this week.\n\nRyan Holt [7:21 A.M.]\n【4】I'll let the client know about the change. She asked to be told about any delay.\n\nElena Guzman [7:22 A.M.]\n【5】Fine, but it isn't really a delay. 【6】We'll still finish by the end of the month.",
      "bodyJp": "Ryan Holt [午前7時12分]\n【1】Linden Avenue の現場用に借りたクレーンが、木曜日まで使えません。\n\nElena Guzman [午前7時14分]\n【2】それなら、屋根のパネルは明日は取り付けられませんね。パネルはもう現場にありますか。\n\nRyan Holt [午前7時15分]\n昨日の午後に届いています。\n\nNadia Hussain [午前7時17分]\n【3】代わりに、明日は電気工事の人たちに入ってもらえます。どうせ木曜日の予定だったので。\n\nElena Guzman [午前7時18分]\nいい考えですね。屋根がなくても中で作業できますか。\n\nNadia Hussain [午前7時20分]\n今週は1階だけで済みます。\n\nRyan Holt [午前7時21分]\n【4】変更をお客様に知らせておきます。遅れがあれば教えてほしいと言われているので。\n\nElena Guzman [午前7時22分]\n【5】いいですよ。でも、本当の意味での遅れではありません。【6】月末までには予定どおり終わりますから。",
      "gloss": [
        {
          "w": "crane",
          "m": "クレーン"
        },
        {
          "w": "job",
          "m": "(建設の)現場、工事"
        },
        {
          "w": "go up",
          "m": "(建物の部材が)取り付けられる、建つ"
        },
        {
          "w": "on site",
          "m": "現場に"
        },
        {
          "w": "bring in ~",
          "m": "~(人)を呼び入れる、投入する"
        },
        {
          "w": "electrician",
          "m": "電気工事士"
        },
        {
          "w": "ground floor",
          "m": "1階",
          "star": "★ 米国では first floor とも言う"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "書き手たちはどこで働いていると考えられるか。",
          "correct": "【1】で「Linden Avenue の現場(job)用に借りたクレーン」、【2】で「屋根のパネルの取り付け」、【3】で「電気工事の人たちを入れる」、【4】で「お客様(client)に変更を知らせる」と話している。現場の段取りを組み替え、施主に連絡しているので、建物を建てている側、つまり建設会社の人たちだと考えられる。よって、(A)が正解。 job「現場、工事」 client「顧客、施主」",
          "choices": [
            {
              "label": "A",
              "jp": "建設会社"
            },
            {
              "label": "B",
              "jp": "機材のレンタル会社",
              "why": "【1】の rented を見て選ぶ人がいる。書き手たちはクレーンを「借りた」側であり、貸している会社ではない。"
            },
            {
              "label": "C",
              "jp": "電気用品の販売店",
              "why": "【3】の electricians に引かれる誤答。電気工事の人たちは現場に呼ぶ作業員で、書き手が電気用品を売っているわけではない。"
            },
            {
              "label": "D",
              "jp": "配送会社",
              "why": "パネルが delivered「届けられた」とあるだけ。荷物を受け取ったのは書き手たちの現場で、配達した側ではない。"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "午前7時22分に Guzman さんが \"it isn't really a delay\" と書いているのは、何を意図していると考えられるか。",
          "correct": "【4】で Holt さんが「変更をお客様に知らせる。遅れ(delay)があれば教えてほしいと言われている」と書いたのに対し、Guzman さんは【5】で「本当の意味での遅れではない」と返し、すぐ【6】で「それでも月末までには終わる」と理由を添えている。作業の順番は入れ替わるが、全体の完成日は変わらない、ということである。finish by the end of the month を、選択肢では be finished on time と言い換えている。よって、(B)が正解。 on time「予定どおりに」",
          "choices": [
            {
              "label": "A",
              "jp": "クレーンが予定より早く届く。",
              "why": "【1】ではクレーンは木曜日まで使えないとあり、早まるどころか遅くなっている。"
            },
            {
              "label": "B",
              "jp": "工事は予定どおりに終わる。"
            },
            {
              "label": "C",
              "jp": "お客様に連絡する必要はない。",
              "why": "delay の話をしているので「連絡は不要」と読む人がいるが、Guzman さんは Fine「いいですよ」と言って連絡は止めていない。言いたいのは完成が遅れないことである。"
            },
            {
              "label": "D",
              "jp": "屋根のパネルは予定どおりに届いた。",
              "why": "パネルが昨日届いたことは Holt さんが書いているが、Guzman さんの発言は届いた日の話ではない。【6】の「月末までに終わる」とつながる内容を選ぶ。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Attention Garden Court Residents\n\n【1】The washing machines and dryers in the basement laundry room will be replaced on Wednesday, April 8. 【2】The room will be closed from 8:00 A.M. until about 4:00 P.M. that day.\n\n【3】The old machines accepted only prepaid laundry cards. 【4】The new ones can be paid for with a credit card or through the Hamlin Resident app. 【5】Residents who still have a prepaid card may bring it to the management office before April 30 for a refund of any remaining balance. 【6】After that date, it can no longer be exchanged.\n\nWe apologize for any inconvenience.\n\nAshley Graham, Property Manager\nHamlin Property Management",
      "bodyJp": "Garden Court 入居者の皆様へ\n\n【1】地下のランドリールームの洗濯機と乾燥機を、4月8日(水)に入れ替えます。【2】当日は午前8時から午後4時ごろまで、ランドリールームを閉鎖します。\n\n【3】これまでの機械は、プリペイド式のランドリーカードしか使えませんでした。【4】新しい機械は、クレジットカードか Hamlin Resident アプリで支払うことができます。【5】プリペイドカードをまだお持ちの方は、4月30日までに管理事務所へお持ちいただければ、残高を払い戻します。【6】この日を過ぎると、交換はできなくなります。\n\nご不便をおかけしますが、ご了承ください。\n\nAshley Graham、物件管理者\nHamlin Property Management",
      "gloss": [
        {
          "w": "resident",
          "m": "入居者、住人"
        },
        {
          "w": "basement",
          "m": "地下"
        },
        {
          "w": "replace",
          "m": "~を取り替える"
        },
        {
          "w": "prepaid",
          "m": "前払いの、プリペイド式の"
        },
        {
          "w": "refund",
          "m": "払い戻し、返金"
        },
        {
          "w": "remaining balance",
          "m": "残高",
          "star": "★ remaining「残っている」"
        },
        {
          "w": "exchange",
          "m": "~を交換する、(現金などに)換える"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "このお知らせの目的は何か。",
          "correct": "冒頭の【1】で「洗濯機と乾燥機を4月8日に入れ替える」と知らせ、【4】で新しい機械の支払い方法を説明している。お知らせ全体が、新しい機械の導入を伝える内容である。washing machines and dryers を equipment「設備、機器」とまとめ、be replaced を「新しい機器を知らせる」と言い換えている。よって、(C)が正解。 equipment「設備、機器」",
          "choices": [
            {
              "label": "A",
              "jp": "滞納している支払いを求めること",
              "why": "【4】【5】に支払いや払い戻しの話は出てくるが、入居者が払っていないお金を請求する内容ではない。"
            },
            {
              "label": "B",
              "jp": "家賃の値上げを説明すること",
              "why": "家賃(rent)の話は一切出てこない。管理会社からのお知らせという形から想像で選ぶと外す。"
            },
            {
              "label": "C",
              "jp": "新しい設備を知らせること"
            },
            {
              "label": "D",
              "jp": "新しい管理者を紹介すること",
              "why": "最後の Ashley Graham, Property Manager は差出人の署名。新しく着任した人だという記述はない。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "お知らせによると、4月30日を過ぎると何が交換できなくなるか。",
          "correct": "【5】で「プリペイドカードを4月30日までに管理事務所へ持ってくれば残高を払い戻す」とあり、【6】で「その日を過ぎると it はもう交換できない」と続く。この it は【5】の a prepaid card を指す。【3】から、プリペイドカードは古い機械でしか使えなかったカードだと分かる。よって、(B)が正解。 no longer「もはや~ない」",
          "choices": [
            {
              "label": "A",
              "jp": "ランドリールームの鍵",
              "why": "【2】にランドリールームを閉鎖するとあるが、鍵の話は出てこない。"
            },
            {
              "label": "B",
              "jp": "古い機械用のカード"
            },
            {
              "label": "C",
              "jp": "モバイルアプリのクーポン",
              "why": "【4】の app は、新しい機械の支払い方法の1つとして出てくるだけ。クーポンの話はない。"
            },
            {
              "label": "D",
              "jp": "クレジットカードの領収書",
              "why": "【4】の credit card は新しい機械の支払い方法。交換の対象になっているのはプリペイドカードのほうである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "Hargrove Accounting\nNew Client Information\n\nName: Victor Gallo\n【1】Business: Corner Bloom Flowers, Phoenix\n【2】Services needed: [X] Tax preparation  [X] Payroll  [ ] Business planning\n【3】Preferred contact: [ ] Phone  [X] E-mail\n\nPlease describe your needs:\n【4】I opened my shop in January, and I now have three employees. 【5】My brother, who works as a bank teller, has been handling payroll for me, but he is moving to Seattle next month. 【6】I would also like someone to prepare my first annual tax return.\n\nFOR OFFICE USE ONLY\n【7】Received: March 3    Assigned to: Ms. Gentry",
      "bodyJp": "Hargrove Accounting\n新規顧客情報\n\n氏名: Victor Gallo\n【1】事業: Corner Bloom Flowers(Phoenix)\n【2】必要なサービス: [X] 税務申告書の作成  [X] 給与計算  [ ] 事業計画\n【3】希望する連絡方法: [ ] 電話  [X] Eメール\n\nご要望をお書きください:\n【4】1月に店を開き、今は従業員が3人います。【5】銀行の窓口係をしている兄が給与計算をやってくれていましたが、来月 Seattle に引っ越します。【6】また、初めての年次の確定申告書も作ってもらいたいと思っています。\n\n事務所記入欄\n【7】受付: 3月3日    担当: Gentry さん",
      "gloss": [
        {
          "w": "tax preparation",
          "m": "税務申告書の作成"
        },
        {
          "w": "payroll",
          "m": "給与計算、給与支払い業務"
        },
        {
          "w": "preferred",
          "m": "希望の、好ましい"
        },
        {
          "w": "bank teller",
          "m": "銀行の窓口係"
        },
        {
          "w": "handle",
          "m": "~を扱う、担当する"
        },
        {
          "w": "tax return",
          "m": "納税申告書",
          "star": "★ return は「申告書」。「返品」の意味ではない"
        },
        {
          "w": "assign A to B",
          "m": "A を B に割り当てる"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "Gallo さんは誰だと考えられるか。",
          "correct": "【1】の事業欄に Corner Bloom Flowers とあり、【4】で「1月に店を開き、今は従業員が3人いる」と書いている。自分で店を開いて人を雇っているので、事業主である。my shop を a business owner と言い換えている。よって、(D)が正解。 business owner「事業主」",
          "choices": [
            {
              "label": "A",
              "jp": "給与計算の担当者",
              "why": "【5】で給与計算をしてきたのは Gallo さんの兄。Gallo さん本人はその仕事を会計事務所に頼もうとしている側である。"
            },
            {
              "label": "B",
              "jp": "銀行の窓口係",
              "why": "【5】の a bank teller は兄の職業。関係代名詞 who の先行詞 My brother を見落とすと、Gallo さんのことだと読み違える。"
            },
            {
              "label": "C",
              "jp": "会計士",
              "why": "Hargrove Accounting は申し込み先の会計事務所で、【7】の Gentry さんがその担当者。Gallo さんは依頼する客のほうである。"
            },
            {
              "label": "D",
              "jp": "事業主"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "Gallo さんについて何が示されているか。",
          "correct": "【3】の希望する連絡方法の欄で、印が付いているのは Phone ではなく E-mail である。Eメールで連絡を受けたいということを、選択肢では「書かれた(文字の)連絡を受け取るほうを好む」と言い換えている。よって、(C)が正解。 written「書面の、文字による」",
          "choices": [
            {
              "label": "A",
              "jp": "何年も事業を営んでいる。",
              "why": "【4】で店を開いたのは1月、【6】で「初めての年次の確定申告」とあるので、まだ1年目である。"
            },
            {
              "label": "B",
              "jp": "もうすぐ別の都市に引っ越す。",
              "why": "【5】で Seattle に引っ越すのは兄(he = my brother)。主語を取り違えた人が選ぶ。"
            },
            {
              "label": "C",
              "jp": "書面での連絡を受け取るほうを好む。"
            },
            {
              "label": "D",
              "jp": "事業計画の支援を頼んでいる。",
              "why": "【2】で Business planning の欄には印が付いていない。頼んでいるのは税務申告と給与計算の2つである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Harmony Dental Care\n85 Oak Street, Columbus, OH 43215\n\n【1】Patient: Leo Garnier    Date of visit: May 14\n\n| Service | Amount |\n| Cleaning and checkup | $95.00 |\n| X-rays | $120.00 |\n| Filling, one tooth | $150.00 |\n【2】| Subtotal | $365.00 |\n【3】| Paid by Good Health Insurance | -$219.00 |\n【4】| Amount due | $146.00 |\n\n【5】Payment is due within 30 days. 【6】A $10.00 fee is added to balances paid after June 13.\n【7】Next appointment: June 4 with Dr. Hamid",
      "bodyJp": "Harmony Dental Care\n85 Oak Street, Columbus, OH 43215\n\n【1】患者: Leo Garnier    受診日: 5月14日\n\n| 内容 | 金額 |\n| 歯のクリーニングと検診 | 95.00ドル |\n| レントゲン | 120.00ドル |\n| 詰め物(1本) | 150.00ドル |\n【2】| 小計 | 365.00ドル |\n【3】| Good Health 保険による支払い | -219.00ドル |\n【4】| お支払い額 | 146.00ドル |\n\n【5】お支払いは30日以内にお願いします。【6】6月13日より後のお支払いには、10.00ドルの手数料が加算されます。\n【7】次回の予約: 6月4日、Hamid 先生",
      "gloss": [
        {
          "w": "checkup",
          "m": "検診、健康診断"
        },
        {
          "w": "filling",
          "m": "(歯の)詰め物"
        },
        {
          "w": "subtotal",
          "m": "小計"
        },
        {
          "w": "amount due",
          "m": "支払うべき金額、請求額"
        },
        {
          "w": "due",
          "m": "(支払いの)期限が来て"
        },
        {
          "w": "balance",
          "m": "未払い残高"
        },
        {
          "w": "appointment",
          "m": "(診察などの)予約"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "Garnier さんが6月20日に支払う場合、いくら払うことになるか。",
          "correct": "【4】のお支払い額は146.00ドル。【6】に「6月13日より後の支払いには10.00ドルの手数料が加算される」とある。6月20日は6月13日より後なので手数料がかかり、146+10=156ドルになる。よって、(B)が正解。 add A to B「A を B に加える」",
          "choices": [
            {
              "label": "A",
              "jp": "146.00ドル",
              "why": "表の Amount due だけを見て答えた人の誤答。6月20日という支払い日を【6】の条件に当てはめていない。"
            },
            {
              "label": "B",
              "jp": "156.00ドル"
            },
            {
              "label": "C",
              "jp": "219.00ドル",
              "why": "【3】の219.00ドルは保険会社が支払った分。Garnier さんが払う額ではない。"
            },
            {
              "label": "D",
              "jp": "365.00ドル",
              "why": "【2】の小計で、保険の支払いを引く前の金額。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "Garnier さんについて何が分かるか。",
          "correct": "請求書の最後の【7】に Next appointment: June 4 とある。5月14日に受診した Garnier さんは、6月4日に次の予約が入っている。つまり、近いうちにまたこの歯科に来る。よって、(B)が正解。 appointment「予約」 soon「近いうちに」",
          "choices": [
            {
              "label": "A",
              "jp": "レントゲン代を前払いした。",
              "why": "X-rays の120.00ドルは小計に含まれ、保険の支払いを引いた残りを請求されている。前払いしたという記述はない。"
            },
            {
              "label": "B",
              "jp": "近いうちにまたこの歯科に来る。"
            },
            {
              "label": "C",
              "jp": "6月4日に初めてこの歯科を受診した。",
              "why": "6月4日は【7】の次回の予約日。今回の受診日は【1】の5月14日で、どちらも初診かどうかは書かれていない。"
            },
            {
              "label": "D",
              "jp": "保険会社を変えた。",
              "why": "【3】に Good Health Insurance の名前が出るだけで、保険会社を変えたという話はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Hanover County History Museum - Visitor Reviews\n\nPosted by: Peter Higgins    Date: October 9    【1】Rating: 4 out of 5\n\n【2】I lead walking tours of the old town center, and I often recommend this museum to my groups at the end of a tour. 【3】Last week I visited again to see the new exhibit on the region's early railroads. 【4】The photographs are excellent, and the restored ticket office looks just as it did in 1910. 【5】The volunteers who staff the gallery also answer questions with real enthusiasm.\n\n【6】My only complaint concerns the audio guide. 【7】It is available only in English, and many of the people I bring here are from overseas. 【8】The museum's director told me that versions in French and Japanese are planned for next spring. 【9】When they are ready, this will be a five-star experience.",
      "bodyJp": "Hanover County 歴史博物館 - 来館者のレビュー\n\n投稿者: Peter Higgins    日付: 10月9日    【1】評価: 5点中4点\n\n【2】私は旧市街の中心部を歩くツアーを案内していて、ツアーの最後に、よくこの博物館を参加者に勧めています。【3】先週、この地域の初期の鉄道についての新しい展示を見に、また訪れました。【4】写真はすばらしく、復元された切符売り場は1910年当時そのままに見えます。【5】展示室を担当するボランティアの方々も、質問に熱心に答えてくれます。\n\n【6】唯一の不満は音声ガイドです。【7】英語でしか聞けないのですが、私がここに連れてくる人の多くは海外から来ています。【8】館長の話では、フランス語版と日本語版を来春に用意する予定だそうです。【9】それができれば、星5つの体験になるでしょう。",
      "gloss": [
        {
          "w": "lead",
          "m": "~を案内する、率いる"
        },
        {
          "w": "exhibit",
          "m": "展示"
        },
        {
          "w": "restored",
          "m": "復元された"
        },
        {
          "w": "ticket office",
          "m": "切符売り場"
        },
        {
          "w": "staff",
          "m": "~に人員を配置する、~を担当する",
          "star": "★ ここでは名詞でなく動詞"
        },
        {
          "w": "with enthusiasm",
          "m": "熱心に"
        },
        {
          "w": "complaint",
          "m": "不満、苦情"
        },
        {
          "w": "overseas",
          "m": "海外"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "Higgins さんは誰だと考えられるか。",
          "correct": "【2】で「旧市街の中心部を歩くツアーを案内している(lead walking tours)」と書き、【7】でも「私がここに連れてくる人」と言っている。人を連れて町を案内する仕事なので、ツアーガイドである。lead walking tours を a tour guide と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "鉄道の歴史家",
              "why": "【3】の展示のテーマが early railroads なので選ぶ人がいるが、Higgins さんはその展示を見に来た来館者である。"
            },
            {
              "label": "B",
              "jp": "博物館のボランティア",
              "why": "【5】のボランティアは、Higgins さんがほめている博物館側の人たち。本人ではない。"
            },
            {
              "label": "C",
              "jp": "博物館の館長",
              "why": "【8】で館長は Higgins さんに話をした相手として出てくる。投稿者本人ではない。"
            },
            {
              "label": "D",
              "jp": "ツアーガイド"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "Higgins さんは博物館の何が気に入らないか。",
          "correct": "【6】で「唯一の不満は音声ガイド」と言い、【7】で「英語でしか聞けない」と理由を述べている。the audio guide を a service と、only in English を in only one language と言い換えている。よって、(C)が正解。 complaint「不満」",
          "choices": [
            {
              "label": "A",
              "jp": "入館料が高すぎる。",
              "why": "料金の話はどこにも出てこない。レビューの「不満」と聞いて、よくある苦情を想像で選ぶと外す。"
            },
            {
              "label": "B",
              "jp": "ボランティアの知識が足りない。",
              "why": "【5】ではボランティアが熱心に質問に答えるとほめている。反対の内容である。"
            },
            {
              "label": "C",
              "jp": "あるサービスが1つの言語でしか提供されていない。"
            },
            {
              "label": "D",
              "jp": "展示の写真が少なすぎる。",
              "why": "【4】で写真は excellent「すばらしい」とほめている。量が少ないという話はない。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "新しい展示について述べられていないことは何か。",
          "correct": "NOT 問題なので、選択肢を1つずつ本文と照らし合わせる。(A)の写真は【4】の The photographs are excellent、(B)の復元された部屋は【4】の the restored ticket office、(D)のボランティアは【5】の The volunteers who staff the gallery で述べられている。別のチケットが必要かどうかは、どこにも書かれていない。よって、(C)が正解。 separate「別の」",
          "choices": [
            {
              "label": "A",
              "jp": "写真が含まれている。",
              "why": "【4】に The photographs are excellent とあり、述べられている。"
            },
            {
              "label": "B",
              "jp": "復元された部屋が目玉になっている。",
              "why": "【4】の the restored ticket office「復元された切符売り場」を a restored room と言い換えている。述べられている。"
            },
            {
              "label": "C",
              "jp": "別のチケットが必要である。"
            },
            {
              "label": "D",
              "jp": "ボランティアが担当している。",
              "why": "【5】の staff は「~を担当する」という動詞。The volunteers who staff the gallery で、展示室にボランティアがいることが述べられている。staff を名詞の「職員」と読むと、この文を見落とす。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "Gray Owl Books Opens Its Doors to New Writers\n\n【1】For the first time in ten years, Gray Owl Books will accept manuscripts from writers who do not have an agent. — [1] — 【2】The submission period runs from February 1 to February 28, and only nonfiction will be considered. 【3】We are especially interested in books about food, travel, and local history.\n\n【4】Manuscripts must be sent through the form on our Web site. — [2] — 【5】Printed copies mailed to our office will not be read or returned. 【6】Please include a one-page summary and the first three chapters, not the complete book.\n\n【7】Our editors expect to receive more than 2,000 submissions. — [3] — 【8】Writers whose work is selected will be contacted by May 15. Because of the large volume, we are unable to reply to everyone else. — [4] — We thank all writers in advance for their interest.",
      "bodyJp": "Gray Owl Books、新しい書き手に門戸を開く\n\n【1】Gray Owl Books は10年ぶりに、エージェントのいない書き手からの原稿を受け付けます。 — [1] — 【2】応募期間は2月1日から2月28日までで、対象はノンフィクションのみです。【3】特に、食べ物、旅行、地域の歴史についての本を求めています。\n\n【4】原稿は、当社ウェブサイトのフォームから送ってください。 — [2] — 【5】事務所に郵送された印刷物は、読まずに、返却もいたしません。【6】本の全文ではなく、1ページの概要と最初の3章を添えてください。\n\n【7】編集者は2,000件を超える応募があると見込んでいます。 — [3] — 【8】作品が選ばれた書き手には、5月15日までに連絡します。応募数が多いため、それ以外の方には返信できません。 — [4] — 皆様のご関心に、あらかじめお礼申し上げます。",
      "gloss": [
        {
          "w": "open one's doors to ~",
          "m": "~に門戸を開く、受け入れる"
        },
        {
          "w": "manuscript",
          "m": "原稿"
        },
        {
          "w": "agent",
          "m": "(作家の)代理人、エージェント"
        },
        {
          "w": "submission",
          "m": "応募、提出(物)"
        },
        {
          "w": "nonfiction",
          "m": "ノンフィクション(事実に基づく作品)"
        },
        {
          "w": "summary",
          "m": "概要、要約"
        },
        {
          "w": "volume",
          "m": "量"
        },
        {
          "w": "in advance",
          "m": "あらかじめ"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "Gray Owl Books について何が示されているか。",
          "correct": "【1】に「10年ぶりに(For the first time in ten years)、エージェントのいない書き手からの原稿を受け付ける」とある。裏を返せば、この10年はエージェントを通した原稿しか受け付けていなかったことになる。これを「ふだんはエージェントと仕事をしている」と言い換えている。よって、(B)が正解。 usually「ふだんは」",
          "choices": [
            {
              "label": "A",
              "jp": "2,000冊の本を出版する予定である。",
              "why": "【7】の2,000は、届くと見込んでいる応募の数。出版する本の数ではない。"
            },
            {
              "label": "B",
              "jp": "ふだんはエージェントと仕事をしている。"
            },
            {
              "label": "C",
              "jp": "印刷された原稿を返却する。",
              "why": "【5】に「郵送された印刷物は読まず、返却もしない」とある。反対の内容である。"
            },
            {
              "label": "D",
              "jp": "地域の歴史の本だけを出版している。",
              "why": "【3】で local history は、特に求めている3つのテーマの1つにすぎない。また、出版物全体がそれだけだという話でもない。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "書き手は何を送るよう求められているか。",
          "correct": "【6】に「本の全文ではなく、1ページの概要と最初の3章を添えてください」とある。a one-page summary and the first three chapters を、選択肢では a summary and part of a book「概要と本の一部」と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "印刷した第1章",
              "why": "【4】【5】から、原稿はウェブサイトのフォームで送るもので、印刷物は読まれない。また、求められているのは最初の3章である。"
            },
            {
              "label": "B",
              "jp": "原稿の全文",
              "why": "【6】の not the complete book「全文ではなく」を読み落とすと選んでしまう。"
            },
            {
              "label": "C",
              "jp": "エージェントからの手紙",
              "why": "【1】で、今回はエージェントのいない書き手を受け付けると言っている。エージェントの手紙は求められていない。"
            },
            {
              "label": "D",
              "jp": "概要と本の一部"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "[1]、[2]、[3]、[4]のうち、次の文が入るのに最もふさわしいのはどこか。\n「これが、当社が受け付ける唯一の方法です。」",
          "correct": "挿入文の this ... method「この方法」が何を指すかを考える。方法が書かれているのは【4】の「原稿はウェブサイトのフォームから送る」である。[2]に入れると、「フォームで送ってください。これが唯一の方法です。郵送された印刷物は読みません(【5】)」となり、フォーム以外は受け付けないという流れが自然につながる。よって、(B)が正解。 method「方法」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前の【1】は、エージェントのいない書き手も受け付けるという話で、送り方はまだ出てこない。this method が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3]の前の【7】は応募数の見込み。方法の話ではないので this method がつながらない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]の前は、選ばれなかった人には返信できないという話。連絡の仕方の話なので「方法」に見えるが、「当社が受け付ける(we accept)」方法とは合わない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Horizon Radio 101.5 Listener Survey\n\n【1】Help us plan next year's programs! 【2】Return this form by November 30, and you will be entered in a drawing for two concert tickets.\n\n1. When do you usually listen to Horizon Radio?\n【3】Mostly after midnight, in my cab. Passengers often ask me to turn it up.\n\n2. Which program do you enjoy most, and why?\n【4】Night Lines with Sam Goh. He plays the songs that my passengers and I request.\n\n3. Is there anything you would like us to change?\n【5】The traffic reports stop at 10:00 P.M. 【6】Drivers like me need them most after concerts end at the arena.\n\n4. May we contact you about your answers?\n[X] Yes  [ ] No\n【7】Name: Felipe Guerrero    Phone: 602-555-0148",
      "bodyJp": "Horizon Radio 101.5 リスナーアンケート\n\n【1】来年の番組づくりにご協力ください!【2】11月30日までにこの用紙をご返送いただくと、コンサートのチケット2枚が当たる抽選に参加できます。\n\n1. ふだん、いつ Horizon Radio を聞いていますか。\n【3】たいていは真夜中を過ぎてから、自分のタクシーの中で。お客さんから、よく音を大きくしてと頼まれます。\n\n2. いちばん好きな番組はどれですか。その理由は何ですか。\n【4】Sam Goh の Night Lines。お客さんや私がリクエストした曲をかけてくれます。\n\n3. 変えてほしいことはありますか。\n【5】交通情報が午後10時で終わってしまいます。【6】私のような運転手がいちばん必要とするのは、アリーナでコンサートが終わったあとです。\n\n4. ご回答について、ご連絡してもよろしいですか。\n[X] はい  [ ] いいえ\n【7】氏名: Felipe Guerrero    電話: 602-555-0148",
      "gloss": [
        {
          "w": "survey",
          "m": "アンケート、調査"
        },
        {
          "w": "be entered in ~",
          "m": "~に参加登録される"
        },
        {
          "w": "drawing",
          "m": "抽選",
          "star": "★「絵」ではない"
        },
        {
          "w": "cab",
          "m": "タクシー"
        },
        {
          "w": "passenger",
          "m": "乗客"
        },
        {
          "w": "turn up ~",
          "m": "~の音量を上げる"
        },
        {
          "w": "traffic report",
          "m": "交通情報"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "Guerrero さんは誰だと考えられるか。",
          "correct": "【3】で「真夜中を過ぎてから、自分のタクシー(my cab)の中で聞く」「お客さん(Passengers)に音を大きくしてと頼まれる」と答え、【6】でも Drivers like me「私のような運転手」と書いている。cab はタクシーのこと。よって、(A)が正解。 cab「タクシー」",
          "choices": [
            {
              "label": "A",
              "jp": "タクシーの運転手"
            },
            {
              "label": "B",
              "jp": "ラジオ番組の司会者",
              "why": "番組で曲をかけているのは【4】の Sam Goh。Guerrero さんはその番組を聞いているリスナーである。"
            },
            {
              "label": "C",
              "jp": "コンサートの出演者",
              "why": "concert は【2】の抽選の景品と、【6】のコンサート帰りの客の話に出てくるだけ。本人が出演するわけではない。"
            },
            {
              "label": "D",
              "jp": "交通情報のリポーター",
              "why": "【5】の traffic reports は、Guerrero さんが聞きたい番組の中身。伝える側ではない。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "Guerrero さんは何を提案しているか。",
          "correct": "変えてほしいことを尋ねる質問3に対し、【5】で「交通情報が午後10時で終わってしまう」、【6】で「運転手がいちばん必要とするのはコンサートが終わったあと」と答えている。つまり、交通情報を10時より遅くまで続けてほしいということである。traffic reports を a type of report と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "コンサートのチケットをもっと配ること",
              "why": "【2】のチケットはアンケートを返した人への抽選の景品。Guerrero さんの要望ではない。"
            },
            {
              "label": "B",
              "jp": "リスナーのリクエストをもっとかけること",
              "why": "【4】でリクエスト曲をかけてくれることは好きな理由として挙げている。増やしてほしいとは言っていない。"
            },
            {
              "label": "C",
              "jp": "番組を早い時間に移すこと",
              "why": "要望は早めることではなく、10時で終わる交通情報を遅くまで続けること。方向が反対である。"
            },
            {
              "label": "D",
              "jp": "ある種類の情報を遅い時間まで続けること"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "アンケートについて何が示されているか。",
          "correct": "アンケートの冒頭の【2】に「11月30日までに返送すると、コンサートのチケット2枚が当たる抽選に参加できる」とある。drawing「抽選」で当たるチケットを、選択肢では win a prize「賞品が当たる」と言い換えている。よって、(C)が正解。 participant「参加者」 prize「賞品」",
          "choices": [
            {
              "label": "A",
              "jp": "電話で回答しなければならない。",
              "why": "【7】の電話番号は、質問4で「連絡してもよいか」に答えた連絡先。アンケートは用紙を返送(Return this form)するものである。"
            },
            {
              "label": "B",
              "jp": "運転手だけに送られた。",
              "why": "【6】の Drivers like me は、回答者の Guerrero さんが自分について書いた言葉。アンケートはリスナー全般に向けたものである。"
            },
            {
              "label": "C",
              "jp": "参加者は賞品が当たる可能性がある。"
            },
            {
              "label": "D",
              "jp": "Goh さんが作った。",
              "why": "【4】で Goh さんは番組の司会者として名前が出るだけ。アンケートを作ったという記述はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "To: Joanna Hart <jhart@lakeshoreelectronics.com>\nFrom: Michael Grady <m.grady@hoffmanelectronics.com>\nDate: July 21\nSubject: RE: Order for SP-40 speakers\nAttachment: revised_schedule.pdf\n\nDear Ms. Hart,\n\n【1】Thank you for your order of 600 SP-40 wireless speakers for your stores in Ohio. 【2】Unfortunately, the shipment will arrive about three weeks later than we promised. 【3】Our battery supplier has stopped making the type we use, so we had to test a replacement to ensure that it meets our safety standards. 【4】Those tests were completed on Friday, and production will resume next week.\n\n【5】I understand that you had planned to feature the speakers in your August catalog. 【6】To reduce the impact of the delay, we can send 200 units now, using batteries from our remaining stock, and the other 400 by August 25. 【7】Alternatively, we can ship all 600 together and lower the price by 5 percent. 【8】Please let me know which option you prefer by July 25 so that I can reserve the units.\n\n【9】The attached document shows the revised production dates.\n\nSincerely,\n\nMichael Grady\nSales Manager, Hoffman Electronics",
      "bodyJp": "宛先: Joanna Hart <jhart@lakeshoreelectronics.com>\n差出人: Michael Grady <m.grady@hoffmanelectronics.com>\n日付: 7月21日\n件名: RE: SP-40 スピーカーのご注文\n添付: revised_schedule.pdf\n\nHart 様\n\n【1】Ohio 州の貴店向けに、SP-40 ワイヤレススピーカーを600台ご注文いただき、ありがとうございます。【2】あいにく、お届けはお約束より3週間ほど遅れる見込みです。【3】当社が使っている種類の電池を、電池の仕入れ先が作らなくなったため、代わりの電池が当社の安全基準を満たすかどうかを試験する必要がありました。【4】その試験は金曜日に終わり、来週から生産を再開します。\n\n【5】8月のカタログでこのスピーカーを大きく取り上げるご予定だったと承知しております。【6】遅れによる影響を小さくするため、在庫に残っている電池を使って200台を今すぐお送りし、残りの400台を8月25日までにお送りすることができます。【7】あるいは、600台をまとめて発送し、価格を5パーセント下げることもできます。【8】台数を確保しておけるよう、どちらがよいか7月25日までにお知らせください。\n\n【9】添付の書類に、変更後の生産日程を載せています。\n\nよろしくお願いいたします。\n\nMichael Grady\n営業部長、Hoffman Electronics",
      "gloss": [
        {
          "w": "shipment",
          "m": "発送品、出荷"
        },
        {
          "w": "supplier",
          "m": "仕入れ先、供給業者"
        },
        {
          "w": "replacement",
          "m": "代わりのもの"
        },
        {
          "w": "ensure that ~",
          "m": "確実に~であるようにする"
        },
        {
          "w": "resume",
          "m": "~を再開する"
        },
        {
          "w": "feature",
          "m": "~を大きく取り上げる、目玉にする",
          "star": "★ 名詞の「特徴」と混同しない"
        },
        {
          "w": "impact",
          "m": "影響"
        },
        {
          "w": "remaining stock",
          "m": "残っている在庫"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "Grady さんはなぜ Hart さんにメールを書いたのか。",
          "correct": "注文へのお礼(【1】)のすぐあと、【2】で Unfortunately「あいにく」と切り出し、「お届けが約束より3週間ほど遅れる」と伝えている。メールの残りは、その原因(【3】)と対応策(【6】【7】)の説明である。配送の遅れを a problem with an order と言い換えている。よって、(A)が正解。 report「~を知らせる」",
          "choices": [
            {
              "label": "A",
              "jp": "注文に問題が起きたことを知らせるため"
            },
            {
              "label": "B",
              "jp": "発送品の代金を請求するため",
              "why": "【7】に価格を下げる話は出てくるが、支払いを求める内容ではない。"
            },
            {
              "label": "C",
              "jp": "新しいスピーカーの型を紹介するため",
              "why": "【3】の replacement は代わりの「電池」のこと。スピーカーは注文済みの SP-40 のままである。"
            },
            {
              "label": "D",
              "jp": "セールの日付を確認するため",
              "why": "【8】の7月25日は、どちらの案にするかの返事の期限。セールの日付ではない。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "問題の原因は何だったか。",
          "correct": "【3】に「当社が使っている種類の電池を、仕入れ先が作らなくなった(has stopped making)」とあり、そのため代わりの電池の試験が必要になって遅れた。電池を a part「部品」と、has stopped making を is no longer being produced と言い換えている。よって、(C)が正解。 no longer「もはや~ない」",
          "choices": [
            {
              "label": "A",
              "jp": "工場が修理のため閉鎖された。",
              "why": "【4】の production will resume「生産を再開する」から工場の休止を想像した人が選ぶ。止まった理由は修理ではなく電池である。"
            },
            {
              "label": "B",
              "jp": "一部のスピーカーが安全試験に通らなかった。",
              "why": "【3】【4】の試験は、代わりの電池が基準を満たすかを確かめるもので、金曜日に終わっている。不合格になったという話はない。"
            },
            {
              "label": "C",
              "jp": "ある部品が作られなくなった。"
            },
            {
              "label": "D",
              "jp": "注文品が間違った店に送られた。",
              "why": "【1】に stores in Ohio とあるが、送り先を間違えたという話は出てこない。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "第2段落・1行目の \"feature\" に最も意味が近いのは",
          "correct": "【5】の you had planned to feature the speakers in your August catalog は、「8月のカタログでスピーカーを feature する予定だった」という意味。カタログの中で商品を目立たせて紹介する、つまり「大きく取り上げる」ことである。最も近いのは highlight「~を目立たせる、強調する」。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を生産する",
              "why": "スピーカーを作るのは Hoffman Electronics のほう。小売店の Hart さんがカタログで「生産する」のは意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~を修理する",
              "why": "カタログに載せることと修理は結び付かない。"
            },
            {
              "label": "C",
              "jp": "~を目立たせる"
            },
            {
              "label": "D",
              "jp": "~を測る",
              "why": "feature を名詞の「特徴」と覚えている人が、性能を測るような意味を連想して選ぶ。カタログの文脈に合わない。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "SP-40 スピーカーについて何が分かるか。",
          "correct": "【6】に「在庫に残っている電池を使って200台を今すぐ送れる」とある。600台のうち、今すぐ用意できるのは200台に限られるということである。200 units now を、選択肢では A limited number are ready now「限られた数が今すぐ用意できる」と言い換えている。よって、(A)が正解。 limited「限られた」",
          "choices": [
            {
              "label": "A",
              "jp": "限られた数が今すぐ用意できる。"
            },
            {
              "label": "B",
              "jp": "店頭で割引価格で売られる。",
              "why": "【7】の5パーセント値下げは、Hoffman が Hart さんの会社に売る価格の話。店頭での販売価格ではない。"
            },
            {
              "label": "C",
              "jp": "金曜日に試験された。",
              "why": "【4】で金曜日に終わったのは、代わりの「電池」の試験。スピーカーを試験したわけではない。"
            },
            {
              "label": "D",
              "jp": "すべてが8月25日に届く。",
              "why": "【6】で8月25日までに送るのは「残りの400台」。600台全部ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Gold Star Office Wholesale\n\n【1】Why pay retail prices? Gold Star Office Wholesale supplies more than 3,000 businesses across the Midwest with paper, ink, furniture, and cleaning products.\n\n- 【2】Free next-day delivery on orders over $150 within 40 miles of our Indianapolis warehouse\n- Same-day delivery of ink and toner within the city for a $9.95 fee\n- 【3】Save 10% on orders of 20 or more cases of copy paper\n- 【4】A dedicated account manager for every customer who spends $5,000 or more per year\n- 【5】Removal of used office furniture when you buy new desks or chairs. 【6】We pick up those items at no cost and donate them to local charities.\n\n【7】Open an account this month and receive a $25 credit toward your first order. 【8】Accounts can be opened online in about five minutes, and there is no membership fee. Our service team is available from 7:00 A.M. to 7:00 P.M., Monday through Saturday.\n\nVisit www.goldstaroffice.com/business or call 317-555-0162 to speak with our sales team.",
      "bodyJp": "Gold Star Office Wholesale\n\n【1】小売価格で買う必要はありません。Gold Star Office Wholesale は、中西部の3,000を超える企業に、紙、インク、家具、清掃用品をお届けしています。\n\n- 【2】Indianapolis の倉庫から40マイル以内なら、150ドルを超えるご注文は翌日配送が無料\n- 市内なら、9.95ドルの料金でインクとトナーを当日配送\n- 【3】コピー用紙を20箱以上ご注文で10%割引\n- 【4】年間5,000ドル以上ご利用のお客様には、すべて専任の担当者がつきます\n- 【5】新しい机や椅子をお買い上げの際は、使用済みの事務用家具を引き取ります。【6】引き取った品は無料で回収し、地域の慈善団体に寄付します。\n\n【7】今月中に口座を開設すると、初回のご注文に使える25ドル分のクレジットを差し上げます。【8】口座はオンラインで約5分で開設でき、会費はかかりません。サービス担当チームは、月曜日から土曜日の午前7時から午後7時まで対応しています。\n\n営業チームへのご相談は、www.goldstaroffice.com/business をご覧になるか、317-555-0162 までお電話ください。",
      "gloss": [
        {
          "w": "wholesale",
          "m": "卸売り"
        },
        {
          "w": "retail price",
          "m": "小売価格"
        },
        {
          "w": "supply A with B",
          "m": "A に B を供給する"
        },
        {
          "w": "case",
          "m": "(商品の)1箱、ケース"
        },
        {
          "w": "dedicated",
          "m": "専任の、専用の"
        },
        {
          "w": "account manager",
          "m": "(顧客の)担当者"
        },
        {
          "w": "donate A to B",
          "m": "A を B に寄付する"
        },
        {
          "w": "credit",
          "m": "(支払いに使える)クレジット、値引き額"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "この広告は誰に向けたものだと考えられるか。",
          "correct": "【1】で「小売価格で買う必要はない」と呼びかけ、「3,000を超える企業に、紙、インク、家具、清掃用品を供給している」と紹介している。続く特典も、コピー用紙の箱買いや事務用家具の購入など、会社が事務用品を買うときの話である。よって、(A)が正解。 office supplies「事務用品」",
          "choices": [
            {
              "label": "A",
              "jp": "事務用品を買う会社"
            },
            {
              "label": "B",
              "jp": "家具を必要としている慈善団体",
              "why": "【6】の charities は、引き取った家具の寄付先として出てくるだけ。広告が呼びかけている客ではない。"
            },
            {
              "label": "C",
              "jp": "事務用家具を修理する人",
              "why": "【5】の家具は引き取って寄付するもので、修理の話は出てこない。"
            },
            {
              "label": "D",
              "jp": "配達の仕事を探している運転手",
              "why": "【2】の delivery は Gold Star が客に提供するサービス。運転手を募集しているわけではない。"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "年に5,000ドル使う客には、何が提供されるか。",
          "correct": "【4】に「年間5,000ドル以上利用する客には、すべて専任の担当者(A dedicated account manager)がつく」とある。自分専用の担当者を、選択肢では A personal contact at the company「会社の中の個人的な窓口」と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "翌日配送の無料サービス",
              "why": "【2】の無料翌日配送の条件は、1回150ドルを超える注文と倉庫から40マイル以内という距離。年間の利用額ではない。"
            },
            {
              "label": "B",
              "jp": "会社の専任の窓口"
            },
            {
              "label": "C",
              "jp": "10パーセントの割引",
              "why": "【3】の10%割引は、コピー用紙を20箱以上注文したときのもの。"
            },
            {
              "label": "D",
              "jp": "25ドル分のクレジット",
              "why": "【7】の25ドルは、今月中に口座を開設した人への特典。年間の利用額とは関係ない。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "広告によると、Gold Star は古い家具をどうするか。",
          "correct": "【5】で「新しい机や椅子を買うと、使用済みの事務用家具を引き取る」とあり、【6】で「無料で回収し、地域の慈善団体に寄付する(donate)」と続く。donate を gives it away「それを人に譲る」と言い換えている。よって、(B)が正解。 give away「~を無償で譲る」",
          "choices": [
            {
              "label": "A",
              "jp": "安い値段で売る。",
              "why": "Gold Star は新しい商品を卸値で売る会社だが、引き取った古い家具は売らずに寄付している。"
            },
            {
              "label": "B",
              "jp": "無償で譲る。"
            },
            {
              "label": "C",
              "jp": "料金をとって修理する。",
              "why": "修理の話は出てこない。【6】の at no cost「無料で」は回収のことである。"
            },
            {
              "label": "D",
              "jp": "倉庫に保管する。",
              "why": "【2】の Indianapolis の倉庫は、配送の距離の基準として出てくるだけ。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "口座の開設について何が示されているか。",
          "correct": "【8】に「口座はオンラインで約5分で開設でき、会費(membership fee)はかからない」とある。会費がないことを、選択肢では It does not cost anything「何も費用がかからない」と言い換えている。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "25ドルの保証金が必要である。",
              "why": "【7】の25ドルは、開設した人が「受け取る」クレジット。払うお金ではない。"
            },
            {
              "label": "B",
              "jp": "電話でしなければならない。",
              "why": "【8】で口座はオンラインで開設できるとある。最後の電話番号は営業チームへの問い合わせ先である。"
            },
            {
              "label": "C",
              "jp": "1営業日かかる。",
              "why": "【8】で開設にかかるのは about five minutes「約5分」。"
            },
            {
              "label": "D",
              "jp": "費用がかからない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "https://www.hollinspackaging.com/custom Home | Products | Custom Orders | Contact Us\n\nCustom Printed Boxes\n\n【1】Since 1994, Hollins Packaging has made shipping boxes for online stores, bakeries, and gift shops. — [1] — 【2】Our custom service lets you print your logo and colors on any box in our catalog.\n\nHere is how it works. 【3】First, upload your design and choose a box size. — [2] — 【4】Within two business days, one of our designers will send you a digital sample to review. 【5】Once you approve it, we will print a small batch of ten boxes and mail them to you. — [3] — 【6】Production of the full order begins only after you are satisfied.\n\n【7】The minimum order is 250 boxes. 【8】Most orders are shipped within 12 business days of final approval, but orders of 5,000 boxes or more may take an additional week. — [4] — 【9】Customers who reorder the same design within a year pay no setup fee. Questions? Our customer team replies to every message within one business day.",
      "bodyJp": "https://www.hollinspackaging.com/custom ホーム | 製品 | 特注 | お問い合わせ\n\nオリジナル印刷の箱\n\n【1】1994年以来、Hollins Packaging は、オンラインショップ、パン屋、ギフトショップ向けに配送用の箱を作ってきました。 — [1] — 【2】特注サービスでは、カタログにあるどの箱にも、お客様のロゴと色を印刷できます。\n\n流れは次のとおりです。【3】まず、デザインをアップロードし、箱のサイズを選んでください。 — [2] — 【4】2営業日以内に、当社のデザイナーがご確認用のデジタル見本をお送りします。【5】見本をご承認いただいたら、10個の箱を少量だけ試しに印刷して郵送します。 — [3] — 【6】全数の製造は、お客様にご満足いただいてから始めます。\n\n【7】最低注文数は250個です。【8】ほとんどのご注文は最終承認から12営業日以内に発送しますが、5,000個以上のご注文は、さらに1週間かかることがあります。 — [4] — 【9】1年以内に同じデザインで再注文されるお客様は、初期費用がかかりません。ご質問はありますか。お客様担当チームが、すべてのメッセージに1営業日以内にお返事します。",
      "gloss": [
        {
          "w": "custom",
          "m": "特注の、オリジナルの"
        },
        {
          "w": "shipping box",
          "m": "配送用の箱"
        },
        {
          "w": "upload",
          "m": "~をアップロードする"
        },
        {
          "w": "business day",
          "m": "営業日"
        },
        {
          "w": "approve",
          "m": "~を承認する"
        },
        {
          "w": "batch",
          "m": "1回分の生産量、ひと束"
        },
        {
          "w": "setup fee",
          "m": "初期費用、準備費"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "Hollins Packaging はどのような会社か。",
          "correct": "【1】に「1994年以来、オンラインショップ、パン屋、ギフトショップ向けに配送用の箱を作ってきた(has made shipping boxes)」とある。ページ全体も、箱にロゴを印刷して作る特注サービスの説明である。よって、(C)が正解。 maker「製造会社」",
          "choices": [
            {
              "label": "A",
              "jp": "パン屋向けの材料業者",
              "why": "【1】の bakeries は箱を買う客の1つ。パン屋に材料を納める業者という意味ではない。"
            },
            {
              "label": "B",
              "jp": "オンラインショップ",
              "why": "【1】の online stores も箱を買う客。Hollins 自身がネットで物を売る店だというわけではない。"
            },
            {
              "label": "C",
              "jp": "箱の製造会社"
            },
            {
              "label": "D",
              "jp": "デザイン事務所",
              "why": "【4】に designers が出てくるが、印刷する箱の見本を作る係。デザインそのものを売る会社ではない。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "客がデジタル見本を承認したあと、何が起こるか。",
          "correct": "【5】に「見本を承認(approve)したら、10個の箱を少量だけ試しに印刷して郵送する」とある。a small batch of ten boxes を A few boxes と、mail them to you を「確認のために送られる」と言い換えている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "全数の製造が始まる。",
              "why": "【6】で全数の製造が始まるのは、試しの10個を見て客が満足したあと。見本を承認した直後ではない。手順を1つ飛ばして読むと選んでしまう。"
            },
            {
              "label": "B",
              "jp": "確認のために少数の箱が送られる。"
            },
            {
              "label": "C",
              "jp": "初期費用が請求される。",
              "why": "setup fee は【9】で、1年以内の再注文なら不要と出てくるだけ。承認のあとに請求するという記述はない。"
            },
            {
              "label": "D",
              "jp": "デザイナーが客に電話をかける。",
              "why": "【4】でデザイナーがするのは見本を送ることで、しかも承認より前の段階である。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "6,000個の注文について何が分かるか。",
          "correct": "【8】に「ほとんどの注文は最終承認から12営業日以内に発送するが、5,000個以上の注文はさらに1週間かかることがある」とある。6,000個は5,000個以上なので、12営業日を超える可能性がある。よって、(D)が正解。 additional「追加の」",
          "choices": [
            {
              "label": "A",
              "jp": "1年以内に注文しなければならない。",
              "why": "【9】の within a year は、初期費用が不要になる再注文の条件。注文の期限ではない。"
            },
            {
              "label": "B",
              "jp": "デジタル見本が必要ない。",
              "why": "【4】【5】の見本の手順は全注文に共通で、数が多いと省けるという記述はない。"
            },
            {
              "label": "C",
              "jp": "初期費用なしで印刷される。",
              "why": "【9】で初期費用が不要なのは、1年以内に同じデザインを再注文する客。数の多さとは関係ない。"
            },
            {
              "label": "D",
              "jp": "発送まで12営業日より長くかかる可能性がある。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "[1]、[2]、[3]、[4]のうち、次の文が入るのに最もふさわしいのはどこか。\n「この試しの分には料金がかかりません。」",
          "correct": "挿入文の this trial batch「この試しの分」が指すものを探す。【5】に「10個の箱を少量だけ(a small batch of ten boxes)試しに印刷して郵送する」とあり、batch という語もそのまま出てくる。[3]に入れると、「試しに10個送る。この試しの分は無料。満足したら全数を製造する(【6】)」と自然につながる。よって、(C)が正解。 trial「試しの」 charge「料金」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前は会社の紹介で、試しに作るものはまだ出てこない。this trial batch が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2]の前はデザインのアップロードの話。次の【4】のデジタル見本も「試し」に見えるが、batch「ひと束の生産分」は実際に印刷した箱を指すので、【5】より前には置けない。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]の前は大口注文の発送日数の話。料金の話に見える【9】の初期費用の前だが、this trial batch とはつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nGolden Hour Cosmetics\nDaily Glow Launch Demonstrations - Texas\n\n| Date | Store | City | Hours |\n【1】| Tuesday, March 10 | Lakeview Mall | Austin | 10:00 A.M.-2:00 P.M. |\n【2】| Wednesday, March 11 | Riverside Center | San Antonio | 1:00 P.M.-5:00 P.M. |\n【3】| Friday, March 13 | Market Square | Houston | 11:00 A.M.-3:00 P.M. |\n【4】| Saturday, March 14 | Central Mall | Dallas | 12:00 P.M.-6:00 P.M. |\n\n【5】At each event, a makeup artist will show how to use the new Daily Glow skin care line. 【6】Customers who buy any two Daily Glow products will receive a free travel-size cleanser. 【7】Mia Hayashi will lead every demonstration except the one on March 13, which will be led by Carmen Gutierrez.\n\n[DOCUMENT 2]\nTo: Daniel Goto <dgoto@goldenhourcosmetics.com>\nFrom: Olivia Hendricks <olivia.h@shopmail.com>\nDate: March 4\nSubject: Next week's demonstration\n\nDear Mr. Goto,\n\n【8】I am writing about next week's Daily Glow event at our store. 【9】Last year's demonstration drew heavy traffic, and some of our regular customers had trouble reaching the checkout counter. This year, I would like to make one change. 【10】Could the event begin and end one hour later than scheduled? 【11】We have only three employees on the sales floor in the morning. If that is not possible, we will still be happy to host the event as planned.\n\n【12】I was also sorry to see that Ms. Hayashi will not be coming to our store this time. Several customers have asked about her since last year.\n\nBest regards,\n\nOlivia Hendricks",
      "bodyJp": "[文書1]\nGolden Hour Cosmetics\nDaily Glow 発売記念の実演 - Texas\n\n| 日付 | 店舗 | 都市 | 時間 |\n【1】| 3月10日(火) | Lakeview Mall | Austin | 午前10時-午後2時 |\n【2】| 3月11日(水) | Riverside Center | San Antonio | 午後1時-午後5時 |\n【3】| 3月13日(金) | Market Square | Houston | 午前11時-午後3時 |\n【4】| 3月14日(土) | Central Mall | Dallas | 午後12時-午後6時 |\n\n【5】各会場では、メイクアップアーティストが新しい Daily Glow スキンケアシリーズの使い方を実演します。【6】Daily Glow の製品をどれでも2つお買い上げのお客様には、旅行用サイズの洗顔料を差し上げます。【7】実演はすべて Mia Hayashi が担当しますが、3月13日だけは Carmen Gutierrez が担当します。\n\n[文書2]\n宛先: Daniel Goto <dgoto@goldenhourcosmetics.com>\n差出人: Olivia Hendricks <olivia.h@shopmail.com>\n日付: 3月4日\n件名: 来週の実演\n\nGoto 様\n\n【8】来週、当店で行う Daily Glow のイベントの件でご連絡しました。【9】昨年の実演には大勢の人が詰めかけ、常連のお客様の中にはレジまでたどり着けない方もいました。今年は1つ変更をお願いしたいと思います。【10】イベントの開始と終了を、予定より1時間ずつ遅らせていただけないでしょうか。【11】午前中は売り場の従業員が3人しかいないのです。それが難しければ、予定どおりのイベントでも喜んでお迎えします。\n\n【12】また、今回 Hayashi さんが当店に来られないと知って残念に思いました。昨年から、何人ものお客様に Hayashi さんのことを尋ねられています。\n\nよろしくお願いいたします。\n\nOlivia Hendricks",
      "gloss": [
        {
          "w": "launch",
          "m": "発売、新発売"
        },
        {
          "w": "demonstration",
          "m": "実演"
        },
        {
          "w": "skin care line",
          "m": "スキンケア製品のシリーズ",
          "star": "★ line は「商品の系列」"
        },
        {
          "w": "travel-size",
          "m": "旅行用サイズの"
        },
        {
          "w": "cleanser",
          "m": "洗顔料"
        },
        {
          "w": "draw",
          "m": "~を引き寄せる、集める"
        },
        {
          "w": "checkout counter",
          "m": "レジ"
        },
        {
          "w": "sales floor",
          "m": "売り場"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "Daily Glow シリーズについて何が示されているか。",
          "correct": "文書1の予定表の下、【6】に「Daily Glow の製品をどれでも2つ買った客は、旅行用サイズの洗顔料を無料でもらえる」とある。a free travel-size cleanser を a free item と言い換えている。よって、(A)が正解。 buyer「購入者」",
          "choices": [
            {
              "label": "A",
              "jp": "購入者は無料の品物をもらえる。"
            },
            {
              "label": "B",
              "jp": "Texas でしか売られていない。",
              "why": "文書1の見出しの Texas は、実演を行う場所の話。商品を売る地域が Texas に限られるとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "昨年発売された。",
              "why": "文書2の【9】の Last year's demonstration に引かれる誤答。【5】に the new Daily Glow skin care line とあり、見出しも Launch「発売」なので、新しく出るシリーズである。"
            },
            {
              "label": "D",
              "jp": "店の従業員が実演する。",
              "why": "【5】【7】で実演するのはメイクアップアーティストの Hayashi さんか Gutierrez さん。店の従業員ではない。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "メールの第1段落・2行目の \"traffic\" に最も意味が近いのは",
          "correct": "文書2の【9】の Last year's demonstration drew heavy traffic は、「昨年の実演は heavy traffic を引き寄せた」という意味で、続けて「常連客がレジまでたどり着けなかった」とある。店の中に人が押し寄せたということなので、ここでの traffic は「人の往来、人出」。最も近いのは crowds「群衆、人だかり」。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "取引",
              "why": "traffic には「(不正な)取引」の意味もあるが、レジまでたどり着けないという続きに合わない。"
            },
            {
              "label": "B",
              "jp": "車両",
              "why": "traffic を「交通、車の流れ」とだけ覚えている人が選ぶ。ここは店の中の話で、客がレジに近づけなかったという流れである。"
            },
            {
              "label": "C",
              "jp": "人だかり"
            },
            {
              "label": "D",
              "jp": "信号",
              "why": "traffic light「信号機」からの連想で選ぶと外す。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Hendricks さんはどこで働いていると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2の【12】で、Hendricks さんは「今回 Hayashi さんが当店に来ないと知って残念だ」と書いている。文書1の【7】には「実演はすべて Hayashi さんが担当するが、3月13日だけは Gutierrez さんが担当する」とある。Hayashi さんが来ないのは3月13日の会場なので、【3】から Hendricks さんの店は Market Square だと分かる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Lakeview Mall",
              "why": "3月10日の Lakeview Mall は Hayashi さんが担当する。Hayashi さんが来ないという【12】と合わない。"
            },
            {
              "label": "B",
              "jp": "Riverside Center",
              "why": "3月11日の Riverside Center も Hayashi さんの担当。"
            },
            {
              "label": "C",
              "jp": "Market Square"
            },
            {
              "label": "D",
              "jp": "Central Mall",
              "why": "3月14日の Central Mall も Hayashi さんの担当。表の最後にあるので選びやすいが、根拠がない。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Goto さんが Hendricks さんの頼みに応じた場合、彼女の店のイベントは何時に終わるか。",
          "correct": "前問で、Hendricks さんの店は Market Square だと分かった。文書1の【3】で、Market Square の実演は午前11時-午後3時。文書2の【10】で Hendricks さんは「開始と終了を1時間ずつ遅らせてほしい」と頼んでいる。応じてもらえれば、午後12時-午後4時になる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午後3時",
              "why": "【3】のもとの終了時刻。頼みに応じた場合の時刻を聞いているので、1時間遅らせる必要がある。"
            },
            {
              "label": "B",
              "jp": "午後4時"
            },
            {
              "label": "C",
              "jp": "午後6時",
              "why": "【4】の Central Mall の終了時刻。店を取り違えている。"
            },
            {
              "label": "D",
              "jp": "午後7時",
              "why": "Central Mall の午後6時に1時間を足した数字。店の特定を間違えたうえで計算している。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Hendricks さんは、頼みの理由として何を挙げているか。",
          "correct": "文書2の【10】で開始と終了を1時間遅らせてほしいと頼んだすぐあと、【11】で「午前中は売り場の従業員が3人しかいない」と理由を述べている。only three employees を few workers と言い換えている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "午前中は店の従業員が少ない。"
            },
            {
              "label": "B",
              "jp": "店が金曜日は早く閉まる。",
              "why": "Hendricks さんの店の実演は3月13日(金)だが、閉店時刻の話は出てこない。それに早く閉まるなら、遅らせる理由にならない。"
            },
            {
              "label": "C",
              "jp": "メイクアップアーティストの予定が合わない。",
              "why": "【12】で Hayashi さんが来ないことに触れているが、それは時間変更の理由ではなく、別の話題として残念がっているだけ。"
            },
            {
              "label": "D",
              "jp": "客は夕方に買い物をするほうを好む。",
              "why": "客の好みについては書かれていない。理由として挙げているのは従業員の数である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nHome Pro Appliance Repair\nService Request\n\n【1】Rates: Service call $65 | Labor $90 per hour | Parts at listed price\n【2】The service call fee is waived for appliances under the manufacturer's warranty. 【3】Saturday visits cost an additional $25.\n\nCustomer: Rachel Haynes, 48 Maple Drive, Raleigh, NC\nPhone: 919-555-0127\nAppliance: [ ] Refrigerator [X] Dishwasher [ ] Washer [ ] Dryer\n【4】Purchased: March of last year (1-year warranty)\n【5】Problem: Water stays at the bottom after each cycle. 【6】It also makes a loud noise when it starts.\nPreferred time: [ ] Morning [X] Afternoon [ ] Saturday\n\nTECHNICIAN NOTES\n【7】Drain pump replaced (part: $48). 【8】Noise came from a loose side panel. Tightened, no charge. - A. Grewal\n\n[DOCUMENT 2]\nTo: office@homeproappliance.com\nFrom: Rachel Haynes <rhaynes@mailbox.net>\nDate: May 7\nSubject: Yesterday's repair\n\nHello,\n\n【9】Thank you for your quick response last week. Mr. Grewal repaired my dishwasher yesterday. 【10】He arrived at 2:30 P.M., as promised, and finished at 4:00 P.M. The machine now works properly, and he explained everything clearly. My neighbor recommended your company, and I am glad that I called you.\n\n【11】He said the office would send the bill, but I have not received it yet. Could you let me know the total?\n\n【12】I would also like to book a visit for my clothes dryer, which now takes twice as long as before. 【13】I work on weekdays, so this time Saturday would suit me best.\n\nRachel Haynes",
      "bodyJp": "[文書1]\nHome Pro Appliance Repair\n修理依頼書\n\n【1】料金: 出張費 65ドル | 作業料 1時間90ドル | 部品 定価\n【2】メーカー保証期間内の家電は、出張費をいただきません。【3】土曜日の訪問は25ドル追加になります。\n\nお客様: Rachel Haynes、48 Maple Drive、Raleigh、NC\n電話: 919-555-0127\n家電: [ ] 冷蔵庫 [X] 食器洗い機 [ ] 洗濯機 [ ] 乾燥機\n【4】購入時期: 昨年3月(1年保証)\n【5】症状: 毎回の運転のあと、底に水が残る。【6】また、動き始めるときに大きな音がする。\n希望の時間帯: [ ] 午前 [X] 午後 [ ] 土曜日\n\n技術者の記録\n【7】排水ポンプを交換(部品: 48ドル)。【8】音の原因は側面パネルのゆるみ。締め直し、無料。- A. Grewal\n\n[文書2]\n宛先: office@homeproappliance.com\n差出人: Rachel Haynes <rhaynes@mailbox.net>\n日付: 5月7日\n件名: 昨日の修理\n\nこんにちは。\n\n【9】先週はすぐに対応していただき、ありがとうございました。昨日、Grewal さんが食器洗い機を修理してくださいました。【10】約束どおり午後2時30分に来て、午後4時に作業を終えられました。機械は今はきちんと動き、Grewal さんは何もかも分かりやすく説明してくださいました。近所の人に御社を勧められたのですが、お願いしてよかったです。\n\n【11】請求書は事務所から送ると言われましたが、まだ届いていません。合計金額を教えていただけますか。\n\n【12】また、衣類乾燥機の訪問もお願いしたいと思っています。乾くまでに以前の2倍の時間がかかるようになりました。【13】平日は仕事なので、今回は土曜日がいちばん都合がよいです。\n\nRachel Haynes",
      "gloss": [
        {
          "w": "appliance",
          "m": "家電製品"
        },
        {
          "w": "service call",
          "m": "出張修理、出張費"
        },
        {
          "w": "labor",
          "m": "作業、作業料"
        },
        {
          "w": "waive",
          "m": "(料金など)を免除する"
        },
        {
          "w": "warranty",
          "m": "保証"
        },
        {
          "w": "drain pump",
          "m": "排水ポンプ"
        },
        {
          "w": "loose",
          "m": "ゆるんだ"
        },
        {
          "w": "tighten",
          "m": "~を締める"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "Home Pro Appliance Repair について何が示されているか。",
          "correct": "文書1の【1】の料金に Labor $90 per hour「作業料1時間90ドル」とある。作業料は1時間ごとにかかるので、作業にかかった時間で金額が変わる。per hour を depends on time spent「かかった時間による」と言い換えている。よって、(B)が正解。 depend on ~「~による」",
          "choices": [
            {
              "label": "A",
              "jp": "台所の家電しか修理しない。",
              "why": "依頼書の家電の欄には洗濯機や乾燥機もあり、文書2の【12】では衣類乾燥機の修理も頼んでいる。"
            },
            {
              "label": "B",
              "jp": "作業料はかかった時間によって決まる。"
            },
            {
              "label": "C",
              "jp": "週末は訪問しない。",
              "why": "【3】に「土曜日の訪問は25ドル追加」とあるので、土曜日にも来てくれる。"
            },
            {
              "label": "D",
              "jp": "新しい家電を販売している。",
              "why": "【1】の Parts at listed price は修理に使う部品の値段。家電そのものを売るという記述はない。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "依頼書によると、音の原因は何だったか。",
          "correct": "文書1の技術者の記録の【8】に「音の原因は側面パネルのゆるみ(a loose side panel)」とある。loose を was not attached firmly「しっかり取り付けられていなかった」と、side panel を a part と言い換えている。よって、(C)が正解。 firmly「しっかりと」",
          "choices": [
            {
              "label": "A",
              "jp": "底に水がたまっていた。",
              "why": "【5】の水が残る症状は、音とは別のもう1つの問題。音の原因ではない。"
            },
            {
              "label": "B",
              "jp": "排水ポンプが壊れていた。",
              "why": "【7】で排水ポンプを交換しているので選びたくなるが、これは水が残る症状への対処。音の原因は【8】の側面パネルである。"
            },
            {
              "label": "C",
              "jp": "部品がしっかり取り付けられていなかった。"
            },
            {
              "label": "D",
              "jp": "食器洗い機の設置の仕方が間違っていた。",
              "why": "設置の話は出てこない。パネルがゆるんでいただけで、締め直して直っている。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "メールの目的の1つは何か。",
          "correct": "文書2の【12】に「衣類乾燥機の訪問もお願いしたい(book a visit)」とあり、【13】で土曜日を希望している。食器洗い機とは別に、もう1件の修理を頼んでいる。book a visit を arrange another repair と言い換えている。よって、(B)が正解。 arrange「~を手配する」",
          "choices": [
            {
              "label": "A",
              "jp": "技術者について苦情を言うこと",
              "why": "【9】【10】で Grewal さんは約束どおり来て、説明も分かりやすかったとほめている。反対の内容である。"
            },
            {
              "label": "B",
              "jp": "別の修理を手配すること"
            },
            {
              "label": "C",
              "jp": "予約を取り消すこと",
              "why": "取り消しの話はない。新しく予約を入れようとしている。"
            },
            {
              "label": "D",
              "jp": "返金を求めること",
              "why": "【11】で尋ねているのは請求の合計額。まだ払ってもいないので、返金の話ではない。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Haynes さんは食器洗い機の修理代としていくら請求されると考えられるか。",
          "correct": "2つの文書を組み合わせて計算する問題。(1) 出張費: 文書1の【4】で食器洗い機の購入は「昨年3月、1年保証」。メールの日付は5月7日なので、保証は今年の3月に切れている。【2】の出張費が免除されるのは保証期間内の家電だけなので、65ドルがかかる。(2) 作業料: 文書2の【10】で作業は午後2時30分から4時までの1.5時間。【1】の1時間90ドルで、90×1.5=135ドル。(3) 部品: 【7】の排水ポンプ48ドル。【8】のパネルの締め直しは無料。合計は65+135+48=248ドル。よって、(C)が正解。 waive「~を免除する」",
          "choices": [
            {
              "label": "A",
              "jp": "183ドル",
              "why": "出張費65ドルを除いた金額(135+48)。【4】の1年保証がまだ有効だと思い込んだ人の誤答。購入は「昨年」の3月なので、5月には切れている。"
            },
            {
              "label": "B",
              "jp": "203ドル",
              "why": "作業料を1時間分の90ドルで計算した金額(65+90+48)。【10】の作業時間は2時30分から4時までの1.5時間である。"
            },
            {
              "label": "C",
              "jp": "248ドル"
            },
            {
              "label": "D",
              "jp": "293ドル",
              "why": "作業料を2時間分の180ドルで計算した金額(65+180+48)。時間を切り上げて数えると、この数字になる。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "Haynes さんの次の訪問について何が分かるか。",
          "correct": "文書2の【13】で、Haynes さんは「今回は土曜日がいちばん都合がよい」と書いている。文書1の【3】には「土曜日の訪問は25ドル追加」とある。土曜日に来てもらえば、平日の訪問より25ドル高くなる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Grewal さんが担当する。",
              "why": "Grewal さんは前回の食器洗い機の修理をした技術者。次の訪問を誰が担当するかは書かれていない。"
            },
            {
              "label": "B",
              "jp": "保証の対象になる。",
              "why": "【4】の1年保証は食器洗い機についての記載。乾燥機の購入時期や保証については何も書かれていない。"
            },
            {
              "label": "C",
              "jp": "午後に行われる。",
              "why": "依頼書の Afternoon は前回の希望。【13】で今回は土曜日を希望している。"
            },
            {
              "label": "D",
              "jp": "平日の訪問より費用が高くなる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nGreenville Public Library\nSpring Workshops for Small Businesses\n\n【1】Building a Simple Web Site - Tuesdays, April 7 and 14, 6:00-8:00 P.M., Room B. 【2】Bring a laptop.\n【3】Bookkeeping Basics - Thursday, April 9, 10:00 A.M.-12:00 P.M., Room A\n【4】Social Media for Shops - Saturday, April 18, 1:00-3:00 P.M., Community Room\n【5】Writing a Business Plan - Wednesdays, April 8, 15, and 22, 7:00-8:30 P.M., Room A\n\n【6】Each workshop is taught by a local business owner with many years of experience. Seats are limited, so early registration is recommended. 【7】Workshops are free for library card holders. 【8】Others pay $10 per session. Registration for each workshop closes three days before its first session. 【9】Laptops may be borrowed at the front desk with a library card. 【10】Library cards are issued free of charge to residents of Greenville County.\n\n[DOCUMENT 2]\nWorkshop Registration\n\nName: Sung-min Hong\nE-mail: smhong@quickmail.com\n【11】Workshop: Writing a Business Plan\n【12】Library card holder: [ ] Yes [X] No\n【13】Address: 12 Pine Road, Greenville, SC\nPhone: 864-555-0172\nDate submitted: April 2\nHow did you hear about the workshops? A flyer at the post office\n【14】Comments: I am opening a bicycle repair shop on Elm Street this summer.\n\n[DOCUMENT 3]\nTo: Sung-min Hong <smhong@quickmail.com>\nFrom: Hanna Greer <hgreer@greenvillelibrary.org>\nDate: April 3\nSubject: Your registration\n\nDear Mr. Hong,\n\nThank you for registering. 【15】Please note that the workshop's April 15 session has been moved to April 29 because the instructor will be away that week. 【16】The time is unchanged, and all sessions will meet in Room A on the second floor. 【17】The instructor has also asked participants to bring a rough idea of their monthly costs to the first session.\n\n【18】If you live in the county, you can avoid the fee by getting a library card before the first session. 【19】Simply bring a document that shows your current address, such as a utility bill, to the front desk.\n\nBest regards,\n\nHanna Greer\nAdult Programs",
      "bodyJp": "[文書1]\nGreenville 公共図書館\n小規模事業者のための春のワークショップ\n\n【1】簡単なウェブサイトの作り方 - 火曜日、4月7日と14日、午後6時-8時、B室。【2】ノートパソコンをお持ちください。\n【3】帳簿づけの基本 - 木曜日、4月9日、午前10時-正午、A室\n【4】お店のためのソーシャルメディア - 土曜日、4月18日、午後1時-3時、コミュニティルーム\n【5】事業計画書の書き方 - 水曜日、4月8日、15日、22日、午後7時-8時30分、A室\n\n【6】どのワークショップも、長年の経験を持つ地元の事業主が教えます。席に限りがありますので、お早めの申し込みをお勧めします。【7】図書館カードをお持ちの方は無料です。【8】それ以外の方は1回につき10ドルです。各ワークショップの申し込みは、初回の3日前に締め切ります。【9】ノートパソコンは、図書館カードがあれば受付で借りられます。【10】図書館カードは、Greenville 郡にお住まいの方に無料で発行します。\n\n[文書2]\nワークショップ申込書\n\n氏名: Sung-min Hong\nEメール: smhong@quickmail.com\n【11】ワークショップ: 事業計画書の書き方\n【12】図書館カードの所持: [ ] はい [X] いいえ\n【13】住所: 12 Pine Road、Greenville、SC\n電話: 864-555-0172\n申込日: 4月2日\nワークショップを何で知りましたか: 郵便局のチラシ\n【14】コメント: この夏、Elm Street で自転車の修理店を開きます。\n\n[文書3]\n宛先: Sung-min Hong <smhong@quickmail.com>\n差出人: Hanna Greer <hgreer@greenvillelibrary.org>\n日付: 4月3日\n件名: お申し込みについて\n\nHong 様\n\nお申し込みありがとうございます。【15】講師がその週は不在のため、ワークショップの4月15日の回は4月29日に変更になりましたので、ご注意ください。【16】時間は変わらず、すべての回を2階の A 室で行います。【17】また講師から、初回に毎月の費用のおおよその見込みを持ってくるよう、参加者へのお願いがありました。\n\n【18】郡内にお住まいでしたら、初回までに図書館カードを作れば参加費がかからなくなります。【19】公共料金の請求書など、今の住所が分かる書類を受付にお持ちいただくだけです。\n\nよろしくお願いいたします。\n\nHanna Greer\n成人向けプログラム担当",
      "gloss": [
        {
          "w": "bookkeeping",
          "m": "帳簿づけ、簿記"
        },
        {
          "w": "business plan",
          "m": "事業計画(書)"
        },
        {
          "w": "registration",
          "m": "申し込み、登録"
        },
        {
          "w": "session",
          "m": "(講座の)1回"
        },
        {
          "w": "issue",
          "m": "~を発行する"
        },
        {
          "w": "free of charge",
          "m": "無料で"
        },
        {
          "w": "rough idea",
          "m": "おおよその見当"
        },
        {
          "w": "utility bill",
          "m": "公共料金(電気・ガス・水道)の請求書"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "ワークショップについて何が示されているか。",
          "correct": "文書1の一覧を見ると、【1】のウェブサイトの講座は4月7日と14日の2回、【5】の事業計画書の講座は4月8日、15日、22日の3回ある。1回で終わらない講座があるということを、Some meet more than once と言い換えている。よって、(A)が正解。 more than once「2回以上」",
          "choices": [
            {
              "label": "A",
              "jp": "2回以上行われるものがある。"
            },
            {
              "label": "B",
              "jp": "すべて夕方以降に行われる。",
              "why": "【3】の帳簿づけは午前10時から、【4】のソーシャルメディアは午後1時から。夜の講座だけではない。"
            },
            {
              "label": "C",
              "jp": "どれもノートパソコンが必要である。",
              "why": "【2】の Bring a laptop は、【1】のウェブサイトの講座についての注意。全部の講座の話ではない。"
            },
            {
              "label": "D",
              "jp": "図書館員が教える。",
              "why": "【6】に「長年の経験を持つ地元の事業主が教える」とある。図書館の職員ではない。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Hong さんについて何が分かるか。",
          "correct": "文書2の申込書のコメント欄の【14】に「この夏、Elm Street で自転車の修理店を開く」とある。店を開くことを start a business と言い換えている。事業計画書の講座(【11】)に申し込んでいることとも合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "事業を始める予定である。"
            },
            {
              "label": "B",
              "jp": "図書館で働いている。",
              "why": "図書館で働いているのは文書3の差出人の Greer さん。Hong さんは講座に申し込んだ利用者である。"
            },
            {
              "label": "C",
              "jp": "すでにノートパソコンを持っている。",
              "why": "ノートパソコンについて Hong さんは何も書いていない。申し込んだ講座もパソコンが要るウェブサイトの講座ではない。"
            },
            {
              "label": "D",
              "jp": "Elm Street に住んでいる。",
              "why": "【14】の Elm Street は店を開く場所。住所は【13】の Pine Road である。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Hong さんが図書館カードを作らない場合、いくら払うことになるか。",
          "correct": "3つの文書を組み合わせる問題。文書2の【11】で Hong さんの講座は事業計画書の書き方、【12】で図書館カードは持っていない。文書1の【5】でこの講座は3回あり、【8】でカードのない人は1回10ドル。文書3の【15】で15日の回は29日に移るが、回数は3回のままである。10×3=30ドル。よって、(D)が正解。 per session「1回につき」",
          "choices": [
            {
              "label": "A",
              "jp": "0ドル",
              "why": "【7】の無料は図書館カードを持っている人の場合。設問は「カードを作らない場合」を聞いている。"
            },
            {
              "label": "B",
              "jp": "10ドル",
              "why": "【8】の1回分の料金だけを答えた誤答。講座は3回ある。"
            },
            {
              "label": "C",
              "jp": "20ドル",
              "why": "【15】の変更を「15日の回がなくなった」と読み違えて2回分で計算した人の誤答。15日の回は中止ではなく29日に移っただけである。"
            },
            {
              "label": "D",
              "jp": "30ドル"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Hong さんの最後の回はいつ行われるか。",
          "correct": "文書1の【5】で、事業計画書の講座は4月8日、15日、22日。文書3の【15】に「4月15日の回は4月29日に変更になった」とある。変更後の日程は8日、22日、29日となり、最後の回は4月29日である。よって、(C)が正解。 move A to B「A を B に移す」",
          "choices": [
            {
              "label": "A",
              "jp": "4月15日",
              "why": "【15】で他の日に移された、もとの日付。"
            },
            {
              "label": "B",
              "jp": "4月22日",
              "why": "文書1の【5】だけを見て、変更前の最後の日を答えた誤答。文書3の変更を反映していない。"
            },
            {
              "label": "C",
              "jp": "4月29日"
            },
            {
              "label": "D",
              "jp": "5月6日",
              "why": "どの文書にも出てこない日付。22日の1週間後(29日)のさらに1週間後で、日程を1回分ずらして数えた人が選ぶ。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Greer さんは Hong さんに何をするよう勧めているか。",
          "correct": "文書3の【18】で「郡内に住んでいれば、初回までに図書館カードを作れば参加費がかからない」と勧め、【19】で「公共料金の請求書など、今の住所が分かる書類を受付に持ってくるだけでよい」と方法を説明している。a document that shows your current address を proof of where he lives「住んでいる場所の証明」と言い換えている。よって、(A)が正解。 proof「証明(するもの)」",
          "choices": [
            {
              "label": "A",
              "jp": "住んでいる場所の証明を見せる"
            },
            {
              "label": "B",
              "jp": "参加費を受付で払う",
              "why": "【19】の front desk は住所の書類を持っていく場所。Greer さんはむしろ、カードを作って参加費を払わずに済む方法を勧めている。"
            },
            {
              "label": "C",
              "jp": "別のワークショップを選ぶ",
              "why": "講座を変える話は出てこない。日程の変更を知らせているだけである。"
            },
            {
              "label": "D",
              "jp": "講師に直接連絡する",
              "why": "【17】で講師が頼んでいるのは、毎月の費用の見込みを初回に持ってくること。講師に連絡するようには言っていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nTo: Leon Graves <lgraves@stockwise.com>\nFrom: Ana Hidalgo <ahidalgo@globalmeetingpartners.com>\nDate: June 2\nSubject: Your session at the Retail Technology Conference\n\nDear Mr. Graves,\n\n【1】Thank you again for agreeing to speak at this year's conference in Vancouver. 【2】As you requested, we have switched your session with Ms. Garza's, so you will now speak on the second day. The updated program is below. 【3】Your presentation should last about 40 minutes, leaving 10 minutes for questions. Please send your slides to me by June 8 so that we can load them onto the room's computer in advance.\n\n【4】All speakers receive two free nights at the Hilltop Inn. 【5】If you would like to stay longer, the hotel is offering conference guests a special rate of $149 per night until June 5. 【6】We will also pay for taxis between the airport and the venue, so please keep your receipts.\n\n【7】Please arrive at your room at least 15 minutes before your session begins so that our staff can test your microphone.\n\nKind regards,\n\nAna Hidalgo\nGlobal Meeting Partners\n\n[DOCUMENT 2]\nRetail Technology Conference - Day 2, June 11\n\n| Time | Session | Speaker |\n【8】| 9:00-9:50 A.M. | Keynote: The Store of 2030 | Dana Hobbs |\n【9】| 10:00-10:50 A.M. | Smarter Stockrooms | Leon Graves |\n【10】| 11:00-11:50 A.M. | Paying Without Cash | Ines Garza |\n【11】| 12:00-1:00 P.M. | Lunch | Main Hall |\n【12】| 1:00-1:50 P.M. | Building Customer Loyalty | Nora Hale |\n【13】| 2:00-2:50 P.M. | Panel: Small Shops, Big Data | Various |\n\n【14】All Day 2 sessions take place in Room 204 except the panel, which will be held in the Main Hall.\n\n[DOCUMENT 3]\nLeon Graves (8:05 A.M.)\n【15】Ana, my flight from Chicago was delayed. 【16】I won't land until 10:15, and the airport is 40 minutes from the venue. 【17】Could I take the first slot after lunch instead? 【18】I just called the speaker in that slot, and she is happy to trade. Sorry for the trouble. 【19】I'll come straight from the airport.",
      "bodyJp": "[文書1]\n宛先: Leon Graves <lgraves@stockwise.com>\n差出人: Ana Hidalgo <ahidalgo@globalmeetingpartners.com>\n日付: 6月2日\n件名: 小売テクノロジー会議でのご講演について\n\nGraves 様\n\n【1】今年の Vancouver での会議でご講演をお引き受けいただき、改めてお礼申し上げます。【2】ご要望どおり、Graves 様のセッションを Garza さんのセッションと入れ替えましたので、ご講演は2日目になります。最新のプログラムを下に載せています。【3】ご講演は40分ほどとし、質疑応答に10分を残してください。会場のコンピューターに前もって入れておけるよう、スライドを6月8日までに私宛てにお送りください。\n\n【4】講演者の皆様には、Hilltop Inn の2泊分を無料でご用意しています。【5】それより長く滞在される場合、ホテルは6月5日まで、会議の参加者向けに1泊149ドルの特別料金を設けています。【6】空港と会場の間のタクシー代もこちらで負担しますので、領収書を保管しておいてください。\n\n【7】マイクのテストができるよう、セッションの開始の少なくとも15分前にはお部屋にお越しください。\n\nよろしくお願いいたします。\n\nAna Hidalgo\nGlobal Meeting Partners\n\n[文書2]\n小売テクノロジー会議 - 2日目、6月11日\n\n| 時間 | セッション | 講演者 |\n【8】| 午前9時-9時50分 | 基調講演: 2030年の店舗 | Dana Hobbs |\n【9】| 午前10時-10時50分 | より賢い在庫室 | Leon Graves |\n【10】| 午前11時-11時50分 | 現金を使わない支払い | Ines Garza |\n【11】| 午後12時-1時 | 昼食 | Main Hall |\n【12】| 午後1時-1時50分 | 顧客の愛着を育てる | Nora Hale |\n【13】| 午後2時-2時50分 | パネル討論: 小さな店、ビッグデータ | 複数 |\n\n【14】2日目のセッションは、Main Hall で行うパネル討論を除き、すべて204号室で行います。\n\n[文書3]\nLeon Graves (午前8時5分)\n【15】Ana さん、Chicago からの便が遅れています。【16】着陸は10時15分になり、空港から会場までは40分かかります。【17】代わりに、昼食後の最初の枠に入れていただけないでしょうか。【18】今その枠の講演者に電話したところ、喜んで交代すると言ってくれました。ご迷惑をおかけしてすみません。【19】空港からまっすぐ向かいます。",
      "gloss": [
        {
          "w": "switch A with B",
          "m": "A を B と入れ替える"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "special rate",
          "m": "特別料金"
        },
        {
          "w": "venue",
          "m": "会場"
        },
        {
          "w": "keynote",
          "m": "基調講演"
        },
        {
          "w": "stockroom",
          "m": "在庫室、倉庫"
        },
        {
          "w": "slot",
          "m": "(予定表の)枠、時間帯"
        },
        {
          "w": "trade",
          "m": "交代する、交換する"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "Hidalgo さんは Graves さんに何を提供しているか。",
          "correct": "文書1の【4】で講演者には2泊分の宿泊が無料だと伝え、【5】で「それより長く滞在する場合、ホテルは会議の参加者向けに1泊149ドルの特別料金を設けている」と案内している。stay longer を extra nights「追加の宿泊」と、a special rate を a reduced rate「割引料金」と言い換えている。よって、(A)が正解。 reduced「割り引かれた」",
          "choices": [
            {
              "label": "A",
              "jp": "追加の宿泊のための割引料金"
            },
            {
              "label": "B",
              "jp": "1泊目の無料の夕食",
              "why": "【4】で無料なのは2泊分の「宿泊」。夕食の話は出てこない。"
            },
            {
              "label": "C",
              "jp": "基調講演の昼食会の席",
              "why": "文書2では基調講演(【8】)と昼食(【11】)は別の枠。「基調講演の昼食会」というものはない。"
            },
            {
              "label": "D",
              "jp": "セッション用のより広い部屋",
              "why": "部屋の広さの話は出てこない。【14】に会場が204号室とあるだけである。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "当初の予定では、Graves さんは6月11日に何時までに自分の部屋に着くことになっていたか。",
          "correct": "設問は According to the original plan「当初の予定では」と聞いているので、文書3のテキストで頼んでいる枠の交換は考えに入れない。文書2の【9】で、Graves さんのセッションは午前10時から。文書1の【7】に「セッションの開始の少なくとも15分前には部屋に来てほしい」とある。10時の15分前なので、午前9時45分である。よって、(A)が正解。 at least「少なくとも」",
          "choices": [
            {
              "label": "A",
              "jp": "午前9時45分"
            },
            {
              "label": "B",
              "jp": "午前10時",
              "why": "【9】のセッションの開始時刻そのもの。【7】の「15分前に来る」という条件を使っていない。"
            },
            {
              "label": "C",
              "jp": "午前10時45分",
              "why": "11時からの【10】Garza さんの枠の15分前。【2】の「Garza さんのセッションと入れ替えた」を、Garza さんの枠に移ったと読み違えた人の誤答。入れ替えたあとの表で、Graves さんの枠は【9】の10時からである。"
            },
            {
              "label": "D",
              "jp": "午後12時45分",
              "why": "文書3の【17】【18】で頼んでいる、昼食後の1時の枠との交換が決まったものとして計算した人の誤答。交換はまだ頼んだだけで確定しておらず、設問も「当初の予定」を聞いている。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "会議のプログラムについて何が示されているか。",
          "correct": "文書2の表を見ると、講演やパネル討論の枠は、9:00-9:50、10:00-10:50 のように、どれも50分で終わっている。文書1の【3】でも「講演は40分ほど、質疑応答に10分」とあり、1つのセッションは50分である。これを Each session lasts under an hour「各セッションは1時間未満」と言い換えている。よって、(B)が正解。 last「続く」",
          "choices": [
            {
              "label": "A",
              "jp": "昼食は204号室で出る。",
              "why": "【11】で昼食の場所は Main Hall。【14】の204号室はセッションの会場である。"
            },
            {
              "label": "B",
              "jp": "各発表は1時間未満である。"
            },
            {
              "label": "C",
              "jp": "どのセッションも講演者は1人である。",
              "why": "【13】のパネル討論は講演者が Various「複数」になっている。"
            },
            {
              "label": "D",
              "jp": "1日の最後は基調講演である。",
              "why": "【8】の基調講演は朝いちばん。最後は【13】のパネル討論である。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Graves さんは誰とセッションを交換したいと考えられるか。",
          "correct": "文書3の【17】で Graves さんは「昼食後の最初の枠に入れてもらえないか」と頼み、【18】で「その枠の講演者に電話したら、喜んで交代すると言ってくれた(she is happy to trade)」と書いている。文書2で昼食(【11】)のあとの最初の枠は【12】の午後1時からで、講演者は Nora Hale さん。she とも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "Dana Hobbs",
              "why": "【8】の Hobbs さんは朝9時の基調講演。着陸が10時15分の Graves さんには間に合わない枠で、昼食後でもない。"
            },
            {
              "label": "B",
              "jp": "Ines Garza",
              "why": "文書1の【2】で、すでに一度セッションを入れ替えた相手。この名前に引かれると外す。Garza さんの枠は11時からで、昼食後ではない。"
            },
            {
              "label": "C",
              "jp": "Nora Hale"
            },
            {
              "label": "D",
              "jp": "Ana Hidalgo",
              "why": "Hidalgo さんはテキストの宛先で、会議を運営する側。講演者ではない。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Graves さんは何をすると言っているか。",
          "correct": "文書3の最後の【19】に「空港からまっすぐ向かう(I'll come straight from the airport)」とある。会場に直行することを、選択肢では Go directly to the conference と言い換えている。よって、(D)が正解。 directly「直接」",
          "choices": [
            {
              "label": "A",
              "jp": "着陸後に Hidalgo さんに電話する",
              "why": "【18】で電話したのは昼食後の枠の講演者で、しかもすでに済ませている。着陸後に電話するとは書いていない。"
            },
            {
              "label": "B",
              "jp": "もっと遅い便に乗る",
              "why": "【15】で便が遅れていると言っているだけ。乗る便を変えるわけではない。"
            },
            {
              "label": "C",
              "jp": "先にホテルにチェックインする",
              "why": "ホテルは文書1の【4】【5】に出てくるが、Graves さんは空港から直接会場に向かうと言っている。"
            },
            {
              "label": "D",
              "jp": "会議に直接向かう"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nhttps://www.hudsontranslation.com/rates Home | Services | Rates | Contact\n\nTranslation Rates\n\n【1】We translate between English and more than 30 languages, including Spanish, French, Chinese, and Arabic.\n\n| Service | Rate | Delivery |\n| Standard | $0.12 per word | 5 business days |\n| Express | $0.18 per word | 2 business days |\n【2】| Certified (legal and official documents) | $0.20 per word | 5 business days |\n\n【3】The minimum charge per order is $40. 【4】Documents over 10,000 words are priced individually. 【5】Clients who place three or more orders in a calendar month receive 10% off the third and all later orders that month. 【6】Every translation is checked by a second linguist before delivery. 【7】Faster delivery of certified documents is available for an additional fee; please contact us for details.\n\n[DOCUMENT 2]\nHudson Translation Services\nOrder Form\n\n【8】Client: Yuki Hirano, Harper Ito Architects\nDocument: Building permit application (Spanish to English)\nE-mail: yhirano@harperito.com    Phone: 512-555-0139\nPages: 9    Delivery: By e-mail\n【9】Word count: 2,500    Format: PDF\n【10】Service: [ ] Standard [ ] Express [X] Certified\n【11】Submitted: Monday, September 8\n【12】Notes: Needed for a meeting at the city planning office on Friday, September 12.\n\n[DOCUMENT 3]\nTo: Yuki Hirano <yhirano@harperito.com>\nFrom: Emma Hargreaves <ehargreaves@hudsontranslation.com>\nDate: September 8\nSubject: Your order\n\nDear Ms. Hirano,\n\nThank you for your order. 【13】Since this is your third order with us this month, the discount described on our Web site has been applied.\n\n【14】I noticed, however, that the service you selected would not meet the deadline in your notes. 【15】If you need the document before your meeting, our certified team can finish it by Thursday for an additional $60. 【16】Please reply by 5:00 P.M. today to let me know whether you would like us to do this.\n\nWhen the translation is complete, we will e-mail it to you with a signed certificate, and a printed copy will be mailed to your office.\n\nSincerely,\n\nEmma Hargreaves\nProject Manager",
      "bodyJp": "[文書1]\nhttps://www.hudsontranslation.com/rates ホーム | サービス | 料金 | お問い合わせ\n\n翻訳料金\n\n【1】当社は、スペイン語、フランス語、中国語、アラビア語を含む30を超える言語と英語との間で翻訳を行います。\n\n| サービス | 料金 | 納期 |\n| 標準 | 1語0.12ドル | 5営業日 |\n| 特急 | 1語0.18ドル | 2営業日 |\n【2】| 証明付き(法律文書・公文書) | 1語0.20ドル | 5営業日 |\n\n【3】1件のご注文の最低料金は40ドルです。【4】10,000語を超える文書は、個別にお見積もりします。【5】1暦月に3件以上ご注文のお客様は、その月の3件目以降のすべてのご注文が10%引きになります。【6】すべての翻訳は、納品前に2人目の翻訳者が確認します。【7】証明付き文書は、追加料金で納期を早めることができます。詳しくはお問い合わせください。\n\n[文書2]\nHudson Translation Services\n注文書\n\n【8】依頼者: Yuki Hirano、Harper Ito Architects\n文書: 建築許可申請書(スペイン語から英語へ)\nEメール: yhirano@harperito.com    電話: 512-555-0139\nページ数: 9    納品方法: Eメール\n【9】語数: 2,500    形式: PDF\n【10】サービス: [ ] 標準 [ ] 特急 [X] 証明付き\n【11】提出日: 9月8日(月)\n【12】備考: 9月12日(金)の市の都市計画課での打ち合わせに必要。\n\n[文書3]\n宛先: Yuki Hirano <yhirano@harperito.com>\n差出人: Emma Hargreaves <ehargreaves@hudsontranslation.com>\n日付: 9月8日\n件名: ご注文について\n\nHirano 様\n\nご注文ありがとうございます。【13】今月3件目のご注文ですので、当社ウェブサイトに記載の割引を適用しました。\n\n【14】ただ、お選びいただいたサービスでは、備考欄の期限に間に合わないことに気づきました。【15】打ち合わせの前に文書が必要でしたら、証明付き翻訳のチームが、追加料金60ドルで木曜日までに仕上げることができます。【16】そのようにするかどうか、本日午後5時までにご返信ください。\n\n翻訳が完成しましたら、署名入りの証明書を添えてEメールでお送りし、印刷したものを御社の事務所へ郵送します。\n\nよろしくお願いいたします。\n\nEmma Hargreaves\nプロジェクトマネージャー",
      "gloss": [
        {
          "w": "certified",
          "m": "証明付きの、公認の"
        },
        {
          "w": "minimum charge",
          "m": "最低料金"
        },
        {
          "w": "price individually",
          "m": "個別に値段をつける"
        },
        {
          "w": "calendar month",
          "m": "暦月(1日から月末まで)"
        },
        {
          "w": "linguist",
          "m": "語学の専門家、翻訳者"
        },
        {
          "w": "building permit",
          "m": "建築許可"
        },
        {
          "w": "meet the deadline",
          "m": "期限に間に合う"
        },
        {
          "w": "certificate",
          "m": "証明書"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "Hudson Translation Services について何が示されているか。",
          "correct": "文書1の【6】に「すべての翻訳は、納品前に2人目の翻訳者(a second linguist)が確認する」とある。is checked by a second linguist を is reviewed by another translator と言い換えている。linguist は「語学の専門家」で、ここでは翻訳者のこと。よって、(B)が正解。 review「~を見直す」",
          "choices": [
            {
              "label": "A",
              "jp": "10,000語を超える文書は受け付けない。",
              "why": "【4】で10,000語を超える文書は「個別に見積もる」とある。断るのではなく、値段を別に決めるということ。"
            },
            {
              "label": "B",
              "jp": "どの翻訳も、別の翻訳者が見直す。"
            },
            {
              "label": "C",
              "jp": "すべてのサービスで同じ料金をとる。",
              "why": "【2】の表で、標準・特急・証明付きの料金は1語0.12ドル、0.18ドル、0.20ドルと違う。"
            },
            {
              "label": "D",
              "jp": "初回の注文を割り引く。",
              "why": "【5】の割引は、同じ月の3件目以降の注文が対象。初回ではない。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Hirano さんの文書は、通常ならいつ納品されるか。",
          "correct": "文書2の【10】で、選んだサービスは Certified「証明付き」、【11】で提出日は9月8日(月)。文書1の【2】で証明付きの納期は5営業日である。土日を除いて、9日(火)、10日(水)、11日(木)、12日(金)、15日(月)と数えると、5営業日目は9月15日(月)になる。文書3の【14】で「備考欄の期限(12日の打ち合わせ)に間に合わない」と言っていることとも合う。よって、(C)が正解。 business day「営業日」",
          "choices": [
            {
              "label": "A",
              "jp": "9月10日(水)",
              "why": "【2】の表で2営業日の納期は特急(Express)のもの。Hirano さんが選んだのは証明付きである。"
            },
            {
              "label": "B",
              "jp": "9月12日(金)",
              "why": "【12】の打ち合わせの日。打ち合わせに間に合うはずだと思い込んだ人が選ぶが、文書3の【14】で、選んだサービスではこの期限に間に合わないと書かれている。"
            },
            {
              "label": "C",
              "jp": "9月15日(月)"
            },
            {
              "label": "D",
              "jp": "9月17日(水)",
              "why": "提出日から7営業日後に当たる日付。証明付きの5営業日とは合わない。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "Hirano さんは誰だと考えられるか。",
          "correct": "文書2の【8】の依頼者欄に Yuki Hirano, Harper Ito Architects とあり、Hirano さんは建築事務所の人である。翻訳を頼んだ文書も建築許可申請書(Building permit application)で、建築の仕事と合う。よって、(C)が正解。 architect「建築家」",
          "choices": [
            {
              "label": "A",
              "jp": "翻訳者",
              "why": "翻訳をするのは Hudson Translation Services の側。Hirano さんは翻訳を頼んでいる客である。"
            },
            {
              "label": "B",
              "jp": "市の職員",
              "why": "【12】の city planning office は、Hirano さんが打ち合わせに行く先。そこで働いているわけではない。"
            },
            {
              "label": "C",
              "jp": "建築家"
            },
            {
              "label": "D",
              "jp": "法律の顧問",
              "why": "【2】の legal and official documents は、証明付きサービスの対象となる文書の種類。Hirano さんの職業ではない。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "追加料金を含めずに、Hirano さんは翻訳代としていくら払うか。",
          "correct": "3つの文書を組み合わせて計算する問題。文書2の【9】で語数は2,500語、【10】でサービスは証明付き。文書1の【2】で証明付きは1語0.20ドルなので、2,500×0.20=500ドル。文書3の【13】に「今月3件目の注文なので、ウェブサイトに載っている割引を適用した」とあり、文書1の【5】でその割引は10%。500ドルの10%引きで450ドルになる。設問は追加料金を含めないので、【15】の60ドルは足さない。よって、(B)が正解。 apply「~を適用する」",
          "choices": [
            {
              "label": "A",
              "jp": "405ドル",
              "why": "450ドルからさらに10%を引いた数字。割引を2回かけている。"
            },
            {
              "label": "B",
              "jp": "450ドル"
            },
            {
              "label": "C",
              "jp": "500ドル",
              "why": "【13】の割引を適用していない金額。文書3を読まずに文書1と2だけで計算すると、この数字になる。"
            },
            {
              "label": "D",
              "jp": "600ドル",
              "why": "割引前の500ドルに、【15】の追加料金60ドルと【3】の最低料金40ドルを足した数字。最低料金は1件の料金がそれに満たない場合の下限で、足すものではない。設問も追加料金は除くと言っている。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Hargreaves さんは Hirano さんに何をするよう求めているか。",
          "correct": "文書3の【15】で「打ち合わせの前に必要なら、追加料金60ドルで木曜日までに仕上げられる」と提案し、【16】で「そうするかどうか、本日午後5時までに返信してほしい」と求めている。追加の60ドルを払って早めてもらうかどうかを決めることを、Decide whether to pay an extra charge と言い換えている。よって、(D)が正解。 extra charge「追加料金」",
          "choices": [
            {
              "label": "A",
              "jp": "別の言語を選ぶ",
              "why": "言語の変更の話は出てこない。文書2でスペイン語から英語への翻訳を頼んでいる。"
            },
            {
              "label": "B",
              "jp": "文書の短い版を送る",
              "why": "【4】に長い文書の話は出てくるが、Hirano さんの文書は2,500語で、短くするよう求めてはいない。"
            },
            {
              "label": "C",
              "jp": "打ち合わせの日を変える",
              "why": "【14】【15】で動かすのは翻訳の納期のほうで、打ち合わせの日ではない。"
            },
            {
              "label": "D",
              "jp": "追加料金を払うかどうかを決める"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_15;
