/**
 * TOEIC(R) L&R 形式 模試 19 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 19
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_19: ToeicExplain = {
  "id": "toeic-test-19",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "volunteer",
          "m": "ボランティア(の人)"
        },
        {
          "w": "farmers market",
          "m": "農産物の直売市"
        },
        {
          "w": "vest",
          "m": "ベスト、チョッキ"
        },
        {
          "w": "for easy identification",
          "m": "見分けやすいように"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Oakley ファーマーズマーケットのボランティアは、見分けやすいように緑のベストを着ています。",
          "correct": "選択肢は identify の派生語と変化形。空所の前は前置詞 for と形容詞 easy。形容詞の後ろで、しかも前置詞 for の目的語になる位置なので、空所には名詞が入る。名詞は identification「見分けること、識別」だけ。for easy identification で「見分けやすいように」という決まった言い方になり、ボランティアが緑のベストを着る理由として意味も通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "識別された(過去分詞)",
              "why": "「見分けられた状態」と意味で選びたくなるが、過去分詞は形容詞 easy の後ろに置いて for の目的語にできない。"
            },
            {
              "label": "B",
              "jp": "見分けのつく(形容詞)",
              "why": "「見分けやすい」という日本語に引かれて選ぶ人が多い。しかし形容詞を2つ並べても修飾する名詞が無く、for の目的語がなくなる。"
            },
            {
              "label": "C",
              "jp": "識別する(動詞の原形)",
              "why": "動詞。for easy identify という形は無い。to identify easily のような形と混ぜると引っかかる。"
            },
            {
              "label": "D",
              "jp": "識別、見分けること(名詞)"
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
          "w": "staff",
          "m": "部下、職員",
          "star": "★ 集合名詞。ここでは Mr. Okada と合わせて複数の人を受ける"
        },
        {
          "w": "section",
          "m": "部分、区分"
        },
        {
          "w": "audit",
          "m": "監査"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "Okada さんと部下たちは、監査の担当部分を2日早く終えました。",
          "correct": "選択肢は代名詞 they のさまざまな格。空所の後ろに名詞 section があるので、名詞の前に置いて「~の」を表す所有格が入る。受ける相手は主語の Mr. Okada and his staff で、複数の人なので their。finished their section of the audit で「監査の自分たちの担当部分を終えた」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らの(所有格)"
            },
            {
              "label": "B",
              "jp": "彼らは(主格)",
              "why": "主語の Mr. Okada and his staff を受ける形として浮かぶが、主格は動詞の主語になる形で、名詞 section の前に置けない。"
            },
            {
              "label": "C",
              "jp": "彼ら自身(再帰代名詞)",
              "why": "「自分たちで終えた」と読みたくなるが、再帰代名詞は名詞の前に置けない。finished themselves section という形は成り立たない。"
            },
            {
              "label": "D",
              "jp": "彼らを(目的格)",
              "why": "finished の目的語の位置だと考えると選びたくなる。しかし目的語は section で、目的格は名詞の前に置けない。"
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
          "w": "dental",
          "m": "歯科の"
        },
        {
          "w": "patient",
          "m": "患者"
        },
        {
          "w": "book",
          "m": "~を予約する"
        },
        {
          "w": "on weekdays",
          "m": "平日に"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "Parkhill 歯科は土曜日は休診なので、患者は平日に予約を取らなければなりません。",
          "correct": "選択肢は全て is の後ろに置ける形容詞。文の後半は so「だから」で始まり、「患者は平日に予約を取らなければならない」と続く。平日に予約しなければならない理由になるのは、土曜日は医院が開いていないこと。closed「閉まっている、休みの」を入れると「土曜は休診なので、平日に予約する」と原因と結果がつながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "無料の、空いている",
              "why": "「土曜は空いている」と読むと予約の話に結びつきそうに見えるが、空いているなら平日に限る理由にならない。"
            },
            {
              "label": "B",
              "jp": "閉まっている、休みの"
            },
            {
              "label": "C",
              "jp": "開いている",
              "why": "曜日と一緒によく使う語なので選びやすい。しかし土曜に開いているなら、平日に予約しなければならない理由がなくなり、後半と逆になる。"
            },
            {
              "label": "D",
              "jp": "準備ができた",
              "why": "医院が「準備ができている」では、なぜ平日に予約するのかの説明にならない。"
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
          "w": "tenant",
          "m": "入居者、テナント"
        },
        {
          "w": "keep doing",
          "m": "~し続ける"
        },
        {
          "w": "parking lot",
          "m": "駐車場"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "入居者は、新しい駐車場が完成するまで、古い駐車場を使い続けることができます。",
          "correct": "空所の後ろは the new one is finished と主語と動詞のそろった節なので、空所には節をつなぐ接続詞が入る。前半は keep using「使い続ける」で、続ける動作の終わりの時点を示す語が合う。until「~するまで」を入れると「新しい駐車場が完成するまで、古い方を使い続けられる」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~までに(前置詞)",
              "why": "「完成までに」と日本語で考えると選びたくなる。しかし by は前置詞で後ろに節を置けず、「~までに」は期限を表すので keep using「使い続ける」とも合わない。"
            },
            {
              "label": "B",
              "jp": "~の間(前置詞)",
              "why": "「工事の間」と意味で選びやすいが、前置詞なので後ろに the new one is finished という節を置けない。"
            },
            {
              "label": "C",
              "jp": "~以来、~なので",
              "why": "接続詞にはなるが、「完成して以来」では過去から今までの話になり、これから完成する駐車場と合わない。"
            },
            {
              "label": "D",
              "jp": "~まで(ずっと)"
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
          "w": "invoice",
          "m": "請求書"
        },
        {
          "w": "client",
          "m": "顧客、取引先"
        },
        {
          "w": "check",
          "m": "~を確認する"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "Pacheco さんは、請求書を顧客に送る前に、1通ずつ丁寧に確認しています。",
          "correct": "選択肢は care の派生語。主語 Ms. Pacheco と述語動詞 checks のあいだが空所なので、動詞を修飾する副詞が入る。副詞は carefully「丁寧に、注意深く」だけで、「1通ずつ丁寧に確認する」と意味も通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "注意深い(形容詞)",
              "why": "「注意深い Pacheco さん」と読みたくなるが、形容詞は名詞の前に置くもので、主語の後ろから動詞 checks を修飾できない。"
            },
            {
              "label": "B",
              "jp": "注意、世話(名詞)、気にかける(動詞)",
              "why": "動詞と取ると Ms. Pacheco care checks と動詞が2つ並び、文が成り立たない。"
            },
            {
              "label": "C",
              "jp": "注意深く、丁寧に(副詞)"
            },
            {
              "label": "D",
              "jp": "思いやりのある(形容詞)、世話をすること(動名詞)",
              "why": "-ing 形なので動詞の一部に見えるが、is が無く進行形にもならない。動詞 checks を修飾することもできない。"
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
          "w": "be held",
          "m": "開かれる、開催される"
        },
        {
          "w": "throughout ~",
          "m": "~の間ずっと"
        },
        {
          "w": "behind ~",
          "m": "~の裏に"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "その直売市は、夏の間ずっと、図書館の裏の駐車場で開かれます。",
          "correct": "選択肢は全て前置詞。空所の後ろは the summer という期間なので、期間と一緒に使う前置詞が入る。throughout「~の間ずっと」を入れると「夏の間ずっと開かれる」となり、市が開かれる期間を表せる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の上へ",
              "why": "移動して何かの上に乗る動きを表す語で、期間を表す the summer とは使わない。"
            },
            {
              "label": "B",
              "jp": "(3つ以上)の間で",
              "why": "「夏の間」の「間」に引かれる人がいるが、among は複数の人や物に囲まれていることを表し、期間には使わない。"
            },
            {
              "label": "C",
              "jp": "(2つ)の間で",
              "why": "時間にも使えるが、between A and B のように2つの時点が要る。the summer だけでは使えない。"
            },
            {
              "label": "D",
              "jp": "~の間ずっと"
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
          "w": "vendor",
          "m": "出店者、売り手"
        },
        {
          "w": "post",
          "m": "~を掲載する"
        },
        {
          "w": "association",
          "m": "協会、組合"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "夏の市の出店者の一覧は、協会のウェブサイトに掲載されています。",
          "correct": "文に述語動詞が無いので、空所には be 動詞の現在形が入る。主語は The list で、of vendors for the summer market はその list を後ろから説明しているだけ。主語は単数なので is を選び、is posted「掲載されている」と受け身にする。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~されている(現在分詞)",
              "why": "-ing 形だけでは述語動詞にならず、文が完成しない。"
            },
            {
              "label": "B",
              "jp": "~である(三人称単数現在)"
            },
            {
              "label": "C",
              "jp": "~である(原形)",
              "why": "原形は助動詞の後ろや命令文で使う形で、主語の後ろに直接置いて述語動詞にはできない。"
            },
            {
              "label": "D",
              "jp": "~である(複数)",
              "why": "空所の直前の vendors や market に目を引かれると複数と思い込む。しかし主語は The list なので単数で受ける。"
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
          "w": "first-time patient",
          "m": "初診の患者"
        },
        {
          "w": "fill out ~",
          "m": "(用紙)に記入する"
        },
        {
          "w": "health form",
          "m": "問診票"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "初診の患者は、短い問診票に記入するため、10分早く来てください。",
          "correct": "空所の前は ten minutes という時間の長さで、後ろは「短い問診票に記入するために」という目的。記入の時間をとるには予約より前に来る必要がある。ten minutes early で「10分早く」となり、時間の長さを前に置く形にも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "速く",
              "why": "「早く」と「速く」を取り違えると選んでしまう。fast は動作の速さを表し、到着の時刻が前であることは表さない。"
            },
            {
              "label": "B",
              "jp": "(予定より)早く"
            },
            {
              "label": "C",
              "jp": "まもなく",
              "why": "「すぐに来る」の意味に引かれるが、ten minutes soon という言い方は無い。"
            },
            {
              "label": "D",
              "jp": "遅れて",
              "why": "ten minutes late は形としては正しい。しかし問診票を書くために遅れて来るのでは、目的と合わない。"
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
          "w": "accountant",
          "m": "会計士"
        },
        {
          "w": "tax software",
          "m": "税務ソフト"
        },
        {
          "w": "find O C",
          "m": "OがCだと分かる、感じる"
        },
        {
          "w": "quarterly report",
          "m": "四半期報告書"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "会計士たちは、新しい税務ソフトが四半期報告書の作成に役に立つと分かりました。",
          "correct": "述語動詞は found で、空所は目的語 the new tax software の後ろ。find O C「OがCだと分かる」の形で、C には目的語の様子を表す形容詞が入る。useful「役に立つ」を入れると「新しい税務ソフトが報告書の作成に役立つと分かった」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "役に立つ(形容詞)"
            },
            {
              "label": "B",
              "jp": "有用性(名詞)",
              "why": "find O C の C に名詞が入ることもあるため迷う人がいる。しかし「ソフト=有用性」とはならず、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "有効に(副詞)",
              "why": "「動詞を修飾する」と考えて選びやすいが、find の後ろの C には副詞は入らない。"
            },
            {
              "label": "D",
              "jp": "使用(名詞)、~を使う(動詞)",
              "why": "use は名詞でも動詞でも C の位置で意味が通らない。found the software use では「ソフト=使用」になる。"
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
          "w": "roof work",
          "m": "屋根の工事"
        },
        {
          "w": "crew",
          "m": "作業班"
        },
        {
          "w": "outside wall",
          "m": "外壁"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "屋根の工事が終わり次第、作業班は外壁の塗装を始めます。",
          "correct": "選択肢は全て接続詞。前半は「屋根の工事が終わる」、後半は「外壁の塗装を始める」で、一方が済んでから次に移る順番を表している。Once「いったん~したら、~し次第」を入れると「屋根が終わり次第、塗装を始める」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "いったん~したら、~し次第"
            },
            {
              "label": "B",
              "jp": "~だけれども",
              "why": "前後に対立する内容が必要だが、屋根が終わることと塗装を始めることは対立しない。"
            },
            {
              "label": "C",
              "jp": "~かどうか",
              "why": "「終わるかどうかにかかわらず」と読むと、屋根が終わっていなくても塗装を始めることになり、工事の順番の話にならない。"
            },
            {
              "label": "D",
              "jp": "~しない限り",
              "why": "「屋根が終わらない限り塗装を始める」となり、順番が逆になる。"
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
          "w": "property management",
          "m": "不動産管理(会社)"
        },
        {
          "w": "lobby",
          "m": "ロビー"
        },
        {
          "w": "torn",
          "m": "破れた"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "古いカーペットが破れているので、Olsen 不動産管理は来週ロビーのカーペットを取り替えます。",
          "correct": "選択肢は全て動詞の原形。文の後半 as the old one is torn「古いものが破れているので」が理由になっている。the old one「古いもの」と言っているので、新しいものに替えるという話になる。replace「~を取り替える」を入れると「古いカーペットが破れているので取り替える」と意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を測る",
              "why": "新しいカーペットを入れる前に寸法を測ることはあるが、破れていることの直接の対応にならず、the old one「古いもの」という言い方とも合わない。"
            },
            {
              "label": "B",
              "jp": "~を取り替える"
            },
            {
              "label": "C",
              "jp": "~を掃除する",
              "why": "カーペットと一緒によく使う語なので選びやすいが、掃除しても破れは直らない。"
            },
            {
              "label": "D",
              "jp": "~を点検する",
              "why": "破れていることはもう分かっているので、点検する理由にならない。the old one と古い方を区別する言い方とも合わない。"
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
          "w": "take over ~",
          "m": "~を引き継ぐ"
        },
        {
          "w": "clinic",
          "m": "診療所"
        },
        {
          "w": "retirement",
          "m": "引退"
        },
        {
          "w": "founder",
          "m": "創設者"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "Ogawa 医師は、創設者の引退にあたって、診療所を引き継ぎます。",
          "correct": "選択肢は全て前置詞。空所の後ろは the retirement of its founder「創設者の引退」という出来事。upon「~と同時に、~にあたって」は出来事を表す名詞と一緒に使い、「その出来事が起きたときに」の意味になる。upon the retirement で「引退にあたって診療所を引き継ぐ」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(3つ以上)の間で",
              "why": "複数の人や物の中にあることを表す語で、引退という1つの出来事と一緒に使えない。"
            },
            {
              "label": "B",
              "jp": "~のそばに",
              "why": "場所を表す語。besides「~に加えて」と形が似ているので迷うが、どちらでも意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~の上へ",
              "why": "upon と形が似ているので引っかかりやすい。onto は物の上へ移る動きを表し、出来事の時点を表さない。"
            },
            {
              "label": "D",
              "jp": "~と同時に、~にあたって"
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
          "w": "tax advisor",
          "m": "税理士、税務顧問"
        },
        {
          "w": "available",
          "m": "(人が)対応できる、空いている"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "当事務所の2人の税理士のどちらかが、土曜日の午前に対応できます。",
          "correct": "空所の後ろは of our two tax advisors で、2人の人について言う語が入る。述語動詞は単数の is なので、単数扱いの語を選ぶ。Either of ~ は「(2つのうち)どちらか一方」で単数扱い。Either を入れると「2人のどちらかが土曜の午前に対応できる」となり、数も動詞の形も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(2つのうち)どちらか"
            },
            {
              "label": "B",
              "jp": "(3つ以上の)全て",
              "why": "All of ~ は3つ以上のものに使い、two と合わない。複数の人を受けると動詞も are になる。"
            },
            {
              "label": "C",
              "jp": "どの~も",
              "why": "Every は形容詞として名詞の前に置く語で、Every of という形は無い。"
            },
            {
              "label": "D",
              "jp": "両方",
              "why": "two を見て選びたくなる語。しかし Both は複数扱いで動詞が are になり、is と合わない。"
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
          "w": "association",
          "m": "協会、組合"
        },
        {
          "w": "generous",
          "m": "惜しみない、気前のよい"
        },
        {
          "w": "contribution",
          "m": "貢献、寄付"
        },
        {
          "w": "harvest festival",
          "m": "収穫祭"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "協会は、地元の農家の人たちが収穫祭に惜しみない協力をしてくれたことに感謝しました。",
          "correct": "選択肢は contribute の派生語と変化形。空所の前は所有格 their と形容詞 generous なので、空所には名詞が入る。名詞は contributions「貢献、寄付」だけで、their generous contributions to the harvest festival「収穫祭への惜しみない協力」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "貢献、寄付(名詞の複数形)"
            },
            {
              "label": "B",
              "jp": "貢献した(過去形・過去分詞)",
              "why": "形容詞の後ろなので、名詞を修飾する分詞と勘違いすると選ぶ。しかし所有格 their の後ろには名詞が要り、修飾される名詞が無い。"
            },
            {
              "label": "C",
              "jp": "寄与する(形容詞)",
              "why": "形容詞を2つ重ねても名詞が無く、thanked ~ for their の後ろが完成しない。"
            },
            {
              "label": "D",
              "jp": "貢献する(動詞の原形)",
              "why": "contribute to ~「~に貢献する」の形を覚えている人が to につられて選ぶ。所有格 their の後ろに動詞は置けない。"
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
          "w": "builder",
          "m": "建設業者"
        },
        {
          "w": "extension",
          "m": "(期限の)延長"
        },
        {
          "w": "delay",
          "m": "~を遅らせる"
        },
        {
          "w": "steel",
          "m": "鉄鋼、鋼材"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "大雨で鋼材の納入が遅れたため、建設業者は短期間の延長を求めました。",
          "correct": "選択肢は全て名詞。空所の後半は because「~なので」で始まり、「大雨で鋼材の納入が遅れた」が理由になっている。材料が遅れれば工事も遅れるので、業者が求めるのは工期をのばしてもらうこと。extension「(期限の)延長」を入れると「短期間の延長を求めた」となり、short「短い」ともつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(期限の)延長"
            },
            {
              "label": "B",
              "jp": "調査、測量",
              "why": "建設と関係の深い語なので選びやすいが、納入が遅れたことは測量を求める理由にならない。"
            },
            {
              "label": "C",
              "jp": "見積もり",
              "why": "建設業者が出すものなので引かれるが、見積もりは業者が客に出すもので、遅れの理由を添えて求めるものではない。"
            },
            {
              "label": "D",
              "jp": "支払い",
              "why": "業者が求めるものとして浮かぶが、納入が遅れたことは支払いを求める理由にならず、short payment「短い支払い」も意味をなさない。"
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
          "w": "final plans",
          "m": "最終的な計画、最終設計図"
        },
        {
          "w": "office tower",
          "m": "高層オフィスビル"
        },
        {
          "w": "approve",
          "m": "~を承認する"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "新しい高層オフィスビルの最終計画は、先週、市によって承認されました。",
          "correct": "選択肢は approve の変化形。空所の前に were、後ろに by the city「市によって」がある。主語 The final plans は「承認される」側なので、be 動詞+過去分詞の受け身にする。approved を入れると「最終計画は市によって承認された」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を承認する(原形)",
              "why": "were の後ろに原形は置けない。"
            },
            {
              "label": "B",
              "jp": "承認された(過去分詞)"
            },
            {
              "label": "C",
              "jp": "~を承認する(三人称単数現在)",
              "why": "動詞が were と2つ並ぶことになり、文が成り立たない。"
            },
            {
              "label": "D",
              "jp": "~を承認している(現在分詞)",
              "why": "were と組んで進行形にはなるが、「計画が承認している」となり、by the city とも合わない。"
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
          "w": "introduce",
          "m": "~を導入する"
        },
        {
          "w": "online booking system",
          "m": "オンライン予約システム"
        },
        {
          "w": "reduce",
          "m": "~を減らす"
        },
        {
          "w": "waiting time",
          "m": "待ち時間"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "昨年の春に導入されて以来、その診療所のオンライン予約システムは、待ち時間を大幅に減らしてきました。",
          "correct": "選択肢は全て副詞。空所は has と reduced のあいだで、「減らした」程度を表す語が入る。Since it was introduced「導入されて以来」とシステムの成果を述べる文なので、greatly「大いに、大幅に」を入れると「待ち時間を大幅に減らしてきた」と意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "大いに、大幅に"
            },
            {
              "label": "B",
              "jp": "ほとんど、もう少しで",
              "why": "「ほとんど減らした」と訳せるように見えるが、nearly は「もう少しで~するところだ」の意味で、実際には減らしていないことになり、成果を述べる文と合わない。"
            },
            {
              "label": "C",
              "jp": "めったに~ない",
              "why": "「めったに減らさなかった」では、導入して以来の成果を述べる流れに合わない。"
            },
            {
              "label": "D",
              "jp": "綿密に、密接に",
              "why": "動詞と一緒によく使う副詞だが、closely reduced という組み合わせは使わず、減らした程度を表せない。"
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
          "w": "warm",
          "m": "暖かい"
        },
        {
          "w": "attendance",
          "m": "来場者数、出席者数"
        },
        {
          "w": "than expected",
          "m": "予想より"
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "暖かい天気にもかかわらず、直売市の来場者数は予想より少なかった。",
          "correct": "空所の後ろは the warm weather という名詞のかたまりで、動詞が無い。名詞の前に置くので前置詞が入る。前半「暖かい天気」は人が出かけやすい条件で、後半「来場者が予想より少なかった」とは逆の結果。Despite「~にもかかわらず」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だけれども(接続詞)",
              "why": "意味は合うので選ぶ人が多い。しかし Although は接続詞で、後ろに主語と動詞のある節が要る。the warm weather だけでは使えない。"
            },
            {
              "label": "B",
              "jp": "~なので(接続詞)",
              "why": "接続詞なので後ろに名詞だけを置けない。意味も、暖かいから人が少ないでは逆になる。"
            },
            {
              "label": "C",
              "jp": "~にもかかわらず(前置詞)"
            },
            {
              "label": "D",
              "jp": "~を通して(前置詞)",
              "why": "前置詞なので形は合うが、「暖かい天気を通して来場者が少なかった」となり、逆の結果を表せない。"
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
          "w": "respond to ~",
          "m": "~に答える、対応する"
        },
        {
          "w": "promptly",
          "m": "すばやく、迅速に"
        },
        {
          "w": "tax rule",
          "m": "税の規則"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "Prasad さんのチームは、新しい税の規則に関する顧客の質問に、すばやく答えました。",
          "correct": "選択肢は prompt の派生語と変化形。空所の前は自動詞 responded で、後ろは to the client's questions と前置詞のかたまりが続く。動詞と前置詞のあいだに入り、responded を修飾するのは副詞。promptly「すばやく」を入れると「質問にすばやく答えた」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "迅速さ(名詞)",
              "why": "respond は自動詞で、後ろに名詞の目的語を直接置かない。with promptness なら言えるが、前置詞が無い。"
            },
            {
              "label": "B",
              "jp": "迅速な(形容詞)、~を促す(動詞)",
              "why": "responded prompt と形容詞を置いても動詞を修飾できない。"
            },
            {
              "label": "C",
              "jp": "すばやく(副詞)"
            },
            {
              "label": "D",
              "jp": "促された(過去分詞)",
              "why": "動詞の後ろに置くと受け身や分詞と見えるが、「促されて答えた」とするには形が合わず、文の意味も通らない。"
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
          "w": "tenant",
          "m": "入居者"
        },
        {
          "w": "lease",
          "m": "賃貸借契約"
        },
        {
          "w": "contact",
          "m": "~に連絡する"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "6月に賃貸借契約が終わる入居者は、5月15日までに事務所に連絡してください。",
          "correct": "選択肢は全て関係詞。空所の後ろは leases end in June と主語と動詞のそろった節で、名詞 leases の前に冠詞などが無い。Tenants と leases は「入居者の契約」という持ち主の関係なので、所有格の関係代名詞 whose が入る。Tenants whose leases end in June で「契約が6月に終わる入居者」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "(人)を(目的格)",
              "why": "先行詞が人なので選びやすい。しかし whom の後ろは目的語が欠けた節になるが、leases end in June は欠けた所の無い節。"
            },
            {
              "label": "B",
              "jp": "(人・物)の(所有格)"
            },
            {
              "label": "C",
              "jp": "(人)は(主格)",
              "why": "先行詞が人なので最初に浮かぶ。しかし who の後ろは主語が欠けた節で、ここでは leases という主語がある。"
            },
            {
              "label": "D",
              "jp": "(物)は・を",
              "why": "先行詞は人の Tenants なので which は使えない。後ろの節も欠けた所が無い。"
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
          "w": "building manager",
          "m": "ビルの管理人"
        },
        {
          "w": "notify 人 of ~",
          "m": "人に~を知らせる"
        },
        {
          "w": "water shutoff",
          "m": "断水"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "ビルの管理人は月曜日に、断水のことを住人にメールで知らせました。",
          "correct": "選択肢は全て「知らせる、伝える」に関係する動詞の過去形。空所の後ろは residents「住人」という人の目的語で、続いて of the water shutoff がある。notify 人 of ~「人に~を知らせる」の形をとるのは notified だけ。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を発表した",
              "why": "意味は近いが、announce は伝える内容を目的語にとり、announce 人 of ~ の形は無い。announced the water shutoff to residents なら言える。"
            },
            {
              "label": "B",
              "jp": "~に言及した",
              "why": "mention も内容を目的語にとる語で、人を目的語にして of ~ を続けられない。"
            },
            {
              "label": "C",
              "jp": "~を報告した",
              "why": "report も内容を目的語にとる。report 人 of ~ という形で人に知らせる意味にはならない。"
            },
            {
              "label": "D",
              "jp": "~に知らせた"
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
          "w": "crew",
          "m": "作業班"
        },
        {
          "w": "continue doing",
          "m": "~し続ける"
        },
        {
          "w": "heavily",
          "m": "激しく"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "明日大雨が降らない限り、作業班は橋の工事を続けます。",
          "correct": "選択肢は全て接続詞。前半は「作業を続ける」、後半は「明日大雨が降る」。大雨は工事を止める条件になるので、unless「~しない限り」を入れて「大雨が降らない限り作業を続ける」とすると意味が通る。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しない限り"
            },
            {
              "label": "B",
              "jp": "~なので",
              "why": "「大雨が降るので作業を続ける」となり、理由として成り立たない。"
            },
            {
              "label": "C",
              "jp": "~だけれども",
              "why": "「大雨が降るけれど続ける」と読めそうに見えるが、although は事実を述べる語で、まだ起きていない明日の雨について条件を言う文には合わない。"
            },
            {
              "label": "D",
              "jp": "~なので、~以来",
              "why": "because と同じく理由として成り立たず、「~以来」の意味でも tomorrow と合わない。"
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
          "w": "vendor",
          "m": "出店者"
        },
        {
          "w": "reserved",
          "m": "予約された、専用の"
        },
        {
          "w": "parking space",
          "m": "駐車スペース"
        },
        {
          "w": "search for ~",
          "m": "~を探す"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "直売市の出店者には専用の駐車スペースが用意されるので、探し回る必要がありません。",
          "correct": "選択肢は全て parking space を修飾できる形容詞。後半 so they never have to search for one「だから(駐車スペースを)探す必要がない」が結果になっている。探さなくてよいのは、自分用の場所があらかじめ取ってあるから。reserved「予約された、専用の」を入れると原因と結果がつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "予約された、専用の"
            },
            {
              "label": "B",
              "jp": "舗装された",
              "why": "駐車場と一緒によく使う語だが、舗装されていても空いている場所を探す必要はなくならない。"
            },
            {
              "label": "C",
              "jp": "広々とした",
              "why": "「停めやすい」という良さを想像して選びやすいが、広くても空きを探す手間は残る。"
            },
            {
              "label": "D",
              "jp": "屋根付きの",
              "why": "駐車場の設備としてよく出る語。しかし屋根があることは、探さなくてよい理由にならない。"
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
          "w": "the number of ~",
          "m": "~の数",
          "star": "★ 動詞は単数。a number of ~「いくつもの~」は複数扱い"
        },
        {
          "w": "client request",
          "m": "顧客からの依頼"
        },
        {
          "w": "steadily",
          "m": "着実に、一定のペースで"
        },
        {
          "w": "tax law",
          "m": "税法"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "税法が変わって以来、顧客からの依頼の数は着実に増えています。",
          "correct": "選択肢は steady の派生語と変化形。空所の前は has increased で、increase はここでは目的語をとらない自動詞。動詞の後ろに置いて「どのように増えたか」を表すのは副詞なので、steadily「着実に」が入る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "安定、着実さ(名詞)",
              "why": "increase は自動詞で、後ろに名詞を直接置けない。"
            },
            {
              "label": "B",
              "jp": "安定させた(過去形・過去分詞)",
              "why": "has increased の後ろにもう1つ動詞を置くことになり、文が成り立たない。"
            },
            {
              "label": "C",
              "jp": "着実に(副詞)"
            },
            {
              "label": "D",
              "jp": "安定した(形容詞)、~を安定させる(動詞)",
              "why": "「増え方が安定した」と日本語で考えると選びやすい。しかし形容詞は動詞 increased を修飾できない。"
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
          "w": "view",
          "m": "~を見る、閲覧する"
        },
        {
          "w": "test result",
          "m": "検査結果"
        },
        {
          "w": "without doing",
          "m": "~せずに"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "患者は今では、診療所に電話をせずに、検査結果をオンラインで見ることができます。",
          "correct": "選択肢は全て前置詞。空所の後ろは calling the clinic と動名詞のかたまり。前半「オンラインで結果を見られるようになった」は、電話で問い合わせる手間がなくなったという話。without「~せずに」を入れると「電話をせずに結果を見られる」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~まで",
              "why": "前置詞としては時点を表す名詞と使い、「電話するまで見られる」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~なしで、~せずに"
            },
            {
              "label": "C",
              "jp": "~のそばに",
              "why": "場所を表す語で、動名詞の前に置いて意味の通る文にならない。besides「~に加えて」と混同すると選ぶ。"
            },
            {
              "label": "D",
              "jp": "~以内に",
              "why": "within は期間や範囲を表す名詞と使う。「電話する以内に」では意味をなさない。"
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
          "w": "neither A nor B",
          "m": "AもBも~ない",
          "star": "★ 動詞の形は B(動詞に近い方)に合わせる"
        },
        {
          "w": "architect",
          "m": "建築家、設計者"
        },
        {
          "w": "site inspection",
          "m": "現場検査"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "建築家も技術者たちも、金曜日の現場検査に出席することができませんでした。",
          "correct": "選択肢は be 動詞のさまざまな形。主語は Neither the architect nor the engineers で、neither A nor B が主語のとき、動詞は B に合わせる。B は複数の the engineers なので、複数形の動詞が要る。また Friday's site inspection は文脈上もう済んだ予定として述べられている。複数・過去の were を入れると文が成り立つ。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~だった(単数の過去形)",
              "why": "最初に出てくる the architect が単数なので選びやすい。しかし動詞は近い方の the engineers に合わせ、複数になる。"
            },
            {
              "label": "B",
              "jp": "~である(単数の現在形)",
              "why": "単数形なので the engineers と合わない。neither を「どちらも1つ」と考えて単数にする人が引っかかる。"
            },
            {
              "label": "C",
              "jp": "~であった(現在完了・単数)",
              "why": "has は単数の主語に使う形で、the engineers と合わない。"
            },
            {
              "label": "D",
              "jp": "~だった(複数の過去形)"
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
          "w": "opening date",
          "m": "開設日、開業日"
        },
        {
          "w": "branch office",
          "m": "支店"
        },
        {
          "w": "tentative",
          "m": "仮の、暫定的な"
        },
        {
          "w": "building permit",
          "m": "建築許可"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "新しい支店の開設日は、建築許可が下りるまで仮のものです。",
          "correct": "選択肢は全て形容詞。空所の後ろは until the building permits are approved「建築許可が下りるまで」。許可が下りていない間は日付が決まらない、という状況を表す語が入る。tentative「仮の、暫定的な」を入れると「許可が下りるまで開設日は仮のもの」となる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "連続した",
              "why": "日付と一緒に「連続した日」として使う語だが、1つの開設日が「連続している」とは言えない。"
            },
            {
              "label": "B",
              "jp": "義務的な、必須の",
              "why": "許可や規則の話なので選びたくなるが、「開設日が義務的だ」では意味が通らない。"
            },
            {
              "label": "C",
              "jp": "仮の、暫定的な"
            },
            {
              "label": "D",
              "jp": "時間を守る",
              "why": "日付や時間に関係しそうに見えるが、punctual は人が時間に正確であることを表し、日付には使わない。"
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
          "w": "bookkeeping",
          "m": "簿記、経理"
        },
        {
          "w": "payroll software",
          "m": "給与計算ソフト"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "経理職の応募者のうち何人かは、給与計算ソフトを使った経験があります。",
          "correct": "空所の後ろは of the applicants と複数の人が続き、述語動詞は複数形の have。of ~ を後ろに置けて、複数扱いになる語を選ぶ。Several of ~「~のうちの何人か」を入れると「応募者のうち何人かは経験がある」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "いくつか、何人か"
            },
            {
              "label": "B",
              "jp": "どの~も",
              "why": "Every は名詞の前に置く語で、Every of という形は無い。単数扱いでもあり have と合わない。"
            },
            {
              "label": "C",
              "jp": "多量",
              "why": "Much は数えられない名詞に使う語で、applicants のような数えられる名詞と合わない。動詞も単数になる。"
            },
            {
              "label": "D",
              "jp": "それぞれ",
              "why": "Each of ~ の形はあるが、単数扱いで動詞は has になる。have と合わない。"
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
          "w": "reimburse 人 for ~",
          "m": "人に~の費用を払い戻す"
        },
        {
          "w": "professional exam",
          "m": "資格試験"
        },
        {
          "w": "cost",
          "m": "費用"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "Prime Ledger 会計事務所は、社員の資格試験の費用を払い戻します。",
          "correct": "選択肢は全て動詞の原形。空所の後ろは employees for the cost of their professional exams「社員に、資格試験の費用について」。人を目的語にとり for ~ で費用を続ける reimburse 人 for ~「人に~の費用を払い戻す」の形が合う。会社が社員の試験代を負担するという意味も通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の余裕がある",
              "why": "お金の話なので選びたくなるが、afford は「会社が~を買う余裕がある」と物やことを目的語にとり、社員を目的語にとれない。"
            },
            {
              "label": "B",
              "jp": "~を差し引く",
              "why": "費用や給与の話でよく出る語。しかし deduct は金額を目的語にとり、社員を差し引くという意味になってしまう。"
            },
            {
              "label": "C",
              "jp": "~に払い戻す"
            },
            {
              "label": "D",
              "jp": "~を投資する",
              "why": "invest は invest in ~ の形でお金を何かにつぎ込むこと。社員を目的語にして試験費用を続ける形は無い。"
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
          "w": "review",
          "m": "~を見直す、精査する"
        },
        {
          "w": "lease agreement",
          "m": "賃貸借契約書"
        },
        {
          "w": "thoroughly",
          "m": "徹底的に、隅々まで"
        },
        {
          "w": "payment terms",
          "m": "支払い条件"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "Polat さんは賃貸借契約書を隅々まで見直したので、支払い条件の誤りに気づきました。",
          "correct": "選択肢は全て副詞。後半は so「だから」で始まり、「支払い条件の誤りに気づいた」という結果。細かい誤りに気づけた理由になる読み方は、契約書を細かく見たこと。thoroughly「徹底的に、隅々まで」を入れると原因と結果がつながる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "以前に",
              "why": "時を表す語で、「以前に見直したので気づいた」では気づけた理由にならない。"
            },
            {
              "label": "B",
              "jp": "共同で",
              "why": "「誰かと一緒に見直した」と読めなくはないが、主語は Ms. Polat 1人で、一緒に見た相手が出てこない。誤りに気づけた理由にもならない。"
            },
            {
              "label": "C",
              "jp": "ほとんど~ない",
              "why": "「ほとんど見直さなかった」では、誤りに気づいたという結果と逆になる。hard「熱心に」と取り違えると引っかかる。"
            },
            {
              "label": "D",
              "jp": "徹底的に、隅々まで"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "To Our Valued Customers:\n\n【1】Beginning on April 1, every Pinnacle Pharmacy location will offer a free prescription text service. 【2】Customers who register will receive a message as soon as their medicine is §131§ for pickup. 【3】This will save you an unnecessary trip to the counter only to find that your order is not ready. §132§\n\n【4】To register, simply provide your mobile number to any pharmacist. 【5】You may discontinue the service at any time. 【6】Please note that our messages will not include the name of your medication. 【7】This is done §133§ to protect your personal information in case someone else sees your phone. 【8】Questions regarding the service can be §134§ to our customer care line at 800-555-0142.\n\nPinnacle Pharmacy",
      "bodyJp": "お客様各位\n\n【1】4月1日より、Pinnacle 薬局の全店で、処方薬の無料テキスト通知サービスを始めます。【2】ご登録いただいたお客様には、お薬のお受け取りの§131§になり次第、メッセージが届きます。【3】これにより、カウンターまで行ってみたらご注文の品がまだできていなかった、という無駄足を防げます。§132§\n\n【4】ご登録には、どの薬剤師にでも携帯電話の番号をお伝えいただくだけで結構です。【5】サービスはいつでも停止できます。【6】なお、メッセージにはお薬の名前は記載されませんのでご注意ください。【7】これは、他の人がお客様の電話を目にした場合に個人情報を守るため、§133§そうしています。【8】サービスについてのご質問は、お客様窓口 800-555-0142 に§134§ください。\n\nPinnacle 薬局",
      "gloss": [
        {
          "w": "valued customer",
          "m": "大切なお客様",
          "star": "★ 店から客への手紙の決まり文句"
        },
        {
          "w": "prescription",
          "m": "処方薬、処方箋"
        },
        {
          "w": "register",
          "m": "登録する"
        },
        {
          "w": "pickup",
          "m": "受け取り"
        },
        {
          "w": "only to find ~",
          "m": "(行ってみたら)結局~だと分かる"
        },
        {
          "w": "discontinue",
          "m": "~をやめる、停止する"
        },
        {
          "w": "in case ~",
          "m": "~の場合に備えて"
        },
        {
          "w": "regarding ~",
          "m": "~に関する"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は全て形容詞。空所を含む【2】は「登録した客には、薬が受け取り~になったらすぐメッセージが届く」。続く【3】で「カウンターまで行ったら注文がまだできていなかった、という無駄足を防げる」と述べているので、メッセージは薬を受け取れる状態になったことを知らせるものだと分かる。available「入手できる、受け取れる」を入れると available for pickup「受け取りの準備ができた」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "高価な",
              "why": "薬の値段の話を想像すると選んでしまうが、値段が高くなったときに知らせるという話は本文に無く、【3】の無駄足を防ぐ話にもつながらない。"
            },
            {
              "label": "B",
              "jp": "必要な",
              "why": "薬は必要なものなので引かれるが、「受け取りに必要になったら知らせる」では意味が通らず、【3】の「まだできていない」を防ぐ知らせにならない。"
            },
            {
              "label": "C",
              "jp": "なじみのある",
              "why": "薬の名前に詳しいという話に見えるが、for pickup とつながらず、知らせが届くきっかけにならない。"
            },
            {
              "label": "D",
              "jp": "入手できる、受け取れる"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所は第1段落の最後で、【1】-【3】は新しいテキスト通知サービスの紹介と、その利点(無駄足を防げる)を述べている。(B)「同じサービスで、薬の補充の時期が来たことも知らせることができる」を入れると、The same service が【1】の text service を受け、利点をもう1つ足す形になる。次の段落【4】の登録方法へも自然につながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "新しいカードは、当店のどの店舗でもお使いいただけます。",
              "why": "Your new card と言っているが、カードはここまで一度も出てきていない。サービスはカードではなくテキストメッセージで、話がつながらない。"
            },
            {
              "label": "B",
              "jp": "同じサービスで、薬の補充の時期が来たこともお知らせできます。"
            },
            {
              "label": "C",
              "jp": "お名前が呼ばれるまで列に並んでお待ちください。",
              "why": "薬局の店内でよく聞く言葉なので選びやすい。しかし【3】はカウンターで待たずに済むという話で、列に並んで待つのはその逆になる。"
            },
            {
              "label": "D",
              "jp": "カウンターは4月中、修理のため閉まります。",
              "why": "counter という語が【3】と同じなので誘われる。しかし【1】でサービスは4月1日に始まり、カウンターで受け取る話と矛盾する。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "選択肢は intend の派生語。【7】This is done ------- to protect ~ は、This is done「これはなされている」で文の形がもう完成している。空所は受け身の動詞 done を修飾する副詞の位置なので、intentionally「意図的に、わざと」が入る。【6】の「薬の名前を書かない」のは、個人情報を守るためにわざとそうしている、という意味になる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~するつもりである(動詞)",
              "why": "to protect の前なので intend to do「~するつもりだ」の形を思い出して選びやすい。しかし is done のあとにもう1つ動詞は置けない。"
            },
            {
              "label": "B",
              "jp": "意図(名詞)",
              "why": "名詞は done の後ろに置いても文の中での役割が無い。with the intention of ~ のような形なら使えるが、前置詞が無い。"
            },
            {
              "label": "C",
              "jp": "意図的な(形容詞)",
              "why": "「意図的な」と日本語の意味で選びやすいが、形容詞は動詞 done を修飾できない。"
            },
            {
              "label": "D",
              "jp": "意図的に、わざと(副詞)"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は direct の変化形。【8】の主語は Questions regarding the service「サービスについての質問」で、空所の前に can be がある。質問は「~に向けられる」側なので、be 動詞+過去分詞の受け身にする。directed を入れると be directed to ~「~に向けられる、~に問い合わせる」となり、「質問はお客様窓口へ」という意味になる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を向ける(原形)、直接の(形容詞)",
              "why": "can の直後なら原形だが、ここは can be の後ろなので原形は置けない。"
            },
            {
              "label": "B",
              "jp": "向けられた(過去分詞)"
            },
            {
              "label": "C",
              "jp": "~を向けている(現在分詞)",
              "why": "can be directing と進行形にはなるが、「質問が何かを向けている」となり意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~を向ける(三人称単数現在)",
              "why": "be の後ろに三人称単数現在形は置けない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "PITTSBURGH (May 3)—【1】The Prospect Street Players will perform in their permanent home for the first time this summer. 【2】For eighteen years, the community theater group has §135§ used a church hall on Elm Avenue. 【3】The hall had only sixty seats, and many performances sold out within a day. §136§, the group often had to turn away disappointed theatergoers at the door. 【4】The new building, a former bank on Grant Street, holds 220 people. 【5】Volunteers have spent the past year painting walls and installing stage lights. §137§ 【6】The first production, a comedy written by a local teacher, opens on July 12. 【7】Director Lena Ochoa hopes the additional seats will attract larger §138§. 【8】\"We want everyone in the community to feel welcome here,\" she said.",
      "bodyJp": "ピッツバーグ(5月3日)-- 【1】Prospect Street Players は今年の夏、初めて自分たちの常設の本拠地で公演を行う。【2】この地域の劇団は18年間、§135§ Elm Avenue にある教会のホールを使ってきた。【3】そのホールの席は60しかなく、多くの公演が1日で売り切れた。§136§、劇団はがっかりした観客を入口で断らなければならないことが多かった。【4】新しい建物は Grant Street にある元銀行で、220人が入れる。【5】ボランティアたちがこの1年、壁を塗り、舞台の照明を取り付けてきた。§137§ 【6】最初の公演は地元の教師が書いた喜劇で、7月12日に幕を開ける。【7】監督の Lena Ochoa は、席が増えたことで、より多くの§138§が集まることを期待している。【8】「地域の誰もが、ここで歓迎されていると感じてほしいのです」と彼女は語った。",
      "gloss": [
        {
          "w": "permanent home",
          "m": "常設の本拠地"
        },
        {
          "w": "community theater group",
          "m": "地域の劇団、市民劇団"
        },
        {
          "w": "church hall",
          "m": "教会のホール"
        },
        {
          "w": "sell out",
          "m": "売り切れる"
        },
        {
          "w": "turn away ~",
          "m": "~を(入れずに)追い返す"
        },
        {
          "w": "theatergoer",
          "m": "観劇に来た人"
        },
        {
          "w": "former",
          "m": "元の、以前の"
        },
        {
          "w": "production",
          "m": "(演劇の)作品、公演"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "選択肢は tradition の派生語。【2】の空所は has と used のあいだで、現在完了 has used の間に入る語は、動詞を修飾する副詞。traditionally「昔から、伝統的に」を入れると「18年間、昔から教会のホールを使ってきた」となる。【1】で新しい本拠地に移ると述べている流れにも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "伝統(名詞の単数形)",
              "why": "名詞は has と used のあいだに置けない。"
            },
            {
              "label": "B",
              "jp": "伝統(名詞の複数形)",
              "why": "名詞なので完了形の間に入らない。has traditions と所有の意味に読むと、後ろの used が浮いてしまう。"
            },
            {
              "label": "C",
              "jp": "昔から、伝統的に(副詞)"
            },
            {
              "label": "D",
              "jp": "伝統的な(形容詞)",
              "why": "「伝統的な劇団」と意味で選びやすいが、形容詞は動詞 used を修飾できない。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "空所の前の【3】は「ホールの席は60しかなく、多くの公演が1日で売り切れた」、空所の後ろは「劇団はがっかりした観客を入口で断らなければならないことが多かった」。席が少なく売り切れたことが原因で、客を断ったことがその結果になっている。As a result「その結果」を入れると、原因と結果の関係がつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "その結果"
            },
            {
              "label": "B",
              "jp": "それに対して",
              "why": "前後で対照的な内容を並べるときに使う。売り切れたことと客を断ったことは対照になっていない。"
            },
            {
              "label": "C",
              "jp": "例えば",
              "why": "客を断ったことを売り切れの「例」と考えると選びたくなるが、断ったことは売り切れから起きた結果で、例ではない。"
            },
            {
              "label": "D",
              "jp": "それにもかかわらず",
              "why": "前の文から予想されることと逆の内容を続ける語。売り切れたなら客を断るのは予想どおりで、逆になっていない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "空所の前の【5】は「ボランティアたちがこの1年、壁を塗り、舞台の照明を取り付けてきた」、後ろの【6】は「最初の公演が7月12日に始まる」。(A)「その作業は今ではほぼ終わっている」を入れると、That work が【5】の塗装と照明の取り付けを受け、準備がほぼ済んだので【6】の公演開始に進む、という流れができる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "その作業は今ではほぼ終わっています。"
            },
            {
              "label": "B",
              "jp": "それらの券は、去年の冬に売り切れました。",
              "why": "【3】の sold out と同じ語があるので誘われる。しかし Those tickets が指す券は本文に出てきておらず、新しい建物の準備の話ともつながらない。"
            },
            {
              "label": "C",
              "jp": "Ochoa さんは2015年からこの劇団を監督しています。",
              "why": "Ms. Ochoa は【7】で初めて Director Lena Ochoa と紹介される。その前に Ms. Ochoa とだけ書くと、まだ出てきていない人を知っている扱いになる。"
            },
            {
              "label": "D",
              "jp": "教会のホールも今年塗り直されます。",
              "why": "【5】の painting と同じ話に見えるので引っかかる。しかし教会のホールは劇団が出ていく古い場所で、新しい建物の準備の話に合わない。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "選択肢は全て名詞の複数形。【7】は「監督は、席が増えたことでより多くの~を集めることを期待している」。【4】のとおり新しい建物は220人入れるので、席が増えて増えるのは見に来る人。audiences「観客」を入れると意味が通り、【8】の「地域の誰もが歓迎されていると感じてほしい」にもつながる。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "寄付",
              "why": "地域の劇団の記事なので引かれるが、席が増えることと寄付が増えることは直接結びつかない。"
            },
            {
              "label": "B",
              "jp": "稽古",
              "why": "劇団の話でよく出る語だが、客席が増えても稽古が増えるわけではない。"
            },
            {
              "label": "C",
              "jp": "観客"
            },
            {
              "label": "D",
              "jp": "批評",
              "why": "公演に付きものの語だが、席の数で批評が増えるわけではなく、【8】の地域の人に歓迎されていると感じてほしいという言葉ともつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "To: All Editorial Staff\nFrom: Grace Pandey, Managing Editor\nDate: September 8\nSubject: Reader survey\n\n【1】Each year, Hardware Retailer asks its subscribers to rate the magazine. 【2】This year's questionnaire §139§ to readers next Monday. 【3】Most of the questions are identical to last year's. 【4】§140§, we have added a section about our new podcast. 【5】Readers will have two weeks to respond.\n\n【6】I will present a summary of the results at our October planning meeting. §141§ 【7】Please read it before then and bring your §142§ for next year's topics. 【8】The editorial team will use them to plan the first three issues of the year.",
      "bodyJp": "宛先:編集部員各位\n差出人:Grace Pandey、編集長\n日付:9月8日\n件名:読者調査\n\n【1】毎年、Hardware Retailer は購読者に本誌の評価をお願いしています。【2】今年のアンケートは、来週の月曜日に読者に§139§。【3】質問のほとんどは去年と同じです。【4】§140§、新しいポッドキャストについての項目を足しました。【5】読者には2週間の回答期間があります。\n\n【6】結果のまとめは、10月の企画会議で発表します。§141§ 【7】それまでにそれを読み、来年の特集についての§142§を持ってきてください。【8】編集チームは、それを使って年明けの3号分の企画を立てます。",
      "gloss": [
        {
          "w": "editorial staff",
          "m": "編集部員"
        },
        {
          "w": "managing editor",
          "m": "編集長"
        },
        {
          "w": "subscriber",
          "m": "購読者"
        },
        {
          "w": "rate",
          "m": "~を評価する"
        },
        {
          "w": "questionnaire",
          "m": "アンケート"
        },
        {
          "w": "identical to ~",
          "m": "~とまったく同じ"
        },
        {
          "w": "respond",
          "m": "回答する"
        },
        {
          "w": "issue",
          "m": "(雑誌の)号"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は send のさまざまな形。【2】の空所の後ろに next Monday「来週の月曜日」があるので、これからのことを表す形が要る。主語の This year's questionnaire「今年のアンケート」は読者に「送られる」側なので、受け身にする。未来の受け身 will be sent を入れると「今年のアンケートは来週の月曜日に読者に送られる」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "送られた(過去の受け身)",
              "why": "受け身の形は合うが過去形なので、next Monday と合わない。"
            },
            {
              "label": "B",
              "jp": "送っている(現在進行形)",
              "why": "現在進行形は近い未来の予定にも使えるので迷う人がいる。しかし能動態なので、アンケートが何かを送ることになる。"
            },
            {
              "label": "C",
              "jp": "送った(現在完了)",
              "why": "能動態で「アンケートが送った」となり、時も next Monday と合わない。"
            },
            {
              "label": "D",
              "jp": "送られる(未来の受け身)"
            }
          ]
        },
        {
          "no": 140,
          "correct": "空所の前の【3】は「質問のほとんどは去年と同じ」、後ろは「新しいポッドキャストについての項目を足した」。去年と同じ質問に、新しい項目を加えたという関係なので、情報を付け足す In addition「それに加えて」が合う。【3】の Most「ほとんど」が、全部ではないことを示している点もヒントになる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それに加えて"
            },
            {
              "label": "B",
              "jp": "その結果",
              "why": "質問が去年と同じだったことは、新しい項目を足した原因にはならない。"
            },
            {
              "label": "C",
              "jp": "例えば",
              "why": "ポッドキャストの項目は、去年と同じ質問の例ではない。新しく足したもの。"
            },
            {
              "label": "D",
              "jp": "そうでなければ",
              "why": "前の内容が成り立たない場合を述べる語。「去年と同じでなければ新しい項目を足した」では意味が通らない。"
            }
          ]
        },
        {
          "no": 141,
          "correct": "空所の後ろの【7】は Please read it before then「それまでにそれを読んでください」。it と then が指すものが、空所の文か直前の文に出ていなければならない。(D)「会議の1週間前に写しを受け取ることになります」を入れると、it が結果のまとめの写し、then が【6】の10月の企画会議を指し、会議の前に読んでおくよう頼む流れになる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "私たちのポッドキャストは今、これまでで最も多くの聞き手がいます。",
              "why": "【4】の podcast と同じ語なので選びやすい。しかし【7】の it が指すものにならず、まとめを会議の前に読むという話とつながらない。"
            },
            {
              "label": "B",
              "jp": "その項目に最も多くの意見が寄せられました。",
              "why": "That section は【4】のポッドキャストの項目を受けられる。しかしアンケートはまだ送られておらず、意見が寄せられたと過去形で言うのは時期が合わない。"
            },
            {
              "label": "C",
              "jp": "このアンケートには今週の金曜日までに回答してください。",
              "why": "アンケートに答えるのは読者で、このメモを受け取る編集部員ではない。読者の回答期間は2週間で、金曜日という期限とも合わない。"
            },
            {
              "label": "D",
              "jp": "会議の1週間前に、その写しを受け取ることになります。"
            }
          ]
        },
        {
          "no": 142,
          "correct": "選択肢は suggest の派生語と変化形。【7】の空所の前は所有格 your なので、空所には名詞が入る。名詞は suggestions「提案」だけで、bring your suggestions for next year's topics「来年の特集についての提案を持ってくる」となる。【8】の them もこの suggestions を受けている。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を提案する(動詞)",
              "why": "所有格 your の後ろに動詞は置けない。"
            },
            {
              "label": "B",
              "jp": "提案された(過去形・過去分詞)",
              "why": "名詞を修飾する分詞と考えると選びやすいが、修飾される名詞が無く、bring の目的語にならない。"
            },
            {
              "label": "C",
              "jp": "提案(名詞の複数形)"
            },
            {
              "label": "D",
              "jp": "示唆に富む(形容詞)",
              "why": "形容詞は所有格の後ろに置いても修飾する名詞が無く、bring の目的語にならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "Dear Mr. Phillips,\n\n【1】Thank you for allowing Open Frame Films to record at your bakery last month. 【2】Our documentary about family businesses in Chicago is now almost finished. 【3】Most of the people we interviewed will appear in it. 【4】§143§, your interview about the bakery's history will open the film.\n\n【5】The film will be shown at the Chicago Documentary Festival on November 14, and we would like to invite you and your employees. 【6】Seats are §144§ limited, so please let us know by October 20 whether you can §145§. §146§ 【7】We hope to see you there.\n\nSincerely,\n\nMaria Oliveira\nProducer, Open Frame Films",
      "bodyJp": "Phillips 様\n\n【1】先月、Open Frame Films が御社のパン屋で撮影することをお許しいただき、ありがとうございました。【2】シカゴの家族経営の店を扱った私たちのドキュメンタリーは、今ではほぼ完成しています。【3】インタビューをした方のほとんどが、映画に登場します。【4】§143§、パン屋の歴史についてのあなたのインタビューが、映画の冒頭を飾ります。\n\n【5】映画は11月14日にシカゴ・ドキュメンタリー映画祭で上映され、あなたと従業員の皆様をご招待したいと考えています。【6】席は§144§限られていますので、§145§できるかどうかを10月20日までにお知らせください。§146§ 【7】会場でお会いできるのを楽しみにしています。\n\n敬具\n\nMaria Oliveira\nプロデューサー、Open Frame Films",
      "gloss": [
        {
          "w": "allow 人 to do",
          "m": "人が~するのを許す"
        },
        {
          "w": "record",
          "m": "撮影する、録画する"
        },
        {
          "w": "documentary",
          "m": "ドキュメンタリー(映画)"
        },
        {
          "w": "family business",
          "m": "家族経営の店、同族企業"
        },
        {
          "w": "appear",
          "m": "登場する、出演する"
        },
        {
          "w": "be shown",
          "m": "上映される"
        },
        {
          "w": "limited",
          "m": "限られた"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "空所の前の【3】は「インタビューをした人のほとんどが映画に登場する」、後ろは「あなた(Mr. Phillips)のインタビューが映画の冒頭を飾る」。登場する人たちの中から、手紙の相手の場合を取り出して特に述べているので、In particular「とりわけ、特に」が合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "それでも",
              "why": "前の内容と逆のことを続ける語。多くの人が登場することと、あなたが冒頭を飾ることは対立しない。"
            },
            {
              "label": "B",
              "jp": "そうでなければ",
              "why": "「ほとんどが登場しないなら」という条件にはならず、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "とりわけ、特に"
            },
            {
              "label": "D",
              "jp": "それに対して",
              "why": "前後で対照的な内容を並べるときの語。あなたも映画に登場する人の1人なので、対照になっていない。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は extreme の派生語。【6】の空所は are と形容詞 limited のあいだで、形容詞を修飾する副詞の位置。副詞は extremely「非常に」だけで、Seats are extremely limited「席は非常に限られている」となる。だから10月20日までに返事がほしいという流れにも合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "極端(名詞の複数形)",
              "why": "名詞は are と limited のあいだに置けない。"
            },
            {
              "label": "B",
              "jp": "極端な(形容詞)、極端(名詞)",
              "why": "「極端に限られた」と日本語で考えて選びやすい。しかし形容詞は形容詞 limited を修飾できない。"
            },
            {
              "label": "C",
              "jp": "先端、窮地(名詞)",
              "why": "名詞なので形容詞の前に置いて修飾できない。"
            },
            {
              "label": "D",
              "jp": "非常に(副詞)"
            }
          ]
        },
        {
          "no": 145,
          "correct": "選択肢は全て動詞の原形。【5】で映画祭での上映会に招待し、【6】で「席が限られているので、~できるかどうかを10月20日までに知らせてほしい」と頼んでいる。招待への返事として聞くのは来られるかどうかなので、attend「出席する」が合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "同意する",
              "why": "「招待に同意する」と考えると選びたくなるが、agree はふつう agree to ~ と内容を続け、ここでは何に同意するのかが無い。"
            },
            {
              "label": "B",
              "jp": "出席する"
            },
            {
              "label": "C",
              "jp": "申し込む",
              "why": "映画祭の席に申し込むと読みたくなるが、手紙の相手は招待されている側で、申し込む話ではない。"
            },
            {
              "label": "D",
              "jp": "余裕がある",
              "why": "「行く余裕があるか」と読めそうに見えるが、afford は後ろに目的語か to do が要り、ここでは文が完成しない。"
            }
          ]
        },
        {
          "no": 146,
          "correct": "空所の前の【6】は「席が限られているので、出席できるかどうかを10月20日までに知らせてほしい」。【5】では Mr. Phillips だけでなく従業員も招いている。(A)「返事に来られる人数を書いてください」を入れると、何人分の席を取ればよいかを知りたいという話になり、席が限られていることともつながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "ご返信に、来られる人数をお書きください。"
            },
            {
              "label": "B",
              "jp": "映画祭の券は3月に発売されます。",
              "why": "映画祭と券は上映会の話に見えるが、上映会は11月で、3月の発売は時期が合わない。招待した相手に券の発売を知らせる理由も無い。"
            },
            {
              "label": "C",
              "jp": "撮影の間、パン屋は休業します。",
              "why": "パン屋が出てくるので引かれるが、【1】のとおり撮影は先月もう終わっている。"
            },
            {
              "label": "D",
              "jp": "あなたのレシピ本はすでによく売れています。",
              "why": "レシピ本はここまで一度も出てきておらず、上映会への返事の話ともつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "To: All Peak Mobile Store Staff\nFrom: Helen Pierce, Regional Sales Manager\nDate: February 3\nSubject: Phone trade-ins\n\n【1】Starting on February 10, customers who trade in an old phone at any Peak Mobile store will receive store credit instead of a check by mail. 【2】The credit will be added to the customer's account immediately. 【3】Customers who prefer a check may still request one, but it will take approximately three weeks to arrive. 【4】Please explain both options before you begin a trade-in. 【5】Updated trade-in forms are now available in the shared folder, and earlier versions should be discarded.",
      "bodyJp": "宛先: Peak Mobile 全店舗のスタッフ\n差出人: Helen Pierce、地域営業部長\n日付: 2月3日\n件名: 携帯電話の下取り\n\n【1】2月10日から、Peak Mobile のどの店舗で古い電話を下取りに出したお客様も、郵送の小切手ではなく、店で使えるクレジットを受け取ることになります。【2】クレジットは、すぐにお客様のアカウントに加えられます。【3】小切手を希望するお客様は引き続き小切手を求めることもできますが、届くまでに約3週間かかります。【4】下取りの手続きを始める前に、両方の選択肢を説明してください。【5】新しくなった下取りの用紙は共有フォルダにすでに入っています。以前の版は捨ててください。",
      "gloss": [
        {
          "w": "trade in ~",
          "m": "~を下取りに出す",
          "star": "★名詞の trade-in は「下取り(の手続き)」"
        },
        {
          "w": "store credit",
          "m": "その店で使える買い物用の残高",
          "star": "★現金の代わりに、次の買い物に使える金額として渡すもの"
        },
        {
          "w": "check",
          "m": "小切手"
        },
        {
          "w": "by mail",
          "m": "郵送で"
        },
        {
          "w": "approximately",
          "m": "約、およそ"
        },
        {
          "w": "option",
          "m": "選択肢"
        },
        {
          "w": "shared folder",
          "m": "共有フォルダ"
        },
        {
          "w": "discard",
          "m": "~を捨てる"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "メモの目的は何か。",
          "correct": "件名は Phone trade-ins「携帯電話の下取り」。最初の文の【1】で、2月10日から下取りの代金が「郵送の小切手」ではなく「店で使えるクレジット」で渡されるようになると知らせている。【2】以降は、その新しいやり方の説明と、店員への指示が続く。下取りの手続きが変わることを店のスタッフに伝えるメモである。Starting on February 10 ... instead of ~ という変更の知らせを、選択肢では a change in a procedure と言い換えている。よって、(B)が正解。 procedure「手続き、手順」 instead of ~「~の代わりに」",
          "choices": [
            {
              "label": "A",
              "jp": "用紙について意見を求めること",
              "why": "用紙は【5】に出てくるが、新しい版が共有フォルダに入ったので古いものは捨てるように、という指示である。用紙への意見は求めていない。form という語だけを拾うと選んでしまう。"
            },
            {
              "label": "B",
              "jp": "手続きの変更を知らせること"
            },
            {
              "label": "C",
              "jp": "支払いの遅れを報告すること",
              "why": "【3】の three weeks は、客が小切手を選んだ場合に届くまでの期間。支払いが遅れているという報告ではない。「3週間かかる」を遅れと結びつけると引っかかる。"
            },
            {
              "label": "D",
              "jp": "新しい機種の電話を紹介すること",
              "why": "phone は、客が下取りに出す古い電話として出てくるだけ。新しい機種の話はない。"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "スタッフは何をするよう求められているか。",
          "correct": "店員への依頼は Please で始まる【4】にある。Please explain both options before you begin a trade-in「下取りを始める前に、両方の選択肢を説明してください」。both options は、【1】の店で使えるクレジットと、【3】の小切手の2つを指す。explain を describe に、options を choices に言い換えている。よって、(A)が正解。 describe「~を説明する」 choice「選択肢」",
          "choices": [
            {
              "label": "A",
              "jp": "客に選択肢を説明する"
            },
            {
              "label": "B",
              "jp": "新しい用紙のコピーを印刷する",
              "why": "【5】は、新しい用紙が共有フォルダにあることと、古い版を捨てることを伝えているだけ。印刷しておくようにとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "客のアカウントを毎週更新する",
              "why": "【2】で、クレジットは immediately「すぐに」アカウントに加えられる。毎週まとめて更新する話ではない。account という語につられると選んでしまう。"
            },
            {
              "label": "D",
              "jp": "客に小切手を郵送する",
              "why": "小切手は客が希望すれば受け取れるが、店員が郵送するとは書かれていない。そもそもこのメモは、小切手の郵送をやめてクレジットにするという知らせである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Name: Marcus Obi\nCompany: Overland Freight\nDate: June 6\n\n【1】The forklift operators here are fast and friendly, and my trailer is usually loaded within an hour. 【2】The problem is the gate. 【3】Security guards check every driver's papers by hand, so the line of trucks frequently reaches the main road. 【4】Last Tuesday I waited forty minutes before I could even park at Dock 4. 【5】Other warehouses I visit let drivers send their paperwork through an app the night before. 【6】Could you try it here? 【7】It would save all of us a considerable amount of time.",
      "bodyJp": "お名前: Marcus Obi\n会社名: Overland Freight\n日付: 6月6日\n\n【1】こちらのフォークリフトの運転手の方々は手早くて感じがよく、私のトレーラーはたいてい1時間以内に積み込みが終わります。【2】問題は門です。【3】警備員が運転手全員の書類を手作業で確認するので、トラックの列がしょっちゅう幹線道路まで伸びています。【4】先週の火曜日は、第4搬入口に車を停めるまでに40分も待ちました。【5】私が回るほかの倉庫では、運転手が前の晩にアプリで書類を送れるようにしています。【6】こちらでも試していただけないでしょうか。【7】そうすれば、私たち全員がかなりの時間を節約できるはずです。",
      "gloss": [
        {
          "w": "freight",
          "m": "貨物、貨物輸送"
        },
        {
          "w": "forklift operator",
          "m": "フォークリフトの運転手"
        },
        {
          "w": "trailer",
          "m": "(トラックが引く)荷台、トレーラー"
        },
        {
          "w": "load",
          "m": "~に荷を積む"
        },
        {
          "w": "by hand",
          "m": "手作業で"
        },
        {
          "w": "dock",
          "m": "(トラックの)搬入口、荷積み場"
        },
        {
          "w": "paperwork",
          "m": "書類"
        },
        {
          "w": "considerable",
          "m": "かなりの"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "Obi さんは誰だと考えられるか。",
          "correct": "会社名の Overland Freight は貨物輸送の会社の名前。【1】で my trailer「私のトレーラー」に荷が積まれると書き、【4】では Dock 4「第4搬入口」に停めるまで40分待ったと書いている。【5】の Other warehouses I visit「私が回るほかの倉庫」からも、トラックでいくつもの倉庫を回って荷を受け取る人だと分かる。【3】の every driver's papers「運転手全員の書類」の中に自分も入っている。よって、(A)が正解。 trailer「トレーラー」 warehouse「倉庫」",
          "choices": [
            {
              "label": "A",
              "jp": "トラックの運転手"
            },
            {
              "label": "B",
              "jp": "現場の責任者",
              "why": "Obi さんは倉庫に意見を出して、やり方を変えてほしいと頼んでいる側。倉庫を管理する人なら、自分で変えられる。"
            },
            {
              "label": "C",
              "jp": "警備員",
              "why": "Security guards は【3】に出てくるが、書類を手作業で調べている人たち。Obi さんは書類を調べられて門で待たされる側である。"
            },
            {
              "label": "D",
              "jp": "フォークリフトの運転手",
              "why": "forklift operators は【1】で Obi さんがほめている相手。トレーラーに荷を積んでもらうのが Obi さんである。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "Obi さんは何を提案しているか。",
          "correct": "【5】で、ほかの倉庫では運転手が the night before「前の晩に」アプリで paperwork「書類」を送れると紹介し、【6】で Could you try it here?「ここでも試してもらえないか」と頼んでいる。it は【5】のやり方を指す。send their paperwork を submit documents に、the night before を early に言い換えている。よって、(D)が正解。 submit「~を提出する」 paperwork「書類」",
          "choices": [
            {
              "label": "A",
              "jp": "警備員を増やすこと",
              "why": "【3】で警備員が手作業で確認するせいで列ができると書いているが、解決策として出しているのは人を増やすことではなく、アプリで先に書類を送ることである。"
            },
            {
              "label": "B",
              "jp": "門を幹線道路に移すこと",
              "why": "【3】の main road は、トラックの列が伸びていく先として出てくるだけ。門を移す話はない。"
            },
            {
              "label": "C",
              "jp": "自分の会社のために搬入口を空けておくこと",
              "why": "【4】の Dock 4 は、停めるまで40分待たされた例として出てくるだけ。自社専用にしてほしいとは頼んでいない。"
            },
            {
              "label": "D",
              "jp": "運転手が書類を前もって提出できるようにすること"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "【1】Harbor Canvas is a heavy cotton fabric woven at our mill in Greenville, South Carolina. 【2】It is used primarily for bags, aprons, and outdoor cushions.\n\n| Width | Weight | 【3】Colors | Price per yard |\n| 60 inches | 12 ounces per square yard | 12 | $13.50 |\n\n【4】Harbor Canvas is treated to resist water, so it is suited to outdoor use. 【5】However, it should not be left in direct sunlight for long periods, as some colors may fade. 【6】Machine wash in cold water and dry flat. 【7】Orders of 200 yards or more are cut to the customer's specified lengths at no additional charge. 【8】Samples of all twelve colors can be requested at www.overtonmills.com/samples.",
      "bodyJp": "【1】Harbor Canvas は、サウスカロライナ州 Greenville にある当社の工場で織られた、厚手の綿の生地です。【2】主に、かばん、エプロン、屋外用のクッションに使われています。\n\n| 幅 | 重さ | 【3】色 | 1ヤードあたりの価格 |\n| 60インチ | 1平方ヤードあたり12オンス | 12 | 13.50ドル |\n\n【4】Harbor Canvas は水をはじく加工がしてあるので、屋外での使用に向いています。【5】ただし、色によってはあせることがあるので、直射日光の当たる場所に長い時間置いたままにしないでください。【6】洗濯機で冷水洗いし、平らに置いて乾かしてください。【7】200ヤード以上のご注文は、追加料金なしで、お客様が指定した長さに切ってお届けします。【8】全12色の見本は、www.overtonmills.com/samples でご請求いただけます。",
      "gloss": [
        {
          "w": "woven",
          "m": "織られた",
          "star": "★weave「~を織る」の過去分詞"
        },
        {
          "w": "mill",
          "m": "(織物などの)工場"
        },
        {
          "w": "primarily",
          "m": "主に"
        },
        {
          "w": "treat",
          "m": "~に(薬品などで)加工をする"
        },
        {
          "w": "resist",
          "m": "~をはじく、~に耐える"
        },
        {
          "w": "be suited to ~",
          "m": "~に向いている、~に適している"
        },
        {
          "w": "fade",
          "m": "(色が)あせる"
        },
        {
          "w": "at no additional charge",
          "m": "追加料金なしで"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "Harbor Canvas について何が示されているか。",
          "correct": "【5】に it should not be left in direct sunlight for long periods, as some colors may fade「色によってはあせることがあるので、直射日光の下に長く置かないように」とある。fade「色があせる」を lose color に、direct sunlight を strong sun に言い換えている。よって、(C)が正解。 fade「(色が)あせる」 direct sunlight「直射日光」",
          "choices": [
            {
              "label": "A",
              "jp": "主にカーテン用に作られている。",
              "why": "【2】で主な用途として挙がっているのは、かばん、エプロン、屋外用のクッション。カーテンは出てこない。primarily を言い換えた mainly につられて選ぶと外れる。"
            },
            {
              "label": "B",
              "jp": "4色で販売されている。",
              "why": "【3】の表の Colors の欄は12で、【8】にも all twelve colors とある。4色ではない。"
            },
            {
              "label": "C",
              "jp": "強い日差しで色が落ちることがある。"
            },
            {
              "label": "D",
              "jp": "お湯で洗うべきである。",
              "why": "【6】に Machine wash in cold water とあり、洗うのは冷たい水である。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "第2段落・1行目の \"suited\" に最も意味が近いのは",
          "correct": "【4】の it is suited to outdoor use は、水をはじく加工がしてあるので「屋外での使用に向いている」という意味。be suited to ~ は「~に適している」で、be appropriate for ~ とほぼ同じ意味になる。appropriate を入れて it is appropriate for outdoor use としても、文の意味は変わらない。よって、(D)が正解。 appropriate「適切な、ふさわしい」",
          "choices": [
            {
              "label": "A",
              "jp": "取り付けられた",
              "why": "attached は物を何かにくっつけること。「屋外での使用に取り付けられた」では意味が通らない。"
            },
            {
              "label": "B",
              "jp": "組み合わされた、釣り合った",
              "why": "suit には「~に合う、似合う」の意味があり、match も「~と合う」なので選びたくなる。しかし matched は「(ほかのものと)組み合わされた、対になった」の意味で、用途に向いているかどうかを言う語ではない。"
            },
            {
              "label": "C",
              "jp": "服を着た",
              "why": "suit を「スーツ」と結びつけると引っかかる。ここは生地の用途の話で、服を着ることとは関係ない。"
            },
            {
              "label": "D",
              "jp": "適切な"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Receipt No. 20417\nDate: April 11\nCustomer: Ana Paredes\n【1】Deliver to: Front desk, Palm Court Hotel\n\n| Item | Qty | Price |\n| 【2】Lobby arrangement, large (weekly) | 4 | $340.00 |\n| 【3】Table vase, small (weekly) | 12 | $216.00 |\n| 【4】Delivery (weekly) | 4 | $40.00 |\n| Total | | $596.00 |\n\n【5】Paid by: Company card\n【6】Note: Delivered every Monday before 8:00 A.M. 【7】Previous arrangements are removed at each visit.",
      "bodyJp": "領収書番号 20417\n日付: 4月11日\nお客様: Ana Paredes\n【1】お届け先: Palm Court Hotel フロント\n\n| 品目 | 数量 | 金額 |\n| 【2】ロビー用アレンジメント、大(毎週) | 4 | 340.00ドル |\n| 【3】卓上用の花瓶、小(毎週) | 12 | 216.00ドル |\n| 【4】配達(毎週) | 4 | 40.00ドル |\n| 合計 | | 596.00ドル |\n\n【5】お支払い: 法人カード\n【6】備考: 毎週月曜日の午前8時までにお届けします。【7】前回のアレンジメントは、毎回お届けの際に引き取ります。",
      "gloss": [
        {
          "w": "receipt",
          "m": "領収書"
        },
        {
          "w": "arrangement",
          "m": "(生け花の)アレンジメント"
        },
        {
          "w": "vase",
          "m": "花瓶"
        },
        {
          "w": "Qty",
          "m": "数量",
          "star": "★quantity の略"
        },
        {
          "w": "weekly",
          "m": "毎週の、週1回の"
        },
        {
          "w": "front desk",
          "m": "(ホテルの)フロント、受付"
        },
        {
          "w": "previous",
          "m": "前の"
        },
        {
          "w": "remove",
          "m": "~を取り除く、持ち去る"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "注文について何が示唆されているか。",
          "correct": "表の【2】のロビー用アレンジメントは (weekly)「毎週」で数量が4、【4】の配達も (weekly) で数量が4である。【6】に Delivered every Monday「毎週月曜日に配達」とあるので、週1回の配達を4回分、つまり4週間分をまとめて注文していると分かる。よって、(C)が正解。 cover「(期間)にわたる、~を含む」 period「期間」",
          "choices": [
            {
              "label": "A",
              "jp": "花屋が注文した。",
              "why": "注文したのは客の Paredes さんで、届け先は【1】のホテルである。花屋はこの領収書を出した側で、注文した側ではない。"
            },
            {
              "label": "B",
              "jp": "代金はあとで支払われる。",
              "why": "【5】に Paid by: Company card とあり、法人カードで支払い済みである。そもそも領収書は代金を受け取ったときに出すものである。"
            },
            {
              "label": "C",
              "jp": "4週間分にわたる。"
            },
            {
              "label": "D",
              "jp": "大きなアレンジメントが12個含まれる。",
              "why": "12は【3】の小さな卓上用の花瓶の数。大きなロビー用アレンジメントは【2】で4つである。表の数字を行を取り違えて読むと引っかかる。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "領収書によると、毎回の配達で何が行われるか。",
          "correct": "表の下の備考の【7】に Previous arrangements are removed at each visit「前回のアレンジメントは、毎回の訪問で引き取る」とある。新しい花を届けるたびに、前の週の花を持ち帰るということ。previous arrangements を old flowers に、are removed を will be taken away に言い換えている。よって、(A)が正解。 take away ~「~を持ち去る」 at each visit「毎回の訪問で」",
          "choices": [
            {
              "label": "A",
              "jp": "古い花が持ち去られる。"
            },
            {
              "label": "B",
              "jp": "花瓶が店に返される。",
              "why": "【3】に花瓶が出てくるが、店に返すとは書かれていない。【7】で引き取るのは前回のアレンジメント、つまり花である。"
            },
            {
              "label": "C",
              "jp": "Paredes さんが用紙に署名する。",
              "why": "署名についての記載はどこにもない。届け先も【1】のホテルのフロントで、Paredes さん本人が受け取るとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "支払いが集金される。",
              "why": "【5】で、代金はすでに法人カードで支払われている。配達のたびに集金するのではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "Rosa Pinto [7:02 A.M.]\n【1】The freight elevator at the Ogden Law building is under maintenance until noon.\n\nKenji Ono [7:03 A.M.]\n【2】We still have three floors to finish there before their staff arrive at nine.\n\nRosa Pinto [7:04 A.M.]\n【3】I know. The building manager says we can use the passenger elevator, but only before eight.\n\nSamuel Okeke [7:05 A.M.]\n【4】Our floor polishers won't fit in that one. I measured it last month.\n\nKenji Ono [7:06 A.M.]\n【5】Then let's leave the carpets for another day. We can empty the trash and wipe the desks today.\n\nRosa Pinto [7:08 A.M.]\n【6】That's fine for the offices. What about the kitchen on the fifth floor?\n\nSamuel Okeke [7:09 A.M.]\n【7】I can carry a mop and bucket up the stairs.\n\nRosa Pinto [7:10 A.M.]\n【8】Are you sure? That's five floors.\n\nSamuel Okeke [7:11 A.M.]\n【9】I've done worse.\n\nKenji Ono [7:12 A.M.]\n【10】Thanks, Samuel. Rosa, could you let the client know that we'll reschedule the carpets for Saturday?\n\nRosa Pinto [7:14 A.M.]\n【11】Sure. I'll also ask them to leave the side door unlocked for us.",
      "bodyJp": "Rosa Pinto [午前7時02分]\n【1】Ogden Law のビルの貨物用エレベーターが、正午まで点検中です。\n\nKenji Ono [午前7時03分]\n【2】あそこはまだ3フロア残っていて、9時に向こうの社員が来る前に終わらせないといけない。\n\nRosa Pinto [午前7時04分]\n【3】分かってます。ビルの管理人は、乗客用のエレベーターなら使っていいと言っています。ただし8時前だけです。\n\nSamuel Okeke [午前7時05分]\n【4】うちの床磨き機は、あれには入りませんよ。先月測りましたから。\n\nKenji Ono [午前7時06分]\n【5】じゃあ、カーペットは別の日にしよう。今日はゴミを捨てて、机を拭くことはできる。\n\nRosa Pinto [午前7時08分]\n【6】オフィスはそれでいいとして、5階のキッチンはどうしますか。\n\nSamuel Okeke [午前7時09分]\n【7】モップとバケツなら、階段で上まで運べます。\n\nRosa Pinto [午前7時10分]\n【8】本当に大丈夫? 5階分ですよ。\n\nSamuel Okeke [午前7時11分]\n【9】もっときついこともやってきましたから。\n\nKenji Ono [午前7時12分]\n【10】ありがとう、Samuel。Rosa、カーペットは土曜日に日程を変えると、お客さんに伝えてもらえるかな。\n\nRosa Pinto [午前7時14分]\n【11】分かりました。それと、通用口の鍵を開けておいてもらえるよう頼んでおきます。",
      "gloss": [
        {
          "w": "freight elevator",
          "m": "貨物用エレベーター"
        },
        {
          "w": "under maintenance",
          "m": "点検中で、整備中で"
        },
        {
          "w": "passenger elevator",
          "m": "乗客用のエレベーター"
        },
        {
          "w": "floor polisher",
          "m": "床磨き機"
        },
        {
          "w": "fit",
          "m": "(大きさが合って)入る、収まる"
        },
        {
          "w": "wipe",
          "m": "~を拭く"
        },
        {
          "w": "reschedule A for B",
          "m": "Aの日程をBに変更する"
        },
        {
          "w": "I've done worse.",
          "m": "もっとひどいこともやってきた",
          "star": "★「これくらいは平気」と、心配してくれた相手に返すときの言い方"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "書き手たちはどこで働いていると考えられるか。",
          "correct": "【4】で Our floor polishers「うちの床磨き機」、【5】で carpets「カーペット」、empty the trash「ゴミを捨てる」、wipe the desks「机を拭く」、【7】で mop and bucket「モップとバケツ」と、掃除の道具と作業の話が続く。【10】では Ogden Law のビルの持ち主側を the client「お客さん」と呼んでいる。客のビルを掃除しに行く清掃会社の人たちである。よって、(C)が正解。 floor polisher「床磨き機」 client「顧客」",
          "choices": [
            {
              "label": "A",
              "jp": "法律事務所",
              "why": "Ogden Law は【1】でビルの名前として出てくる。【2】の their staff「向こうの社員」、【10】の the client からも分かるとおり、法律事務所は書き手たちの客である。Law という語につられると選んでしまう。"
            },
            {
              "label": "B",
              "jp": "エレベーターの修理会社",
              "why": "【1】でエレベーターは点検中だが、書き手たちは使えなくて困っている側。直している側ではない。"
            },
            {
              "label": "C",
              "jp": "清掃会社"
            },
            {
              "label": "D",
              "jp": "ビルの管理事務所",
              "why": "【3】で The building manager says「ビルの管理人が言うには」と、人から聞いた話として伝えている。書き手たちはビルの管理人に許可をもらう側である。"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "午前7時11分に Okeke さんが \"I've done worse\" と書いているのは、何を意図していると考えられるか。",
          "correct": "直前の流れを見る。【7】で Okeke さんがモップとバケツを階段で運べると言い、【8】で Pinto さんが Are you sure? That's five floors.「本当に大丈夫? 5階分ですよ」と心配している。それへの返事が【9】の I've done worse「もっときついこともやってきた」。5階分の階段くらいは平気だ、という意味である。よって、(C)が正解。 not mind doing「~するのを気にしない、苦にしない」",
          "choices": [
            {
              "label": "A",
              "jp": "キッチンがとても汚れていると思っている。",
              "why": "worse を「(汚れが)ひどい」と結びつけると引っかかる。キッチンの汚れ具合の話はしていない。【8】で心配されているのは5階分の階段である。"
            },
            {
              "label": "B",
              "jp": "前にエレベーターを測ったことがある。",
              "why": "【4】で I measured it last month と言っているのは確かに Okeke さんだが、それは7時05分の発言。7時11分の発言は【8】の「5階分ですよ」への返事である。"
            },
            {
              "label": "C",
              "jp": "階段を上るのは苦にならない。"
            },
            {
              "label": "D",
              "jp": "以前の仕事で失敗をした。",
              "why": "done worse を「もっと悪いことをした(=失敗した)」と読むと引っかかる。前の仕事の失敗の話は出てこない。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "Pinto さんは次に何をすると考えられるか。",
          "correct": "【10】で Ono さんが Rosa, could you let the client know ...?「Rosa、お客さんに伝えてもらえるかな」と頼み、【11】で Pinto さんが Sure.「分かりました」と引き受け、さらに通用口の鍵を開けておいてもらうよう頼むと言っている。Pinto さんはこれから客に連絡する。let the client know を get in touch with a client に言い換えている。よって、(D)が正解。 get in touch with ~「~に連絡を取る」",
          "choices": [
            {
              "label": "A",
              "jp": "エレベーターを測る",
              "why": "エレベーターを測ったのは【4】の Okeke さんで、しかも先月のこと。Pinto さんがこれから測る話はない。"
            },
            {
              "label": "B",
              "jp": "キッチンを掃除する",
              "why": "【6】でキッチンのことを言い出したのは Pinto さんだが、【7】で道具を運んで掃除すると言ったのは Okeke さんである。"
            },
            {
              "label": "C",
              "jp": "ドアを修理する",
              "why": "【11】の side door は、鍵を開けておいてもらうよう客に頼むもの。修理する話ではない。"
            },
            {
              "label": "D",
              "jp": "客に連絡を取る"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "【1】Beginning with the spring term, all evening courses will use a new online registration system. 【2】Students will no longer register by mail or in person at the Adams Building. — [1] — 【3】Instead, they will create an account on the college Web site and select their courses there.\n\n【4】Payment will also move online. — [2] — 【5】Students whose tuition is partly paid by an employer should upload a letter from that organization when they register. 【6】This letter must state the amount the employer will contribute. — [3] —\n\n【7】Registration for the spring term opens on December 1 and closes on January 10. 【8】Classes begin on January 20. — [4] — 【9】Students who need assistance creating an account may visit our office on Monday or Thursday evenings between 5:00 and 8:00 P.M.\n\nOffice of Continuing Education, Room 104, Adams Building",
      "bodyJp": "【1】春学期から、すべての夜間講座で新しいオンライン登録システムを使います。【2】学生は今後、郵送や Adams Building での窓口では登録しません。— [1] — 【3】その代わりに、大学の Web サイトでアカウントを作り、そこで講座を選びます。\n\n【4】支払いもオンラインに移ります。— [2] — 【5】授業料の一部を勤務先が負担する学生は、登録の際に、その勤務先からの書面をアップロードしてください。【6】この書面には、勤務先が負担する金額が書かれていなければなりません。— [3] —\n\n【7】春学期の登録は12月1日に始まり、1月10日に締め切ります。【8】授業は1月20日に始まります。— [4] — 【9】アカウントの作成に手助けが必要な学生は、月曜日か木曜日の夜、午後5時から8時のあいだに事務室にお越しください。\n\n生涯教育課、Adams Building 104号室",
      "gloss": [
        {
          "w": "term",
          "m": "学期"
        },
        {
          "w": "registration",
          "m": "登録、履修登録"
        },
        {
          "w": "in person",
          "m": "本人が直接出向いて"
        },
        {
          "w": "tuition",
          "m": "授業料"
        },
        {
          "w": "employer",
          "m": "雇い主、勤務先"
        },
        {
          "w": "state",
          "m": "~をはっきり書く、述べる"
        },
        {
          "w": "contribute",
          "m": "(お金を)出す、負担する"
        },
        {
          "w": "continuing education",
          "m": "社会人向けの教育、生涯教育"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "お知らせの目的は何か。",
          "correct": "最初の文の【1】で、春学期から夜間講座が a new online registration system「新しいオンライン登録システム」を使うと知らせ、【2】【3】で、郵送や窓口ではなく Web サイトでアカウントを作って講座を選ぶと説明している。後半も、支払いの方法や登録の期間など、新しい登録のしかたの説明が続く。register を sign up に、new online registration system を a new way に言い換えている。よって、(B)が正解。 sign up「申し込む、登録する」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい夜間講座を知らせること",
              "why": "【1】の all evening courses は、今ある夜間講座全部のこと。新しく変わるのは講座ではなく、登録のしかたである。evening courses と new を両方拾うと選んでしまう。"
            },
            {
              "label": "B",
              "jp": "新しい申し込み方法を説明すること"
            },
            {
              "label": "C",
              "jp": "事務室の新しい場所を紹介すること",
              "why": "事務室は最後に Adams Building の104号室と書かれているが、移ったとは書かれていない。【2】で変わるのは、Adams Building で直接登録することがなくなる点である。"
            },
            {
              "label": "D",
              "jp": "授業の日程の変更を報告すること",
              "why": "【7】【8】に登録期間と授業の開始日は書かれているが、前の日程から変わったとは書かれていない。"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "一部の学生は何を出すよう求められているか。",
          "correct": "【5】に Students whose tuition is partly paid by an employer should upload a letter from that organization「授業料の一部を勤務先が払う学生は、その勤務先からの書面をアップロードすること」とある。すべての学生ではなく、勤務先の補助がある学生だけなので、設問は some students と言っている。a letter from that organization を A document from their workplace に言い換えている。よって、(C)が正解。 workplace「職場」 document「書類」",
          "choices": [
            {
              "label": "A",
              "jp": "郵送した用紙のコピー",
              "why": "【2】で、郵送での登録はもうしないと書かれている。郵送した用紙を出す話はない。"
            },
            {
              "label": "B",
              "jp": "小切手での支払い",
              "why": "【4】で、支払いもオンラインに移ると書かれている。小切手は出てこない。"
            },
            {
              "label": "C",
              "jp": "勤務先からの書類"
            },
            {
              "label": "D",
              "jp": "以前に受けた講座の一覧",
              "why": "過去に受けた講座の一覧を出すようにとは、どこにも書かれていない。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "[1]、[2]、[3]、[4] と記載された箇所のうち、次の文が入るのに最もふさわしいのはどれか。\n「これはクレジットカードか銀行振込で行えます。」",
          "correct": "入れる文の This は、クレジットカードや銀行振込で「行う」ものなので、支払いを指すはず。make a payment「支払いをする」の受け身の形で can be made と言っている。【4】の Payment will also move online.「支払いもオンラインに移る」の直後の [2] に入れると、This が Payment を指し、オンラインでの支払い方法を補う流れになる。よって、(B)が正解。 bank transfer「銀行振込」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の前の【2】は、郵送や窓口で登録しなくなるという話。ここに入れると This が登録を指すことになり、「登録をクレジットカードで行う」となって意味が通らない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3] の前の【6】は、勤務先からの書面の中身の話。This が書面を指すことになり、「書面をクレジットカードで作る」となって意味が通らない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4] の前の【8】は、授業の開始日の話。支払いとはつながらない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "【1】Please complete all sections. A travel advisor will contact you within two business days with a price quote.\n\nContact name: Laura Pearson\nOrganization: Pleasant Valley Garden Club\n【2】Number of travelers: 18\nDestination: Lisbon, Portugal\n【3】Preferred dates: [X] Flexible [ ] Fixed\n【4】Travel month: May (please avoid the first week)\n【5】Hotel: [X] 3-star [ ] 4-star [ ] 5-star\n【6】Special requests: Several of our members walk slowly, so we would prefer private transportation for all transfers. Please include a guided visit to a botanical garden, if possible.\n\nFOR OFFICE USE ONLY\n【7】Advisor: Tom Osborne\n【8】Notes: Called Ms. Pearson on March 3. 【9】Group size may increase to 22. 【10】Groups of 20 or more receive one complimentary place, so I will quote for both sizes.",
      "bodyJp": "【1】すべての欄にご記入ください。2営業日以内に、旅行アドバイザーが料金の見積もりを持ってご連絡します。\n\n担当者名: Laura Pearson\n団体名: Pleasant Valley Garden Club\n【2】旅行者の人数: 18\n行き先: ポルトガル、リスボン\n【3】希望日程: [X] 変更可 [ ] 固定\n【4】旅行の月: 5月(第1週は避けてください)\n【5】ホテル: [X] 3つ星 [ ] 4つ星 [ ] 5つ星\n【6】特別なご要望: 会員の何人かは歩くのがゆっくりなので、移動はすべて専用の車にしていただけるとありがたいです。できれば、植物園のガイドつきの見学を入れてください。\n\n事務所記入欄\n【7】担当アドバイザー: Tom Osborne\n【8】メモ: 3月3日に Pearson さんに電話した。【9】人数が22人に増えるかもしれない。【10】20人以上の団体は1人分が無料になるので、両方の人数で見積もりを出す。",
      "gloss": [
        {
          "w": "complete",
          "m": "(用紙)に記入する"
        },
        {
          "w": "price quote",
          "m": "料金の見積もり"
        },
        {
          "w": "flexible",
          "m": "融通のきく、変更できる"
        },
        {
          "w": "transfer",
          "m": "(空港とホテルのあいだなどの)移動、送迎"
        },
        {
          "w": "botanical garden",
          "m": "植物園"
        },
        {
          "w": "for office use only",
          "m": "事務所記入欄(客は記入しない)"
        },
        {
          "w": "complimentary",
          "m": "無料の"
        },
        {
          "w": "quote",
          "m": "見積もりを出す"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "団体について何が示されているか。",
          "correct": "用紙の【3】の Preferred dates「希望日程」の欄で、Flexible「変更可」に X が付いていて、Fixed「固定」には付いていない。旅行の日にちは決まっていないということ。Flexible を not fixed と言い換えている。よって、(B)が正解。 fixed「固定された」",
          "choices": [
            {
              "label": "A",
              "jp": "5つ星のホテルを希望している。",
              "why": "【5】で X が付いているのは 3-star「3つ星」である。"
            },
            {
              "label": "B",
              "jp": "旅行の日程が固定されていない。"
            },
            {
              "label": "C",
              "jp": "5月の第1週に旅行する。",
              "why": "【4】に please avoid the first week「第1週は避けてください」とある。逆である。"
            },
            {
              "label": "D",
              "jp": "以前 Plaza Travel を利用したことがある。",
              "why": "用紙には旅行会社の名前も、以前に利用したかどうかも書かれていない。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "Osborne さんは誰だと考えられるか。",
          "correct": "用紙の下の FOR OFFICE USE ONLY「事務所記入欄」は、申し込みを受けた旅行会社が書き込む欄。その【7】に Advisor: Tom Osborne とある。【1】には A travel advisor will contact you ... with a price quote「旅行アドバイザーが見積もりを持って連絡する」とあり、【8】【10】で Osborne さんは実際に Pearson さんに電話し、見積もりを出すと書いている。旅行会社の担当者である。よって、(C)が正解。 travel agency「旅行代理店」",
          "choices": [
            {
              "label": "A",
              "jp": "ガーデンクラブの会員",
              "why": "Garden Club は Pearson さんの団体。Osborne さんは事務所記入欄に名前があり、申し込みを受ける側である。"
            },
            {
              "label": "B",
              "jp": "植物園のガイド",
              "why": "【6】の botanical garden は、旅行に入れてほしい見学先として出てくるだけ。guided visit の guide から連想すると引っかかる。"
            },
            {
              "label": "C",
              "jp": "旅行会社の社員"
            },
            {
              "label": "D",
              "jp": "ホテルの受付係",
              "why": "ホテルは【5】で等級を選ぶ欄に出てくるだけ。Osborne さんがホテルで働いているとは書かれていない。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "Osborne さんはなぜ料金の見積もりを2つ作るのか。",
          "correct": "事務所記入欄のメモの【9】に Group size may increase to 22「人数が22人に増えるかもしれない」、【10】に Groups of 20 or more receive one complimentary place, so I will quote for both sizes「20人以上の団体は1人分が無料になるので、両方の人数で見積もる」とある。【2】で今の人数は18人。18人と22人で料金の条件が変わるので、2通り出すのである。Group size may increase を The number of travelers may change と言い換えている。よって、(A)が正解。 complimentary「無料の」",
          "choices": [
            {
              "label": "A",
              "jp": "旅行者の人数が変わるかもしれない。"
            },
            {
              "label": "B",
              "jp": "旅行の日程に融通がきく。",
              "why": "【3】で日程は Flexible だが、【10】で見積もりを2つにする理由として書かれているのは人数の違いである。"
            },
            {
              "label": "C",
              "jp": "植物園の見学ができないかもしれない。",
              "why": "【6】に if possible「できれば」とあるので選びたくなるが、見積もりを2つにする理由ではない。"
            },
            {
              "label": "D",
              "jp": "ホテルの等級がまだ選ばれていない。",
              "why": "【5】で 3-star に X が付いていて、等級は選ばれている。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "INVOICE\nInvoice number: 7731\n【1】Date: August 22\nCustomer: Daniel Payne, 48 Cactus Lane, Tucson, AZ 85712\n【2】Installation dates: August 18-19\n\n| Description | Qty | Amount |\n| 【3】Solar panel, 400-watt | 16 | $5,920.00 |\n| 【4】Battery storage unit | 1 | $4,100.00 |\n| Mounting equipment and wiring | 1 | $1,350.00 |\n| 【5】Labor | 2 days | $2,400.00 |\n| 【6】Subtotal | | $13,770.00 |\n| City permit fee | | $180.00 |\n| 【7】Deposit paid on July 30 | | -$3,000.00 |\n| 【8】Balance due | | $10,950.00 |\n\n【9】Payment is due within 30 days of the invoice date. 【10】Customers who pay the full balance within 10 days of the invoice date receive a 2% discount on the labor charge. 【11】All panels are covered by a 25-year warranty, and the battery unit is covered by a separate manufacturer's warranty for 10 years. 【12】Please retain this invoice, as it is required when applying for the state energy rebate. 【13】Rebate applications must be submitted within 60 days of installation.",
      "bodyJp": "請求書\n請求書番号: 7731\n【1】日付: 8月22日\nお客様: Daniel Payne、アリゾナ州 Tucson、Cactus Lane 48番地 85712\n【2】設置日: 8月18日-19日\n\n| 内容 | 数量 | 金額 |\n| 【3】太陽光パネル、400ワット | 16 | 5,920.00ドル |\n| 【4】蓄電池ユニット | 1 | 4,100.00ドル |\n| 取り付け金具と配線 | 1 | 1,350.00ドル |\n| 【5】工賃 | 2日 | 2,400.00ドル |\n| 【6】小計 | | 13,770.00ドル |\n| 市の許可手数料 | | 180.00ドル |\n| 【7】7月30日にお支払いの手付金 | | -3,000.00ドル |\n| 【8】お支払い残額 | | 10,950.00ドル |\n\n【9】お支払いの期限は、請求日から30日以内です。【10】請求日から10日以内に残額を全額お支払いいただいたお客様には、工賃を2%割り引きます。【11】パネルにはすべて25年の保証が付いており、蓄電池ユニットには別にメーカーの10年保証が付いています。【12】州のエネルギー補助金を申請する際に必要になりますので、この請求書は保管しておいてください。【13】補助金の申請は、設置から60日以内に提出しなければなりません。",
      "gloss": [
        {
          "w": "installation",
          "m": "設置、取り付け"
        },
        {
          "w": "storage unit",
          "m": "保管装置(ここでは蓄電池)"
        },
        {
          "w": "labor",
          "m": "工賃、作業代"
        },
        {
          "w": "permit fee",
          "m": "許可の手数料"
        },
        {
          "w": "deposit",
          "m": "手付金、前払い金"
        },
        {
          "w": "balance due",
          "m": "支払うべき残額"
        },
        {
          "w": "warranty",
          "m": "保証"
        },
        {
          "w": "retain",
          "m": "~を保管する、手元に置いておく"
        },
        {
          "w": "rebate",
          "m": "払い戻し、補助金",
          "star": "★払ったお金の一部をあとで返してもらう仕組み"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "Payne さんについて何が示されているか。",
          "correct": "請求書の表の【7】に Deposit paid on July 30 -$3,000.00「7月30日に支払った手付金 マイナス3,000ドル」とある。設置(【2】の8月18日-19日)より前に、代金の一部の3,000ドルを払っていたので、その分が差し引かれている。deposit paid on July 30 を paid part of the cost in advance と言い換えている。よって、(B)が正解。 deposit「手付金」 in advance「前もって」",
          "choices": [
            {
              "label": "A",
              "jp": "蓄電池を16台買った。",
              "why": "16は【3】の太陽光パネルの枚数。【4】の蓄電池ユニットは1台である。"
            },
            {
              "label": "B",
              "jp": "代金の一部を前もって払った。"
            },
            {
              "label": "C",
              "jp": "自分でパネルを取り付けた。",
              "why": "【5】に Labor「工賃」が2日分請求されている。取り付けたのは業者である。"
            },
            {
              "label": "D",
              "jp": "補助金を申請した。",
              "why": "【12】【13】は、これから補助金を申請するときの注意で、この請求書が必要になると書いているだけ。申請したとは書かれていない。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "Payne さんは、割引を受けるには何日までに残額を支払わなければならないか。",
          "correct": "【10】に within 10 days of the invoice date「請求日から10日以内」に全額を払えば割引になるとある。請求日は【1】の August 22。8月は31日まであるので、8月22日の10日後は9月1日である。よって、(B)が正解。 invoice date「請求日」",
          "choices": [
            {
              "label": "A",
              "jp": "8月28日",
              "why": "【2】の設置日8月18日から10日を数えると8月28日になる。起点は設置日ではなく請求日である。"
            },
            {
              "label": "B",
              "jp": "9月1日"
            },
            {
              "label": "C",
              "jp": "9月21日",
              "why": "請求日から30日後で、【9】の支払いの期限である。割引を受ける期限は10日以内。"
            },
            {
              "label": "D",
              "jp": "10月17日",
              "why": "設置日の8月18日から60日後で、【13】の補助金の申請の期限である。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "割引はいくらになるか。",
          "correct": "【10】で割引は a 2% discount on the labor charge「工賃の2%」である。工賃は表の【5】で $2,400.00。2,400ドルの2%は48ドルになる。割引がかかるのは工賃だけで、請求額の全体ではない点に注意する。よって、(A)が正解。 labor charge「工賃」",
          "choices": [
            {
              "label": "A",
              "jp": "48.00ドル"
            },
            {
              "label": "B",
              "jp": "118.40ドル",
              "why": "【3】の太陽光パネルの代金5,920ドルの2%。割引がかかるのはパネルではなく工賃である。"
            },
            {
              "label": "C",
              "jp": "219.00ドル",
              "why": "【8】の残額10,950ドルの2%。full balance「残額の全額」という語につられて、残額全体に2%をかけると選んでしまう。"
            },
            {
              "label": "D",
              "jp": "275.40ドル",
              "why": "【6】の小計13,770ドルの2%。割引は工賃だけにかかる。"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "請求書について何が示唆されているか。",
          "correct": "【12】に Please retain this invoice, as it is required when applying for the state energy rebate「州のエネルギー補助金の申請に必要なので、この請求書を保管してほしい」とある。州が行う補助金の制度に申請するときに、この請求書が要るということ。the state energy rebate を a government program に言い換えている。よって、(B)が正解。 government「政府、行政」 program「制度、事業」",
          "choices": [
            {
              "label": "A",
              "jp": "支払いと一緒に返送しなければならない。",
              "why": "【12】で、請求書は retain「手元に保管する」ように言われている。返送するのではない。"
            },
            {
              "label": "B",
              "jp": "行政の制度で必要になる。"
            },
            {
              "label": "C",
              "jp": "蓄電池の保証の料金が含まれている。",
              "why": "【11】で蓄電池にはメーカーの別の保証が付くとあるが、表に保証の料金の行はない。"
            },
            {
              "label": "D",
              "jp": "設置の前に送られた。",
              "why": "請求日は【1】の8月22日で、【2】の設置日8月18日-19日より後である。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Reviewed by: Emma Popescu\nPosted: October 5\nRating: 4 out of 5\n\n【1】I ride about forty miles a day delivering documents for law firms downtown, so my bike gets a lot of use. 【2】Two weeks ago, my rear wheel cracked on the way to a client's office. 【3】I walked the bike to Pace Cycle Shop, which is only a block from my last stop of the day. 【4】The mechanic, Mr. Orr, explained that a replacement wheel had to be ordered from the manufacturer. 【5】That would take a week, and I can't work without a bicycle. 【6】He offered to lend me one of the shop's rental bikes at no charge until mine was ready. 【7】It was heavier than what I'm used to, but it got me through the week. 【8】The repair itself was excellent, and the price was reasonable. 【9】My only complaint is the hours. 【10】The shop closes at 6:00 P.M., which is earlier than many customers finish work. 【11】Staying open even one hour later would help.",
      "bodyJp": "投稿者: Emma Popescu\n投稿日: 10月5日\n評価: 5点中4点\n\n【1】私は都心の法律事務所の書類を届けるために1日に約40マイル走るので、自転車をかなり酷使しています。【2】2週間前、お客さんの事務所に向かう途中で後輪にひびが入りました。【3】私はその日の最後の配達先からわずか1ブロックの Pace Cycle Shop まで、自転車を押して歩きました。【4】整備士の Orr さんの説明では、交換用の車輪をメーカーから取り寄せなければならないとのことでした。【5】それには1週間かかりますが、私は自転車がないと仕事ができません。【6】Orr さんは、私の自転車が直るまで、店のレンタル自転車を1台無料で貸すと言ってくれました。【7】いつも乗っているものより重かったのですが、おかげでその1週間を乗り切れました。【8】修理そのものは見事な出来で、料金も手頃でした。【9】唯一の不満は営業時間です。【10】店は午後6時に閉まりますが、それは多くの客が仕事を終えるより早い時間です。【11】1時間でも遅くまで開けてもらえると助かります。",
      "gloss": [
        {
          "w": "get a lot of use",
          "m": "よく使われる、酷使される"
        },
        {
          "w": "rear wheel",
          "m": "後輪"
        },
        {
          "w": "crack",
          "m": "ひびが入る"
        },
        {
          "w": "walk the bike",
          "m": "自転車を押して歩く"
        },
        {
          "w": "replacement",
          "m": "交換用の(もの)"
        },
        {
          "w": "manufacturer",
          "m": "メーカー、製造業者"
        },
        {
          "w": "get ~ through ...",
          "m": "~に…を乗り切らせる"
        },
        {
          "w": "reasonable",
          "m": "(値段が)手頃な"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "Popescu さんは誰だと考えられるか。",
          "correct": "最初の文の【1】に I ride about forty miles a day delivering documents for law firms downtown「都心の法律事務所の書類を届けるために1日に約40マイル走る」とある。【3】の my last stop of the day「その日の最後の配達先」、【5】の I can't work without a bicycle「自転車がないと仕事ができない」からも、自転車で配達をする仕事だと分かる。よって、(D)が正解。 deliver「~を配達する」",
          "choices": [
            {
              "label": "A",
              "jp": "弁護士",
              "why": "law firms は、Popescu さんが書類を届ける相手として【1】に出てくるだけ。Popescu さんは弁護士ではなく、届ける側である。"
            },
            {
              "label": "B",
              "jp": "自転車の整備士",
              "why": "【4】で mechanic「整備士」と紹介されているのは Orr さん。Popescu さんは修理を頼んだ客である。"
            },
            {
              "label": "C",
              "jp": "事務所の管理者",
              "why": "【2】の a client's office は配達先の事務所。Popescu さんがそこで働いているのではない。"
            },
            {
              "label": "D",
              "jp": "配達の仕事をする人"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "Pace Cycle Shop について何が示されているか。",
          "correct": "【6】に He offered to lend me one of the shop's rental bikes at no charge「彼は店のレンタル自転車を1台、無料で貸してくれると言った」とある。He は【4】の整備士 Orr さんで、【7】でその自転車で1週間を乗り切ったと書いているので、実際に借りている。at no charge を for free に言い換えている。よって、(D)が正解。 at no charge「無料で」 lend「~を貸す」",
          "choices": [
            {
              "label": "A",
              "jp": "自分の店で車輪を作っている。",
              "why": "【4】で、交換用の車輪は manufacturer「メーカー」から取り寄せなければならないとある。店で作っているのではない。"
            },
            {
              "label": "B",
              "jp": "修理に高い料金を取る。",
              "why": "【8】に the price was reasonable「料金は手頃だった」とある。逆である。"
            },
            {
              "label": "C",
              "jp": "オフィスビルの中にある。",
              "why": "【3】で店は最後の配達先から1ブロックの場所にあると分かるだけ。建物の中にあるとは書かれていない。office や block から連想すると引っかかる。"
            },
            {
              "label": "D",
              "jp": "Popescu さんに無料で自転車を貸した。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "Popescu さんは借りた自転車について何と言っているか。",
          "correct": "【5】で、修理には1週間かかるのに I can't work without a bicycle「自転車がないと仕事ができない」と困っていた。【7】で、借りた自転車は重かったが it got me through the week「それで1週間を乗り切れた」と書いている。借りた自転車のおかげで仕事を休まずに続けられたということ。got me through the week を allowed her to keep working と言い換えている。よって、(A)が正解。 allow ~ to do「~が…できるようにする」",
          "choices": [
            {
              "label": "A",
              "jp": "そのおかげで仕事を続けられた。"
            },
            {
              "label": "B",
              "jp": "自分の自転車より軽かった。",
              "why": "【7】に It was heavier than what I'm used to「いつも乗っているものより重かった」とある。逆である。"
            },
            {
              "label": "C",
              "jp": "新しい車輪が必要だった。",
              "why": "新しい車輪が必要だったのは、【2】で後輪にひびが入った Popescu さん自身の自転車。借りた自転車ではない。"
            },
            {
              "label": "D",
              "jp": "安い料金で借りられた。",
              "why": "【6】の rental bikes から「レンタル料金」を連想すると引っかかる。Popescu さんは at no charge「無料」で借りている。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "Popescu さんは何を提案しているか。",
          "correct": "【9】で My only complaint is the hours「唯一の不満は営業時間だ」と書き、【10】で店が午後6時に閉まるのは多くの客が仕事を終えるより早いと説明し、【11】で Staying open even one hour later would help「1時間でも遅くまで開けてくれると助かる」と言っている。staying open later を extending business hours と言い換えている。よって、(C)が正解。 extend「~を延長する」 business hours「営業時間」",
          "choices": [
            {
              "label": "A",
              "jp": "配達サービスを行うこと",
              "why": "配達をしているのは Popescu さん本人の仕事の話。店に配達をしてほしいとは書いていない。"
            },
            {
              "label": "B",
              "jp": "修理の料金を下げること",
              "why": "【8】で料金は reasonable「手頃」だとほめている。"
            },
            {
              "label": "C",
              "jp": "営業時間を延ばすこと"
            },
            {
              "label": "D",
              "jp": "車輪の在庫を増やすこと",
              "why": "【4】で車輪を取り寄せるのに1週間かかったので選びたくなるが、【9】で不満は営業時間だけだと書いている。在庫についての提案はない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "【1】For the past six years, Open Door has supplied fresh coffee to cafés, offices, and restaurants across the Seattle area. — [1] — 【2】Demand has grown steadily, and our roasting room on Pike Street can no longer keep up.\n\n【3】We are therefore pleased to announce that our roasting operation will move to a larger building in Kent on March 3. 【4】The new site has two roasting machines instead of one, so we will be able to fill orders more quickly. — [2] — 【5】Our café on Pike Street will stay open as usual.\n\n【6】The move will affect deliveries for a short time. 【7】Orders placed between February 24 and March 2 will be roasted early and delivered on the normal schedule. — [3] — 【8】However, no deliveries will be made on March 3 or March 4 while the machines are set up.\n\n【9】Customers who would like to see the new site are welcome to join a tour on March 14. — [4] — 【10】Please reserve a place by e-mailing events@opendoorroasters.com.\n\nGloria Puri, Owner",
      "bodyJp": "【1】この6年間、Open Door はシアトル地域一帯のカフェ、オフィス、レストランに、新鮮なコーヒーをお届けしてきました。— [1] — 【2】需要は着実に伸び、Pike Street の焙煎室ではもう追いつかなくなりました。\n\n【3】そこで、焙煎の作業を3月3日に Kent のもっと大きな建物に移すことを、お知らせいたします。【4】新しい場所には焙煎機が1台ではなく2台あるので、ご注文により早くお応えできるようになります。— [2] — 【5】Pike Street のカフェは、これまでどおり営業します。\n\n【6】移転のため、少しのあいだ配達に影響が出ます。【7】2月24日から3月2日までにいただいたご注文は、早めに焙煎し、通常の日程でお届けします。— [3] — 【8】ただし、機械を据え付ける3月3日と3月4日は、配達を行いません。\n\n【9】新しい場所をご覧になりたいお客様は、3月14日の見学会にぜひご参加ください。— [4] — 【10】events@opendoorroasters.com にメールをお送りいただき、お席をご予約ください。\n\nGloria Puri、店主",
      "gloss": [
        {
          "w": "supply A to B",
          "m": "AをBに供給する"
        },
        {
          "w": "demand",
          "m": "需要"
        },
        {
          "w": "steadily",
          "m": "着実に"
        },
        {
          "w": "roasting",
          "m": "(コーヒー豆の)焙煎"
        },
        {
          "w": "keep up",
          "m": "(需要などに)ついていく"
        },
        {
          "w": "operation",
          "m": "作業、事業"
        },
        {
          "w": "fill an order",
          "m": "注文に応じる、注文の品をそろえて出す"
        },
        {
          "w": "set up ~",
          "m": "~を据え付ける、設置する"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "Open Door Coffee Roasters について何が示されているか。",
          "correct": "【2】に Demand has grown steadily「需要が着実に伸びた」とあり、今の焙煎室では追いつかないほど注文が増えている。注文が増えているということは、売り上げが伸びているということである。demand has grown を its sales have increased と言い換えている。よって、(A)が正解。 demand「需要」 increase「増える」",
          "choices": [
            {
              "label": "A",
              "jp": "売り上げが伸びている。"
            },
            {
              "label": "B",
              "jp": "2店目のカフェを開いた。",
              "why": "Kent に移るのは【3】の焙煎の作業で、カフェではない。カフェは【5】の Pike Street の1店だけが出てくる。"
            },
            {
              "label": "C",
              "jp": "10年間営業している。",
              "why": "【1】に For the past six years「この6年間」とある。"
            },
            {
              "label": "D",
              "jp": "Pike Street のカフェを閉める。",
              "why": "【5】に Our café on Pike Street will stay open as usual「これまでどおり営業する」とある。Pike Street から出ていくのは焙煎室のほうである。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "会社はなぜ焙煎の作業を移すのか。",
          "correct": "【2】で、需要が伸びて Pike Street の焙煎室では can no longer keep up「もう追いつかない」とし、【3】で therefore「そのため」移転すると言っている。さらに【4】で、新しい場所には焙煎機が2台あるので we will be able to fill orders more quickly「注文により早く応えられる」と説明している。fill orders more quickly を process orders faster に言い換えている。よって、(B)が正解。 process「~を処理する」",
          "choices": [
            {
              "label": "A",
              "jp": "カフェに近づくため",
              "why": "【5】でカフェは Pike Street に残り、焙煎は Kent に移る。カフェに近づくとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "注文をより早く処理するため"
            },
            {
              "label": "C",
              "jp": "客に見学会を開くため",
              "why": "【9】の見学会は、移転したあとに新しい場所を見せる催し。移転する理由ではない。"
            },
            {
              "label": "D",
              "jp": "配達の費用を下げるため",
              "why": "配達については【6】-【8】で一時的な影響が書かれているだけで、費用の話はない。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "配達はいつ通常の日程に戻ると考えられるか。",
          "correct": "【8】に no deliveries will be made on March 3 or March 4 while the machines are set up「機械を据え付ける3月3日と4日は配達しない」とある。配達が止まるのはこの2日間だけなので、次の日の3月5日から通常どおりに戻ると考えられる。よって、(D)が正解。 normal schedule「通常の日程」",
          "choices": [
            {
              "label": "A",
              "jp": "2月24日",
              "why": "【7】で、早めに焙煎して通常どおり届ける注文の期間の始まりの日。配達が止まるのはこの後の3月3日と4日である。"
            },
            {
              "label": "B",
              "jp": "3月2日",
              "why": "【7】の期間の最後の日。この日までの注文は早めに焙煎されて通常どおり届くので、配達はまだ止まっていない。"
            },
            {
              "label": "C",
              "jp": "3月3日",
              "why": "【3】の移転の日で、【8】で配達をしない日である。"
            },
            {
              "label": "D",
              "jp": "3月5日"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "[1]、[2]、[3]、[4] と記載された箇所のうち、次の文が入るのに最もふさわしいのはどれか。\n「見学の際には、当社の最新のブレンドを試飲していただくこともできます。」",
          "correct": "入れる文の During the visit「見学のあいだ」の visit は、何かを見に来ることを指している。【9】に Customers who would like to see the new site are welcome to join a tour on March 14「新しい場所を見たい客は3月14日の見学会に参加できる」とあり、その直後の [4] に入れると、visit が tour を受け、guests が見学に来る客を指してつながる。also「さらに」も、見学に加えて試飲もできるという流れに合う。よって、(D)が正解。 taste「~を試飲する、味見する」 blend「(コーヒー豆の)ブレンド」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1] の前の【1】は、6年間コーヒーを届けてきたという話。visit が指すものがない。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2] の前の【4】は、新しい場所の焙煎機の話。まだ見学会は出てきていないので、the visit が何のことか分からない。"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3] の前後の【7】【8】は、移転中の配達の話。見学とはつながらない。"
            },
            {
              "label": "D",
              "jp": "[4]"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\n| Room | 【1】Seated guests | Room rate | Open dates |\n| Rose Room | Up to 60 | $1,800 | June 6, June 20 |\n| 【2】Garden Terrace | Up to 120 | $3,200 | June 13 |\n| 【3】Grand Hall | Up to 250 | $5,500 | June 6, June 27 |\n\n【4】Room rates include tables, chairs, linens, and a sound system. 【5】All food is prepared by our own kitchen and is charged separately at $45 per guest. 【6】Couples who book a room before March 1 receive 10 percent off the room rate. 【7】The Garden Terrace is an outdoor space, and a tent can be added for $400 in case of rain.\n\n[DOCUMENT 2]\nTo: bookings@pearlgardenevents.com\nFrom: Nina Patil <npatil@mailbox.com>\n【8】Date: February 20\nSubject: Wedding reception in June\n\nHello,\n\n【9】My fiancé and I are planning our wedding reception for a Saturday in June, and a friend recommended your venue. 【10】We expect about 140 guests. 【11】We had hoped to hold the reception on June 13, which is also my parents' anniversary. 【12】Unfortunately, the space that is open on that date cannot accommodate all of our guests. 【13】We will therefore take the larger room on the last date that it is available.\n\n【14】Before I send a deposit, I have two questions. First, may we bring a cake from our own baker? 【15】Second, is there a room nearby where our band can keep its equipment during dinner?\n\nI look forward to hearing from you.\n\nNina Patil",
      "bodyJp": "[文書1]\n| 部屋 | 【1】着席の人数 | 部屋の料金 | 空いている日 |\n| Rose Room | 60人まで | 1,800ドル | 6月6日、6月20日 |\n| 【2】Garden Terrace | 120人まで | 3,200ドル | 6月13日 |\n| 【3】Grand Hall | 250人まで | 5,500ドル | 6月6日、6月27日 |\n\n【4】部屋の料金には、テーブル、椅子、テーブルクロス類、音響設備が含まれます。【5】お料理はすべて当館の厨房で用意し、お客様1人につき45ドルを別にいただきます。【6】3月1日より前にお部屋をご予約のカップルには、部屋の料金を10パーセント割り引きます。【7】Garden Terrace は屋外の会場で、雨に備えて400ドルでテントを追加できます。\n\n[文書2]\n宛先: bookings@pearlgardenevents.com\n差出人: Nina Patil <npatil@mailbox.com>\n【8】日付: 2月20日\n件名: 6月の結婚披露宴\n\nこんにちは。\n\n【9】婚約者と私は、6月の土曜日に結婚披露宴を予定していて、友人がそちらの会場を勧めてくれました。【10】招待客はおよそ140人の見込みです。【11】披露宴は、私の両親の結婚記念日でもある6月13日に開きたいと思っていました。【12】残念ながら、その日に空いている会場には、招待客全員は入りきりません。【13】そこで、大きいほうの部屋を、空いている最後の日に使わせていただきます。\n\n【14】手付金を送る前に、2つ質問があります。まず、私たちが頼むケーキ屋さんのケーキを持ち込んでもよいでしょうか。【15】次に、夕食のあいだ、私たちのバンドが機材を置いておける部屋が近くにありますか。\n\nお返事をお待ちしています。\n\nNina Patil",
      "gloss": [
        {
          "w": "seated guest",
          "m": "着席する招待客"
        },
        {
          "w": "room rate",
          "m": "部屋の料金"
        },
        {
          "w": "linens",
          "m": "テーブルクロスやナプキンなどの布類"
        },
        {
          "w": "charge separately",
          "m": "別に料金を取る"
        },
        {
          "w": "book",
          "m": "~を予約する"
        },
        {
          "w": "venue",
          "m": "会場"
        },
        {
          "w": "accommodate",
          "m": "(人数)を収容する",
          "star": "★「(要望に)応える」の意味もあるが、人数や部屋の話なら「入れる、収容する」"
        },
        {
          "w": "deposit",
          "m": "手付金"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "部屋の料金について何が示されているか。",
          "correct": "文書1の表の下の【4】に Room rates include tables, chairs, linens, and a sound system「部屋の料金には、テーブル、椅子、布類、音響設備が含まれる」とある。テーブルと椅子をまとめて furniture「家具」と言い換えている。よって、(D)が正解。 furniture「家具」 include「~を含む」",
          "choices": [
            {
              "label": "A",
              "jp": "平日は安くなる。",
              "why": "平日と週末で料金が違うとは、どこにも書かれていない。割引は【6】の3月1日より前の予約だけである。"
            },
            {
              "label": "B",
              "jp": "どの部屋も同じである。",
              "why": "表の Room rate の欄は、1,800ドル、3,200ドル、5,500ドルと部屋ごとに違う。"
            },
            {
              "label": "C",
              "jp": "招待客の料理が含まれる。",
              "why": "【5】に料理は charged separately「別に料金を取る」とあり、1人45ドルがかかる。"
            },
            {
              "label": "D",
              "jp": "家具の使用が含まれる。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "メールの第1段落・5行目の \"accommodate\" に最も意味が近いのは",
          "correct": "【12】の the space that is open on that date cannot accommodate all of our guests は、「その日に空いている会場は、招待客全員を入れることができない」という意味。【10】で招待客は約140人、その日に空いている文書1の【2】Garden Terrace は Up to 120「120人まで」なので、人数が入りきらない話である。「(人数を)入れる、収容する」の意味の hold が近い。The room can hold 120 people.「その部屋は120人入る」のように使う。よって、(C)が正解。 hold「(人数)を収容する」",
          "choices": [
            {
              "label": "A",
              "jp": "~を満足させる",
              "why": "accommodate には「(要望に)応える」の意味もあるので、satisfy を選びたくなる。しかしここは客を満足させられないという話ではなく、140人が部屋に入りきらないという話である。"
            },
            {
              "label": "B",
              "jp": "~を調整する",
              "why": "accommodate oneself to ~「~に順応する」から「合わせる」を連想すると引っかかる。adjust を入れると「招待客全員を調整できない」となり、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "~を収容する"
            },
            {
              "label": "D",
              "jp": "~を手伝う",
              "why": "assist は人の手助けをすること。部屋が人を手伝うことはできず、意味が通らない。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Patil さんの披露宴は何日に開かれると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のメールの【10】で招待客は約140人、【11】で希望は6月13日だったが、【12】でその日の会場には入りきらないとある。文書1の表で6月13日に空いているのは【2】の Garden Terrace で、Up to 120 なので140人は入らない。【13】で the larger room「大きいほうの部屋」を on the last date that it is available「空いている最後の日」に使うと言っている。Garden Terrace より大きいのは【3】の Grand Hall で、空いているのは June 6 と June 27。そのうち最後の日は6月27日である。よって、(D)が正解。 available「空いている、利用できる」",
          "choices": [
            {
              "label": "A",
              "jp": "6月6日",
              "why": "6月6日も【3】の Grand Hall が空いている日だが、【13】で選んだのは the last date「最後の日」である。"
            },
            {
              "label": "B",
              "jp": "6月13日",
              "why": "【11】で最初に希望していた日。【12】でこの日の会場には全員が入らないので、あきらめている。"
            },
            {
              "label": "C",
              "jp": "6月20日",
              "why": "6月20日に空いているのは Rose Room で、60人までしか入らない。"
            },
            {
              "label": "D",
              "jp": "6月27日"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Patil さんは部屋の料金にいくら払うと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。設問178で見たとおり、Patil さんが使うのは文書1の【3】Grand Hall で、料金は5,500ドル。文書1の【6】に Couples who book a room before March 1 receive 10 percent off「3月1日より前に予約するカップルは10パーセント引き」とある。メールの日付は【8】の February 20 で、【9】から Patil さんは婚約者と結婚披露宴を準備しているカップルである。5,500ドルの10パーセント引きで、4,950ドルになる。よって、(C)が正解。 percent off「~パーセント引き」",
          "choices": [
            {
              "label": "A",
              "jp": "2,880ドル",
              "why": "【2】の Garden Terrace の3,200ドルを10パーセント引きした額。Garden Terrace には140人が入らないので、使わない部屋である。"
            },
            {
              "label": "B",
              "jp": "3,200ドル",
              "why": "【2】の Garden Terrace の料金。最初に希望した6月13日の会場だが、人数が入らない。"
            },
            {
              "label": "C",
              "jp": "4,950ドル"
            },
            {
              "label": "D",
              "jp": "5,500ドル",
              "why": "Grand Hall の割引前の料金。【8】の2月20日の時点で、【6】の3月1日より前の割引の条件に当てはまる。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Patil さんは何について尋ねているか。",
          "correct": "文書2のメールの【14】で2つの質問があると言い、2つ目の【15】で is there a room nearby where our band can keep its equipment during dinner?「夕食のあいだ、バンドが機材を置いておける部屋が近くにあるか」と尋ねている。band を performers「演奏者」に言い換えている。よって、(B)が正解。 performer「演奏者」 equipment「機材」",
          "choices": [
            {
              "label": "A",
              "jp": "雨に備えてテントを追加すること",
              "why": "テントは文書1の【7】で、屋外の Garden Terrace に付けられるものとして出てくる。Patil さんは屋内の Grand Hall を選んでいて、テントについては尋ねていない。"
            },
            {
              "label": "B",
              "jp": "演奏者が機材を置いておく場所"
            },
            {
              "label": "C",
              "jp": "会場を通してバンドを雇うこと",
              "why": "【15】の our band「私たちのバンド」は、自分たちで手配したバンドである。会場に頼んで雇う話ではない。"
            },
            {
              "label": "D",
              "jp": "会場の厨房にケーキを注文すること",
              "why": "【14】で尋ねているのは、a cake from our own baker「自分たちで頼むケーキ屋のケーキ」を持ち込めるかどうか。会場の厨房に注文するのではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nCustomer: Thomas Pollard, Pollard Family Farm\nPhone: 515-555-0193\nEquipment: Compact tractor, Model CT-40\n【1】Rental period: May 4 to May 15\n【2】Daily rate: $210\n【3】Weekly rate: $1,050\n【4】Delivery and pickup: $150 (available within 25 miles of the store only)\n【5】Deposit: $500 (returned after the equipment is inspected)\n【6】Amount paid on May 4: $2,750 (rental $2,100, delivery $150, deposit $500)\n\n【7】Terms: The weekly rate applies to each full seven-day period, and any remaining days are charged at the daily rate. 【8】Equipment returned early is charged only for the days used. 【9】Fuel is not included. A $60 fee is charged if equipment is not returned with a full tank.\n\n[DOCUMENT 2]\nFrom: Carla Perez <cperez@prairietractor.com>\nTo: Ben Otieno <botieno@prairietractor.com>\nDate: May 13\nSubject: FW: Returning the tractor\n\nBen,\n\n【10】Please see Mr. Pollard's message below. 【11】Our driver picked up the tractor this morning. 【12】I checked it myself, and it is in good condition with a full tank. 【13】Could you process his refund before you leave today? 【14】He also asked about a mower, but I will call him about that myself.\n\n【15】Carla Perez, Rental Manager\n\n----- Forwarded message -----\nFrom: Thomas Pollard\nTo: Carla Perez\nDate: May 12\nSubject: Returning the tractor\n\nDear Ms. Perez,\n\n【16】We finished planting earlier than expected, so we no longer need the tractor. 【17】Could your driver pick it up tomorrow morning? 【18】That would be two days before the end of the rental period. 【19】I understand that I will be charged only for the days I used it. 【20】Also, your driver mentioned that you sell a mower attachment for this model. I would like to know the price.\n\nThomas Pollard",
      "bodyJp": "[文書1]\nお客様: Thomas Pollard、Pollard Family Farm\n電話: 515-555-0193\n機器: 小型トラクター、型式 CT-40\n【1】レンタル期間: 5月4日から5月15日\n【2】1日料金: 210ドル\n【3】1週間料金: 1,050ドル\n【4】配達と引き取り: 150ドル(店から25マイル以内のみ利用可)\n【5】保証金: 500ドル(機器の点検後に返金)\n【6】5月4日のお支払い額: 2,750ドル(レンタル料2,100ドル、配達150ドル、保証金500ドル)\n\n【7】条件: 1週間料金は丸7日の期間ごとに適用し、残りの日数は1日料金で請求します。【8】早く返却された機器は、使った日数分だけを請求します。【9】燃料は含まれていません。燃料を満タンにして返却されなかった場合は、60ドルの手数料をいただきます。\n\n[文書2]\n差出人: Carla Perez <cperez@prairietractor.com>\n宛先: Ben Otieno <botieno@prairietractor.com>\n日付: 5月13日\n件名: 転送: トラクターの返却\n\nBen さん\n\n【10】下の Pollard さんのメッセージを見てください。【11】今朝、うちの運転手がトラクターを引き取ってきました。【12】私が自分で確認しましたが、状態はよく、燃料も満タンです。【13】今日帰る前に、Pollard さんへの返金を処理してもらえますか。【14】Pollard さんは草刈り機のことも尋ねていますが、それについては私から電話します。\n\n【15】Carla Perez、レンタル部長\n\n----- 転送されたメッセージ -----\n差出人: Thomas Pollard\n宛先: Carla Perez\n日付: 5月12日\n件名: トラクターの返却\n\nPerez 様\n\n【16】植え付けが思ったより早く終わったので、もうトラクターは要らなくなりました。【17】明日の朝、そちらの運転手さんに引き取りに来ていただけますか。【18】レンタル期間が終わる2日前になります。【19】使った日数分だけ請求されると理解しています。【20】それから、運転手さんから、この型に付ける草刈り用の部品を販売していると聞きました。値段を教えてください。\n\nThomas Pollard",
      "gloss": [
        {
          "w": "compact tractor",
          "m": "小型トラクター"
        },
        {
          "w": "daily rate / weekly rate",
          "m": "1日料金 / 1週間料金"
        },
        {
          "w": "pickup",
          "m": "引き取り"
        },
        {
          "w": "inspect",
          "m": "~を点検する"
        },
        {
          "w": "apply to ~",
          "m": "~に適用される"
        },
        {
          "w": "remaining",
          "m": "残りの"
        },
        {
          "w": "process a refund",
          "m": "返金の処理をする"
        },
        {
          "w": "mower attachment",
          "m": "(トラクターに付ける)草刈り用の部品"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "用紙には何が示されているか。",
          "correct": "文書1の用紙の条件の【9】に Fuel is not included「燃料は含まれていない」とある。レンタル料に燃料は入っておらず、満タンで返さなければ60ドルの手数料がかかる。燃料は料金とは別に客が負担するということ。not included を paid for separately と言い換えている。よって、(A)が正解。 separately「別に」 fuel「燃料」",
          "choices": [
            {
              "label": "A",
              "jp": "燃料は別に支払う。"
            },
            {
              "label": "B",
              "jp": "近くの農場は配達が無料である。",
              "why": "【4】で、配達と引き取りは店から25マイル以内でしか頼めず、料金は150ドルかかる。近くても無料ではない。"
            },
            {
              "label": "C",
              "jp": "保証金は返されない。",
              "why": "【5】に returned after the equipment is inspected「機器の点検後に返す」とある。"
            },
            {
              "label": "D",
              "jp": "トラクターは1週間借りられた。",
              "why": "【1】のレンタル期間は5月4日から15日までの12日間。【6】のレンタル料2,100ドルも、1週間料金1,050ドルと1日料金210ドルの5日分を足した額である。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "Pollard さんはなぜ Perez さんに連絡したのか。",
          "correct": "文書2の転送されたメッセージが Pollard さんから Perez さんへのもの。【16】で植え付けが早く終わってトラクターが要らなくなったと書き、【17】で明日の朝に引き取りに来てほしいと頼み、【18】でそれはレンタル期間が終わる2日前だと言っている。予定より早く返したいという連絡である。よって、(B)が正解。 arrange「~を手配する」 early return「早期の返却」",
          "choices": [
            {
              "label": "A",
              "jp": "トラクターの損傷を報告するため",
              "why": "【12】で Perez さんが確認したところ、トラクターは in good condition「状態がよい」。損傷の話は出てこない。"
            },
            {
              "label": "B",
              "jp": "早めの返却を手配するため"
            },
            {
              "label": "C",
              "jp": "レンタル期間を延ばすため",
              "why": "【18】で、期間が終わる2日前に返すと言っている。延ばすのではなく、短くしている。"
            },
            {
              "label": "D",
              "jp": "草刈り用の部品を注文するため",
              "why": "【20】で草刈り用の部品について尋ねているが、I would like to know the price「値段を知りたい」と言っているだけで、注文はしていない。また、連絡の主な目的は【16】-【18】の返却である。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Otieno さんは誰だと考えられるか。",
          "correct": "文書2のメールは Perez さんから Otieno さんに宛てたもの。【13】で Could you process his refund before you leave today?「今日帰る前に、彼の返金を処理してもらえますか」と頼まれている。返金の処理を任されるのは、お金の出し入れを扱う経理の担当者だと考えられる。よって、(D)が正解。 accounts clerk「経理の係」 process「~を処理する」",
          "choices": [
            {
              "label": "A",
              "jp": "レンタル部長",
              "why": "【15】の署名から、Rental Manager はメールを書いた Perez さんのほうである。"
            },
            {
              "label": "B",
              "jp": "農場の作業員",
              "why": "Otieno さんのメールアドレスは prairietractor.com で、トラクターを貸す会社の人。農場は Pollard さんの側である。"
            },
            {
              "label": "C",
              "jp": "配達の運転手",
              "why": "【11】でトラクターを引き取ったのは Our driver「うちの運転手」で、Otieno さんとは別の人として書かれている。Otieno さんに頼まれているのは返金の処理である。"
            },
            {
              "label": "D",
              "jp": "経理の係"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "Pollard さんはいくら受け取ると考えられるか。",
          "correct": "2つの文書を組み合わせる計算問題。文書1の【1】でレンタル期間は5月4日から15日、【6】で払ったレンタル料は2,100ドル。文書2の【11】で、トラクターは5月13日の朝に引き取られた。【18】にあるとおり期間が終わる2日前で、使わなかったのは5月14日と15日の2日。【8】で早く返した場合は使った日数分だけを請求するので、使ったのは5月4日から13日の10日間。【7】により、7日分は1週間料金で1,050ドル、残りの3日は1日210ドルで630ドル、合計1,680ドルになる。払った2,100ドルとの差の420ドルが戻る。さらに、【12】でトラクターは状態がよく満タンだったので、【9】の60ドルの手数料はかからず、【5】の保証金500ドルも返る。420ドルと500ドルで920ドルである。よって、(D)が正解。 refund「返金」 deposit「保証金」",
          "choices": [
            {
              "label": "A",
              "jp": "420ドル",
              "why": "使わなかった2日分のレンタル料だけの額。【5】の保証金500ドルも、点検で問題がなかったので返ってくることを忘れている。"
            },
            {
              "label": "B",
              "jp": "500ドル",
              "why": "保証金だけの額。【8】により、早く返した2日分のレンタル料も戻ってくる。"
            },
            {
              "label": "C",
              "jp": "860ドル",
              "why": "920ドルから【9】の60ドルの手数料を引いた額。【12】で燃料は満タンだったので、手数料はかからない。"
            },
            {
              "label": "D",
              "jp": "920ドル"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "Pollard Family Farm について何が示唆されているか。",
          "correct": "2つの文書を組み合わせる問題。文書1の【4】に Delivery and pickup ... (available within 25 miles of the store only)「配達と引き取りは店から25マイル以内のみ」とある。【6】で Pollard さんは配達料150ドルを払い、文書2の【11】で店の運転手がトラクターを引き取りに来ている。配達と引き取りを使えたのだから、農場は店から25マイル以内にあると考えられる。よって、(A)が正解。 within「~以内に」",
          "choices": [
            {
              "label": "A",
              "jp": "店から25マイル以内にある。"
            },
            {
              "label": "B",
              "jp": "草刈り用の部品を買った。",
              "why": "【20】で値段を尋ねているだけで、【14】でも Perez さんがこれから電話すると書いている。まだ買っていない。"
            },
            {
              "label": "C",
              "jp": "主に野菜を育てている。",
              "why": "【16】に planting「植え付け」とあるが、何を植えたかは書かれていない。"
            },
            {
              "label": "D",
              "jp": "去年もトラクターを借りた。",
              "why": "以前に借りたことがあるかどうかは、どちらの文書にも書かれていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nhttps://www.oakstreetworkspace.com/plans\nHome | Plans | Locations | Contact Us\n\n| Plan | Monthly fee | What is included |\n| 【1】Flex | $150 | Any open desk, 8 days per month |\n| 【2】Resident | $320 | Any open desk, every day |\n| 【3】Fixed Desk | $450 | Your own desk and a locker, every day |\n| 【4】Private Office | $1,200 | A lockable office for up to four people |\n\n【5】All plans include Wi-Fi, coffee, and up to 100 printed pages per month. 【6】Meeting rooms can be reserved for $25 per hour. 【7】Fixed Desk and Private Office members receive five free meeting room hours each month. 【8】Members who pay for twelve months in advance receive one month free. 【9】A mail service is available to all members for an additional $20 per month.\n\n[DOCUMENT 2]\nName: Yuki Oyama\nBusiness: Oyama Translation Services\nStart date: April 1\n【10】Plan: Fixed Desk\n【11】Payment: [X] Monthly [ ] Twelve months in advance\n【12】Mail service: [X] Yes [ ] No\nSignature: Yuki Oyama\n\n[DOCUMENT 3]\nTo: Jason Palmer <members@oakstreetworkspace.com>\nFrom: Yuki Oyama <yuki@oyamatranslation.com>\nDate: April 24\nSubject: My April bill\n\nDear Mr. Palmer,\n\n【13】I have really enjoyed my first month at Oak Street Workspace. 【14】My desk is in a quiet corner, and the other members have been very welcoming.\n\n【15】However, I believe there is an error on my April statement. 【16】I used a meeting room three times this month to meet clients, for a total of seven hours. 【17】I was charged $175 for those meetings. I understood that some hours were included in my plan. Could you please investigate?\n\n【18】Also, my business is growing. 【19】A second translator will join me in June, and we will need a space where we can talk on the phone without disturbing others. 【20】Could you let me know whether one will be available then?\n\nBest regards,\n\nYuki Oyama",
      "bodyJp": "[文書1]\nhttps://www.oakstreetworkspace.com/plans\nホーム | プラン | 拠点 | お問い合わせ\n\n| プラン | 月額料金 | 含まれるもの |\n| 【1】Flex | 150ドル | 空いている席どれでも、月8日 |\n| 【2】Resident | 320ドル | 空いている席どれでも、毎日 |\n| 【3】Fixed Desk | 450ドル | 専用の机とロッカー、毎日 |\n| 【4】Private Office | 1,200ドル | 4人まで使える、鍵のかかる個室 |\n\n【5】どのプランにも、Wi-Fi、コーヒー、月100ページまでの印刷が含まれます。【6】会議室は1時間25ドルで予約できます。【7】Fixed Desk と Private Office の会員は、毎月5時間、会議室を無料で使えます。【8】12か月分を前払いした会員は、1か月分が無料になります。【9】郵便物の受け取りサービスは、月20ドルを追加すればどの会員も利用できます。\n\n[文書2]\nお名前: Yuki Oyama\n事業名: Oyama Translation Services\n開始日: 4月1日\n【10】プラン: Fixed Desk\n【11】お支払い: [X] 毎月 [ ] 12か月分前払い\n【12】郵便物サービス: [X] 利用する [ ] 利用しない\n署名: Yuki Oyama\n\n[文書3]\n宛先: Jason Palmer <members@oakstreetworkspace.com>\n差出人: Yuki Oyama <yuki@oyamatranslation.com>\n日付: 4月24日\n件名: 4月の請求書\n\nPalmer 様\n\n【13】Oak Street Workspace での最初の1か月を、とても楽しく過ごしました。【14】私の机は静かな隅にあり、ほかの会員の方々もとても温かく迎えてくださいました。\n\n【15】ただ、4月の明細書に誤りがあるように思います。【16】今月は顧客と会うために会議室を3回、合計7時間使いました。【17】その分として175ドルを請求されています。私のプランには何時間分か含まれていると理解していました。調べていただけますか。\n\n【18】それから、私の事業は大きくなってきています。【19】6月に2人目の翻訳者が加わる予定で、ほかの人の邪魔をせずに電話で話せる場所が必要になります。【20】その頃に空きがあるかどうか、教えていただけますか。\n\nよろしくお願いいたします。\n\nYuki Oyama",
      "gloss": [
        {
          "w": "monthly fee",
          "m": "月額料金"
        },
        {
          "w": "open desk",
          "m": "決まった人のいない空いている席"
        },
        {
          "w": "lockable",
          "m": "鍵のかかる"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "statement",
          "m": "(請求の)明細書"
        },
        {
          "w": "investigate",
          "m": "~を調べる"
        },
        {
          "w": "welcoming",
          "m": "温かく迎えてくれる、親しみやすい"
        },
        {
          "w": "disturb",
          "m": "~の邪魔をする"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "すべての会員プランについて何が示されているか。",
          "correct": "文書1の表の下の【5】に All plans include Wi-Fi, coffee, and up to 100 printed pages per month「どのプランにも Wi-Fi、コーヒー、月100ページまでの印刷が含まれる」とある。どのプランの会員も、書類を印刷できるということ。printed pages を allow members to print documents と言い換えている。よって、(C)が正解。 allow ~ to do「~が…するのを許す」",
          "choices": [
            {
              "label": "A",
              "jp": "ロッカーが含まれる。",
              "why": "表で locker が含まれるのは【3】の Fixed Desk だけである。"
            },
            {
              "label": "B",
              "jp": "会議室の無料の時間が含まれる。",
              "why": "【7】で無料の時間があるのは Fixed Desk と Private Office の会員だけ。すべてのプランではない。"
            },
            {
              "label": "C",
              "jp": "会員が書類を印刷できる。"
            },
            {
              "label": "D",
              "jp": "1年分の前払いが必要である。",
              "why": "【8】の12か月分の前払いは、すると1か月無料になるという選択肢である。文書2の【11】で Oyama さんも毎月払いを選んでいる。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Oyama さんは、会議室の分を除いて毎月いくら払っているか。",
          "correct": "2つの文書を組み合わせる計算問題。文書2の申込書の【10】で、プランは Fixed Desk。文書1の表の【3】で Fixed Desk は月450ドル。さらに申込書の【12】で Mail service に Yes と答えていて、文書1の【9】で郵便物サービスは月20ドルの追加。【11】で支払いは Monthly「毎月」なので、【8】の1か月無料の割引は関係ない。450ドルと20ドルで、470ドルになる。よって、(C)が正解。 not including ~「~を含めずに」",
          "choices": [
            {
              "label": "A",
              "jp": "340ドル",
              "why": "【2】の Resident の320ドルに、郵便物サービスの20ドルを足した額。Oyama さんのプランは Fixed Desk である。"
            },
            {
              "label": "B",
              "jp": "450ドル",
              "why": "Fixed Desk の料金だけの額。【12】で郵便物サービスも申し込んでいるので、20ドルが加わる。"
            },
            {
              "label": "C",
              "jp": "470ドル"
            },
            {
              "label": "D",
              "jp": "1,220ドル",
              "why": "【4】の Private Office の1,200ドルに20ドルを足した額。Private Office は Oyama さんが今のプランではない。"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "4月に Oyama さんが会議室の分として請求されるべきだった額はいくらか。",
          "correct": "3つの文書を組み合わせる計算問題。文書3のメールの【16】で、会議室は合計7時間使っている。文書2の【10】で Oyama さんは Fixed Desk の会員なので、文書1の【7】により毎月5時間は無料。お金がかかるのは残りの2時間で、【6】により1時間25ドルなので50ドルになる。【17】で実際に請求された175ドルは、7時間全部に25ドルをかけた額で、無料の5時間が引かれていない。よって、(B)が正解。 charge「~を請求する」",
          "choices": [
            {
              "label": "A",
              "jp": "0ドル",
              "why": "会議室の時間がプランに含まれるからといって、全部が無料になるのではない。【7】の無料は5時間までで、7時間使っている。"
            },
            {
              "label": "B",
              "jp": "50ドル"
            },
            {
              "label": "C",
              "jp": "125ドル",
              "why": "無料になる5時間分の金額(5×25ドル)。これは請求額から差し引かれる分で、払うべき額ではない。"
            },
            {
              "label": "D",
              "jp": "175ドル",
              "why": "【17】で実際に請求された額で、7時間全部に料金がかかっている。Oyama さんはこれが誤りだと言っている。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Oyama さんは6月に向けて、どのプランについて尋ねると考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書3のメールの【19】で、6月に2人目の翻訳者が加わり、a space where we can talk on the phone without disturbing others「ほかの人の邪魔をせずに電話で話せる場所」が必要になると書いている。文書1の表で、2人で使えてほかの会員と仕切られているのは、【4】の Private Office「4人まで使える、鍵のかかる個室」だけである。よって、(D)が正解。 private「個人専用の」",
          "choices": [
            {
              "label": "A",
              "jp": "Flex",
              "why": "【1】の Flex は空いている席を月8日使えるだけ。ほかの会員のそばの席なので、電話で話すと邪魔になる。"
            },
            {
              "label": "B",
              "jp": "Resident",
              "why": "【2】の Resident も空いている席を使うプラン。周りに人がいるので、邪魔をせずに電話をする場所にはならない。"
            },
            {
              "label": "C",
              "jp": "Fixed Desk",
              "why": "【10】で今使っているプラン。【14】で机は静かな隅にあるが、個室ではない。邪魔をせずに電話できる場所が必要だから尋ねている。"
            },
            {
              "label": "D",
              "jp": "Private Office"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "Oyama さんは Oak Street Workspace について何と言っているか。",
          "correct": "文書3のメールの【14】に the other members have been very welcoming「ほかの会員はとても温かく迎えてくれた」とある。welcoming を friendly に言い換えている。よって、(D)が正解。 welcoming「温かく迎える」 friendly「親しみやすい」",
          "choices": [
            {
              "label": "A",
              "jp": "プリンターがよくふさがっている。",
              "why": "印刷は文書1の【5】に月100ページまで含まれると書かれているだけ。Oyama さんはプリンターについて何も言っていない。"
            },
            {
              "label": "B",
              "jp": "会議室が狭すぎる。",
              "why": "【16】【17】で会議室について書いているのは使った時間と請求額のことで、広さの不満はない。"
            },
            {
              "label": "C",
              "jp": "机が騒がしい場所にある。",
              "why": "【14】に My desk is in a quiet corner「私の机は静かな隅にある」とある。逆である。"
            },
            {
              "label": "D",
              "jp": "会員が親しみやすい。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\n【1】SAN JOSE (January 9)—Peninsula Rail will add three early-morning trains between San Jose and San Francisco beginning on February 2. 【2】The change responds to requests from commuters who start work before 7:00 A.M.\n\n【3】The first new train will leave San Jose at 5:10 A.M. and stop at every station, arriving in San Francisco at 6:25. 【4】The 5:40 train will be the line's first express. 【5】It will stop only at Palo Alto and arrive at 6:35. 【6】A third train will leave at 6:10, make all stops, and arrive at 7:25.\n\n【7】\"Riders have told us the trip takes too long,\" said operations director Victor Powell. \"The express will save them twenty minutes.\"\n\n【8】To help pay for the additional service, the price of a monthly pass will increase from $180 to $198 on March 1. 【9】Passes purchased before that date will be sold at the current price. 【10】Annual pass holders will not be affected.\n\n[DOCUMENT 2]\nTo: Rachel Parsons\nFrom: Ahmed Pascal\nDate: February 24\nSubject: Opening time\n\nHi Rachel,\n\n【11】As you know, I live in San Jose, and the earliest train used to get me to the city at 7:30. 【12】Because of that, we have never been able to open the store before 8:00. 【13】With the new express, I could arrive at 6:35 and open at 7:00 instead. 【14】Several customers have asked whether we could open earlier on weekdays. 【15】Also, the morning deliveries usually arrive at 7:15, and I would be glad to receive them personally.\n\n【16】I'm going to buy my March pass this week, before the price goes up. 【17】Please let me know if you agree to the new hours.\n\nAhmed\n\n[DOCUMENT 3]\nReviewed by: Hannah Proctor\nPosted: March 20\nRating: 3 out of 5\n\n【18】My shift at a hospital in San Francisco begins at 6:30 A.M., so the new early trains were wonderful news for me. 【19】However, I board at Mountain View, and the express does not stop there. 【20】That leaves me with only one train that gets me to work on time. 【21】It has been punctual every day so far, and the cars are clean and comfortable. 【22】Still, the express would save me considerable time. 【23】Peninsula Rail should add a Mountain View stop to it. 【24】Many passengers at my station would use it.",
      "bodyJp": "[文書1]\n【1】サンノゼ(1月9日)-- Peninsula Rail は2月2日から、サンノゼとサンフランシスコのあいだに早朝の列車を3本増やす。【2】午前7時前に仕事を始める通勤客からの要望に応えたものだ。\n\n【3】新しい列車の1本目は午前5時10分にサンノゼを出て各駅に止まり、サンフランシスコに6時25分に着く。【4】5時40分の列車は、この路線で初めての急行になる。【5】止まるのは Palo Alto だけで、6時35分に着く。【6】3本目は6時10分に出て各駅に止まり、7時25分に着く。\n\n【7】「乗客の皆さんから、時間がかかりすぎると言われてきました」と、運行部長の Victor Powell 氏は話した。「急行で20分短くなります」\n\n【8】増便の費用にあてるため、1か月定期券の値段は3月1日に180ドルから198ドルに上がる。【9】その日より前に買った定期券は、今の値段で販売される。【10】1年定期券を持っている人には影響がない。\n\n[文書2]\n宛先: Rachel Parsons\n差出人: Ahmed Pascal\n日付: 2月24日\n件名: 開店時刻\n\nRachel さん\n\n【11】ご存じのとおり私はサンノゼに住んでいて、これまでは一番早い列車でも街に着くのが7時30分でした。【12】そのため、店を8時より前に開けることがずっとできませんでした。【13】新しい急行を使えば、6時35分に着いて、代わりに7時に開けられます。【14】平日はもっと早く開けられないかと、何人ものお客様から聞かれています。【15】それに、朝の配達はたいてい7時15分に届くので、私が直接受け取れるとうれしいです。\n\n【16】値上がりする前に、今週中に3月の定期券を買うつもりです。【17】新しい営業時間でよいかどうか、お知らせください。\n\nAhmed\n\n[文書3]\n投稿者: Hannah Proctor\n投稿日: 3月20日\n評価: 5点中3点\n\n【18】私はサンフランシスコの病院での勤務が午前6時30分に始まるので、新しい早朝の列車はすばらしい知らせでした。【19】でも、私は Mountain View から乗るのに、急行はそこに止まりません。【20】そのため、勤務に間に合う列車は1本しかありません。【21】その列車はこれまで毎日時間どおりで、車両も清潔で快適です。【22】それでも、急行ならかなり時間が短くなるはずです。【23】Peninsula Rail は急行を Mountain View に止めるべきです。【24】私の駅の乗客の多くが使うでしょう。",
      "gloss": [
        {
          "w": "commuter",
          "m": "通勤客"
        },
        {
          "w": "express",
          "m": "急行"
        },
        {
          "w": "make all stops",
          "m": "各駅に止まる"
        },
        {
          "w": "operations director",
          "m": "運行部長"
        },
        {
          "w": "monthly pass",
          "m": "1か月定期券"
        },
        {
          "w": "annual pass holder",
          "m": "1年定期券を持っている人"
        },
        {
          "w": "board",
          "m": "(列車に)乗る"
        },
        {
          "w": "punctual",
          "m": "時間どおりの"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "記事は主に何についてのものか。",
          "correct": "文書1の記事は、最初の文の【1】で Peninsula Rail が2月2日から早朝の列車を3本増やすと伝え、【3】-【6】で3本の時刻と急行の停車駅、【8】-【10】で定期券の値上げを説明している。どれも鉄道の運行に関する変更である。will add three early-morning trains を Changes to a train service とまとめている。よって、(B)が正解。 train service「列車の運行」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい駅の開業",
              "why": "増えるのは列車の本数で、駅ではない。【5】の Palo Alto も急行が止まる駅として出てくるだけである。"
            },
            {
              "label": "B",
              "jp": "列車の運行の変更"
            },
            {
              "label": "C",
              "jp": "新しい部長の採用",
              "why": "【7】の Victor Powell は、運行部長として発言を引用されているだけ。採用されたという話ではない。"
            },
            {
              "label": "D",
              "jp": "建設工事の遅れ",
              "why": "工事についての記述はどこにもない。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Pascal さんは次の1か月定期券にいくら払うと考えられるか。",
          "correct": "2つの文書を組み合わせる問題。文書2のメールの日付は February 24 で、【16】に I'm going to buy my March pass this week, before the price goes up「値上がりする前に、今週中に3月の定期券を買う」とある。文書1の記事の【8】で定期券は3月1日に180ドルから198ドルに上がるが、【9】に Passes purchased before that date will be sold at the current price「その日より前に買った定期券は今の値段で売る」とある。2月中に買うので、今の値段の180ドルである。よって、(B)が正解。 current「今の」",
          "choices": [
            {
              "label": "A",
              "jp": "18ドル",
              "why": "180ドルから198ドルへの値上がり分の額。定期券の値段ではない。"
            },
            {
              "label": "B",
              "jp": "180ドル"
            },
            {
              "label": "C",
              "jp": "198ドル",
              "why": "3月1日以降に買った場合の値段。Pascal さんは【16】で値上がり前に買うと言っていて、【9】によりその場合は今の値段になる。"
            },
            {
              "label": "D",
              "jp": "360ドル",
              "why": "180ドルの2か月分の額。Pascal さんが買うのは【16】の3月の定期券1枚である。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "Pascal さんは誰だと考えられるか。",
          "correct": "文書2のメールの【12】に we have never been able to open the store before 8:00「店を8時より前に開けることがずっとできなかった」とあり、【13】で急行を使えば7時に開けられると言っている。【15】では朝の配達を自分が直接受け取れると書き、【17】で新しい営業時間でよいか Rachel さんに確認している。店を開ける係として働き、店の時間について相談している店の従業員である。よって、(C)が正解。 employee「従業員」",
          "choices": [
            {
              "label": "A",
              "jp": "配達の運転手",
              "why": "【15】で配達は7時15分に届くと書き、それを自分が receive「受け取る」と言っている。Pascal さんは配達を受け取る側である。"
            },
            {
              "label": "B",
              "jp": "鉄道の管理者",
              "why": "Pascal さんは【16】で定期券を買うと言っている鉄道の利用者。鉄道会社の側の人として出てくるのは文書1の Victor Powell である。"
            },
            {
              "label": "C",
              "jp": "店の従業員"
            },
            {
              "label": "D",
              "jp": "店の常連客",
              "why": "【14】の Several customers は、早く開けてほしいと頼んできた客たち。Pascal さんはその頼みを受けて、店を開ける側である。customers という語を自分のことと読むと引っかかる。"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Proctor さんが乗る列車は、何時にサンノゼを出るか。",
          "correct": "2つの文書を組み合わせる問題。文書3の【18】で、Proctor さんの勤務はサンフランシスコで午前6時30分に始まる。【19】で、乗るのは Mountain View からで、急行は止まらないとある。【20】で、勤務に間に合う列車は1本しかないと言っている。文書1の記事で、各駅に止まる列車は【3】の5時10分発(6時25分着)と【6】の6時10分発(7時25分着)の2本。6時30分に間に合うのは、6時25分に着く5時10分発のほうだけである。よって、(A)が正解。 leave「~を出発する」",
          "choices": [
            {
              "label": "A",
              "jp": "午前5時10分"
            },
            {
              "label": "B",
              "jp": "午前5時40分",
              "why": "【4】【5】の急行の発車時刻。急行は Palo Alto にしか止まらず、【19】のとおり Proctor さんの乗る Mountain View には止まらない。"
            },
            {
              "label": "C",
              "jp": "午前6時10分",
              "why": "【6】で Mountain View にも止まるが、サンフランシスコ着は7時25分で、6時30分の勤務に間に合わない。"
            },
            {
              "label": "D",
              "jp": "午前6時35分",
              "why": "6:35 は【5】の急行がサンフランシスコに着く時刻で、サンノゼを出る時刻ではない。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Proctor さんは何を提案しているか。",
          "correct": "文書3の【23】に Peninsula Rail should add a Mountain View stop to it「Peninsula Rail は急行に Mountain View の停車を加えるべきだ」とある。it は【22】の the express「急行」を指す。add a Mountain View stop を Adding a stop to a train と言い換えている。よって、(B)が正解。 stop「停車駅」",
          "choices": [
            {
              "label": "A",
              "jp": "車両をもっと頻繁に掃除すること",
              "why": "【21】で the cars are clean and comfortable「車両は清潔で快適」とほめている。"
            },
            {
              "label": "B",
              "jp": "列車に停車駅を加えること"
            },
            {
              "label": "C",
              "jp": "駅を移すこと",
              "why": "求めているのは急行を自分の駅に止めることで、駅を動かすことではない。"
            },
            {
              "label": "D",
              "jp": "急行の本数を増やすこと",
              "why": "【22】で急行なら時間が短くなると言っているが、問題は本数ではなく、急行が Mountain View に止まらないことである。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\n【1】Holiday catering orders will be accepted at all four of our restaurants from November 1 to December 23. Please share the following information with customers who ask.\n\n| Package | Price per guest | Includes |\n| 【2】Classic | $28 | Two main dishes, salad, bread |\n| 【3】Select | $36 | Three main dishes, salad, bread, dessert |\n| 【4】Premium | $44 | Four main dishes, soup, salad, bread, dessert |\n\n【5】All orders must be placed at least ten days before the event. 【6】Vegetarian dishes may be substituted at no extra cost. 【7】This year, delivery is free for orders of 50 guests or more, and other orders are delivered for $85. 【8】Orders over $2,000 also receive a 5 percent discount.\n\nDiane O'Neill, Catering Director\n\n[DOCUMENT 2]\nTo: Michael Pham <mpham@olivebranchgroup.com>\nFrom: Lucas Peck <lpeck@mailbox.com>\n【9】Date: December 5\nSubject: Year-end dinner\n\nDear Mr. Pham,\n\n【10】I am organizing a year-end dinner for the staff of our accounting firm on December 18, and I would like to order catering from your restaurant. 【11】We will have 60 guests. 【12】Last year we chose the package with two main dishes, but several people said they wanted something sweet at the end of the meal. 【13】This year, we would like the least expensive package that includes dessert.\n\n【14】Twelve of our guests do not eat meat. Could their main dishes be replaced with vegetarian ones? 【15】Please send the invoice to me at this address.\n\nThank you,\n\nLucas Peck\n\n[DOCUMENT 3]\n【16】Date: December 6\nCustomer: Lucas Peck\n【17】Event date: December 18\n\n| Item | Amount |\n| 【18】Catering, 60 guests | $2,160.00 |\n| 【19】Vegetarian dishes, 12 guests | $0.00 |\n| 【20】Discount (5%) | -$108.00 |\n| 【21】Delivery | $85.00 |\n| 【22】Total | $2,137.00 |\n\n【23】Payment is due on the event date.",
      "bodyJp": "[文書1]\n【1】年末年始のケータリングの注文は、11月1日から12月23日まで、当社の4店舗すべてで受け付けます。お尋ねのあったお客様には、以下の内容をお伝えください。\n\n| パッケージ | 1人あたりの料金 | 内容 |\n| 【2】Classic | 28ドル | メイン料理2品、サラダ、パン |\n| 【3】Select | 36ドル | メイン料理3品、サラダ、パン、デザート |\n| 【4】Premium | 44ドル | メイン料理4品、スープ、サラダ、パン、デザート |\n\n【5】ご注文はすべて、催しの少なくとも10日前までにいただく必要があります。【6】菜食の料理には、追加料金なしで替えられます。【7】今年は、50人以上のご注文は配達無料、それ以外のご注文は85ドルで配達します。【8】2,000ドルを超えるご注文は、さらに5パーセント割引になります。\n\nDiane O'Neill、ケータリング部長\n\n[文書2]\n宛先: Michael Pham <mpham@olivebranchgroup.com>\n差出人: Lucas Peck <lpeck@mailbox.com>\n【9】日付: 12月5日\n件名: 年末の夕食会\n\nPham 様\n\n【10】12月18日に当会計事務所の職員の年末の夕食会を計画しておりまして、そちらのレストランにケータリングを注文したいと思います。【11】人数は60人です。【12】昨年はメイン料理が2品のパッケージを選んだのですが、何人かから、食事の最後に甘いものが欲しかったと言われました。【13】今年は、デザートが付くパッケージのうち一番安いものにしたいと思います。\n\n【14】招待客のうち12人は肉を食べません。その人たちのメイン料理を、菜食の料理に替えていただけますか。【15】請求書は、このアドレスの私宛てにお送りください。\n\nよろしくお願いいたします。\n\nLucas Peck\n\n[文書3]\n【16】日付: 12月6日\nお客様: Lucas Peck\n【17】催しの日: 12月18日\n\n| 品目 | 金額 |\n| 【18】ケータリング、60人 | 2,160.00ドル |\n| 【19】菜食の料理、12人 | 0.00ドル |\n| 【20】割引(5%) | -108.00ドル |\n| 【21】配達 | 85.00ドル |\n| 【22】合計 | 2,137.00ドル |\n\n【23】お支払いの期限は、催しの当日です。",
      "gloss": [
        {
          "w": "catering",
          "m": "ケータリング、料理の出張・配達サービス"
        },
        {
          "w": "package",
          "m": "(内容をまとめた)セット、パッケージ"
        },
        {
          "w": "price per guest",
          "m": "1人あたりの料金"
        },
        {
          "w": "substitute",
          "m": "~を代わりに使う"
        },
        {
          "w": "at no extra cost",
          "m": "追加料金なしで"
        },
        {
          "w": "accounting firm",
          "m": "会計事務所"
        },
        {
          "w": "replace A with B",
          "m": "AをBに取り替える"
        },
        {
          "w": "due",
          "m": "(支払いの)期限が来て"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "お知らせによると、すべてのケータリングの注文について正しいことは何か。",
          "correct": "文書1のお知らせの表の下の【5】に All orders must be placed at least ten days before the event「注文はすべて、催しの少なくとも10日前までにしなければならない」とある。at least ten days before を in advance「前もって」と言い換えている。よって、(D)が正解。 place an order「注文する」 in advance「前もって」",
          "choices": [
            {
              "label": "A",
              "jp": "無料で配達される。",
              "why": "【7】で配達が無料になるのは50人以上の注文だけで、それ以外は85ドルかかる。すべての注文ではない。"
            },
            {
              "label": "B",
              "jp": "デザートが付く。",
              "why": "表の【2】の Classic にはデザートが含まれていない。"
            },
            {
              "label": "C",
              "jp": "12月31日まで注文できる。",
              "why": "【1】で注文を受け付けるのは December 23 まで。年末の31日までではない。"
            },
            {
              "label": "D",
              "jp": "前もって注文しなければならない。"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Peck さんは Pham さんに何を尋ねているか。",
          "correct": "文書2のメールの【14】で、12人が肉を食べないと書き、Could their main dishes be replaced with vegetarian ones?「その人たちのメイン料理を菜食の料理に替えられるか」と尋ねている。be replaced with ~ を be changed と言い換えている。よって、(C)が正解。 replace A with B「AをBに替える」",
          "choices": [
            {
              "label": "A",
              "jp": "配達ができるかどうか",
              "why": "配達については何も尋ねていない。メールで頼んでいるのは料理の注文と、【15】の請求書の送り先だけである。"
            },
            {
              "label": "B",
              "jp": "催しの日を移せるかどうか",
              "why": "【10】で日付は12月18日と決まっていて、変える話はない。"
            },
            {
              "label": "C",
              "jp": "一部の料理を替えられるかどうか"
            },
            {
              "label": "D",
              "jp": "割引が受けられるかどうか",
              "why": "割引については尋ねていない。【13】でデザート付きの一番安いパッケージを選んでいるが、これは値段を聞く質問ではない。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "請求書について何が示唆されているか。",
          "correct": "3つの文書を組み合わせる問題。文書2の【11】で人数は60人。文書1の【7】に delivery is free for orders of 50 guests or more「50人以上の注文は配達無料」とある。60人は50人以上なので、配達料はかからないはず。ところが、文書3の請求書の【21】に Delivery $85.00 が入っている。本来かからない料金が誤って請求されている。よって、(B)が正解。 by mistake「誤って」 charge「料金」",
          "choices": [
            {
              "label": "A",
              "jp": "割引の計算が間違っている。",
              "why": "【18】の2,160ドルの5パーセントは108ドルで、【20】の割引額と合っている。2,160ドルも、【13】のデザート付きで一番安い【3】の Select、1人36ドルの60人分で正しい。"
            },
            {
              "label": "B",
              "jp": "ある料金が誤って含まれた。"
            },
            {
              "label": "C",
              "jp": "催しの日が間違っている。",
              "why": "【17】の December 18 は、メールの【10】の日付と一致している。"
            },
            {
              "label": "D",
              "jp": "菜食の料理に追加料金がかかっている。",
              "why": "【19】で菜食の料理は0.00ドルで、【6】の at no extra cost「追加料金なし」のとおりである。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "請求書の正しい合計はいくらであるべきか。",
          "correct": "設問198で見たとおり、60人の注文なので【7】により配達料はかからない。正しい請求は、【18】のケータリング代2,160ドルから【20】の5パーセント割引108ドルを引いた額になる。2,160ドルから108ドルを引くと2,052ドル。【22】の2,137ドルから、誤って入った【21】の85ドルを引いても同じ額になる。よって、(A)が正解。 correct「正しい」 total「合計」",
          "choices": [
            {
              "label": "A",
              "jp": "2,052.00ドル"
            },
            {
              "label": "B",
              "jp": "2,137.00ドル",
              "why": "【22】の請求書に書かれている今の合計。誤った配達料の85ドルが含まれたままである。"
            },
            {
              "label": "C",
              "jp": "2,160.00ドル",
              "why": "割引前のケータリング代。【8】で2,000ドルを超える注文は5パーセント割引になるので、108ドルが引かれる。"
            },
            {
              "label": "D",
              "jp": "2,245.00ドル",
              "why": "2,160ドルに配達料の85ドルを足した額。割引を引き忘れ、かからないはずの配達料を足している。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "請求書によると、支払いの期限はいつか。",
          "correct": "文書3の請求書の最後の【23】に Payment is due on the event date「支払いの期限は催しの当日」とある。催しの日は【17】の Event date: December 18 である。よって、(C)が正解。 due「(支払いの)期限が来て」 event date「催しの日」",
          "choices": [
            {
              "label": "A",
              "jp": "12月5日",
              "why": "文書2のメールの【9】の日付で、Peck さんが注文した日である。"
            },
            {
              "label": "B",
              "jp": "12月6日",
              "why": "【16】の請求書の日付で、請求書を出した日である。"
            },
            {
              "label": "C",
              "jp": "12月18日"
            },
            {
              "label": "D",
              "jp": "12月23日",
              "why": "文書1の【1】で、ケータリングの注文を受け付ける最後の日である。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_19;
