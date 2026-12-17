/**
 * TOEIC(R) L&R 形式 模試 23 -- 解説データ (自動生成)。手で編集しないこと。
 * 再生成: node scripts/assemble-toeic-explain.cjs "<scratch dir>" 23
 *
 * 1問あたり: 設問の和訳 / 全選択肢の和訳 / 正解の根拠 / 誤答それぞれの外し方。
 * セット単位で: 本文の全訳 (【n】の丸番号つき) + 語注。
 * 解説は問題本体の確定ラベルに対して書かれている。問題を組み立て直したら解説も作り直すこと。
 *
 * 非公式のオリジナル模試。ETS および TOEIC 実施団体とは一切無関係。
 */
import type { ToeicExplain } from './toeic-types';

export const TOEIC_EXPLAIN_23: ToeicExplain = {
  "id": "toeic-test-23",
  "sets": [
    {
      "key": "p5-101",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "sound technician",
          "m": "音響技術者"
        },
        {
          "w": "equipment",
          "m": "機材、設備",
          "star": "★ 数えられない名詞。an equipment / equipments とは言わない"
        },
        {
          "w": "before doing",
          "m": "~する前に"
        }
      ],
      "questions": [
        {
          "no": 101,
          "questionJp": "Wilson さんは音響技術者たちに、スタジオを出る前に自分たちの機材を点検するよう頼みました。",
          "correct": "選択肢は代名詞 they のさまざまな形。空所の後ろに名詞 equipment があり、空所は check の目的語になる名詞 equipment を前から修飾する位置にある。名詞の前に置けるのは所有格なので、their を入れると「(技術者たちが)自分たちの機材を点検する」となり、形も意味も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "彼らの(所有格)"
            },
            {
              "label": "B",
              "jp": "彼らを(目的格)",
              "why": "check の直後なので目的語の形を選びたくなるが、them equipment と代名詞と名詞を並べる形は無い。"
            },
            {
              "label": "C",
              "jp": "彼らは(主格)",
              "why": "主格は主語の位置に置く形で、名詞の前にも動詞の後ろにも置けない。"
            },
            {
              "label": "D",
              "jp": "彼ら自身(再帰代名詞)",
              "why": "「自分たちで点検する」の意味で選びたくなるが、再帰代名詞は名詞の前に置いて修飾することができない。"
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
          "w": "family plan",
          "m": "家族向けプラン、家族割"
        },
        {
          "w": "considerably",
          "m": "かなり、相当に",
          "star": "★ 比較級を強める語。much / far / significantly も同じ働き"
        },
        {
          "w": "offer",
          "m": "提供する"
        }
      ],
      "questions": [
        {
          "no": 102,
          "questionJp": "新しい家族向けプランは、昨年私たちが提供していたものよりかなり安いです。",
          "correct": "選択肢は consider の派生語。空所の後ろに比較級 cheaper があり、空所は be動詞 is と形容詞 cheaper の間にある。形容詞(比較級)を修飾するのは副詞なので、considerably「かなり」を入れると「かなり安い」となり、than 以下とも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "考慮(名詞)",
              "why": "名詞を入れると「プランは考慮だ」となり、後ろの cheaper とつながらない。"
            },
            {
              "label": "B",
              "jp": "かなり(副詞)"
            },
            {
              "label": "C",
              "jp": "かなりの(形容詞)",
              "why": "「かなりの」と意味で選びたくなるが、形容詞は形容詞 cheaper を修飾できない。"
            },
            {
              "label": "D",
              "jp": "考慮する(動詞)",
              "why": "is の後ろに動詞の原形は置けない。"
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
          "w": "order",
          "m": "注文"
        },
        {
          "w": "noon",
          "m": "正午"
        },
        {
          "w": "ship",
          "m": "発送する"
        }
      ],
      "questions": [
        {
          "no": 103,
          "questionJp": "金曜日の正午より前に受け付けた注文は全て、当日に発送されます。",
          "correct": "選択肢は全て前置詞。空所の後ろは noon on Friday「金曜日の正午」という時点を表す語。received ------- noon on Friday が All orders を後ろから修飾し、「~に受け付けた注文」となる。時点の前に置いて「~より前に」を表す before を入れると「正午より前に受け付けた注文は当日発送」となり、締め切りの言い方として意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~の間に",
              "why": "時を表す前置詞なので選びたくなるが、during は the meeting のような期間の前に置く語。noon のような時点の前には置けない。"
            },
            {
              "label": "B",
              "jp": "~に沿って",
              "why": "場所や道に沿うことを表す語で、時点の前に置けない。"
            },
            {
              "label": "C",
              "jp": "(3つ以上)の間で",
              "why": "複数の人や物の集まりの前に置く語で、時を表さない。"
            },
            {
              "label": "D",
              "jp": "~より前に"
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
          "w": "weave",
          "m": "織る"
        },
        {
          "w": "meet a rise in ~",
          "m": "~の増加に対応する",
          "star": "★ meet は「(需要・期限など)を満たす」"
        },
        {
          "w": "order",
          "m": "注文"
        }
      ],
      "questions": [
        {
          "no": 104,
          "questionJp": "Yellow Thread Textiles は注文の増加に対応するため、来月、織りの作業時間を延長します。",
          "correct": "選択肢は全て動詞の原形。空所の後ろの to meet a rise in orders「注文の増加に対応するため」が目的を表している。注文が増えたなら、作業する時間を増やす必要がある。extend「延長する」を入れると「注文の増加に対応するため、織りの作業時間を延長する」となり、意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "減らす",
              "why": "hours と一緒によく使われる語だが、作業時間を減らすと、注文が増えたことに対応できない。"
            },
            {
              "label": "B",
              "jp": "見直す",
              "why": "時間を見直すことはできるが、見直すだけでは注文の増加に対応したことにならない。正解の extend に比べて、目的とのつながりが弱い。"
            },
            {
              "label": "C",
              "jp": "延長する"
            },
            {
              "label": "D",
              "jp": "記録する",
              "why": "作業時間を記録しても、注文が増えたことに対応する手段にならない。"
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
          "w": "approved",
          "m": "承認された、認可された"
        },
        {
          "w": "supplier",
          "m": "納入業者、仕入れ先"
        },
        {
          "w": "quarter",
          "m": "四半期"
        }
      ],
      "questions": [
        {
          "no": 105,
          "questionJp": "承認済みの納入業者の一覧は、毎四半期の初めに更新されます。",
          "correct": "空所には述語動詞が入る。主語は The list「一覧」で、of approved suppliers は後ろから修飾しているだけなので、主語は単数。空所の後ろの updated と組み合わせて受動態「更新される」を作るには、be動詞の is が合う。毎四半期の決まった手順の話なので現在形でよい。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "being(be の -ing 形)",
              "why": "being updated だけでは述語動詞にならず、文が完成しない。"
            },
            {
              "label": "B",
              "jp": "is"
            },
            {
              "label": "C",
              "jp": "are",
              "why": "直前の suppliers が複数なので選びたくなるが、主語は単数の The list。"
            },
            {
              "label": "D",
              "jp": "have",
              "why": "have updated だと「一覧が更新した」と能動になり、一覧が自分で更新することになる。主語の数も合わない。"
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
          "w": "place an order",
          "m": "注文する"
        },
        {
          "w": "still",
          "m": "それでも、今でも"
        },
        {
          "w": "window display",
          "m": "ショーウインドーの飾り"
        }
      ],
      "questions": [
        {
          "no": 106,
          "questionJp": "今ではほとんどの注文がオンラインで行われていますが、その店はそれでも大きなショーウインドーの飾りを続けています。",
          "correct": "選択肢は全て接続詞で、2つの節をつなぐ。前半は「ほとんどの注文はオンラインで行われる」、後半は「店はそれでも大きなショーウインドーを続けている」。オンライン注文が多いなら店頭の飾りは要らなさそうなのに続けている、という逆の関係で、後半の still もそれを示している。Although「~だけれども」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しない限り",
              "why": "「オンラインで注文されない限り飾りを続ける」となり、注文の大半がオンラインだという事実と条件の形がかみ合わない。"
            },
            {
              "label": "B",
              "jp": "いったん~すると",
              "why": "「オンラインで注文されるようになったら飾りを続ける」となり、前後の関係が逆の流れにならない。"
            },
            {
              "label": "C",
              "jp": "~だけれども"
            },
            {
              "label": "D",
              "jp": "~なので",
              "why": "オンライン注文が多いことは、店頭の飾りを続ける理由にならない。still「それでも」とも合わない。"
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
          "w": "submit",
          "m": "提出する"
        },
        {
          "w": "expense report",
          "m": "経費報告書"
        },
        {
          "w": "so that ~",
          "m": "~するように"
        }
      ],
      "questions": [
        {
          "no": 107,
          "questionJp": "支払いが遅れないよう、経費報告書を速やかに提出してください。",
          "correct": "選択肢は prompt の派生語と変化形。空所の前で submit your expense reports「経費報告書を提出する」と、動詞と目的語がそろって文の形が完成している。空所には動詞 submit を修飾する副詞が入る。promptly「速やかに」を入れると「支払いが遅れないよう速やかに提出する」となり、so that 以下とも合う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "迅速さ(名詞)",
              "why": "目的語 reports の後ろに名詞を続ける形にならない。"
            },
            {
              "label": "B",
              "jp": "促された(過去分詞)",
              "why": "reports を後ろから修飾すると「促された報告書」となり、意味が通らない。"
            },
            {
              "label": "C",
              "jp": "迅速な(形容詞)、促す(動詞)",
              "why": "形容詞は動詞 submit を修飾できない。動詞と考えても、submit の後ろに続けて置く形は無い。"
            },
            {
              "label": "D",
              "jp": "速やかに(副詞)"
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
          "w": "crew",
          "m": "(撮影などの)班、スタッフ"
        },
        {
          "w": "film",
          "m": "撮影する"
        },
        {
          "w": "where ~",
          "m": "(場所)そこでは~"
        }
      ],
      "questions": [
        {
          "no": 108,
          "questionJp": "撮影班は、光の具合がよい屋外でインタビューを撮影します。",
          "correct": "選択肢は全て動詞の原形。空所の後ろは the interview outside, where the light is better「光の具合がよい屋外で(インタビューを)」。光が問題になるのは、映像を撮るとき。film「撮影する」を入れると、「光の具合がよいので屋外でインタビューを撮影する」となり意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "中止する",
              "why": "interview と結びつく語だが、中止するなら場所や光の具合を気にする必要がない。"
            },
            {
              "label": "B",
              "jp": "撮影する"
            },
            {
              "label": "C",
              "jp": "出席する",
              "why": "「インタビューに立ち会う」とは言えるが、光の具合がよいことは立ち会う理由にならない。"
            },
            {
              "label": "D",
              "jp": "翻訳する",
              "why": "インタビューの内容を訳すのに、屋外の光は関係が無い。"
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
          "w": "warehouse",
          "m": "倉庫"
        },
        {
          "w": "more than ~",
          "m": "~より多く、~以上"
        },
        {
          "w": "for + 期間",
          "m": "~の間"
        }
      ],
      "questions": [
        {
          "no": 109,
          "questionJp": "Yadav さんはその倉庫で10年以上働いています。",
          "correct": "選択肢は全て前置詞。動詞は現在完了 has worked で「ずっと働いている」。空所の後ろは more than ten years「10年以上」という期間の長さ。現在完了と一緒に期間の長さを言うときは for を使う。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~までに",
              "why": "期限を表す語で、期間の長さの前には置けない。"
            },
            {
              "label": "B",
              "jp": "~に(時点)",
              "why": "at 5 o'clock のような時点の前に置く語。10年間という期間には使えない。"
            },
            {
              "label": "C",
              "jp": "~以来",
              "why": "現在完了とよく一緒に使われるので選びたくなるが、since の後ろは 2015 のような起点。ten years のような長さは来ない。"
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
          "w": "commitment to ~",
          "m": "~への熱心な取り組み、献身"
        },
        {
          "w": "earn 人 ~",
          "m": "人に~をもたらす"
        },
        {
          "w": "loyal client",
          "m": "固定客、得意客"
        }
      ],
      "questions": [
        {
          "no": 110,
          "questionJp": "その会社の顧客サービスへの熱心な取り組みは、多くの固定客をもたらしてきました。",
          "correct": "選択肢は commit の派生語と変化形。空所の前に所有格 The company's があり、空所から service までが主語、has earned が述語動詞になる。所有格の後ろに置けるのは名詞なので、commitment「熱心な取り組み」を入れると「会社の顧客サービスへの取り組みが固定客をもたらした」となる。commitment to ~ の形もそのまま使える。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "熱心な取り組み(名詞)"
            },
            {
              "label": "B",
              "jp": "取り組む(動詞)",
              "why": "所有格の後ろに動詞の原形は置けない。"
            },
            {
              "label": "C",
              "jp": "熱心な(形容詞、過去分詞)",
              "why": "所有格の後ろに形容詞だけを置くと、修飾される名詞が無くなる。"
            },
            {
              "label": "D",
              "jp": "取り組むこと(-ing 形)",
              "why": "動名詞なら所有格の後ろに置けそうに見えるが、commit は「~に専念する」の意味では commit oneself to ~ の形をとるので、its committing to ~ とは言わない。「取り組み」は名詞の commitment で表す。"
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
          "w": "main printer",
          "m": "メインのプリンター"
        },
        {
          "w": "print job",
          "m": "印刷の作業、印刷物"
        },
        {
          "w": "copy room",
          "m": "コピー室"
        }
      ],
      "questions": [
        {
          "no": 111,
          "questionJp": "メインのプリンターが今週は使えないので、大量の印刷はコピー室に送ってください。",
          "correct": "選択肢は全て形容詞。Since は「~なので」と理由を表し、後半は「大量の印刷はコピー室に送ってください」。メインのプリンターを使わず別の場所に回す理由になる語が入る。unavailable「使えない」を入れると「今週は使えないので、コピー室に送って」となり意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "手ごろな値段の",
              "why": "プリンターについて言える語だが、値段が手ごろでも、別の部屋に印刷を回す理由にならない。"
            },
            {
              "label": "B",
              "jp": "持ち運びできる",
              "why": "プリンターを説明する語として自然だが、持ち運べることはコピー室に回す理由にならない。"
            },
            {
              "label": "C",
              "jp": "使えない"
            },
            {
              "label": "D",
              "jp": "頼りになる",
              "why": "頼りになるなら、そのプリンターを使えばよく、後半と逆になる。"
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
          "w": "despite ~",
          "m": "~にもかかわらず",
          "star": "★ 前置詞。後ろは名詞。although は接続詞で後ろは文"
        },
        {
          "w": "draw a crowd",
          "m": "人を集める"
        },
        {
          "w": "outdoor",
          "m": "屋外の"
        }
      ],
      "questions": [
        {
          "no": 112,
          "questionJp": "大雨にもかかわらず、屋外の花市場は土曜日に大勢の人を集めました。",
          "correct": "空所の後ろは the heavy rain という名詞のまとまりで、カンマの後ろに主節が続く。名詞の前に置けるのは前置詞。意味は、大雨なのに屋外の市場に人が集まったという逆の関係。Despite「~にもかかわらず」を入れると意味も形も合う。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~にもかかわらず(前置詞)"
            },
            {
              "label": "B",
              "jp": "~なので(接続詞)",
              "why": "接続詞なので後ろに文が要る。because of なら名詞を置けるが、雨のせいで人が集まったという意味にもならない。"
            },
            {
              "label": "C",
              "jp": "~を除いて",
              "why": "前置詞だが「大雨を除いて」では意味が通らない。"
            },
            {
              "label": "D",
              "jp": "~だけれども(接続詞)",
              "why": "意味は合うので引っかかりやすいが、接続詞の後ろには主語と動詞のある文が要る。the heavy rain は名詞だけ。"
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
          "w": "delivery route",
          "m": "配達経路"
        },
        {
          "w": "logistics team",
          "m": "物流担当チーム"
        },
        {
          "w": "after several weeks of ~",
          "m": "数週間の~の後に"
        }
      ],
      "questions": [
        {
          "no": 113,
          "questionJp": "新しい配達経路は、数週間の試験の後、物流担当チームによって計画されました。",
          "correct": "空所には述語動詞が入る。主語は The new delivery routes「新しい配達経路」で、経路は計画される側。空所の後ろに by the logistics team「物流担当チームによって」があるので、受動態が合う。were planned を入れると「経路は物流チームによって計画された」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "計画された(受動態・過去)"
            },
            {
              "label": "B",
              "jp": "計画した(過去形)",
              "why": "能動態だと「経路が計画した」となり、主語が計画する側になってしまう。後ろの by ~ ともつながらない。"
            },
            {
              "label": "C",
              "jp": "計画している(-ing 形)",
              "why": "-ing 形だけでは述語動詞にならず、文が完成しない。"
            },
            {
              "label": "D",
              "jp": "計画すること(to 不定詞)",
              "why": "to 不定詞だけでは述語動詞にならない。"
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
          "w": "parking permit",
          "m": "駐車許可証"
        },
        {
          "w": "expire",
          "m": "期限が切れる"
        },
        {
          "w": "renew",
          "m": "更新する"
        }
      ],
      "questions": [
        {
          "no": 114,
          "questionJp": "今月駐車許可証の期限が切れる従業員は、受付で更新してください。",
          "correct": "選択肢は全て関係代名詞。空所から this month までが Employees を後ろから修飾し、should renew が文全体の述語動詞になる。空所の後ろは parking permits expire「駐車許可証の期限が切れる」と主語と動詞のある文で、従業員と許可証は「従業員の許可証」という持ち主の関係。所有格の whose を入れると「許可証の期限が切れる従業員」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "which(物を受ける)",
              "why": "先行詞 Employees は人なので which は使えない。後ろも文が完成していて、which が入る場所が無い。"
            },
            {
              "label": "B",
              "jp": "whose(所有格)"
            },
            {
              "label": "C",
              "jp": "whom(人・目的格)",
              "why": "人を受けるので選びたくなるが、後ろの文は主語も目的語もそろっていて、目的格の入る場所が無い。"
            },
            {
              "label": "D",
              "jp": "who(人・主格)",
              "why": "人を受けるので選びたくなるが、後ろに主語 parking permits が既にあり、主格は入らない。"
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
          "w": "newest",
          "m": "最新の"
        },
        {
          "w": "enough to do",
          "m": "~できるほど十分に"
        },
        {
          "w": "hold",
          "m": "持つ"
        }
      ],
      "questions": [
        {
          "no": 115,
          "questionJp": "Wave Mobile の最新の電話は、片手で何時間も持っていられるほど軽いです。",
          "correct": "選択肢は全て形容詞。------- enough to hold in one hand for hours「片手で何時間も持っていられるほど~だ」の形で、何時間も持っていられる理由になる語が入る。light「軽い」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "速い",
              "why": "電話の性能をほめる語だが、速いことは片手で長く持てる理由にならない。"
            },
            {
              "label": "B",
              "jp": "明るい",
              "why": "画面について言える語だが、明るさは持ちやすさと関係がない。"
            },
            {
              "label": "C",
              "jp": "軽い"
            },
            {
              "label": "D",
              "jp": "静かな",
              "why": "電話について言えなくはないが、静かなことは持ちやすさと関係がない。"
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
          "w": "documentary",
          "m": "ドキュメンタリー(作品)"
        },
        {
          "w": "praise",
          "m": "称賛する"
        },
        {
          "w": "critic",
          "m": "批評家"
        }
      ],
      "questions": [
        {
          "no": 116,
          "questionJp": "漁師町を扱った Watanabe さんのドキュメンタリーは、丹念な取材が批評家に広く称賛されました。",
          "correct": "選択肢は wide の派生語と変化形。空所は was と過去分詞 praised の間にあり、受動態「称賛された」を修飾する位置。動詞(過去分詞)を修飾するのは副詞なので、widely「広く」を入れると「広く称賛された」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "幅(名詞)",
              "why": "was と praised の間に名詞を置く形は無い。"
            },
            {
              "label": "B",
              "jp": "広く(副詞)"
            },
            {
              "label": "C",
              "jp": "広げる(動詞)",
              "why": "was の後ろに動詞の原形は置けない。"
            },
            {
              "label": "D",
              "jp": "広い(形容詞)、大きく(副詞)",
              "why": "wide にも副詞の用法はあるが、wide open のように「大きく開いて」の意味。「広く(多くの人に)称賛される」は widely を使う。"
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
          "w": "as long as ~",
          "m": "~する限り、~でさえあれば"
        },
        {
          "w": "not yet",
          "m": "まだ~ない"
        },
        {
          "w": "leave the warehouse",
          "m": "倉庫から出る、出荷される"
        }
      ],
      "questions": [
        {
          "no": 117,
          "questionJp": "商品がまだ倉庫から出ていない限り、お客様はオンラインで注文を変更できます。",
          "correct": "選択肢は全て2つの文をつなぐ語句。前半は「注文をオンラインで変更できる」、後半は「商品がまだ倉庫を出ていない」。後半は変更できるための条件になっている。as long as「~する限り」を入れると「倉庫を出ていない限り変更できる」となり、意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "たとえ~でも",
              "why": "「まだ倉庫を出ていなくても変更できる」となるが、出ていないことは変更を妨げる理由ではないので、譲歩の形にする意味が無い。"
            },
            {
              "label": "B",
              "jp": "~するように",
              "why": "「商品が倉庫を出ないように注文を変更できる」となり、目的の関係になってしまう。"
            },
            {
              "label": "C",
              "jp": "~する限り"
            },
            {
              "label": "D",
              "jp": "~だけでなく~も",
              "why": "名詞や句を並べる語で、後ろに文をつないで条件を表すことはできない。"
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
          "w": "trade fair",
          "m": "見本市"
        },
        {
          "w": "mill",
          "m": "工場(特に織物の)"
        },
        {
          "w": "so many ~ that ...",
          "m": "とても多くの~なので..."
        }
      ],
      "questions": [
        {
          "no": 118,
          "questionJp": "見本市の後、その工場はとても多くの注文を受けたので、織り手をさらに10人雇いました。",
          "correct": "選択肢は全て名詞の複数形。so many ------- that it hired ten more weavers「とても多くの~を受けたので、織り手を10人増やした」の形で、人を増やす理由になるものが入る。織り手を増やすのは作る量が増えたからなので、orders「注文」が合う。見本市の後に注文が増えるという流れも自然。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "見本、サンプル",
              "why": "見本市から連想されるが、見本を受け取っても、織り手を増やす理由にならない。"
            },
            {
              "label": "B",
              "jp": "注文"
            },
            {
              "label": "C",
              "jp": "苦情",
              "why": "受け取ることはあるが、苦情が多いことは人を増やして生産する理由にならない。"
            },
            {
              "label": "D",
              "jp": "訪問者",
              "why": "見本市の話なので選びたくなるが、received visitors は不自然で、訪問者が多いことは織り手を雇う理由にならない。"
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
          "w": "absence",
          "m": "不在"
        },
        {
          "w": "answer a call",
          "m": "電話に出る"
        },
        {
          "w": "shipping company",
          "m": "運送会社"
        }
      ],
      "questions": [
        {
          "no": 119,
          "questionJp": "来週 Yilmaz さんが不在の間、Wolff さんが運送会社からの電話に全て対応します。",
          "correct": "選択肢は全て前置詞。空所の後ろは Ms. Yilmaz's absence next week「来週の Yilmaz さんの不在」で、主節は「Wolff さんが全ての電話に出る」。不在の期間に代わりに対応するという関係なので、期間を表す During「~の間」を入れると意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~なしで",
              "why": "「不在なしで」となり、意味が通らない。"
            },
            {
              "label": "B",
              "jp": "~にもかかわらず",
              "why": "不在と代わりに電話に出ることは逆の関係ではない。"
            },
            {
              "label": "C",
              "jp": "~を除いて",
              "why": "「不在を除いて」となり、意味が通らない。"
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
      "key": "p5-120",
      "bodyEn": null,
      "bodyJp": null,
      "gloss": [
        {
          "w": "applicant",
          "m": "応募者"
        },
        {
          "w": "none of ~",
          "m": "~のだれも...ない"
        },
        {
          "w": "post a job",
          "m": "求人を出す"
        }
      ],
      "questions": [
        {
          "no": 120,
          "questionJp": "応募者のだれも、スタジオが必要とする経験を持っていなかったので、求人がもう一度出されました。",
          "correct": "空所の後ろは of the applicants で、空所は文の主語になる。後半は「だから求人がもう一度出された」なので、応募者の中に合う人がいなかったと分かる。None「だれも~ない」を入れると、「応募者のだれも必要な経験を持っていなかったので、もう一度求人を出した」となる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~する人はだれでも",
              "why": "Whoever の後ろには動詞が続く。Whoever of ~ という形は無い。"
            },
            {
              "label": "B",
              "jp": "だれも~ない"
            },
            {
              "label": "C",
              "jp": "全ての",
              "why": "Every は名詞の前に置く語で、Every of ~ という形は無い。"
            },
            {
              "label": "D",
              "jp": "それぞれ",
              "why": "Each of ~ の形は正しいが、「それぞれが経験を持っていた」なら求人を出し直す必要がなく、後半と逆になる。"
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
          "w": "safety training",
          "m": "安全研修"
        },
        {
          "w": "mandatory",
          "m": "義務の、必須の"
        },
        {
          "w": "shift",
          "m": "勤務、シフト"
        }
      ],
      "questions": [
        {
          "no": 121,
          "questionJp": "安全研修は倉庫の新しい職員全員に義務づけられており、最初の勤務の前に終えなければなりません。",
          "correct": "選択肢は全て形容詞。後半の and must be completed before their first shift「最初の勤務の前に終えなければならない」がヒント。必ず受けるものなので、mandatory「義務の」を入れると意味が通る。for all new warehouse staff「新しい職員全員に」とも合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "一時的な",
              "why": "研修について言えるが、一時的かどうかは「必ず終えなければならない」と結びつかない。"
            },
            {
              "label": "B",
              "jp": "義務の"
            },
            {
              "label": "C",
              "jp": "時折の",
              "why": "「時々ある研修」では、最初の勤務前に必ず終えるという後半と合わない。"
            },
            {
              "label": "D",
              "jp": "任意の",
              "why": "must be completed「終えなければならない」と正反対の意味になる。"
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
          "w": "be known for ~",
          "m": "~で知られている"
        },
        {
          "w": "seasonal",
          "m": "季節の"
        },
        {
          "w": "local plant",
          "m": "地元の植物"
        }
      ],
      "questions": [
        {
          "no": 122,
          "questionJp": "Yamaguchi さんの生け花は、季節の色と地元の植物の独創的な使い方で知られています。",
          "correct": "選択肢は create の派生語と変化形。空所は their と名詞 use の間にあり、名詞 use を前から修飾する位置。名詞を修飾するのは形容詞なので、creative「独創的な」を入れると「独創的な使い方」となる。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "創造する(動詞)",
              "why": "所有格と名詞の間に動詞は置けない。"
            },
            {
              "label": "B",
              "jp": "独創的に(副詞)",
              "why": "「独創的に使う」と意味で選びたくなるが、ここの use は名詞なので、副詞では修飾できない。"
            },
            {
              "label": "C",
              "jp": "創造性(名詞)",
              "why": "名詞を並べて their creativity use とすると、どちらが中心の名詞か分からなくなり、文が成り立たない。"
            },
            {
              "label": "D",
              "jp": "独創的な(形容詞)"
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
          "w": "shipment",
          "m": "発送品、積み荷"
        },
        {
          "w": "stay late",
          "m": "遅くまで残る"
        },
        {
          "w": "unload",
          "m": "(荷を)降ろす"
        }
      ],
      "questions": [
        {
          "no": 123,
          "questionJp": "2回目の発送品が予期せず午後に届いたので、スタッフは遅くまで残って荷降ろしをしました。",
          "correct": "選択肢は全て副詞。後半は so「だから」の後ろに「スタッフは遅くまで残って荷降ろしをした」とある。残業になった理由として、荷物が思いがけず届いたという内容が合う。unexpectedly「予期せず」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "定期的に",
              "why": "The second shipment「2回目の発送品」という1回の出来事に「定期的に届いた」は合わない。"
            },
            {
              "label": "B",
              "jp": "時間どおりに",
              "why": "時間どおりに届いたなら予定どおりで、残業の理由にならない。"
            },
            {
              "label": "C",
              "jp": "予期せず"
            },
            {
              "label": "D",
              "jp": "年に1度",
              "why": "1回の配達について「年1回届いた」とは言えない。"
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
          "w": "unused",
          "m": "未使用の"
        },
        {
          "w": "accessory",
          "m": "付属品"
        },
        {
          "w": "full refund",
          "m": "全額返金"
        }
      ],
      "questions": [
        {
          "no": 124,
          "questionJp": "未使用の電話の付属品は、購入から30日以内なら全額返金で返品できます。",
          "correct": "選択肢は全て前置詞。空所の後ろは thirty days of purchase「購入から30日」。期間の前に置いて「~以内に」を表す within を入れると「購入から30日以内に返品できる」となり、返品の条件として意味が通る。within ~ of ... は「...から~以内」の決まった形。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~を横切って",
              "why": "場所を表す語で、期間の前に置けない。"
            },
            {
              "label": "B",
              "jp": "~のそばに",
              "why": "場所を表す語で、期間の前に置けない。"
            },
            {
              "label": "C",
              "jp": "~以内に"
            },
            {
              "label": "D",
              "jp": "(3つ以上)の間で",
              "why": "days が複数なので選びたくなるが、among は人や物の集まりの中で、の意味。期限を表さない。"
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
          "w": "each of ~",
          "m": "~のそれぞれ",
          "star": "★ 単数扱い。動詞に -s が付く"
        },
        {
          "w": "sewing machine",
          "m": "ミシン"
        },
        {
          "w": "needle",
          "m": "針"
        }
      ],
      "questions": [
        {
          "no": 125,
          "questionJp": "工場の新しいミシンはそれぞれ、針を自動で止める安全装置を備えています。",
          "correct": "空所には述語動詞が入る。主語は Each of the new sewing machines で、Each は単数扱い。of the new sewing machines at the mill はその修飾なので、動詞は3人称単数の形になる。includes を入れると「それぞれが安全装置を備えている」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "含む(3人称単数現在)"
            },
            {
              "label": "B",
              "jp": "含むこと(to 不定詞)",
              "why": "to 不定詞だけでは述語動詞にならず、文が完成しない。"
            },
            {
              "label": "C",
              "jp": "含む(原形)",
              "why": "直前の machines や mill につられて複数と考えると選びたくなるが、主語は単数の Each。"
            },
            {
              "label": "D",
              "jp": "含んでいる(-ing 形)",
              "why": "-ing 形だけでは述語動詞にならない。"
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
          "w": "approve",
          "m": "承認する"
        },
        {
          "w": "overtime request",
          "m": "残業の申請"
        },
        {
          "w": "shipping and receiving",
          "m": "発送・受け取り(部門)"
        }
      ],
      "questions": [
        {
          "no": 126,
          "questionJp": "Wallace さんは、発送部門と受け取り部門からの残業の申請を全て承認する責任があります。",
          "correct": "選択肢は全て形容詞。空所の後ろは for approving ~「~を承認することについて」。be responsible for ~ で「~に責任がある、~を担当する」となり、「全ての残業申請の承認を担当している」と意味が通る。前置詞 for と結びつくのは、この中では responsible。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "能力がある",
              "why": "be capable of ~ の形で使う語で、for とは結びつかない。"
            },
            {
              "label": "B",
              "jp": "気づいている",
              "why": "be aware of ~ の形で使う語で、for とは結びつかない。"
            },
            {
              "label": "C",
              "jp": "よく知っている",
              "why": "be familiar with ~ の形で使う語で、for とは結びつかない。"
            },
            {
              "label": "D",
              "jp": "責任がある"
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
          "w": "director",
          "m": "監督"
        },
        {
          "w": "thank A for B",
          "m": "B のことで A に感謝する"
        },
        {
          "w": "filming",
          "m": "撮影"
        }
      ],
      "questions": [
        {
          "no": 127,
          "questionJp": "その映画の監督は、3週間の撮影の間の協力に対して町に感謝しました。",
          "correct": "選択肢は cooperate の派生語と変化形。空所の前に所有格 its(町の)があり、空所は thank A for B の B にあたる。前置詞 for の後ろで所有格に続くのは名詞なので、cooperation「協力」を入れると「町の協力に感謝した」となる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "協力(名詞)"
            },
            {
              "label": "B",
              "jp": "協力的に(副詞)",
              "why": "所有格の後ろに副詞は置けない。"
            },
            {
              "label": "C",
              "jp": "協力する(動詞)",
              "why": "所有格の後ろに動詞の原形は置けない。"
            },
            {
              "label": "D",
              "jp": "協力的な(形容詞)",
              "why": "所有格の後ろに形容詞だけを置くと修飾する名詞が無い。cooperative には「協同組合」という名詞の意味もあるが、ここでは意味が通らない。"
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
          "w": "board",
          "m": "取締役会、委員会"
        },
        {
          "w": "tentative",
          "m": "仮の、暫定の"
        },
        {
          "w": "due",
          "m": "(期限が)来る、提出予定の"
        }
      ],
      "questions": [
        {
          "no": 128,
          "questionJp": "委員会はそのドキュメンタリーの仮の予算を承認しましたが、最終的な数字は来月出る予定です。",
          "correct": "選択肢は全て形容詞。空所の後ろの with final figures due next month「最終的な数字は来月出る予定」がヒント。最終の数字がまだ出ていないので、今回承認した予算は最終のものではない。tentative「仮の」を入れると意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "恒久的な",
              "why": "最終的な数字が来月出るので、今回の予算は確定したものではない。「恒久的」とは逆になる。"
            },
            {
              "label": "B",
              "jp": "気前のよい、多額の",
              "why": "budget とよく結びつく語だが、額の大小は「最終の数字は来月」と関係がない。"
            },
            {
              "label": "C",
              "jp": "仮の"
            },
            {
              "label": "D",
              "jp": "ささやかな、控えめな",
              "why": "budget とよく結びつく語だが、額の小ささは最終の数字がまだ出ていないことと関係がない。"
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
          "w": "provided ~",
          "m": "~という条件で、~ならば",
          "star": "★ providing ~ / as long as ~ もほぼ同じ意味"
        },
        {
          "w": "place an order",
          "m": "注文する"
        },
        {
          "w": "deliver",
          "m": "配達する"
        }
      ],
      "questions": [
        {
          "no": 129,
          "questionJp": "土曜日の正午より前に注文すれば、その花屋は日曜日に配達します。",
          "correct": "選択肢は全て2つの文をつなぐ語。前半は「花屋は日曜日に配達する」、後半は「注文が土曜日の正午より前に行われる」。後半は日曜配達の条件にあたる。provided「~という条件で」を入れると「土曜の正午前に注文すれば日曜に配達する」となり、意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "~しない限り",
              "why": "「正午前に注文されない限り配達する」となり、条件が逆になる。"
            },
            {
              "label": "B",
              "jp": "~である一方",
              "why": "2つの事柄を対比する語で、条件の関係にならない。"
            },
            {
              "label": "C",
              "jp": "~という条件で"
            },
            {
              "label": "D",
              "jp": "~だけれども",
              "why": "注文が正午前であることと配達することは、逆の関係ではない。"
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
          "w": "consecutive",
          "m": "連続した"
        },
        {
          "w": "quarter",
          "m": "四半期"
        },
        {
          "w": "rising sales",
          "m": "伸びる売り上げ"
        }
      ],
      "questions": [
        {
          "no": 130,
          "questionJp": "5四半期連続で売り上げが伸びた後、York Telecom はシカゴに新しい店を2つ開きます。",
          "correct": "選択肢は全て形容詞。After five ------- quarters of rising sales「売り上げが伸びた~5四半期の後」で、新しい店を開く理由になる。consecutive「連続した」を入れると「5四半期連続で売り上げが伸びた後」となり、意味が通る。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "最終的な",
              "why": "「最終的な5四半期」とは言えず、売り上げの伸びが続いたという意味にならない。"
            },
            {
              "label": "B",
              "jp": "連続した"
            },
            {
              "label": "C",
              "jp": "おおよその",
              "why": "five という正確な数とぶつかる。「おおよその四半期」という言い方も無い。"
            },
            {
              "label": "D",
              "jp": "独占的な、限定の",
              "why": "店や商品について使う語で、四半期を説明する語にならない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-131-134",
      "bodyEn": "To: All Crew Leaders\nFrom: Grace Yeung, Operations Manager\nDate: September 8\nRe: Job reports\n\n【1】Starting on Monday, September 15, crew leaders will record completed jobs on the tablet in each truck instead of on paper forms. 【2】The new system §131§ every report to the office as soon as it is saved. §132§ 【3】As a result, clients will no longer have to wait several days for their bills.\n\n【4】Each report should list the work done, the hours spent, and any materials used. §133§, please attach a photo of the finished site. 【5】Clients often ask to see the results before they pay.\n\n【6】A short training session will be held in the equipment shed on Friday at 7:00 A.M. Your §134§ is required.",
      "bodyJp": "宛先: 作業班長各位\n差出人: Grace Yeung(業務部長)\n日付: 9月8日\n件名: 作業報告書\n\n【1】9月15日(月)から、作業班長は完了した作業を、紙の用紙ではなく各トラックのタブレットに記録することになります。【2】新しいシステムは、報告書が保存されるとすぐに、全ての報告書を事務所に§131§。§132§ 【3】その結果、お客様が請求書を何日も待つ必要がなくなります。\n\n【4】各報告書には、行った作業、かかった時間、使った資材を記載してください。§133§、完成した現場の写真を添付してください。【5】お客様は、支払いの前に仕上がりを見たいとよくおっしゃいます。\n\n【6】金曜日の午前7時に、機材小屋で短い研修を行います。皆さんの§134§が必要です。",
      "gloss": [
        {
          "w": "crew leader",
          "m": "作業班長"
        },
        {
          "w": "instead of ~",
          "m": "~の代わりに"
        },
        {
          "w": "as soon as ~",
          "m": "~するとすぐに"
        },
        {
          "w": "no longer ~",
          "m": "もはや~ない"
        },
        {
          "w": "bill / invoice",
          "m": "請求書",
          "star": "★ 2語はほぼ同じ意味で、言い換えによく使われる"
        },
        {
          "w": "materials",
          "m": "資材、材料"
        },
        {
          "w": "attach",
          "m": "添付する"
        },
        {
          "w": "equipment shed",
          "m": "機材小屋"
        },
        {
          "w": "be required",
          "m": "必要とされる、義務である"
        }
      ],
      "questions": [
        {
          "no": 131,
          "correct": "選択肢は動詞 send のさまざまな形。主語は The new system、空所の後ろに every report という目的語があるので能動態が入る。【1】のとおり、タブレットへの記録が始まるのは「9月15日から」で、メモの日付は9月8日。新しいシステムが報告書を送るのはこれから先のことなので、未来を表す will send が合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "送った(現在完了)",
              "why": "「もう送った」ことになるが、【1】のとおり新しいシステムはまだ使い始めていない。"
            },
            {
              "label": "B",
              "jp": "送った(過去形)",
              "why": "過去の出来事になり、9月15日から始まる予定の話と合わない。"
            },
            {
              "label": "C",
              "jp": "送る(未来)"
            },
            {
              "label": "D",
              "jp": "送られた(受動態・過去)",
              "why": "システムは報告書を送る側なので受動態は合わず、後ろの every report を目的語にとれない。時も過去で合わない。"
            }
          ]
        },
        {
          "no": 132,
          "correct": "空所の前の【2】は「報告書は保存されるとすぐ事務所に送られる」、後ろの【3】は「その結果、お客様は請求書を何日も待たなくてよくなる」。As a result が受けるのは、請求書が早く出せるようになるという内容のはず。(A)「そうすれば経理担当者がすぐに請求書を作成できます」を入れると、報告書がすぐ届く→経理がすぐ請求書を作れる→お客様は待たなくてよい、と因果がつながる。then も【2】の「すぐに届く」を受けている。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "そうすれば、経理担当者がすぐに請求書を作成できます。"
            },
            {
              "label": "B",
              "jp": "当社のトラックの大半は昨年購入されたものです。",
              "why": "【1】の truck という語につられやすいが、トラックの購入時期は請求書が早くなる理由にならず、【3】の As a result が受けるものが無い。"
            },
            {
              "label": "C",
              "jp": "紙の用紙は引き続き事務所で受け取れます。",
              "why": "【1】の paper forms と同じ語で誘うが、紙からタブレットへ切り替えるという話と向きが逆で、請求書が早くなる結果にもつながらない。"
            },
            {
              "label": "D",
              "jp": "毎シーズンの終わりにタブレットを返却してください。",
              "why": "【1】の tablet と同じ語で誘うが、返却の話は【3】の請求書の話につながらない。"
            }
          ]
        },
        {
          "no": 133,
          "correct": "空所の前は【4】「各報告書には作業内容・時間・資材を書くこと」、後ろは「完成した現場の写真も添付すること」。どちらも報告書に入れるもので、後ろは前に加えるもう1つの指示になっている。In addition「さらに」を入れると、記載項目に写真を足す流れになる。【5】の「お客様は支払いの前に仕上がりを見たがる」も、写真を加える理由になっている。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "しかし",
              "why": "前後は対立していない。写真の添付は、【4】の記載項目と食い違わない。"
            },
            {
              "label": "B",
              "jp": "さらに"
            },
            {
              "label": "C",
              "jp": "その代わりに",
              "why": "写真が作業内容や時間の記載の代わりになるわけではない。前の指示を取り消すことになってしまう。"
            },
            {
              "label": "D",
              "jp": "たとえば",
              "why": "写真は作業・時間・資材の具体例ではなく、それとは別に加えるもの。"
            }
          ]
        },
        {
          "no": 134,
          "correct": "選択肢は attend の派生語と変化形。空所の前に所有格 Your があり、後ろは is required。所有格の後ろに置いて文の主語になるのは名詞。名詞は attendant と attendance の2つで、【6】の研修について「皆さんの~が必要だ」と言うので、attendance「出席」が合う。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "係員、付き添い人(名詞)",
              "why": "名詞なので形は合うが、人を表す語。「皆さんの係員が必要」では研修の案内にならない。"
            },
            {
              "label": "B",
              "jp": "出席(名詞)"
            },
            {
              "label": "C",
              "jp": "出席した(過去形・過去分詞)",
              "why": "所有格の後ろに動詞の過去形・過去分詞は置けない。"
            },
            {
              "label": "D",
              "jp": "出席する(動詞)",
              "why": "所有格の後ろに動詞の原形は置けない。意味で選ぶと引っかかる。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-135-138",
      "bodyEn": "City of Yonkers\nDepartment of Public Works\n40 South Broadway, Yonkers, NY 10701\n\nMarch 3\n\nDear Resident,\n\n【1】Beginning on March 23, crews will replace the water pipes under Elm Avenue between Park Street and Lake Road. 【2】The work is expected to take about three weeks. 【3】During this §135§, the avenue will be closed to through traffic on weekdays from 8:00 A.M. to 5:00 P.M. 【4】Residents will still be able to reach their driveways, but parking on the street will not be §136§.\n\n【5】Water service may be shut off for a few hours on some days. §137§ 【6】§138§, we suggest keeping a few bottles of drinking water at home.\n\nThank you for your patience. For more information, please call 914-555-0136.\n\nSincerely,\n\nRobert Whitaker\nDirector of Public Works",
      "bodyJp": "ヨンカーズ市\n公共事業局\n40 South Broadway, Yonkers, NY 10701\n\n3月3日\n\n住民の皆様\n\n【1】3月23日から、作業員が Park Street と Lake Road の間の Elm Avenue の地下の水道管を取り替えます。【2】工事には約3週間かかる見込みです。【3】この§135§中、平日の午前8時から午後5時まで、通り抜けの車両は通行止めになります。【4】住民の方は引き続きご自宅の車寄せまで入ることができますが、路上駐車は§136§。\n\n【5】日によっては、数時間断水することがあります。§137§ 【6】§138§、ご自宅に飲料水を何本か置いておくことをお勧めします。\n\nご理解いただき、ありがとうございます。詳しくは 914-555-0136 までお電話ください。\n\n敬具\n\nRobert Whitaker\n公共事業局長",
      "gloss": [
        {
          "w": "public works",
          "m": "公共事業"
        },
        {
          "w": "replace",
          "m": "取り替える"
        },
        {
          "w": "be expected to do",
          "m": "~する見込みである"
        },
        {
          "w": "through traffic",
          "m": "通り抜けの車両、通過交通"
        },
        {
          "w": "driveway",
          "m": "(自宅の)車寄せ、私道"
        },
        {
          "w": "shut off",
          "m": "(水道・ガスなどを)止める"
        },
        {
          "w": "notify",
          "m": "知らせる、通知する"
        },
        {
          "w": "in advance",
          "m": "前もって"
        },
        {
          "w": "patience",
          "m": "辛抱、忍耐"
        }
      ],
      "questions": [
        {
          "no": 135,
          "correct": "空所は During this ------- の形で、「この~の間」と時間の幅を表す名詞が入る。直前の【2】に「工事には約3週間かかる見込み」とあり、this はその3週間を指す。period「期間」を入れると「この期間中、通り抜けの車両は通行止めになる」となり、【2】と自然につながる。よって、(B)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "予算",
              "why": "公共工事から連想されるが、During this budget「この予算の間」は時間の幅を表さない。"
            },
            {
              "label": "B",
              "jp": "期間"
            },
            {
              "label": "C",
              "jp": "報告書",
              "why": "during の後ろに置いても時間の幅にならず、本文に報告書の話も無い。"
            },
            {
              "label": "D",
              "jp": "調査",
              "why": "【1】で行うのは水道管の取り替えで、調査ではない。this が受けるものが無い。"
            }
          ]
        },
        {
          "no": 136,
          "correct": "空所の前は will not be、主語は parking on the street「路上駐車」。駐車は許可される側なので、be の後ろに過去分詞を置いて受け身にすると「路上駐車は許可されない」となる。permitted を入れると、【4】の前半「車寄せまでは入れる」と but で対比され、意味が通る。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "許可する(動詞)、許可証(名詞)",
              "why": "will not be の後ろに動詞の原形は置けない。名詞と考えても「駐車は許可証ではない」となり意味が通らない。"
            },
            {
              "label": "B",
              "jp": "許可(名詞)",
              "why": "be の後ろに名詞を置くと「駐車=許可」となり、主語とイコールの関係にならない。"
            },
            {
              "label": "C",
              "jp": "許可された(過去分詞)"
            },
            {
              "label": "D",
              "jp": "寛大な、甘い(形容詞)",
              "why": "be の後ろに置ける形容詞なので形で選びたくなるが、「路上駐車は寛大ではない」となり意味が通らない。"
            }
          ]
        },
        {
          "no": 137,
          "correct": "空所の前の【5】は「日によっては数時間断水することがある」、後ろの【6】は「~、飲料水を何本か置いておくことを勧める」。(D)「影響を受けるお宅には前日にお知らせします」を入れると、断水の話を受けて「いつ止まるかは前日に知らせる」と案内し、【6】の住民側の備えへ続く。affected homes「影響を受ける家」は、【5】の断水の影響を受ける家を指している。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "先週の説明会にご出席いただき、ありがとうございました。",
              "why": "市からの手紙らしい一文だが、本文に説明会の話は無く、断水の話の間に入る理由が無い。"
            },
            {
              "label": "B",
              "jp": "水道料金の請求書は月末に郵送されます。",
              "why": "【5】の Water と同じ語で誘うが、料金の請求は断水への備えとつながらない。"
            },
            {
              "label": "C",
              "jp": "この通りが最後に修理されたのは20年以上前です。",
              "why": "工事の理由として【1】の近くなら置けるが、断水の話と【6】の飲料水の勧めの間に入ると流れが切れる。"
            },
            {
              "label": "D",
              "jp": "影響を受けるお宅には前日にお知らせします。"
            }
          ]
        },
        {
          "no": 138,
          "correct": "空所の前は(137)で入った「影響を受ける家には前日に知らせる」、後ろは「家に飲料水を何本か置いておくことを勧める」。どちらも【5】の断水に備えるための案内で、後ろは市からの連絡に加えて住民ができる備えを足している。In addition「加えて」を入れると、前日の連絡と水の備えが並び、自然につながる。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "加えて"
            },
            {
              "label": "B",
              "jp": "対照的に",
              "why": "2つの物事の違いを比べるときの語。前日の連絡と水の備えはどちらも断水への対策で、比べて違いを示す関係ではない。"
            },
            {
              "label": "C",
              "jp": "そうでなければ",
              "why": "「前日に知らせる。そうでなければ水を置いておくことを勧める」となり、市が知らせないことが前提の文になってしまう。"
            },
            {
              "label": "D",
              "jp": "しかし",
              "why": "前後は対立していない。前日に知らせることと、水を備えておく勧めは同じ方向の話。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-139-142",
      "bodyEn": "FOR IMMEDIATE RELEASE\nContact: Tara Wiley, 402-555-0148\n\nOMAHA (June 2)—【1】The Westview Community Center will open its newly §139§ kitchen to the public on June 20. 【2】The project was paid for by local businesses and a grant from the city.\n\n【3】Beginning in July, the kitchen §140§ evening cooking classes for adults and weekend classes for families. 【4】Several local restaurant owners have agreed to teach them. 【5】Classes are free for center members, and nonmembers pay a small §141§.\n\n【6】A full schedule will be posted on the center's Web site on June 15. §142§ 【7】Class sizes are limited to twelve people, so early sign-up is recommended.",
      "bodyJp": "即時発表\n連絡先: Tara Wiley 402-555-0148\n\nオマハ(6月2日)――【1】Westview コミュニティーセンターは、新しく§139§キッチンを6月20日に一般公開する。【2】この事業の費用は、地元企業と市からの助成金でまかなわれた。\n\n【3】7月から、そのキッチンでは大人向けの夜の料理教室と、家族向けの週末の教室を§140§。【4】地元のレストランのオーナー数人が講師を引き受けている。【5】教室はセンターの会員は無料で、非会員は少額の§141§を払う。\n\n【6】全日程は6月15日にセンターのウェブサイトに掲載される。§142§ 【7】各教室の定員は12人なので、早めの申し込みが勧められている。",
      "gloss": [
        {
          "w": "for immediate release",
          "m": "即時発表(報道資料の決まり文句)"
        },
        {
          "w": "renovate",
          "m": "改装する"
        },
        {
          "w": "pay for ~",
          "m": "~の費用を払う"
        },
        {
          "w": "grant",
          "m": "助成金"
        },
        {
          "w": "host",
          "m": "主催する、開く"
        },
        {
          "w": "nonmember",
          "m": "非会員"
        },
        {
          "w": "post",
          "m": "(ウェブサイトに)掲載する"
        },
        {
          "w": "be limited to ~",
          "m": "~に限られる"
        },
        {
          "w": "sign-up",
          "m": "申し込み、登録"
        }
      ],
      "questions": [
        {
          "no": 139,
          "correct": "選択肢は renovate の派生語と変化形。空所は its newly ------- kitchen の中にあり、副詞 newly「新しく」に修飾されながら kitchen を前から説明する語が入る。キッチンは改装される側なので、受け身の意味を持つ過去分詞 renovated が合い、「新しく改装されたキッチン」となる。【2】の「この事業の費用は地元企業と市の助成金でまかなわれた」とも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "改装(名詞)",
              "why": "名詞を並べて renovation kitchen とする形を思い浮かべると誘われるが、副詞 newly は名詞を修飾できない。"
            },
            {
              "label": "B",
              "jp": "改装する(動詞)",
              "why": "動詞の原形は名詞の前に置いて修飾できない。"
            },
            {
              "label": "C",
              "jp": "改装された(過去分詞)"
            },
            {
              "label": "D",
              "jp": "改装している(現在分詞)",
              "why": "「改装しているキッチン」となり、キッチンが改装する側になってしまう。"
            }
          ]
        },
        {
          "no": 140,
          "correct": "選択肢は動詞 host のさまざまな形。【3】は Beginning in July「7月から」で始まり、発表の日付は6月2日。これから先のことを言っているので、未来を表す will host が合う。【1】のとおりキッチンの公開も6月20日で、まだ教室は始まっていない。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "開いていた(過去進行形)",
              "why": "過去の出来事になり、7月から始まる話と合わない。"
            },
            {
              "label": "B",
              "jp": "開いた(過去形)",
              "why": "過去の出来事になり、7月から始まる話と合わない。"
            },
            {
              "label": "C",
              "jp": "開いてきた(現在完了)",
              "why": "既に開いてきたことになるが、【1】のとおりキッチンの公開は6月20日で、まだ教室は開かれていない。"
            },
            {
              "label": "D",
              "jp": "開く(未来)"
            }
          ]
        },
        {
          "no": 141,
          "correct": "空所を含む【5】は「教室はセンターの会員は無料で、非会員は少額の~を払う」。会員の「無料」と対比して、非会員が教室に参加するために払うものが入る。fee「料金」を入れると「非会員は少額の料金を払う」となり、意味が通る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "貸付金",
              "why": "pay と結びつく語(返済する)だが、教室の参加者が払うものではない。"
            },
            {
              "label": "B",
              "jp": "賃金",
              "why": "雇い主が働く人に払うもの。【4】の講師に払うお金と混同すると選んでしまうが、払うのは参加する非会員。"
            },
            {
              "label": "C",
              "jp": "予算",
              "why": "small budget とは言えるが、予算は組むもので、「予算を払う」とは言わない。"
            },
            {
              "label": "D",
              "jp": "料金"
            }
          ]
        },
        {
          "no": 142,
          "correct": "空所の前の【6】は「全日程は6月15日にウェブサイトに掲載される」、後ろの【7】は「定員は12人なので、早めの申し込みが勧められる」。(A)「全ての教室の申し込みも、そのときに始まります」を入れると、then が【6】の6月15日を指し、日程の掲載と同時に申し込みも始まる→定員があるので早めに申し込んで、と sign-up の話へつながる。also も「日程の掲載に加えて」の意味で働く。よって、(A)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "全ての教室の申し込みも、そのときに始まります。"
            },
            {
              "label": "B",
              "jp": "そのキッチンは、センターが開設されたときに建てられました。",
              "why": "【1】の kitchen と同じ語で誘うが、建てられた時期の話は、日程と申し込みの話の間に入る理由が無い。"
            },
            {
              "label": "C",
              "jp": "会員は毎年会員証を更新しなければなりません。",
              "why": "【5】の members と同じ語で誘うが、日程の掲載と申し込みの話につながらない。"
            },
            {
              "label": "D",
              "jp": "レストランのオーナーには市から報酬が支払われます。",
              "why": "【4】の restaurant owners と同じ語で誘うが、【6】と【7】の日程・申し込みの流れを切ってしまう。"
            }
          ]
        }
      ]
    },
    {
      "key": "p6-143-146",
      "bodyEn": "https://www.widereachrecruiting.com/employers\nHome | For Job Seekers | For Employers | Contact Us\n\n【1】Finding the right people takes time. §143§ 【2】That is where Wide Reach Recruiting can help. 【3】Since 2009, we have placed more than 3,000 workers with employers in the Sacramento area.\n\n【4】Our recruiters first meet with you to learn about the position and your workplace. 【5】They then §144§ every candidate through interviews and skills tests. 【6】§145§, you will meet only applicants who truly match your needs.\n\n【7】Our fees are among the most §146§ in the region, and there is no charge until you hire someone. To get started, fill out the short form on our Contact Us page.",
      "bodyJp": "https://www.widereachrecruiting.com/employers\nホーム | 求職者の方へ | 採用企業の方へ | お問い合わせ\n\n【1】ふさわしい人材を見つけるには時間がかかります。§143§ 【2】そこで、Wide Reach Recruiting がお役に立ちます。【3】2009年以来、当社はサクラメント地域の雇用主のもとに3,000人以上の働き手を紹介してきました。\n\n【4】当社の採用担当者は、まずお客様とお会いして、その職と職場について伺います。【5】それから、全ての候補者を面接と技能テストで§144§。【6】§145§、お客様は本当にご要望に合う応募者だけにお会いいただけます。\n\n【7】当社の手数料は地域で最も§146§部類に入り、採用が決まるまで料金はかかりません。始めるには、お問い合わせページの短いフォームにご記入ください。",
      "gloss": [
        {
          "w": "recruiting",
          "m": "人材紹介、採用"
        },
        {
          "w": "That is where ~",
          "m": "そこで~する、そういうときこそ~",
          "star": "★ 直前に述べた困りごとを受けて、自社の出番を示す言い方"
        },
        {
          "w": "place A with B",
          "m": "A(人)を B(雇用主)に就職させる"
        },
        {
          "w": "recruiter",
          "m": "採用担当者"
        },
        {
          "w": "candidate",
          "m": "候補者"
        },
        {
          "w": "screen",
          "m": "選考する、ふるいにかける",
          "star": "★ 名詞「画面」の意味が有名だが、人事では「選考する」"
        },
        {
          "w": "competitive",
          "m": "(料金が)他に負けない、手ごろな"
        },
        {
          "w": "charge",
          "m": "料金"
        }
      ],
      "questions": [
        {
          "no": 143,
          "correct": "空所は【1】「ふさわしい人を見つけるには時間がかかる」と【2】「そこで当社がお役に立てる」の間にある。That is where ~ は、直前に述べた困りごとを受けて「そこで~が役に立つ」と言う形。(C)「多くの小さな会社にとって、その時間は限られています」を入れると、that time が【1】の「人探しにかかる時間」を受け、「その時間が無い」という困りごと→だから当社が手伝う、と流れる。採用企業向け(For Employers)のページであることにも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "多くの求職者は在宅で働くことを好みます。",
              "why": "ページは採用企業向けで、求職者の好みは【2】の That が受ける困りごとにならない。"
            },
            {
              "label": "B",
              "jp": "履歴書をお送りいただき、ありがとうございます。",
              "why": "人材紹介会社から連想される文だが、求職者に向けた言葉で、採用企業向けのページに合わない。"
            },
            {
              "label": "C",
              "jp": "多くの小さな会社にとって、その時間は限られています。"
            },
            {
              "label": "D",
              "jp": "当社の事務所は月曜日から金曜日まで開いています。",
              "why": "営業日の案内は、【2】の That が受ける困りごとにならない。"
            }
          ]
        },
        {
          "no": 144,
          "correct": "選択肢は全て動詞の原形。【5】は「それから全ての候補者を面接と技能テストで~する」。【6】で「その結果、お客様は本当に要望に合う応募者だけに会える」と続くので、面接やテストで候補者をふるいにかける意味の screen「選考する」が入る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "報いる、褒美を与える",
              "why": "面接やテストは候補者に褒美を出すためのものではなく、要望に合う人だけが残るという【6】にもつながらない。"
            },
            {
              "label": "B",
              "jp": "異動させる",
              "why": "社内の配置換えに使う語。まだ雇っていない候補者を面接で異動させることはできない。"
            },
            {
              "label": "C",
              "jp": "昇進させる、宣伝する",
              "why": "人事の話から連想されるが、まだ雇われていない候補者を昇進させることはない。"
            },
            {
              "label": "D",
              "jp": "選考する"
            }
          ]
        },
        {
          "no": 145,
          "correct": "空所の前は【5】「全ての候補者を面接と技能テストで選考する」、後ろは「お客様は本当に要望に合う応募者だけに会える」。選考した結果として合う人だけが残る、という原因と結果の関係なので、As a result「その結果」が入る。よって、(D)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "対照的に",
              "why": "2つの物事の違いを比べる語。選考することと合う人だけに会えることは、比べて違いを示す関係ではない。"
            },
            {
              "label": "B",
              "jp": "そうでなければ",
              "why": "「選考しなければ合う人だけに会える」となり、意味が逆になる。"
            },
            {
              "label": "C",
              "jp": "それでも",
              "why": "前の内容から予想されることと逆のことを言うときの語。全候補者を選考したのだから、合う人だけに会えるのは予想どおりの結果で、逆接でつなぐ関係ではない。"
            },
            {
              "label": "D",
              "jp": "その結果"
            }
          ]
        },
        {
          "no": 146,
          "correct": "選択肢は compete の派生語と変化形。空所は Our fees are among the most ------- の形で、the most の後ろ、be動詞の補語になる位置なので形容詞が入る。competitive は料金について使うと「他社に負けない、手ごろな」の意味。「当社の手数料は地域で最も手ごろな部類だ」となり、後半の「採用が決まるまで料金はかからない」とも合う。よって、(C)が正解。",
          "choices": [
            {
              "label": "A",
              "jp": "競争(名詞)",
              "why": "the most の後ろに名詞を置いても「最も~な」にならず、「手数料=競争」となって意味が通らない。"
            },
            {
              "label": "B",
              "jp": "競争して(副詞)",
              "why": "副詞は be動詞の補語になれない。"
            },
            {
              "label": "C",
              "jp": "他に負けない、手ごろな(形容詞)"
            },
            {
              "label": "D",
              "jp": "競争する(動詞)",
              "why": "the most の後ろに動詞の原形は置けない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-147-148",
      "bodyEn": "Wayne County Recycling Center\nPart-Time Site Attendant\n\n【1】Wayne County Recycling Center is looking for a part-time site attendant to work on Saturdays and Sundays from 7:30 A.M. to 3:30 P.M.\n\nDuties: 【2】The attendant directs residents to the correct drop-off areas and checks that their materials are properly sorted. 【3】The attendant also records the weight of each truckload that arrives from local businesses.\n\nRequirements: 【4】Applicants must be able to lift 50 pounds and work outdoors in all weather. 【5】Experience with spreadsheets is helpful but not essential, since full training will be provided.\n\n【6】The position pays $18.50 per hour. 【7】To apply, visit www.waynecountyrecycles.org/jobs by May 30.",
      "bodyJp": "Wayne County Recycling Center\nパートタイムの現場係\n\n【1】Wayne County Recycling Center では、土曜と日曜の午前7時30分から午後3時30分まで働く、パートタイムの現場係を募集しています。\n\n職務: 【2】現場係は、住民を正しい持ち込み場所へ案内し、持ち込まれた資源が正しく分別されているかを確認します。【3】また、地元の事業者から届くトラック1台ごとの重量を記録します。\n\n応募条件: 【4】50ポンドの物を持ち上げられ、どんな天候でも屋外で働けることが必要です。【5】表計算ソフトの経験があれば役立ちますが、研修をすべて行いますので必須ではありません。\n\n【6】時給は18.50ドルです。【7】応募は5月30日までに www.waynecountyrecycles.org/jobs から行ってください。",
      "gloss": [
        {
          "w": "site attendant",
          "m": "現場係、係員"
        },
        {
          "w": "drop-off area",
          "m": "持ち込み場所"
        },
        {
          "w": "sort",
          "m": "~を分別する"
        },
        {
          "w": "truckload",
          "m": "トラック1台分の積み荷"
        },
        {
          "w": "essential",
          "m": "不可欠な、必須の"
        },
        {
          "w": "provide",
          "m": "~を提供する"
        }
      ],
      "questions": [
        {
          "no": 147,
          "questionJp": "第2段落・1行目にある \"directs\" に最も意味が近いのは",
          "correct": "【2】の The attendant directs residents to the correct drop-off areas は、「現場係が住民を正しい持ち込み場所へ directs する」という文。目的語が residents(住民)で、後ろに to the correct drop-off areas(正しい場所へ)と行き先が続くので、「~を案内する、導く」という意味だと分かる。最も近いのは guides「~を案内する」。よって、(A)が正解。 direct A to B「AをBへ案内する」",
          "choices": [
            {
              "label": "A",
              "jp": "~を案内する"
            },
            {
              "label": "B",
              "jp": "~に話しかける、~に宛てる",
              "why": "address は「(人)に話しかける」「(手紙を)宛てる」。direct にも「(言葉を)向ける」という意味があるのでつられやすいが、住民を場所へ連れて行く話には合わない。"
            },
            {
              "label": "C",
              "jp": "~を制作する",
              "why": "direct a film「映画を監督する」から連想させる誤り。ここの目的語は residents で、何かを作る話ではない。"
            },
            {
              "label": "D",
              "jp": "~を管理する",
              "why": "director「責任者」から「管理する」を連想させる誤り。現場係は住民を置き場へ案内する係で、住民を管理するのではない。"
            }
          ]
        },
        {
          "no": 148,
          "questionJp": "この職について何が示されているか。",
          "correct": "【5】に full training will be provided「研修をすべて行う」とある。表計算ソフトの経験がなくてもよい理由として、採用された人には研修があると述べている。これを The new attendant will be trained と言い換えている。よって、(D)が正解。 provide「~を提供する」 essential「必須の」",
          "choices": [
            {
              "label": "A",
              "jp": "勤務は午後に始まる。",
              "why": "【1】に from 7:30 A.M. とあり、朝7時30分から始まる。3:30 P.M. は終わる時刻。"
            },
            {
              "label": "B",
              "jp": "仕事は主に屋内で行われる。",
              "why": "【4】に work outdoors in all weather とあり、どんな天候でも屋外で働く仕事。"
            },
            {
              "label": "C",
              "jp": "係員はトラックを運転する。",
              "why": "truckload は【3】で、地元の事業者から届くトラックの重さを記録する話。運転するのは事業者の側。"
            },
            {
              "label": "D",
              "jp": "新しく入る係員は研修を受ける。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-149-150",
      "bodyEn": "Chris Yamamoto (4:05 P.M.)\n【1】The delivery from our supplier just came. 【2】Only six bags of the large-breed dog food were in it.\n\nMei Watson (4:07 P.M.)\n【3】We ordered twenty. Was there a note?\n\nChris Yamamoto (4:08 P.M.)\n【4】It says the rest are on back order until next Thursday.\n\nMei Watson (4:10 P.M.)\n【5】Ms. Woods is picking up four of them tomorrow. She buys that size every month.\n\nChris Yamamoto (4:11 P.M.)\n【6】I'll set four aside for her now.\n\nMei Watson (4:12 P.M.)\nThanks. 【7】Please also put a sign on the shelf with the date of the next delivery.\n\nChris Yamamoto (4:14 P.M.)\n【8】Should I take the other two out to the floor?\n\nMei Watson (4:15 P.M.)\n【9】Leave those in the back. 【10】The new cat beds need the shelf space more.",
      "bodyJp": "Chris Yamamoto (午後4時05分)\n【1】仕入れ先からの配送が今届きました。【2】大型犬用のドッグフードは6袋しか入っていませんでした。\n\nMei Watson (午後4時07分)\n【3】20袋注文しましたよね。メモは入っていましたか?\n\nChris Yamamoto (午後4時08分)\n【4】残りは来週の木曜日まで入荷待ちだと書いてあります。\n\nMei Watson (午後4時10分)\n【5】Woods さんが明日そのうち4袋を取りに来ます。毎月そのサイズを買っていく方です。\n\nChris Yamamoto (午後4時11分)\n【6】今のうちに4袋を取り置きしておきます。\n\nMei Watson (午後4時12分)\nありがとう。【7】棚には、次の入荷日を書いた貼り紙もお願いします。\n\nChris Yamamoto (午後4時14分)\n【8】残りの2袋は売り場に出しましょうか?\n\nMei Watson (午後4時15分)\n【9】それは奥に置いておいて。【10】新しい猫用ベッドのほうが棚のスペースを必要としているから。",
      "gloss": [
        {
          "w": "supplier",
          "m": "仕入れ先"
        },
        {
          "w": "large-breed",
          "m": "大型犬種の"
        },
        {
          "w": "on back order",
          "m": "入荷待ちで、取り寄せ中で"
        },
        {
          "w": "set aside",
          "m": "~を取っておく"
        },
        {
          "w": "the floor",
          "m": "売り場"
        },
        {
          "w": "shelf space",
          "m": "棚の場所"
        }
      ],
      "questions": [
        {
          "no": 149,
          "questionJp": "書き手たちはどんな業種で働いていると考えられるか。",
          "correct": "【2】で大型犬用のドッグフードの配送が届いたと書き、【5】では客の Woods さんが毎月それを買っていくと書いている。さらに【10】で、棚に新しい猫用ベッドを並べたいと言っている。犬の餌や猫のベッドを仕入れて客に売っているので、ペット用品店だと分かる。よって、(C)が正解。 large-breed「大型犬種の」",
          "choices": [
            {
              "label": "A",
              "jp": "配送業者",
              "why": "【1】の delivery は、仕入れ先から店に届いた荷物のこと。書き手たちは荷物を受け取る側である。"
            },
            {
              "label": "B",
              "jp": "看板店",
              "why": "sign は【7】で、棚に次の入荷日を知らせる貼り紙を出す話。看板を作って売る店ではない。"
            },
            {
              "label": "C",
              "jp": "ペット用品店"
            },
            {
              "label": "D",
              "jp": "家具店",
              "why": "【10】の cat beds や shelf から家具を連想させる誤り。ベッドは猫用で、店が扱う商品の一つにすぎない。"
            }
          ]
        },
        {
          "no": 150,
          "questionJp": "午後4時15分に、Watsonさんは \"Leave those in the back\" という発言で、何を意図していると考えられるか。",
          "correct": "届いたドッグフードは【2】で6袋。そのうち4袋は【6】で Woods さんのために取り置くので、残りは2袋になる。【8】で Yamamoto さんが「残りの2袋は売り場に出そうか」と尋ね、Watson さんが【9】で「それは奥に置いておいて」と答えている。those は the other two(残りの2袋)を指し、店頭にはまだ並べないという意味。理由は【10】で、棚は新しい猫用ベッドに使いたいから。take ... out to the floor「売り場に出す」を、選択肢では be displayed と言い換えている。よって、(B)が正解。 the floor「売り場」 display「~を陳列する」",
          "choices": [
            {
              "label": "A",
              "jp": "貼り紙は倉庫にしまっておくべきだ。",
              "why": "sign は【7】で、棚に出すよう頼んでいる物。奥にしまう物ではない。"
            },
            {
              "label": "B",
              "jp": "2袋はまだ陳列すべきではない。"
            },
            {
              "label": "C",
              "jp": "客の注文品は移すべきだ。",
              "why": "Woods さんの4袋は【6】で取り置き済み。those はそれ以外の2袋を指す。"
            },
            {
              "label": "D",
              "jp": "猫用ベッドの一部を返品すべきだ。",
              "why": "猫用ベッドは【10】で、棚に並べたい物として出てくる。返す話ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-151-152",
      "bodyEn": "Waverly Gallery\n214 Royal Street, New Orleans, LA 70130\n\nJune 3\n\nDear Mr. Yeo,\n\n【1】Thank you for agreeing to lend us three paintings by Ruth Winslow for our summer exhibition. 【2】Our staff will collect them from your home on June 20, and we will return them on September 15, after the exhibition closes. 【3】The paintings will be fully insured from the moment they leave your home until they are back on your walls.\n\n【4】As you requested, the labels beside them will read \"From the collection of Daniel Yeo.\" 【5】I have also enclosed two invitations to the opening reception on July 1. 【6】Please let me know by June 24 whether you will be able to attend.\n\nSincerely,\n\nAnna Weiss\nExhibitions Manager",
      "bodyJp": "Waverly Gallery\n214 Royal Street, New Orleans, LA 70130\n\n6月3日\n\nYeo 様\n\n【1】当館の夏の展覧会のために、Ruth Winslow の絵画3点を貸し出すことにご同意いただき、ありがとうございます。【2】6月20日に当館のスタッフがご自宅まで作品を受け取りに伺い、展覧会が終わったあとの9月15日にお返しします。【3】作品には、ご自宅を出た時から、ご自宅の壁に戻るまで、全額保険がかけられます。\n\n【4】ご要望どおり、作品の横の説明札には「Daniel Yeo 氏所蔵」と記します。【5】また、7月1日のオープニング・レセプションの招待状を2枚同封しました。【6】ご出席いただけるかどうか、6月24日までにお知らせください。\n\n敬具\n\nAnna Weiss\n展示担当マネージャー",
      "gloss": [
        {
          "w": "lend",
          "m": "~を貸す"
        },
        {
          "w": "collect",
          "m": "~を受け取りに行く、回収する"
        },
        {
          "w": "fully insured",
          "m": "全額保険がかけられた"
        },
        {
          "w": "label",
          "m": "(展示品の)説明札"
        },
        {
          "w": "from the collection of ~",
          "m": "~所蔵の"
        },
        {
          "w": "enclose",
          "m": "~を同封する"
        },
        {
          "w": "opening reception",
          "m": "開幕記念パーティー"
        }
      ],
      "questions": [
        {
          "no": 151,
          "questionJp": "Yeoさんは誰だと考えられるか。",
          "correct": "【1】で、ギャラリーは Yeo さんが Ruth Winslow の絵を3点貸してくれることに礼を述べている。【2】では絵を Yeo さんの自宅から受け取り、【3】では「壁に戻るまで」と書いているので、絵はふだん Yeo さんの家に飾られている。さらに【4】で、説明札に From the collection of Daniel Yeo「Daniel Yeo 氏所蔵」と書くとある。他人の描いた絵を所有しているので、美術品の収集家だと分かる。よって、(B)が正解。 collection「収集品、所蔵品」",
          "choices": [
            {
              "label": "A",
              "jp": "ギャラリーの職員",
              "why": "ギャラリーの職員は手紙を書いた Anna Weiss さんの側。Yeo さんは絵を貸す外部の人である。"
            },
            {
              "label": "B",
              "jp": "美術品の収集家"
            },
            {
              "label": "C",
              "jp": "画家",
              "why": "絵を描いたのは【1】の Ruth Winslow。Yeo さんは絵の持ち主で、描いた人ではない。"
            },
            {
              "label": "D",
              "jp": "保険代理人",
              "why": "【3】の insured から選ばせる誤り。保険をかけるのはギャラリーで、Yeo さんは保険で守られる絵の持ち主。"
            }
          ]
        },
        {
          "no": 152,
          "questionJp": "6月20日に何が起こるか。",
          "correct": "【2】に Our staff will collect them from your home on June 20 とある。them は【1】の three paintings(絵画3点)を指す。collect「受け取りに行く」を be picked up と、paintings を artwork と言い換えている。よって、(C)が正解。 collect「~を回収する、受け取りに行く」 artwork「美術品」",
          "choices": [
            {
              "label": "A",
              "jp": "説明札が印刷される。",
              "why": "説明札は【4】に出てくるが、いつ作るかは書かれていない。"
            },
            {
              "label": "B",
              "jp": "返事の期限が来る。",
              "why": "【6】で返事の期限は June 24。June 20 と数字が近いので取り違えやすい。"
            },
            {
              "label": "C",
              "jp": "美術品が引き取られる。"
            },
            {
              "label": "D",
              "jp": "レセプションが開かれる。",
              "why": "レセプションは【5】で July 1。6月20日は作品を受け取りに行く日。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-153-154",
      "bodyEn": "Language School Adds Online Evening Courses\n\n【1】TORONTO (May 12)—Willis Language School, which has taught English and French to adults downtown for over twenty years, will begin offering its courses online this fall. — [1] —\n\n【2】According to director Julia Weaver, the change came from the students themselves. 【3】\"Many of our learners travel for work,\" she said. 【4】\"They were missing too many lessons.\" — [2] — 【5】The online courses will meet on weekday evenings and will be limited to eight students each.\n\n【6】Classroom lessons will continue at the school's Bay Street location. — [3] — 【7】Students who sign up for both formats will receive a 10 percent discount. — [4] — 【8】Registration opens on June 1 at www.willislanguage.ca.",
      "bodyJp": "語学学校、夜間のオンライン講座を開設\n\n【1】トロント(5月12日)— 20年以上にわたり、ダウンタウンで大人に英語とフランス語を教えてきた Willis Language School は、この秋から講座をオンラインでも提供し始める。— [1] —\n\n【2】校長の Julia Weaver 氏によると、この変更は生徒たち自身から生まれたものだ。【3】「生徒の多くは仕事で出張します」と同氏は話す。【4】「休まなければならないレッスンが多すぎたのです」— [2] — 【5】オンライン講座は平日の夜に行われ、1クラス8人までに限られる。\n\n【6】教室でのレッスンは、Bay Street の校舎で引き続き行われる。— [3] — 【7】両方の形式に申し込んだ生徒は、10パーセントの割引を受けられる。— [4] — 【8】申し込みは6月1日に www.willislanguage.ca で始まる。",
      "gloss": [
        {
          "w": "director",
          "m": "校長、責任者"
        },
        {
          "w": "travel for work",
          "m": "仕事で出張する"
        },
        {
          "w": "miss",
          "m": "~を欠席する、休む"
        },
        {
          "w": "be limited to ~",
          "m": "~に限られる"
        },
        {
          "w": "format",
          "m": "形式"
        },
        {
          "w": "sign up for ~",
          "m": "~に申し込む"
        },
        {
          "w": "registration",
          "m": "申し込み、登録"
        }
      ],
      "questions": [
        {
          "no": 153,
          "questionJp": "Willis Language Schoolについて何が分かるか。",
          "correct": "【2】で校長は「この変更は生徒たち自身から生まれた」と述べ、【3】【4】で、生徒の多くが仕事で出張し、レッスンを休みすぎていたと理由を説明している。生徒の事情に合わせてオンライン講座を始めるので、生徒のニーズに応えていると言える。came from the students themselves を responding to its students' needs と言い換えている。よって、(C)が正解。 respond to ~「~に応える」",
          "choices": [
            {
              "label": "A",
              "jp": "ダウンタウンの校舎を閉める。",
              "why": "【6】に Classroom lessons will continue at the school's Bay Street location とあり、教室の授業は続く。オンラインは追加である。"
            },
            {
              "label": "B",
              "jp": "新しい講師を8人雇った。",
              "why": "eight は【5】で、オンライン講座1クラスの人数の上限。講師の数ではない。"
            },
            {
              "label": "C",
              "jp": "生徒のニーズに応えている。"
            },
            {
              "label": "D",
              "jp": "最近フランス語を教え始めた。",
              "why": "【1】に for over twenty years とあり、英語とフランス語は20年以上前から教えている。新しいのは教え方のほう。"
            }
          ]
        },
        {
          "no": 154,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「Weaver 氏は、新しい形式がこの問題を解決すると考えている。」",
          "correct": "挿入文の this problem は、直前に何か困ったことが書かれていることを前提とする。【4】の They were missing too many lessons(休むレッスンが多すぎた)のあとの[2]に入れると、this problem が「出張でレッスンを休んでしまうこと」を指し、the new format はオンライン講座のことになる。続く【5】でオンライン講座の中身を説明する流れにもつながる。よって、(B)が正解。 format「形式」 solve「~を解決する」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]の前はオンライン講座を始めるという知らせだけで、まだ問題が出てきていない。this problem が何を指すか分からない。"
            },
            {
              "label": "B",
              "jp": "[2]"
            },
            {
              "label": "C",
              "jp": "[3]",
              "why": "[3]の前の【6】は教室の授業が続くという話で、困りごとではない。"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]の前の【7】は割引の話。割引は問題ではないので、this problem が指すものがない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-155-157",
      "bodyEn": "To: All Customer Service Staff\nFrom: Elena Wise, Customer Service Manager\nDate: October 6\nRe: Meter replacement\n\n【1】Next month, Waco Water Utilities will begin replacing the water meters at about 4,000 homes in the northern part of the city. 【2】The new meters send readings to our office automatically, so our staff will no longer need to visit each home.\n\n【3】Customers will receive a letter two weeks before the work is done at their homes, and many of them will probably call you. 【4】Please assure them that the work is free and takes less than an hour. 【5】Water service will be turned off during that time, however.\n\n【6】Tom Whitney in the engineering department has prepared answers to the questions we expect to hear most often. 【7】They will be posted on the shared drive by Friday. 【8】Please read them before the first letters are mailed on October 20.",
      "bodyJp": "宛先: 顧客サービス部の全スタッフ\n差出人: Elena Wise、顧客サービス部長\n日付: 10月6日\n件名: メーターの交換\n\n【1】来月、Waco Water Utilities は市の北部にある約4,000戸の水道メーターの交換を始めます。【2】新しいメーターは検針値を自動的に当社の事務所へ送るので、スタッフが一軒一軒を訪問する必要はなくなります。\n\n【3】お客様には工事の2週間前に手紙が届き、多くの方が皆さんに電話をかけてくるでしょう。【4】工事は無料で、1時間もかからないことを伝えて安心させてください。【5】ただし、その間は水道が止まります。\n\n【6】技術部の Tom Whitney さんが、最も多く寄せられると予想される質問への回答を用意しました。【7】それは金曜日までに共有ドライブに掲載されます。【8】最初の手紙が発送される10月20日より前に、目を通しておいてください。",
      "gloss": [
        {
          "w": "meter",
          "m": "(水道などの)メーター"
        },
        {
          "w": "reading",
          "m": "検針値、計器の数値"
        },
        {
          "w": "automatically",
          "m": "自動的に"
        },
        {
          "w": "no longer",
          "m": "もはや~ない"
        },
        {
          "w": "assure",
          "m": "~に請け合う、安心させる"
        },
        {
          "w": "shared drive",
          "m": "共有ドライブ"
        },
        {
          "w": "engineering department",
          "m": "技術部"
        }
      ],
      "questions": [
        {
          "no": 155,
          "questionJp": "このメモの目的は何か。",
          "correct": "メモは顧客サービス部のスタッフ宛て。【3】で、お客様に手紙が届くと many of them will probably call you(多くが電話をかけてくる)と予告し、【4】【5】で電話で伝える内容を指示し、【6】【8】で想定質問への回答を読んでおくよう求めている。全体として、客からの電話に備えさせるためのメモである。よって、(D)が正解。 assure「~に請け合う、安心させる」",
          "choices": [
            {
              "label": "A",
              "jp": "スタッフに客の家を訪問するよう頼むこと",
              "why": "【2】に our staff will no longer need to visit each home とあり、逆に訪問は不要になる。"
            },
            {
              "label": "B",
              "jp": "新しい技術者を紹介すること",
              "why": "【6】の Tom Whitney さんは回答を用意した人として出てくるだけ。新しく入った人だとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "水道料金の値上げを知らせること",
              "why": "料金の話は無い。【4】で、工事は free「無料」だと伝えるよう言っている。"
            },
            {
              "label": "D",
              "jp": "スタッフに客からの電話への準備をさせること"
            }
          ]
        },
        {
          "no": 156,
          "questionJp": "新しいメーターについて何が示されているか。",
          "correct": "【2】に The new meters send readings to our office automatically, so our staff will no longer need to visit each home とある。数値が自動で送られるので、検針員が家まで読みに行かなくてよい。これを do not need to be read in person「じかに読みに行く必要がない」と言い換えている。よって、(B)が正解。 reading「検針値」 in person「じかに、本人が出向いて」",
          "choices": [
            {
              "label": "A",
              "jp": "取り付けに2週間かかる。",
              "why": "two weeks は【3】で、工事の2週間前に手紙が届くという話。工事そのものは【4】で less than an hour。"
            },
            {
              "label": "B",
              "jp": "じかに数値を読みに行く必要がない。"
            },
            {
              "label": "C",
              "jp": "市全体に取り付けられる。",
              "why": "【1】に in the northern part of the city とあり、対象は市の北部だけ。"
            },
            {
              "label": "D",
              "jp": "客にわずかな料金がかかる。",
              "why": "【4】で、工事は free「無料」だと伝えるよう指示している。"
            }
          ]
        },
        {
          "no": 157,
          "questionJp": "共有ドライブに何が掲載されるか。",
          "correct": "【6】で Tom Whitney さんが想定質問への回答を用意したと述べ、【7】で They will be posted on the shared drive とある。They は Whitney さんが用意した回答を指す。これを Material prepared by Mr. Whitney と言い換えている。よって、(A)が正解。 post「~を掲載する」",
          "choices": [
            {
              "label": "A",
              "jp": "Whitneyさんが用意した資料"
            },
            {
              "label": "B",
              "jp": "北部地域の地図",
              "why": "northern は【1】の工事の範囲として出てくるだけ。地図を載せるとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "取り付けの予定表",
              "why": "日程は【3】の手紙でお客様に知らされる。共有ドライブに載るのは質問への回答である。"
            },
            {
              "label": "D",
              "jp": "客への手紙",
              "why": "手紙は【3】【8】で客に郵送される物。共有ドライブに載るのは回答のほうで、10月20日の発送前に読んでおく物。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-158-160",
      "bodyEn": "The Yale Street Hotel, Seattle\nGuest Comment Card\nPlease leave this card at the front desk. Our manager reads every one.\n\nName: Kofi Yeboah\nRoom: 812\nDates of stay: April 7-10\n\n【1】The room was clean and quiet, and the view of the harbor was wonderful. 【2】I was in town to give a talk at the medical conference across the street, so the location could not have been better. 【3】When my own laptop stopped working, Ms. Waters at the front desk kindly lent me one of the hotel's. 【4】Please thank her for me.\n\n【5】My only complaint is about the business center. 【6】The printer there was not working on two mornings, and I had to print my slides at a copy shop. 【7】I will be back for the same event next year, and I hope it will be fixed by then!",
      "bodyJp": "The Yale Street Hotel、シアトル\nお客様ご意見カード\nこのカードはフロントにお預けください。支配人がすべて拝見します。\n\nお名前: Kofi Yeboah\nお部屋: 812\nご滞在日: 4月7日~10日\n\n【1】部屋は清潔で静かで、港の眺めがすばらしかったです。【2】通りの向かいで開かれた医学会議で講演をするために来ていたので、これ以上ない立地でした。【3】自分のノートパソコンが動かなくなったとき、フロントの Waters さんが親切にもホテルのものを1台貸してくれました。【4】私からのお礼を伝えてください。\n\n【5】唯一の不満はビジネスセンターです。【6】そこのプリンターが2日の朝に使えず、スライドをコピー店で印刷しなければなりませんでした。【7】来年も同じ催しで来ますので、それまでに直っていることを願います!",
      "gloss": [
        {
          "w": "give a talk",
          "m": "講演する"
        },
        {
          "w": "could not have been better",
          "m": "これ以上よいことはありえなかった、最高だった"
        },
        {
          "w": "lend",
          "m": "~を貸す"
        },
        {
          "w": "business center",
          "m": "ビジネスセンター(ホテル内の事務作業用の部屋)"
        },
        {
          "w": "complaint",
          "m": "不満、苦情"
        },
        {
          "w": "copy shop",
          "m": "コピー店"
        }
      ],
      "questions": [
        {
          "no": 158,
          "questionJp": "Yeboahさんは誰だと考えられるか。",
          "correct": "【2】に I was in town to give a talk at the medical conference とある。会議で講演をするために町に来ていたので、会議の講演者だと分かる。【6】で印刷しようとしていた slides も、講演で使う資料である。give a talk を conference speaker と言い換えている。よって、(D)が正解。 give a talk「講演する」",
          "choices": [
            {
              "label": "A",
              "jp": "フロント係",
              "why": "フロント係は【3】の Waters さん。Yeboah さんは部屋番号と滞在日を書いている宿泊客。"
            },
            {
              "label": "B",
              "jp": "コピー店の店主",
              "why": "copy shop は【6】で、プリンターが使えずにスライドを印刷しに行った先。"
            },
            {
              "label": "C",
              "jp": "ホテルの支配人",
              "why": "manager は見出しの「支配人がすべて読む」に出てくる語で、カードを読む側。書いた Yeboah さんではない。"
            },
            {
              "label": "D",
              "jp": "会議の講演者"
            }
          ]
        },
        {
          "no": 159,
          "questionJp": "WatersさんはYeboahさんに何をしたか。",
          "correct": "【3】に When my own laptop stopped working, Ms. Waters at the front desk kindly lent me one of the hotel's とある。one of the hotel's は、ホテルのノートパソコンのうちの1台。lent me を provided him with と、laptop を computer と言い換えている。よって、(A)が正解。 lend「~を貸す」",
          "choices": [
            {
              "label": "A",
              "jp": "彼にコンピューターを用意した。"
            },
            {
              "label": "B",
              "jp": "プリンターを修理した。",
              "why": "プリンターは【6】で使えなかったと書かれ、【7】でも来年までに直っていてほしいと言っている。まだ直っていない。"
            },
            {
              "label": "C",
              "jp": "もっと静かな部屋に移した。",
              "why": "【1】の quiet は、最初の部屋の感想。部屋を替えた話はない。"
            },
            {
              "label": "D",
              "jp": "スライドを印刷した。",
              "why": "【6】で、スライドは Yeboah さん自身がコピー店で印刷している。"
            }
          ]
        },
        {
          "no": 160,
          "questionJp": "Yeboahさんは何が直されることを望んでいるか。",
          "correct": "【5】で唯一の不満はビジネスセンターだと書き、【6】でそこのプリンターが2日の朝に使えなかったと説明している。【7】の I hope it will be fixed by then の it は、この使えなかったプリンターを指す。よって、(D)が正解。 complaint「不満」 fix「~を直す」",
          "choices": [
            {
              "label": "A",
              "jp": "会議の日程",
              "why": "【7】の the same event は会議のことだが、来年また来るという話に出てくるだけ。直してほしいのは会議ではない。"
            },
            {
              "label": "B",
              "jp": "部屋からの眺め",
              "why": "【1】で港の眺めは wonderful とほめている。"
            },
            {
              "label": "C",
              "jp": "自分のノートパソコン",
              "why": "【3】でノートパソコンも動かなくなったが、ホテルのものを借りて済ませている。【7】の it は直前のプリンターを指す。"
            },
            {
              "label": "D",
              "jp": "プリンターの不具合"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-161-163",
      "bodyEn": "Wide Open Rentals\nVehicle Choices at Salt Lake City International Airport\n\n| Class | Example | Seats | Daily rate |\n| Economy | Compact hatchback | 4 | $39 |\n【1】| Standard | Midsize sedan | 5 | $52 |\n| SUV | Four-wheel-drive SUV | 7 | $78 |\n| Van | Passenger van | 12 | $115 |\n\n【2】All rentals include unlimited mileage and basic insurance. 【3】Ski racks and child seats can be added for $10 per day each. 【4】Those are kept only at our airport location, so please request them when you book. 【5】Customers who return a vehicle to a different location pay a one-time fee of $50.\n\n【6】Drivers must be at least 21 years old, and a fee of $15 per day applies to drivers under 25. 【7】Vehicles returned with less than a full tank will be charged for fuel at the current rate.",
      "bodyJp": "Wide Open Rentals\nソルトレイクシティ国際空港でお選びいただける車\n\n| クラス | 車種の例 | 座席数 | 1日の料金 |\n| エコノミー | 小型ハッチバック | 4 | 39ドル |\n【1】| スタンダード | 中型セダン | 5 | 52ドル |\n| SUV | 四輪駆動SUV | 7 | 78ドル |\n| バン | 乗用バン | 12 | 115ドル |\n\n【2】すべてのレンタルに、走行距離無制限と基本保険が含まれます。【3】スキーラックとチャイルドシートは、それぞれ1日10ドルで追加できます。【4】これらは空港の店舗にしか置いていないため、ご予約の際にお申し込みください。【5】別の店舗で車を返却されるお客様には、1回につき50ドルの料金がかかります。\n\n【6】運転者は21歳以上である必要があり、25歳未満の運転者には1日15ドルの料金がかかります。【7】燃料が満タンでない状態で返却された車には、その時点の価格で燃料代を請求します。",
      "gloss": [
        {
          "w": "unlimited mileage",
          "m": "走行距離無制限"
        },
        {
          "w": "ski rack",
          "m": "スキーラック(車の屋根にスキー板を積む器具)"
        },
        {
          "w": "child seat",
          "m": "チャイルドシート"
        },
        {
          "w": "book",
          "m": "~を予約する"
        },
        {
          "w": "one-time fee",
          "m": "1回限りの料金"
        },
        {
          "w": "apply to ~",
          "m": "~に適用される"
        },
        {
          "w": "full tank",
          "m": "満タン"
        }
      ],
      "questions": [
        {
          "no": 161,
          "questionJp": "追加の費用として述べられていないものは何か。",
          "correct": "本文で追加料金として挙がっているのは、【3】のチャイルドシートとスキーラック(各1日10ドル)、【5】の別店舗への返却(50ドル)、【6】の25歳未満の運転者(1日15ドル)、【7】の燃料代。一方、走った距離については【2】に All rentals include unlimited mileage とあり、距離は無制限で料金に含まれている。よって、(A)が正解。 unlimited mileage「走行距離無制限」",
          "choices": [
            {
              "label": "A",
              "jp": "余分に走った距離"
            },
            {
              "label": "B",
              "jp": "子ども用の座席",
              "why": "【3】に child seats can be added for $10 per day とあり、追加料金がかかる。"
            },
            {
              "label": "C",
              "jp": "若い運転者への料金",
              "why": "【6】に a fee of $15 per day applies to drivers under 25 とあり、25歳未満には追加料金がかかる。"
            },
            {
              "label": "D",
              "jp": "スキー板を運ぶための器具",
              "why": "【3】の ski racks のこと。1日10ドルの追加料金がかかる。"
            }
          ]
        },
        {
          "no": 162,
          "questionJp": "スキーラックについて何が示されているか。",
          "correct": "【3】でスキーラックとチャイルドシートは追加できると述べ、【4】で Those are kept only at our airport location, so please request them when you book とある。空港の店舗にしか置いていないので、予約のときに申し込むよう求めている。request them when you book を be reserved in advance と言い換えている。よって、(A)が正解。 book「~を予約する」 in advance「前もって」",
          "choices": [
            {
              "label": "A",
              "jp": "前もって予約しておくべきである。"
            },
            {
              "label": "B",
              "jp": "SUVの料金に含まれている。",
              "why": "【3】で、スキーラックはどの車でも1日10ドルの追加。SUV の78ドルに含まれるとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "バンにしか取り付けられない。",
              "why": "取り付けられる車種の制限は書かれていない。【4】の only は、置いてある店舗が空港だけという意味。"
            },
            {
              "label": "D",
              "jp": "1日15ドルかかる。",
              "why": "15ドルは【6】の25歳未満の運転者の料金。スキーラックは【3】の1日10ドル。"
            }
          ]
        },
        {
          "no": 163,
          "questionJp": "23歳の運転者は、中型セダンに1日いくら払うことになるか。",
          "correct": "表の【1】の行で、Midsize sedan(中型セダン)は Standard クラスで1日52ドル。さらに【6】に a fee of $15 per day applies to drivers under 25 とあり、23歳は25歳未満なので1日15ドルが加わる。52+15=67ドルになる。21歳以上という条件は満たしている。よって、(D)が正解。 under 25「25歳未満」",
          "choices": [
            {
              "label": "A",
              "jp": "37ドル",
              "why": "52ドルから15ドルを引いた額。若い運転者の料金は割引ではなく、上乗せされる。"
            },
            {
              "label": "B",
              "jp": "52ドル",
              "why": "中型セダンの基本料金だけ。【6】の25歳未満の料金を足し忘れている。"
            },
            {
              "label": "C",
              "jp": "54ドル",
              "why": "エコノミーの39ドルに15ドルを足した額。中型セダンは Standard クラスで52ドル。"
            },
            {
              "label": "D",
              "jp": "67ドル"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-164-167",
      "bodyEn": "Yellow Table Catering\n88 Hanover Street, Boston, MA 02113\nRECEIPT\n\nReceipt number: 5532\nDate: November 14\nCustomer: Sean Webb, Yarra Media Group\n【1】Event: Staff awards lunch, November 13\nVenue: Yarra Media Group, fifth-floor event room\nGuests: 40\n\n| Item | Quantity | Amount |\n【2】| Lunch buffet (per guest) | 40 | $1,000.00 |\n| Vegetarian main dish (per guest) | 6 | $0.00 |\n| Dessert table | 1 | $180.00 |\n| Coffee and tea service | 1 | $90.00 |\n| Subtotal | | $1,270.00 |\n| Service staff (3 servers, 4 hours) | | $300.00 |\n| Total | | $1,570.00 |\n【3】| Deposit paid October 20 | | -$500.00 |\n【4】| Amount paid November 14 | | $1,070.00 |\n\nNotes: Our servers arrived at 11:00 A.M. and left at 3:00 P.M. 【5】Vegetarian dishes are offered at no extra charge. 【6】Thank you for choosing us again. 【7】As a returning customer, you will receive 10 percent off your next event if you book it before March 1. 【8】Our second location, on Beacon Street, will open in January, and private tastings will be available there. Please keep this receipt for your records.",
      "bodyJp": "Yellow Table Catering\n88 Hanover Street, Boston, MA 02113\n領収書\n\n領収書番号: 5532\n日付: 11月14日\nお客様: Sean Webb 様、Yarra Media Group\n【1】催し: 社員表彰ランチ、11月13日\n会場: Yarra Media Group、5階イベントルーム\n人数: 40名\n\n| 品目 | 数量 | 金額 |\n【2】| ランチビュッフェ(お一人様) | 40 | 1,000.00ドル |\n| ベジタリアン用メイン料理(お一人様) | 6 | 0.00ドル |\n| デザートテーブル | 1 | 180.00ドル |\n| コーヒー・紅茶サービス | 1 | 90.00ドル |\n| 小計 | | 1,270.00ドル |\n| 給仕スタッフ(3名、4時間) | | 300.00ドル |\n| 合計 | | 1,570.00ドル |\n【3】| 10月20日にお支払いの前金 | | -500.00ドル |\n【4】| 11月14日にお支払いの額 | | 1,070.00ドル |\n\n備考: 給仕スタッフは午前11時に到着し、午後3時に退出しました。【5】ベジタリアン料理は追加料金なしでご用意しています。【6】またのご利用ありがとうございます。【7】リピーターのお客様には、3月1日までにご予約いただければ、次回の催しを10パーセント割引いたします。【8】Beacon Street の2号店が1月に開店し、そちらでは個別の試食会もご利用いただけます。この領収書は記録用に保管してください。",
      "gloss": [
        {
          "w": "catering",
          "m": "料理の出張サービス、仕出し"
        },
        {
          "w": "venue",
          "m": "会場"
        },
        {
          "w": "subtotal",
          "m": "小計"
        },
        {
          "w": "deposit",
          "m": "前金、手付金"
        },
        {
          "w": "at no extra charge",
          "m": "追加料金なしで"
        },
        {
          "w": "returning customer",
          "m": "リピーター、再利用の客"
        },
        {
          "w": "private tasting",
          "m": "個別の試食会"
        }
      ],
      "questions": [
        {
          "no": 164,
          "questionJp": "ランチビュッフェの1人あたりの価格はいくらだったか。",
          "correct": "表の【2】の行で、Lunch buffet (per guest) は数量40、金額1,000.00ドル。1,000÷40=25ドルになる。よって、(A)が正解。 per guest「客1人あたり」",
          "choices": [
            {
              "label": "A",
              "jp": "25.00ドル"
            },
            {
              "label": "B",
              "jp": "31.75ドル",
              "why": "小計1,270ドルを40人で割った額。小計にはデザートや飲み物も入っている。"
            },
            {
              "label": "C",
              "jp": "39.25ドル",
              "why": "合計1,570ドルを40人で割った額。給仕スタッフの料金まで含まれている。"
            },
            {
              "label": "D",
              "jp": "40.00ドル",
              "why": "40は人数(数量)。1人あたりの値段と取り違えている。"
            }
          ]
        },
        {
          "no": 165,
          "questionJp": "Yarra Media Groupについて何が分かるか。",
          "correct": "【6】に Thank you for choosing us again とあり、【7】でも As a returning customer と呼んでいる。again と returning から、この会社は以前にもこの仕出し業者を使ったことがあると分かる。よって、(C)が正解。 returning customer「再利用の客」",
          "choices": [
            {
              "label": "A",
              "jp": "10月に全額を支払った。",
              "why": "【3】で10月20日に払ったのは前金の500ドルだけ。残りは【4】で11月14日に払っている。"
            },
            {
              "label": "B",
              "jp": "個別の試食会を頼んだ。",
              "why": "private tastings は【8】で、1月に開く2号店でできるようになるという案内。頼んだとは書かれていない。"
            },
            {
              "label": "C",
              "jp": "以前にもこの仕出し業者を利用したことがある。"
            },
            {
              "label": "D",
              "jp": "11月14日に催しを開いた。",
              "why": "【1】で催しは November 13。11月14日は領収書の日付で、残りを支払った日。"
            }
          ]
        },
        {
          "no": 166,
          "questionJp": "Yarra Media Groupは催しの翌日にいくら払ったか。",
          "correct": "【1】で催しの日は11月13日なので、翌日は11月14日。表の【4】の行に Amount paid November 14 | $1,070.00 とある。合計1,570ドルから、【3】の前金500ドルを引いた残りである。よって、(D)が正解。 deposit「前金」",
          "choices": [
            {
              "label": "A",
              "jp": "300.00ドル",
              "why": "給仕スタッフの料金。支払った額ではない。"
            },
            {
              "label": "B",
              "jp": "500.00ドル",
              "why": "【3】で10月20日に払った前金。催しの翌日ではない。"
            },
            {
              "label": "C",
              "jp": "770.00ドル",
              "why": "合計から前金と給仕料金を両方引いた計算違い。表には1,070.00ドルと書かれている。"
            },
            {
              "label": "D",
              "jp": "1,070.00ドル"
            }
          ]
        },
        {
          "no": 167,
          "questionJp": "領収書によると、1月に何が起こるか。",
          "correct": "【8】に Our second location, on Beacon Street, will open in January とある。2号店が1月に開くので、second location を a new branch と言い換えている。よって、(A)が正解。 location「店舗」 branch「支店」",
          "choices": [
            {
              "label": "A",
              "jp": "新しい支店が開く。"
            },
            {
              "label": "B",
              "jp": "ベジタリアン料理が加わる。",
              "why": "【5】で、ベジタリアン料理はもう追加料金なしで出している。1月に始まるものではない。"
            },
            {
              "label": "C",
              "jp": "給仕スタッフの料金が上がる。",
              "why": "値上げの話はどこにも書かれていない。"
            },
            {
              "label": "D",
              "jp": "割引の申し出が終わる。",
              "why": "割引は【7】で、期限は March 1。1月ではない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-168-171",
      "bodyEn": "Olivia Warren [9:02 A.M.]\n【1】The spring collection arrives on March 18, and the warehouse is still full of last year's dining sets.\n\nKim Yoo [9:04 A.M.]\nHow many are left?\n\nOlivia Warren [9:05 A.M.]\n【2】Fourteen tables and about sixty chairs.\n\nJason Wu [9:07 A.M.]\n【3】We could put them on sale this weekend. Thirty percent off usually moves things quickly.\n\nKim Yoo [9:08 A.M.]\n【4】We tried that last year. Most customers wanted only the chairs, and we were left with the tables.\n\nJason Wu [9:10 A.M.]\n【5】Then let's sell them only as complete sets.\n\nOlivia Warren [9:11 A.M.]\n【6】That might work. 【7】I'll still need a truck for whatever doesn't sell, though.\n\nKim Yoo [9:13 A.M.]\n【8】Our outlet store in Tacoma has some room. I can call the manager there.\n\nOlivia Warren [9:14 A.M.]\n【9】Please do. And Jason, could you update the Web site?\n\nJason Wu [9:15 A.M.]\n【10】I'll have the sale page ready by this afternoon.\n\nOlivia Warren [9:16 A.M.]\nGreat. 【11】Let's check on Monday how many sets are left.",
      "bodyJp": "Olivia Warren [午前9時02分]\n【1】春の新作が3月18日に届くのに、倉庫はまだ去年のダイニングセットでいっぱいです。\n\nKim Yoo [午前9時04分]\nいくつ残っていますか?\n\nOlivia Warren [午前9時05分]\n【2】テーブルが14台と、椅子がおよそ60脚です。\n\nJason Wu [午前9時07分]\n【3】今週末にセールにかけてもいいですね。3割引きにすると、たいていすぐに売れます。\n\nKim Yoo [午前9時08分]\n【4】それは去年やりました。ほとんどのお客様は椅子だけを欲しがって、テーブルが残ってしまいました。\n\nJason Wu [午前9時10分]\n【5】それなら、セットでしか売らないことにしましょう。\n\nOlivia Warren [午前9時11分]\n【6】それならうまくいくかもしれません。【7】それでも、売れ残った分を運ぶトラックは必要ですが。\n\nKim Yoo [午前9時13分]\n【8】Tacoma のアウトレット店に少し空きがあります。そこの店長に電話できますよ。\n\nOlivia Warren [午前9時14分]\n【9】お願いします。それから Jason、ウェブサイトを更新してもらえますか?\n\nJason Wu [午前9時15分]\n【10】今日の午後までにセールのページを用意します。\n\nOlivia Warren [午前9時16分]\nよかった。【11】月曜日に、何セット残っているか確認しましょう。",
      "gloss": [
        {
          "w": "collection",
          "m": "(季節の)新作、商品群"
        },
        {
          "w": "dining set",
          "m": "ダイニングセット(テーブルと椅子の一そろい)"
        },
        {
          "w": "put ~ on sale",
          "m": "~をセールにかける"
        },
        {
          "w": "move",
          "m": "(商品を)売りさばく"
        },
        {
          "w": "be left with ~",
          "m": "~が残される"
        },
        {
          "w": "complete set",
          "m": "一そろいのセット"
        },
        {
          "w": "outlet store",
          "m": "アウトレット店"
        }
      ],
      "questions": [
        {
          "no": 168,
          "questionJp": "Warrenさんは誰だと考えられるか。",
          "correct": "Warren さんは【1】で倉庫がまだ去年の商品でいっぱいだと知らせ、【2】で残っているテーブルと椅子の数をすぐに答えている。【7】では売れ残りを運ぶトラックの手配を気にし、【9】でほかの2人に仕事を割り振っている。倉庫の在庫を把握し、それを動かす段取りをつける立場なので、倉庫の責任者だと考えられる。よって、(D)が正解。 warehouse「倉庫」",
          "choices": [
            {
              "label": "A",
              "jp": "アウトレット店の店長",
              "why": "アウトレット店の店長は、【8】で Yoo さんが電話をかけると言っている相手。Warren さんとは別の人。"
            },
            {
              "label": "B",
              "jp": "トラックの運転手",
              "why": "【7】で Warren さんは「トラックが必要になる」と言っている。運転する人ではなく、トラックを手配する側。"
            },
            {
              "label": "C",
              "jp": "ウェブサイトのデザイナー",
              "why": "【9】でウェブサイトの更新を頼まれているのは Jason Wu さん。Warren さんは頼む側である。"
            },
            {
              "label": "D",
              "jp": "倉庫の責任者"
            }
          ]
        },
        {
          "no": 169,
          "questionJp": "書き手たちはどんな問題について話し合っているか。",
          "correct": "【1】で、春の新作が3月18日に届くのに、倉庫がまだ去年のダイニングセットでいっぱいだと書いている。新しい商品を入れる場所を空けるために、【3】【5】のセールや【8】の別の店への移動を相談している。これを Storage space is needed for new stock と言い換えている。よって、(B)が正解。 stock「在庫、商品」",
          "choices": [
            {
              "label": "A",
              "jp": "ウェブページに誤りがある。",
              "why": "ウェブサイトは【9】【10】で、セールのページを作るために更新する話。誤りがあるとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "新しい商品のための保管場所が必要である。"
            },
            {
              "label": "C",
              "jp": "椅子の一部が傷んでいた。",
              "why": "椅子は【4】で、客が椅子だけを買っていったという話。傷んでいたとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "配送が遅れている。",
              "why": "【1】の arrives on March 18 は予定どおり届く日。遅れではなく、届くまでに場所を空けたいという話。"
            }
          ]
        },
        {
          "no": 170,
          "questionJp": "午前9時11分に、Warrenさんは \"That might work\" という発言で、何を意図していると考えられるか。",
          "correct": "【4】で Yoo さんが「去年セールをしたら椅子だけが売れてテーブルが残った」と言い、【5】で Wu さんが「それならセットでしか売らないことにしよう」と提案している。【6】の That might work は、この提案への返事で、「それならうまくいくかもしれない」と賛成している。sell them only as complete sets を、選択肢では sell tables and chairs together と言い換えている。よって、(A)が正解。 complete set「一そろい」",
          "choices": [
            {
              "label": "A",
              "jp": "テーブルと椅子をまとめて売ることに賛成している。"
            },
            {
              "label": "B",
              "jp": "ウェブサイトを自分で更新したい。",
              "why": "【9】で Warren さんは、ウェブサイトの更新を Wu さんに頼んでいる。"
            },
            {
              "label": "C",
              "jp": "割引が大きすぎると思っている。",
              "why": "3割引きは【3】で出た話。That が指すのは直前の【5】のセット販売の提案で、割引率ではない。"
            },
            {
              "label": "D",
              "jp": "トラックが使えると見込んでいる。",
              "why": "【7】で「それでもトラックは必要だ」と続けており、トラックはまだ手配できていない。"
            }
          ]
        },
        {
          "no": 171,
          "questionJp": "Yooさんは次に何をすると考えられるか。",
          "correct": "【8】で Yoo さんは、Tacoma のアウトレット店に空きがあり、I can call the manager there と申し出ている。Warren さんが【9】で Please do.「お願いします」と答えているので、Yoo さんは次にその店の店長に電話をかける。call the manager there を Contact another store と言い換えている。よって、(A)が正解。 outlet store「アウトレット店」",
          "choices": [
            {
              "label": "A",
              "jp": "別の店に連絡する"
            },
            {
              "label": "B",
              "jp": "ウェブページを更新する",
              "why": "ウェブページの更新は、【9】【10】で Wu さんが引き受けた仕事。"
            },
            {
              "label": "C",
              "jp": "トラックを借りる",
              "why": "トラックが要ると言ったのは【7】の Warren さん。Yoo さんが借りるとは書かれていない。"
            },
            {
              "label": "D",
              "jp": "テーブルの写真を撮る",
              "why": "写真の話はどこにも出てこない。セールのページから連想させる誤り。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-172-175",
      "bodyEn": "Yasuda & Wilde Architects\nAttention All Staff\n\n【1】From May 4 to May 22, the large conference room on the fifth floor will be closed while new display screens and lighting are installed. — [1] — 【2】During this time, client meetings should be held in the smaller meeting room on the third floor, which seats eight people.\n\n【3】The scale models now stored along the back wall of the conference room will be moved to the basement on May 1. — [2] — 【4】If you need one of them for a presentation, please ask Nina Wilkins at the front desk for the key. 【5】Models must be returned to the basement on the same day.\n\n【6】For larger meetings, the firm has reserved a room at the Liberty Avenue Hotel. — [3] — 【7】Staff who book it should allow extra time, as the hotel is a fifteen-minute walk from our office.\n\n【8】We understand that these changes are inconvenient. — [4] — 【9】When the work is finished, clients will be able to view drawings of their projects on a wall-sized screen.",
      "bodyJp": "Yasuda & Wilde Architects\n全スタッフへのお知らせ\n\n【1】5月4日から5月22日まで、新しい表示用スクリーンと照明を取り付けるため、5階の大会議室は使えなくなります。— [1] — 【2】この間、顧客との打ち合わせは、8人が座れる3階の小さな会議室で行ってください。\n\n【3】現在、会議室の奥の壁沿いに置いてある模型は、5月1日に地下へ移されます。— [2] — 【4】発表でどれかが必要な場合は、受付の Nina Wilkins さんに鍵を頼んでください。【5】模型はその日のうちに地下へ戻さなければなりません。\n\n【6】もっと大きな会議のために、事務所は Liberty Avenue Hotel の部屋を押さえてあります。— [3] — 【7】ホテルは事務所から歩いて15分かかるので、予約する人は時間に余裕を持ってください。\n\n【8】これらの変更で不便をおかけすることは承知しています。— [4] — 【9】工事が終われば、顧客は自分の案件の図面を壁一面の大きさのスクリーンで見られるようになります。",
      "gloss": [
        {
          "w": "display screen",
          "m": "表示用スクリーン"
        },
        {
          "w": "install",
          "m": "~を取り付ける"
        },
        {
          "w": "seat",
          "m": "(人数を)収容する、座らせる"
        },
        {
          "w": "scale model",
          "m": "縮尺模型"
        },
        {
          "w": "basement",
          "m": "地下"
        },
        {
          "w": "allow extra time",
          "m": "時間に余裕を見ておく"
        },
        {
          "w": "wall-sized",
          "m": "壁一面の大きさの"
        }
      ],
      "questions": [
        {
          "no": 172,
          "questionJp": "Wilkinsさんは誰だと考えられるか。",
          "correct": "【4】に please ask Nina Wilkins at the front desk for the key とある。事務所の front desk(受付)にいて、模型をしまった地下の鍵を預かっている人なので、受付係だと考えられる。at the front desk を receptionist と言い換えている。よって、(B)が正解。 front desk「受付」",
          "choices": [
            {
              "label": "A",
              "jp": "照明の技術者",
              "why": "lighting は【1】で取り付ける物として出てくる。取り付ける人については何も書かれていない。"
            },
            {
              "label": "B",
              "jp": "受付係"
            },
            {
              "label": "C",
              "jp": "ホテルの従業員",
              "why": "front desk はホテルのフロントにも使う語なので、【6】の Liberty Avenue Hotel と結びつけやすい。Wilkins さんは模型の鍵を持つ事務所の人。"
            },
            {
              "label": "D",
              "jp": "建築家",
              "why": "事務所は建築事務所だが、Wilkins さんについては受付にいることしか書かれていない。"
            }
          ]
        },
        {
          "no": 173,
          "questionJp": "5月1日に何が起こるか。",
          "correct": "【3】に The scale models ... will be moved to the basement on May 1 とある。会議室の奥にある模型が5月1日に地下へ移される。be moved を be relocated と言い換えている。よって、(C)が正解。 relocate「~を移す」",
          "choices": [
            {
              "label": "A",
              "jp": "ホテルの部屋が使えるようになる。",
              "why": "【6】でホテルの部屋は押さえてあるが、5月1日からとは書かれていない。"
            },
            {
              "label": "B",
              "jp": "会議室が閉まる。",
              "why": "【1】で会議室が閉まるのは May 4 から。5月1日はその前に模型を運び出す日。"
            },
            {
              "label": "C",
              "jp": "模型が移される。"
            },
            {
              "label": "D",
              "jp": "改装工事が終わる。",
              "why": "【1】で工事の期間は May 22 まで。5月1日にはまだ始まってもいない。"
            }
          ]
        },
        {
          "no": 174,
          "questionJp": "会議室について何が分かるか。",
          "correct": "【1】で、会議室には新しい表示用スクリーンと照明が取り付けられる。【9】に When the work is finished, clients will be able to view drawings of their projects on a wall-sized screen とあり、工事のあとは顧客に図面を大きな画面で見せられるようになる。顧客への説明や発表に向いた部屋になるので、It will be better suited to presentations と言える。よって、(B)が正解。 be suited to ~「~に向いている」",
          "choices": [
            {
              "label": "A",
              "jp": "3階にある。",
              "why": "【1】に the large conference room on the fifth floor とあり、5階にある。3階は【2】の小さな会議室。"
            },
            {
              "label": "B",
              "jp": "発表により向いた部屋になる。"
            },
            {
              "label": "C",
              "jp": "事務用品をしまうのに使われている。",
              "why": "【3】で奥の壁沿いに置いてあるのは scale models(模型)。事務用品ではない。"
            },
            {
              "label": "D",
              "jp": "8人しか座れない。",
              "why": "【2】の seats eight people は、3階の小さな会議室のこと。"
            }
          ]
        },
        {
          "no": 175,
          "questionJp": "次の文が入るのに最もふさわしいのは、[1]、[2]、[3]、[4]と記載された箇所のうちのどれか。「3階の部屋と違い、そこは最大30人を収容できる。」",
          "correct": "挿入文の it は、3階の部屋と比べられる別の部屋を指す。【6】の For larger meetings, the firm has reserved a room at the Liberty Avenue Hotel のあとの[3]に入れると、it がホテルの部屋を指し、「もっと大きな会議のため」に押さえた理由を「30人入るから」と説明する文になる。【2】の8人しか座れない3階の部屋との対比にもなる。よって、(C)が正解。 unlike ~「~と違って」 hold「~を収容する」",
          "choices": [
            {
              "label": "A",
              "jp": "[1]",
              "why": "[1]のあとの【2】で、3階の部屋が初めて出てくる。この位置では the third-floor room がまだ紹介されておらず、it も閉まる大会議室を指してしまう。"
            },
            {
              "label": "B",
              "jp": "[2]",
              "why": "[2]の前は模型を地下に移す話。it が地下を指すことになり、会議の人数の話と合わない。"
            },
            {
              "label": "C",
              "jp": "[3]"
            },
            {
              "label": "D",
              "jp": "[4]",
              "why": "[4]の前は不便をわびる文で、部屋の話ではない。it が指すものがない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-176-180",
      "bodyEn": "[DOCUMENT 1]\nWestside Community Bank\nFree Money Workshops: April\n\n【1】All workshops are held in the second-floor meeting room of our Main Street branch in Dayton. 【2】They are free for account holders. 【3】Others pay a $10 fee at the door, which is returned if they open an account within 30 days. 【4】Seating is limited to 20 people, so please sign up at any teller window or at www.westsidecb.com/learn.\n\n| Date | Time | Workshop | Leader |\n| Saturday, April 4 | 10:00-11:30 A.M. | Building a Household Budget | Maria Yanez |\n【5】| Thursday, April 9 | 6:30-8:00 P.M. | Buying Your First Home | Kevin Wong |\n| Saturday, April 18 | 10:00-11:30 A.M. | Saving for Retirement | Maria Yanez |\n【6】| Thursday, April 23 | 6:30-8:00 P.M. | Loans for Small Businesses | Daniel Wyatt |\n\n[DOCUMENT 2]\nTo: learn@westsidecb.com\nFrom: Thomas Wheeler <twheeler@wheelerbakery.com>\n【7】Date: April 10\nSubject: Workshops\n\nHello,\n\n【8】My wife and I attended last night's workshop and found it extremely useful. 【9】We have already made an appointment with one of your loan officers.\n\n【10】We are not yet customers of your bank, so we each paid the fee at the door. 【11】However, we will both be opening accounts with you next week. 【12】How will the money be returned to us?\n\n【13】I would also like to sign up for another session. 【14】I opened a bakery in January, and I may need to borrow money for a second oven later this year. 【15】I work at the bakery every Saturday morning, so I am glad that the session I need is not on a weekend.\n\nThank you,\n\nThomas Wheeler",
      "bodyJp": "[文書1]\nWestside Community Bank\n無料のお金のワークショップ: 4月\n\n【1】ワークショップはすべて、Dayton の Main Street 支店2階の会議室で行います。【2】口座をお持ちの方は無料です。【3】それ以外の方は会場で10ドルの参加費をお支払いいただきますが、30日以内に口座を開設されれば返金します。【4】席は20名までに限られていますので、窓口か www.westsidecb.com/learn でお申し込みください。\n\n| 日付 | 時間 | ワークショップ | 講師 |\n| 4月4日(土) | 午前10時~11時30分 | 家計の予算の立て方 | Maria Yanez |\n【5】| 4月9日(木) | 午後6時30分~8時 | 初めての住宅購入 | Kevin Wong |\n| 4月18日(土) | 午前10時~11時30分 | 老後に備える貯蓄 | Maria Yanez |\n【6】| 4月23日(木) | 午後6時30分~8時 | 小規模事業者向けの融資 | Daniel Wyatt |\n\n[文書2]\n宛先: learn@westsidecb.com\n差出人: Thomas Wheeler <twheeler@wheelerbakery.com>\n【7】日付: 4月10日\n件名: ワークショップ\n\nこんにちは。\n\n【8】妻と私は昨夜のワークショップに参加し、とても役に立ちました。【9】すでに、そちらの融資担当者の方との面談の予約も入れました。\n\n【10】私たちはまだそちらの銀行の客ではないので、2人とも会場で参加費を払いました。【11】ですが、来週2人とも口座を開設します。【12】お金はどのように返していただけるのでしょうか。\n\n【13】もう1回、別の回にも申し込みたいと思っています。【14】私は1月にパン屋を開いたので、今年の後半に2台目のオーブンのためにお金を借りる必要が出てくるかもしれません。【15】毎週土曜日の朝はパン屋で働いているので、私に必要な回が週末でないのはありがたいです。\n\nよろしくお願いします。\n\nThomas Wheeler",
      "gloss": [
        {
          "w": "account holder",
          "m": "口座保有者"
        },
        {
          "w": "at the door",
          "m": "会場の入り口で、当日"
        },
        {
          "w": "teller window",
          "m": "銀行の窓口"
        },
        {
          "w": "household budget",
          "m": "家計の予算"
        },
        {
          "w": "retirement",
          "m": "退職、老後"
        },
        {
          "w": "loan officer",
          "m": "融資担当者"
        },
        {
          "w": "borrow",
          "m": "~を借りる"
        }
      ],
      "questions": [
        {
          "no": 176,
          "questionJp": "ワークショップについて何が示されているか。",
          "correct": "文書1の【1】に All workshops are held in the second-floor meeting room of our Main Street branch とある。4回ともすべて Main Street 支店の同じ会議室で開かれるので、all held in one building と言い換えられる。よって、(B)が正解。 branch「支店」",
          "choices": [
            {
              "label": "A",
              "jp": "午前中にしか開かれない。",
              "why": "表の【5】【6】の木曜日の回は 6:30-8:00 P.M. で、夜に開かれる。"
            },
            {
              "label": "B",
              "jp": "すべて同じ建物で開かれる。"
            },
            {
              "label": "C",
              "jp": "誰でも無料である。",
              "why": "【2】【3】で、無料なのは口座を持っている人だけ。それ以外の人は10ドル払う。"
            },
            {
              "label": "D",
              "jp": "オンラインで予約しなければならない。",
              "why": "【4】に at any teller window or at www.westsidecb.com/learn とあり、窓口でも申し込める。"
            }
          ]
        },
        {
          "no": 177,
          "questionJp": "スケジュールの第1段落・2行目にある \"returned\" に最も意味が近いのは",
          "correct": "文書1の【3】は Others pay a $10 fee at the door, which is returned if they open an account within 30 days。which は直前の a $10 fee(10ドルの参加費)を指す。払った参加費が、口座を開けば「返される」、つまり払い戻されるという意味。最も近いのは refunded「払い戻される」。よって、(A)が正解。 refund「~を払い戻す」",
          "choices": [
            {
              "label": "A",
              "jp": "払い戻される"
            },
            {
              "label": "B",
              "jp": "答えられる",
              "why": "return a call「折り返し電話する」の「返す」から連想させる誤り。ここで返されるのはお金。"
            },
            {
              "label": "C",
              "jp": "繰り返される",
              "why": "「戻ってくる、また来る」という return の意味から選ばせる誤り。参加費が繰り返されるのではない。"
            },
            {
              "label": "D",
              "jp": "配達される",
              "why": "物を「返送する」という意味の return から連想させる誤り。参加費を届ける話ではない。"
            }
          ]
        },
        {
          "no": 178,
          "questionJp": "Wheelerさんはどのワークショップに参加したと考えられるか。",
          "correct": "文書2のメールの日付は【7】で April 10。【8】で「昨夜のワークショップに参加した」と書いているので、参加したのは4月9日の回。文書1の表の【5】で、4月9日(木)は Buying Your First Home(初めての住宅購入)。【9】で、すでに融資担当者との面談を予約したことも、家を買うための借り入れを考えていることに合う。よって、(B)が正解。 last night「昨夜」",
          "choices": [
            {
              "label": "A",
              "jp": "家計の予算の立て方",
              "why": "4月4日(土)の午前の回。メールの前日ではない。"
            },
            {
              "label": "B",
              "jp": "初めての住宅購入"
            },
            {
              "label": "C",
              "jp": "老後に備える貯蓄",
              "why": "4月18日(土)の回で、メールを書いた4月10日にはまだ開かれていない。"
            },
            {
              "label": "D",
              "jp": "小規模事業者向けの融資",
              "why": "【13】【14】でこれから申し込みたいと言っている回。パン屋の借り入れから選びたくなるが、すでに参加した回ではない。"
            }
          ]
        },
        {
          "no": 179,
          "questionJp": "Wheeler夫妻は、合計でいくらのお金を銀行から受け取ると考えられるか。",
          "correct": "文書1の【3】で、口座を持たない人は会場で10ドルを払い、30日以内に口座を開けば返金される。文書2の【10】で Wheeler さん夫妻は we each paid the fee at the door、つまり2人とも10ドルずつ払った。【11】で来週2人とも口座を開くので、2人とも返金の条件を満たす。設問は In total(合計で)と夫妻2人分を聞いているので、10ドル×2人=20ドルになる。よって、(C)が正解。 at the door「会場で」 in total「合計で」",
          "choices": [
            {
              "label": "A",
              "jp": "0ドル",
              "why": "口座を開いても返金されないと考えた誤り。【11】で2人とも30日以内に口座を開く予定なので、返金の条件を満たす。"
            },
            {
              "label": "B",
              "jp": "10ドル",
              "why": "1人分だけの額。【10】に we each paid とあり、夫妻それぞれが払っている。設問は In total と2人分の合計を聞いている。"
            },
            {
              "label": "C",
              "jp": "20ドル"
            },
            {
              "label": "D",
              "jp": "40ドル",
              "why": "2人で2回分払ったと数えた誤り。夫妻が参加したのは昨夜の1回だけ。"
            }
          ]
        },
        {
          "no": 180,
          "questionJp": "Wheelerさんは次のワークショップにいつ参加すると考えられるか。",
          "correct": "文書2の【14】で、Wheeler さんは1月にパン屋を開き、2台目のオーブンのためにお金を借りるかもしれないと書いている。事業のための借り入れなので、必要なのは文書1の表の【6】の Loans for Small Businesses(小規模事業者向けの融資)で、4月23日(木)の夜の回。【15】の「必要な回が週末でなくてよかった」とも合う。よって、(D)が正解。 borrow「~を借りる」",
          "choices": [
            {
              "label": "A",
              "jp": "4月4日",
              "why": "家計の予算の回で、メールを書いた時点で過ぎている土曜日。【15】で土曜の朝はパン屋で働いていると言っている。"
            },
            {
              "label": "B",
              "jp": "4月9日",
              "why": "【8】で参加した昨夜の回。次に参加する回ではない。"
            },
            {
              "label": "C",
              "jp": "4月18日",
              "why": "老後の貯蓄の回で、土曜日の午前。【15】で土曜の朝は働いているので来られない。"
            },
            {
              "label": "D",
              "jp": "4月23日"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-181-185",
      "bodyEn": "[DOCUMENT 1]\nWade & Yoshida Law\nNew Client Request Form\n\nPlease complete this form. 【1】The first 30 minutes of every consultation are free. 【2】After that, we charge $90 for each additional 30 minutes or any part of that time.\n\nName: Laura Winter\nBusiness: Winter Garden Florist\nPhone: 614-555-0172\n【3】Type of matter: [ ] Employment [X] Commercial lease [ ] Business contracts\n【4】Preferred days: Mondays or Tuesdays, after 3:00 P.M.\nDetails: 【5】My landlord wants to raise the rent by 15 percent when our lease ends in June. 【6】I would like an attorney to review the lease before I reply to him. 【7】I also have a question about an agreement with one of my suppliers.\n\nOur attorneys\n【8】Employment: Sofia Woodward\n【9】Commercial leases: Peter Wade\n【10】Business contracts: Akiko Yoshida\n\n[DOCUMENT 2]\nTo: Laura Winter <laura@wintergardenflorist.com>\nFrom: David Yu <dyu@wadeyoshidalaw.com>\nDate: May 4\nSubject: Your consultation\n\nDear Ms. Winter,\n\n【11】Unfortunately, the attorney who usually handles leases is away at a conference until May 15. 【12】Since your request also involves a supplier agreement, his colleague who specializes in contracts has agreed to meet with you instead. 【13】She has reviewed many commercial leases in the past.\n\n【14】Your consultation is scheduled for Thursday, May 7, at 4:00 P.M. 【15】We have set aside 90 minutes so that both documents can be discussed. 【16】If this time is not convenient, the next opening is on Tuesday, May 19.\n\n【17】Please bring a copy of your lease and the supplier agreement.\n\nSincerely,\n\nDavid Yu\nClient Services",
      "bodyJp": "[文書1]\nWade & Yoshida Law\n新規ご相談の申込書\n\nこの用紙にご記入ください。【1】すべてのご相談で、最初の30分は無料です。【2】それ以降は、30分ごと、または30分に満たない時間についても、90ドルをいただきます。\n\n氏名: Laura Winter\n事業: Winter Garden Florist\n電話: 614-555-0172\n【3】ご相談の種類: [ ] 雇用 [X] 事業用の賃貸借 [ ] 事業上の契約\n【4】ご希望の曜日: 月曜日か火曜日、午後3時以降\n詳細: 【5】6月に賃貸契約が切れる際、家主が家賃を15パーセント上げたいと言っています。【6】家主に返事をする前に、弁護士に賃貸契約書を確認していただきたいと思います。【7】また、仕入れ先の1社との契約についても質問があります。\n\n当事務所の弁護士\n【8】雇用: Sofia Woodward\n【9】事業用の賃貸借: Peter Wade\n【10】事業上の契約: Akiko Yoshida\n\n[文書2]\n宛先: Laura Winter <laura@wintergardenflorist.com>\n差出人: David Yu <dyu@wadeyoshidalaw.com>\n日付: 5月4日\n件名: ご相談について\n\nWinter 様\n\n【11】あいにく、ふだん賃貸借を担当している弁護士は、5月15日まで会議で不在にしております。【12】ご依頼には仕入れ先との契約も含まれていますので、その弁護士の同僚で、契約を専門とする弁護士が代わりにお会いすることになりました。【13】彼女はこれまでに事業用の賃貸借契約も数多く確認してきています。\n\n【14】ご相談は5月7日(木)午後4時に予定しております。【15】両方の書類についてお話しできるよう、90分を確保しました。【16】この時間のご都合が悪い場合、次に空いているのは5月19日(火)です。\n\n【17】賃貸契約書と、仕入れ先との契約書の写しをお持ちください。\n\nよろしくお願いいたします。\n\nDavid Yu\n顧客サービス",
      "gloss": [
        {
          "w": "consultation",
          "m": "相談"
        },
        {
          "w": "commercial lease",
          "m": "事業用の賃貸借(契約)"
        },
        {
          "w": "landlord",
          "m": "家主"
        },
        {
          "w": "attorney",
          "m": "弁護士"
        },
        {
          "w": "supplier",
          "m": "仕入れ先"
        },
        {
          "w": "specialize in ~",
          "m": "~を専門とする"
        },
        {
          "w": "set aside",
          "m": "(時間を)取っておく"
        },
        {
          "w": "opening",
          "m": "空き"
        }
      ],
      "questions": [
        {
          "no": 181,
          "questionJp": "Winterさんについて何が示されているか。",
          "correct": "文書1の申込書で、Winter さんは【3】で相談の種類に Commercial lease(事業用の賃貸借)を選び、【5】に My landlord wants to raise the rent とある。家主がいて家賃を払っているので、場所を借りていると分かる。Winter Garden Florist という花屋の事業のための場所なので、She rents space for her business と言い換えられる。よって、(D)が正解。 landlord「家主」 rent「家賃、~を借りる」",
          "choices": [
            {
              "label": "A",
              "jp": "以前この事務所を利用したことがある。",
              "why": "文書1は New Client Request Form(新規相談の申込書)。初めての依頼である。"
            },
            {
              "label": "B",
              "jp": "従業員をもっと雇いたい。",
              "why": "【3】の Employment(雇用)には印が付いていない。相談は賃貸借と契約のこと。"
            },
            {
              "label": "C",
              "jp": "店のある建物を所有している。",
              "why": "【5】で家主が家賃を上げようとしているので、建物は借りている。持ち主は家主のほう。"
            },
            {
              "label": "D",
              "jp": "事業のために場所を借りている。"
            }
          ]
        },
        {
          "no": 182,
          "questionJp": "Winterさんは何をするよう求められているか。",
          "correct": "文書2のメールの最後の【17】に Please bring a copy of your lease and the supplier agreement とある。賃貸契約書と仕入れ先との契約書の写しを相談に持って来るよう頼んでいる。lease と supplier agreement を some documents とまとめて言い換えている。よって、(A)が正解。 lease「賃貸借契約(書)」",
          "choices": [
            {
              "label": "A",
              "jp": "打ち合わせに書類を持って来る"
            },
            {
              "label": "B",
              "jp": "5月15日より前に事務所に電話する",
              "why": "May 15 は【11】で、賃貸借担当の弁護士が戻る日。電話の期限ではない。"
            },
            {
              "label": "C",
              "jp": "新しい賃貸契約書に署名する",
              "why": "【6】で Winter さんは、家主に返事をする前に契約書を見てもらいたいと書いている。署名を求められてはいない。"
            },
            {
              "label": "D",
              "jp": "別の用紙に記入する",
              "why": "用紙は文書1ですでに記入済み。メールで求められているのは書類を持って来ることだけ。"
            }
          ]
        },
        {
          "no": 183,
          "questionJp": "Winterさんと会うのは誰だと考えられるか。",
          "correct": "文書2の【11】で、ふだん賃貸借を担当する弁護士は会議で不在だとある。文書1の【9】で、その担当は Peter Wade。【12】で、代わりに his colleague who specializes in contracts(Wade さんの同僚で、契約を専門とする弁護士)が会うと書いている。文書1の弁護士の一覧の【10】で、Business contracts(事業上の契約)の担当は Akiko Yoshida。【13】の She とも合う。よって、(A)が正解。 specialize in ~「~を専門とする」",
          "choices": [
            {
              "label": "A",
              "jp": "Yoshidaさん"
            },
            {
              "label": "B",
              "jp": "Yuさん",
              "why": "Yu さんは文書2のメールを書いた顧客サービスの人で、弁護士ではない。"
            },
            {
              "label": "C",
              "jp": "Wadeさん",
              "why": "【9】で賃貸借の担当は Peter Wade だが、【11】で5月15日まで会議に出ていて会えない。"
            },
            {
              "label": "D",
              "jp": "Woodwardさん",
              "why": "【8】で Woodward さんは雇用の担当。今回の相談は賃貸借と契約で、雇用ではない。"
            }
          ]
        },
        {
          "no": 184,
          "questionJp": "相談が予定どおりの長さだった場合、Winterさんはいくら請求されるか。",
          "correct": "文書2の【15】で、相談には90分を確保している。文書1の【1】で最初の30分は無料、【2】でそのあとは30分ごとに90ドル。90分のうち有料なのは、最初の30分を除いた残りの60分。60分は30分の2回分なので、90ドル×2=180ドルになる。よって、(C)が正解。 additional「追加の」",
          "choices": [
            {
              "label": "A",
              "jp": "90ドル",
              "why": "30分1回分だけの料金。有料の時間は60分あるので、2回分かかる。"
            },
            {
              "label": "B",
              "jp": "135ドル",
              "why": "1時間90ドルとして90分ぶんを計算した誤り。料金は30分ごとに90ドルで、最初の30分は無料。"
            },
            {
              "label": "C",
              "jp": "180ドル"
            },
            {
              "label": "D",
              "jp": "270ドル",
              "why": "90分すべてに30分90ドルをかけた額。【1】の最初の30分は無料という点を忘れている。"
            }
          ]
        },
        {
          "no": 185,
          "questionJp": "5月7日の約束について何が分かるか。",
          "correct": "文書1の【4】で、Winter さんの希望は Mondays or Tuesdays, after 3:00 P.M.(月曜か火曜の午後3時以降)。文書2の【14】で、相談は Thursday, May 7, at 4:00 P.M. に決まった。時刻は希望に合うが、木曜日は Winter さんが希望した曜日ではない。よって、(C)が正解。 preferred「希望の」",
          "choices": [
            {
              "label": "A",
              "jp": "会議の場で行われる。",
              "why": "conference は【11】で、賃貸借担当の弁護士が出かけている会議。相談の場所ではない。"
            },
            {
              "label": "B",
              "jp": "Winterさんの家主が設定した。",
              "why": "相談の日時は【14】で事務所の Yu さんが知らせている。家主は【5】で家賃を上げたいと言っている人。"
            },
            {
              "label": "C",
              "jp": "Winterさんが希望しなかった曜日である。"
            },
            {
              "label": "D",
              "jp": "30分間である。",
              "why": "30分は【1】の無料の時間。【15】で、相談には90分を確保している。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-186-190",
      "bodyEn": "[DOCUMENT 1]\nWhitehall Pharmacy\nNow Delivering to Your Door\n\n【1】Starting March 2, all eight Whitehall Pharmacy stores in the Phoenix area will deliver prescriptions and other store items to your home.\n\n| Distance from store | Delivery fee |\n| Up to 3 miles | $3.50 |\n【2】| 3 to 8 miles | $6.00 |\n【3】| More than 8 miles | $9.50 |\n\n【4】Orders received by 11:00 A.M. are delivered the same day. 【5】Orders received later are delivered the next day. 【6】There are no deliveries on Sundays. 【7】Delivery is free for orders of $60 or more, not counting the fee itself. 【8】Someone must be at home to sign for prescription medicines.\n\n[DOCUMENT 2]\nTo: Ben Yates <byates@whitehallrx.com>\nFrom: Megan Yorke <myorke@whitehallrx.com>\nDate: March 16\nSubject: FW: Delivery charge\n\nBen,\n\n【9】Could you look into this? 【10】You can check Ms. Walsh's address in the delivery software. 【11】If she is right, please refund the difference to her card today. 【12】I have already called her to apologize, and I told her that you would contact her.\n\nMegan\n\n---------- Forwarded message ----------\nFrom: Helen Walsh <hwalsh@quickmail.com>\nTo: Mesa store <mesa@whitehallrx.com>\nDate: March 14\nSubject: Delivery charge\n\nHello,\n\n【13】I placed an order with your Mesa store on Friday afternoon, and it has reached me without any problems. 【14】However, I was charged the highest delivery fee, even though I live only five miles from the store. 【15】Could someone please check this? 【16】I plan to keep using the service, since it saves me a trip on days when I cannot leave home.\n\nHelen Walsh\n\n[DOCUMENT 3]\nWhitehall Pharmacy, Mesa\nDelivery Receipt\n\nOrder: 40517\nCustomer: Helen Walsh\n【17】Ordered: Friday, March 13, 2:40 P.M.\nStore phone: 480-555-0127\nPaid by: Credit card ending in 4471\n\n| Item | Amount |\n【18】| Prescription refill (signature required) | $38.00 |\n| Vitamin D tablets | $12.40 |\n| Hand cream | $7.40 |\n【19】| Subtotal | $57.80 |\n【20】| Delivery (more than 8 miles) | $9.50 |\n| Total | $67.30 |\n\nThank you for choosing Whitehall Pharmacy.",
      "bodyJp": "[文書1]\nWhitehall Pharmacy\nご自宅までの配達を始めました\n\n【1】3月2日から、フェニックス地域にある Whitehall Pharmacy 全8店舗で、処方薬やその他の店の商品をご自宅へお届けします。\n\n| 店からの距離 | 配達料 |\n| 3マイルまで | 3.50ドル |\n【2】| 3~8マイル | 6.00ドル |\n【3】| 8マイルを超える | 9.50ドル |\n\n【4】午前11時までに受けたご注文は、当日にお届けします。【5】それより後のご注文は、翌日のお届けになります。【6】日曜日の配達はありません。【7】配達料そのものを除いて60ドル以上のご注文は、配達無料です。【8】処方薬の受け取りには、ご自宅にいる方の署名が必要です。\n\n[文書2]\n宛先: Ben Yates <byates@whitehallrx.com>\n差出人: Megan Yorke <myorke@whitehallrx.com>\n日付: 3月16日\n件名: 転送: 配達料\n\nBen へ\n\n【9】この件を調べてもらえますか? 【10】Walsh さんの住所は配達ソフトで確認できます。【11】彼女の言うとおりなら、今日中に差額を彼女のカードに返金してください。【12】私からはすでに電話でおわびをして、あなたから連絡が行くと伝えてあります。\n\nMegan\n\n---------- 転送メッセージ ----------\n差出人: Helen Walsh <hwalsh@quickmail.com>\n宛先: Mesa 店 <mesa@whitehallrx.com>\n日付: 3月14日\n件名: 配達料\n\nこんにちは。\n\n【13】金曜日の午後に Mesa 店で注文し、品物は問題なく届きました。【14】ですが、店から5マイルしか離れていないところに住んでいるのに、いちばん高い配達料を請求されました。【15】どなたか確認していただけますか? 【16】家を出られない日に出かけずに済むので、このサービスは今後も使うつもりです。\n\nHelen Walsh\n\n[文書3]\nWhitehall Pharmacy、Mesa 店\n配達の領収書\n\n注文番号: 40517\nお客様: Helen Walsh\n【17】ご注文: 3月13日(金)午後2時40分\n店舗電話: 480-555-0127\nお支払い: 末尾4471のクレジットカード\n\n| 品目 | 金額 |\n【18】| 処方薬の補充(署名が必要) | 38.00ドル |\n| ビタミンDの錠剤 | 12.40ドル |\n| ハンドクリーム | 7.40ドル |\n【19】| 小計 | 57.80ドル |\n【20】| 配達(8マイルを超える) | 9.50ドル |\n| 合計 | 67.30ドル |\n\nWhitehall Pharmacy をご利用いただき、ありがとうございます。",
      "gloss": [
        {
          "w": "prescription",
          "m": "処方薬、処方箋"
        },
        {
          "w": "sign for ~",
          "m": "~の受け取りに署名する"
        },
        {
          "w": "look into ~",
          "m": "~を調べる"
        },
        {
          "w": "refund",
          "m": "~を返金する"
        },
        {
          "w": "difference",
          "m": "差額"
        },
        {
          "w": "refill",
          "m": "(処方薬の)補充、リフィル"
        },
        {
          "w": "FW (= forward)",
          "m": "転送"
        }
      ],
      "questions": [
        {
          "no": 186,
          "questionJp": "Whitehall Pharmacyについて何が示されているか。",
          "correct": "文書1の【1】に all eight Whitehall Pharmacy stores in the Phoenix area とある。フェニックス地域に8つの店があるので、It has several stores in one area と言い換えられる。文書2・3に出てくる Mesa 店もその1つである。よって、(D)が正解。 area「地域」",
          "choices": [
            {
              "label": "A",
              "jp": "すべての客に同じ料金を請求する。",
              "why": "文書1の表で、配達料は店からの距離によって3.50ドル、6.00ドル、9.50ドルに分かれている。"
            },
            {
              "label": "B",
              "jp": "毎日配達している。",
              "why": "【6】に There are no deliveries on Sundays とあり、日曜日は配達しない。"
            },
            {
              "label": "C",
              "jp": "最近Mesaに店を開いた。",
              "why": "最近始めたのは【1】の配達サービスのほう。Mesa 店がいつ開いたかは書かれていない。"
            },
            {
              "label": "D",
              "jp": "1つの地域にいくつもの店がある。"
            }
          ]
        },
        {
          "no": 187,
          "questionJp": "Yorkeさんは誰だと考えられるか。",
          "correct": "文書2で Yorke さんは、Mesa 店に届いた客の苦情を Yates さんに転送し、【9】で調べるよう、【11】で正しければ今日中に返金するよう指示している。【12】では自分で客に電話しておわびもしている。部下に仕事を指示し、客への対応に責任を持つ立場なので、店長だと考えられる。よって、(D)が正解。 look into ~「~を調べる」",
          "choices": [
            {
              "label": "A",
              "jp": "ソフトウェア開発者",
              "why": "【10】の delivery software から選ばせる誤り。Yorke さんはソフトで住所を確かめるよう頼んでいるだけで、作る人ではない。"
            },
            {
              "label": "B",
              "jp": "配達ドライバー",
              "why": "配達の話をしているが、Yorke さんは苦情を受けて部下に調査と返金を指示する立場。"
            },
            {
              "label": "C",
              "jp": "常連客",
              "why": "客は Helen Walsh さん。【16】でサービスを使い続けると言っているのも Walsh さんのほう。"
            },
            {
              "label": "D",
              "jp": "店長"
            }
          ]
        },
        {
          "no": 188,
          "questionJp": "Walshさんの注文はいつ配達されたと考えられるか。",
          "correct": "文書3の領収書の【17】に、注文は Friday, March 13, 2:40 P.M. とある。文書1の【4】【5】で、午前11時までの注文は当日、それより後の注文は翌日の配達。午後2時40分は11時より後なので、届くのは翌日の3月14日(土)になる。文書2の Walsh さんのメールも3月14日付で、【13】で「問題なく届いた」と書いており、これと合う。よって、(B)が正解。 the next day「翌日」",
          "choices": [
            {
              "label": "A",
              "jp": "3月13日(金)",
              "why": "注文した日。【17】で注文は午後なので、当日配達の締め切り(午前11時)に間に合っていない。"
            },
            {
              "label": "B",
              "jp": "3月14日(土)"
            },
            {
              "label": "C",
              "jp": "3月15日(日)",
              "why": "【6】で日曜日は配達がない。また、Walsh さんは3月14日のメールで、もう届いたと書いている。"
            },
            {
              "label": "D",
              "jp": "3月16日(月)",
              "why": "Yorke さんのメールの日付。このときには品物はすでに届いている。"
            }
          ]
        },
        {
          "no": 189,
          "questionJp": "Walshさんにはいくら返金されると考えられるか。",
          "correct": "文書2の【14】で Walsh さんは、店から5マイルしか離れていないのに最も高い配達料を取られたと書いている。文書3の【20】では Delivery (more than 8 miles) $9.50 が請求されている。文書1の表の【2】で、5マイルは3~8マイルの区分で6.00ドル。【11】で Yorke さんは、Walsh さんが正しければ the difference(差額)を返金するよう指示している。9.50-6.00=3.50ドル。なお【19】の小計は57.80ドルで、【7】の60ドル以上の無料配達には届かないので、配達料そのものはかかる。よって、(A)が正解。 difference「差額」",
          "choices": [
            {
              "label": "A",
              "jp": "3.50ドル"
            },
            {
              "label": "B",
              "jp": "6.00ドル",
              "why": "5マイルの正しい配達料。返金されるのは、払いすぎた差額のほう。"
            },
            {
              "label": "C",
              "jp": "9.50ドル",
              "why": "配達料の全額。【19】の小計57.80ドルは【7】の60ドルに届かないので、配達料はかかる。返金されるのは差額だけ。"
            },
            {
              "label": "D",
              "jp": "67.30ドル",
              "why": "注文の合計額。品物は【13】で問題なく届いており、全額を返金する理由はない。"
            }
          ]
        },
        {
          "no": 190,
          "questionJp": "領収書に何が示されているか。",
          "correct": "文書3の領収書の【18】に Prescription refill (signature required) とある。処方薬の補充には署名が必要だった。文書1の【8】にも、処方薬の受け取りには署名が必要だとある。これを One item had to be signed for と言い換えている。よって、(B)が正解。 sign for ~「~の受け取りに署名する」",
          "choices": [
            {
              "label": "A",
              "jp": "注文は午前中に出された。",
              "why": "【17】に 2:40 P.M. とあり、午後の注文。"
            },
            {
              "label": "B",
              "jp": "品物の1つは受け取りに署名が必要だった。"
            },
            {
              "label": "C",
              "jp": "Walshさんは現金で払った。",
              "why": "領収書に Paid by: Credit card ending in 4471 とあり、クレジットカードで払っている。"
            },
            {
              "label": "D",
              "jp": "処方薬が3つ配達された。",
              "why": "品目は3つだが、処方薬は【18】の1つだけ。ほかはビタミン剤とハンドクリーム。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-191-195",
      "bodyEn": "[DOCUMENT 1]\nWalnut Street Players\nSpring Season at the Capitol Arts Hall\n\n【1】Madison's favorite community theater returns with three new productions this spring.\n\n| Production | Dates |\n| The Glass Garden (comedy) | March 6-15 |\n【2】| Night Train to Lisbon (mystery) | April 10-19 |\n| A House by the Sea (drama) | May 8-17 |\n\n【3】Performances are on Fridays and Saturdays at 7:30 P.M. and on Sundays at 2:00 P.M.\n\n【4】Tickets: Adults $20 / Seniors (65 and over) $15 / Students $12\n【5】Groups of 10 or more who attend the same performance receive 20 percent off the total price.\n\n【6】Order online at www.walnutstreetplayers.org or by mail using the form below.\n\n[DOCUMENT 2]\nTicket Order Form\n\nName: Susan Yang\n【7】Group: Wednesday Book Club\nPhone: 608-555-0193\nPayment: Credit card, charged when the order is confirmed\n【8】Performance: Saturday, April 18, 7:30 P.M.\n\n| Ticket type | Number | Price |\n| Adult | 6 | $120.00 |\n| Senior | 2 | $30.00 |\n| Student | 1 | $12.00 |\n【9】| Total | 9 | $162.00 |\n\n【10】Special requests: One member of our group uses a wheelchair. Please seat us together if possible.\n\n[DOCUMENT 3]\nTo: Susan Yang <syang@madisonmail.com>\nFrom: Lena Wainwright <boxoffice@walnutstreetplayers.org>\nDate: April 2\nSubject: Your ticket order\n\nDear Ms. Yang,\n\n【11】Thank you for your order. 【12】Yesterday, a gentleman named Paul Wren called to buy one adult ticket for the same performance. 【13】He said that he belongs to your book club and would like to sit with all of you, so I have added his ticket to your order. 【14】Since your group is now large enough, the discount has been applied, and your card will be charged the new total.\n\n【15】There is space for a wheelchair at the end of row C, and I have placed the rest of your group in the seats next to it. 【16】Your tickets will be held at the box office, which opens one hour before each performance.\n\nPlease call me if you have any questions.\n\nLena Wainwright\nBox Office Manager",
      "bodyJp": "[文書1]\nWalnut Street Players\nCapitol Arts Hall 春のシーズン\n\n【1】マディソンで人気の市民劇団が、この春、新作3本を携えて戻ってきます。\n\n| 作品 | 日程 |\n| The Glass Garden(喜劇) | 3月6日~15日 |\n【2】| Night Train to Lisbon(ミステリー) | 4月10日~19日 |\n| A House by the Sea(ドラマ) | 5月8日~17日 |\n\n【3】公演は金曜日と土曜日の午後7時30分、日曜日の午後2時からです。\n\n【4】チケット: 大人20ドル / シニア(65歳以上)15ドル / 学生12ドル\n【5】同じ公演をご覧になる10名以上の団体は、合計金額から20パーセント割引になります。\n\n【6】ご注文は www.walnutstreetplayers.org から、または下の用紙を使って郵送で。\n\n[文書2]\nチケット注文用紙\n\n氏名: Susan Yang\n【7】団体: 水曜読書会\n電話: 608-555-0193\n支払い: クレジットカード、注文確定時に請求\n【8】公演: 4月18日(土)午後7時30分\n\n| チケットの種類 | 枚数 | 金額 |\n| 大人 | 6 | 120.00ドル |\n| シニア | 2 | 30.00ドル |\n| 学生 | 1 | 12.00ドル |\n【9】| 合計 | 9 | 162.00ドル |\n\n【10】特別なご要望: 会員の1人が車いすを使っています。できれば全員まとめて座れるようにしてください。\n\n[文書3]\n宛先: Susan Yang <syang@madisonmail.com>\n差出人: Lena Wainwright <boxoffice@walnutstreetplayers.org>\n日付: 4月2日\n件名: チケットのご注文\n\nYang 様\n\n【11】ご注文ありがとうございます。【12】昨日、Paul Wren さんという男性から、同じ公演の大人チケットを1枚買いたいとお電話がありました。【13】Yang 様の読書会の会員で、皆さんと一緒に座りたいとのことでしたので、そのチケットを Yang 様のご注文に加えました。【14】これで団体の人数が条件に達しましたので、割引を適用し、新しい合計金額をカードに請求いたします。\n\n【15】C列の端に車いすのスペースがあり、ほかの皆さんはその隣の席にお取りしました。【16】チケットはチケット売り場でお預かりします。売り場は各公演の1時間前に開きます。\n\nご質問があればお電話ください。\n\nLena Wainwright\nチケット売り場責任者",
      "gloss": [
        {
          "w": "community theater",
          "m": "市民劇団"
        },
        {
          "w": "production",
          "m": "上演作品"
        },
        {
          "w": "senior",
          "m": "高齢者、シニア"
        },
        {
          "w": "book club",
          "m": "読書会"
        },
        {
          "w": "belong to ~",
          "m": "~に所属する"
        },
        {
          "w": "apply",
          "m": "(割引を)適用する"
        },
        {
          "w": "box office",
          "m": "チケット売り場"
        },
        {
          "w": "hold",
          "m": "~を預かっておく"
        }
      ],
      "questions": [
        {
          "no": 191,
          "questionJp": "広告によると、チケットはどうやって注文できるか。",
          "correct": "文書1の広告の最後の【6】に Order online at www.walnutstreetplayers.org or by mail using the form below とある。オンラインか、下の用紙を使った郵送で注文できる。選択肢のうち本文にあるのは by mail。よって、(B)が正解。 by mail「郵送で」",
          "choices": [
            {
              "label": "A",
              "jp": "電話で",
              "why": "文書3の【12】で Wren さんが電話でチケットを買っているが、広告には電話での注文は書かれていない。設問は広告の内容を聞いている。"
            },
            {
              "label": "B",
              "jp": "郵送で"
            },
            {
              "label": "C",
              "jp": "チケット売り場で",
              "why": "box office は文書3の【16】で、チケットを受け取る場所として出てくる。広告に売り場での注文は書かれていない。"
            },
            {
              "label": "D",
              "jp": "書店で",
              "why": "Yang さんの団体が読書会なので本から連想させる誤り。書店で売るとはどこにも書かれていない。"
            }
          ]
        },
        {
          "no": 192,
          "questionJp": "Yangさんの団体はどんな種類の作品を見るか。",
          "correct": "文書2の注文用紙の【8】に、見る公演は Saturday, April 18, 7:30 P.M. とある。文書1の表で、4月18日は【2】の Night Train to Lisbon の公演期間(April 10-19)に入っている。この作品の種類は mystery(ミステリー)。よって、(C)が正解。 production「上演作品」",
          "choices": [
            {
              "label": "A",
              "jp": "ミュージカル",
              "why": "3作品は喜劇・ミステリー・ドラマで、ミュージカルは無い。"
            },
            {
              "label": "B",
              "jp": "喜劇",
              "why": "The Glass Garden は3月6日~15日の公演。4月18日には上演していない。"
            },
            {
              "label": "C",
              "jp": "ミステリー"
            },
            {
              "label": "D",
              "jp": "ドラマ",
              "why": "A House by the Sea は5月8日~17日の公演。4月の日付ではない。"
            }
          ]
        },
        {
          "no": 193,
          "questionJp": "WainwrightさんはなぜYangさんにメールを書いたか。",
          "correct": "文書3の【12】【13】で、Wren さんのチケット1枚を Yang さんの注文に加えたと伝え、【14】で人数が増えたので割引を適用し、新しい合計を請求すると説明している。【15】では席の取り方も知らせている。注文がどう変わったかを説明するのが目的なので、To explain a change to an order と言える。よって、(D)が正解。 apply「~を適用する」",
          "choices": [
            {
              "label": "A",
              "jp": "郵送での支払いを頼むため",
              "why": "文書2で支払いはクレジットカードと決まっており、【14】でもカードに請求すると書いている。"
            },
            {
              "label": "B",
              "jp": "公演が売り切れたと知らせるため",
              "why": "売り切れの話はない。むしろ【13】でチケットを1枚加えている。"
            },
            {
              "label": "C",
              "jp": "新しい公演を知らせるため",
              "why": "同じ公演(the same performance)のチケットを加えた話。新しい公演が増えたわけではない。"
            },
            {
              "label": "D",
              "jp": "注文の変更を説明するため"
            }
          ]
        },
        {
          "no": 194,
          "questionJp": "Yangさんのカードにはいくら請求されると考えられるか。",
          "correct": "文書2の【9】で、もとの注文は9枚で162.00ドル。文書3の【12】【13】で Wren さんの大人チケット1枚(文書1の【4】で20ドル)が加わり、10枚で182.00ドルになる。文書1の【5】で、同じ公演を見る10名以上の団体は20パーセント割引。【14】で割引が適用されたので、182×0.8=145.60ドルになる。よって、(B)が正解。 apply「~を適用する」",
          "choices": [
            {
              "label": "A",
              "jp": "129.60ドル",
              "why": "もとの162ドルに20パーセント割引をかけた額。Wren さんの分20ドルを足し忘れている。"
            },
            {
              "label": "B",
              "jp": "145.60ドル"
            },
            {
              "label": "C",
              "jp": "162.00ドル",
              "why": "もとの9人分の合計。Wren さんの追加も割引も反映していない。"
            },
            {
              "label": "D",
              "jp": "182.00ドル",
              "why": "Wren さんを加えた10人分の合計。【14】の割引が抜けている。"
            }
          ]
        },
        {
          "no": 195,
          "questionJp": "Wainwrightさんは席について何を伝えているか。",
          "correct": "文書3の【15】に There is space for a wheelchair at the end of row C, and I have placed the rest of your group in the seats next to it とある。it は車いすのスペースを指し、ほかの全員の席はその隣にある。文書2の【10】の「まとめて座れるように」という要望に応えている。よって、(A)が正解。 row「(座席の)列」",
          "choices": [
            {
              "label": "A",
              "jp": "車いすのスペースの隣にある。"
            },
            {
              "label": "B",
              "jp": "Wrenさんの席は別の列にある。",
              "why": "【13】で Wren さんは一緒に座りたいと言い、その分は注文に加えられている。【15】の the rest of your group に Wren さんも入る。"
            },
            {
              "label": "C",
              "jp": "チケット売り場で選ばれる。",
              "why": "【16】でチケット売り場はチケットを預かって渡す所。席はもう【15】で決めてある。"
            },
            {
              "label": "D",
              "jp": "最前列にある。",
              "why": "【15】に row C とあるが、それが最前列だとは書かれていない。"
            }
          ]
        }
      ]
    },
    {
      "key": "p7-196-200",
      "bodyEn": "[DOCUMENT 1]\nTo: Editors and Freelance Writers\nFrom: Diane Walton, Editor-in-Chief\nDate: August 3\nRe: October issue\n\n【1】Our October issue of Warehouse World will focus on cold storage. 【2】As always, the issue will be printed on the third Friday of September, which is September 18 this year. 【3】All drafts are due three weeks before that date, on August 28. 【4】Each feature article will run with at least two photographs.\n\n【5】If you need more time, please contact your section editor at least five days before the due date. 【6】Extensions of up to one week may be granted. 【7】We cannot accept later requests, because our design team needs time to lay out each page.\n\n【8】Photographs should be sent separately from the text. Please do not paste them into your document.\n\n[DOCUMENT 2]\nWarehouse World: October Issue Assignments\n\n| Article | Writer | Assigned length | Section editor |\n| Keeping Produce Fresh on the Road | Nora Yasin | 1,800 words | Mark Yoder |\n| New Rules for Freezer Trucks | Omar Wahid | 800 words | Mark Yoder |\n【9】| Cutting Energy Costs in Large Warehouses | Kenji Yokota | 1,800 words | Laura White |\n【10】| Five Tips for Safer Loading Docks | Paula Wynn | 800 words | Laura White |\n\n【11】Freelance writers are paid $0.40 per word, based on the assigned length.\n\n[DOCUMENT 3]\nTo: Laura White <lwhite@warehouseworld.com>\nFrom: Kenji Yokota <kyokota@mailbox.net>\n【12】Date: August 21\nSubject: Energy article\n\nHi Laura,\n\n【13】I am writing to ask for a little more time on my article. 【14】Two of the companies I interviewed have not yet approved the quotes I plan to use, and I would rather not send you a draft with gaps in it.\n\n【15】The draft is already about 2,100 words, so I will also need to cut some material. 【16】If it would help, I can send you the photographs now so that the design team can start working with them.\n\nBest regards,\n\nKenji Yokota",
      "bodyJp": "[文書1]\n宛先: 編集者およびフリーランスの書き手の皆さん\n差出人: Diane Walton、編集長\n日付: 8月3日\n件名: 10月号\n\n【1】Warehouse World の10月号は、冷蔵・冷凍保管を特集します。【2】いつもどおり、号は9月の第3金曜日に印刷され、今年は9月18日です。【3】原稿はすべて、その3週間前の8月28日が締め切りです。【4】特集記事にはそれぞれ、少なくとも2枚の写真を付けます。\n\n【5】もっと時間が必要な場合は、締め切りの少なくとも5日前までに担当の編集者に連絡してください。【6】最大1週間の延長が認められることがあります。【7】デザインチームが各ページをレイアウトする時間が必要なので、それより遅い依頼は受けられません。\n\n【8】写真は本文とは別に送ってください。文書の中に貼り付けないでください。\n\n[文書2]\nWarehouse World: 10月号の担当表\n\n| 記事 | 書き手 | 指定の長さ | 担当編集者 |\n| 輸送中に青果を新鮮に保つ | Nora Yasin | 1,800語 | Mark Yoder |\n| 冷凍トラックの新しい規則 | Omar Wahid | 800語 | Mark Yoder |\n【9】| 大型倉庫のエネルギー費を減らす | Kenji Yokota | 1,800語 | Laura White |\n【10】| 荷積み場を安全にする5つのコツ | Paula Wynn | 800語 | Laura White |\n\n【11】フリーランスの書き手には、指定の長さに基づき、1語0.40ドルが支払われます。\n\n[文書3]\n宛先: Laura White <lwhite@warehouseworld.com>\n差出人: Kenji Yokota <kyokota@mailbox.net>\n【12】日付: 8月21日\n件名: エネルギーの記事\n\nLaura さん\n\n【13】記事について、もう少し時間をいただけないかとお願いしたく書いています。【14】取材した会社のうち2社が、使う予定の発言の引用をまだ承認してくれておらず、穴のあいた原稿を送るのは避けたいのです。\n\n【15】原稿はすでに約2,100語あるので、内容を削る必要もあります。【16】もしお役に立つなら、デザインチームが作業を始められるように、写真を今お送りできます。\n\nよろしくお願いします。\n\nKenji Yokota",
      "gloss": [
        {
          "w": "issue",
          "m": "(雑誌の)号"
        },
        {
          "w": "cold storage",
          "m": "冷蔵・冷凍保管"
        },
        {
          "w": "draft",
          "m": "原稿、下書き"
        },
        {
          "w": "due",
          "m": "締め切りの、期限の"
        },
        {
          "w": "extension",
          "m": "延長"
        },
        {
          "w": "lay out",
          "m": "~をレイアウトする"
        },
        {
          "w": "assigned length",
          "m": "指定の長さ"
        },
        {
          "w": "quote",
          "m": "引用、発言"
        }
      ],
      "questions": [
        {
          "no": 196,
          "questionJp": "メモの目的は何か。",
          "correct": "文書1のメモは編集者と書き手に宛てたもの。【1】で10月号の特集を告げたあと、【2】【3】で印刷日と原稿の締め切り、【5】【6】【7】で締め切りを延ばす方法とその期限を説明している。今度の号の締め切りを説明するのが目的なので、To explain deadlines for an upcoming issue と言える。よって、(D)が正解。 due「締め切りの」 upcoming「今度の」",
          "choices": [
            {
              "label": "A",
              "jp": "書き手に記事のテーマを提案するよう頼むこと",
              "why": "特集テーマは【1】ですでに cold storage と決まっていて、記事も文書2で割り振られている。"
            },
            {
              "label": "B",
              "jp": "印刷日の変更を知らせること",
              "why": "【2】に As always とあり、印刷日はいつもどおり第3金曜日。変更ではない。"
            },
            {
              "label": "C",
              "jp": "新しい担当編集者を紹介すること",
              "why": "section editor は【5】で、延長を頼む相手として出てくる。新しい人を紹介してはいない。"
            },
            {
              "label": "D",
              "jp": "今度の号の締め切りを説明すること"
            }
          ]
        },
        {
          "no": 197,
          "questionJp": "Yokotaさんは記事に対していくら支払われると考えられるか。",
          "correct": "文書2の表の【9】で、Yokota さんの記事の指定の長さは1,800語。【11】に Freelance writers are paid $0.40 per word, based on the assigned length とあり、実際に書いた語数ではなく指定の長さで計算する。1,800×0.40=720ドル。文書3の【15】で原稿は約2,100語あるが、支払いには関係しない。よって、(B)が正解。 based on ~「~に基づいて」 assigned「割り当てられた」",
          "choices": [
            {
              "label": "A",
              "jp": "320ドル",
              "why": "800語×0.40ドルの額。800語は Wahid さんと Wynn さんの記事の長さ。"
            },
            {
              "label": "B",
              "jp": "720ドル"
            },
            {
              "label": "C",
              "jp": "840ドル",
              "why": "【15】の実際の原稿の長さ2,100語で計算した額。【11】で、支払いは指定の長さに基づく。"
            },
            {
              "label": "D",
              "jp": "900ドル",
              "why": "1,800語に0.50ドルをかけた計算違い。1語の単価は0.40ドル。"
            }
          ]
        },
        {
          "no": 198,
          "questionJp": "Wynnさんについて何が示されているか。",
          "correct": "文書2の表の【10】で、Paula Wynn さんの記事の担当編集者は Laura White。【9】で Kenji Yokota さんの担当編集者も Laura White なので、2人は同じ編集者についている。文書3で Yokota さんがメールを送っている相手も White さんである。よって、(B)が正解。 section editor「担当編集者」",
          "choices": [
            {
              "label": "A",
              "jp": "冷凍トラックについて書いている。",
              "why": "New Rules for Freezer Trucks の書き手は Omar Wahid さん。Wynn さんは荷積み場の安全についての記事。"
            },
            {
              "label": "B",
              "jp": "Yokotaさんと同じ編集者が担当している。"
            },
            {
              "label": "C",
              "jp": "Yoderさんと仕事をしている。",
              "why": "Mark Yoder さんが担当するのは Yasin さんと Wahid さん。Wynn さんの担当は White さん。"
            },
            {
              "label": "D",
              "jp": "彼女の記事がこの号で最も長い。",
              "why": "Wynn さんの記事は800語で、1,800語の記事より短い。"
            }
          ]
        },
        {
          "no": 199,
          "questionJp": "WhiteさんがYokotaさんの依頼を認めた場合、彼は何日までに原稿を提出しなければならないか。",
          "correct": "文書1の【3】で原稿の締め切りは8月28日。【6】で延長は最大1週間まで認められる。8月28日の1週間後は9月4日になる。文書3の【12】で Yokota さんが頼んだのは8月21日で、【5】の「締め切りの少なくとも5日前」という条件も満たしている。よって、(C)が正解。 extension「延長」 up to「最大~まで」",
          "choices": [
            {
              "label": "A",
              "jp": "8月21日",
              "why": "Yokota さんが延長を頼むメールを送った日。提出の締め切りではない。"
            },
            {
              "label": "B",
              "jp": "8月28日",
              "why": "もとの締め切り。延長が認められれば、ここから1週間延びる。"
            },
            {
              "label": "C",
              "jp": "9月4日"
            },
            {
              "label": "D",
              "jp": "9月18日",
              "why": "【2】の印刷日。延長しても締め切りは最大1週間しか延びない。"
            }
          ]
        },
        {
          "no": 200,
          "questionJp": "Yokotaさんは何をすると申し出ているか。",
          "correct": "文書3の【16】に If it would help, I can send you the photographs now so that the design team can start working with them とある。原稿より先に、写真を今送れると申し出ている。the photographs を some images と、now を early と言い換えている。文書1の【8】で写真は本文と別に送ることになっているので、先に送ることもできる。よって、(A)が正解。 offer to do「~しようと申し出る」",
          "choices": [
            {
              "label": "A",
              "jp": "画像を早めに送る"
            },
            {
              "label": "B",
              "jp": "別の書き手の記事を短くする",
              "why": "【15】で削る必要があると言っているのは、自分の原稿のこと。"
            },
            {
              "label": "C",
              "jp": "デザインチームと会う",
              "why": "デザインチームは【16】に出てくるが、写真を使って作業を始めてもらうという話で、会うとは書いていない。"
            },
            {
              "label": "D",
              "jp": "もっと多くの会社を取材する",
              "why": "【14】は、すでに取材した2社の承認を待っているという話。新しく取材するとは言っていない。"
            }
          ]
        }
      ]
    }
  ]
};

export default TOEIC_EXPLAIN_23;
